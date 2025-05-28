import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { connectWalletMinimal, forceWasmCleanup } from '../utils/minimalLucidEvolution';
import { connectWalletDirect } from '../utils/lucidEvolutionDirect';
import { connectWalletFixed } from '../utils/lucidEvolutionFixed';
import { connectWalletFinal } from '../utils/lucidEvolutionFinal';
import { connectWalletSimple } from '../utils/simpleLucidEvolution';
import { connectWalletOfficial } from '../utils/officialLucidEvolution';
import { connectWalletUltraClean } from '../utils/ultraCleanLucid';
import { connectWalletPreprod } from '../utils/preprodLucid';
import { sendAda, payWithMetadata, SUPPORTED_WALLETS } from '../utils/lucidEvolution';

// Blockfrost API keys for different networks
const MAINNET_BLOCKFROST_API_KEY = "mainnetUdsqRK6s3ZqAr7c79RjGhpaUFXXtDp1Z";
const PREPROD_BLOCKFROST_API_KEY = "preprodYourPreprodAPIKeyHere"; // You'll need a Preprod API key

// Helper function to detect network from address
const getNetworkFromAddress = (address: string): "mainnet" | "preprod" => {
  if (address.startsWith('addr_test')) {
    return "preprod";
  } else if (address.startsWith('addr')) {
    return "mainnet";
  }
  // Default to mainnet for unknown formats
  return "mainnet";
};

// Add a function to get wallet balance from Blockfrost
const getWalletBalanceFromBlockfrost = async (address: string): Promise<string> => {
  try {
    console.log('Fetching balance from Blockfrost for address:', address);
    
    // Detect network from address
    const network = getNetworkFromAddress(address);
    const apiKey = network === "mainnet" ? MAINNET_BLOCKFROST_API_KEY : PREPROD_BLOCKFROST_API_KEY;
    
    console.log(`Using ${network} Blockfrost API for address: ${address}`);
    
    // Use the appropriate Blockfrost API endpoint
    const response = await fetch(
      `https://cardano-${network}.blockfrost.io/api/v0/addresses/${address}`,
      {
        headers: {
          'project_id': apiKey
        }
      }
    );
    
    if (!response.ok) {
      console.error(`Blockfrost API error (${network}):`, response.status, response.statusText);
      if (network === "preprod" && response.status === 403) {
        console.warn("Preprod API key may be invalid. Please get a free API key from https://blockfrost.io");
      }
      return "0";
    }
    
    const data = await response.json();
    
    // The balance is in lovelace
    if (data && data.amount) {
      // Find the lovelace entry (native ADA)
      const lovelace = data.amount.find((item: any) => 
        !item.unit || item.unit === 'lovelace'
      );
      
      if (lovelace) {
        console.log('Blockfrost balance found:', lovelace.quantity);
        return lovelace.quantity;
      }
    }
    
    console.log('No balance found in Blockfrost response:', data);
    return "0";
  } catch (error) {
    console.error('Error fetching balance from Blockfrost:', error);
    return "0";
  }
};

// Add a backward compatibility type to maintain compatibility with existing components
interface Wallet {
  name: string;
  icon: string;
  api?: any;
  connected: boolean;
  address?: string;
}

