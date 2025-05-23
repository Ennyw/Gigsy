import React, { useState } from 'react';
import {
  Box,
  Button,
  Text,
  VStack,
  HStack,
  Image,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  useDisclosure,
  useToast,
  Tooltip,
  Spinner,
  Badge,
  Divider,
  Icon
} from '@chakra-ui/react';
import { FiExternalLink, FiInfo, FiCheck } from 'react-icons/fi';
import { useWallet } from '../contexts/WalletContext';
import { useAuth } from '../contexts/AuthContext';

// Helper function to format Cardano address
const formatAddress = (address?: string): string => {
  if (!address) return '';
  return `${address.substring(0, 8)}...${address.substring(address.length - 8)}`;
};

// Helper function to format ADA amount
const formatAda = (lovelace: string | null): string => {
  if (!lovelace) return '0 ₳';
  // Convert Lovelace (0.000001 ADA) to ADA
  const ada = parseInt(lovelace) / 1000000;
  return `${ada.toLocaleString(undefined, { maximumFractionDigits: 2 })} ₳`;
};

interface WalletConnectProps {
  buttonText?: string;
  onConnect?: (address: string) => void;
  showBalance?: boolean;
}

const WalletConnect: React.FC<WalletConnectProps> = ({ 
  buttonText = 'Connect Wallet',
  onConnect,
  showBalance = true
}) => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const toast = useToast();
  const { currentUser } = useAuth();
  const { 
    wallet,
    walletAddress, 
    walletBalance,
    connectToWallet, 
    disconnectFromWallet,
    isConnecting,
    installedWallets,
    refreshBalance
  } = useWallet();
  
  const [connecting, setConnecting] = useState<string>('');

  const handleConnectWallet = async (walletName: string) => {
    if (!currentUser) {
      toast({
        title: 'Authentication Required',
        description: 'Please sign in to connect your wallet',
        status: 'warning',
        duration: 3000,
        isClosable: true,
      });
      return;
    }
    
    try {
      setConnecting(walletName);
      const connected = await connectToWallet(walletName);
      
      if (connected && connected.address) {
        toast({
          title: 'Wallet Connected',
          description: `Connected to ${connected.name} wallet`,
          status: 'success',
          duration: 3000,
          isClosable: true,
        });
        
        if (onConnect) {
          onConnect(connected.address);
        }
        
        onClose();
      } else {
        toast({
          title: 'Connection Failed',
          description: 'Failed to connect to wallet',
          status: 'error',
          duration: 3000,
          isClosable: true,
        });
      }
    } catch (error) {
      console.error('Error connecting wallet:', error);
      toast({
        title: 'Connection Error',
        description: error instanceof Error ? error.message : 'Unknown error connecting to wallet',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    } finally {
      setConnecting('');
    }
  };
  
  const handleDisconnect = () => {
    disconnectFromWallet();
    toast({
      title: 'Wallet Disconnected',
      status: 'info',
      duration: 3000,
      isClosable: true,
    });
  };
  
  // If wallet is already connected, show the wallet info
  if (wallet && walletAddress) {
    return (
      <Box 
        borderWidth="1px" 
        borderRadius="lg" 
        p={3}
        boxShadow="sm"
        bg="white"
        color="black"
      >
        <VStack align="stretch" spacing={2}>
          <HStack justify="space-between">
            <HStack>
              <Image 
                src={wallet.icon} 
                alt={wallet.name} 
                boxSize="24px" 
                borderRadius="full"
              />
              <Text fontWeight="bold" color="black">{wallet.name}</Text>
              <Badge colorScheme="green">Connected</Badge>
            </HStack>
            <Button
              size="sm"
              variant="outline"
              colorScheme="red"
              onClick={handleDisconnect}
            >
              Disconnect
            </Button>
          </HStack>
          
          <Divider />
          
          <HStack justify="space-between">
            <Text fontSize="sm" color="black">Address:</Text>
            <Tooltip label={walletAddress}>
              <Text fontSize="sm" fontWeight="medium" color="black">{formatAddress(walletAddress)}</Text>
            </Tooltip>
          </HStack>
          
          {showBalance && (
            <HStack justify="space-between">
              <Text fontSize="sm" color="black">Balance:</Text>
              <HStack>
                <Text fontSize="sm" fontWeight="bold" color="black">{formatAda(walletBalance)}</Text>
                <Button 
                  size="xs" 
                  onClick={refreshBalance}
                  variant="ghost"
                  color="black"
                >
                  ↻
                </Button>
              </HStack>
            </HStack>
          )}
        </VStack>
      </Box>
    );
  }
  
  // Otherwise show connect button
  return (
    <>
      <Button
        onClick={onOpen}
        isLoading={isConnecting}
        loadingText="Connecting"
        color="black"
        borderColor="black"
        bg="white"
        variant="outline"
        width="100%"
        _hover={{ bg: "gray.50" }}
      >
        {buttonText}
      </Button>
      
      <Modal isOpen={isOpen} onClose={onClose} isCentered>
        <ModalOverlay />
        <ModalContent bg="white">
          <ModalHeader color="black">Connect Cardano Wallet</ModalHeader>
          <ModalCloseButton />
          <ModalBody pb={6}>
            {installedWallets.length === 0 ? (
              <VStack spacing={4} p={4}>
                <Icon as={FiInfo} boxSize={12} color="black" />
                <Text color="black">No compatible wallets found.</Text>
                <Text fontSize="sm" color="black">
                  Please install a Cardano wallet extension like Nami, Eternl, Lace, or Vespr.
                </Text>
                <HStack spacing={3} mt={2}>
                  <Button
                    size="sm"
                    leftIcon={<Image src="/logo192.png" boxSize="20px" alt="Nami" />}
                    rightIcon={<FiExternalLink />}
                    as="a"
                    href="https://namiwallet.io/"
                    target="_blank"
                    color="white"
                    bg="black"
                    _hover={{ bg: "gray.800" }}
                  >
                    Nami
                  </Button>
                  <Button
                    size="sm"
                    leftIcon={<Image src="/eternl.png" boxSize="20px" alt="Eternl" />}
                    rightIcon={<FiExternalLink />}
                    as="a"
                    href="https://eternl.io/app/mainnet/welcome"
                    target="_blank"
                    color="white"
                    bg="black"
                    _hover={{ bg: "gray.800" }}
                  >
                    Eternl
                  </Button>
                  <Button
                    size="sm"
                    leftIcon={<Image src="/lace.png" boxSize="20px" alt="Lace" />}
                    rightIcon={<FiExternalLink />}
                    as="a"
                    href="https://www.lace.io"
                    target="_blank"
                    color="white"
                    bg="black"
                    _hover={{ bg: "gray.800" }}
                  >
                    Lace
                  </Button>
                </HStack>
              </VStack>
            ) : (
              <VStack spacing={3} align="stretch">
                {installedWallets.map((walletOption) => (
                  <Button
                    key={walletOption.name}
                    leftIcon={
                      <Image
                        src={walletOption.icon}
                        alt={walletOption.displayName}
                        boxSize="32px"
                        objectFit="contain"
                      />
                    }
                    rightIcon={connecting === walletOption.name ? <Spinner size="sm" /> : undefined}
                    onClick={() => handleConnectWallet(walletOption.name)}
                    isLoading={connecting === walletOption.name}
                    loadingText={`Connecting to ${walletOption.displayName}`}
                    variant="outline"
                    justifyContent="flex-start"
                    height="60px"
                    fontSize="lg"
                    fontWeight="medium"
                    isDisabled={!!connecting}
                    color="black"
                    borderColor="gray.300"
                    bg="white"
                    _hover={{ bg: "gray.50", borderColor: "black" }}
                    mb={2}
                  >
                    {walletOption.displayName}
                  </Button>
                ))}
              </VStack>
            )}
          </ModalBody>
        </ModalContent>
      </Modal>
    </>
  );
};

export default WalletConnect; 