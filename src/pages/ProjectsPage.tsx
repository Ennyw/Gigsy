import React, { useCallback } from 'react';
import { getProjects } from '../supabase/content';
import ListingPage, { formatDate } from '../components/listing/ListingPage';
import { isSample } from '../components/bounty/bountyItem';

const ProjectsPage = () => {
  const load = useCallback(async () =>
    (await getProjects({ status: 'active' })).map((p) => ({
      id: p.id,
      href: `/projects/${p.id}`,
      title: p.title,
      subtitle: [p.company, p.type, p.location].filter(Boolean).join(', '),
      when: p.deadline ? `Apply by ${formatDate(p.deadline)}` : 'Open until filled',
      amount: p.payment || 'Pay not stated',
      tag: isSample(p.company) ? 'Sample' : undefined,
      category: p.category,
      searchText: [p.title, p.company, p.description, ...(p.skills ?? [])].join(' ').toLowerCase(),
    })), []);
  return (
    <ListingPage
      title="Projects"
      intro="Longer engagements and roles with teams building on Cardano."
      noun={['project', 'projects']}
      postHref="/post-project"
      postLabel="Post a project"
      emptyText="Teams post longer pieces of work here. Post yours to reach Cardano builders."
      load={load}
    />
  );
};

export default ProjectsPage;
