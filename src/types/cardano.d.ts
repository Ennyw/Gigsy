// Type declarations for Cardano CIP-30 wallet APIs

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
    cardano?: Cardano;
  }
}

export {}; 