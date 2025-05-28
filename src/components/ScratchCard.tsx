import React, { useState, useCallback, useEffect } from 'react';
import {
  Box,
  VStack,
  Text,
  Button,
  Heading,
  Icon,
  Badge,
  HStack,
  SimpleGrid,
  useToast,
} from '@chakra-ui/react';
import { keyframes } from '@emotion/react';
import { FiGift, FiX, FiRefreshCw, FiStar, FiHeart, FiZap, FiSun, FiMoon, FiCoffee, FiHome, FiAward } from 'react-icons/fi';

// Exciting animations
const pulse = keyframes`
  0% { transform: scale(1); }
  50% { transform: scale(1.05); }
  100% { transform: scale(1); }
`;

const bounce = keyframes`
  0%, 20%, 53%, 80%, 100% { transform: translateY(0); }
  40%, 43% { transform: translateY(-8px); }
  70% { transform: translateY(-4px); }
  90% { transform: translateY(-2px); }
`;

const shake = keyframes`
  0%, 100% { transform: translateX(0); }
  10%, 30%, 50%, 70%, 90% { transform: translateX(-2px); }
  20%, 40%, 60%, 80% { transform: translateX(2px); }
`;

const glow = keyframes`
  0% { box-shadow: 0 0 5px rgba(255, 215, 0, 0.5); }
  50% { box-shadow: 0 0 20px rgba(255, 215, 0, 0.8), 0 0 30px rgba(255, 215, 0, 0.6); }
  100% { box-shadow: 0 0 5px rgba(255, 215, 0, 0.5); }
`;

const sparkle = keyframes`
  0%, 100% { opacity: 0; transform: scale(0) rotate(0deg); }
  50% { opacity: 1; transform: scale(1) rotate(180deg); }
`;

const slideIn = keyframes`
  0% { transform: translateY(-20px) scale(0.8); opacity: 0; }
  100% { transform: translateY(0) scale(1); opacity: 1; }
`;

const celebration = keyframes`
  0% { transform: scale(1) rotate(0deg); }
  25% { transform: scale(1.1) rotate(-5deg); }
  50% { transform: scale(1.2) rotate(5deg); }
  75% { transform: scale(1.1) rotate(-3deg); }
  100% { transform: scale(1) rotate(0deg); }
`;

interface CardType {
  id: string;
  name: string;
  price: number;
  icon: React.ElementType;
  theme: string;
  description: string;
  maxPayout: number;
  winChance: number;
  color: string;
}

interface ScratchCardProps {
  cardType: CardType;
  onComplete: (isWinner: boolean, winAmount: number) => void;
  isScratching: boolean;
  setIsScratching: (scratching: boolean) => void;
}

// Available symbols for the game
const SYMBOLS = [
  { icon: FiStar, color: '#FFD700', name: 'star' },
  { icon: FiHeart, color: '#FF6B6B', name: 'heart' },
  { icon: FiZap, color: '#4ECDC4', name: 'zap' },
  { icon: FiSun, color: '#FFA726', name: 'sun' },
  { icon: FiMoon, color: '#9C27B0', name: 'moon' },
  { icon: FiCoffee, color: '#8D6E63', name: 'coffee' },
  { icon: FiHome, color: '#66BB6A', name: 'home' },
  { icon: FiAward, color: '#FF7043', name: 'award' },
];

interface CellState {
  isRevealed: boolean;
  symbol: typeof SYMBOLS[0];
  isMatched: boolean;
}

