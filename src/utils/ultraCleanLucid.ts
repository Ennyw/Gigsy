// Ultra-clean Lucid Evolution implementation - zero manual WASM handling
import { Lucid, Blockfrost } from "@lucid-evolution/lucid";

// Network configuration
const NETWORK = "Mainnet" as const;
const BLOCKFROST_API_KEY = "mainnetUdsqRK6s3ZqAr7c79RjGhpaUFXXtDp1Z";

// Global lucid instance
let lucidInstance: any = null;

// Ultra-clean Lucid initialization - absolutely no WASM handling
export const initUltraCleanLucid = async (): Promise<any> => {
  console.log("🚀 Ultra-clean Lucid Evolution initialization...");
  
  try {
    // Return existing instance if available
    if (lucidInstance) {
      console.log("♻️ Returning existing Lucid instance");
      return lucidInstance;
    }

    // Create provider - exactly as in documentation
    const provider = new Blockfrost(
      `https://cardano-${NETWORK.toLowerCase()}.blockfrost.io/api/v0/`,
      BLOCKFROST_API_KEY
    );

    // Initialize Lucid - let it handle everything internally
    lucidInstance = await Lucid(provider, NETWORK);
    
    console.log("✅ Ultra-clean Lucid Evolution initialized successfully!");
    return lucidInstance;
  } catch (error) {
    console.error("❌ Ultra-clean Lucid initialization error:", error);
    throw error;
  }
};

// Connect wallet using ultra-clean approach
export const connectWalletUltraClean = async (walletName: string) => {
  console.log(`🔗 Ultra-clean wallet connection to ${walletName}...`);
  
  try {
    // Check wallet availability
    if (!window.cardano || !window.cardano[walletName]) {
      throw new Error(`${walletName} wallet is not available`);
    }
    
    // Enable wallet
    const walletApi = await window.cardano[walletName].enable();
    
    // Initialize Lucid
    const lucid = await initUltraCleanLucid();
    
    // Select wallet
    await lucid.selectWallet.fromAPI(walletApi);
    
    // Get address - wallet is a function in Lucid Evolution
    const address = await lucid.wallet().address();
    
    return {
      lucid,
      walletApi,
      address
    };
  } catch (error) {
    console.error("❌ Ultra-clean wallet connection error:", error);
    throw error;
  }
};

// Test ultra-clean initialization
export const testUltraCleanLucid = async () => {
  console.log("🧪 Testing ultra-clean Lucid initialization...");
  
  try {
    const lucid = await initUltraCleanLucid();
    
    // Test provider
    const protocolParams = await lucid.provider.getProtocolParameters();
    console.log("✅ Protocol parameters:", protocolParams);
    
    return true;
  } catch (error) {
    console.error("❌ Ultra-clean Lucid test failed:", error);
    return false;
  }
}; 