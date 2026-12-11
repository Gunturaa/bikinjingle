import { useEffect, useRef, useState } from 'react';
import {
  ABOUT_CONTENT,
  BRAND,
  CLIENTS,
  PORTFOLIO_TRACKS,
  SERVICES
} from './data/studioData';
import {
  ArrowRightGlyph,
  AudioBrandGlyph,
  ChevronDownGlyph,
  CloseGlyph,
  MenuGlyph,
  MoonGlyph,
  PlayGlyph,
  SlidersGlyph,
  SunGlyph,
  WaveMark
} from './components/Icons';
import {
  HeroWireframeArt,
  SonicRippleBandArt
} from './components/AmpAcousticArt';
import { YouTubeReelRail } from './components/YouTubeReelRail';
import { PortfolioExplorer } from './components/PortfolioExplorer';
import { BriefBuilder } from './components/BriefBuilder';
import { ListeningModal } from './components/ListeningModal';

const NAV_LINKS = [
  { href: '#beranda', label: 'Home' },
  { href: '#layanan', label: 'Servis Kami' },
  { href: '#portofolio', label: 'Portofolio' },
  { href: '#tentang', label: 'Tentang Kami' },
  { href: '#klien-strip', label: 'Klien Kami' },
  { href: '#brief', label: 'Kontak' }
];

const FEATURED_REELS = PORTFOLIO_TRACKS.filter((track) => track.featured);

function ServiceIcon({ type }) {
  if (type === 'audio-brand') return <AudioBrandGlyph size={24} />;
  if (type === 'sliders') return <SlidersGlyph size={24} />;
  return <WaveMark size={24} />;
}

