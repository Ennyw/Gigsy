import React, { useCallback } from 'react';
import { getGrants } from '../supabase/content';
import ListingPage, { formatDate } from '../components/listing/ListingPage';
import { isSample } from '../components/bounty/bountyItem';

const GrantsPage = () => {
  const load = useCallback(async () =>
    (await getGrants({ status: 'open' })).map((g) => ({
      id: g.id,
      href: `/grants/${g.id}`,
      title: g.title,
      subtitle: [g.organization, g.category].filter(Boolean).join(', '),
      when: g.deadline ? `Apply by ${formatDate(g.deadline)}` : 'Rolling',
      amount: g.funding_amount || 'Amount not stated',
      tag: isSample(g.organization) ? 'Sample' : undefined,
      category: g.category,
      searchText: [g.title, g.organization, g.description, ...(g.tags ?? [])].join(' ').toLowerCase(),
    })), []);
  return (
    <ListingPage
      title="Grants"
      intro="Funding programmes for ecosystem and public-good work on Cardano."
      noun={['open grant', 'open grants']}
      postHref="/post-grant"
      postLabel="Post a grant"
      emptyText="Running a funding programme? Post it so builders can find and apply."
      load={load}
    />
  );
};

export default GrantsPage;