const ScratchCard: React.FC<ScratchCardProps> = ({
  cardType,
  onComplete,
  isScratching,
  setIsScratching
}) => {
  const [grid, setGrid] = useState<CellState[][]>([]);
  const [revealedCount, setRevealedCount] = useState(0);
  const [isWinner, setIsWinner] = useState(false);
  const [winAmount, setWinAmount] = useState(0);
  const [matchedLines, setMatchedLines] = useState<number[]>([]);
  const [gameComplete, setGameComplete] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [streak, setStreak] = useState(0);
  const [comboMultiplier, setComboMultiplier] = useState(1);
  const [showCelebration, setShowCelebration] = useState(false);
  const [recentReveals, setRecentReveals] = useState<string[]>([]);
  const [soundEffect, setSoundEffect] = useState<string>('');
  const [isOnFire, setIsOnFire] = useState(false);
  const [particles, setParticles] = useState<Array<{id: number, x: number, y: number, symbol: string}>>([]);
  const [nearMiss, setNearMiss] = useState(false);
  const [almostWin, setAlmostWin] = useState(false);
  const [excitement, setExcitement] = useState(0); // 0-100 excitement meter
  const [lastRevealTime, setLastRevealTime] = useState(0);
  const [rapidFire, setRapidFire] = useState(false);
  const toast = useToast();

  // Initialize the game grid
  const initializeGrid = useCallback(() => {
    const newGrid: CellState[][] = [];
    const random = Math.floor(Math.random() * cardType.winChance) + 1;
    const shouldWin = random === 1;
    
    // Create 3x3 grid
    for (let row = 0; row < 3; row++) {
      const gridRow: CellState[] = [];
      for (let col = 0; col < 3; col++) {
        let symbol;
        
        if (shouldWin && row === 1) {
          // Make middle row all the same for a win
          symbol = SYMBOLS[0]; // Use first symbol for winning row
        } else if (shouldWin && row === 0 && Math.random() > 0.7) {
          // Sometimes make top row match too for bigger win
          symbol = SYMBOLS[1];
        } else {
          // Random symbol
          symbol = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
        }
        
        gridRow.push({
          isRevealed: false,
          symbol,
          isMatched: false
        });
      }
      newGrid.push(gridRow);
    }
    
    setGrid(newGrid);
    setIsWinner(shouldWin);
    
    if (shouldWin) {
      // Calculate win amount based on matches
      const baseWin = Math.max(1, cardType.price);
      const maxWin = cardType.maxPayout;
      const winMultiplier = Math.random() * 0.8 + 0.2; // 20% to 100% of max
      setWinAmount(Math.floor(baseWin + (maxWin - baseWin) * winMultiplier));
    } else {
      setWinAmount(0);
    }
  }, [cardType]);

  // Check for winning combinations
  const checkWinningCombinations = useCallback((currentGrid: CellState[][]) => {
    const matches: number[] = [];
    
    // Check each row for 3 matching symbols
    for (let row = 0; row < 3; row++) {
      const rowSymbols = currentGrid[row];
      if (rowSymbols.every(cell => cell.isRevealed)) {
        const firstSymbol = rowSymbols[0].symbol.name;
        if (rowSymbols.every(cell => cell.symbol.name === firstSymbol)) {
          matches.push(row);
        }
      }
    }
    
    // Check diagonals if all revealed
    const allRevealed = currentGrid.every(row => row.every(cell => cell.isRevealed));
    if (allRevealed) {
      // Top-left to bottom-right diagonal
      if (currentGrid[0][0].symbol.name === currentGrid[1][1].symbol.name && 
          currentGrid[1][1].symbol.name === currentGrid[2][2].symbol.name) {
        matches.push(3); // Use 3 for first diagonal
      }
      
      // Top-right to bottom-left diagonal
      if (currentGrid[0][2].symbol.name === currentGrid[1][1].symbol.name && 
          currentGrid[1][1].symbol.name === currentGrid[2][0].symbol.name) {
        matches.push(4); // Use 4 for second diagonal
      }
    }
    
    return matches;
  }, []);

  // Handle cell reveal
  const handleCellReveal = useCallback((rowIndex: number, colIndex: number) => {
    if (gameComplete || grid[rowIndex][colIndex].isRevealed) return;
    
    if (!hasStarted) {
      setHasStarted(true);
      setIsScratching(true);
    }

    // Rapid fire detection for excitement
    const now = Date.now();
    const timeSinceLastReveal = now - lastRevealTime;
    if (timeSinceLastReveal < 500) {
      setRapidFire(true);
      setExcitement(prev => Math.min(prev + 15, 100));
      setTimeout(() => setRapidFire(false), 1000);
    }
    setLastRevealTime(now);
    
    const newGrid = [...grid];
    newGrid[rowIndex][colIndex].isRevealed = true;
    setGrid(newGrid);
    
    const newRevealedCount = revealedCount + 1;
    setRevealedCount(newRevealedCount);
    
    // Create particle effect
    const newParticle = {
      id: Date.now(),
      x: colIndex * 108 + 50,
      y: rowIndex * 108 + 50,
      symbol: newGrid[rowIndex][colIndex].symbol.name
    };
    setParticles(prev => [...prev, newParticle]);
    setTimeout(() => {
      setParticles(prev => prev.filter(p => p.id !== newParticle.id));
    }, 1000);
    
    // Add exciting sound effects and feedback
    const revealedSymbol = newGrid[rowIndex][colIndex].symbol.name;
    setRecentReveals(prev => [...prev.slice(-2), revealedSymbol]);
    
    // Check for potential wins and near misses
    const checkNearMiss = () => {
      // Check if we have 2 matching symbols in any row
      for (let row = 0; row < 3; row++) {
        const rowSymbols = newGrid[row].filter(cell => cell.isRevealed).map(cell => cell.symbol.name);
        const symbolCounts = rowSymbols.reduce((acc, symbol) => {
          acc[symbol] = (acc[symbol] || 0) + 1;
          return acc;
        }, {} as Record<string, number>);
        
        if (Object.values(symbolCounts).some(count => count === 2)) {
          setNearMiss(true);
          setExcitement(prev => Math.min(prev + 25, 100));
          setSoundEffect('🎯 SO CLOSE!');
          setTimeout(() => setNearMiss(false), 2000);
          return;
        }
      }
    };

    // Check for immediate matches and streaks
    const currentReveals = [...recentReveals.slice(-2), revealedSymbol];
    if (currentReveals.length >= 2 && currentReveals[currentReveals.length - 1] === currentReveals[currentReveals.length - 2]) {
      setStreak(prev => prev + 1);
      setSoundEffect('🔥 STREAK!');
      setExcitement(prev => Math.min(prev + 20, 100));
      if (streak >= 2) {
        setIsOnFire(true);
        setComboMultiplier(prev => Math.min(prev + 0.5, 3));
      }
    } else {
      setStreak(0);
      setIsOnFire(false);
    }
    
    // Dynamic sound effects based on excitement and progress
    if (rapidFire) {
      setSoundEffect('⚡ RAPID FIRE!');
    } else if (newRevealedCount <= 3) {
      setSoundEffect(['✨ Nice!', '🎲 Keep going!', '🌟 Good start!'][Math.floor(Math.random() * 3)]);
    } else if (newRevealedCount <= 6) {
      setSoundEffect(['🎯 Getting hot!', '🔥 Building up!', '💫 Almost there!'][Math.floor(Math.random() * 3)]);
      checkNearMiss();
    } else {
      setSoundEffect(['🚀 Final stretch!', '💥 One more!', '🏆 This is it!'][Math.floor(Math.random() * 3)]);
      setAlmostWin(true);
      setExcitement(prev => Math.min(prev + 30, 100));
    }
    
    // Clear sound effect after animation
    setTimeout(() => setSoundEffect(''), 1500);
    
    // Check for matches when all cells are revealed
    if (newRevealedCount === 9) {
      const matches = checkWinningCombinations(newGrid);
      setMatchedLines(matches);
      
      // Mark matched cells
      if (matches.length > 0) {
        matches.forEach(matchIndex => {
          if (matchIndex < 3) {
            // Row match
            for (let col = 0; col < 3; col++) {
              newGrid[matchIndex][col].isMatched = true;
            }
          } else if (matchIndex === 3) {
            // First diagonal
            newGrid[0][0].isMatched = true;
            newGrid[1][1].isMatched = true;
            newGrid[2][2].isMatched = true;
          } else if (matchIndex === 4) {
            // Second diagonal
            newGrid[0][2].isMatched = true;
            newGrid[1][1].isMatched = true;
            newGrid[2][0].isMatched = true;
          }
        });
        setGrid(newGrid);
      }
      
      setGameComplete(true);
      
      // Enhanced celebration for wins
      if (matches.length > 0) {
        const finalWinAmount = Math.floor(winAmount * comboMultiplier);
        setWinAmount(finalWinAmount);
        setShowCelebration(true);
        setSoundEffect(matches.length === 1 ? '🎉 WINNER!' : matches.length === 2 ? '💥 DOUBLE WIN!' : '🏆 JACKPOT!');
        
        // Show celebration for longer
        setTimeout(() => setShowCelebration(false), 3000);
        setTimeout(() => {
          onComplete(true, finalWinAmount);
          // Auto-restart after showing results
          setTimeout(() => {
            initializeGrid();
            setRevealedCount(0);
            setMatchedLines([]);
            setGameComplete(false);
            setHasStarted(false);
            setStreak(0);
            setComboMultiplier(1);
            setShowCelebration(false);
            setRecentReveals([]);
            setSoundEffect('');
            setIsOnFire(false);
            setParticles([]);
            setNearMiss(false);
            setAlmostWin(false);
            setExcitement(0);
            setLastRevealTime(0);
            setRapidFire(false);
            setIsScratching(false);
          }, 2000);
        }, 2000);
      } else {
        setSoundEffect('💪 Good try!');
        setTimeout(() => {
          onComplete(false, 0);
          // Auto-restart after showing results
          setTimeout(() => {
            initializeGrid();
            setRevealedCount(0);
            setMatchedLines([]);
            setGameComplete(false);
            setHasStarted(false);
            setStreak(0);
            setComboMultiplier(1);
            setShowCelebration(false);
            setRecentReveals([]);
            setSoundEffect('');
            setIsOnFire(false);
            setParticles([]);
            setNearMiss(false);
            setAlmostWin(false);
            setExcitement(0);
            setLastRevealTime(0);
            setRapidFire(false);
            setIsScratching(false);
          }, 2000);
        }, 1500);
      }
    }
      }, [grid, gameComplete, revealedCount, hasStarted, setIsScratching, checkWinningCombinations, onComplete, winAmount, recentReveals, streak, comboMultiplier]);

  // Auto-reveal all cells
  const handleRevealAll = useCallback(() => {
    const newGrid = grid.map(row => 
      row.map(cell => ({ ...cell, isRevealed: true }))
    );
    setGrid(newGrid);
    setRevealedCount(9);
    
    const matches = checkWinningCombinations(newGrid);
    setMatchedLines(matches);
    
    if (matches.length > 0) {
      matches.forEach(matchIndex => {
        if (matchIndex < 3) {
          for (let col = 0; col < 3; col++) {
            newGrid[matchIndex][col].isMatched = true;
          }
        } else if (matchIndex === 3) {
          newGrid[0][0].isMatched = true;
          newGrid[1][1].isMatched = true;
          newGrid[2][2].isMatched = true;
        } else if (matchIndex === 4) {
          newGrid[0][2].isMatched = true;
          newGrid[1][1].isMatched = true;
          newGrid[2][0].isMatched = true;
        }
      });
      setGrid(newGrid);
    }
    
    setGameComplete(true);
    
    // Enhanced celebration for auto-reveal wins
    if (matches.length > 0) {
      const finalWinAmount = Math.floor(winAmount * comboMultiplier);
      setWinAmount(finalWinAmount);
      setShowCelebration(true);
      setSoundEffect(matches.length === 1 ? '🎉 WINNER!' : matches.length === 2 ? '💥 DOUBLE WIN!' : '🏆 JACKPOT!');
      
      setTimeout(() => setShowCelebration(false), 3000);
      setTimeout(() => {
        onComplete(true, finalWinAmount);
        // Auto-restart after showing results
        setTimeout(() => {
          initializeGrid();
          setRevealedCount(0);
          setMatchedLines([]);
          setGameComplete(false);
          setHasStarted(false);
          setStreak(0);
          setComboMultiplier(1);
          setShowCelebration(false);
          setRecentReveals([]);
          setSoundEffect('');
          setIsOnFire(false);
          setParticles([]);
          setNearMiss(false);
          setAlmostWin(false);
          setExcitement(0);
          setLastRevealTime(0);
          setRapidFire(false);
          setIsScratching(false);
        }, 2000);
      }, 1500);
    } else {
      setSoundEffect('💪 Good try!');
      setTimeout(() => {
        onComplete(false, 0);
        // Auto-restart after showing results
        setTimeout(() => {
          initializeGrid();
          setRevealedCount(0);
          setMatchedLines([]);
          setGameComplete(false);
          setHasStarted(false);
          setStreak(0);
          setComboMultiplier(1);
          setShowCelebration(false);
          setRecentReveals([]);
          setSoundEffect('');
          setIsOnFire(false);
          setParticles([]);
          setNearMiss(false);
          setAlmostWin(false);
          setExcitement(0);
          setLastRevealTime(0);
          setRapidFire(false);
          setIsScratching(false);
        }, 2000);
      }, 1000);
    }
      }, [grid, checkWinningCombinations, onComplete, winAmount, comboMultiplier]);

  // Initialize grid on mount and when cardType changes
  useEffect(() => {
    initializeGrid();
    // Reset all game state
    setRevealedCount(0);
    setMatchedLines([]);
    setGameComplete(false);
    setHasStarted(false);
    setStreak(0);
    setComboMultiplier(1);
    setShowCelebration(false);
    setRecentReveals([]);
    setSoundEffect('');
    setIsOnFire(false);
    setParticles([]);
    setNearMiss(false);
    setAlmostWin(false);
    setExcitement(0);
    setLastRevealTime(0);
    setRapidFire(false);
    setIsScratching(false);
  }, [initializeGrid, cardType.id]);

  // Excitement decay system
  useEffect(() => {
    if (excitement > 0) {
      const timer = setTimeout(() => {
        setExcitement(prev => Math.max(prev - 5, 0));
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [excitement]);

  // Reset excitement states
  useEffect(() => {
    if (excitement < 25) {
      setAlmostWin(false);
    }
    if (excitement < 50) {
      setNearMiss(false);
    }
  }, [excitement]);

  const getResultMessage = () => {
    if (matchedLines.length === 0) return "No matches";
    if (matchedLines.length === 1) return "Single Match!";
    if (matchedLines.length === 2) return "Double Match!";
    return "Triple Match!";
  };

  return (
    <Box position="relative" w="fit-content" h="fit-content">
      {/* Sound Effect Display */}
      {soundEffect && (
        <Box
          position="absolute"
          top="10px"
          left="50%"
          transform="translateX(-50%)"
          bg={rapidFire ? "linear-gradient(45deg, #ff6b6b, #ffd93d)" : nearMiss ? "linear-gradient(45deg, #ff9500, #ffed4e)" : "white"}
          color={rapidFire || nearMiss ? "white" : "black"}
          px={4}
          py={2}
          borderRadius="12px"
          fontSize="sm"
          fontWeight="700"
          zIndex={15}
          boxShadow={rapidFire ? "0 0 20px rgba(255, 107, 107, 0.6)" : nearMiss ? "0 0 20px rgba(255, 149, 0, 0.6)" : "0 4px 12px rgba(0,0,0,0.2)"}
          border="2px solid"
          borderColor={rapidFire ? "red.300" : nearMiss ? "orange.300" : "gray.200"}
          animation={`${slideIn} 0.3s ease-out, ${rapidFire ? shake : nearMiss ? bounce : pulse} 0.6s ease-in-out`}
          textShadow={rapidFire || nearMiss ? "0 1px 2px rgba(0,0,0,0.3)" : "none"}
        >
          {soundEffect}
        </Box>
      )}

      {/* Excitement Meter */}
      {excitement > 0 && (
        <Box
          position="absolute"
          top="-20px"
          right="10px"
          zIndex={12}
        >
          <VStack spacing={1}>
            <Text fontSize="xs" color="orange.600" fontWeight="600">
              🔥 {excitement}%
            </Text>
            <Box w="40px" h="4px" bg="gray.200" borderRadius="full" overflow="hidden">
              <Box
                h="full"
                bg={excitement > 75 ? "red.500" : excitement > 50 ? "orange.500" : "yellow.500"}
                borderRadius="full"
                width={`${excitement}%`}
                transition="width 0.3s ease"
                animation={excitement > 75 ? `${glow} 1s ease-in-out infinite` : "none"}
              />
            </Box>
          </VStack>
        </Box>
      )}

      {/* Particle Effects */}
      {particles.map(particle => (
        <Box
          key={particle.id}
          position="absolute"
          left={`${particle.x}px`}
          top={`${particle.y}px`}
          zIndex={20}
          animation={`${sparkle} 1s ease-out`}
          pointerEvents="none"
        >
          <Text fontSize="lg">✨</Text>
        </Box>
      ))}
      
      {/* Game Status */}
      {(comboMultiplier > 1 || isOnFire || (streak > 0 && !gameComplete)) && (
        <Box position="absolute" top="-40px" left="50%" transform="translateX(-50%)" zIndex={5}>
          <HStack spacing={2} justify="center" flexWrap="wrap">
            {comboMultiplier > 1 && (
              <Badge bg="orange.50" color="orange.700" fontSize="xs" px={2} py={1} borderRadius="8px" fontWeight="600" border="1px solid" borderColor="orange.200">
                {comboMultiplier}x
              </Badge>
            )}
            {isOnFire && (
              <Badge bg="red.50" color="red.700" fontSize="xs" px={2} py={1} borderRadius="8px" fontWeight="600" border="1px solid" borderColor="red.200">
                🔥
              </Badge>
            )}
            {streak > 0 && !gameComplete && (
              <Badge bg="purple.50" color="purple.700" fontSize="xs" px={2} py={1} borderRadius="8px" fontWeight="600" border="1px solid" borderColor="purple.200">
                {streak}
              </Badge>
            )}
          </HStack>
        </Box>
      )}

      {/* Game Complete Result - Centered Overlay */}
      {gameComplete && (
        <Box 
          position="absolute" 
          top="50%" 
          left="50%" 
          transform="translate(-50%, -50%)" 
          zIndex={20}
          bg="rgba(255, 255, 255, 0.95)"
          backdropFilter="blur(10px)"
          borderRadius="16px"
          border="2px solid"
          borderColor={matchedLines.length > 0 ? "green.400" : "gray.300"}
          boxShadow="0 8px 25px rgba(0,0,0,0.2)"
          p={4}
          textAlign="center"
          minW="160px"
          animation={`${slideIn} 0.4s ease-out`}
        >
          <VStack spacing={2}>
            <Icon 
              as={matchedLines.length > 0 ? FiGift : FiX} 
              boxSize={6} 
              color={matchedLines.length > 0 ? "green.500" : "gray.400"}
            />
            <Text 
              fontSize="sm"
              color={matchedLines.length > 0 ? "green.700" : "gray.600"}
              fontWeight="600"
            >
              {matchedLines.length === 0 ? "No matches" : getResultMessage()}
            </Text>
            
            {matchedLines.length > 0 ? (
              <VStack spacing={1}>
                {comboMultiplier > 1 && (
                  <Badge bg="orange.50" color="orange.700" px={2} py={1} borderRadius="6px" fontSize="xs" fontWeight="600" border="1px solid" borderColor="orange.200">
                    {comboMultiplier}x Applied
                  </Badge>
                )}
                <Text 
                  fontSize="md" 
                  fontWeight="800" 
                  color="green.600"
                >
                  +{winAmount} ₳
                </Text>
              </VStack>
            ) : (
              <Text 
                fontSize="xs" 
                color="gray.500"
                fontWeight="500"
              >
                Better luck next time!
              </Text>
            )}
          </VStack>
        </Box>
      )}

              {/* Game Grid */}
        <Box
          bg={showCelebration ? "green.50" : nearMiss ? "orange.25" : almostWin ? "yellow.25" : "white"}
          p={6}
          borderRadius="20px"
          boxShadow={
            showCelebration ? "0 0 30px rgba(34, 197, 94, 0.4)" :
            isOnFire ? "0 0 25px rgba(255, 149, 0, 0.3)" :
            nearMiss ? "0 0 20px rgba(255, 149, 0, 0.2)" :
            "0 8px 25px rgba(0,0,0,0.1)"
          }
          border="3px solid"
          borderColor={
            showCelebration ? "green.400" : 
            isOnFire ? "orange.400" : 
            nearMiss ? "orange.300" : 
            almostWin ? "yellow.400" :
            "gray.200"
          }
          position="relative"
          overflow="hidden"
          animation={
            showCelebration ? `${celebration} 0.8s ease-in-out` :
            isOnFire ? `${glow} 1.5s ease-in-out infinite` :
            nearMiss ? `${pulse} 0.5s ease-in-out` :
            almostWin ? `${bounce} 0.6s ease-in-out` :
            "none"
          }
          transform={excitement > 75 ? "scale(1.02)" : "scale(1)"}
          transition="transform 0.3s ease"
        >
                      <SimpleGrid columns={3} spacing={4} w="320px" h="320px">
          {grid.map((row, rowIndex) =>
            row.map((cell, colIndex) => (
              <Box
                key={`${rowIndex}-${colIndex}`}
                position="relative"
                w="100px"
                h="100px"
                cursor={gameComplete ? "default" : "pointer"}
                onClick={() => handleCellReveal(rowIndex, colIndex)}
              >
                {/* Hidden symbol (revealed state) */}
                <Box
                  position="absolute"
                  top="0"
                  left="0"
                  w="full"
                  h="full"
                  bg={cell.isMatched ? "green.100" : "white"}
                  borderRadius="16px"
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                  border="2px solid"
                  borderColor={cell.isMatched ? "green.400" : "gray.200"}
                  opacity={cell.isRevealed ? 1 : 0}
                  transform={cell.isRevealed ? "scale(1)" : "scale(0.95)"}
                  transition="all 0.3s ease"
                  boxShadow={cell.isMatched ? 
                    "0 8px 20px rgba(34, 197, 94, 0.25)" : 
                    "0 4px 12px rgba(0,0,0,0.1)"
                  }
                >
                  <Icon
                    as={cell.symbol.icon}
                    boxSize={12}
                    color={cell.isMatched ? "green.600" : cell.symbol.color}
                    transition="all 0.2s"
                    transform={cell.isMatched ? "scale(1.1)" : "scale(1)"}
                  />
                  {cell.isMatched && (
                    <Box
                      position="absolute"
                      top="1px"
                      right="1px"
                      w="3"
                      h="3"
                      bg="green.500"
                      borderRadius="full"
                      border="2px solid"
                      borderColor="white"
                    />
                  )}
                </Box>

                                {/* Peel-off cover */}
                <Box
                  position="absolute"
                  top="0"
                  left="0"
                  w="full"
                  h="full"
                  bg={
                    isOnFire ? "linear-gradient(135deg, #ff9500, #ffed4e)" :
                    nearMiss ? "linear-gradient(135deg, #ff6b6b, #ffd93d)" :
                    excitement > 50 ? "linear-gradient(135deg, #74b9ff, #0984e3)" :
                    "gray.100"
                  }
                  borderRadius="16px"
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                  border="2px solid"
                  borderColor={
                    isOnFire ? "orange.400" :
                    nearMiss ? "red.300" :
                    excitement > 50 ? "blue.400" :
                    "gray.200"
                  }
                  opacity={cell.isRevealed ? 0 : 1}
                  transform={cell.isRevealed ? "scale(0.8) rotate(15deg)" : "scale(1)"}
                  transition="all 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55)"
                  _hover={!cell.isRevealed && !gameComplete ? {
                    bg: isOnFire ? "linear-gradient(135deg, #ff7675, #fdcb6e)" :
                        nearMiss ? "linear-gradient(135deg, #e84393, #fd79a8)" :
                        excitement > 50 ? "linear-gradient(135deg, #00b894, #00cec9)" :
                        "gray.200",
                    transform: "scale(1.08) rotate(-2deg)",
                    borderColor: isOnFire ? "orange.500" : nearMiss ? "red.400" : excitement > 50 ? "blue.500" : "gray.400",
                    boxShadow: isOnFire ? "0 8px 25px rgba(255, 149, 0, 0.4)" :
                               nearMiss ? "0 8px 25px rgba(255, 107, 107, 0.4)" :
                               excitement > 50 ? "0 8px 25px rgba(116, 185, 255, 0.4)" :
                               "0 8px 20px rgba(0,0,0,0.2)",
                  } : {}}
                  _active={!cell.isRevealed && !gameComplete ? {
                    transform: "scale(0.95) rotate(5deg)",
                  } : {}}
                  boxShadow={
                    isOnFire ? "0 6px 20px rgba(255, 149, 0, 0.3)" :
                    nearMiss ? "0 6px 20px rgba(255, 107, 107, 0.3)" :
                    excitement > 50 ? "0 6px 20px rgba(116, 185, 255, 0.3)" :
                    "0 4px 12px rgba(0,0,0,0.1)"
                  }
                  cursor={gameComplete ? "default" : "pointer"}
                  animation={
                    rapidFire ? `${shake} 0.3s ease-in-out` :
                    isOnFire ? `${pulse} 1s ease-in-out infinite` :
                    nearMiss ? `${bounce} 0.8s ease-in-out` :
                    "none"
                  }
                >
                  <Text 
                    fontSize="sm" 
                    color={isOnFire || nearMiss || excitement > 50 ? "white" : "gray.600"} 
                    fontWeight="700"
                    textShadow={isOnFire || nearMiss || excitement > 50 ? "0 1px 2px rgba(0,0,0,0.3)" : "none"}
                  >
                    {rapidFire ? "🔥" : isOnFire ? "⚡" : nearMiss ? "💥" : excitement > 50 ? "🎯" : "TAP"}
                  </Text>
                </Box>
              </Box>
            ))
          )}
        </SimpleGrid>
      </Box>





      {/* Instructions */}
      {!hasStarted && (
        <Box mt={4} textAlign="center">
          <Text fontSize="xs" color="gray.500" fontWeight="500">
            Tap to reveal symbols<br/>
            Match 3 in a row to win!
          </Text>
        </Box>
      )}


    </Box>
  );
};

export default ScratchCard; 