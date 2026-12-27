import React from 'react';
import { isSample } from '../components/bounty/bountyItem';
import { getGrantById } from '../supabase/content';
import DetailLayout, { DetailStatus, useDetail } from '../components/listing/DetailLayout';
import { formatDate } from '../components/listing/ListingPage';

const GrantDetailPage = () => {
  const { item: g, state } = useDetail(getGrantById);
  if (state !== 'ready' || !g) {
    return <DetailStatus state={state === 'ready' ? 'missing' : state} backTo="/grants" backLabel="All grants" noun="grant" />;
  }
  return (
    <DetailLayout
      id={g.id}
      backTo="/grants"
      backLabel="All grants"
      amount={g.funding_amount || 'Funding varies'}
      sticker={g.status === 'closed' ? 'Closed' : undefined}
      title={g.title}
      by={g.organization || g.profiles?.full_name || 'Anonymous'}
      avatar={g.profiles?.avatar_url || g.logo}
      chips={[isSample(g.organization) ? 'Sample' : undefined, g.category, g.application_type]}
      sections={[
        { title: 'About the grant', body: g.description },
        { title: 'Topics', chips: g.tags },
      ]}
      facts={[
        { label: 'Funding', value: g.funding_amount },
        { label: 'Apply by', value: g.deadline ? formatDate(g.deadline) : 'Rolling' },
        { label: 'How to apply', value: g.application_type },
      ]}
      action={g.website
        ? { label: 'Apply on their site', href: g.website }
        : g.contact_email ? { label: 'Email the organisers', href: `mailto:${g.contact_email}` } : undefined}
      email={g.website ? g.contact_email : undefined}
    />
  );
};

export default GrantDetailPage;
