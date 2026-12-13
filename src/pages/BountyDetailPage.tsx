import React from 'react';
import { Link } from '@chakra-ui/react';
import { getBountyById } from '../supabase/content';
import DetailLayout, { DetailStatus, useDetail } from '../components/listing/DetailLayout';
import { formatDate } from '../components/listing/ListingPage';
import { bountyReward } from '../components/bounty/bountyItem';

const BountyDetailPage = () => {
  const { item: b, state } = useDetail(getBountyById);
  if (state !== 'ready' || !b) {
    return <DetailStatus state={state === 'ready' ? 'missing' : state} backTo="/bounties" backLabel="All bounties" noun="bounty" />;
  }
  const reward = bountyReward(b);
  return (
    <DetailLayout
      id={b.id}
      backTo="/bounties"
      backLabel="All bounties"
      amount={reward.label}
      sticker={reward.escrowed ? 'In escrow' : undefined}
      title={b.title}
      by={b.company || b.profiles?.full_name || b.profiles?.username || 'Anonymous'}
      avatar={b.profiles?.avatar_url || b.logo}
      chips={[b.category, b.type, b.location]}
      sections={[
        { title: 'About the work', body: b.description },
        { title: 'Requirements', body: b.requirements },
        { title: 'What you will do', body: b.responsibilities },
        { title: 'Skills', chips: b.skills },
      ]}
      facts={[
        { label: 'Reward', value: reward.label },
        { label: 'Due', value: b.deadline ? formatDate(b.deadline) : 'No deadline' },
        { label: 'Posted', value: formatDate(b.created_at) },
      ]}
      action={b.application_url
        ? { label: 'Apply for this bounty', href: b.application_url }
        : b.contact_email ? { label: 'Email the poster', href: `mailto:${b.contact_email}` } : undefined}
      note={reward.escrowed ? (
        <>
          The reward is locked in the Gigsy escrow script on Preprod. It can only go to the winner, or back to the
          poster after the deadline.{' '}
          {b.contract_tx_hash && (
            <Link href={`https://preprod.cexplorer.io/tx/${b.contract_tx_hash}`} isExternal fontWeight={600} color="cardano">
              See the lock transaction
            </Link>
          )}
        </>
      ) : 'This reward is not in escrow. Agree payment with the poster before you start.'}
      email={b.application_url ? b.contact_email : undefined}
      website={b.website}
    />
  );
};

export default BountyDetailPage;
