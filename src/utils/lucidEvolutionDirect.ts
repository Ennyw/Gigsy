// Direct Lucid Evolution initialization without complex retry logic
import { Lucid, Blockfrost } from "@lucid-evolution/lucid";

// Network configuration
const NETWORK = "Mainnet" as const;
const BLOCKFROST_API_KEY = "mainnetUdsqRK6s3ZqAr7c79RjGhpaUFXXtDp1Z";

// Global to track if WASM is initialized
let wasmInitialized = false;
let lucidInstance: any = null;

// Initialize WASM environment
const initializeWasmEnvironment = async () => {
  if (typeof window === 'undefined') {
    throw new Error('Not in browser environment');
  }

  // Ensure Buffer is available
  if (!window.Buffer) {
    window.Buffer = require('buffer').Buffer;
  }

  // Ensure process is available
  if (!window.process) {
    window.process = require('process');
  }

  // Ensure global is available
  if (!window.global) {
    window.global = window;
  }

  console.log("✅ WASM environment initialized");
  wasmInitialized = true;
};

// Direct Lucid initialization
export const initLucidDirect = async (): Promise<any> => {
  console.log("🚀 Direct Lucid Evolution initialization...");
  
  try {
    // Initialize WASM environment if not already done
    if (!wasmInitialized) {
      await initializeWasmEnvironment();
    }

    // If we already have a lucid instance, return it
    if (lucidInstance) {
      console.log("♻️ Returning existing Lucid instance");
      return lucidInstance;
    }

    // Create Blockfrost provider
    const provider = new Blockfrost(
      `https://cardano-${NETWORK.toLowerCase()}.blockfrost.io/api/v0/`,
      BLOCKFROST_API_KEY
    );

    console.log("📡 Blockfrost provider created");

    // Initialize Lucid
    lucidInstance = await Lucid(provider, NETWORK);
    
    console.log("✅ Lucid Evolution initialized successfully");
    return lucidInstance;
  } catch (error) {
    console.error("❌ Direct Lucid initialization error:", error);
    
    // Log more details about the error
    if (error instanceof Error) {
      console.error("Error name:", error.name);
      console.error("Error message:", error.message);
      console.error("Error stack:", error.stack);
    }
    
    throw error;
  }
};

// Connect wallet using direct approach
export const connectWalletDirect = async (walletName: string) => {
  console.log(`🔗 Direct wallet connection to ${walletName}...`);
  
  try {
    // Check if wallet is available
    if (!window.cardano || !window.cardano[walletName]) {
      throw new Error(`${walletName} wallet is not available`);
    }
    
    // Enable wallet
    console.log("📱 Enabling wallet API...");
    const walletApi = await window.cardano[walletName].enable();
    console.log("✅ Wallet API enabled");
    
    // Get or create Lucid instance
    const lucid = await initLucidDirect();
    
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
    console.error("❌ Direct wallet connection error:", error);
    throw error;
  }
};

// Test direct initialization
export const testDirectLucid = async () => {
  console.log("🧪 Testing direct Lucid initialization...");
  
  try {
    const lucid = await initLucidDirect();
    
    // Test basic functionality
    const protocolParams = await lucid.provider.getProtocolParameters();
    console.log("✅ Protocol parameters fetched:", protocolParams);
    
    return true;
  } catch (error) {
    console.error("❌ Direct Lucid test failed:", error);
    return false;
  }
}; 