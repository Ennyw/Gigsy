// Preprod Lucid Evolution implementation for safe testing
import { Lucid, Blockfrost } from "@lucid-evolution/lucid";

// Network configuration for Preprod testnet
const NETWORK = "Preprod" as const;
// Note: You need to get a free Preprod API key from https://blockfrost.io
// For now, we'll use a placeholder that will show clear error messages
const BLOCKFROST_API_KEY = "preprodYourPreprodAPIKeyHere";

// Global lucid instance
let lucidInstance: any = null;

// Preprod Lucid initialization
export const initPreprodLucid = async (): Promise<any> => {
  console.log("🚀 Preprod Lucid Evolution initialization...");
  
  try {
    // Return existing instance if available
    if (lucidInstance) {
      console.log("♻️ Returning existing Preprod Lucid instance");
      return lucidInstance;
    }

    // Create provider for Preprod testnet
    const provider = new Blockfrost(
      `https://cardano-${NETWORK.toLowerCase()}.blockfrost.io/api/v0/`,
      BLOCKFROST_API_KEY
    );

    // Initialize Lucid for Preprod
    lucidInstance = await Lucid(provider, NETWORK);
    
    console.log("✅ Preprod Lucid Evolution initialized successfully!");
    return lucidInstance;
  } catch (error) {
    console.error("❌ Preprod Lucid initialization error:", error);
    throw error;
  }
};

// Connect wallet using Preprod
export const connectWalletPreprod = async (walletName: string) => {
  console.log(`🔗 Preprod wallet connection to ${walletName}...`);
  
  try {
    // Check wallet availability
    if (!window.cardano || !window.cardano[walletName]) {
      throw new Error(`${walletName} wallet is not available`);
    }
    
    // Enable wallet
    const walletApi = await window.cardano[walletName].enable();
    
    // Initialize Lucid for Preprod
    const lucid = await initPreprodLucid();
    
    // Select wallet
    await lucid.selectWallet.fromAPI(walletApi);
    
    // Get address
    const address = await lucid.wallet().address();
    
    return {
      lucid,
      walletApi,
      address
    };
  } catch (error) {
    console.error("❌ Preprod wallet connection error:", error);
    throw error;
  }
};

// Test Preprod initialization
export const testPreprodLucid = async () => {
  console.log("🧪 Testing Preprod Lucid initialization...");
  
  try {
    const lucid = await initPreprodLucid();
    
    // Test provider
    const protocolParams = await lucid.provider.getProtocolParameters();
    console.log("✅ Preprod protocol parameters:", protocolParams);
    
    return true;
  } catch (error) {
    console.error("❌ Preprod Lucid test failed:", error);
    return false;
  }
}; 