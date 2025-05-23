import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { connectWallet, sendAda, payWithMetadata } from '../utils/legacyLucid';
import { SUPPORTED_WALLETS } from '../utils/lucidEvolution';
import { BLOCKFROST_API_KEY } from '../utils/legacyLucid';

// Add a function to get wallet balance from Blockfrost
const getWalletBalanceFromBlockfrost = async (address: string): Promise<string> => {
  try {
    console.log('Fetching balance from Blockfrost for address:', address);
    
    // Use the Blockfrost API to get address details
    const response = await fetch(
      `https://cardano-mainnet.blockfrost.io/api/v0/addresses/${address}`,
      {
        headers: {
          'project_id': BLOCKFROST_API_KEY
        }
      }
    );
    
    if (!response.ok) {
      console.error('Blockfrost API error:', response.status, response.statusText);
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
      
      // Use the simplified wallet connection function
      const result = await connectWallet(walletName);
      
      if (result) {
        setLucid(result.lucid);
        setWalletApi(result.walletApi);
        setWalletAddress(result.address);
        
        // Set a proper numeric value for balance instead of a string
        // This initial value is just a placeholder until we can fetch the real balance
        setWalletBalance("0");
        
        // Try to get actual balance
        try {
          // First try from wallet API
          let balance = "0";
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