export default function App() {
  const [theme, setTheme] = useState('light');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('#beranda');
  const [isScrolled, setIsScrolled] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [hoveredClient, setHoveredClient] = useState(null);
  const [clientNote, setClientNote] = useState('');
  const [modalState, setModalState] = useState({
    track: null,
    playlist: PORTFOLIO_TRACKS
  });
  const [selectedReference, setSelectedReference] = useState(null);
  const [presetService, setPresetService] = useState(null);

  const menuToggleRef = useRef(null);
  const drawerCloseRef = useRef(null);

  const currentLogoUrl = theme === 'dark' ? BRAND.logoDarkUrl : BRAND.logoLightUrl;

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#000000' : '#FFFFFF');
    }
  }, [theme]);

  useEffect(() => {
    const sections = document.querySelectorAll('main section[id]');
    const revealTargets = document.querySelectorAll('[data-reveal]');

    const sectionObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(`#${entry.target.id}`);
          }
        }
      },
      { rootMargin: '-25% 0px -60% 0px' }
    );
    sections.forEach((section) => sectionObserver.observe(section));

    const revealObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.setAttribute('data-reveal', 'visible');
            revealObserver.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.08 }
    );
    revealTargets.forEach((target) => revealObserver.observe(target));

    const handleScroll = () => {
      const y = window.scrollY;
      setIsScrolled(y > 32);
      setShowBackToTop(y > 600);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      sectionObserver.disconnect();
      revealObserver.disconnect();
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    drawerCloseRef.current?.focus();

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
        menuToggleRef.current?.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const scrollToBrief = () => {
    const el = document.getElementById('brief');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const openTrackById = (videoId) => {
    const found = PORTFOLIO_TRACKS.find((track) => track.id === videoId);
    if (!found) return;
    setModalState({ track: found, playlist: PORTFOLIO_TRACKS });
  };

  const openTrackFromExplorer = (track, playlist) => {
    setModalState({ track, playlist });
  };

  const handleClientClick = (client) => {
    if (client.videoId) {
      setClientNote('');
      openTrackById(client.videoId);
      return;
    }
    setClientNote(`${client.name} — klien Bikin Jingle.`);
  };

  const handleCloseModal = () => {
    setModalState((prev) => ({ ...prev, track: null }));
  };

  const handleStepModal = (delta) => {
    setModalState((prev) => {
      if (!prev.track || prev.playlist.length < 2) return prev;
      const currentIdx = prev.playlist.findIndex((item) => item.id === prev.track.id);
      if (currentIdx === -1) return prev;
      const nextIdx = (currentIdx + delta + prev.playlist.length) % prev.playlist.length;
      return { ...prev, track: prev.playlist[nextIdx] };
    });
  };

  const handleSelectReference = (videoId, title) => {
    setSelectedReference({ id: videoId, title });
    setModalState((prev) => ({ ...prev, track: null }));
    scrollToBrief();
  };

  const handleChooseService = (serviceValue) => {
    setPresetService(serviceValue);
    scrollToBrief();
  };

  const modalPositionLabel = (() => {
    if (!modalState.track) return '';
    const idx = modalState.playlist.findIndex((item) => item.id === modalState.track.id);
    if (idx === -1) return '';
    return `Karya ${idx + 1} / ${modalState.playlist.length}`;
  })();

  const clientCaption = (() => {
    if (clientNote) return clientNote;
    if (hoveredClient) {
      return hoveredClient.videoId
        ? `${hoveredClient.name} — klik untuk memutar ${hoveredClient.workTitle}`
        : `${hoveredClient.name} — klien Bikin Jingle`;
    }
    return 'Klik logo klien untuk langsung memutar karyanya.';
  })();

  return (
    <>
      <a href="#main-content" className="skip-link">
        Langsung ke konten utama
      </a>

      <header className={`amp-header ${isScrolled ? 'is-scrolled' : ''}`}>
        <div className="container amp-header-inner">
          <a href="#beranda" className="amp-brand-badge" aria-label="Bikin Jingle, kembali ke beranda">
            <img
              src={currentLogoUrl}
              alt="Logo Bikin Jingle"
              width="86"
              height="41"
              className="amp-brand-logo"
            />
          </a>

          <div className="amp-header-right">
            <nav className="amp-desktop-nav" aria-label="Navigasi utama">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className={`amp-nav-link ${activeSection === item.href ? 'is-current' : ''}`}
                  aria-current={activeSection === item.href ? 'true' : undefined}
                >
                  {item.label}
                </a>
              ))}
            </nav>

            <button
              type="button"
              className="theme-toggle-btn"
              onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
              aria-label={theme === 'light' ? 'Aktifkan mode gelap' : 'Aktifkan mode terang'}
              title={theme === 'light' ? 'Mode Gelap' : 'Mode Terang'}
            >
              {theme === 'light' ? <MoonGlyph size={16} /> : <SunGlyph size={16} />}
            </button>

            <button
              ref={menuToggleRef}
              type="button"
              className="menu-toggle"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-drawer"
              onClick={() => setMobileMenuOpen(true)}
            >
              <MenuGlyph size={18} />
              <span>Menu</span>
            </button>
          </div>
        </div>
      </header>

      {mobileMenuOpen && (
        <div
          className="mobile-drawer-backdrop"
          role="presentation"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setMobileMenuOpen(false);
              menuToggleRef.current?.focus();
            }
          }}
        >
          <div
            id="mobile-nav-drawer"
            className="mobile-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Menu navigasi"
          >
            <div className="mobile-drawer-header">
              <img
                src={currentLogoUrl}
                alt="Logo Bikin Jingle"
                width="76"
                height="36"
                className="brand-logo-footer"
              />
              <button
                ref={drawerCloseRef}
                type="button"
                className="menu-toggle"
                onClick={() => {
                  setMobileMenuOpen(false);
                  menuToggleRef.current?.focus();
                }}
              >
                <CloseGlyph size={18} />
                <span>Tutup</span>
              </button>
            </div>
            <nav className="mobile-drawer-nav" aria-label="Navigasi mobile">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="mobile-drawer-link"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {item.label}
                </a>
              ))}
            </nav>
          </div>
        </div>
      )}

      <main id="main-content" className="site-main" tabIndex={-1}>
        {/* Band 1: AMP Asymmetric Hero + Parametric Wireframe Acoustic Wave */}
        <section id="beranda" className="amp-hero" aria-labelledby="hero-heading">
          <HeroWireframeArt />

          <div className="container amp-hero-grid">
            <div className="amp-hero-top">
              <h1 id="hero-heading" className="amp-hero-h1">
                Bikin Jingle.
                <br />
                Jingle, Himne
                <br />
                &amp; Mars.
              </h1>
            </div>

            <div className="amp-hero-bottom">
              <a
                href="#klien-strip"
                className="amp-scroll-cue"
                aria-label="Gulir ke bagian berikutnya"
              >
                <ChevronDownGlyph size={28} />
              </a>

              <div className="amp-hero-statement">
                <p className="amp-hero-copy">{BRAND.heroDescription}</p>
                <div className="amp-hero-actions">
                  <a href="#pilihan" className="btn btn-amp-gradient">
                    <span>Lihat Portofolio</span>
                    <ArrowRightGlyph size={15} />
                  </a>
                  <a href="#brief" className="amp-text-cta">
                    <span>Kontak Kami</span>
                    <ArrowRightGlyph size={14} />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Band 2: Official 8 Client Logos from bikinjingle.com (Moving Marquee) */}
        <section id="klien-strip" className="amp-band amp-band-black amp-clients-band" aria-label="Klien Kami">
          <div className="container">
            <div className="clients-strip-head">
              <span className="clients-strip-kicker">Klien Kami</span>
              <p className="clients-status" aria-live="polite">
                {clientCaption}
              </p>
            </div>
          </div>

          <div className="clients-marquee-viewport" aria-label="Daftar logo klien Bikin Jingle">
            <div className="clients-marquee-track">
              {[0, 1].map((dupIndex) => (
                <div
                  key={dupIndex}
                  className="clients-marquee-group"
                  aria-hidden={dupIndex === 1 ? 'true' : undefined}
                >
                  {CLIENTS.map((client) => (
                    <button
                      key={`${dupIndex}-${client.name}`}
                      type="button"
                      className="client-logo-item"
                      tabIndex={dupIndex === 1 ? -1 : 0}
                      onMouseEnter={() => {
                        setClientNote('');
                        setHoveredClient(client);
                      }}
                      onMouseLeave={() => setHoveredClient(null)}
                      onFocus={() => {
                        setClientNote('');
                        setHoveredClient(client);
                      }}
                      onBlur={() => setHoveredClient(null)}
                      onClick={() => handleClientClick(client)}
                      aria-label={
                        client.videoId
                          ? `${client.name}, putar ${client.workTitle}`
                          : `${client.name}, klien Bikin Jingle`
                      }
                    >
                      <img
                        src={client.logoUrl}
                        alt={`Logo ${client.name}`}
                        width="168"
                        height="120"
                        loading="lazy"
                        className="client-logo-img"
                      />
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Band 3: Exact 9 Homepage YouTube Videos in AMP 3-Up Horizontal Carousel */}
        <YouTubeReelRail
          tracks={FEATURED_REELS}
          onOpenModal={openTrackFromExplorer}
          onSelectReference={handleSelectReference}
        />

        {/* Band 4: Exact 3 Services from bikinjingle.com in AMP 40/60 Split */}
        <section id="layanan" className="amp-band amp-band-black amp-services-band" aria-labelledby="services-heading">
          <div className="container" data-reveal>
            <div className="amp-services-layout">
              <div className="amp-services-intro">
                <h2 id="services-heading" className="amp-h2">
                  Servis Kami.
                </h2>
                <p className="amp-lead">
                  Kami di sini, kami memberikan kemudahan bagi proses pembuatan Jingle, Himne &amp; Mars perusahaan Anda.
                </p>
                <a href="#brief" className="btn btn-amp-gradient">
                  <span>Hubungi Kami</span>
                  <ArrowRightGlyph size={15} />
                </a>
              </div>

              <div className="amp-services-stack">
                {SERVICES.map((service) => (
                  <article key={service.id} className="amp-service-node">
                    <div className="amp-service-top">
                      <span className="amp-service-icon" aria-hidden="true">
                        <ServiceIcon type={service.icon} />
                      </span>
                      <span className="amp-service-num">{service.number}</span>
                    </div>

                    <h3 className="amp-service-title">{service.title}</h3>
                    <p className="amp-service-desc">{service.shortDesc}</p>

                    <div className="card-actions-row">
                      <button
                        type="button"
                        className="btn btn-card-primary"
                        onClick={() => handleChooseService(service.briefValue)}
                      >
                        <span>Pilih Layanan</span>
                        <ArrowRightGlyph size={13} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-card-secondary"
                        onClick={() => openTrackById(service.sampleVideoId)}
                      >
                        <PlayGlyph size={12} />
                        <span>{service.sampleLabel}</span>
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Band 5: Exact "TENTANG KAMI" & "TIM KAMI" from bikinjingle.com (AMP Ripple Nebula Band) */}
        <section id="tentang" className="amp-band amp-ripple-band" aria-labelledby="about-heading">
          <SonicRippleBandArt />

          <div className="container amp-band-content" data-reveal>
            <div className="amp-ripple-layout">
              <div className="amp-ripple-intro">
                <h2 id="about-heading" className="amp-h2">
                  Tentang &amp; Tim Kami.
                </h2>
                <p className="amp-lead">
                  Anak perusahaan dari{' '}
                  <a
                    href={BRAND.parentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="amp-inline-link"
                  >
                    {BRAND.parentName}
                  </a>{' '}
                  yang telah berdiri sejak tahun {BRAND.establishedYear}.
                </p>
              </div>

              <div className="amp-steps-list">
                <article className="amp-step-row">
                  <span className="amp-step-num">01</span>
                  <div>
                    <h3 className="amp-step-title">{ABOUT_CONTENT.aboutTitle}</h3>
                    <p className="amp-step-desc">{ABOUT_CONTENT.aboutText}</p>
                  </div>
                </article>

                <article className="amp-step-row">
                  <span className="amp-step-num">02</span>
                  <div>
                    <h3 className="amp-step-title">{ABOUT_CONTENT.teamTitle}</h3>
                    <p className="amp-step-desc">{ABOUT_CONTENT.teamText}</p>
                  </div>
                </article>
              </div>
            </div>
          </div>
        </section>

        {/* Band 6: Full 40 Real YouTube Portfolio Archive from bikinjingle.com */}
        <PortfolioExplorer
          onOpenTrack={openTrackFromExplorer}
          onSelectReference={handleSelectReference}
        />

        {/* Band 7: Official Contact & Brief Composer (Exact WhatsApp Admin 1, Admin 2 & Email) */}
        <BriefBuilder
          selectedReference={selectedReference}
          presetService={presetService}
          onClearCustomReference={() => setSelectedReference(null)}
        />
      </main>

      {/* Band 8: Clean Symmetrical 3-Column Footer + Cobalt Attribution Bar */}
      <footer className="amp-footer">
        <div className="container amp-footer-grid">
          <div className="amp-footer-col amp-footer-brand-col">
            <a href="#beranda" className="amp-brand-badge" aria-label="Bikin Jingle, kembali ke beranda">
              <img
                src={currentLogoUrl}
                alt="Logo Bikin Jingle"
                width="86"
                height="41"
                loading="lazy"
                className="brand-logo-footer"
              />
            </a>
            <p className="amp-footer-note">
              {BRAND.tagline}
            </p>
            <p className="amp-footer-sub">
              Bagian dari{' '}
              <a
                href={BRAND.parentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="amp-inline-link"
              >
                {BRAND.parentName}
              </a>{' '}
              sejak tahun {BRAND.establishedYear}.
            </p>
          </div>

          <div className="amp-footer-col">
            <h3 className="amp-footer-heading">Navigasi</h3>
            <ul className="amp-footer-nav-list" aria-label="Navigasi footer">
              {NAV_LINKS.map((item) => (
                <li key={item.href}>
                  <a href={item.href} className="amp-footer-nav-link">
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="amp-footer-col">
            <h3 className="amp-footer-heading">Kontak Resmi</h3>
            <ul className="amp-footer-contact-list" aria-label="Kontak resmi Bikin Jingle">
              <li>
                <span className="amp-footer-label">Email</span>
                <a href={`mailto:${BRAND.email}`} className="amp-footer-contact-link">
                  {BRAND.email}
                </a>
                <a href={`mailto:${BRAND.secondaryEmail}`} className="amp-footer-contact-sub">
                  {BRAND.secondaryEmail}
                </a>
              </li>
              <li>
                <span className="amp-footer-label">WhatsApp</span>
                <div className="amp-footer-wa-group">
                  {BRAND.admins.map((admin) => (
                    <a
                      key={admin.id}
                      href={admin.waBase}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="amp-footer-contact-link"
                    >
                      {admin.label}: {admin.phoneDisplay}
                    </a>
                  ))}
                </div>
              </li>
            </ul>
          </div>
        </div>

        <div className="amp-parent-strip">
          <div className="container amp-parent-strip-inner">
            <span className="amp-strip-copy">© Bikin Jingle · All rights reserved.</span>
            <span className="amp-strip-parent">
              Anak perusahaan dari{' '}
              <a
                href={BRAND.parentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="amp-parent-wordmark"
              >
                WAIWAISTUDIO.COM · SEJAK {BRAND.establishedYear}
              </a>
            </span>
          </div>
        </div>
      </footer>

      {showBackToTop && (
        <button
          type="button"
          className="amp-back-to-top"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Kembali ke atas halaman"
          title="Kembali ke atas"
        >
          <ChevronDownGlyph size={18} />
        </button>
      )}

      <ListeningModal
        track={modalState.track}
        positionLabel={modalPositionLabel}
        onClose={handleCloseModal}
        onPrev={() => handleStepModal(-1)}
        onNext={() => handleStepModal(1)}
        hasMultiple={modalState.playlist.length > 1}
        onUseAsReference={(track) => handleSelectReference(track.id, track.title)}
      />
    </>
  );
}
