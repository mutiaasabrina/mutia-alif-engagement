import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowDown, ArrowUpRight, Check, Heart, MapPin, Music2, Send, Sparkles, Volume2 } from 'lucide-react';
import './styles.css';
import { engagementDetails } from './engagement-config.js';
import garden from './assets/engagement-garden.png';
import ringBox from './assets/ring-box-floral.png';
import dresscodeCouple from './assets/engagement-dresscode-couple.png';
import danceStepTwo from './assets/engagement-dance-step-2.png';
import danceStepThree from './assets/engagement-dance-step-3.png';
import danceStepFour from './assets/engagement-dance-step-4.png';
import danceStepFive from './assets/engagement-dance-step-5.png';
import danceStepSix from './assets/engagement-dance-step-6.png';
import danceStepSeven from './assets/engagement-dance-step-7.png';
import luckyMe from '../Lucky_Me_Lyrics_-_Jake_Miller__Visualazer.mp3';
import calendarArt from './assets/engagement-calendar-art.png';
import clockArt from './assets/engagement-clock-art.png';
import venueArt from './assets/engagement-venue-art.png';
import mutiaHead from './assets/mutia-head.png';
import alifHead from './assets/alif-head.png';

const danceFrames = [dresscodeCouple, danceStepTwo, danceStepFour, danceStepFive, danceStepThree, danceStepSix, danceStepSeven];

