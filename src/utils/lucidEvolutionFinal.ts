// Final Lucid Evolution initialization with proper WASM handling
import { Lucid, Blockfrost } from "@lucid-evolution/lucid";

// Network configuration
const NETWORK = "Mainnet" as const;
const BLOCKFROST_API_KEY = "mainnetUdsqRK6s3ZqAr7c79RjGhpaUFXXtDp1Z";

// Global lucid instance
let lucidInstance: any = null;

// Wait for WASM to be ready
const waitForWasm = async (maxAttempts = 10): Promise<boolean> => {
  for (let i = 0; i < maxAttempts; i++) {
    console.log(`🔍 Checking WASM status (attempt ${i + 1}/${maxAttempts})...`);
    
    // Check if CardanoWasm is available globally
    if ((window as any).CardanoWasm && (window as any).CardanoWasm.CostModels) {
      console.log("✅ WASM is ready!");
      return true;
    }
    
    // Wait before next attempt
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  
  return false;
};

// Initialize Lucid with WASM check
export const initLucidFinal = async (): Promise<any> => {
  console.log("🚀 Final Lucid Evolution initialization...");
  
  try {
    // Return existing instance if available
    if (lucidInstance) {
      console.log("♻️ Returning existing Lucid instance");
      return lucidInstance;
    }

    // Ensure WASM is ready
    const wasmReady = await waitForWasm();
    if (!wasmReady) {
      throw new Error("WASM failed to initialize after multiple attempts");
    }

    // Create provider
    console.log("📡 Creating Blockfrost provider...");
    const provider = new Blockfrost(
      `https://cardano-${NETWORK.toLowerCase()}.blockfrost.io/api/v0/`,
      BLOCKFROST_API_KEY
    );

    // Initialize Lucid
    console.log("🔧 Initializing Lucid with WASM ready...");
    lucidInstance = await Lucid(provider, NETWORK);
    
    console.log("✅ Lucid Evolution initialized successfully!");
    return lucidInstance;
  } catch (error) {
    console.error("❌ Final Lucid initialization error:", error);
    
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

// Connect wallet using final approach
export const connectWalletFinal = async (walletName: string) => {
  console.log(`🔗 Final wallet connection to ${walletName}...`);
  
  try {
    // Check wallet availability
    if (!window.cardano || !window.cardano[walletName]) {
      throw new Error(`${walletName} wallet is not available`);
    }
    
    // Enable wallet first
    console.log("📱 Enabling wallet API...");
    const walletApi = await window.cardano[walletName].enable();
    console.log("✅ Wallet API enabled");
    
    // Initialize Lucid with WASM check
    const lucid = await initLucidFinal();
    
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
    console.error("❌ Final wallet connection error:", error);
    throw error;
  }
};

// Test final initialization
export const testFinalLucid = async () => {
  console.log("🧪 Testing final Lucid initialization...");
  
  try {
    const lucid = await initLucidFinal();
    
    // Test provider
    const protocolParams = await lucid.provider.getProtocolParameters();
    console.log("✅ Protocol parameters:", protocolParams);
    
    return true;
  } catch (error) {
    console.error("❌ Final Lucid test failed:", error);
    return false;
  }
}; 