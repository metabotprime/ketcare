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
  return <>
    <video className="landscape" ref={film} poster={poster} preload="none" loop muted playsInline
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
  </>;
}

const updates = [
  ['M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
    'Where we’ll open', 'Which states we expect to serve and when we plan to open enrollment.'],
  ['M3 5h18v12H3zM7 21h10M12 17v4M9 11h6M12 8v6',
    'How visits will work', 'What to expect from a first online visit and how to ask a clinician questions.'],
  ['M6 3h12v18l-3-2-3 2-3-2-3 2ZM9 8h6M9 12h6M9 16h3',
    'What’s included', 'How much a visit will cost and what that price covers.'],
];

function Jump({ children }: { children: string }) {
  return <a href="#waitlist" className="jump" onClick={event => {
    event.preventDefault();
    window.location.hash = 'waitlist';
    document.getElementById('waitlist')?.scrollIntoView({ block: 'center' });
    const target = document.querySelector<HTMLElement>('#email, .thanks button');
    target?.focus({ preventScroll: true });
  }}>{children}<span aria-hidden="true">↗</span></a>;
}

export function WaitlistPage({ collecting, preview = false, proof = '', media = localMedia }: {
  collecting: boolean; preview?: boolean; proof?: string; media?: Media;
}) {
  const closed = !collecting && !preview;
  const privacy = useRef<HTMLDialogElement>(null);
  const [menu, setMenu] = useState(false);
  const menuToggle = useRef<HTMLButtonElement>(null);
  const questions = [
    ['Can I start care today?', 'No. Ketcare hasn’t launched. We aren’t accepting patients, booking appointments or taking payments.'],
    ['When will Ketcare open?', 'We haven’t set a launch date or confirmed where care will be available. We’ll share those details by email when they’re ready.'],
    ['What happens when I join?', closed ? 'The waitlist is temporarily unavailable. Please check back later.' : collecting ?
      'We’ll email you when we have launch news. Joining is free and doesn’t reserve an appointment or guarantee care.' :
      'This is a private preview. The form shows how signup will work without sending or saving your address.'],
    ['What if I signed up on the old site?', 'You can join here to confirm that you still want updates. If you use the same address more than once on this form, we keep one entry.'],
    ['How can I leave the waitlist?', <>Email <a href="mailto:info@ketcare.com">info@ketcare.com</a> from the address you used to sign up and ask us to remove it. Please don’t include medical information.</>],
  ] as const;

  return <main className="shell">
    <section className="hero" id="top" aria-labelledby="title">
      <header className="wrap" onKeyDown={event => {
        if (event.key === 'Escape' && menu) { setMenu(false); menuToggle.current?.focus(); }
      }}>
        <a href="#top" className="homeLink" aria-label="Ketcare home" onClick={() => setMenu(false)}><Logo /></a>
        <button ref={menuToggle} type="button" className="menuToggle" aria-expanded={menu}
          aria-controls="navigation" onClick={() => setMenu(!menu)}>{menu ? 'Close' : 'Menu'}<span aria-hidden="true" /></button>
        <nav id="navigation" data-open={menu} aria-label="Main" onClick={() => setMenu(false)}>
          <a href="#about">About Ketcare</a>
          <a href="#updates">Launch updates</a>
          <a href="#faq">FAQ</a>
          {!closed && <Jump>Join waitlist</Jump>}
        </nav>
      </header>
      <div className="wrap intro">
        <div className="eyebrow"><span />{closed ? 'Enrollment closed' : 'Launch waitlist'}</div>
        <h1 id="title">Online <span>ketamine care,</span><br /><em>coming soon.</em></h1>
        <p className="lede">Ketcare hasn’t launched yet. {closed ? 'We’re not accepting patients, booking appointments or taking payments. Please check back for updates.' :
          'Join the waitlist to hear when we open and where we’ll offer care.'}</p>
        {!closed && <div id="waitlist"><WaitlistForm collecting={collecting} proof={proof} /></div>}
      </div>
      <div className="wrap heroEnd">
        <a href="#about"><span aria-hidden="true">↓</span> Explore Ketcare</a>
        <Landscape {...media} />
      </div>
    </section>
    <section className="wrap about" id="about" aria-labelledby="about-title">
      <div className="portrait" aria-hidden="true" />
      <div className="aboutCopy">
        <div className="eyebrow">About Ketcare</div>
        <h2 id="about-title">Start with a<br /><em>conversation.</em></h2>
        <p>When you’re exploring ketamine treatment, it can be hard to know where to begin. Who would you meet with? What are the risks? What would a visit cost?</p>
        <p>We’re building Ketcare so you can talk through those questions with a clinician online before deciding what to do next.</p>
        <a className="more" href="#faq">Read the waitlist FAQ <span aria-hidden="true">↓</span></a>
      </div>
    </section>
    <section className="news" id="updates" aria-labelledby="news-title">
      <div className="wrap">
        <div className="eyebrow">Launch updates</div>
        <h2 id="news-title">What you’ll hear <em>from us.</em></h2>
        <div className="topics">
          {updates.map(([path, title, text]) => <article key={title}>
            <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.35" aria-hidden="true"><path d={path} /></svg>
            <h3>{title}</h3><p>{text}</p>
          </article>)}
        </div>
      </div>
    </section>
    <section className="wrap faq" id="faq" aria-labelledby="faq-heading">
      <div>
        <div className="eyebrow">Ketcare 101</div>
        <h2 id="faq-heading">Waitlist <em>FAQ</em></h2>
      </div>
      <div className="questions">
        {questions.map(([title, answer], i) => <details key={title} open={i === 0}>
          <summary>{title}</summary><p>{answer}</p>
        </details>)}
      </div>
    </section>
    {!closed && <section className="sunset" aria-label="Waitlist reminder">
      <div className="wrap">
        <h2>Be the first <em>to know.</em></h2>
        <Jump>Join the waitlist</Jump>
      </div>
    </section>}
    <footer className="wrap">
      <a href="#top" className="homeLink" aria-label="Back to top"><Logo /></a>
      <span>© 2026 Ketcare</span>
      <button type="button" onClick={() => privacy.current?.showModal()} aria-haspopup="dialog">Privacy</button>
      <a href="#faq">FAQ</a>
      <p>Ketcare hasn’t launched yet. We aren’t accepting patients, booking appointments or taking payments.</p>
    </footer>
    <dialog ref={privacy} aria-labelledby="privacy-heading">
      <button type="button" className="close" aria-label="Close privacy" onClick={() => privacy.current?.close()}>×</button>
      <PrivacyText collecting={!preview} />
    </dialog>
  </main>;
}
