import { Lucid, Blockfrost } from "@lucid-evolution/lucid";

// Define network type
type Network = "Mainnet" | "Preprod" | "Preview";

// Define the network to use - allow override from environment variables
const NETWORK = (process.env.REACT_APP_CARDANO_NETWORK || "Mainnet") as Network; // "Mainnet", "Preprod", or "Preview"

// Get API key from environment variables
const BLOCKFROST_API_KEY = process.env.REACT_APP_BLOCKFROST_API_KEY || "mainnetUdsqRK6s3ZqAr7c79RjGhpaUFXXtDp1Z";

console.log("Using network:", NETWORK);
// Don't log the full API key for security reasons
console.log("Using Blockfrost API key:", BLOCKFROST_API_KEY ? "***configured***" : "Not configured");

// Define the wallets we support
export const SUPPORTED_WALLETS = [
  { name: "nami", displayName: "Nami", icon: "/logo192.png" },
  { name: "eternl", displayName: "Eternl", icon: "/eternl.png" },
  { name: "lace", displayName: "Lace", icon: "/lace.png" },
  { name: "vespr", displayName: "Vespr", icon: "/vespr.png" },
];

// Initialize Lucid with Blockfrost provider
export const initLucid = async (): Promise<any> => {
  try {
    // Log information for debugging
    console.log("Initializing Lucid with Blockfrost provider");
    console.log(`Network: ${NETWORK}, API endpoint: https://cardano-${NETWORK.toLowerCase()}.blockfrost.io/api/v0/`);
    
    // Validate the API key
    if (!BLOCKFROST_API_KEY || BLOCKFROST_API_KEY === "your_blockfrost_api_key_here") {
      console.error(`
        ---------------------------------------------------------------
        ERROR: Invalid or missing Blockfrost API key
        
        Please create a free account at https://blockfrost.io and generate 
        an API key for the ${NETWORK} network. Then create a .env.local file 
        in your project root with:
        
        REACT_APP_BLOCKFROST_API_KEY=your_actual_key_here
        REACT_APP_CARDANO_NETWORK=${NETWORK}
        ---------------------------------------------------------------
      `);
      throw new Error("Invalid or missing Blockfrost API key");
    }
    
    // Log if using fallback API key
    if (BLOCKFROST_API_KEY === "mainnetUdsqRK6s3ZqAr7c79RjGhpaUFXXtDp1Z") {
      console.log("Using fallback Blockfrost API key");
    }
    
    // Initialize with Blockfrost provider
    const lucid = await Lucid(
      new Blockfrost(
        `https://cardano-${NETWORK.toLowerCase()}.blockfrost.io/api/v0/`,
        BLOCKFROST_API_KEY
      ),
      NETWORK
    );
    
    console.log("Lucid initialized successfully");
    return lucid;
  } catch (error: any) {
    console.error("Error initializing Lucid:", error);
    
    // Provide more detailed error information
    if (error.message && error.message.includes("403")) {
      console.error(`
        ---------------------------------------------------------------
        ERROR: Blockfrost API key rejected (403 Forbidden)
        
        Your API key was rejected by Blockfrost. Possible reasons:
        1. The API key is incorrect
        2. The API key has reached its rate limit
        3. The API key doesn't have access to the ${NETWORK} network
        
        Please check your API key or create a new one at https://blockfrost.io
        ---------------------------------------------------------------
      `);
    }
    
    return null;
  }
};

// Get installed wallets
export const getInstalledWallets = () => {
  if (typeof window === 'undefined') return [];
  
  return SUPPORTED_WALLETS.filter(wallet => 
    window.cardano && window.cardano[wallet.name]
  );
};

