import '@fontsource-variable/mona-sans/wdth.css';
import { domAnimation, LazyMotion, MotionConfig } from 'motion/react';
import { useEffect } from 'react';
import { fetchHealth } from '../api/health.js';
import Benefits from '../components/landing/Benefits.jsx';
import Faq from '../components/landing/Faq.jsx';
import Features from '../components/landing/Features.jsx';
import FinalCta from '../components/landing/FinalCta.jsx';
import Footer from '../components/landing/Footer.jsx';
import Hero from '../components/landing/Hero.jsx';
import HowItWorks from '../components/landing/HowItWorks.jsx';
import Navbar from '../components/landing/Navbar.jsx';
import Showcase from '../components/landing/Showcase.jsx';
import Testimonials from '../components/landing/Testimonials.jsx';
import '../components/landing/landing.css';
import { useAuth } from '../context/AuthContext.jsx';

export default function Home() {
  const { status } = useAuth();
  const isGuest = status === 'guest';

  // Wakes a sleeping server while the visitor reads, so logging in is quick.
  useEffect(() => {
    const controller = new AbortController();
    fetchHealth(controller.signal).catch(() => {});
    return () => controller.abort();
  }, []);

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <div className="landing isolate min-h-screen bg-ink-950 text-frost antialiased">
          <a
            href="#main"
            className="fixed top-3 left-3 z-50 -translate-y-20 rounded-full bg-mint px-5 py-2.5 font-semibold text-ink-950 focus:translate-y-0"
          >
            Skip to content
          </a>
          <Navbar isGuest={isGuest} />
          <main id="main" tabIndex={-1} className="outline-none">
            <Hero isGuest={isGuest} />
            <Features />
            <HowItWorks />
            <Showcase />
            <Benefits />
            <Testimonials />
            <Faq />
            <FinalCta isGuest={isGuest} />
          </main>
          <Footer isGuest={isGuest} />
        </div>
      </MotionConfig>
    </LazyMotion>
  );
}