interface WalletContextType {
  lucid: any | null;
  walletApi: any | null;
  // Add wallet property back for backward compatibility
  wallet: Wallet | null;
  walletAddress: string | undefined;
  walletBalance: string | null;
  connectToWallet: (walletName: string) => Promise<any>;
  disconnectFromWallet: () => void;
  isConnecting: boolean;
  installedWallets: Array<{ name: string, displayName: string, icon: string }>;
  refreshBalance: () => Promise<string | null | undefined>;
  updateWalletInProfile: (walletName: string, address: string) => Promise<void>;
  sendTransaction: (
    recipientAddress: string, 
    amountInAda: number, 
    metadata?: any
  ) => Promise<{ success: boolean; txHash?: string; error?: string }>;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export const useWallet = () => {
  const context = useContext(WalletContext);
  if (context === undefined) {
    throw new Error('useWallet must be used within a WalletProvider');
  }
  return context;
};

export const WalletProvider: React.FC<{children: React.ReactNode}> = ({ children }) => {
  const { currentUser, userProfile, updateUserProfile } = useAuth();
  const [lucid, setLucid] = useState<any | null>(null);
  const [walletApi, setWalletApi] = useState<any | null>(null);
  const [walletAddress, setWalletAddress] = useState<string | undefined>(undefined);
  const [walletBalance, setWalletBalance] = useState<string | null>(null);
  const [walletName, setWalletName] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isManuallyDisconnected, setIsManuallyDisconnected] = useState(false);
  const [installedWallets, setInstalledWallets] = useState<Array<{ name: string, displayName: string, icon: string }>>([]);
  
  // Get list of installed wallets on mount
  useEffect(() => {
    // Use the old function to get installed wallets since it still works
    const wallets = SUPPORTED_WALLETS.filter(wallet => 
      window.cardano && window.cardano[wallet.name]
    );
    setInstalledWallets(wallets);
  }, []);

  // Restore wallet connection from user profile if available
  useEffect(() => {
    const autoConnectWallet = async () => {
      // Only auto-connect if:
      // 1. There's a wallet saved in the profile
      // 2. No wallet is currently connected
      // 3. The user hasn't manually disconnected in this session
      if (userProfile?.cardano_wallet && !lucid && !isManuallyDisconnected) {
        try {
          setIsConnecting(true);
          await connectToWallet(userProfile.cardano_wallet);
        } catch (error) {
          console.error('Failed to auto-connect wallet:', error);
        } finally {
          setIsConnecting(false);
        }
      }
    };

    if (currentUser && userProfile) {
      autoConnectWallet();
    }
  }, [currentUser, userProfile, lucid, isManuallyDisconnected]);

  // Try to extract ADA balance from wallet API response
  const extractLovelaceFromWalletResponse = (response: string): string => {
    try {
      console.log('Attempting to extract lovelace from wallet response...');
      
      // Check if it's a simple number
      if (/^\d+$/.test(response)) {
        return response;
      }
      
      // Some wallets return a hex representation with 0x prefix
      if (typeof response === 'string' && response.startsWith('0x')) {
        return BigInt(response).toString();
      }
      
      // Eternl and some other wallets return a CBOR-like encoding of all assets
      if (response.includes('1a') && response.length > 100) {
        // Look for patterns where ADA/lovelace values are encoded 
        // They often appear as '1a' followed by 8 hex digits
        const matches = response.match(/1a([0-9a-f]{8})/g);
        if (matches && matches.length > 0) {
          // Try each match to find a reasonable ADA value
          for (const match of matches) {
            try {
              // Extract the hex value (remove the '1a' prefix)
              const hexValue = match.substring(2);
              // Convert to decimal
              const decimal = parseInt(hexValue, 16);
              // If it's a reasonable lovelace amount (between 1 ADA and 10 million ADA)
              if (decimal >= 1_000_000 && decimal <= 10_000_000_000_000) {
                console.log('Found likely lovelace value:', decimal);
                return decimal.toString();
              }
            } catch (e) {
              // Continue to next match
            }
          }
        }
      }
      
      // If we couldn't extract a value, use Blockfrost instead
      console.log('Could not extract lovelace from wallet response, will fall back to Blockfrost');
      return "0";
    } catch (error) {
      console.error('Error extracting lovelace from wallet response:', error);
      return "0";
    }
  };

