// Type declarations for Cardano CIP-30 wallet APIs

// Cardano Wallet API Types (CIP-30 Standard)
interface CardanoWalletApi {
  getNetworkId(): Promise<number>;
  getUtxos(amount?: string, paginate?: { page: number; limit: number }): Promise<string[] | null>;
  getBalance(): Promise<string>;
  getUsedAddresses(paginate?: { page: number; limit: number }): Promise<string[]>;
  getUnusedAddresses(): Promise<string[]>;
  getChangeAddress(): Promise<string>;
  getRewardAddresses(): Promise<string[]>;
  signTx(tx: string, partialSign?: boolean): Promise<string>;
  signData(address: string, payload: string): Promise<{
    signature: string;
    key: string;
  }>;
  submitTx(tx: string): Promise<string>;
  getCollateral(params?: { amount: string }): Promise<string[] | null>;
  experimental: {
    getCollateral(): Promise<string[]>;
    on(eventType: string, callback: Function): void;
    off(eventType: string, callback: Function): void;
  };
}

// Wallet Provider Interface (what's available on window.cardano)
interface CardanoWalletProvider {
  name: string;
  icon: string;
  version: string;
  apiVersion: string;
  enable(): Promise<CardanoWalletApi>;
  isEnabled(): Promise<boolean>;
  supportedExtensions?: Array<{
    cip: number;
  }>;
}

// Legacy interfaces for backward compatibility
interface CardanoWalletInfo {
  name: string;
  icon: string;
  version: string;
  apiVersion: string;
}

interface CardanoWallet {
  enable: () => Promise<import('../utils/cardanoWallet').CardanoAPI>;
  isEnabled: () => Promise<boolean>;
  apiVersion: string;
  name: string;
  icon: string;
}

interface Cardano {
  [key: string]: CardanoWallet;
  nami?: CardanoWallet;
  eternl?: CardanoWallet;
  flint?: CardanoWallet;
  yoroi?: CardanoWallet;
  gerowallet?: CardanoWallet;
  typhon?: CardanoWallet;
}

declare global {
  interface Window {
    cardano?: {
      [walletName: string]: CardanoWalletProvider;
    };
  }
}

export {}; 