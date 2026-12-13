import { Lucid, Blockfrost } from "@lucid-evolution/lucid";

// Gigsy runs on Preprod only. Mainnet is deliberately not supported here.
export const NETWORK = "Preprod" as const;
// CIP-30 getNetworkId(): 0 = any testnet, 1 = mainnet.
const TESTNET_NETWORK_ID = 0;

// Chain queries go through the blockfrost-proxy Edge Function, which holds the
// Preprod Blockfrost key server-side. Lucid's provider requires a project id
// string; the proxy ignores it.
const BLOCKFROST_PROXY_URL = `${process.env.REACT_APP_SUPABASE_URL}/functions/v1/blockfrost-proxy`;

// Define the wallets we support
export const SUPPORTED_WALLETS = [
  { name: "nami", displayName: "Nami", icon: "/logo192.png" },
  { name: "eternl", displayName: "Eternl", icon: "/eternl.png" },
  { name: "lace", displayName: "Lace", icon: "/lace.png" },
  { name: "vespr", displayName: "Vespr", icon: "/vespr.png" },
];

// Initialize Lucid with the Blockfrost proxy as provider
export const initLucid = async (): Promise<any> => {
  try {
    return await Lucid(new Blockfrost(BLOCKFROST_PROXY_URL, "via-proxy"), NETWORK);
  } catch (error: any) {
    console.error("Error initializing Lucid:", error);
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

    const networkId = await walletApi.getNetworkId();
    if (networkId !== TESTNET_NETWORK_ID) {
      throw new Error("Gigsy runs on the Cardano Preprod testnet. Switch your wallet to Preprod and try again.");
    }
    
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
      // Lovelace as a plain integer string (no locale formatting)
      balance: lovelaceAmount !== null ? lovelaceAmount.toString() : null,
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
    const utxos = await lucid.wallet().getUtxos();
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