// Connect to wallet and initialize Lucid
export const connectWalletAndInitLucid = async (walletName: string) => {
  try {
    // Check if wallet is available
    if (!window.cardano) {
      throw new Error("No Cardano wallet found. Please install a wallet extension.");
    }
    
    if (!window.cardano[walletName]) {
      throw new Error(`${walletName} wallet is not installed.`);
    }
    
    // Connect to wallet
    console.log(`Connecting to ${walletName} wallet...`);
    const walletApi = await window.cardano[walletName].enable();
    console.log(`${walletName} wallet connected successfully`);
    
    // Initialize Lucid - with retry mechanism
    console.log("Initializing Lucid...");
    let lucid = null;
    let attempts = 0;
    const maxAttempts = 3;
    
    while (!lucid && attempts < maxAttempts) {
      attempts++;
      try {
        console.log(`Lucid initialization attempt ${attempts}/${maxAttempts}...`);
        
        // Add a small delay between retries
        if (attempts > 1) {
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
        
        // Try to import the module again to ensure it's properly loaded
        if (attempts > 1) {
          await import('@lucid-evolution/lucid');
        }
        
        lucid = await initLucid();
      } catch (initError) {
        console.warn(`Lucid initialization attempt ${attempts} failed:`, initError);
        
        if (attempts === maxAttempts) {
          throw initError;
        }
      }
    }
    
    if (!lucid) {
      throw new Error("Failed to initialize Lucid after multiple attempts");
    }
    
    // Connect Lucid to wallet
    console.log("Connecting Lucid to wallet...");
    await lucid.selectWallet.fromAPI(walletApi);
    console.log("Lucid connected to wallet successfully");
    
    // Get wallet address
    const address = await lucid.wallet().address();
    console.log("Wallet address:", address);
    
    // Get reward (staking) address if needed
    const rewardAddresses = await walletApi.getRewardAddresses();
    const rewardAddress = rewardAddresses.length > 0 ? rewardAddresses[0] : null;
    
    // Get wallet balance in lovelace
    console.log("Getting wallet balance...");
    const lovelaceAmount = await getWalletBalanceInLovelace(lucid);
    console.log("Wallet balance:", lovelaceAmount ? formatLovelaceToAda(lovelaceAmount) : "0");
    
    return {
      lucid,
      walletApi,
      address,
      rewardAddress,
      balance: lovelaceAmount ? formatLovelaceToAda(lovelaceAmount) : null,
      walletName
    };
  } catch (error: any) {
    console.error("Error connecting wallet:", error);
    throw error;
  }
};

// Get wallet balance in lovelace
export const getWalletBalanceInLovelace = async (lucid: any): Promise<bigint | null> => {
  try {
    const utxos = await lucid.wallet.getUtxos();
    if (!utxos || utxos.length === 0) {
      return BigInt(0);
    }
    
    let totalLovelace = BigInt(0);
    
    for (const utxo of utxos) {
      const assets = utxo.assets;
      if (assets.lovelace) {
        totalLovelace += assets.lovelace;
      }
    }
    
    return totalLovelace;
  } catch (error) {
    console.error("Error getting wallet balance:", error);
    return null;
  }
};

// Format lovelace to ADA for display (1 ADA = 1,000,000 lovelace)
export const formatLovelaceToAda = (lovelace: bigint): string => {
  const ada = Number(lovelace) / 1_000_000;
  return ada.toLocaleString(undefined, { minimumFractionDigits: 6, maximumFractionDigits: 6 });
};

// Convert ADA to lovelace for transactions
export const adaToLovelace = (ada: number): bigint => {
  return BigInt(Math.floor(ada * 1_000_000));
};

// Send ADA transaction
export const sendAda = async (
  lucid: any,
  recipientAddress: string,
  amountInAda: number
): Promise<{ success: boolean; txHash?: string; error?: string }> => {
  try {
    // Convert ADA to lovelace
    const lovelaceAmount = adaToLovelace(amountInAda);
    
    // Build transaction
    const tx = await lucid
      .newTx()
      .pay.ToAddress(recipientAddress, { lovelace: lovelaceAmount })
      .complete();
    
    // Sign transaction
    const signedTx = await tx.sign.withWallet().complete();
    
    // Submit transaction
    const txHash = await signedTx.submit();
    
    return { success: true, txHash };
  } catch (error: any) {
    console.error("Error sending ADA:", error);
    return { success: false, error: error.message || "Failed to send ADA" };
  }
};

// Payment with metadata
export const payWithMetadata = async (
  lucid: any,
  recipientAddress: string,
  amountInAda: number,
  metadata: any
): Promise<{ success: boolean; txHash?: string; error?: string }> => {
  try {
    // Convert ADA to lovelace
    const lovelaceAmount = adaToLovelace(amountInAda);
    
    // Build transaction with metadata
    const tx = await lucid
      .newTx()
      .pay.ToAddress(recipientAddress, { lovelace: lovelaceAmount })
      .attachMetadata(721, metadata) // 721 is a common label for NFT/metadata
      .complete();
    
    // Sign and submit
    const signedTx = await tx.sign.withWallet().complete();
    const txHash = await signedTx.submit();
    
    return { success: true, txHash };
  } catch (error: any) {
    console.error("Error in payment with metadata:", error);
    return { success: false, error: error.message || "Failed to send payment with metadata" };
  }
}; 