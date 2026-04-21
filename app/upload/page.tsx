import dynamic from 'next/dynamic';

const UploadClient = dynamic(() => import('@/components/UploadClient'));

export default function UploadPage() {
  return <UploadClient />;
}
