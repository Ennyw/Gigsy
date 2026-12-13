import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { CML } from '@lucid-evolution/lucid';
import { linkWalletToAccount } from '../supabase/walletAuth';
import { connectWalletAndInitLucid, sendAda, payWithMetadata, SUPPORTED_WALLETS } from '../utils/lucidEvolution';

// Read the lovelace amount from a CIP-30 getBalance() result (CBOR-encoded Value)
const lovelaceFromCborValue = (cborHex: string): string => {
  try {
    return CML.Value.from_cbor_hex(cborHex).coin().toString();
  } catch (error) {
    console.warn('Could not decode wallet balance:', error);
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
  const { currentUser, userProfile, updateUserProfile, refreshProfile } = useAuth();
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

  // Refresh balance
  const refreshBalance = async () => {
    if (!walletAddress) {
      return walletBalance;
    }
    
    try {
      if (!walletApi?.getBalance) {
        return walletBalance;
      }
      const balance = lovelaceFromCborValue(await walletApi.getBalance());
      setWalletBalance(balance);
      return balance;
    } catch (error) {
      console.error('Error refreshing balance:', error);
      return walletBalance;
    }
  };
  
  // Connect to a wallet - using the simplified approach
  const connectToWallet = async (walletName: string): Promise<any> => {
    setIsConnecting(true);
    
    try {
      console.log(`Attempting to connect to ${walletName} wallet...`);
      
      // Use the main connection function from lucidEvolution
      const result = await connectWalletAndInitLucid(walletName);
      
      if (result) {
        setLucid(result.lucid);
        setWalletApi(result.walletApi);
        setWalletAddress(result.address);
        
        // result.balance is already lovelace; otherwise ask the wallet directly
        const balance = result.balance ?? lovelaceFromCborValue(await result.walletApi.getBalance());
        
        setWalletBalance(balance);
        setWalletName(walletName);
        
        // Save to user profile if authenticated
        if (currentUser) {
          await updateWalletInProfile(walletName, result.address);
        }
        
        console.log(`Successfully connected to ${walletName} wallet`);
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

    // Already linked to this wallet: nothing to sign.
    if (userProfile?.wallet_identity && userProfile.cardano_address === address) return;

    try {
      // Proves ownership with signData; the server sets wallet_identity and the address.
      await linkWalletToAccount(walletName);
      await refreshProfile();
    } catch (error) {
      console.error('Error linking wallet to profile:', error);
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