import React, { useState } from 'react';
import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Input,
  VStack,
  Text,
  useToast,
  FormErrorMessage,
  Heading,
  Card,
  CardBody,
  InputGroup,
  InputRightAddon,
  Switch,
  Flex,
  Badge,
} from '@chakra-ui/react';
import { useWallet } from '../../contexts/WalletContext';

interface TransactionResult {
  success: boolean;
  txHash?: string;
  error?: string;
}

interface SimpleTransactionProps {
  mode?: 'standard' | 'feature';
  onSuccess?: (txHash: string) => void;
  featurePrice?: number;
  featureDestination?: string;
  postId?: string;
  postTitle?: string;
}

const SimpleTransaction: React.FC<SimpleTransactionProps> = ({
  mode = 'standard',
  onSuccess,
  featurePrice = 150,
  featureDestination,
  postId,
  postTitle,
}) => {
  // Form state
  const [recipient, setRecipient] = useState(featureDestination || '');
  const [amount, setAmount] = useState(mode === 'feature' ? featurePrice : 5);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<TransactionResult | null>(null);
  const [isFeatureEnabled, setIsFeatureEnabled] = useState(mode === 'feature');
  
  // Error states
  const [recipientError, setRecipientError] = useState('');
  const [amountError, setAmountError] = useState('');
  
  // Get wallet context
  const { walletAddress, walletBalance, lucid } = useWallet();
  const toast = useToast();

  // Handle feature toggle
  const handleFeatureToggle = (e: React.ChangeEvent<HTMLInputElement>) => {
    const isChecked = e.target.checked;
    setIsFeatureEnabled(isChecked);
    
    if (isChecked) {
      setAmount(featurePrice);
      if (featureDestination) {
        setRecipient(featureDestination);
      }
    } else {
      setAmount(5);
    }
  };

  // Validate form
  const validateForm = (): boolean => {
    let isValid = true;
    
    // Reset errors
    setRecipientError('');
    setAmountError('');
    
    // In feature mode, recipient is predetermined
    if (mode !== 'feature' || !featureDestination) {
      // Validate recipient
      if (!recipient || !recipient.startsWith('addr1') || recipient.length < 20) {
        setRecipientError('Please enter a valid Cardano address');
        isValid = false;
      }
    }
    
    // Validate amount
    if (!amount || amount <= 0) {
      setAmountError('Amount must be greater than 0');
      isValid = false;
    }
    
    // Check if wallet has enough balance
    if (walletBalance) {
      const totalAmount = amount;
      const balanceInAda = Number(walletBalance) / 1_000_000;
      
      if (totalAmount + 0.5 > balanceInAda) { // Add 0.5 ADA for fees
        setAmountError(`Insufficient balance. Need at least ${totalAmount + 0.5} ADA`);
        isValid = false;
      }
    }
    
    return isValid;
  };

  // Handle the transaction
  const handleTransaction = async () => {
    // Validate the form
    if (!validateForm()) {
      return;
    }
    
    setIsSubmitting(true);
    setResult(null);
    
    try {
      console.log("Starting transaction process for featured content...");
      
      if (!lucid) {
        throw new Error('Wallet not connected or Lucid not initialized');
      }
      
      // Try to create a new transaction
      const txBuilder = lucid.newTx();
      
      // Convert ADA to lovelace
      const lovelaceAmount = BigInt(Math.floor(amount * 1_000_000));
      console.log(`Sending ${amount} ADA (${lovelaceAmount} lovelace) to ${isFeatureEnabled && featureDestination ? featureDestination : recipient}`);
      
      // Create optional metadata for featured posts
      let metadata = null;
      if (mode === 'feature' && isFeatureEnabled && postId) {
        metadata = {
          "projectName": {
            "action": "feature_post",
            "post_id": postId || "unknown",
            "post_title": postTitle || "Untitled Post",
            "timestamp": Date.now()
          }
        };
        console.log("Created metadata for feature transaction:", metadata);
      }
      
      // Check if this is Legacy Lucid or Lucid Evolution
      let tx;
      let txHash;
      
      const targetAddress = isFeatureEnabled && featureDestination ? featureDestination : recipient;
      console.log("Target address for transaction:", targetAddress);
      
      if (typeof txBuilder.payToAddress === 'function') {
        console.log("Using Legacy Lucid for transaction");
        // Legacy Lucid
        let builder = txBuilder.payToAddress(targetAddress, { lovelace: lovelaceAmount });
        
        // Add metadata if needed
        if (metadata) {
          builder = builder.attachMetadata(721, metadata);
        }
        
        tx = await builder.complete();
        console.log("Transaction built successfully");
          
        // Sign transaction - Legacy Lucid uses sign()
        console.log("Signing transaction...");
        const signedTx = await tx.sign().complete();
        console.log("Transaction signed successfully");
        
        // Submit transaction
        console.log("Submitting transaction...");
        txHash = await signedTx.submit();
        console.log("Transaction submitted with hash:", txHash);
      } else if (txBuilder.pay && typeof txBuilder.pay.toAddress === 'function') {
        console.log("Using Lucid Evolution for transaction");
        // Lucid Evolution
        let builder = txBuilder.pay.toAddress(targetAddress, { lovelace: lovelaceAmount });
        
        // Add metadata if needed
        if (metadata) {
          builder = builder.attachMetadata(721, metadata);
        }
        
        tx = await builder.complete();
        console.log("Transaction built successfully");
        
        // Sign transaction - Lucid Evolution uses sign.withWallet()
        console.log("Signing transaction with wallet...");
        const signedTx = await tx.sign.withWallet().complete();
        console.log("Transaction signed successfully");
        
        // Submit transaction
        console.log("Submitting transaction...");
        txHash = await signedTx.submit();
        console.log("Transaction submitted with hash:", txHash);
      } else {
        throw new Error('Could not determine Lucid version or transaction building methods');
      }
      
      // Transaction successful
      console.log("Transaction process completed successfully");
      setResult({
        success: true,
        txHash,
      });
      
      // Call onSuccess callback if provided
      if (onSuccess && txHash) {
        console.log("Calling onSuccess callback with txHash:", txHash);
        onSuccess(txHash);
      }
      
      const successMessage = isFeatureEnabled ? 'Post featured successfully!' : 'Payment sent';
      
      toast({
        title: successMessage,
        description: `Transaction hash: ${txHash}`,
        status: 'success',
        duration: 5000,
        isClosable: true,
      });
      
    } catch (error: any) {
      console.error('Transaction error:', error);
      
      // Determine the specific error type for better user feedback
      let errorMessage = error.message || 'Failed to submit transaction';
      
      // Handle common transaction errors with more user-friendly messages
      if (errorMessage.includes('INPUTS_EXHAUSTED')) {
        errorMessage = 'Insufficient funds to complete this transaction. Please make sure you have enough ADA in your wallet.';
      } else if (errorMessage.includes('user declined to sign tx')) {
        errorMessage = 'Transaction was rejected in your wallet. Please try again.';
      } else if (errorMessage.includes('No address type matched for')) {
        errorMessage = 'Invalid recipient address. Please check the address and try again.';
      } else if (errorMessage.includes('MAX_SIZE_REACHED')) {
        errorMessage = 'Transaction too large. Please try a smaller amount.';
      }
      
      console.log(`Transaction failed with error: ${errorMessage}`);
      setResult({
        success: false,
        error: errorMessage,
      });
      
      toast({
        title: isFeatureEnabled ? 'Feature payment failed' : 'Payment failed',
        description: errorMessage,
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
      
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card variant="outline" width="100%" mb={4} bg="white">
      <CardBody>
        <VStack spacing={4} align="flex-start">
          <Heading size="md" color="black">
            {mode === 'feature' ? 'Feature Your Post' : 'Send ADA Payment'}
            {mode === 'feature' && (
              <Badge ml={2} colorScheme="purple">Premium</Badge>
            )}
          </Heading>
          
          {mode === 'feature' && (
            <Box width="100%" bg="purple.50" p={3} borderRadius="md">
              <Text fontSize="sm" color="black">
                Feature your post to increase visibility and engagement. Featured posts appear at the top of listings and receive special highlighting.
              </Text>
              
              <Flex align="center" mt={2}>
                <Switch 
                  isChecked={isFeatureEnabled} 
                  onChange={handleFeatureToggle}
                  colorScheme="purple"
                  mr={3}
                />
                <Text fontWeight="bold" color="black">
                  Feature this post for {featurePrice} ADA
                </Text>
              </Flex>
            </Box>
          )}
          
          {(mode !== 'feature' || !featureDestination) && (
            <FormControl isInvalid={!!recipientError}>
              <FormLabel color="black">Recipient</FormLabel>
              <Input
                placeholder="addr1..."
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                bg="gray.100"
                color="black"
                borderColor="gray.300"
                isDisabled={mode === 'feature' && isFeatureEnabled && !!featureDestination}
              />
              <FormErrorMessage>{recipientError}</FormErrorMessage>
            </FormControl>
          )}
          
          <FormControl isInvalid={!!amountError}>
            <FormLabel color="black">Amount</FormLabel>
            <InputGroup>
              <Input
                type="number"
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                min={1}
                step={1}
                bg="gray.100"
                color="black"
                borderColor="gray.300"
                isDisabled={mode === 'feature' && isFeatureEnabled}
              />
              <InputRightAddon children="ADA" color="black" />
            </InputGroup>
            <FormErrorMessage>{amountError}</FormErrorMessage>
          </FormControl>
          
          <Text fontSize="sm" color="gray.600">
            Total: {amount} ADA (plus network fees)
          </Text>
          
          <Button
            colorScheme={mode === 'feature' && isFeatureEnabled ? "purple" : "blue"}
            onClick={handleTransaction}
            isLoading={isSubmitting}
            isDisabled={!walletAddress}
            width="full"
          >
            {mode === 'feature' && isFeatureEnabled ? 'Pay & Feature Post' : 'Send Payment'}
          </Button>
          
          {!walletAddress && (
            <Text color="red.500">
              Please connect your wallet first
            </Text>
          )}
          
          {result && (
            <Box 
              p={4} 
              borderWidth={1} 
              borderRadius="md"
              borderColor={result.success ? "green.200" : "red.200"}
              bg={result.success ? "green.50" : "red.50"}
              width="full"
              color="black"
            >
              {result.success ? (
                <VStack align="flex-start">
                  <Text fontWeight="bold">
                    {mode === 'feature' && isFeatureEnabled ? 'Post Featured!' : 'Payment Sent!'}
                  </Text>
                  <Text fontSize="sm" wordBreak="break-all">
                    Transaction Hash: {result.txHash}
                  </Text>
                  <Button 
                    size="sm" 
                    as="a" 
                    href={`https://cexplorer.io/tx/${result.txHash}`} 
                    target="_blank"
                    variant="outline"
                  >
                    View on Explorer
                  </Button>
                </VStack>
              ) : (
                <VStack align="flex-start">
                  <Text fontWeight="bold" color="red.500">
                    {mode === 'feature' && isFeatureEnabled ? 'Feature Payment Failed' : 'Payment Failed'}
                  </Text>
                  <Text fontSize="sm">{result.error}</Text>
                </VStack>
              )}
            </Box>
          )}
        </VStack>
      </CardBody>
    </Card>
  );
};

export default SimpleTransaction; 