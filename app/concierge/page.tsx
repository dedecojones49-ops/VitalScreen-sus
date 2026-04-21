import dynamic from 'next/dynamic';

const ConciergeClient = dynamic(() => import('@/components/ConciergeClient'));

export default function ConciergePage() {
  return <ConciergeClient />;
}