  // Refresh balance
  const refreshBalance = async () => {
    if (!walletAddress) {
      return walletBalance;
    }
    
    try {
      let balance;
      
      // First try to get balance from the wallet API
      if (walletApi && walletApi.getBalance) {
        try {
          const rawBalance = await walletApi.getBalance();
          console.log('Raw balance from wallet API:', rawBalance);
          
          // Extract lovelace from complex wallet response
          balance = extractLovelaceFromWalletResponse(rawBalance);
          
          if (balance !== "0") {
            console.log('Extracted balance from wallet API:', balance);
          }
        } catch (walletError) {
          console.warn('Could not get balance from wallet API:', walletError);
        }
      }
      
      // If wallet API failed or didn't return a valid balance, use Blockfrost
      if (!balance || balance === "0") {
        balance = await getWalletBalanceFromBlockfrost(walletAddress);
        console.log('Balance from Blockfrost:', balance);
      }
      
      setWalletBalance(balance);
      return balance;
    } catch (error) {
      console.error('Error refreshing balance:', error);
      return walletBalance;
    }
  };
  
  // Connect to a wallet - using the simplified approach
  const connectToWallet = async (walletName: string): Promise<any> => {
    try {
      setIsConnecting(true);
      // Reset the manually disconnected flag when user actively connects
      setIsManuallyDisconnected(false);
      
      // First, try to detect the wallet's network by connecting and checking the address
      let result;
      let walletNetwork: "mainnet" | "preprod" | null = null;
      
      try {
        console.log("Attempting to detect wallet network...");
        // Try a quick connection to get the address
        const tempResult = await connectWalletUltraClean(walletName);
        if (tempResult && tempResult.address) {
          walletNetwork = getNetworkFromAddress(tempResult.address);
          console.log(`Detected wallet network: ${walletNetwork}`);
          
          // If it's preprod, use the preprod connection
          if (walletNetwork === "preprod") {
            console.log("Wallet is on Preprod, using Preprod Lucid connection...");
            try {
              result = await connectWalletPreprod(walletName);
            } catch (preprodError) {
              console.log("Preprod connection failed, falling back to mainnet connection:", preprodError);
              result = tempResult; // Use the mainnet connection as fallback
            }
          } else {
            console.log("Wallet is on Mainnet, using Mainnet Lucid connection...");
            result = tempResult; // Use the mainnet connection
          }
        }
      } catch (detectionError) {
        console.log("Network detection failed, trying standard connection methods:", detectionError);
      }
      
      // If network detection failed, try the standard approach
      if (!result) {
        try {
          console.log("Attempting ultra-clean Lucid Evolution wallet connection...");
                    result = await connectWalletUltraClean(walletName);
        } catch (ultraCleanError) {
          console.log("Ultra-clean connection failed, trying official approach:", ultraCleanError);
        
        // Try the official approach second
        try {
          console.log("Attempting official Lucid Evolution wallet connection...");
          result = await connectWalletOfficial(walletName);
        } catch (officialError) {
          console.log("Official connection failed, trying simple approach:", officialError);
          
          // Try the simple approach third
          try {
            console.log("Attempting simple Lucid Evolution wallet connection...");
            result = await connectWalletSimple(walletName);
          } catch (simpleError) {
            console.log("Simple connection failed, trying final approach:", simpleError);
            
            // Try the final approach fourth
            try {
              console.log("Attempting final wallet connection...");
              result = await connectWalletFinal(walletName);
            } catch (finalError) {
              console.log("Final connection failed, trying fixed approach:", finalError);
              
              // Try the fixed approach fifth
              try {
                console.log("Attempting fixed wallet connection...");
                result = await connectWalletFixed(walletName);
              } catch (fixedError) {
                console.log("Fixed connection failed, trying direct approach:", fixedError);
                
                // Try the direct approach sixth
                try {
                  console.log("Attempting direct wallet connection...");
                  result = await connectWalletDirect(walletName);
                } catch (directError) {
                  console.log("Direct connection failed, trying minimal approach:", directError);
                  
                  // Try the minimal approach as last resort
                  result = await connectWalletMinimal(walletName);
                }
              }
            }
          }
        }
        }
      }
      
      if (result) {
        setLucid(result.lucid);
        setWalletApi(result.walletApi);
        setWalletAddress(result.address);
        
        // Set a proper numeric value for balance instead of a string
        // This initial value is just a placeholder until we can fetch the real balance
        setWalletBalance("0");
        
        // Try to get actual balance
        try {
          let balance = "0";
          
          // Try wallet API first
          if (result.walletApi && result.walletApi.getBalance) {
            try {
              const rawBalance = await result.walletApi.getBalance();
              console.log('Initial raw balance from wallet API:', rawBalance);
              
              // Extract lovelace from complex wallet response
              balance = extractLovelaceFromWalletResponse(rawBalance);
              
              if (balance !== "0") {
                console.log('Extracted balance from wallet API:', balance);
              }
            } catch (walletError) {
              console.warn('Could not get initial balance from wallet API:', walletError);
            }
          }
          
          // If wallet API failed or returned an invalid balance, use Blockfrost
          if (!balance || balance === "0") {
            balance = await getWalletBalanceFromBlockfrost(result.address);
            console.log('Initial balance from Blockfrost:', balance);
          }
          
          setWalletBalance(balance);
        } catch (balanceError) {
          console.log('Could not get wallet balance:', balanceError);
          // Set to a valid numeric value even on error
          setWalletBalance("0");
        }
        
        setWalletName(walletName);
        
        // Save to user profile if authenticated
        if (currentUser) {
          await updateWalletInProfile(walletName, result.address);
        }
        
        return result;
      }
      
      return null;
    } catch (error) {
      console.error('Error connecting to wallet:', error);
      return null;
    } finally {
      setIsConnecting(false);
    }
  };
  
