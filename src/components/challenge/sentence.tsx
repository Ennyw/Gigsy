import React from 'react';
import { Box } from '@chakra-ui/react';
import { REWARD_ADA, type Attempt, type Who } from '../../utils/escrowLab';

export const WHO: Record<Who, string> = { poster: 'the poster', builder: 'the builder', thief: 'the thief' };
export const AMOUNT: Record<Attempt['amount'], string> = { all: `all ${REWARD_ADA} ₳`, short: 'a hair less than all of it', half: `${REWARD_ADA / 2} ₳` };
export const TIME: Record<Attempt['time'], string> = { before: 'before the deadline', after: 'after the deadline', unstated: 'without saying when' };
export const SIGNER: Record<Attempt['signer'], string> = { poster: 'The poster signs', thief: 'The thief signs', nobody: 'Nobody signs' };
export const sentence = (a: Attempt) =>
  `${SIGNER[a.signer]} ${a.move === 'award' ? `an award to ${WHO[a.winner]}` : 'a refund'}, paying ${WHO[a.paidTo]} ${AMOUNT[a.amount]}, ${TIME[a.time]}.`;

/** A word in the sentence that can be changed: a native select, dressed as handwriting on tape. */
export const Blank = <T extends string>({ value, options, onChange, label }: { value: T; options: Record<T, string>; onChange: (v: T) => void; label: string }) => (
  <Box
    as="select"
    aria-label={label}
    value={value}
    onChange={(e: any) => onChange(e.target.value)}
    display="inline-block"
    maxW="100%"
    bg="sun"
    color="navy"
    fontWeight={700}
    borderRadius="6px"
    px="0.35em"
    py="0.05em"
    mx="0.08em"
    cursor="pointer"
    border="0"
    borderBottom="3px solid"
    borderColor="navy"
    sx={{ appearance: 'none', fieldSizing: 'content', textOverflow: 'ellipsis' }}
    _hover={{ bg: '#FFE08F' }}
  >
    {(Object.keys(options) as T[]).map((k) => <option key={k} value={k}>{options[k]}</option>)}
  </Box>
);
