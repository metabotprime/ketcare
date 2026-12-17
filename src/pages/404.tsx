import Link from 'next/link';
import Head from 'next/head';

export default function Missing() {
  return <main className="notice">
    <Head><title>Page unavailable | Ketcare</title></Head>
    <h1>Page unavailable</h1>
    <p>Ketcare hasn’t launched yet. We aren’t accepting patients or payments.</p>
    <Link href="/">View the waitlist</Link>
  </main>;
}
