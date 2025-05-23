import React from 'react';
import {
  Box,
  Container,
  Text,
  Link,
  Flex,
  HStack,
  Icon,
  Tooltip,
} from '@chakra-ui/react';
import { 
  FaTwitter, 
  FaGithub, 
  FaLinkedin, 
  FaDiscord,
  FaRegFileAlt,
  FaRegEnvelope,
  FaBriefcase,
  FaRegNewspaper,
  FaInfoCircle,
} from 'react-icons/fa';
import { FiLayers } from 'react-icons/fi';
import { Link as RouterLink } from 'react-router-dom';

const Footer = () => {
  const currentYear = new Date().getFullYear();
  
  return (
    <Box
      position="relative"
      pb={4}
      bg="white"
      _after={{
        content: '""',
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: '70px',
        background: 'linear-gradient(to top, #f0f0f0, transparent)',
        zIndex: 0,
        pointerEvents: 'none',
      }}
    >
      <Container 
        maxW="container.lg" 
        position="relative" 
        zIndex={1}
        px={{ base: 4, md: 6 }}
      >
        <Flex
          backdropFilter="blur(10px)"
          backgroundColor="rgba(0, 0, 0, 0.9)"
          borderTopRadius="2xl"
          color="white"
          py={4}
          px={6}
          position="relative"
          boxShadow="0 -10px 30px rgba(0, 0, 0, 0.15), 0 -5px 15px rgba(0, 0, 0, 0.1)"
          transform="translateY(20px)"
          transition="all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)"
          _hover={{
            backgroundColor: "rgba(0, 0, 0, 0.95)",
            boxShadow: "0 -15px 35px rgba(0, 0, 0, 0.2), 0 -7px 20px rgba(0, 0, 0, 0.15)",
            transform: "translateY(15px)",
          }}
          _before={{
            content: '""',
            position: 'absolute',
            top: '-15px',
            left: '10%',
            right: '10%',
            height: '15px',
            background: 'linear-gradient(to top, rgba(0, 0, 0, 0.6), transparent)',
            borderRadius: 'full',
            filter: 'blur(8px)',
            zIndex: -1,
          }}
        >
          {/* Logo */}
          <Flex align="center" position="absolute" left={6}>
            <Box 
              p={1.5}
              borderRadius="md"
              bg="rgba(255, 255, 255, 0.2)"
              mr={2}
              display="flex"
              alignItems="center"
              justifyContent="center"
              transition="all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)"
              _hover={{
                bg: "rgba(255, 255, 255, 0.3)",
                transform: "scale(1.1) rotate(10deg)",
              }}
            >
              <Icon as={FiLayers} color="white" boxSize={3.5} />
            </Box>
            <Text 
              fontSize="sm" 
              fontWeight="semibold"
              bgGradient="linear(to-r, white, gray.300)"
              bgClip="text"
              letterSpacing="wider"
              transition="all 0.3s ease"
              _hover={{
                letterSpacing: "widest",
              }}
            >
              Gigsy
            </Text>
          </Flex>

          {/* Main links - Centered */}
          <HStack spacing={7} justify="center" width="100%">
            <NavIcon icon={FaBriefcase} to="/" label="Bounties" />
            <NavIcon icon={FaRegNewspaper} to="/blog" label="Blog" />
            <NavIcon icon={FaRegFileAlt} to="/docs" label="Docs" />
            <NavIcon icon={FaInfoCircle} to="/about" label="About" />
            <NavIcon icon={FaRegEnvelope} to="/contact" label="Contact" />
          </HStack>

          {/* Social icons */}
          <HStack spacing={4} position="absolute" right={6}>
            <SocialIcon icon={FaTwitter} href="https://twitter.com" label="Twitter" />
            <SocialIcon icon={FaGithub} href="https://github.com" label="GitHub" />
            <SocialIcon icon={FaLinkedin} href="https://linkedin.com" label="LinkedIn" />
            <SocialIcon icon={FaDiscord} href="https://discord.com" label="Discord" />
            
            {/* Copyright minimal */}
            <Text 
              fontSize="xs" 
              color="gray.400" 
              ml={2}
              transition="color 0.3s ease"
              _hover={{ color: "white" }}
              cursor="default"
            >
              © {currentYear}
            </Text>
          </HStack>
        </Flex>
      </Container>
    </Box>
  );
};

const NavIcon = ({ icon, to, label }: { icon: React.ElementType; to: string; label: string }) => (
  <Tooltip label={label} placement="top" hasArrow>
    <Link as={RouterLink} to={to}>
      <Icon 
        as={icon} 
        boxSize={3.5} 
        color="rgba(255, 255, 255, 0.7)"
        _hover={{ 
          color: 'white',
          transform: 'scale(1.2) translateY(-2px)',
          textShadow: '0 0 10px rgba(255, 255, 255, 0.8)'
        }} 
        transition="all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)"
      />
    </Link>
  </Tooltip>
);

const SocialIcon = ({ icon, href, label }: { icon: React.ElementType; href: string; label: string }) => (
  <Tooltip label={label} placement="top" hasArrow>
    <Link href={href} isExternal>
      <Icon 
        as={icon} 
        boxSize={3.5} 
        color="rgba(255, 255, 255, 0.7)" 
        _hover={{ 
          color: 'white',
          transform: 'scale(1.2) translateY(-2px)',
          textShadow: '0 0 10px rgba(255, 255, 255, 0.8)'
        }}
        transition="all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)"
      />
    </Link>
  </Tooltip>
);

export default Footer; 