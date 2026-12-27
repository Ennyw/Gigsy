import React, { useCallback } from 'react';
import { getHackathons } from '../supabase/content';
import ListingPage, { formatDate } from '../components/listing/ListingPage';
import { isSample } from '../components/bounty/bountyItem';

const dateRange = (start?: string, end?: string) => {
  if (!start) return 'Dates to be announced';
  const s = formatDate(start, { day: 'numeric', month: 'short' });
  return end ? `${s} to ${formatDate(end)}` : formatDate(start);
};

const HackathonsPage = () => {
  const load = useCallback(async () =>
    (await getHackathons())
      .filter((h) => h.status === 'upcoming' || h.status === 'active')
      .map((h) => ({
        id: h.id,
        href: `/hackathons/${h.id}`,
        title: h.title,
        subtitle: [h.organizer, h.format, h.location].filter(Boolean).join(', '),
        when: dateRange(h.start_date, h.end_date),
        amount: h.prize || 'Prizes to be announced',
        tag: isSample(h.organizer) ? 'Sample' : h.status === 'active' ? 'Running now' : undefined,
        category: h.format,
        searchText: [h.title, h.organizer, h.description, h.location, ...(h.tracks ?? [])].join(' ').toLowerCase(),
      })), []);
  return (
    <ListingPage
      title="Hackathons"
      intro="Upcoming and running Cardano hackathons, with their tracks and prizes."
      noun={['hackathon', 'hackathons']}
      postHref="/post-hackathon"
      postLabel="Post a hackathon"
      emptyText="Organising one? Post it with its dates, tracks and prizes."
      load={load}
    />
  );
};

export default HackathonsPage;
