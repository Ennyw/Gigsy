import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Heading,
  Text,
  Flex,
  SimpleGrid,
  Button,
  VStack,
  HStack,
  Icon,
  Badge,
  useToast,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
  Avatar,
  Divider,
  Progress,
} from '@chakra-ui/react';
import { 
  FiDollarSign, 
  FiTrendingUp, 
  FiUsers, 
  FiCoffee,
  FiSun,
  FiHome,
  FiNavigation,
  FiAward,
  FiZap
} from 'react-icons/fi';
import { useAuth } from '../contexts/AuthContext';
import { useWallet } from '../contexts/WalletContext';
import ScratchCard from '../components/ScratchCard';
import WeeklyLottery from '../components/WeeklyLottery';

interface CardType {
  id: string;
  name: string;
  price: number;
  icon: React.ElementType;
  theme: string;
  description: string;
  maxPayout: number;
  winChance: number; // 1 in X chance
  color: string;
}

const CARD_TYPES: CardType[] = [
  {
    id: 'daily',
    name: 'Daily Rewards',
    price: 1,
    icon: FiCoffee,
    theme: 'coffee',
    description: 'Perfect for your morning routine',
    maxPayout: 5,
    winChance: 3,
    color: '#8B4513'
  },
  {
    id: 'weekly',
    name: 'Weekly Bonus',
    price: 5,
    icon: FiSun,
    theme: 'weekend',
    description: 'Beat the Monday blues',
    maxPayout: 25,
    winChance: 4,
    color: '#FF6B35'
  },
  {
    id: 'monthly',
    name: 'Monthly Goals',
    price: 10,
    icon: FiHome,
    theme: 'home',
    description: 'Cover those essential expenses',
    maxPayout: 100,
    winChance: 5,
    color: '#4ECDC4'
  },
  {
    id: 'premium',
    name: 'Premium Rewards',
    price: 25,
    icon: FiNavigation,
    theme: 'travel',
    description: 'Fund your next adventure',
    maxPayout: 500,
    winChance: 8,
    color: '#45B7D1'
  },
  {
    id: 'elite',
    name: 'Elite Status',
    price: 50,
    icon: FiAward,
    theme: 'luxury',
    description: 'Live the dream lifestyle',
    maxPayout: 2000,
    winChance: 15,
    color: '#96CEB4'
  },
  {
    id: 'lottery',
    name: 'Weekly Lottery',
    price: 10,
    icon: FiZap,
    theme: 'lottery',
    description: 'Weekly draws with massive jackpots',
    maxPayout: 50000,
    winChance: 1000000,
    color: '#8B5CF6'
  }
];

const ESCAPE_LEVELS = [
  { name: 'Intern', min: 0, max: 99, color: '#FF6B6B' },
  { name: 'Freelancer', min: 100, max: 499, color: '#4ECDC4' },
  { name: 'Consultant', min: 500, max: 1999, color: '#45B7D1' },
  { name: 'CEO', min: 2000, max: 9999, color: '#96CEB4' },
  { name: 'Retired', min: 10000, max: Infinity, color: '#FFD93D' }
];

