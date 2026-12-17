import { useRef, useState } from 'react';
import { Logo } from '../brand/LogoOptions';
import { WaitlistForm } from './WaitlistForm';

export function PrivacyText({ collecting }: { collecting: boolean }) {
  return <>
    <h2 id="privacy-heading">Waitlist privacy</h2>
    <p>{collecting ? 'If you join, Ketcare saves your email address and the date you signed up so we can send launch updates. Our hosting and storage providers process this information for us.' :
      'This preview does not send or save the email you enter. Trying the form won’t put you on a mailing list.'}</p>
    <p>Joining a waitlist does not create a patient relationship. Please don’t send medical information.</p>
    {collecting && <p>We use a short-lived code derived from your connection to limit automated signups. We don’t add your IP address to the waitlist.</p>}
    {collecting && <p>We keep your address for launch updates until you ask us to remove it or the waitlist closes. We don’t sell it or use it for advertising.</p>}
    <p>For questions about a previous signup or to request removal, contact <a href="mailto:info@ketcare.com">info@ketcare.com</a>.</p>
  </>;
}

type Media = { poster: string; film: string };
const localMedia = { poster: '/images/photos/hero-lavender-poster.jpg', film: '/images/video/hero-lavender.mp4' };

function Landscape({ poster, film: src }: Media) {
  const film = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  return (
    <div className="landscape">
      <video ref={film} poster={poster} preload="none" loop muted playsInline
        aria-hidden="true" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onError={() => setFailed(true)} src={src} />
      {!failed && <button className="filmControl" type="button" aria-label={playing ? 'Pause lavender field video' : 'Play lavender field video'}
        onClick={() => {
          const video = film.current;
          if (video?.paused) video.play().catch(() => setFailed(true));
          else video?.pause();
        }}>
        <svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="currentColor">
          <path d={playing ? 'M6 5h4v14H6zM14 5h4v14h-4z' : 'M7 4.7a1 1 0 0 1 1.5-.86l12 7.3a1 1 0 0 1 0 1.72l-12 7.3A1 1 0 0 1 7 19.3z'} />
        </svg>
      </button>}
    </div>
  );
}

export function WaitlistPage({ collecting, preview = false, proof = '', media = localMedia }: {
  collecting: boolean; preview?: boolean; proof?: string; media?: Media;
}) {
  const closed = !collecting && !preview;
  const privacy = useRef<HTMLDialogElement>(null);
  const faq = useRef<HTMLDialogElement>(null);
  return (
    <main className="shell">
      <header>
        <Logo />
        <button type="button" className="faqLink" onClick={() => faq.current?.showModal()} aria-haspopup="dialog">
          Waitlist FAQ
          <svg viewBox="0 0 20 20" width="17" height="17" aria-hidden="true">
            <path d="M5 15 15 5M5.5 5h9.5v9.5" />
          </svg>
        </button>
      </header>
      <Landscape {...media} />
      <section className="intro" aria-labelledby="title">
        <div className="eyebrow"><span aria-hidden="true" />Coming soon</div>
        {closed ? <>
          <h1 className="closedTitle" id="title">Ketcare hasn’t<br /><em>launched yet.</em></h1>
          <p className="lede">We’re not accepting patients, booking appointments or taking payments. Please check back for updates.</p>
        </> : <>
          <h1 id="title">Be the first<br /><em>to know.</em></h1>
          <p className="lede">Ketcare hasn’t launched yet. We’ll email you when our online mental health service opens.</p>
          <WaitlistForm collecting={collecting} proof={proof} />
        </>}
      </section>
      <footer>
        <span>© 2026 Ketcare</span>
        <button type="button" onClick={() => privacy.current?.showModal()} aria-haspopup="dialog">Privacy</button>
      </footer>
      <dialog ref={privacy} aria-labelledby="privacy-heading">
        <button type="button" className="close" aria-label="Close privacy" onClick={() => privacy.current?.close()}>×</button>
        <PrivacyText collecting={!preview} />
      </dialog>
      <dialog ref={faq} aria-labelledby="faq-heading">
        <button type="button" className="close" aria-label="Close FAQ" onClick={() => faq.current?.close()}>×</button>
        <h2 id="faq-heading">Waitlist FAQ</h2>
        <h3>Can I start care today?</h3>
        <p>No. Ketcare hasn’t launched. We aren’t accepting patients, booking appointments or taking payments.</p>
        <h3>When will Ketcare open?</h3>
        <p>We haven’t set a launch date or confirmed where care will be available.</p>
        <h3>What happens when I join?</h3>
        <p>{closed ? 'The waitlist is temporarily unavailable. Please check back later.' : collecting ? 'We’ll email you when we have launch news. Joining is free and doesn’t reserve an appointment or guarantee care.' :
          'This is a private preview. The form shows how signup will work without sending or saving your address.'}</p>
      </dialog>
    </main>
  );
}
