import { useEffect, useState } from 'react';
import EnvelopeScene, { EnvelopeStage } from './three/EnvelopeScene';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import ScheduleSection from './components/ScheduleSection';
import VenueMapSection from './components/VenueMapSection';
import AccommodationGiftSection from './components/AccommodationGiftSection';
import SongSuggestionsSection from './components/SongSuggestionsSection';
import RsvpSection from './components/RsvpSection';
import AdminDashboardModal from './components/AdminDashboardModal';
import ErrorBoundary from './components/ErrorBoundary';
import { WEDDING_CONFIG } from './config/weddingConfig';

export default function App() {
  const [envelopeStage, setEnvelopeStage] = useState<EnvelopeStage>('sealed');
  const [showEnvelopeOverlay, setShowEnvelopeOverlay] = useState(true);
  const [adminOpen, setAdminOpen] = useState(false);
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);

  useEffect(() => {
    const onQuotaExceeded = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  const handleStartOpening = () => {
    setEnvelopeStage('opening');
  };

  const handleOpeningComplete = () => {
    setEnvelopeStage('opened');
    window.setTimeout(() => {
      setShowEnvelopeOverlay(false);
    }, 650);
  };

  const handleSkipEnvelope = () => {
    setEnvelopeStage('opened');
    setShowEnvelopeOverlay(false);
  };

  const handleReplayEnvelope = () => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setEnvelopeStage('sealed');
    setShowEnvelopeOverlay(true);
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-[#FAFDFB] text-[#142119]">
        {gmpQuotaExceeded && (
          <div className="bg-[#EAF3EE] border-b border-[#C9DBD0] text-[#142119] px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
            <span>
              Google Maps Platform quota reached. If you are the app owner, visit{' '}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-[#1F4E3D] hover:text-[#163A2D]"
              >
                maps developer site
              </a>{' '}
              for instructions to update your account.
            </span>
          </div>
        )}

        {showEnvelopeOverlay && (
          <EnvelopeScene
            stage={envelopeStage}
            onStartOpening={handleStartOpening}
            onOpeningComplete={handleOpeningComplete}
            onSkip={handleSkipEnvelope}
          />
        )}

        <Navbar onReplayEnvelope={handleReplayEnvelope} />

        <main>
          <HeroSection onReplayEnvelope={handleReplayEnvelope} />
          <ScheduleSection />
          <VenueMapSection />
          <AccommodationGiftSection />
          <SongSuggestionsSection />
          <RsvpSection />
        </main>

        <footer className="border-t border-[#C9DBD0] wc-wash-band py-10">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[#465B4E]">
            <p className="font-serif text-lg text-[#142119]">
              {WEDDING_CONFIG.coupleNames} · {WEDDING_CONFIG.dateDisplay}
            </p>
            <div className="flex items-center gap-6">
              <button
                type="button"
                onClick={handleReplayEnvelope}
                className="hover:text-[#142119] underline underline-offset-4 decoration-[#8CB39F] cursor-pointer"
              >
                Ver sobre 3D
              </button>
              <button
                type="button"
                onClick={() => setAdminOpen(true)}
                className="hover:text-[#142119] underline underline-offset-4 decoration-[#8CB39F] cursor-pointer"
              >
                Acceso novios
              </button>
            </div>
          </div>
        </footer>

        <AdminDashboardModal open={adminOpen} onClose={() => setAdminOpen(false)} />
      </div>
    </ErrorBoundary>
  );
}
