import dynamic from 'next/dynamic';

const MapClient = dynamic(() => import('@/components/MapClient'));

export default function MapPage() {
  return <MapClient />;
}
