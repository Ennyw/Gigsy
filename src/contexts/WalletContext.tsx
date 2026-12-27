import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useToast } from '@chakra-ui/react';
import { useAuth } from './AuthContext';
import { linkWalletToAccount } from '../supabase/walletAuth';
import {
  connectWallet,
  getInstalledWallets,
  lovelaceFromCborValue,
  lucidForWallet,
  SUPPORTED_WALLETS,
  waitForWallet,
} from '../utils/lucidEvolution';

interface Wallet {
  name: string;
  icon: string;
  api?: any;
  connected: boolean;
  address?: string;
}

interface WalletContextType {
  walletApi: any | null;
  wallet: Wallet | null;
  walletAddress: string | undefined;
  /** Lovelace, as a string. */
  walletBalance: string | null;
  /** Connects and returns the address, or null (the reason is shown as a toast). */
  connectToWallet: (walletName: string) => Promise<string | null>;
  disconnectFromWallet: () => void;
  isConnecting: boolean;
  installedWallets: Array<{ name: string; displayName: string; icon: string }>;
  refreshBalance: () => Promise<string | null | undefined>;
  /** Lucid for the connected wallet; starts it on first use (needs the chain API). */
  getLucid: () => Promise<any>;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export const useWallet = () => {
  const context = useContext(WalletContext);
  if (context === undefined) throw new Error('useWallet must be used within a WalletProvider');
  return context;
};

export const WalletProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser, userProfile, updateUserProfile, refreshProfile } = useAuth();
  const toast = useToast();
  const [walletApi, setWalletApi] = useState<any | null>(null);
  const [walletAddress, setWalletAddress] = useState<string | undefined>(undefined);
  const [walletBalance, setWalletBalance] = useState<string | null>(null);
  const [walletName, setWalletName] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isManuallyDisconnected, setIsManuallyDisconnected] = useState(false);
  const [installedWallets, setInstalledWallets] = useState<WalletContextType['installedWallets']>([]);
  const lucidRef = useRef<{ api: any; lucid: Promise<any> } | null>(null);

  // Wallet extensions inject window.cardano shortly after load.
  useEffect(() => {
    setInstalledWallets(getInstalledWallets());
    const t = setTimeout(() => setInstalledWallets(getInstalledWallets()), 1000);
    return () => clearTimeout(t);
  }, []);

  // Keeps the profile's wallet up to date. A wallet that already proved it's theirs is never asked
  // to sign again; a new one is, and only when they chose to connect it.
  const updateWalletInProfile = useCallback(async (name: string, address: string, identity: string, quiet: boolean) => {
    if (!currentUser || !userProfile) return;
    if (userProfile.wallet_identity === identity) {
      if (!userProfile.cardano_wallet || !userProfile.cardano_address) await updateUserProfile({ cardano_wallet: name, cardano_address: userProfile.cardano_address || address });
      return;
    }
    if (quiet) return;
    try {
      await linkWalletToAccount(name);
      await refreshProfile();
    } catch (error: any) {
      toast({
        title: 'Wallet connected, but not linked to your account',
        description: error?.message ?? 'The link signature was not accepted.',
        status: 'warning',
        duration: 6000,
        isClosable: true,
      });
    }
  }, [currentUser, userProfile, updateUserProfile, refreshProfile, toast]);

  const connectToWallet = useCallback(async (name: string, quiet = false): Promise<string | null> => {
    setIsConnecting(true);
    try {
      if (quiet) await waitForWallet(name);
      const { walletApi: api, address, balance, identity } = await connectWallet(name);
      setWalletApi(api);
      setWalletAddress(address);
      setWalletBalance(balance);
      setWalletName(name);
      setIsManuallyDisconnected(false);
      lucidRef.current = null;
      if (currentUser) await updateWalletInProfile(name, address, identity, quiet);
      return address;
    } catch (error: any) {
      if (!quiet) {
        toast({
          title: 'Could not connect the wallet',
          description: error?.message ?? String(error),
          status: 'error',
          duration: 7000,
          isClosable: true,
        });
      }
      return null;
    } finally {
      setIsConnecting(false);
    }
  }, [currentUser, updateWalletInProfile, toast]);

  // Reconnect the wallet saved on the profile, without prompts if it fails.
  useEffect(() => {
    if (currentUser && userProfile?.cardano_wallet && !walletApi && !isManuallyDisconnected && !isConnecting) {
      connectToWallet(userProfile.cardano_wallet, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser, userProfile?.cardano_wallet]);

  const refreshBalance = async () => {
    if (!walletApi) return walletBalance;
    try {
      const balance = await lovelaceFromCborValue(await walletApi.getBalance());
      setWalletBalance(balance);
      return balance;
    } catch {
      return walletBalance;
    }
  };

  const getLucid = useCallback(async () => {
    if (!walletApi) throw new Error('Connect a wallet first.');
    if (!lucidRef.current || lucidRef.current.api !== walletApi) {
      const lucid = lucidForWallet(walletApi);
      lucidRef.current = { api: walletApi, lucid };
      lucid.catch(() => { lucidRef.current = null; });
    }
    return lucidRef.current.lucid;
  }, [walletApi]);

  const disconnectFromWallet = () => {
    setWalletApi(null);
    setWalletAddress(undefined);
    setWalletBalance(null);
    setWalletName(null);
    lucidRef.current = null;
    setIsManuallyDisconnected(true);
    if (currentUser && userProfile?.cardano_wallet) {
      updateUserProfile({ cardano_wallet: null, cardano_address: null }).catch((err: unknown) =>
        console.error('Could not clear the wallet on the profile:', err));
    }
  };

  const wallet: Wallet | null = walletName && walletApi ? {
    name: walletName,
    icon: SUPPORTED_WALLETS.find((w) => w.name === walletName)?.icon || '',
    api: walletApi,
    connected: true,
    address: walletAddress,
  } : null;

  return (
    <WalletContext.Provider
      value={{
        walletApi,
        wallet,
        walletAddress,
        walletBalance,
        connectToWallet: (name: string) => connectToWallet(name),
        disconnectFromWallet,
        isConnecting,
        installedWallets,
        refreshBalance,
        getLucid,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
};
