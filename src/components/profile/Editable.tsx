import React, { useEffect, useRef, useState } from 'react';
import { Box, Input, Spinner, Text, Textarea, type BoxProps } from '@chakra-ui/react';
import { FiEdit2 } from 'react-icons/fi';

/**
 * Words you click to change. Enter or clicking away saves, Escape puts them back.
 * `save` returns false if it didn't work, and then what was typed is kept.
 */
export const Editable = ({ value, label, empty, save, long, max, show, type = 'text', ...style }: {
  value: string; label: string; empty: string; save: (v: string) => Promise<boolean>; long?: boolean; max: number; show?: (v: string) => React.ReactNode; type?: string;
} & Omit<BoxProps, 'children'>) => {
  const [draft, setDraft] = useState<string | null>(null), [busy, setBusy] = useState(false);
  const field = useRef<HTMLInputElement & HTMLTextAreaElement>(null), opener = useRef<HTMLButtonElement>(null), leaving = useRef(false), working = useRef(false);
  const editing = draft !== null;
  useEffect(() => { if (editing) { field.current?.focus(); field.current?.select(); } }, [editing]);

  const close = (refocus: boolean) => { setDraft(null); if (refocus) setTimeout(() => opener.current?.focus(), 0); };
  const finish = async (refocus: boolean) => {
    if (draft === null || working.current || leaving.current) return;
    const next = draft.trim();
    if (next === value) { close(refocus); return; }
    working.current = true; setBusy(true);
    const ok = await save(next);
    working.current = false; setBusy(false);
    if (ok) close(refocus); else setTimeout(() => field.current?.focus(), 0);
  };

  if (!editing) return (
    <Box as="button" type="button" ref={opener} className="group" textAlign="left" display="block" maxW="calc(100% + 16px)" fontSize="inherit" fontFamily="inherit" fontWeight="inherit" letterSpacing="inherit" lineHeight="inherit" borderRadius="lg" mx={-2} px={2} py={1} _hover={{ bg: 'blackAlpha.50' }} onClick={() => { leaving.current = false; setDraft(value); }} aria-label={`${label}: ${value || 'empty'}. Change it`} sx={{ overflowWrap: 'anywhere' }} {...style}>
      {value ? (show ? show(value) : <Box as="span" whiteSpace="pre-wrap">{value}</Box>) : <Box as="span" color="muted" fontWeight="inherit">{empty}</Box>}
      <Box as="span" whiteSpace="nowrap" fontSize="16px" lineHeight="1">{'\u2060'}<Box as={FiEdit2} display="inline-block" boxSize="16px" ml={2} color="muted" opacity={{ base: 0.6, md: 0 }} _groupHover={{ opacity: 1 }} _groupFocusVisible={{ opacity: 1 }} verticalAlign="middle" /></Box>
    </Box>
  );
  const shared = {
    ref: field, value: draft, maxLength: max, 'aria-label': label, placeholder: empty, isDisabled: busy, bg: 'white', borderRadius: 'lg', borderColor: 'cardano',
    onChange: (e: React.ChangeEvent<HTMLInputElement & HTMLTextAreaElement>) => setDraft(e.target.value), onBlur: () => finish(false),
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === 'Escape') { leaving.current = true; close(true); } else if (e.key === 'Enter' && (!long || e.metaKey || e.ctrlKey)) { e.preventDefault(); finish(true); }
    },
  };
  return (
    <Box position="relative" {...style}>
      {long ? <Textarea {...shared} rows={3} fontSize="lg" /> : <Input {...shared} type={type} h="auto" py={1} px={2} mx={-2} w="calc(100% + 16px)" fontSize="inherit" fontFamily="inherit" fontWeight="inherit" letterSpacing="inherit" lineHeight="inherit" color="inherit" />}
      <Text fontSize="sm" color="muted" fontFamily="body" fontWeight={400} letterSpacing="normal" lineHeight="1.4" mt={1} role="status">{busy ? <><Spinner size="xs" mr={2} />Saving</> : long ? 'Click away to save, or Escape to cancel.' : 'Enter to save, Escape to cancel.'}</Text>
    </Box>
  );
};
