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
  Switch,
  Badge,
  NumberInput,
  NumberInputField,
  Alert,
  AlertIcon,
  Grid
} from '@chakra-ui/react';
import plutusBlueprint from '../bounty-contract/plutus.json';
import { adaToLovelace } from '../utils/lucidEvolution';
import { Data, SpendingValidator, validatorToAddress, paymentCredentialOf } from "@lucid-evolution/lucid";

// Define datum and redeemer types using Constructors
const createDatum = (creatorPkh: string, deadline: bigint | null) => {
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
const createRedeemer = (action: "Award" | "Cancel") => {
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
  isValidDatum?: boolean;
}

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
  const [network, setNetwork] = useState<"Mainnet" | "Preprod">("Preprod"); // Will be auto-detected
  const toast = useToast();
  const [status, setStatus] = useState<string>('');

  // Helper function to detect network from address
  const getNetworkFromAddress = (address: string): "Mainnet" | "Preprod" => {
    if (address.startsWith('addr_test')) return "Preprod";
    if (address.startsWith('addr')) return "Mainnet";
    return "Mainnet"; // Default fallback
  };

  // Helper function to validate address network compatibility
  const validateAddressNetwork = (address: string, expectedNetwork: "Mainnet" | "Preprod"): boolean => {
    const addressNetwork = getNetworkFromAddress(address);
    return addressNetwork === expectedNetwork;
  };

  // Get the correct validator - use the spend validator
  // Use always_true contract for testing - it always validates successfully
  const CONTRACT_CBOR = "585c01010029800aba2aba1aab9eaab9dab9a4888896600264653001300600198031803800cc0180092225980099b8748008c01cdd500144c8cc892898050009805180580098041baa0028b200c180300098019baa0068a4d13656400401";
  const CONTRACT_HASH = "d27ccc13fab5b782984a3d1f99353197ca1a81be069941ffc003ee75";
  
  console.log("🔄 Switched to always_true contract for testing");

  console.log("Using validator: always_true.always_true.spend");
  console.log("Contract hash:", CONTRACT_HASH);
  console.log("Plutus version:", plutusBlueprint.preamble.plutusVersion);
  console.log("CBOR starts with:", CONTRACT_CBOR.substring(0, 20));
  console.log("CBOR is valid hex:", /^[0-9a-fA-F]+$/.test(CONTRACT_CBOR));

  // Auto-detect network and setup script address when wallet connects
  useEffect(() => {
    const setupScriptAddress = async () => {
      if (lucid && walletAddress) {
        try {
          // Auto-detect network from wallet address
          const detectedNetwork = getNetworkFromAddress(walletAddress);
          setNetwork(detectedNetwork);
          
          console.log('Wallet address:', walletAddress);
          console.log('Detected network:', detectedNetwork);
          
          // Create script reference using PlutusV3 (as per the compiled contract)
          const script: SpendingValidator = {
            type: "PlutusV3",
            script: CONTRACT_CBOR
          };
          
          console.log('Script object:', script);
          console.log('Contract CBOR length:', CONTRACT_CBOR.length);
          console.log('Script type:', typeof script.script);
          
          // Get script address using the detected network
          const address = validatorToAddress(detectedNetwork, script);
          
          setScriptAddress(address);
          console.log('Script address for', detectedNetwork, ':', address);
          
          // Verify if there are already UTXOs at this address
          try {
            const scriptUtxos = await lucid.utxosAt(address);
            console.log('UTXOs found at script address:', scriptUtxos.length);
          } catch (utxoError) {
            console.log('No UTXOs found at script address (this is normal for new contracts)');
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
  }, [lucid, walletAddress, toast]);

  // Fetch UTXOs at script address
  const fetchScriptUtxos = async () => {
    if (!lucid || !scriptAddress) return;
    
    try {
      setLoading(true);
      console.log("Fetching UTXOs at script address:", scriptAddress);
      
        const scriptUtxos = await lucid.utxosAt(scriptAddress);
        
      // Process UTXOs - always_true contract accepts any datum
        const bountyUtxos = scriptUtxos.map((utxo: any) => {
          let decodedDatum = null;
          
        // Try to decode datum if it exists (for display purposes)
          if (utxo.datum) {
            try {
              decodedDatum = Data.from(utxo.datum);
              console.log('Decoded datum:', decodedDatum);
            } catch (e) {
            console.warn('Failed to decode datum (this is OK for always_true contract):', e);
            }
          }
          
          return {
            txHash: utxo.txHash,
            outputIndex: utxo.outputIndex,
            amount: Number(utxo.assets.lovelace || 0) / 1_000_000,
            lovelace: utxo.assets.lovelace,
            datumHash: utxo.datumHash,
            datum: utxo.datum,
          decodedDatum,
          isValidDatum: true // Always valid for always_true contract
          };
        });
        
        setUtxos(bountyUtxos);
        
        if (bountyUtxos.length === 0) {
          toast({
            title: 'No UTXOs Found',
          description: 'No UTXOs found at script address.',
            status: 'info',
            duration: 3000,
            isClosable: true,
          });
        } else {
          toast({
            title: 'UTXOs Fetched',
          description: `Found ${bountyUtxos.length} UTXOs at script address`,
          status: 'success',
            duration: 3000,
            isClosable: true,
          });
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
      setUtxos([]);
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
      const paymentCredential = paymentCredentialOf(walletAddress);
      
      if (!paymentCredential || paymentCredential.type !== 'Key') {
        throw new Error('Could not get payment credential from wallet address');
      }
      
      const creatorPkh = paymentCredential.hash;
      console.log('Creator PKH:', creatorPkh);
      console.log('PKH length:', creatorPkh.length);
      console.log('PKH is valid hex:', /^[0-9a-fA-F]+$/.test(creatorPkh));
      
      // Create the datum
      const deadlineTimestamp = deadline ? BigInt(Math.floor(Date.now()/1000) + deadlineDays * 86400) : null;
      console.log('About to create datum with PKH:', creatorPkh, 'deadline:', deadlineTimestamp);
      const datumData = createDatum(creatorPkh, deadlineTimestamp);
      console.log('Constructed datum CBOR:', datumData);
      console.log('Datum type:', typeof datumData);
      
      const lovelaceAmount = adaToLovelace(bountyAmount);
      
      // Lock the funds at the script address with proper inline datum
        const tx = await lucid
          .newTx()
        .pay.ToContract(
            scriptAddress, 
          { kind: "inline", value: datumData },
            { lovelace: lovelaceAmount }
          )
          .complete();
          
        // Sign and submit
      const signedTx = await tx.sign.withWallet().complete();
        const txHash = await signedTx.submit();
        
        toast({
        title: 'Bounty Created',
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
  };

  // Award bounty to a winner
  const awardBounty = async () => {
    if (!lucid || !walletAddress || !scriptAddress || !selectedUtxo || !winnerAddress) {
      setStatus("❌ Missing required data for award (wallet, script address, selected UTXO, or winner address)");
      return;
    }

    // Validate winner address format
    if (!validateAddressNetwork(winnerAddress, network)) {
      setStatus(`❌ Winner address must be a ${network} address`);
      return;
    }

    try {
      setLoading(true);
      setStatus("🏆 Awarding bounty...");
      
      // Find the actual UTXO object from the selectedUtxo string
      const utxo = utxos.find(u => `${u.txHash}#${u.outputIndex}` === selectedUtxo);
      if (!utxo) {
        setStatus("❌ Selected UTXO not found");
        return;
      }
      
      console.log("🔍 Selected UTXO for award:", utxo);
      console.log("📄 UTXO datum CBOR:", utxo.datum);
      
      // Validate datum format
      if (!utxo.datum) {
        setStatus("❌ UTXO missing datum");
        return;
      }
      
      console.log("🔓 UTXO decoded datum:", utxo.decodedDatum);

      // For always_true contract, skip creator validation since it always validates
      const currentWalletCredential = paymentCredentialOf(walletAddress);
      if (!currentWalletCredential || !currentWalletCredential.hash) {
        setStatus("❌ Could not get wallet payment credential");
        return;
      }
      const currentWalletPkh = currentWalletCredential.hash;
      console.log("🔑 Current wallet PKH:", currentWalletPkh);
      
      // Simple validation for always_true contract - just check datum exists
      if (utxo.decodedDatum === undefined || utxo.decodedDatum === null) {
        setStatus("❌ Invalid or missing datum in UTXO");
        return;
      }
      
      console.log("🔍 Datum analysis:");
      console.log("Raw CBOR:", utxo.datum);
      console.log("Decoded datum:", utxo.decodedDatum);
      console.log("✅ Using always_true contract - no creator validation needed");

      // Validate UTXO has valid lovelace amount
      if (!utxo.lovelace || BigInt(utxo.lovelace) <= 0) {
        setStatus("❌ Invalid lovelace amount in UTXO");
        return;
      }

      console.log("🎯 Awarding bounty to winner:", winnerAddress);
      console.log("💰 Amount:", utxo.lovelace, "lovelace");

      // Create redeemer for Award action (constructor 0)
      const redeemer = createRedeemer("Award");
      console.log("Using Award redeemer:", redeemer);

      console.log("🔧 Building transaction with ultra-simple approach...");
      console.log("🔧 UTXO txHash:", utxo.txHash);
      console.log("🔧 UTXO outputIndex:", utxo.outputIndex);
      console.log("🔧 UTXO lovelace:", utxo.lovelace);
      console.log("🔧 Script address:", scriptAddress);
      console.log("🔧 Winner address:", winnerAddress);
      console.log("🔧 Redeemer CBOR:", redeemer);

      // Ultra-simple approach - just the essential UTXO structure
      const simpleUTxO = {
        txHash: utxo.txHash,
        outputIndex: utxo.outputIndex,
        assets: { lovelace: BigInt(utxo.lovelace) },
        address: scriptAddress,
        datum: utxo.decodedDatum // Use decoded datum for always_true contract
      };
      
      console.log("🔧 Simple UTXO:", JSON.stringify(simpleUTxO, (key, value) => 
        typeof value === 'bigint' ? value.toString() : value, 2));
      
      console.log("🔧 About to build transaction...");
      console.log("🔧 Contract CBOR length:", CONTRACT_CBOR.length);
      console.log("🔧 Contract CBOR first 50 chars:", CONTRACT_CBOR.substring(0, 50));
      
      const txBuilder = lucid.newTx();
      console.log("🔧 Created tx builder");
      
      const txWithInput = txBuilder.collectFrom([simpleUTxO], redeemer);
      console.log("🔧 Added collectFrom");
      
      const txWithValidator = txWithInput.attach.SpendingValidator({
        type: "PlutusV3",
        script: CONTRACT_CBOR
      });
      console.log("🔧 Attached validator");
      
      const txWithSigner = txWithValidator.addSigner(walletAddress);
      console.log("🔧 Added signer");
      
      const txWithSignerKey = txWithSigner.addSignerKey(currentWalletPkh);
      console.log("🔧 Added signer key");
      
      const txWithOutput = txWithSignerKey.pay.ToAddress(winnerAddress, { lovelace: BigInt(utxo.lovelace) });
      console.log("🔧 Added output");
      
      console.log("🔧 About to complete transaction...");
      
      // Create a fresh transaction to avoid any cached UTXO selections
      console.log("🔧 Creating fresh transaction builder...");
      const freshTx = await lucid
              .newTx()
        .collectFrom([{
          txHash: utxo.txHash,
          outputIndex: utxo.outputIndex,
          assets: { lovelace: BigInt(utxo.lovelace) },
          address: scriptAddress,
          datum: utxo.datum // Use raw CBOR datum instead of decoded
        }], redeemer)
        .pay.ToAddress(winnerAddress, { lovelace: BigInt(utxo.lovelace) })
        .attach.SpendingValidator({
          type: "PlutusV3",
                script: CONTRACT_CBOR
              })
        .addSigner(walletAddress)
        .addSignerKey(currentWalletPkh)
              .complete();
            
      console.log("🔧 Fresh transaction created successfully!");
      const tx = freshTx;
      console.log("🔧 Transaction completed successfully!");
            
      console.log("✅ Transaction built successfully");
      
      const signedTx = await tx.sign.withWallet().complete();
            const txHash = await signedTx.submit();
      
      setStatus(`🎉 Bounty awarded successfully! TX: ${txHash}`);
          
          toast({
        title: 'Bounty Awarded!',
            description: `Transaction submitted: ${txHash}`,
            status: 'success',
            duration: 5000,
            isClosable: true,
          });
          
      // Refresh UTXOs and balance
      await fetchScriptUtxos();
            refreshBalance();
            setSelectedUtxo('');
      
      } catch (error) {
      console.error("Error awarding bounty:", error);
      setStatus(`❌ Error awarding bounty: ${error}`);
        toast({
        title: 'Award Failed',
          description: error instanceof Error ? error.message : 'Failed to award bounty',
          status: 'error',
          duration: 5000,
          isClosable: true,
        });
    } finally {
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
      
      console.log("🔍 Selected UTXO for cancel:", utxo);
      console.log("📄 UTXO datum CBOR:", utxo.datum);
      
      // Validate datum format
      if (!utxo.datum) {
        const errorMsg = "❌ UTXO missing datum";
        console.error("🚨 UTXO missing datum");
        toast({
          title: 'Cancel Failed',
          description: 'Selected UTXO is missing datum data.',
          status: 'error',
          duration: 5000,
          isClosable: true,
        });
        throw new Error(errorMsg);
      }
      
      // Create the full UTxO object using decoded datum
      const fullUTxO = {
        txHash: utxo.txHash,
        outputIndex: utxo.outputIndex,
        assets: {
          lovelace: BigInt(utxo.lovelace)
        },
        address: scriptAddress,
        datum: utxo.decodedDatum, // Use decoded datum instead of raw CBOR
        // Don't include datumHash when using inline datum
      };
      
      console.log("🔧 Cancel UTXO object:", fullUTxO);
      console.log("🔧 Using decoded datum for cancel:", utxo.decodedDatum);
      
      // Create Cancel redeemer
      const cancelRedeemer = createRedeemer("Cancel");
      console.log("Using Cancel redeemer:", cancelRedeemer);
      
        // Build transaction
      const currentWalletCredential = paymentCredentialOf(walletAddress);
      const currentWalletPkh = currentWalletCredential?.hash;
      
      // Create fresh transaction to avoid memory access issues
      console.log("🔧 Creating fresh cancel transaction...");
      const tx = await lucid
          .newTx()
        .collectFrom([{
          txHash: utxo.txHash,
          outputIndex: utxo.outputIndex,
          assets: { lovelace: BigInt(utxo.lovelace) },
          address: scriptAddress,
          datum: utxo.datum // Use raw CBOR datum instead of decoded
        }], cancelRedeemer)
        .pay.ToAddress(walletAddress, { lovelace: BigInt(utxo.lovelace) })
        .attach.SpendingValidator({
          type: "PlutusV3",
            script: CONTRACT_CBOR
          })
        .addSigner(walletAddress)
        .addSignerKey(currentWalletPkh)
          .complete();
          
      console.log("🔧 Fresh cancel transaction created successfully!");

      // Sign and submit
      const signedTx = await tx.sign.withWallet().complete();
        const txHash = await signedTx.submit();
        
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
    <Box bg="gray.50" minH="100vh">
      <Container maxW="container.xl" py={4}>
        {/* Header Section */}
        <Box mb={6} textAlign="center">
          <VStack spacing={3}>
            <Box>
              <Heading 
                as="h1" 
                size="lg" 
                bgGradient="linear(to-r, blue.600, purple.600)" 
                bgClip="text"
                fontWeight="bold"
                mb={2}
              >
                Cardano Bounty Protocol
              </Heading>
              <Text fontSize="sm" color="gray.600" maxW="xl" mx="auto">
                Decentralized bounty management powered by smart contracts
          </Text>
        </Box>

            {/* Status Cards */}
            <HStack spacing={4} flexWrap="wrap" justify="center">
              <Box 
                bg="white" 
                px={4} 
                py={2} 
                borderRadius="lg" 
                shadow="sm"
                border="1px"
            borderColor="gray.200" 
              >
                <VStack spacing={0}>
                  <Text fontSize="xs" color="gray.500" fontWeight="medium">Balance</Text>
                  <Text fontSize="md" fontWeight="bold" color="gray.900">
                    {walletBalance ? (Number(walletBalance) / 1_000_000).toFixed(1) : '0'} ₳
                  </Text>
                </VStack>
              </Box>
              
              <Box 
                bg="white" 
                px={4} 
                py={2} 
            borderRadius="lg" 
                shadow="sm"
                border="1px"
                borderColor="gray.200"
              >
                <VStack spacing={0}>
                  <Text fontSize="xs" color="gray.500" fontWeight="medium">Network</Text>
                  <Badge 
                    colorScheme={network === "Preprod" ? "blue" : "green"} 
                    fontSize="xs" 
                    px={2} 
                    py={1}
                    borderRadius="full"
                    textTransform="none"
                  >
                    {network === "Preprod" ? "Testnet" : "Mainnet"}
                  </Badge>
                </VStack>
              </Box>
              
              <Box 
            bg="white"
                px={4} 
                py={2} 
                borderRadius="lg" 
                shadow="sm"
                border="1px"
                borderColor="gray.200"
              >
                <VStack spacing={0}>
                  <Text fontSize="xs" color="gray.500" fontWeight="medium">UTXOs</Text>
                  <Text fontSize="md" fontWeight="bold" color="gray.900">
                    {utxos.length}
                  </Text>
                </VStack>
              </Box>
            </HStack>
            
            {network === "Mainnet" && (
              <Alert status="warning" borderRadius="md" maxW="sm" py={2}>
                <AlertIcon boxSize={4} />
                <Text fontSize="xs">Using real ADA on Mainnet. Exercise caution.</Text>
              </Alert>
            )}
          </VStack>
        </Box>

        <Grid templateColumns={{ base: "1fr", lg: "1fr 1fr" }} gap={4} mb={6}>
          {/* Create Bounty Section */}
          <Box 
                    bg="white" 
            p={4} 
            borderRadius="xl" 
            shadow="md"
            border="1px" 
            borderColor="gray.100"
            position="relative"
            overflow="hidden"
          >
            {/* Gradient background accent */}
            <Box
              position="absolute"
              top={0}
              left={0}
              right={0}
              height="3px"
              bgGradient="linear(to-r, blue.500, purple.500)"
            />
            
            <VStack spacing={3} align="stretch">
              <Box textAlign="center">
                <Heading as="h2" size="md" mb={1} color="gray.900">
                  🚀 Create Bounty
                </Heading>
                <Text color="gray.600" fontSize="xs">
                  Lock ADA in a smart contract
                </Text>
              </Box>
              
              <VStack spacing={3} align="stretch">
                <FormControl>
                  <FormLabel color="gray.700" fontWeight="medium" fontSize="xs" mb={2}>
                    Bounty Amount
                  </FormLabel>
                  <HStack>
                  <NumberInput 
                    min={1} 
                    value={bountyAmount} 
                    onChange={(_, value) => setBountyAmount(value)}
                      flex={1}
                      size="sm"
                  >
                    <NumberInputField 
                        bg="gray.50"
                        color="gray.900"
                        border="1px"
                        borderColor="gray.200"
                        borderRadius="lg"
                        py={2}
                        fontSize="sm"
                        _hover={{ borderColor: "gray.300", bg: "white" }}
                        _focus={{ 
                          borderColor: "blue.500", 
                          boxShadow: "0 0 0 1px blue.500",
                          bg: "white"
                        }}
                        placeholder="10.0"
                    />
                  </NumberInput>
                    <Box 
                      px={2} 
                      py={2} 
                      bg="blue.50" 
                      borderRadius="lg" 
                      border="1px" 
                      borderColor="blue.200"
                    >
                      <Text fontWeight="bold" color="blue.700" fontSize="sm">₳</Text>
                    </Box>
                  </HStack>
                </FormControl>
                
                <FormControl>
                  <HStack justify="space-between" align="center" mb={2}>
                    <FormLabel color="gray.700" fontWeight="medium" fontSize="xs" mb={0}>
                      Set Deadline
                    </FormLabel>
                  <Switch 
                    isChecked={deadline} 
                    onChange={(e) => setDeadline(e.target.checked)}
                    colorScheme="blue"
                      size="sm"
                  />
                  </HStack>
                
                {deadline && (
                    <NumberInput 
                      min={1} 
                      value={deadlineDays} 
                      onChange={(_, value) => setDeadlineDays(value)}
                      size="sm"
                    >
                      <NumberInputField 
                        bg="gray.50"
                        color="gray.900"
                        border="1px"
                        borderColor="gray.200"
                        borderRadius="lg"
                        py={2}
                        fontSize="sm"
                        _hover={{ borderColor: "gray.300", bg: "white" }}
                        _focus={{ 
                          borderColor: "blue.500", 
                          boxShadow: "0 0 0 1px blue.500",
                          bg: "white"
                        }}
                        placeholder="7 days"
                      />
                    </NumberInput>
                )}
                </FormControl>
                
              <Button 
                onClick={createBounty} 
                  size="sm"
                  py={4}
                  borderRadius="lg"
                  bgGradient="linear(to-r, blue.500, blue.600)"
                color="white"
                  fontWeight="semibold"
                  fontSize="sm"
                  isLoading={loading}
                  loadingText="Creating..."
                  isDisabled={!lucid || !scriptAddress || !walletAddress || !bountyAmount}
                  _hover={{
                    bgGradient: "linear(to-r, blue.600, blue.700)",
                    transform: "translateY(-1px)",
                    shadow: "md"
                  }}
                  _active={{
                    transform: "translateY(0)"
                  }}
                  transition="all 0.2s"
              >
                Create Bounty
              </Button>
              </VStack>
            </VStack>
          </Box>

          {/* Manage Bounties Section */}
          <Box 
            bg="white"
            p={4} 
            borderRadius="xl" 
            shadow="md"
            border="1px" 
            borderColor="gray.100"
            position="relative"
            overflow="hidden"
          >
            {/* Gradient background accent */}
            <Box
              position="absolute"
              top={0}
              left={0}
              right={0}
              height="3px"
              bgGradient="linear(to-r, green.500, teal.500)"
            />
            
            <VStack spacing={3} align="stretch">
              <Box textAlign="center">
                <Heading as="h2" size="md" mb={1} color="gray.900">
                  ⚡ Manage Bounties
                </Heading>
                <Text color="gray.600" fontSize="xs">
                  Award or cancel existing bounties
                </Text>
              </Box>
              
                <Button 
                  onClick={fetchScriptUtxos} 
                  isLoading={loading}
                  isDisabled={!lucid || !scriptAddress}
                size="sm"
                py={4}
                borderRadius="lg"
                bgGradient="linear(to-r, teal.500, teal.600)"
                  color="white"
                fontWeight="semibold"
                fontSize="sm"
                _hover={{
                  bgGradient: "linear(to-r, teal.600, teal.700)",
                  transform: "translateY(-1px)",
                  shadow: "md"
                }}
                _active={{
                  transform: "translateY(0)"
                }}
                transition="all 0.2s"
              >
                🔍 Fetch Bounties
                </Button>
                
                {utxos.length > 0 ? (
                <VStack spacing={3} align="stretch">
                  <Box>
                    <Text color="gray.700" fontWeight="medium" fontSize="xs" mb={2}>
                      Select Active Bounty
                    </Text>
                    <Box 
                      maxH="120px" 
                      overflowY="auto" 
                      borderWidth="1px" 
                      borderColor="gray.200" 
                      borderRadius="lg" 
                      bg="gray.50"
                    >
                        {utxos.map((utxo) => (
                          <Box 
                            key={`${utxo.txHash}#${utxo.outputIndex}`} 
                          p={2} 
                            borderBottomWidth={1}
                            borderColor="gray.200" 
                            cursor="pointer"
                          bg={selectedUtxo === `${utxo.txHash}#${utxo.outputIndex}` ? "blue.50" : "white"}
                            onClick={() => setSelectedUtxo(`${utxo.txHash}#${utxo.outputIndex}`)}
                          _hover={{ bg: selectedUtxo === `${utxo.txHash}#${utxo.outputIndex}` ? "blue.100" : "gray.50" }}
                          transition="all 0.2s"
                            _last={{ borderBottomWidth: 0 }}
                        >
                          <HStack justifyContent="space-between" mb={1}>
                            <Text fontWeight="bold" color="gray.900" fontSize="sm">
                              {utxo.amount.toFixed(1)} ₳
                            </Text>
                            <Badge 
                              colorScheme={selectedUtxo === `${utxo.txHash}#${utxo.outputIndex}` ? "blue" : "gray"} 
                              variant="solid"
                              borderRadius="full"
                              px={2}
                              fontSize="xs"
                            >
                              #{utxo.outputIndex}
                            </Badge>
                            </HStack>
                          <Text fontSize="xs" color="gray.500" fontFamily="mono">
                            {utxo.txHash.slice(0, 12)}...{utxo.txHash.slice(-12)}
                            </Text>
                          </Box>
                        ))}
                      </Box>
                  </Box>
                  
                  <Box>
                    <Text color="gray.700" fontWeight="medium" fontSize="xs" mb={2}>
                      Winner Address (for Award)
                    </Text>
                      <Input 
                        value={winnerAddress} 
                        onChange={(e) => setWinnerAddress(e.target.value)} 
                      placeholder={network === "Preprod" ? "addr_test1..." : "addr1..."}
                      bg="gray.50"
                      color="gray.900"
                      border="1px"
                      borderColor="gray.200"
                      borderRadius="lg"
                      py={2}
                      fontSize="xs"
                      fontFamily="mono"
                      size="sm"
                      _hover={{ borderColor: "gray.300", bg: "white" }}
                      _focus={{ 
                        borderColor: "blue.500", 
                        boxShadow: "0 0 0 1px blue.500",
                        bg: "white"
                      }}
                    />
                    <Text fontSize="xs" color="gray.500" mt={1}>
                      {network} address required
                    </Text>
                  </Box>
                  
                  <HStack spacing={2}>
                      <Button 
                        onClick={awardBounty} 
                        isLoading={loading}
                        isDisabled={!selectedUtxo || !winnerAddress}
                        flex={1}
                      size="sm"
                      py={3}
                      borderRadius="lg"
                      bgGradient="linear(to-r, green.500, green.600)"
                        color="white"
                      fontWeight="semibold"
                      fontSize="xs"
                      _hover={{
                        bgGradient: "linear(to-r, green.600, green.700)",
                        transform: "translateY(-1px)",
                        shadow: "sm"
                      }}
                      _active={{
                        transform: "translateY(0)"
                      }}
                      transition="all 0.2s"
                    >
                      🏆 Award
                      </Button>
                      <Button 
                        onClick={cancelBounty} 
                        isLoading={loading}
                        isDisabled={!selectedUtxo}
                        flex={1}
                      size="sm"
                      py={3}
                      borderRadius="lg"
                      bgGradient="linear(to-r, red.500, red.600)"
                        color="white"
                      fontWeight="semibold"
                      fontSize="xs"
                      _hover={{
                        bgGradient: "linear(to-r, red.600, red.700)",
                        transform: "translateY(-1px)",
                        shadow: "sm"
                      }}
                      _active={{
                        transform: "translateY(0)"
                      }}
                      transition="all 0.2s"
                    >
                      ❌ Cancel
                      </Button>
                    </HStack>
                  </VStack>
                ) : (
                  <Box 
                  p={4} 
                    borderWidth="1px" 
                    borderStyle="dashed" 
                    borderColor="gray.300" 
                  borderRadius="lg" 
                    textAlign="center"
                  bg="gray.50"
                >
                  <Text color="gray.600" fontSize="sm" fontWeight="medium">
                    No bounties found
                  </Text>
                  <Text color="gray.500" fontSize="xs" mt={1}>
                    Create or fetch bounties
                  </Text>
                  </Box>
                )}
              </VStack>
          </Box>
        </Grid>

        {/* Contract Information */}
        <Box 
          mt={4} 
          p={4} 
          borderRadius="xl" 
          bg="white" 
          shadow="md"
          border="1px" 
          borderColor="gray.100"
          position="relative"
          overflow="hidden"
        >
          {/* Gradient background accent */}
          <Box
            position="absolute"
            top={0}
            left={0}
            right={0}
            height="3px"
            bgGradient="linear(to-r, purple.500, pink.500)"
          />
          
          <VStack spacing={3} align="stretch">
            <Box textAlign="center">
              <Heading as="h3" size="sm" mb={1} color="gray.900">
                📋 Contract Details
              </Heading>
              <Text color="gray.600" fontSize="xs">
                Smart contract information
              </Text>
            </Box>
            
            <Grid templateColumns={{ base: "1fr", md: "repeat(3, 1fr)" }} gap={3}>
              <Box 
                p={2} 
                bg="gray.50" 
                borderRadius="lg" 
                border="1px" 
                borderColor="gray.200"
                textAlign="center"
              >
                <Text fontSize="xs" color="gray.500" fontWeight="medium" mb={1}>Hash</Text>
                <Text fontSize="xs" color="gray.900" fontFamily="mono" wordBreak="break-all">
                  {CONTRACT_HASH.slice(0, 16)}...
                </Text>
              </Box>
              
              <Box 
                p={2} 
                bg="gray.50" 
                borderRadius="lg" 
                border="1px" 
                borderColor="gray.200"
                textAlign="center"
              >
                <Text fontSize="xs" color="gray.500" fontWeight="medium" mb={1}>Version</Text>
                <Badge colorScheme="purple" variant="solid" borderRadius="full" px={2} py={1} fontSize="xs">
                  v3
                </Badge>
              </Box>
              
              <Box 
                p={2} 
                bg="gray.50" 
                borderRadius="lg" 
                border="1px" 
                borderColor="gray.200"
                textAlign="center"
              >
                <Text fontSize="xs" color="gray.500" fontWeight="medium" mb={1}>Network</Text>
                <Badge 
                  colorScheme={network === "Preprod" ? "blue" : "green"} 
                  variant="solid" 
                  borderRadius="full" 
                  px={2} 
                  py={1}
                  fontSize="xs"
                >
                  {network}
                </Badge>
              </Box>
            </Grid>
            
            <Box 
              p={2} 
              bg="gray.50" 
              borderRadius="lg" 
              border="1px" 
              borderColor="gray.200"
            >
              <Text fontSize="xs" color="gray.500" fontWeight="medium" mb={1}>Script Address</Text>
              <Text fontSize="xs" color="gray.900" fontFamily="mono" wordBreak="break-all">
                {scriptAddress}
              </Text>
            </Box>
            
            {network === "Preprod" && (
              <Alert status="info" borderRadius="lg" bg="blue.50" border="1px" borderColor="blue.200" py={2}>
                <AlertIcon color="blue.500" boxSize={3} />
            <Box>
                  <Text fontSize="xs" color="blue.800" fontWeight="semibold">
                    🧪 Testnet - Safe Testing Environment
                  </Text>
            </Box>
              </Alert>
            )}
          </VStack>
        </Box>
      </Container>
    </Box>
  );
};

export default BountyContractTestPage; 