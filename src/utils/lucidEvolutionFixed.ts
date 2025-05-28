// Fixed Lucid Evolution initialization that ensures WASM is properly loaded
import { Lucid, Blockfrost } from "@lucid-evolution/lucid";

// Network configuration
const NETWORK = "Mainnet" as const;
const BLOCKFROST_API_KEY = "mainnetUdsqRK6s3ZqAr7c79RjGhpaUFXXtDp1Z";

// Global lucid instance
let lucidInstance: any = null;

// Initialize WASM and Lucid
export const initLucidFixed = async (): Promise<any> => {
  console.log("🚀 Fixed Lucid Evolution initialization...");
  
  try {
    // Return existing instance if available
    if (lucidInstance) {
      console.log("♻️ Returning existing Lucid instance");
      return lucidInstance;
    }

    // Try to load the WASM module directly from the Lucid Evolution package
    // This ensures the WASM is initialized before we use it
    try {
      console.log("📦 Loading WASM from Lucid Evolution package...");
      // Import the core utils which contains the WASM
      const coreUtils = await import("@lucid-evolution/core-utils");
      console.log("✅ Core utils loaded:", Object.keys(coreUtils));
    } catch (wasmError) {
      console.warn("⚠️ Could not preload core-utils:", wasmError);
    }

    // Create provider
    console.log("📡 Creating Blockfrost provider...");
    const provider = new Blockfrost(
      `https://cardano-${NETWORK.toLowerCase()}.blockfrost.io/api/v0/`,
      BLOCKFROST_API_KEY
    );

    // Initialize Lucid
    console.log("🔧 Initializing Lucid...");
    lucidInstance = await Lucid(provider, NETWORK);
    
    console.log("✅ Lucid Evolution initialized successfully");
    return lucidInstance;
  } catch (error) {
    console.error("❌ Fixed Lucid initialization error:", error);
    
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

// Connect wallet using fixed approach
export const connectWalletFixed = async (walletName: string) => {
  console.log(`🔗 Fixed wallet connection to ${walletName}...`);
  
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
    const lucid = await initLucidFixed();
    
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
    console.error("❌ Fixed wallet connection error:", error);
    throw error;
  }
};

// Test fixed initialization
export const testFixedLucid = async () => {
  console.log("🧪 Testing fixed Lucid initialization...");
  
  try {
    const lucid = await initLucidFixed();
    
    // Test provider
    const protocolParams = await lucid.provider.getProtocolParameters();
    console.log("✅ Protocol parameters:", protocolParams);
    
    return true;
  } catch (error) {
    console.error("❌ Fixed Lucid test failed:", error);
    return false;
  }
}; 