const GiglessGamblePage: React.FC = () => {
  const { currentUser } = useAuth();
  const { wallet } = useWallet();
  const toast = useToast();
  
  const [selectedCard, setSelectedCard] = useState<CardType | null>(null);
  const [isScratching, setIsScratching] = useState(false);
  const [totalWinnings, setTotalWinnings] = useState(0);
  const [cardsScratched, setCardsScratched] = useState(0);
  
  const recentWinners = [
    { name: 'Alex M.', amount: 2500, activity: 'Premium Rewards', time: '2 min ago' },
    { name: 'Sarah K.', amount: 150, activity: 'Weekly Bonus', time: '5 min ago' },
    { name: 'Mike R.', amount: 50, activity: 'Daily Rewards', time: '8 min ago' },
    { name: 'Emma L.', amount: 1000, activity: 'Elite Status', time: '12 min ago' },
    { name: 'David P.', amount: 75, activity: 'Monthly Goals', time: '15 min ago' }
  ];

  useEffect(() => {
    // Load user progress from localStorage or API
    const savedWinnings = localStorage.getItem('gigless_winnings');
    const savedCards = localStorage.getItem('gigless_cards');
    
    if (savedWinnings) setTotalWinnings(parseInt(savedWinnings));
    if (savedCards) setCardsScratched(parseInt(savedCards));
  }, []);

  useEffect(() => {
    // Save progress to localStorage
    localStorage.setItem('gigless_winnings', totalWinnings.toString());
    localStorage.setItem('gigless_cards', cardsScratched.toString());
  }, [totalWinnings, cardsScratched]);

  const getCurrentLevel = () => {
    return ESCAPE_LEVELS.find(level => 
      totalWinnings >= level.min && totalWinnings <= level.max
    ) || ESCAPE_LEVELS[0];
  };

  const getProgressToNextLevel = () => {
    const currentLevel = getCurrentLevel();
    const currentIndex = ESCAPE_LEVELS.indexOf(currentLevel);
    if (currentIndex === ESCAPE_LEVELS.length - 1) return 100;
    
    const nextLevel = ESCAPE_LEVELS[currentIndex + 1];
    const progress = ((totalWinnings - currentLevel.min) / (nextLevel.min - currentLevel.min)) * 100;
    return Math.min(progress, 100);
  };

  const handleCardSelect = (card: CardType) => {
    if (!currentUser) {
      toast({
        title: 'Login Required',
        description: 'Please login to participate in activities',
        status: 'warning',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    if (!wallet) {
      toast({
        title: 'Wallet Required',
        description: 'Connect your wallet to participate',
        status: 'warning',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    setSelectedCard(card);
    // No longer opening modal - game plays directly in main area
  };

  const handleScratchComplete = (isWinner: boolean, winAmount: number) => {
    setIsScratching(false);
    setCardsScratched(prev => prev + 1);
    
    if (isWinner) {
      setTotalWinnings(prev => prev + winAmount);
      toast({
        title: 'Success!',
        description: `You earned ${winAmount} ADA`,
        status: 'success',
        duration: 5000,
        isClosable: true,
      });
    } else {
      toast({
        title: 'Activity Complete',
        description: 'Thank you for participating! Consider browsing our job opportunities.',
        status: 'info',
        duration: 3000,
        isClosable: true,
      });
    }
    
    // Game completes in main area - no modal to close
  };

  const currentLevel = getCurrentLevel();
  const progressToNext = getProgressToNextLevel();

  return (
    <Box minH="100vh" bg="#fafafa" color="black">
      <Container maxW="container.xl" py={8}>
        <VStack spacing={12} align="stretch" minH="70vh" justify="center">
          {/* Coming Soon Header */}
          <VStack spacing={8} textAlign="center">
            <Box position="relative">
              <Heading 
                size="4xl" 
                fontWeight="900"
                bgGradient="linear(to-r, #1a1a1a, #4a4a4a, #1a1a1a)"
                bgClip="text"
                letterSpacing="-0.03em"
                position="relative"
                textShadow="0 2px 4px rgba(0,0,0,0.1)"
                _after={{
                  content: '""',
                  position: 'absolute',
                  bottom: '-6px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: '120px',
                  height: '4px',
                  bg: 'linear-gradient(90deg, #FFD700, #FFA500, #FFD700)',
                  borderRadius: 'full',
                  boxShadow: '0 0 20px rgba(255, 215, 0, 0.5)',
                }}
              >
                GIGLESS
              </Heading>
              <Box
                position="absolute"
                top="-15px"
                right="-15px"
                w="30px"
                h="30px"
                bg="linear-gradient(135deg, #FFD700 0%, #FFA500 100%)"
                borderRadius="full"
                display="flex"
                alignItems="center"
                justifyContent="center"
                animation="pulse 2s infinite"
                boxShadow="0 0 20px rgba(255, 215, 0, 0.6)"
              >
                <Text fontSize="sm" color="white" fontWeight="bold">💎</Text>
              </Box>
            </Box>
            
            <VStack spacing={4}>
              <Heading size="xl" color="gray.700" fontWeight="600">
                Coming Soon
              </Heading>
              <Text fontSize="xl" color="gray.600" fontWeight="500" maxW="700px" lineHeight="1.6">
                We're building something amazing - a premium rewards platform where smart investments meet instant gratification
              </Text>
            </VStack>
          </VStack>

          {/* What We're Building */}
          <Box bg="white" p={8} borderRadius="24px" boxShadow="0 8px 25px rgba(0,0,0,0.1)" border="1px solid" borderColor="gray.200">
            <VStack spacing={6}>
              <Heading size="lg" color="gray.800" textAlign="center">
                🚀 What We're Building
              </Heading>
              
              <SimpleGrid columns={{ base: 1, md: 3 }} spacing={6} w="full">
                <VStack spacing={4} p={6} bg="gray.50" borderRadius="16px" textAlign="center">
                  <Text fontSize="3xl">🎰</Text>
                  <Heading size="md" color="gray.800">Weekly Lottery</Heading>
                  <Text color="gray.600" fontSize="sm">
                    Transparent, blockchain-based lottery with provably fair draws every Sunday
                  </Text>
                </VStack>
                
                <VStack spacing={4} p={6} bg="gray.50" borderRadius="16px" textAlign="center">
                  <Text fontSize="3xl">🎯</Text>
                  <Heading size="md" color="gray.800">Symbol Matching</Heading>
                  <Text color="gray.600" fontSize="sm">
                    Instant reward games with multiple ways to win and transparent odds
                  </Text>
                </VStack>
                
                <VStack spacing={4} p={6} bg="gray.50" borderRadius="16px" textAlign="center">
                  <Text fontSize="3xl">🔐</Text>
                  <Heading size="md" color="gray.800">Secure & Fair</Heading>
                  <Text color="gray.600" fontSize="sm">
                    Smart contracts, audited code, and regulatory compliance for your safety
                  </Text>
                </VStack>
              </SimpleGrid>
            </VStack>
          </Box>

          {/* Why We're Taking Time */}
          <Box bg="linear-gradient(135deg, #F3E8FF 0%, #EDE9FE 100%)" p={8} borderRadius="24px" border="2px solid" borderColor="purple.200">
            <VStack spacing={6}>
              <Heading size="lg" color="purple.800" textAlign="center">
                ⚖️ Building Responsibly
              </Heading>
              
              <VStack spacing={4} maxW="800px" mx="auto">
                <Text color="purple.700" fontSize="lg" textAlign="center" fontWeight="500">
                  We're taking the time to do this right. Here's what we're working on:
                </Text>
                
                <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4} w="full">
                  <HStack spacing={3} align="start">
                    <Text color="purple.600" fontSize="lg">🏛️</Text>
                    <VStack align="start" spacing={1}>
                      <Text color="purple.800" fontWeight="600" fontSize="sm">Legal Compliance</Text>
                      <Text color="purple.600" fontSize="xs">Gambling licenses and regulatory approval</Text>
                    </VStack>
                  </HStack>
                  
                  <HStack spacing={3} align="start">
                    <Text color="purple.600" fontSize="lg">🔐</Text>
                    <VStack align="start" spacing={1}>
                      <Text color="purple.800" fontWeight="600" fontSize="sm">Security Audits</Text>
                      <Text color="purple.600" fontSize="xs">Smart contract and platform security reviews</Text>
                    </VStack>
                  </HStack>
                  
                  <HStack spacing={3} align="start">
                    <Text color="purple.600" fontSize="lg">💰</Text>
                    <VStack align="start" spacing={1}>
                      <Text color="purple.800" fontWeight="600" fontSize="sm">Treasury Management</Text>
                      <Text color="purple.600" fontSize="xs">Secure wallet infrastructure for payouts</Text>
                    </VStack>
                  </HStack>
                  
                  <HStack spacing={3} align="start">
                    <Text color="purple.600" fontSize="lg">🎯</Text>
                    <VStack align="start" spacing={1}>
                      <Text color="purple.800" fontWeight="600" fontSize="sm">Fair Gaming</Text>
                      <Text color="purple.600" fontSize="xs">Provably fair algorithms and transparency</Text>
                    </VStack>
                  </HStack>
                </SimpleGrid>
              </VStack>
            </VStack>
          </Box>

          {/* Stay Updated */}
          <Box bg="white" p={8} borderRadius="24px" boxShadow="0 8px 25px rgba(0,0,0,0.1)" border="1px solid" borderColor="gray.200" textAlign="center">
            <VStack spacing={6}>
              <Heading size="lg" color="gray.800">
                📬 Stay Updated
              </Heading>
              <Text color="gray.600" fontSize="lg" maxW="500px">
                We'll notify you as soon as Gigless is ready to launch. Follow our progress and be the first to know!
              </Text>
              <HStack spacing={4}>
                <Button
                  bg="linear-gradient(135deg, #FFD700 0%, #FFA500 100%)"
                  color="white"
                  size="lg"
                  borderRadius="12px"
                  fontWeight="700"
                  px={8}
                  _hover={{
                    transform: 'translateY(-2px)',
                    boxShadow: '0 8px 25px rgba(255, 215, 0, 0.4)'
                  }}
                  transition="all 0.2s ease"
                >
                  Join Waitlist
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  borderRadius="12px"
                  fontWeight="600"
                  borderColor="gray.300"
                  _hover={{
                    borderColor: 'gray.400',
                    transform: 'translateY(-2px)'
                  }}
                  transition="all 0.2s ease"
                >
                  Learn More
                </Button>
              </HStack>
            </VStack>
          </Box>
        </VStack>
      </Container>
    </Box>
  );
};

export default GiglessGamblePage; 