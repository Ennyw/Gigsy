import React, { useMemo } from 'react';
import { Box, Grid, HStack, Text } from '@chakra-ui/react';
import { motion, useReducedMotion } from 'framer-motion';
import { escrowAddress } from '../../utils/escrow';

export interface SlipBounty {
  title: string;
  poster: string;
  reward: string;
  deadline: string;
  awardedTo?: string;
}

const MotionBox = motion(Box);

const Stamp = ({ children, color, rotate, delay }: {
  children: React.ReactNode; color: string; rotate: number; delay: number;
}) => {
  const reduce = useReducedMotion();
  return (
    <MotionBox
      color={color}
      border="3px double"
      borderColor={color}
      px={3}
      py={1}
      fontWeight={800}
      fontSize="lg"
      sx={{ fontStretch: '125%' }}
      borderRadius="md"
      bg="rgba(255,255,255,0.15)"
      pointerEvents="none"
      initial={reduce ? false : { opacity: 0, scale: 1.8, rotate }}
      animate={{ opacity: 0.92, scale: 1, rotate }}
      transition={{ delay: reduce ? 0 : delay, duration: 0.22, ease: [0.2, 0.9, 0.3, 1.2] }}
      aria-hidden
    >
      {children}
    </MotionBox>
  );
};

const Field = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <>
    <Text fontSize="sm" color="ink" opacity={0.75} py={2} borderTop="1px solid" borderColor="rgba(29,43,111,0.25)">
      {label}
    </Text>
    <Text fontSize="sm" color="ink" fontWeight={600} py={2} borderTop="1px solid" borderColor="rgba(29,43,111,0.25)" wordBreak="break-all">
      {value}
    </Text>
  </>
);

/**
 * A bounty drawn as a carbon-copy work order. The front copy is canary,
 * the copies behind it are white and pink, and the escrow states are
 * stamped onto it in order.
 */
const WorkOrderSlip = ({ bounty, example }: { bounty: SlipBounty; example: boolean }) => {
  const script = useMemo(() => {
    try {
      const a = escrowAddress();
      return `${a.slice(0, 14)}…${a.slice(-6)}`;
    } catch {
      return 'Gigsy escrow script';
    }
  }, []);

  return (
    <Box position="relative" maxW="440px" w="full" mx={{ base: 'auto', lg: 0 }} pr={4} pb={4}>
      <Box position="absolute" inset="0" bg="rose.300" borderRadius="sm" transform="translate(14px, 12px) rotate(2.2deg)" />
      <Box position="absolute" inset="0" bg="white" borderRadius="sm" border="1px solid" borderColor="rule" transform="translate(7px, 6px) rotate(1deg)" />
      <Box position="relative" bg="canary.300" borderRadius="sm" p={{ base: 5, md: 7 }} transform="rotate(-0.8deg)" boxShadow="0 18px 30px -18px rgba(29,43,111,0.45)">
        <Grid templateColumns="1fr auto" alignItems="baseline" mb={4}>
          <Text fontWeight={800} color="ink" sx={{ fontStretch: '125%' }}>Work order</Text>
          <Text fontSize="sm" color="ink" opacity={0.75}>{example ? 'Example' : 'Latest in escrow'}</Text>
        </Grid>
        <Text fontWeight={800} fontSize="xl" color="ink" lineHeight="1.2" mb={1}>{bounty.title}</Text>
        <Text fontSize="sm" color="ink" opacity={0.8} mb={5}>Posted by {bounty.poster}</Text>
        <Grid templateColumns="8.5rem 1fr" columnGap={3} borderBottom="1px solid" borderColor="rgba(29,43,111,0.25)">
          <Field label="Reward" value={<Text as="span" fontSize="2xl" fontWeight={800} sx={{ fontStretch: '115%' }}>{bounty.reward}</Text>} />
          <Field label="Held by" value={script} />
          <Field label="Refund opens" value={bounty.deadline} />
          {bounty.awardedTo && <Field label="Paid to" value={bounty.awardedTo} />}
        </Grid>
        <HStack spacing={5} mt={5} minH="52px" align="center">
          <Stamp color="#1D2B6F" rotate={-7} delay={0.5}>Funded</Stamp>
          {bounty.awardedTo && <Stamp color="#A33A52" rotate={5} delay={1.3}>Awarded</Stamp>}
        </HStack>
      </Box>
    </Box>
  );
};

export default WorkOrderSlip;
