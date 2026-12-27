import React from 'react';
import { isSample } from '../components/bounty/bountyItem';
import { getProjectById } from '../supabase/content';
import DetailLayout, { DetailStatus, useDetail } from '../components/listing/DetailLayout';
import { formatDate } from '../components/listing/ListingPage';

const ProjectDetailPage = () => {
  const { item: p, state } = useDetail(getProjectById);
  if (state !== 'ready' || !p) {
    return <DetailStatus state={state === 'ready' ? 'missing' : state} backTo="/projects" backLabel="All projects" noun="project" />;
  }
  return (
    <DetailLayout
      id={p.id}
      backTo="/projects"
      backLabel="All projects"
      amount={p.payment || 'Pay to be agreed'}
      title={p.title}
      by={p.company || p.profiles?.full_name || p.profiles?.username || 'Anonymous'}
      avatar={p.profiles?.avatar_url || p.logo}
      chips={[isSample(p.company) ? 'Sample' : undefined, p.category, p.type, p.location]}
      sections={[
        { title: 'About the project', body: p.description },
        { title: 'Skills', chips: p.skills },
      ]}
      facts={[
        { label: 'Pay', value: p.payment },
        { label: 'Apply by', value: p.deadline ? formatDate(p.deadline) : 'Open until filled' },
        { label: 'Where', value: p.location },
        { label: 'Posted', value: formatDate(p.created_at) },
      ]}
      action={p.contact_email ? { label: 'Email the team', href: `mailto:${p.contact_email}` } : undefined}
      website={p.website}
    />
  );
};

export default ProjectDetailPage;
