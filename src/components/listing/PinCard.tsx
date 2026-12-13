import React from 'react';
import { Box, Text } from '@chakra-ui/react';
import { Link as RouterLink } from 'react-router-dom';
import { cardColour } from '../../theme/enhanced-theme';

export interface LedgerItem {
  id: string;
  href: string;
  title: string;
  subtitle: string;
  when: string;
  amount: string;
  /** Short highlight chip, e.g. "In escrow". */
  tag?: string;
  category?: string;
  /** Lower-cased text the search box matches against. */
  searchText: string;
}

/** A post as a bright card pinned to the board. */
const PinCard = ({ item, rotate = 0, example = false, size = 'md' }: { item: LedgerItem; rotate?: number; example?: boolean; size?: 'md' | 'sm' }) => (
  <Box
    as={RouterLink}
    to={item.href}
    display="flex"
    flexDirection="column"
    bg={example ? 'white' : cardColour(item.id)}
    color="navy"
    p={size === 'sm' ? 4 : 5}
    borderRadius="xl"
    boxShadow="card"
    transform={`rotate(${rotate}deg)`}
    transition="transform .15s, box-shadow .15s"
    _hover={{ boxShadow: 'lift', textDecoration: 'none' }}
    _active={{ transform: `rotate(${rotate}deg) scale(0.98)` }}
    h="full"
    minH={size === 'sm' ? '120px' : '190px'}
  >
    <Text fontFamily="heading" fontWeight={700} fontSize={size === 'sm' ? 'xl' : '2xl'} letterSpacing="-0.03em" noOfLines={1}>
      {item.amount}
    </Text>
    <Text fontWeight={700} fontSize={size === 'sm' ? 'sm' : 'md'} lineHeight="1.3" mt={size === 'sm' ? 1 : 2} noOfLines={2}>
      {item.title}
    </Text>
    {size === 'md' && (
      <Text fontSize="sm" opacity={0.75} mt={1} noOfLines={1}>
        {[item.subtitle, item.when].filter(Boolean).join(', ')}
      </Text>
    )}
    <Box flex="1" />
    {(item.tag || example) && (
      <Box mt={3}>
        <Box as="span" display="inline-block" fontSize="xs" fontWeight={700} px={2.5} py={1} borderRadius="full" bg={example ? 'board' : 'rgba(255,255,255,0.75)'}>
          {example ? 'Example' : item.tag}
        </Box>
      </Box>
    )}
  </Box>
);

export default PinCard;
