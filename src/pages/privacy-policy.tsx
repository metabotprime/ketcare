import Head from 'next/head';
import Link from 'next/link';
import { PrivacyText } from '@/components/waitlist/WaitlistPage';
export { getServerSideProps } from './index';

export default function Privacy({ collecting }: { collecting: boolean }) {
  return <main className="notice">
    <Head><title>Waitlist privacy | Ketcare</title></Head>
    <PrivacyText collecting={collecting} />
    <Link href="/">Back to Ketcare</Link>
  </main>;
}
