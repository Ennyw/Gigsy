# Lucid Evolution Implementation Guide for Cardano Applications

This guide provides a comprehensive walkthrough of implementing Lucid Evolution in a web application to interact with the Cardano blockchain. It covers everything from installation to practical usage patterns with code examples.

## Table of Contents
- [Installation](#installation)
- [Basic Setup](#basic-setup)
- [Wallet Connection](#wallet-connection)
- [Transaction Building](#transaction-building)
- [Governance Operations](#governance-operations)
- [Payment Transactions](#payment-transactions)
- [Error Handling](#error-handling)
- [Best Practices](#best-practices)
- [Example Implementation](#example-implementation)

## Installation

### 1. Install the package

```bash
# Using npm
npm install @lucid-evolution/lucid

# Using yarn
yarn add @lucid-evolution/lucid

# Using pnpm
pnpm add @lucid-evolution/lucid
```

### 2. Include necessary polyfills (if using Vite or other bundlers)

You'll likely need some polyfills for browser compatibility. Add to your project dependencies:

```bash
npm install buffer crypto-browserify stream-browserify
```

For Vite, configure in `vite.config.js`:

```javascript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { nodePolyfills } from 'vite-plugin-node-polyfills';

export default defineConfig({
  plugins: [
    react(),
    nodePolyfills(),
  ],
  // Additional configuration as needed
});
```

## Basic Setup

### Importing the Library

```javascript
import { Lucid, Blockfrost, drepIDToCredential } from "@lucid-evolution/lucid";
```

### Initializing Lucid with Blockfrost Provider

```javascript
const initLucid = async () => {
  try {
    // Initialize with Blockfrost provider
    const lucid = await Lucid(
      new Blockfrost(
        "https://cardano-mainnet.blockfrost.io/api/v0/",
        "mainnetUdsqRK6s3ZqAr7c79RjGhpaUFXXtDp1Z"  // Get from https://blockfrost.io/
      ),
      "Mainnet"  // Network: "Mainnet", "Preprod", or "Preview"
    );
    
    // Return the initialized instance
    return lucid;
  } catch (error) {
    console.error("Error initializing Lucid:", error);
    return null;
  }
};
```

## Wallet Connection

### Connecting to a CIP-30 Compatible Wallet (Nami, Eternl, etc.)

```javascript
// Function to connect wallet and initialize Lucid
const connectWalletAndInitLucid = async () => {
  try {
    // Check if wallet is available
    if (!window.cardano) {
      throw new Error("No Cardano wallet found. Please install a wallet extension.");
    }
    
    // Connect to wallet (example with Nami)
    const walletApi = await window.cardano.nami.enable();
    
    // Initialize Lucid
    const lucid = await initLucid();
    
    // Connect Lucid to wallet
    await lucid.selectWallet.fromAPI(walletApi);
    
    // Get wallet address
    const address = await lucid.wallet.address();
    
    // Get reward (staking) address if needed
    const rewardAddresses = await walletApi.getRewardAddresses();
    const rewardAddress = rewardAddresses[0];
    
    return {
      lucid,
      walletApi,
      address,
      rewardAddress
    };
  } catch (error) {
    console.error("Error connecting wallet:", error);
    return null;
  }
};
```

### Using with React State

```javascript
import { useState, useEffect } from 'react';

function WalletComponent() {
  const [lucid, setLucid] = useState(null);
  const [walletApi, setWalletApi] = useState(null);
  const [address, setAddress] = useState(null);
  const [rewardAddress, setRewardAddress] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState(null);
  
  const connectWallet = async () => {
    setIsConnecting(true);
    setError(null);
    
    try {
      const result = await connectWalletAndInitLucid();
      
      if (result) {
        setLucid(result.lucid);
        setWalletApi(result.walletApi);
        setAddress(result.address);
        setRewardAddress(result.rewardAddress);
      } else {
        setError("Failed to connect wallet");
      }
    } catch (err) {
      setError(err.message || "An error occurred connecting the wallet");
    } finally {
      setIsConnecting(false);
    }
  };
  
  // Component UI...
}
```

## Transaction Building

### Basic Transaction Structure

All transactions with Lucid Evolution follow this pattern:

1. Create a transaction with `lucid.newTx()`
2. Add operations to the transaction (payments, mints, etc.)
3. Complete the transaction with `.complete()`
4. Sign the transaction with `.sign.withWallet().complete()`
5. Submit the transaction with `.submit()`

### Simple ADA Transfer Example

```javascript
const sendAda = async (recipientAddress, amountInAda) => {
  try {
    // Convert ADA to lovelace (1 ADA = 1,000,000 lovelace)
    const lovelaceAmount = amountInAda * 1_000_000;
    
    // Build transaction
    const tx = await lucid
      .newTx()
      .pay.ToAddress(recipientAddress, { lovelace: BigInt(lovelaceAmount) })
      .complete();
    
    // Sign transaction
    const signedTx = await tx.sign.withWallet().complete();
    
    // Submit transaction
    const txHash = await signedTx.submit();
    
    return txHash;
  } catch (error) {
    console.error("Error sending ADA:", error);
    throw error;
  }
};
```

## Governance Operations

### Delegate to a DRep (Decentralized Representative)

```javascript
const delegateToDrep = async (drepId, rewardAddress) => {
  try {
    // Convert DRep ID to credential
    const drepCredential = drepIDToCredential(drepId);
    
    // Build, sign and submit transaction
    const tx = await lucid
      .newTx()
      .delegate.VoteToDRep(rewardAddress, drepCredential)
      .complete();
    
    const signedTx = await tx.sign.withWallet().complete();
    const txHash = await signedTx.submit();
    
    return txHash;
  } catch (error) {
    console.error("Error delegating to DRep:", error);
    throw error;
  }
};
```

### Vote on a Governance Action

```javascript
const voteOnProposal = async (governanceActionId, vote) => {
  try {
    // Build transaction to vote on governance action
    const tx = await lucid
      .newTx()
      .vote.OnGovAction(governanceActionId, vote) // vote can be 'yes', 'no', or 'abstain'
      .complete();
    
    const signedTx = await tx.sign.withWallet().complete();
    const txHash = await signedTx.submit();
    
    return txHash;
  } catch (error) {
    console.error("Error voting on proposal:", error);
    throw error;
  }
};
```

## Payment Transactions

### Payment with Metadata

```javascript
const payWithMetadata = async (recipientAddress, amountInAda, metadata) => {
  try {
    // Convert ADA to lovelace
    const lovelaceAmount = amountInAda * 1_000_000;
    
    // Build transaction with metadata
    const tx = await lucid
      .newTx()
      .pay.ToAddress(recipientAddress, { lovelace: BigInt(lovelaceAmount) })
      .attachMetadata(721, metadata) // 721 is a common label for NFT/metadata
      .complete();
    
    // Sign and submit
    const signedTx = await tx.sign.withWallet().complete();
    const txHash = await signedTx.submit();
    
    return txHash;
  } catch (error) {
    console.error("Error in payment with metadata:", error);
    throw error;
  }
};

// Example usage:
const makePayment = async () => {
  const recipientAddress = "addr1...";
  const amount = 10; // 10 ADA
  const metadata = {
    "projectName": {
      "action": "feature_payment",
      "item_id": "123",
      "timestamp": Date.now()
    }
  };
  
  const txHash = await payWithMetadata(recipientAddress, amount, metadata);
  console.log("Payment successful, transaction hash:", txHash);
};
```

## Error Handling

### Best Practices for Transaction Error Handling

```javascript
const executeTransaction = async () => {
  // UI state management
  setIsProcessing(true);
  setError(null);
  setSuccess(false);
  
  try {
    // Validate prerequisites
    if (!lucid) {
      throw new Error("Wallet not connected or Lucid not initialized");
    }
    
    // Attempt transaction
    const tx = await lucid
      .newTx()
      // ... transaction operations
      .complete();
    
    // Sign transaction - handle possible rejection
    const signedTx = await tx.sign.withWallet().complete()
      .catch(err => {
        // Handle user rejection specifically
        if (err.message.includes("user declined to sign tx")) {
          throw new Error("Transaction was rejected by the user");
        }
        throw err;
      });
    
    // Submit transaction - handle network issues
    const txHash = await signedTx.submit();
    
    // Success handling
    setSuccess(true);
    setTxHash(txHash);
    
    return txHash;
  } catch (error) {
    // Categorize errors for better user feedback
    if (error.message.includes("INPUTS_EXHAUSTED")) {
      setError("Insufficient funds to complete this transaction");
    } else if (error.message.includes("MAX_SIZE_REACHED")) {
      setError("Transaction too large. Try splitting into multiple transactions.");
    } else {
      setError(error.message || "An error occurred during the transaction");
    }
    
    console.error("Transaction error details:", error);
    return null;
  } finally {
    setIsProcessing(false);
  }
};
```

## Best Practices

### 1. Wallet State Management

```javascript
// Create a React context for wallet state
const WalletContext = React.createContext();

function WalletProvider({ children }) {
  const [walletState, setWalletState] = useState({
    lucid: null,
    walletApi: null,
    address: null,
    rewardAddress: null,
    isConnected: false,
    isConnecting: false,
    error: null
  });
  
  // Connect function
  const connect = async (walletName) => {
    setWalletState(prev => ({ ...prev, isConnecting: true, error: null }));
    
    try {
      // Enable the selected wallet
      const api = await window.cardano[walletName].enable();
      
      // Initialize Lucid and connect wallet
      const lucid = await initLucid();
      await lucid.selectWallet.fromAPI(api);
      
      // Get addresses
      const address = await lucid.wallet.address();
      const rewardAddresses = await api.getRewardAddresses();
      
      setWalletState({
        lucid,
        walletApi: api,
        address,
        rewardAddress: rewardAddresses[0],
        isConnected: true,
        isConnecting: false,
        error: null
      });
      
      // Optionally persist wallet choice
      localStorage.setItem('preferredWallet', walletName);
      
    } catch (error) {
      setWalletState(prev => ({
        ...prev,
        isConnecting: false,
        error: error.message || "Failed to connect wallet"
      }));
    }
  };
  
  // Disconnect function
  const disconnect = () => {
    setWalletState({
      lucid: null,
      walletApi: null,
      address: null,
      rewardAddress: null,
      isConnected: false,
      isConnecting: false,
      error: null
    });
    localStorage.removeItem('preferredWallet');
  };
  
  // Provide the wallet state and functions to children
  return (
    <WalletContext.Provider value={{
      ...walletState,
      connect,
      disconnect
    }}>
      {children}
    </WalletContext.Provider>
  );
}

// Custom hook for using the wallet
function useWallet() {
  return useContext(WalletContext);
}
```

### 2. Transaction Function Structure

```javascript
// Reusable transaction function pattern
const executeBlockchainAction = async (params) => {
  // 1. Validate prerequisites
  if (!lucid) {
    throw new Error("Wallet not connected");
  }
  
  if (!params.requiredParam) {
    throw new Error("Required parameter missing");
  }
  
  // 2. Prepare transaction
  try {
    // 3. Build transaction
    const tx = await lucid
      .newTx()
      // Add operations based on params
      .complete();
    
    // 4. Sign transaction
    const signedTx = await tx.sign.withWallet().complete();
    
    // 5. Submit transaction
    const txHash = await signedTx.submit();
    
    // 6. Return successful result
    return {
      success: true,
      txHash,
      // Additional result data as needed
    };
  } catch (error) {
    // 7. Process and return error
    return {
      success: false,
      error: error.message || "Transaction failed",
      details: error
    };
  }
};
```

## Example Implementation

### React Component Example: Pay to Feature a Proposal

```jsx
import React, { useState, useEffect } from 'react';
import { useWallet } from './WalletContext';

const PayToFeatureModal = ({ isOpen, onClose, proposal, onPayment, lastBoostAmount = 20 }) => {
  const { lucid, isConnected, connect } = useWallet();
  const [amount, setAmount] = useState(lastBoostAmount + 5);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [txHash, setTxHash] = useState(null);
  
  // Reset state when modal is opened
  useEffect(() => {
    if (isOpen) {
      setAmount(lastBoostAmount + 5);
      setLoading(false);
      setError(null);
      setSuccess(false);
      setTxHash(null);
    }
  }, [isOpen, lastBoostAmount]);
  
  // Handle payment
  const handlePayToFeature = async () => {
    if (!isConnected) {
      return; // Should not happen as button is disabled
    }
    
    if (!lucid) {
      setError("Wallet connection not initialized properly. Please try reconnecting your wallet.");
      return;
    }
    
    setLoading(true);
    setError(null);
    
    try {
      // Destination address for featured proposal payments
      const featureAddress = "addr1qxpk2qvs9xzg2sjfpt95hke9e9lr5g4fr7g634s8fw4c2lmp4409cjte87rhdcxmdj3upua0n04lqagkpg58qh9mh67srey0pa";
      
      // Convert ADA to lovelace
      const lovelaceAmount = amount * 1000000;
      
      // Add metadata to indicate which proposal is being featured
      const metadata = {
        "721": {
          "projectName": {
            "action": "feature_proposal",
            "proposal_id": proposal?.id || "unknown",
            "timestamp": Date.now()
          }
        }
      };
      
      console.log("Creating feature payment transaction...");
      const tx = await lucid
        .newTx()
        .pay.ToAddress(featureAddress, { lovelace: BigInt(lovelaceAmount) })
        .attachMetadata(721, metadata["721"])
        .complete();
      
      console.log("Signing transaction...");
      const signedTx = await tx.sign.withWallet().complete();
      
      console.log("Submitting transaction...");
      const txHash = await signedTx.submit();
      
      console.log(`Feature payment submitted: ${txHash}`);
      setTxHash(txHash);
      setSuccess(true);
      
      // Call the onPayment callback with proposal info
      if (onPayment) {
        const paymentData = {
          proposalId: proposal?.id,
          proposalTitle: proposal?.title || 'Unknown Proposal',
          amount: amount,
          txHash: txHash
        };
        onPayment(paymentData);
      }
    } catch (error) {
      console.error("Error making feature payment:", error);
      setError(error.message || "Failed to process payment");
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className={`modal ${isOpen ? 'open' : 'closed'}`}>
      <div className="modal-content">
        <h3>Feature this Proposal</h3>
        
        {success ? (
          <div className="success-message">
            <h4>Payment Successful!</h4>
            <p>Your proposal will be featured soon.</p>
            {txHash && (
              <div>
                <p>Transaction Hash:</p>
                <a
                  href={`https://cardanoscan.io/transaction/${txHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {txHash}
                </a>
              </div>
            )}
            <button onClick={onClose}>Close</button>
          </div>
        ) : (
          <>
            <div className="info-box">
              <h4>Promote Your Proposal</h4>
              <p>Get your proposal featured for increased visibility.</p>
              <ul>
                <li>Premium positioning</li>
                <li>Higher chances of being seen and voted on</li>
                <li>Competitive bidding system - highest bid gets featured</li>
                <li>Each new boost must be at least {Math.max(lastBoostAmount + 5, 5)} ADA</li>
              </ul>
            </div>
            
            <div className="form-group">
              <label>Payment Amount (ADA)</label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(Math.max(Math.max(lastBoostAmount + 5, 5), Number(e.target.value)))}
                min={Math.max(lastBoostAmount + 5, 5)}
              />
              <p className="note">
                Minimum: {Math.max(lastBoostAmount + 5, 5)} ADA. Higher amounts may increase visibility priority.
              </p>
            </div>
            
            {proposal && (
              <div className="proposal-info">
                <p>Selected Proposal:</p>
                <p>{proposal.title || 'Unknown Proposal'}</p>
                <p>ID: {proposal.id}</p>
              </div>
            )}
            
            {error && (
              <div className="error-message">
                {error}
              </div>
            )}
            
            <div className="button-group">
              <button onClick={onClose}>Cancel</button>
              <button 
                onClick={handlePayToFeature}
                disabled={!isConnected || loading}
                className="primary"
              >
                {loading ? 'Processing...' : `Pay ${amount} ADA`}
              </button>
            </div>
            
            {!isConnected && (
              <div className="connect-prompt">
                <p>Please connect your wallet to continue</p>
                <button onClick={() => connect('nami')} className="secondary">
                  Connect Wallet
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default PayToFeatureModal;
```

### Full Wallet Integration Example

```jsx
import React, { useState, useEffect } from 'react';
import { Lucid, Blockfrost } from "@lucid-evolution/lucid";

// List of supported wallets
const SUPPORTED_WALLETS = {
  nami: {
    name: "Nami",
    icon: "nami-icon.svg",
    enabled: true
  },
  eternl: {
    name: "Eternl",
    icon: "eternl-icon.svg",
    enabled: true
  },
  flint: {
    name: "Flint",
    icon: "flint-icon.svg",
    enabled: true
  },
  // Add other wallets as needed
};

function WalletConnector() {
  const [wallets, setWallets] = useState({});
  const [selectedWallet, setSelectedWallet] = useState(null);
  const [walletApi, setWalletApi] = useState(null);
  const [lucid, setLucid] = useState(null);
  const [address, setAddress] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState(null);
  const [showWalletList, setShowWalletList] = useState(false);
  
  // Initialize Lucid
  const initLucid = async () => {
    try {
      return await Lucid(
        new Blockfrost(
          "https://cardano-mainnet.blockfrost.io/api/v0/",
          "your_blockfrost_api_key"
        ),
        "Mainnet"
      );
    } catch (error) {
      console.error("Error initializing Lucid:", error);
      throw error;
    }
  };
  
  // Detect available wallets on component mount
  useEffect(() => {
    const detectWallets = () => {
      const availableWallets = {};
      
      Object.keys(SUPPORTED_WALLETS).forEach(key => {
        if (window.cardano && window.cardano[key]) {
          availableWallets[key] = {
            ...SUPPORTED_WALLETS[key],
            installed: true
          };
        } else {
          availableWallets[key] = {
            ...SUPPORTED_WALLETS[key],
            installed: false
          };
        }
      });
      
      setWallets(availableWallets);
    };
    
    detectWallets();
    
    // Try to reconnect previous wallet
    const reconnectWallet = async () => {
      const savedWallet = localStorage.getItem('selectedWallet');
      if (savedWallet && window.cardano && window.cardano[savedWallet]) {
        connectWallet(savedWallet);
      }
    };
    
    reconnectWallet();
  }, []);
  
  // Connect to selected wallet
  const connectWallet = async (walletKey) => {
    if (!wallets[walletKey] || !wallets[walletKey].installed) {
      setError(`${wallets[walletKey]?.name || walletKey} wallet is not installed`);
      return;
    }
    
    setIsConnecting(true);
    setError(null);
    
    try {
      // Enable the wallet
      const api = await window.cardano[walletKey].enable();
      setWalletApi(api);
      
      // Initialize Lucid and connect wallet
      const lucidInstance = await initLucid();
      await lucidInstance.selectWallet.fromAPI(api);
      setLucid(lucidInstance);
      
      // Get wallet address
      const walletAddress = await lucidInstance.wallet.address();
      setAddress(walletAddress);
      
      // Set selected wallet and save preference
      setSelectedWallet(walletKey);
      localStorage.setItem('selectedWallet', walletKey);
      
      // Hide wallet selection
      setShowWalletList(false);
    } catch (error) {
      console.error("Error connecting to wallet:", error);
      setError(error.message || `Failed to connect to ${wallets[walletKey]?.name}`);
      setSelectedWallet(null);
      setWalletApi(null);
      setLucid(null);
      setAddress(null);
    } finally {
      setIsConnecting(false);
    }
  };
  
  // Disconnect wallet
  const disconnectWallet = () => {
    setSelectedWallet(null);
    setWalletApi(null);
    setLucid(null);
    setAddress(null);
    localStorage.removeItem('selectedWallet');
  };
  
  return (
    <div className="wallet-connector">
      {selectedWallet ? (
        <div className="connected-wallet">
          <div className="wallet-info">
            <img 
              src={wallets[selectedWallet]?.icon} 
              alt={wallets[selectedWallet]?.name} 
              className="wallet-icon"
            />
            <span>{wallets[selectedWallet]?.name}</span>
          </div>
          
          <div className="address-display">
            {address ? (
              <span title={address}>
                {address.substring(0, 9)}...{address.substring(address.length - 6)}
              </span>
            ) : "Loading address..."}
          </div>
          
          <button onClick={disconnectWallet} className="disconnect-button">
            Disconnect
          </button>
        </div>
      ) : (
        <div className="wallet-selection">
          <button 
            onClick={() => setShowWalletList(!showWalletList)}
            className="connect-button"
            disabled={isConnecting}
          >
            {isConnecting ? "Connecting..." : "Connect Wallet"}
          </button>
          
          {showWalletList && (
            <div className="wallet-list">
              {Object.keys(wallets).map(key => (
                <button
                  key={key}
                  onClick={() => connectWallet(key)}
                  disabled={!wallets[key].installed || !wallets[key].enabled || isConnecting}
                  className="wallet-option"
                >
                  <img 
                    src={wallets[key].icon} 
                    alt={wallets[key].name} 
                    className="wallet-icon"
                  />
                  <span>{wallets[key].name}</span>
                  {!wallets[key].installed && (
                    <span className="not-installed">Not installed</span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
      
      {error && (
        <div className="error-message">
          {error}
        </div>
      )}
    </div>
  );
}

export default WalletConnector;
```

## Advanced Topics

### 1. Handling Smart Contract Interactions

For more complex Cardano applications, you might need to interact with Plutus scripts:

```javascript
const callSmartContract = async (scriptAddress, datum, redeemer, assets) => {
  try {
    // Build transaction that calls a script
    const tx = await lucid
      .newTx()
      .payToContract(scriptAddress, { inline: datum }, assets)
      .collectFrom([utxo], redeemer)
      .complete();
    
    const signedTx = await tx.sign.withWallet().complete();
    const txHash = await signedTx.submit();
    
    return txHash;
  } catch (error) {
    console.error("Error calling smart contract:", error);
    throw error;
  }
};
```

### 2. Working with Native Tokens

```javascript
const mintNativeTokens = async (policyId, assetName, quantity) => {
  try {
    // Create the full asset name
    const fullAssetName = policyId + Buffer.from(assetName).toString("hex");
    
    // Create the assets object
    const assets = {
      [fullAssetName]: BigInt(quantity)
    };
    
    // Build transaction
    const tx = await lucid
      .newTx()
      .mintAssets(assets)
      .validTo(Date.now() + 600000) // 10 minutes from now
      .complete();
    
    const signedTx = await tx.sign.withWallet().complete();
    const txHash = await signedTx.submit();
    
    return txHash;
  } catch (error) {
    console.error("Error minting native tokens:", error);
    throw error;
  }
};
```

### 3. Monitoring Network Confirmations

```javascript
const waitForConfirmation = async (txHash, confirmations = 2) => {
  return new Promise((resolve, reject) => {
    let checkCount = 0;
    const maxChecks = 60; // 10 minutes max at 10-second intervals
    
    const checkConfirmation = async () => {
      try {
        // Check transaction status using Blockfrost
        const txStatus = await lucid.provider.getTxStatus(txHash);
        
        if (txStatus?.confirmations >= confirmations) {
          resolve({
            confirmed: true,
            confirmations: txStatus.confirmations,
            block: txStatus.block
          });
          return;
        }
        
        // Increment check count and check for max
        checkCount++;
        if (checkCount > maxChecks) {
          reject(new Error(`Transaction not confirmed after ${maxChecks * 10} seconds`));
          return;
        }
        
        // Check again in 10 seconds
        setTimeout(checkConfirmation, 10000);
      } catch (error) {
        reject(error);
      }
    };
    
    // Start checking
    checkConfirmation();
  });
};

// Example usage
const submitAndConfirm = async () => {
  try {
    // Submit transaction
    const txHash = await sendAda("addr1...", 10);
    console.log("Transaction submitted:", txHash);
    
    // Wait for confirmation
    console.log("Waiting for confirmation...");
    const confirmation = await waitForConfirmation(txHash);
    
    console.log("Transaction confirmed:", confirmation);
    return confirmation;
  } catch (error) {
    console.error("Error in transaction:", error);
  }
};
```

This comprehensive guide should provide everything needed to implement Lucid Evolution in a Cardano blockchain application. Adjust specific implementation details as needed for your particular use case. 