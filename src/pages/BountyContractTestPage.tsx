import React, { useState, useEffect } from 'react';
import { useWallet } from '../contexts/WalletContext';
import { 
  Box, 
  Button, 
  Container, 
  Heading, 
  Text, 
  VStack, 
  HStack, 
  Input, 
  FormControl, 
  FormLabel, 
  useToast, 
  Card, 
  CardHeader, 
  CardBody, 
  CardFooter,
  Divider,
  Switch,
  Badge,
  Stack,
  NumberInput,
  NumberInputField
} from '@chakra-ui/react';
import plutusBlueprint from '../bounty-contract/plutus.json';
import { adaToLovelace } from '../utils/lucidEvolution';
import { Data, Constr } from 'lucid-cardano';

// Define UTxO type
interface BountyUtxo {
  txHash: string;
  outputIndex: number;
  assets: {
    lovelace: string;
    [key: string]: string;
  };
  datumHash?: string;
  datum?: string;
}

// Enhanced UTxO type with decoded datum
interface EnhancedBountyUtxo extends BountyUtxo {
  decodedDatum?: any;
  amount: number;
  lovelace: string;
}

// Define types for our datum and redeemers
type BountyDatum = {
  creator: string;
  deadline: { Some: string } | { None: null };
};

type BountyRedeemer = 
  | { Award: {} }
  | { Cancel: {} };