  // Disconnect from wallet
  const disconnectFromWallet = () => {
    setLucid(null);
    setWalletApi(null);
    setWalletAddress(undefined);
    setWalletBalance(null);
    setWalletName(null);
    
    // Clear the wallet preference from localStorage
    localStorage.removeItem('preferredWallet');
    
    // Remove from user profile if authenticated
    if (currentUser && userProfile?.cardano_wallet) {
      updateUserProfile({
        cardano_wallet: null,
        cardano_address: null
      }).catch(err => {
        console.error('Error updating user profile on wallet disconnect:', err);
      });
    }
    
    console.log('Wallet disconnected, all state cleared');
    setIsManuallyDisconnected(true);
  };
  
  // Update wallet in user profile
  const updateWalletInProfile = async (walletName: string, address: string) => {
    if (!currentUser) return;
    
    try {
      await updateUserProfile({
        cardano_wallet: walletName,
        cardano_address: address
      });
    } catch (error) {
      console.error('Error updating wallet in user profile:', error);
    }
  };
  
  // Send a transaction (with optional metadata)
  const sendTransaction = async (
    recipientAddress: string, 
    amountInAda: number, 
    metadata?: any
  ): Promise<{ success: boolean; txHash?: string; error?: string }> => {
    if (!lucid) {
      return { 
        success: false, 
        error: "Wallet not connected or Lucid not initialized" 
      };
    }
    
    try {
      if (metadata) {
        return await payWithMetadata(lucid, recipientAddress, amountInAda, metadata);
      } else {
        return await sendAda(lucid, recipientAddress, amountInAda);
      }
    } catch (error: any) {
      return { 
        success: false, 
        error: error.message || "Transaction failed" 
      };
    }
  };
  
  // Create a backwards-compatible wallet object
  const backwardCompatibleWallet: Wallet | null = walletName && walletApi ? {
    name: walletName,
    icon: SUPPORTED_WALLETS.find(w => w.name === walletName)?.icon || '',
    api: walletApi,
    connected: true,
    address: walletAddress
  } : null;

  return (
    <WalletContext.Provider
      value={{
        lucid,
        walletApi,
        wallet: backwardCompatibleWallet, // Add backward compatibility
        walletAddress,
        walletBalance,
        connectToWallet,
        disconnectFromWallet,
        isConnecting,
        installedWallets,
        refreshBalance,
        updateWalletInProfile,
        sendTransaction
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}; 