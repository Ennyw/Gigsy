import React, { useState, useEffect } from 'react';
import {
  Box,
  VStack,
  HStack,
  Flex,
  Text,
  Button,
  SimpleGrid,
  Badge,
  Icon,
  useToast,
  Heading,
} from '@chakra-ui/react';
import { keyframes } from '@emotion/react';
import { FiDollarSign, FiZap } from 'react-icons/fi';

// Animations
const pulse = keyframes`
  0% { transform: scale(1); }
  50% { transform: scale(1.05); }
  100% { transform: scale(1); }
`;

interface LotteryTicket {
  id: string;
  numbers: number[];
  purchaseTime: Date;
  cost: number;
}

interface WeeklyLotteryProps {
  onTicketPurchase: (cost: number) => void;
}

const WeeklyLottery: React.FC<WeeklyLotteryProps> = ({ onTicketPurchase }) => {
  const [selectedNumbers, setSelectedNumbers] = useState<number[]>([]);
  const [myTickets, setMyTickets] = useState<LotteryTicket[]>([]);
  const [currentJackpot, setCurrentJackpot] = useState(5000);
  const [ticketsThisWeek, setTicketsThisWeek] = useState(1247);
  const [timeToNextDraw, setTimeToNextDraw] = useState('');
  const [lastWinningNumbers, setLastWinningNumbers] = useState([7, 14, 23, 31, 42, 49]);
  
  const toast = useToast();

  // Calculate time to next draw (every Sunday at 8 PM)
  useEffect(() => {
    const updateCountdown = () => {
      const now = new Date();
      const nextSunday = new Date();
      nextSunday.setDate(now.getDate() + (7 - now.getDay()));
      nextSunday.setHours(20, 0, 0, 0);
      
      if (now.getDay() === 0 && now.getHours() < 20) {
        nextSunday.setDate(now.getDate());
      }
      
      const timeDiff = nextSunday.getTime() - now.getTime();
      const days = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((timeDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60));
      
      setTimeToNextDraw(`${days}d ${hours}h ${minutes}m`);
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 60000);
    return () => clearInterval(interval);
  }, []);

  // Handle number selection
  const handleNumberSelect = (number: number) => {
    if (selectedNumbers.includes(number)) {
      setSelectedNumbers(selectedNumbers.filter(n => n !== number));
    } else if (selectedNumbers.length < 6) {
      setSelectedNumbers([...selectedNumbers, number].sort((a, b) => a - b));
    } else {
      toast({
        title: 'Maximum Numbers Selected',
        description: 'You can only select 6 numbers per ticket',
        status: 'warning',
        duration: 2000,
        isClosable: true,
      });
    }
  };

  // Quick pick random numbers
  const handleQuickPick = () => {
    const numbers: number[] = [];
    while (numbers.length < 6) {
      const num = Math.floor(Math.random() * 49) + 1;
      if (!numbers.includes(num)) {
        numbers.push(num);
      }
    }
    setSelectedNumbers(numbers.sort((a, b) => a - b));
  };

  // Purchase ticket
  const handlePurchaseTicket = () => {
    if (selectedNumbers.length !== 6) {
      toast({
        title: 'Incomplete Selection',
        description: 'Please select exactly 6 numbers',
        status: 'warning',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    const newTicket: LotteryTicket = {
      id: Date.now().toString(),
      numbers: [...selectedNumbers],
      purchaseTime: new Date(),
      cost: 10,
    };

    setMyTickets([...myTickets, newTicket]);
    setSelectedNumbers([]);
    setCurrentJackpot(prev => prev + 10);
    setTicketsThisWeek(prev => prev + 1);
    onTicketPurchase(10);

    toast({
      title: 'Ticket Purchased!',
      description: `Your numbers: ${newTicket.numbers.join(', ')}`,
      status: 'success',
      duration: 5000,
      isClosable: true,
    });
  };

  // Check if number matches last winning numbers
  const isWinningNumber = (number: number) => {
    return lastWinningNumbers.includes(number);
  };

  return (
    <Box w="full" maxW="900px" mx="auto">
      <VStack spacing={4}>
        {/* Header */}
        <VStack spacing={2} textAlign="center">
          <Heading 
            size="md" 
            bgGradient="linear(to-r, #FFD700, #FFA500)" 
            bgClip="text" 
            fontWeight="800"
            letterSpacing="-0.02em"
          >
            🎰 WEEKLY MEGA LOTTERY
          </Heading>
          <Text fontSize="xs" color="gray.600" fontWeight="500">
            Pick 6 numbers from 1-49 • Draws every Sunday at 8 PM
          </Text>
        </VStack>

        {/* Quick Stats */}
        <SimpleGrid columns={5} spacing={3} w="full">
          <Box textAlign="center" bg="linear-gradient(135deg, #FFD700 0%, #FFA500 100%)" color="white" p={3} borderRadius="10px" boxShadow="0 4px 15px rgba(255, 215, 0, 0.3)">
            <Text fontSize="xs" fontWeight="600" textTransform="uppercase">Jackpot</Text>
            <Text fontSize="md" fontWeight="800">{currentJackpot.toLocaleString()} ₳</Text>
          </Box>
          <Box textAlign="center" bg="white" p={3} borderRadius="10px" boxShadow="0 4px 15px rgba(0,0,0,0.1)" border="1px solid" borderColor="gray.200">
            <Text fontSize="xs" color="gray.600" fontWeight="600">Next Draw</Text>
            <Text fontSize="sm" color="blue.600" fontWeight="700">{timeToNextDraw}</Text>
          </Box>
          <Box textAlign="center" bg="white" p={3} borderRadius="10px" boxShadow="0 4px 15px rgba(0,0,0,0.1)" border="1px solid" borderColor="gray.200">
            <Text fontSize="xs" color="gray.600" fontWeight="600">My Tickets</Text>
            <Text fontSize="sm" color="green.600" fontWeight="700">{myTickets.length}</Text>
          </Box>
          <Box textAlign="center" bg="white" p={3} borderRadius="10px" boxShadow="0 4px 15px rgba(0,0,0,0.1)" border="1px solid" borderColor="gray.200">
            <Text fontSize="xs" color="gray.600" fontWeight="600">This Week</Text>
            <Text fontSize="sm" color="purple.600" fontWeight="700">{ticketsThisWeek.toLocaleString()}</Text>
          </Box>
          <Box textAlign="center" bg="white" p={3} borderRadius="10px" boxShadow="0 4px 15px rgba(0,0,0,0.1)" border="1px solid" borderColor="gray.200">
            <Text fontSize="xs" color="gray.600" fontWeight="600">Players</Text>
            <Text fontSize="sm" color="orange.600" fontWeight="700">1,247</Text>
          </Box>
        </SimpleGrid>

        {/* Number Selection - Horizontal Layout */}
        <Box bg="white" p={4} borderRadius="16px" boxShadow="0 4px 15px rgba(0,0,0,0.1)" border="1px solid" borderColor="gray.200" w="full">
          <Flex direction={{ base: "column", lg: "row" }} gap={6} align="center">
            {/* Left Side - Selected Numbers and Controls */}
            <VStack spacing={3} w={{ base: "full", lg: "300px" }} flexShrink={0}>
              <HStack justify="space-between" w="full">
                <Heading size="xs" color="gray.800">Your Numbers</Heading>
                <Badge bg="blue.50" color="blue.700" px={2} py={1} borderRadius="6px" fontSize="xs" fontWeight="600">
                  {selectedNumbers.length}/6
                </Badge>
              </HStack>

              {/* Selected Numbers Display */}
              <Box w="full" minH="40px" bg="gray.50" borderRadius="10px" p={2} border="2px dashed" borderColor="gray.300">
                {selectedNumbers.length > 0 ? (
                  <HStack spacing={1} justify="center" flexWrap="wrap">
                    {selectedNumbers.map((number) => (
                      <Box
                        key={number}
                        w="28px"
                        h="28px"
                        bg="linear-gradient(135deg, #FFD700 0%, #FFA500 100%)"
                        color="white"
                        borderRadius="full"
                        display="flex"
                        alignItems="center"
                        justifyContent="center"
                        fontWeight="700"
                        fontSize="xs"
                        boxShadow="0 4px 12px rgba(255, 215, 0, 0.3)"
                        animation={`${pulse} 2s infinite`}
                      >
                        {number}
                      </Box>
                    ))}
                  </HStack>
                ) : (
                  <Text textAlign="center" color="gray.500" fontSize="xs" fontWeight="500">
                    Select 6 numbers
                  </Text>
                )}
              </Box>

              {/* Action Buttons */}
              <VStack spacing={2} w="full">
                <HStack spacing={2} w="full">
                  <Button
                    onClick={handleQuickPick}
                    bg="blue.500"
                    color="white"
                    borderRadius="8px"
                    fontWeight="600"
                    size="xs"
                    flex="1"
                    leftIcon={<Icon as={FiZap} />}
                    _hover={{ bg: 'blue.600' }}
                  >
                    Quick Pick
                  </Button>
                  <Button
                    onClick={() => setSelectedNumbers([])}
                    variant="outline"
                    borderRadius="8px"
                    fontWeight="600"
                    size="xs"
                    flex="1"
                    borderColor="gray.300"
                    _hover={{ borderColor: 'gray.400' }}
                  >
                    Clear
                  </Button>
                </HStack>
                <Button
                  onClick={handlePurchaseTicket}
                  bg="linear-gradient(135deg, #FFD700 0%, #FFA500 100%)"
                  color="white"
                  borderRadius="8px"
                  fontWeight="700"
                  size="sm"
                  w="full"
                  leftIcon={<Icon as={FiDollarSign} />}
                  _hover={{ 
                    transform: 'translateY(-1px)',
                    boxShadow: '0 6px 20px rgba(255, 215, 0, 0.4)'
                  }}
                  transition="all 0.2s ease"
                  isDisabled={selectedNumbers.length !== 6}
                >
                  Buy Ticket (10 ₳)
                </Button>
              </VStack>
            </VStack>

            {/* Right Side - Number Grid */}
            <Box flex="1">
              <SimpleGrid columns={7} spacing={1} w="full" maxW="420px" mx="auto">
              {Array.from({ length: 49 }, (_, i) => i + 1).map((number) => (
                <Button
                  key={number}
                  onClick={() => handleNumberSelect(number)}
                  size="sm"
                  w="35px"
                  h="35px"
                  borderRadius="full"
                  bg={selectedNumbers.includes(number) ? "linear-gradient(135deg, #FFD700 0%, #FFA500 100%)" : "white"}
                  color={selectedNumbers.includes(number) ? "white" : "gray.700"}
                  border="2px solid"
                  borderColor={
                    selectedNumbers.includes(number) ? "gold" :
                    isWinningNumber(number) ? "green.400" : "gray.200"
                  }
                  fontWeight="700"
                  fontSize="xs"
                  _hover={{
                    transform: 'scale(1.1)',
                    borderColor: selectedNumbers.includes(number) ? "gold" : "blue.400",
                    boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                  }}
                  _active={{
                    transform: 'scale(0.95)',
                  }}
                  transition="all 0.2s ease"
                  position="relative"
                  overflow="hidden"
                >
                  {number}
                  {isWinningNumber(number) && !selectedNumbers.includes(number) && (
                    <Box
                      position="absolute"
                      top="1px"
                      right="1px"
                      w="2"
                      h="2"
                      bg="green.500"
                      borderRadius="full"
                    />
                  )}
                </Button>
                              ))}
              </SimpleGrid>
            </Box>
          </Flex>
        </Box>

        {/* Bottom Info - Horizontal Layout */}
        <Flex direction={{ base: "column", lg: "row" }} gap={4} w="full">
          {/* Last Week's Winning Numbers */}
          <Box bg="white" p={3} borderRadius="12px" boxShadow="0 4px 15px rgba(0,0,0,0.1)" border="1px solid" borderColor="gray.200" flex="1">
            <VStack spacing={2}>
              <Heading size="xs" color="gray.800">Last Week's Winners</Heading>
              <HStack spacing={1} justify="center">
                {lastWinningNumbers.map((number, index) => (
                  <Box
                    key={index}
                    w="24px"
                    h="24px"
                    bg="linear-gradient(135deg, #34D399 0%, #10B981 100%)"
                    color="white"
                    borderRadius="full"
                    display="flex"
                    alignItems="center"
                    justifyContent="center"
                    fontWeight="700"
                    fontSize="xs"
                    boxShadow="0 4px 12px rgba(52, 211, 153, 0.3)"
                  >
                    {number}
                  </Box>
                ))}
              </HStack>
              <Text fontSize="xs" color="gray.500" textAlign="center">
                Last Sunday, 8:00 PM
              </Text>
            </VStack>
          </Box>

          {/* My Tickets */}
          {myTickets.length > 0 && (
            <Box bg="white" p={3} borderRadius="12px" boxShadow="0 4px 15px rgba(0,0,0,0.1)" border="1px solid" borderColor="gray.200" flex="1">
              <VStack spacing={2} align="stretch">
                <Heading size="xs" color="gray.800">🎫 My Tickets ({myTickets.length})</Heading>
                <VStack spacing={2}>
                  {myTickets.slice(0, 2).map((ticket) => (
                    <Box key={ticket.id} p={2} bg="gray.50" borderRadius="8px" border="1px solid" borderColor="gray.200" w="full">
                      <VStack spacing={1}>
                        <HStack spacing={1} justify="center" flexWrap="wrap">
                          {ticket.numbers.map((number) => (
                            <Box
                              key={number}
                              w="20px"
                              h="20px"
                              bg={isWinningNumber(number) ? "green.500" : "blue.500"}
                              color="white"
                              borderRadius="full"
                              display="flex"
                              alignItems="center"
                              justifyContent="center"
                              fontWeight="600"
                              fontSize="xs"
                            >
                              {number}
                            </Box>
                          ))}
                        </HStack>
                        <Text fontSize="xs" color="gray.500" textAlign="center">
                          {ticket.purchaseTime.toLocaleDateString()}
                        </Text>
                      </VStack>
                    </Box>
                  ))}
                  {myTickets.length > 2 && (
                    <Text fontSize="xs" color="gray.500" textAlign="center">
                      +{myTickets.length - 2} more tickets
                    </Text>
                  )}
                </VStack>
              </VStack>
            </Box>
          )}
        </Flex>
      </VStack>
    </Box>
  );
};

export default WeeklyLottery; 