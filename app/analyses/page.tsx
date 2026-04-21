import dynamic from 'next/dynamic';

const AnalysesClient = dynamic(() => import('@/components/AnalysesClient'));

export default function AnalysesPage() {
  return <AnalysesClient />;
}
