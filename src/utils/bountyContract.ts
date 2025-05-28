// Bounty Contract Utilities
import { Data, SpendingValidator, validatorToAddress, paymentCredentialOf } from "@lucid-evolution/lucid";

// Always True Contract Constants (for testing and simple bounties)
export const ALWAYS_TRUE_SCRIPT_CBOR = "585c01010029800aba2aba1aab9eaab9dab9a4888896600264653001300600198031803800cc0180092225980099b8748008c01cdd500144c8cc892898050009805180580098041baa0028b200c180300098019baa0068a4d13656400401";
export const ALWAYS_TRUE_SCRIPT_HASH = "d27ccc13fab5b782984a3d1f99353197ca1a81be069941ffc003ee75";

// Convert ADA to lovelace
export const adaToLovelace = (ada: number): bigint => {
  return BigInt(Math.floor(ada * 1_000_000));
};

// Create simple datum for always_true contract
export const createDatum = (creatorPkh: string, deadline: bigint | null) => {
  console.log("Creating simple datum for always_true contract");
  
  try {
    // For always_true contract, we can use any simple data
    // Let's use a simple BigInt for testing (BigInt is the proper Plutus integer type)
    const simpleDatum = BigInt(42);
    const datumCbor = Data.to(simpleDatum);
    
    console.log("✅ Generated simple datum CBOR:", datumCbor);
    return datumCbor;
    
  } catch (error) {
    console.error("❌ Error creating datum:", error);
    throw error;
  }
};

// Create simple redeemer for always_true contract
export const createRedeemer = (action: "Award" | "Cancel") => {
  console.log(`Creating simple ${action} redeemer for always_true contract`);
  
  try {
    // For always_true contract, we can use any simple data
    // Use BigInt for simplicity (0 for Award, 1 for Cancel)
    const simpleRedeemer = action === "Award" ? BigInt(0) : BigInt(1);
    const redeemerCbor = Data.to(simpleRedeemer);
    
    console.log("✅ Generated simple redeemer CBOR:", redeemerCbor);
    return redeemerCbor;
    
  } catch (error) {
    console.error("❌ Error creating redeemer:", error);
    throw error;
  }
};

// Helper function to detect network from address
export const getNetworkFromAddress = (address: string): "Mainnet" | "Preprod" => {
  if (address.startsWith('addr_test')) return "Preprod";
  if (address.startsWith('addr')) return "Mainnet";
  return "Mainnet"; // Default fallback
};

// Helper function to validate address network compatibility
export const validateAddressNetwork = (address: string, expectedNetwork: "Mainnet" | "Preprod"): boolean => {
  const addressNetwork = getNetworkFromAddress(address);
  return addressNetwork === expectedNetwork;
};

// Get script address for the bounty contract
export const getBountyScriptAddress = (network: "Mainnet" | "Preprod"): string => {
  const script: SpendingValidator = {
    type: "PlutusV3",
    script: ALWAYS_TRUE_SCRIPT_CBOR
  };
  
  return validatorToAddress(network, script);
};

// Cancel a bounty and return funds to creator
export const cancelBountyContract = async (
  lucid: any,
  walletAddress: string,
  contractTxHash: string,
  contractAddress: string
): Promise<string> => {
  console.log("🔄 Starting bounty cancellation...");
  console.log("Contract TX Hash:", contractTxHash);
  console.log("Contract Address:", contractAddress);
  
  // Get network and script address
  const network = getNetworkFromAddress(walletAddress);
  const script = { type: "PlutusV3" as const, script: ALWAYS_TRUE_SCRIPT_CBOR };
  const scriptAddress = validatorToAddress(network, script);
  
  console.log("Network:", network);
  console.log("Script Address:", scriptAddress);
  
  // Verify the contract address matches our script
  if (contractAddress !== scriptAddress) {
    throw new Error(`Contract address mismatch. Expected: ${scriptAddress}, Got: ${contractAddress}`);
  }
  
  // Get UTXOs at the script address
  const scriptUtxos = await lucid.utxosAt(scriptAddress);
  console.log("Script UTXOs found:", scriptUtxos.length);
  
  if (scriptUtxos.length === 0) {
    throw new Error("No UTXOs found at the contract address");
  }
  
  // Find the UTXO that matches our transaction hash
  const targetUtxo = scriptUtxos.find((utxo: any) => utxo.txHash === contractTxHash);
  
  if (!targetUtxo) {
    throw new Error(`UTXO with transaction hash ${contractTxHash} not found at contract address`);
  }
  
  console.log("Found target UTXO:", targetUtxo);
  
  // Validate UTXO has valid lovelace amount
  if (!targetUtxo.assets?.lovelace || BigInt(targetUtxo.assets.lovelace) <= 0) {
    throw new Error("Invalid lovelace amount in UTXO");
  }
  
  // Get creator payment credential
  const currentWalletCredential = paymentCredentialOf(walletAddress);
  if (!currentWalletCredential || currentWalletCredential.type !== 'Key') {
    throw new Error('Could not get payment credential from wallet address');
  }
  
  const currentWalletPkh = currentWalletCredential.hash;
  console.log("Creator PKH:", currentWalletPkh);
  
  // Create Cancel redeemer
  const cancelRedeemer = createRedeemer("Cancel");
  console.log("Using Cancel redeemer:", cancelRedeemer);
  
  // Build transaction to return funds to creator
  console.log("🔧 Building cancel transaction...");
  const tx = await lucid
    .newTx()
    .collectFrom([targetUtxo], cancelRedeemer)
    .pay.ToAddress(walletAddress, { lovelace: BigInt(targetUtxo.assets.lovelace) })
    .attach.SpendingValidator(script)
    .addSigner(walletAddress)
    .addSignerKey(currentWalletPkh)
    .complete();
  
  console.log("✅ Transaction built successfully");
  
  // Sign and submit
  const signedTx = await tx.sign.withWallet().complete();
  const txHash = await signedTx.submit();
  
  console.log("🎉 Bounty cancelled successfully! TX:", txHash);
  return txHash;
};

// Export the re-exported functions from Lucid Evolution
export { validatorToAddress, paymentCredentialOf }; 