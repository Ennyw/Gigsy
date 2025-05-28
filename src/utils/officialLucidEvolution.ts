// Official Lucid Evolution implementation following the documentation exactly
import { Lucid, Blockfrost } from "@lucid-evolution/lucid";

// Network configuration
const NETWORK = "Mainnet" as const;
const BLOCKFROST_API_KEY = "mainnetUdsqRK6s3ZqAr7c79RjGhpaUFXXtDp1Z";

// Global lucid instance
let lucidInstance: any = null;

// Official Lucid initialization following the documentation pattern
export const initOfficialLucid = async (): Promise<any> => {
  console.log("🚀 Official Lucid Evolution initialization...");
  
  try {
    // Return existing instance if available
    if (lucidInstance) {
      console.log("♻️ Returning existing Lucid instance");
      return lucidInstance;
    }

    // Create provider exactly as shown in documentation
    const provider = new Blockfrost(
      `https://cardano-${NETWORK.toLowerCase()}.blockfrost.io/api/v0/`,
      BLOCKFROST_API_KEY
    );

    // Initialize Lucid exactly as shown in documentation
    // await Lucid(provider, network) - this is the official pattern
    lucidInstance = await Lucid(provider, NETWORK);
    
    console.log("✅ Official Lucid Evolution initialized successfully!");
    return lucidInstance;
  } catch (error) {
    console.error("❌ Official Lucid initialization error:", error);
    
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

// Connect wallet using official approach
export const connectWalletOfficial = async (walletName: string) => {
  console.log(`🔗 Official wallet connection to ${walletName}...`);
  
  try {
    // Check wallet availability
    if (!window.cardano || !window.cardano[walletName]) {
      throw new Error(`${walletName} wallet is not available`);
    }
    
    // Enable wallet first
    console.log("📱 Enabling wallet API...");
    const walletApi = await window.cardano[walletName].enable();
    console.log("✅ Wallet API enabled");
    
    // Initialize Lucid using official pattern
    const lucid = await initOfficialLucid();
    
    // Select wallet using official API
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
    console.error("❌ Official wallet connection error:", error);
    throw error;
  }
};

// Test official initialization
export const testOfficialLucid = async () => {
  console.log("🧪 Testing official Lucid initialization...");
  
  try {
    const lucid = await initOfficialLucid();
    
    // Test provider
    const protocolParams = await lucid.provider.getProtocolParameters();
    console.log("✅ Protocol parameters:", protocolParams);
    
    return true;
  } catch (error) {
    console.error("❌ Official Lucid test failed:", error);
    return false;
  }
}; 