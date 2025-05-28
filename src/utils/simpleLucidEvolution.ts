// Simple Lucid Evolution implementation without manual WASM handling
import { Lucid, Blockfrost } from "@lucid-evolution/lucid";

// Network configuration
const NETWORK = "Mainnet" as const;
const BLOCKFROST_API_KEY = "mainnetUdsqRK6s3ZqAr7c79RjGhpaUFXXtDp1Z";

// Global lucid instance
let lucidInstance: any = null;

// Simple Lucid initialization - let Lucid Evolution handle WASM internally
export const initSimpleLucid = async (): Promise<any> => {
  console.log("🚀 Simple Lucid Evolution initialization...");
  
  try {
    // Return existing instance if available
    if (lucidInstance) {
      console.log("♻️ Returning existing Lucid instance");
      return lucidInstance;
    }

    // Create provider
    console.log("📡 Creating Blockfrost provider...");
    const provider = new Blockfrost(
      `https://cardano-${NETWORK.toLowerCase()}.blockfrost.io/api/v0/`,
      BLOCKFROST_API_KEY
    );

    // Initialize Lucid - let it handle WASM internally
    console.log("🔧 Initializing Lucid Evolution...");
    lucidInstance = await Lucid(provider, NETWORK);
    
    console.log("✅ Lucid Evolution initialized successfully!");
    return lucidInstance;
  } catch (error) {
    console.error("❌ Simple Lucid initialization error:", error);
    
    if (error instanceof Error) {
      console.error("Error details:", {
        name: error.name,
        message: error.message,
        stack: error.stack
      });
    }
    
    throw error;
  }
};

// Connect wallet using simple approach
export const connectWalletSimple = async (walletName: string) => {
  console.log(`🔗 Simple wallet connection to ${walletName}...`);
  
  try {
    // Check wallet availability
    if (!window.cardano || !window.cardano[walletName]) {
      throw new Error(`${walletName} wallet is not available`);
    }
    
    // Enable wallet first
    console.log("📱 Enabling wallet API...");
    const walletApi = await window.cardano[walletName].enable();
    console.log("✅ Wallet API enabled");
    
    // Initialize Lucid
    const lucid = await initSimpleLucid();
    
    // Select wallet
    console.log("🔐 Selecting wallet in Lucid...");
    await lucid.selectWallet.fromAPI(walletApi);
    console.log("✅ Wallet selected");
    
    // Get address
    const address = await lucid.wallet().address();
    console.log("📍 Wallet address:", address);
    
    return {
      lucid,
      walletApi,
      address
    };
  } catch (error) {
    console.error("❌ Simple wallet connection error:", error);
    throw error;
  }
};

// Test simple initialization
export const testSimpleLucid = async () => {
  console.log("🧪 Testing simple Lucid initialization...");
  
  try {
    const lucid = await initSimpleLucid();
    
    // Test provider
    const protocolParams = await lucid.provider.getProtocolParameters();
    console.log("✅ Protocol parameters:", protocolParams);
    
    return true;
  } catch (error) {
    console.error("❌ Simple Lucid test failed:", error);
    return false;
  }
}; 