function App() {
  const inviteToken = new URLSearchParams(window.location.search).get('invite') || '';
  const [status, setStatus] = useState('checking');
  const [guestName, setGuestName] = useState('');
  const [opened, setOpened] = useState(false);
  const [entering, setEntering] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const musicRef = useRef(null);
  const [rsvp, setRsvp] = useState('');
  const [rsvpSent, setRsvpSent] = useState(false);
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const [rsvpError, setRsvpError] = useState('');
  const [respondentName, setRespondentName] = useState('');
  const [detailsVisible, setDetailsVisible] = useState(false);
  const [dancePose, setDancePose] = useState(0);
  const detailsRef = useRef(null);

  useEffect(() => {
    if (!inviteToken) { setStatus('missing'); return undefined; }
    let cancelled = false;
    fetch('/api/invite-status', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: inviteToken }),
    }).then(async (response) => {
      const result = await response.json();
      if (cancelled) return;
      setStatus(result.status || 'service_unavailable');
      if (result.guestName) setGuestName(result.guestName);
    }).catch(() => { if (!cancelled) setStatus('service_unavailable'); });
    return () => { cancelled = true; };
  }, [inviteToken]);

  useEffect(() => {
    if (musicRef.current) musicRef.current.volume = 0.35;
  }, []);

  useEffect(() => {
    if (guestName) setRespondentName(guestName);
  }, [guestName]);

  useEffect(() => {
    const section = detailsRef.current;
    if (!section) return undefined;
    if (!('IntersectionObserver' in window)) { setDetailsVisible(true); return undefined; }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setDetailsVisible(true);
        observer.disconnect();
      }
    }, { threshold: 0.18 });
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = window.setInterval(() => setDancePose((pose) => (pose + 1) % danceFrames.length), 340);
    return () => window.clearInterval(timer);
  }, []);

  const begin = () => {
    if (status !== 'active' || entering) return;
    setEntering(true);
    setOpened(true);
    musicRef.current?.play().catch(() => setMusicPlaying(false));
    const motionReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.setTimeout(() => {
      setEntering(false);
    }, motionReduced ? 100 : 950);
    window.setTimeout(() => {
      document.getElementById('celebration')?.scrollIntoView({ behavior: motionReduced ? 'auto' : 'smooth' });
    }, motionReduced ? 0 : 70);
  };

  const toggleMusic = async () => {
    const audio = musicRef.current;
    if (!audio) return;
    if (audio.paused) {
      try { await audio.play(); } catch { setMusicPlaying(false); }
    } else {
      audio.pause();
    }
  };

  const statusCopy = {
    checking: ['A NOTE IS ON ITS WAY', 'One moment…', 'Checking your invitation'],
    active: ['YOU ARE INVITED', `Dear ${guestName}`, 'Open your invitation'],
    missing: ['A PRIVATE CELEBRATION', 'Your invitation awaits', 'Please use your personal link'],
    invalid: ['INVITATION NOT FOUND', 'Please ask us for a new link', 'This link may have expired'],
    service_unavailable: ['A SMALL PAUSE', 'Please reload this page', 'Try again in a moment'],
  }[status] || ['A PRIVATE CELEBRATION', 'Your invitation awaits', ''];
  const canOpen = status === 'active';

  const submitRsvp = async (event) => {
    event.preventDefault();
    setRsvpError('');
    const cleanRespondentName = respondentName.trim();
    if (!cleanRespondentName || !rsvp || !inviteToken) return;
    setRsvpSubmitting(true);
    try {
      const response = await fetch('/api/rsvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: inviteToken, respondentName: cleanRespondentName, attendance: rsvp }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.status === 'invalid_invitation' ? 'This invitation could not be verified. Please contact Mutia & Alif.' : 'We could not record your reply. Please try again in a moment.');
      setRsvpSent(true);
    } catch (error) {
      setRsvpError(error.message || 'We could not record your reply. Please try again in a moment.');
    } finally {
      setRsvpSubmitting(false);
    }
  };

  return <>
    <main className="engagement-app">
    <section className={`cover ${opened ? 'cover-is-open' : ''} ${entering ? 'cover-is-entering' : ''}`} aria-label="Private engagement invitation">
      <img className="cover-art" src={garden} alt="An ivory and powder-blue garden decorated with roses and lanterns" />
      <div className="cover-tint" />
      <div className="cover-topline"><span>✧ &nbsp; MUTIA & ALIF &nbsp; ✧</span><span>AN ENGAGEMENT CELEBRATION</span></div>
      <div className="cover-center">
        <div className="cover-title"><span>A NEW CHAPTER BEGINS</span><h1>Mutia <i>&</i> Alif</h1><p>A promise, a lifetime of love ahead.</p></div>
        <article className="invite-card">
          <img className="card-flowers" src={ringBox} alt="An engagement ring in a maroon box, surrounded by soft blue and rose flowers" />
          <span className="card-eyebrow">{statusCopy[0]}</span>
          <h2>{statusCopy[1]}</h2>
          <span className="card-divider"><i/>✧<i/></span>
          <button className="primary-button open-invitation-button" type="button" onClick={begin} disabled={!canOpen || entering}>
            <span className="open-button-heart"><Heart size={15} fill="currentColor"/></span>
            <span className="open-button-label">{entering ? 'The gates are opening…' : statusCopy[2]}</span>
            <span className="open-button-arrow"><ArrowUpRight size={14}/></span>
          </button>
          <p className="card-footnote">A day made brighter by your presence</p>
        </article>
      </div>
      <button className="scroll-cue" type="button" onClick={begin} disabled={!canOpen || entering} aria-label="Open the engagement invitation"><ArrowDown size={17}/></button>
    </section>

    <div className={`invitation ${opened ? 'invitation-visible' : ''}`} id="celebration" aria-hidden={!opened}>
      <section className="welcome-section section-wrap">
        <span className="eyebrow"><Sparkles size={13}/> WITH FULL HEARTS</span>
        <h2>A promise begins</h2>
        <p className="intro-copy">Together with our families, we invite you to join us as we celebrate the beginning of our engagement journey.</p>
        <div className="ornament-line"><span>✧</span><i/><span>♡</span><i/><span>✧</span></div>
        <div className="couple-names">
          <div className="partner-profile partner-profile-mutia"><img className="partner-head" src={mutiaHead} alt="Illustrated portrait of Mutia"/><span>THE BRIDE-TO-BE</span><h3>Mutia Ayu Sabrina</h3><p>Daughter of<br/>Mr. [Father's Name] & Mrs. [Mother's Name]</p></div>
          <span className="ampersand">&</span>
          <div className="partner-profile partner-profile-alif"><img className="partner-head" src={alifHead} alt="Illustrated portrait of Alif"/><span>THE GROOM-TO-BE</span><h3>Muhammad Alif Fahrizal</h3><p>Son of<br/>Mr. [Father's Name] & Mrs. [Mother's Name]</p></div>
        </div>
        <img className="welcome-ring-art" src={ringBox} alt="" aria-hidden="true" />
      </section>

      <section ref={detailsRef} className={`details-section section-wrap ${detailsVisible ? 'details-is-visible' : ''}`}>
        <span className="eyebrow">SAVE THE MOMENT</span><h2>Our engagement day</h2>
        <p className="section-subtitle">A little gathering, a lovely beginning.</p>
        <div className="details-grid">
          <article className="detail-card">
            <div className="detail-copy"><span className="eyebrow">DATE</span><h3>{engagementDetails.date}</h3></div>
            <span className="detail-marker" aria-hidden="true">✧</span>
            <div className="detail-art"><img src={calendarArt} alt="Watercolor ivory calendar with maroon and champagne-gold details and flowers" /></div>
          </article>
          <article className="detail-card">
            <div className="detail-copy"><span className="eyebrow">TIME</span><h3>{engagementDetails.time}</h3></div>
            <span className="detail-marker" aria-hidden="true">✧</span>
            <div className="detail-art"><img src={clockArt} alt="Watercolor antique maroon and champagne-gold clock decorated with flowers" /></div>
          </article>
          <article className="detail-card">
            <div className="detail-copy"><span className="eyebrow">VENUE</span><h3>{engagementDetails.venue}</h3><p>{engagementDetails.location}</p></div>
            <span className="detail-marker" aria-hidden="true">✧</span>
            <div className="detail-art"><img src={venueArt} alt="Watercolor garden pavilion venue with arched windows and flowers" /></div>
          </article>
        </div>
        {engagementDetails.mapsUrl && <a className="secondary-button" href={engagementDetails.mapsUrl} target="_blank" rel="noreferrer">View the map <ArrowUpRight size={14}/></a>}
      </section>

      <section className="dresscode-section">
        <div className="dresscode-copy">
          <span className="eyebrow">A PALETTE FOR OUR DAY</span>
          <h2>Dress code</h2>
          <p>Feel free to wear a shade from our celebration palette.</p>
          <div className="dresscode-palette" aria-label="Maroon, powder blue, ivory, champagne gold, and dusty rose">
            <span className="dresscode-swatch dresscode-maroon" title="Maroon" />
            <span className="dresscode-swatch dresscode-powder" title="Powder blue" />
            <span className="dresscode-swatch dresscode-ivory" title="Ivory" />
            <span className="dresscode-swatch dresscode-gold" title="Champagne gold" />
            <span className="dresscode-swatch dresscode-rose" title="Dusty rose" />
          </div>
          <p className="dresscode-note">Dress code is completely optional—please wear whatever makes you feel comfortable!</p>
        </div>
        <div className="dresscode-illustration">
          <div className="dresscode-dance-frames" role="img" aria-label="Mutia and Alif dancing together in maroon, ivory, and powder-blue outfits">
            {danceFrames.map((frame, index) => <img key={frame} className={`dresscode-couple ${dancePose === index ? 'dance-pose-active' : ''}`} src={frame} alt="" aria-hidden="true" />)}
          </div>
        </div>
      </section>

      <section className="rsvp-section section-wrap">
        <span className="eyebrow">WE WOULD LOVE TO KNOW</span><h2>Will you join us?</h2><p className="section-subtitle">{engagementDetails.rsvpDeadline}</p>
        <form className="rsvp-card" onSubmit={submitRsvp}>
          <p className="rsvp-note">As this is an intimate celebration with limited seats, your reply is especially important to us. Please let us know whether you can attend so we can reserve your place.</p>
          <label htmlFor="rsvp-name">Your name</label><input id="rsvp-name" name="respondentName" value={respondentName} onChange={(event) => setRespondentName(event.target.value)} required maxLength={120} placeholder="Your full name" />
          <label htmlFor="rsvp-answer">Your reply</label><select id="rsvp-answer" value={rsvp} onChange={(event) => setRsvp(event.target.value)} required><option value="" disabled>Choose an answer</option><option value="attending">Joyfully accepts</option><option value="unable">Regretfully declines</option></select>
          <button className="primary-button" type="submit" disabled={rsvpSent || rsvpSubmitting || status !== 'active'}>{rsvpSubmitting ? <>Sending…</> : rsvpSent ? <>Thank you <Check size={15}/></> : <>Send your reply <Send size={14}/></>}</button>
          {rsvpError && <p className="rsvp-error" role="alert">{rsvpError}</p>}
          {rsvpSent && <p className="rsvp-success">Thank you. Your RSVP has been recorded.</p>}
        </form>
      </section>

      <footer className="engagement-footer"><div className="footer-flourish">✧ &nbsp; ♡ &nbsp; ✧</div><p>We can't wait to celebrate with you.</p><h2>Mutia <i>&</i> Alif</h2><span>THE BEGINNING OF FOREVER</span><img src={ringBox} alt="" aria-hidden="true"/></footer>
    </div>
    </main>
    <audio ref={musicRef} src={luckyMe} loop preload="none" onPlay={() => setMusicPlaying(true)} onPause={() => setMusicPlaying(false)} />
    <button className={`music-toggle ${musicPlaying ? 'music-is-playing' : ''}`} type="button" onClick={toggleMusic} aria-label={musicPlaying ? 'Pause background music' : 'Play background music'} aria-pressed={musicPlaying} title={musicPlaying ? 'Pause music' : 'Play music'}>
      {musicPlaying ? <Volume2 size={19}/> : <Music2 size={19}/>}
    </button>
    {entering && <div className="gate-transition" aria-hidden="true">
      <div className="gate-panel gate-panel-left"><span className="gate-emblem">✧</span></div>
      <div className="gate-panel gate-panel-right"><span className="gate-emblem">✧</span></div>
    </div>}
    {opened && <div className="falling-leaves" aria-hidden="true">
      <span/><span/><span/><span/><span/><span/><span/><span/><span/><span/><span/><span/>
    </div>}
  </>;
}

createRoot(document.getElementById('root')).render(<App/>);
