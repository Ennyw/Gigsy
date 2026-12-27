import React from 'react';
import { isSample } from '../components/bounty/bountyItem';
import { getHackathonById } from '../supabase/content';
import DetailLayout, { DetailStatus, useDetail } from '../components/listing/DetailLayout';
import { formatDate } from '../components/listing/ListingPage';

const STATUS: Record<string, string | undefined> = { active: 'Running now', past: 'Finished' };

const HackathonDetailPage = () => {
  const { item: h, state } = useDetail(getHackathonById);
  if (state !== 'ready' || !h) {
    return <DetailStatus state={state === 'ready' ? 'missing' : state} backTo="/hackathons" backLabel="All hackathons" noun="hackathon" />;
  }
  const dates = h.start_date
    ? `${formatDate(h.start_date, { day: 'numeric', month: 'short' })} to ${formatDate(h.end_date)}`
    : 'To be announced';
  return (
    <DetailLayout
      id={h.id}
      backTo="/hackathons"
      backLabel="All hackathons"
      amount={h.prize || 'Prizes to be announced'}
      sticker={STATUS[h.status]}
      title={h.title}
      by={h.organizer || h.profiles?.full_name || 'Anonymous'}
      avatar={h.profiles?.avatar_url || h.logo}
      cover={h.cover_image}
      chips={[isSample(h.organizer) ? 'Sample' : undefined, h.format, h.location]}
      sections={[
        { title: 'About the hackathon', body: h.description },
        { title: 'Tracks', chips: h.tracks },
      ]}
      facts={[
        { label: 'Dates', value: dates },
        { label: 'Register by', value: h.registration_deadline ? formatDate(h.registration_deadline) : undefined },
        { label: 'Where', value: [h.format, h.location].filter(Boolean).join(', ') },
        { label: 'Prize pool', value: h.prize },
        { label: 'Hackers signed up', value: h.participants ? h.participants.toLocaleString() : undefined },
      ]}
      action={h.status === 'past' ? undefined : h.registration_url
        ? { label: 'Register', href: h.registration_url }
        : h.contact_email ? { label: 'Email the organisers', href: `mailto:${h.contact_email}` } : undefined}
      email={h.registration_url ? h.contact_email : undefined}
      website={h.website}
    />
  );
};

export default HackathonDetailPage;
