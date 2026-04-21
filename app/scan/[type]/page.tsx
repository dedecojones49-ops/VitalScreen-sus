import ScanClient from './ScanClient';

export function generateStaticParams() {
  return [
    { type: 'skin' },
    { type: 'eyes' },
    { type: 'breath' },
    { type: 'blood' },
    { type: 'blood-pressure' },
    { type: 'general' }
  ];
}

export default async function Page(props: { params: Promise<{ type: string }> }) {
  const params = await props.params;
  return <ScanClient type={params.type as 'skin' | 'eyes' | 'breath' | 'general' | 'blood' | 'blood-pressure'} />;
}
