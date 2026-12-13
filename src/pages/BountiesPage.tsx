import React, { useCallback } from 'react';
import { getBounties } from '../supabase/content';
import ListingPage from '../components/listing/ListingPage';
import { bountyToItem } from '../components/bounty/bountyItem';

const BountiesPage = () => {
  const load = useCallback(async () => (await getBounties({ status: 'open' })).map(bountyToItem), []);
  return (
    <ListingPage
      title="Bounties"
      intro="Paid tasks from Cardano teams. A yellow tag means the reward is already locked in the escrow script."
      noun={['open bounty', 'open bounties']}
      postHref="/post-bounty"
      postLabel="Post a bounty"
      emptyText="Post the first one. Its reward goes into escrow when you publish it."
      load={load}
      extraFilter={{ label: 'Only rewards in escrow', param: 'escrow', test: (i) => Boolean(i.tag) }}
    />
  );
};

export default BountiesPage;