const BountyContractTestPage: React.FC = () => {
  const { lucid, walletAddress, walletBalance, refreshBalance } = useWallet();
  const [scriptAddress, setScriptAddress] = useState<string>('');
  const [bountyAmount, setBountyAmount] = useState<number>(5);
  const [deadline, setDeadline] = useState<boolean>(true);
  const [deadlineDays, setDeadlineDays] = useState<number>(30);
  const [winnerAddress, setWinnerAddress] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [utxos, setUtxos] = useState<EnhancedBountyUtxo[]>([]);
  const [selectedUtxo, setSelectedUtxo] = useState<string>('');
  const toast = useToast();

  // Import specific contract info - make sure we select the 'always_true.always_true.spend' validator
  // which is the first one in our plutus.json file
  let CONTRACT_CBOR = plutusBlueprint.validators[0].compiledCode;

  // Log more validator information
  console.log("Available validators in plutus.json:");
  for (let i = 0; i < plutusBlueprint.validators.length; i++) {
    console.log(
      `Validator #${i}: ${plutusBlueprint.validators[i].title}, ` +
      `hash: ${plutusBlueprint.validators[i].hash}, ` +
      `CBOR length: ${plutusBlueprint.validators[i].compiledCode.length}`
    );
  }
  console.log(`Selected validator: ${plutusBlueprint.validators[0].title}`);
  console.log(`CBOR code first 50 chars: ${CONTRACT_CBOR.substring(0, 50)}...`);

  // Add a function to check if bounty-contract and new-bounty CBORs are different
  const checkContractCBOR = async () => {
    try {
      const response1 = await fetch('/bounty-contract/plutus.json');
      if (!response1.ok) {
        console.error("Failed to fetch bounty-contract plutus.json");
        return;
      }
      const data1 = await response1.json();
      
      const response2 = await fetch('/new-bounty/bounty/plutus.json');
      if (!response2.ok) {
        console.error("Failed to fetch new-bounty plutus.json");
        return;
      }
      const data2 = await response2.json();
      
      const cbor1 = data1.validators[0].compiledCode;
      const cbor2 = data2.validators[0].compiledCode;
      
      console.log("CBOR comparison:");
      console.log("bounty-contract CBOR first 50 chars:", cbor1.substring(0, 50));
      console.log("new-bounty CBOR first 50 chars:", cbor2.substring(0, 50));
      console.log("Are they the same?", cbor1 === cbor2);
      
      // Also log the hash from Lucid's calculation
      if (lucid) {
        const hash1 = lucid.utils.validatorToScriptHash({ type: "PlutusV2", script: cbor1 });
        const hash2 = lucid.utils.validatorToScriptHash({ type: "PlutusV2", script: cbor2 });
        console.log("Hash from bounty-contract:", hash1);
        console.log("Hash from new-bounty:", hash2);
      }
    } catch (error) {
      console.error("Error comparing CBORs:", error);
    }
  };

  // Call this on component mount
  useEffect(() => {
    if (lucid) {
      checkContractCBOR();
    }
  }, [lucid]);

  // Force-reload plutus.json to ensure we have the latest version
  useEffect(() => {
    try {
      console.log("Using pre-imported plutus.json");
      // Use the imported plutus.json directly instead of trying to fetch it
      if (plutusBlueprint && plutusBlueprint.validators && plutusBlueprint.validators[0]) {
        // Update the CBOR to the latest version
        CONTRACT_CBOR = plutusBlueprint.validators[0].compiledCode;
        console.log("Using original CONTRACT_CBOR from import:", CONTRACT_CBOR);
        
        // Re-init script address with the CBOR
        if (lucid) {
          try {
            // Create script reference using hash instead of the raw CBOR
            const scriptHash = lucid.utils.validatorToScriptHash({
              type: "PlutusV2",
              script: CONTRACT_CBOR
            });
            
            console.log("Using script hash from original CBOR (as PlutusV2):", scriptHash);
            const scriptRef = { 
              type: "PlutusV2",
              script: CONTRACT_CBOR
            };
            
            // Log the actual script hash for validation
            console.log("Script hash for validator:", scriptHash);
            
            // Get script hash then convert to address
            const address = lucid.utils.credentialToAddress(
              lucid.utils.scriptHashToCredential(scriptHash)
            );
            
            setScriptAddress(address);
            console.log('Script hash:', scriptHash);
            console.log('Script address:', address);
          } catch (error) {
            console.error('Error setting up script address:', error);
          }
        }
      }
    } catch (e) {
      console.error("Error with plutus.json handling:", e);
    }
  }, [lucid]);

  // Setup script address when lucid is ready
  useEffect(() => {
    const setupScriptAddress = async () => {
      if (lucid) {
        try {
          // Create script reference using hash instead of the raw CBOR
          const scriptHash = lucid.utils.validatorToScriptHash({
            type: "PlutusV2",
            script: CONTRACT_CBOR
          });
          
          console.log("Using script hash from original CBOR (as PlutusV2):", scriptHash);
          const scriptRef = { 
            type: "PlutusV2",
            script: CONTRACT_CBOR
          };
          
          // Log the actual script hash for validation
          console.log("Script hash for validator:", scriptHash);
          
          // Get script hash then convert to address
          const address = lucid.utils.credentialToAddress(
            lucid.utils.scriptHashToCredential(scriptHash)
          );
          
          setScriptAddress(address);
          console.log('Script hash:', scriptHash);
          console.log('Script address:', address);
          
          // Log info about the contract itself
          console.log('Contract CBOR (first 100 chars):', CONTRACT_CBOR.substring(0, 100) + '...');
          
          // Verify if there are already UTXOs at this address
          try {
            const scriptUtxos = await lucid.utxosAt(address);
            console.log('UTXOs found at script address:', scriptUtxos.length);
          } catch (utxoError) {
            console.error('Error checking UTXOs at script address:', utxoError);
          }
        } catch (error) {
          console.error('Error setting up script address:', error);
          toast({
            title: 'Error',
            description: 'Failed to set up contract address: ' + (error instanceof Error ? error.message : String(error)),
            status: 'error',
            duration: 5000,
            isClosable: true,
          });
        }
      }
    };

    setupScriptAddress();
  }, [lucid, toast]);

  // Fetch UTXOs at script address
  const fetchScriptUtxos = async () => {
    if (!lucid || !scriptAddress) return;
    
    try {
      setLoading(true);
      console.log("Attempting to fetch UTXOs at script address:", scriptAddress);
      
      try {
        const scriptUtxos = await lucid.utxosAt(scriptAddress);
        
        // Process UTXOs with datum decoding
        const bountyUtxos = scriptUtxos.map((utxo: any) => {
          let decodedDatum = null;
          
          // Try to decode datum if it exists
          if (utxo.datum) {
            try {
              decodedDatum = Data.from(utxo.datum);
              console.log('Decoded datum:', decodedDatum);
              
              // Enhanced logging
              console.log('Datum raw hex:', utxo.datum);
              try {
                console.log('Datum type:', typeof decodedDatum);
                if (decodedDatum && typeof decodedDatum === 'object') {
                  console.log('Datum keys:', Object.keys(decodedDatum));
                  if ('index' in decodedDatum) {
                    console.log('Datum index:', decodedDatum.index);
                  }
                  if ('fields' in decodedDatum) {
                    console.log('Datum fields:', decodedDatum.fields);
                  }
                }
              } catch (e) {
                console.warn('Error examining datum details:', e);
              }
            } catch (e) {
              console.warn('Failed to decode datum:', e);
            }
          }
          
          return {
            txHash: utxo.txHash,
            outputIndex: utxo.outputIndex,
            amount: Number(utxo.assets.lovelace || 0) / 1_000_000,
            lovelace: utxo.assets.lovelace,
            datumHash: utxo.datumHash,
            datum: utxo.datum,
            decodedDatum
          };
        });
        
        setUtxos(bountyUtxos);
        
        if (bountyUtxos.length === 0) {
          toast({
            title: 'No UTXOs Found',
            description: 'No bounty UTXOs found at script address. You may need to create a bounty first.',
            status: 'info',
            duration: 3000,
            isClosable: true,
          });
        } else {
          toast({
            title: 'UTXOs Fetched',
            description: `Found ${bountyUtxos.length} bounty UTXOs at script address`,
            status: 'info',
            duration: 3000,
            isClosable: true,
          });
        }
      } catch (blockfrostError) {
        console.error('Blockfrost API error:', blockfrostError);
        toast({
          title: 'API Error',
          description: 'Error fetching UTXOs from Blockfrost API. This might mean there are no UTXOs at the script address yet.',
          status: 'warning',
          duration: 5000,
          isClosable: true,
        });
        setUtxos([]);
      }
    } catch (error) {
      console.error('Error fetching script UTXOs:', error);
      toast({
        title: 'Error',
        description: 'Failed to fetch UTXOs from script address',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  // Create a new bounty by locking funds in the contract
  const createBounty = async () => {
    if (!lucid || !walletAddress || !scriptAddress) {
      toast({
        title: 'Wallet Not Connected',
        description: 'Please connect your wallet first',
        status: 'warning',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    try {
      setLoading(true);
      
      // Get the verification key hash from the wallet address
      const { paymentCredential } = lucid.utils.getAddressDetails(walletAddress);
      
      if (!paymentCredential || paymentCredential.type !== 'Key') {
        throw new Error('Could not get payment credential from wallet address');
      }
      
      const creatorPkh = paymentCredential.hash;
      
      // For debugging purposes
      console.log('Creator PKH:', creatorPkh);
      console.log('Script address:', scriptAddress);
      
      // Create the proper datum structure for the contract with creator and optional deadline
      const deadlineTimestamp = deadline ? BigInt(Math.floor(Date.now()/1000) + deadlineDays * 86400) : null;
      const deadlineForDisplay = deadline ? new Date(Math.floor(Date.now()) + deadlineDays * 86400 * 1000).toLocaleString() : 'None';
      console.log('Creating bounty with deadline:', deadlineForDisplay);
      
      // Create a structured datum with creator and optional deadline
      // The plutus.json indicates the validator expects 'Datum', not 'Option<Datum>'.
      // So, we construct 'Datum' directly.
      const actualDatum = new Constr(0, [  // Datum constructor (index 0)
        creatorPkh,  // First field: creator's pubkey hash
        deadline ? new Constr(0, [deadlineTimestamp]) : new Constr(1, [])  // Second field: Option<Int>
      ]);
      const datumData = Data.to(actualDatum);
      console.log('Using structured datum (Datum, not Option<Datum>):', datumData);
      
      const lovelaceAmount = adaToLovelace(bountyAmount);
      
      try {
        // Lock the funds at the script address with proper datum
        const tx = await lucid
          .newTx()
          .payToContract(
            scriptAddress, 
            { inline: datumData },
            { lovelace: lovelaceAmount }
          )
          .complete();
          
        // Sign and submit
        const signedTx = await tx.sign().complete();
        const txHash = await signedTx.submit();
        
        toast({
          title: 'Funds Locked at Contract',
          description: `Transaction submitted: ${txHash}`,
          status: 'success',
          duration: 5000,
          isClosable: true,
        });
        
        // Refresh wallet balance
        setTimeout(() => {
          refreshBalance();
          fetchScriptUtxos();
        }, 5000);
      } catch (error) {
        console.error('Error creating bounty:', error);
        toast({
          title: 'Error',
          description: error instanceof Error ? error.message : 'Failed to create bounty',
          status: 'error',
          duration: 5000,
          isClosable: true,
        });
      } finally {
        setLoading(false);
      }
    } catch (error) {
      console.error('Error creating bounty:', error);
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to create bounty',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    }
  };

  // Award bounty to a winner with the simplest possible approach
  const awardBounty = async () => {
    if (!lucid || !walletAddress || !selectedUtxo || !winnerAddress) {
      toast({
        title: 'Missing Information',
        description: 'Please select a UTXO and enter a winner address',
        status: 'warning',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    try {
      setLoading(true);
      
      // Validate the winner address first
      let winnerAddressDetails;
      try {
        // Check if address is valid using Lucid's utility
        winnerAddressDetails = lucid.utils.getAddressDetails(winnerAddress);
        if (!winnerAddressDetails) {
          throw new Error('Invalid address format');
        }
        console.log("Winner address validated:", winnerAddressDetails);
      } catch (addressError) {
        console.error('Invalid winner address:', addressError);
        toast({
          title: 'Invalid Address',
          description: 'The winner address format is not valid',
          status: 'error',
          duration: 5000,
          isClosable: true,
        });
        setLoading(false);
        return;
      }
      
      // Find the selected UTXO
      const utxo = utxos.find(u => `${u.txHash}#${u.outputIndex}` === selectedUtxo);
      if (!utxo) throw new Error('Selected UTXO not found');
      
      // Inspect detailed information about the UTxO
      console.log('Selected UTxO detail:', utxo);
      
      // Get the current user's PKH for signing
      const { paymentCredential } = lucid.utils.getAddressDetails(walletAddress);
      if (!paymentCredential || paymentCredential.type !== 'Key') {
        throw new Error('Could not get payment credential from wallet address');
      }
      const userPkh = paymentCredential.hash;
      console.log("Current user PKH:", userPkh);
      
      // Get a complete UTxO representation
      const fullUTxO = {
        txHash: utxo.txHash,
        outputIndex: utxo.outputIndex,
        assets: {
          lovelace: BigInt(utxo.lovelace)
        },
        address: scriptAddress,
        datum: utxo.datum,
        datumHash: utxo.datumHash,
      };
      
      // Inspect datum to understand its structure
      if (utxo.datum) {
        try {
          const decodedDatum = Data.from(utxo.datum);
          console.log("UTxO datum full details:", decodedDatum);
          
          // Log datum info to see what type/structure it has
          if (typeof decodedDatum === 'object') {
            console.log("Datum type:", typeof decodedDatum);
            if ('fields' in decodedDatum) {
              console.log("Datum is a Constr with fields:", decodedDatum.fields);
            }
            if ('index' in decodedDatum) {
              console.log("Datum Constr index:", decodedDatum.index);
            }
          }
        } catch (e) {
          console.error("Failed to decode datum:", e);
        }
      }
      
      try {
        console.log("Preparing to award bounty with UTxO:", fullUTxO);
        
        // Create Award redeemer as a simple enum variant (no fields)
        // In Aiken, Award is index 0, Cancel is index 1
        const awardRedeemer = Data.to(new Constr(0, [])); // Award variant, no fields
        console.log("Using Award redeemer:", awardRedeemer);
        
        // Calculate the exact lovelace amount
        const lovelaceAmount = BigInt(utxo.lovelace);
        console.log("Lovelace amount to transfer:", lovelaceAmount.toString());
        
        // Create a simple transaction
        console.log("Building simplified transaction...");
        const simpleTx = lucid.newTx();
        
        // Collect from the UTxO with our simple redeemer
        simpleTx.collectFrom([fullUTxO], awardRedeemer)
               .attachSpendingValidator({
                 type: "PlutusV2",
                 script: CONTRACT_CBOR
               })
               .addSignerKey(userPkh)
               .payToAddress(winnerAddress, { lovelace: lovelaceAmount });
        
        // Set validity range liberally
        simpleTx.validFrom(Date.now() - 600000); // 10 min in the past
        simpleTx.validTo(Date.now() + 3600000);  // 1 hour in the future
        
        console.log("Transaction structure created, completing...");
        const tx = await simpleTx.complete();
        
        // Detailed transaction examination
        console.log("Transaction structure details:");
        if (tx.txComplete) {
          console.log("Transaction has txComplete property");
          try {
            const txBody = tx.txComplete.body();
            console.log("Transaction body available:", !!txBody);
            
            if (txBody) {
              // Log relevant details
              const inputs = txBody.inputs();
              console.log("Number of inputs:", inputs?.len());
              
              const redeemers = tx.txComplete.witness_set().redeemers();
              console.log("Redeemers available:", !!redeemers);
              if (redeemers) {
                console.log("Number of redeemers:", redeemers.len());
                // Try to examine redeemer details
                try {
                  for (let i = 0; i < redeemers.len(); i++) {
                    const redeemer = redeemers.get(i);
                    console.log(`Redeemer ${i}:`, redeemer);
                  }
                } catch (e) {
                  console.log("Error examining redeemers:", e);
                }
              }
            }
          } catch (e) {
            console.log("Error examining transaction details:", e);
          }
        }
        
        console.log("Transaction completed, signing...");
        const signedTx = await tx.sign().complete();
        
        console.log("Submitting transaction...");
        const txHash = await signedTx.submit();
        console.log("Transaction submitted successfully:", txHash);
        
        toast({
          title: 'Bounty Awarded',
          description: `Transaction submitted: ${txHash}`,
          status: 'success',
          duration: 5000,
          isClosable: true,
        });
        
        // Refresh data
        setTimeout(() => {
          refreshBalance();
          fetchScriptUtxos();
          setSelectedUtxo('');
          setWinnerAddress('');
        }, 5000);
      } catch (txError) {
        console.error("Transaction error:", txError);
        
        // More detailed error handling
        let errorMessage = "Unknown transaction error";
        if (typeof txError === 'string') {
          errorMessage = txError;
        } else if (txError instanceof Error) {
          errorMessage = txError.message;
          // Check for specific error patterns
          if (errorMessage.includes("empty list")) {
            errorMessage = "Transaction validation failed: 'empty list' error. This might be related to redeemer formatting. Try using 'Data.to(new Constr(0, []))' instead of Data.void().";
          } else if (errorMessage.includes("script execution")) {
            errorMessage = "Script execution failed. Check script parameters and validator logic.";
          }
        }
        
        toast({
          title: 'Transaction Error',
          description: errorMessage,
          status: 'error',
          duration: 8000,
          isClosable: true,
        });
      } finally {
        setLoading(false);
      }
    } catch (error) {
      console.error('Error awarding bounty:', error);
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to award bounty',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
      setLoading(false);
    }
  };

  // Cancel bounty and return funds to creator
  const cancelBounty = async () => {
    if (!lucid || !walletAddress || !selectedUtxo) {
      toast({
        title: 'Missing Information',
        description: 'Please select a UTXO to cancel',
        status: 'warning',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    try {
      setLoading(true);
      
      // Find the selected UTXO
      const utxo = utxos.find(u => `${u.txHash}#${u.outputIndex}` === selectedUtxo);
      if (!utxo) throw new Error('Selected UTXO not found');
      
      // Inspect detailed information about the UTxO
      console.log('Selected UTxO for cancel:', utxo);
      
      // Get the current user's PKH for signing
      const { paymentCredential } = lucid.utils.getAddressDetails(walletAddress);
      if (!paymentCredential || paymentCredential.type !== 'Key') {
        throw new Error('Could not get payment credential from wallet address');
      }
      const userPkh = paymentCredential.hash;
      console.log("Current user PKH:", userPkh);
      
      // Get a complete UTxO representation
      const fullUTxO = {
        txHash: utxo.txHash,
        outputIndex: utxo.outputIndex,
        assets: {
          lovelace: BigInt(utxo.lovelace)
        },
        address: scriptAddress,
        datum: utxo.datum,
        datumHash: utxo.datumHash,
      };
      
      // Create Cancel redeemer as a simple enum variant (no fields)
      // In Aiken, Award is index 0, Cancel is index 1
      const cancelRedeemer = Data.to(new Constr(1, [])); // Cancel variant, no fields
      console.log("Using Cancel redeemer:", cancelRedeemer);
      
      try {
        // Build transaction
        const tx = await lucid
          .newTx()
          .collectFrom([fullUTxO], cancelRedeemer)
          .payToAddress(walletAddress, { lovelace: BigInt(utxo.lovelace) })
          .attachSpendingValidator({
            type: "PlutusV2",
            script: CONTRACT_CBOR
          })
          .addSignerKey(userPkh)
          .validFrom(Date.now() - 600000) // 10 min in the past for safety
          .validTo(Date.now() + 3600000) // 1 hour in the future
          .complete();
          
        // Sign and submit
        const signedTx = await tx.sign().complete();
        console.log("Transaction signed, submitting...");

        const txHash = await signedTx.submit();
        console.log("Transaction submitted:", txHash);
        
        toast({
          title: 'Bounty Cancelled',
          description: `Transaction submitted: ${txHash}`,
          status: 'success',
          duration: 5000,
          isClosable: true,
        });
        
        // Refresh data
        setTimeout(() => {
          refreshBalance();
          fetchScriptUtxos();
          setSelectedUtxo('');
        }, 5000);
      } catch (txError) {
        console.error("Transaction error:", txError);
        
        // More detailed error handling
        let errorMessage = "Unknown transaction error";
        if (typeof txError === 'string') {
          errorMessage = txError;
        } else if (txError instanceof Error) {
          errorMessage = txError.message;
          // Check for specific error patterns
          if (errorMessage.includes("empty list")) {
            errorMessage = "Transaction validation failed: 'empty list' error. This might be related to redeemer formatting. Try using 'Data.to(new Constr(0, []))' instead of Data.void().";
          } else if (errorMessage.includes("script execution")) {
            errorMessage = "Script execution failed. Check script parameters and validator logic.";
          }
        }
        
        toast({
          title: 'Transaction Error',
          description: errorMessage,
          status: 'error',
          duration: 8000,
          isClosable: true,
        });
      }
      
    } catch (error) {
      console.error('Error cancelling bounty:', error);
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to cancel bounty',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box bg="white" color="black" minH="100vh">
      <Container maxW="container.xl" py={10}>
        <Box mb={8} textAlign="center">
          <Heading as="h1" size="xl" mb={3} color="black">Bounty Smart Contract</Heading>
          <Text mb={4} color="gray.700">
            Create, manage, and award bounties using the Cardano blockchain.
          </Text>
          <Text fontWeight="medium" color="gray.600">
            Current wallet balance: {walletBalance ? (Number(walletBalance) / 1_000_000).toFixed(6) : '0'} ₳
          </Text>
        </Box>

        <HStack spacing={0} mb={10} align="stretch">
          {/* Create Bounty Card */}
          <Card 
            flex={1} 
            borderWidth="1px" 
            borderColor="gray.200" 
            borderRadius="lg" 
            overflow="hidden"
            boxShadow="sm"
            mr={4}
            height="100%"
            bg="white"
          >
            <CardHeader bg="white" borderBottom="1px" borderColor="gray.200">
              <Heading size="md" color="black">Create New Bounty</Heading>
            </CardHeader>
            <CardBody p={6} bg="white">
              <VStack spacing={6} align="flex-start">
                <FormControl>
                  <FormLabel color="black">Contract Address</FormLabel>
                  <Input 
                    value={scriptAddress} 
                    isReadOnly 
                    bg="white" 
                    color="black"
                    borderColor="gray.300"
                    fontSize="sm"
                  />
                </FormControl>
                
                <FormControl>
                  <FormLabel color="black">Bounty Amount (₳)</FormLabel>
                  <NumberInput 
                    min={1} 
                    value={bountyAmount} 
                    onChange={(_, value) => setBountyAmount(value)}
                  >
                    <NumberInputField 
                      borderColor="gray.300" 
                      _hover={{ borderColor: "gray.400" }}
                      color="black"
                      bg="white"
                    />
                  </NumberInput>
                </FormControl>
                
                <FormControl display="flex" alignItems="center">
                  <FormLabel mb="0" color="black">Set Deadline</FormLabel>
                  <Switch 
                    isChecked={deadline} 
                    onChange={(e) => setDeadline(e.target.checked)}
                    colorScheme="blue"
                  />
                </FormControl>
                
                {deadline && (
                  <FormControl>
                    <FormLabel color="black">Deadline (days from now)</FormLabel>
                    <NumberInput 
                      min={1} 
                      value={deadlineDays} 
                      onChange={(_, value) => setDeadlineDays(value)}
                    >
                      <NumberInputField 
                        borderColor="gray.300" 
                        _hover={{ borderColor: "gray.400" }}
                        color="black"
                        bg="white"
                      />
                    </NumberInput>
                  </FormControl>
                )}
              </VStack>
            </CardBody>
            <CardFooter bg="white" borderTop="1px" borderColor="gray.200">
              <Button 
                colorScheme="blue" 
                onClick={createBounty} 
                isLoading={loading} 
                isDisabled={!lucid || !scriptAddress || !walletAddress}
                size="md"
                width="100%"
                fontWeight="medium"
                bg="blue.500" 
                color="white"
                _hover={{ bg: "blue.600" }}
              >
                Create Bounty
              </Button>
            </CardFooter>
          </Card>

          {/* Manage Bounties Card */}
          <Card 
            flex={1} 
            borderWidth="1px" 
            borderColor="gray.200" 
            borderRadius="lg" 
            overflow="hidden"
            boxShadow="sm"
            height="100%"
            bg="white"
          >
            <CardHeader bg="white" borderBottom="1px" borderColor="gray.200">
              <Heading size="md" color="black">Manage Bounties</Heading>
            </CardHeader>
            <CardBody p={6} bg="white">
              <VStack spacing={6} align="flex-start" width="100%">
                <Button 
                  onClick={fetchScriptUtxos} 
                  isLoading={loading}
                  isDisabled={!lucid || !scriptAddress}
                  colorScheme="teal"
                  size="md"
                  width="100%"
                  fontWeight="medium"
                  bg="teal.500" 
                  color="white"
                  _hover={{ bg: "teal.600" }}
                >
                  Fetch Bounty UTXOs
                </Button>
                
                {utxos.length > 0 ? (
                  <VStack spacing={4} align="stretch" width="100%">
                    <FormControl>
                      <FormLabel color="black">Select Bounty</FormLabel>
                      <Box maxH="200px" overflowY="auto" borderWidth="1px" borderColor="gray.200" borderRadius="md" bg="white">
                        {utxos.map((utxo) => (
                          <Box 
                            key={`${utxo.txHash}#${utxo.outputIndex}`} 
                            p={4} 
                            borderBottomWidth={1}
                            borderColor="gray.200" 
                            cursor="pointer"
                            bg={selectedUtxo === `${utxo.txHash}#${utxo.outputIndex}` ? "gray.100" : "white"}
                            onClick={() => setSelectedUtxo(`${utxo.txHash}#${utxo.outputIndex}`)}
                            _hover={{ bg: selectedUtxo === `${utxo.txHash}#${utxo.outputIndex}` ? "gray.100" : "gray.50" }}
                            transition="background 0.2s"
                            _last={{ borderBottomWidth: 0 }}
                            color="black"
                          >
                            <HStack justifyContent="space-between">
                              <Text fontWeight="bold" color="black">{utxo.amount.toFixed(6)} ₳</Text>
                              <Badge colorScheme="blue" variant="subtle">UTXO #{utxo.outputIndex}</Badge>
                            </HStack>
                            <Text fontSize="xs" color="gray.600" isTruncated>
                              {utxo.txHash.slice(0, 10)}...{utxo.txHash.slice(-10)}
                            </Text>
                            {utxo.decodedDatum && (
                              <VStack align="flex-start" mt={2} spacing={1}>
                                <Text fontSize="xs" fontWeight="medium" color="black">Datum Info:</Text>
                                {/* Check if it's a Constr with fields */}
                                {utxo.decodedDatum.fields && utxo.decodedDatum.fields.length > 0 && (
                                  <Text fontSize="xs" color="black">
                                    Creator: {typeof utxo.decodedDatum.fields[0] === 'string' 
                                      ? utxo.decodedDatum.fields[0].slice(0, 8) + '...'
                                      : 'Unknown'}
                                  </Text>
                                )}
                                {/* Check for deadline in Constr format */}
                                {utxo.decodedDatum.fields && 
                                 utxo.decodedDatum.fields.length > 1 && 
                                 utxo.decodedDatum.fields[1]?.index === 0 && 
                                 utxo.decodedDatum.fields[1]?.fields?.length > 0 && (
                                  <Text fontSize="xs" color="black">
                                    Deadline: {new Date(Number(utxo.decodedDatum.fields[1].fields[0]) * 1000).toLocaleString()}
                                  </Text>
                                )}
                              </VStack>
                            )}
                          </Box>
                        ))}
                      </Box>
                    </FormControl>
                    
                    <Divider my={3} />
                    
                    <FormControl>
                      <FormLabel color="black">Winner Address (for Award)</FormLabel>
                      <Input 
                        value={winnerAddress} 
                        onChange={(e) => setWinnerAddress(e.target.value)} 
                        placeholder="addr1..."
                        borderColor="gray.300"
                        _hover={{ borderColor: "gray.400" }}
                        color="black"
                        bg="white"
                      />
                    </FormControl>
                    
                    <HStack spacing={4} mt={3}>
                      <Button 
                        colorScheme="green" 
                        onClick={awardBounty} 
                        isLoading={loading}
                        isDisabled={!selectedUtxo || !winnerAddress}
                        flex={1}
                        size="md"
                        fontWeight="medium"
                        bg="green.500" 
                        color="white"
                        _hover={{ bg: "green.600" }}
                      >
                        Award Bounty
                      </Button>
                      <Button 
                        colorScheme="red" 
                        onClick={cancelBounty} 
                        isLoading={loading}
                        isDisabled={!selectedUtxo}
                        flex={1}
                        size="md"
                        fontWeight="medium"
                        bg="red.500" 
                        color="white"
                        _hover={{ bg: "red.600" }}
                      >
                        Cancel Bounty
                      </Button>
                    </HStack>
                  </VStack>
                ) : (
                  <Box 
                    p={6} 
                    borderWidth="1px" 
                    borderStyle="dashed" 
                    borderColor="gray.300" 
                    borderRadius="md" 
                    width="100%" 
                    textAlign="center"
                    bg="white"
                  >
                    <Text color="gray.600">No bounty UTXOs found. Fetch UTXOs or create a new bounty.</Text>
                  </Box>
                )}
              </VStack>
            </CardBody>
          </Card>
        </HStack>

        <Box mt={8} p={6} borderWidth="1px" borderRadius="lg" bg="white" borderColor="gray.200">
          <Heading size="sm" mb={4} color="black">Contract Information</Heading>
          <HStack spacing={8}>
            <Box>
              <Text fontSize="sm" color="gray.600" fontWeight="medium">Contract Script Hash (derived)</Text>
              <Text fontSize="sm" color="black" fontFamily="mono">{lucid?.utils.validatorToScriptHash({ type: "PlutusV2", script: CONTRACT_CBOR })}</Text>
            </Box>
            <Box>
              <Text fontSize="sm" color="gray.600" fontWeight="medium">Plutus Version</Text>
              <Text fontSize="sm" color="black">v3</Text>
            </Box>
          </HStack>
        </Box>
      </Container>
    </Box>
  );
};

export default BountyContractTestPage; 