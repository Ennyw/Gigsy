import { Lucid, Blockfrost } from "lucid-cardano";

// Define the network to use
export const NETWORK = "Mainnet"; // Change as needed: "Mainnet", "Preprod", or "Preview"

// Get API key from environment variables or use a default (replace in production)
export const BLOCKFROST_API_KEY = process.env.REACT_APP_BLOCKFROST_API_KEY || "mainnetUdsqRK6s3ZqAr7c79RjGhpaUFXXtDp1Z";

// Initialize Lucid with Blockfrost
export const initLucid = async () => {
  try {
    console.log("Initializing Legacy Lucid...");
    console.log(`Network: ${NETWORK}, API endpoint: https://cardano-${NETWORK.toLowerCase()}.blockfrost.io/api/v0/`);
    
    // Use the original Lucid library
    const lucid = await Lucid.new(
      new Blockfrost(
        `https://cardano-${NETWORK.toLowerCase()}.blockfrost.io/api/v0/`,
        BLOCKFROST_API_KEY
      ),
      NETWORK
    );
    
    console.log("Legacy Lucid initialized successfully");
    return lucid;
  } catch (error: any) {
    console.error("Error initializing Legacy Lucid:", error);
    
    // Log a more helpful error message
    if (error.message?.includes("403")) {
      console.error("Blockfrost API key rejected (403 Forbidden). Please check your API key.");
    } 
    
    throw error;
  }
};

// Connect wallet
export const connectWallet = async (walletName: string) => {
  try {
    // Check if wallet is available
    if (!window.cardano) {
      throw new Error("No Cardano wallet found. Please install a wallet extension.");
    }
    
    if (!window.cardano[walletName]) {
      throw new Error(`${walletName} wallet is not installed.`);
    }
    
    // Connect to wallet
    console.log(`Connecting to ${walletName} wallet using legacy Lucid...`);
    const walletApi = await window.cardano[walletName].enable();
    console.log(`${walletName} wallet connected successfully`);
    
    // Initialize Lucid
    const lucid = await initLucid();
    
    // Connect Lucid to wallet
    console.log("Connecting Legacy Lucid to wallet...");
    lucid.selectWallet(walletApi);
    console.log("Legacy Lucid connected to wallet successfully");
    
    // Get wallet address
    const address = await lucid.wallet.address();
    console.log("Wallet address:", address);
    
    return {
      lucid,
      walletApi,
      address
    };
  } catch (error: any) {
    console.error("Error connecting wallet with Legacy Lucid:", error);
    throw error;
  }
};

// Convert ADA to lovelace for transactions
export const adaToLovelace = (ada: number): bigint => {
  return BigInt(Math.floor(ada * 1_000_000));
};

// Format lovelace to ADA for display
export const lovelaceToAda = (lovelace: bigint): string => {
  return (Number(lovelace) / 1_000_000).toFixed(6);
};

// Simple function to send ADA
export const sendAda = async (
  lucid: any,
  recipientAddress: string,
  amountInAda: number
): Promise<{ success: boolean; txHash?: string; error?: string }> => {
  try {
    // Convert ADA to lovelace
    const lovelaceAmount = adaToLovelace(amountInAda);
    
    console.log(`Sending ${amountInAda} ADA (${lovelaceAmount} lovelace) to ${recipientAddress}`);
    
    // Build transaction using legacy Lucid
    const tx = await lucid
      .newTx()
      .payToAddress(recipientAddress, { lovelace: lovelaceAmount })
      .complete();
    
    console.log("Transaction built successfully, now signing...");
    const signedTx = await tx.sign().complete();
    
    console.log("Transaction signed successfully, now submitting...");
    const txHash = await signedTx.submit();
    
    console.log("Transaction submitted successfully:", txHash);
    return { success: true, txHash };
  } catch (error: any) {
    console.error("Error sending ADA with Legacy Lucid:", error);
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
      .payToAddress(recipientAddress, { lovelace: lovelaceAmount })
      .attachMetadata(721, metadata) // 721 is a common label for NFT/metadata
      .complete();
    
    // Sign and submit
    console.log("Transaction with metadata built successfully, now signing...");
    const signedTx = await tx.sign().complete();
    
    console.log("Transaction signed successfully, now submitting...");
    const txHash = await signedTx.submit();
    
    console.log("Transaction with metadata submitted successfully:", txHash);
    return { success: true, txHash };
  } catch (error: any) {
    console.error("Error sending payment with metadata:", error);
    return { success: false, error: error.message || "Failed to send payment with metadata" };
  }
}; 