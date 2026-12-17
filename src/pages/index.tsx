import type { GetServerSideProps } from 'next';
import Head from 'next/head';
import { WaitlistPage } from '@/components/waitlist/WaitlistPage';
import { canCollect } from '@/lib/launch';

type Props = { collecting: boolean };
export const getServerSideProps: GetServerSideProps<Props> = async ({ res }) => {
  res.setHeader('Cache-Control', 'private, no-store');
  return { props: { collecting: canCollect() } };
};

export default function Home({ collecting }: Props) {
  return <>
    <Head>
      <title>Ketcare | Launch waitlist</title>
      <meta name="description" content="Ketcare hasn’t launched yet. Learn about the waitlist for launch updates." />
    </Head>
    <WaitlistPage collecting={collecting} />
  </>;
}
