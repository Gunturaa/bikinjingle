import { useCallback, useEffect, useRef, useState } from 'react';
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
  AwardGlyph,
  ChevronDownGlyph,
  CloseGlyph,
  GlobeGlyph,
  MenuGlyph,
  MicGlyph,
  MoonGlyph,
  PlayGlyph,
  SlidersGlyph,
  SunGlyph,
  WaveMark
} from './components/Icons';
import { HeroBentoShowcase } from './components/HeroBentoShowcase';
import { YouTubeReelRail } from './components/YouTubeReelRail';
import { PortfolioExplorer } from './components/PortfolioExplorer';
import { LatestBlogPreview } from './components/LatestBlogPreview';
import { BriefBuilder } from './components/BriefBuilder';
import { ListeningModal } from './components/ListeningModal';
import { BlogArchivePage } from './components/BlogArchivePage';
import { BlogArticlePage } from './components/BlogArticlePage';

const NAV_LINKS = [
  { href: '/#beranda', hash: '#beranda', label: 'Home' },
  { href: '/#pilihan', hash: '#pilihan', label: 'Karya Pilihan' },
  { href: '/#layanan', hash: '#layanan', label: 'Servis Kami' },
  { href: '/#portofolio', hash: '#portofolio', label: 'Portofolio' },
  { href: '/blog-all/', route: 'blog', label: 'Blog' },
  { href: '/#brief', hash: '#brief', label: 'Kontak' }
];

const DEFAULT_TITLE = 'Bikin Jingle | Produksi Jingle, Himne & Mars oleh Waiwai Studio';
const DEFAULT_DESC =
  'Layanan produksi dan re-produksi Jingle, Himne, Mars, Mixing & Mastering, serta distribusi ke Spotify, YouTube Music, dan platform digital lainnya. Bagian dari Waiwai Studio sejak 2010.';

const FEATURED_REELS = PORTFOLIO_TRACKS.filter((track) => track.featured);

function parseLocation() {
  const rawPath = window.location.pathname || '/';
  const normalized = rawPath.replace(/\/+$/, '') || '/';
  const params = new URLSearchParams(window.location.search);
  const pageNum = Math.max(1, parseInt(params.get('page') || '1', 10) || 1);

  if (normalized === '/' || normalized === '/index.html') {
    return { view: 'home', slug: '', page: 1, hash: window.location.hash || '' };
  }
  if (normalized === '/blog-all' || normalized === '/blog') {
    return { view: 'blog-all', slug: '', page: pageNum, hash: '' };
  }
  const cleanSlug = normalized.replace(/^\/+/, '').split('/')[0];
  return { view: 'article', slug: cleanSlug, page: 1, hash: '' };
}

function ServiceIcon({ type }) {
  if (type === 'audio-brand') return <AudioBrandGlyph size={24} />;
  if (type === 'sliders') return <SlidersGlyph size={24} />;
  if (type === 'globe') return <GlobeGlyph size={24} />;
  return <WaveMark size={24} />;
}

export default function App() {
  const [route, setRoute] = useState(() => parseLocation());
  const [blogIndex, setBlogIndex] = useState(null);
  const [blogLoading, setBlogLoading] = useState(true);
  const [blogError, setBlogError] = useState('');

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

  const pendingHashRef = useRef('');
  const menuToggleRef = useRef(null);
  const drawerCloseRef = useRef(null);

  const currentLogoUrl = theme === 'dark' ? BRAND.logoDarkUrl : BRAND.logoLightUrl;

  // Load lightweight blog index once
  useEffect(() => {
    let cancelled = false;
    fetch('/blog/index.json')
      .then((res) => {
        if (!res.ok) throw new Error('Gagal memuat arsip blog.');
        return res.json();
      })
      .then((data) => {
        if (!cancelled) {
          setBlogIndex(data);
          setBlogLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setBlogError('Gagal memuat daftar artikel blog.');
          setBlogLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Browser back/forward support
  useEffect(() => {
    const onPopState = () => {
      setRoute(parseLocation());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Dynamic page <title> & meta description per route
  useEffect(() => {
    const metaDesc = document.querySelector('meta[name="description"]');
    if (route.view === 'home') {
      document.title = DEFAULT_TITLE;
      if (metaDesc) metaDesc.setAttribute('content', DEFAULT_DESC);
      return;
    }
    if (route.view === 'blog-all') {
      document.title = 'Blog & Artikel Audio Branding, Jingle, Himne & Mars | Bikin Jingle';
      if (metaDesc) {
        metaDesc.setAttribute(
          'content',
          'Kumpulan lengkap artikel panduan pembuatan jingle, himne, mars perusahaan, sonic branding, dan strategi musik pemasaran oleh Bikin Jingle.'
        );
      }
      return;
    }
    if (route.view === 'article' && blogIndex?.posts) {
      const found = blogIndex.posts.find((p) => p.slug === route.slug);
      if (found) {
        document.title = `${found.title} | Bikin Jingle`;
        if (metaDesc) metaDesc.setAttribute('content', found.excerpt || DEFAULT_DESC);
      }
    }
  }, [route, blogIndex]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#070B1A' : '#0F1D54');
    }
  }, [theme]);

  // Handle deferred hash scroll when switching back to home
  useEffect(() => {
    if (route.view !== 'home') return;
    const targetHash = pendingHashRef.current || route.hash;
    if (!targetHash) return;
    pendingHashRef.current = '';
    const id = targetHash.replace(/^#/, '');
    window.requestAnimationFrame(() => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }, [route]);

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      setIsScrolled(y > 24);
      setShowBackToTop(y > 600);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });

    if (route.view !== 'home') {
      return () => {
        window.removeEventListener('scroll', handleScroll);
      };
    }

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

    return () => {
      sectionObserver.disconnect();
      revealObserver.disconnect();
      window.removeEventListener('scroll', handleScroll);
    };
  }, [route.view, blogIndex]);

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

  const navigateTo = useCallback((path) => {
    setMobileMenuOpen(false);
    if (path.startsWith('/#') || path.startsWith('#')) {
      const hash = path.startsWith('#') ? path : path.slice(1);
      const id = hash.replace(/^#/, '');
      if (window.location.pathname === '/' || window.location.pathname === '/index.html') {
        window.history.replaceState({}, '', `/${hash}`);
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      pendingHashRef.current = hash;
      window.history.pushState({}, '', `/${hash}`);
      setRoute({ view: 'home', slug: '', page: 1, hash });
      return;
    }

    window.history.pushState({}, '', path);
    setRoute(parseLocation());
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleNavClick = (event, href) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    navigateTo(href);
  };

  const scrollToBrief = () => {
    navigateTo('/#brief');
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
    setClientNote(`${client.name} — klien resmi Bikin Jingle.`);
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
        : `${hoveredClient.name} — klien resmi Bikin Jingle`;
    }
    return 'Klik logo klien di bawah untuk langsung memutar karyanya.';
  })();

  const isNavItemCurrent = (item) => {
    if (item.route === 'blog') {
      return route.view === 'blog-all' || route.view === 'article';
    }
    return route.view === 'home' && activeSection === item.hash;
  };

  return (
    <>
      <a href="#main-content" className="skip-link">
        Langsung ke konten utama
      </a>

      {/* Floating Navigation Bar */}
      <header className={`studio-header ${isScrolled ? 'is-scrolled' : ''}`}>
        <div className="studio-header-shell">
          <a
            href="/"
            className="studio-brand-link"
            aria-label="Bikin Jingle, kembali ke beranda"
            onClick={(e) => handleNavClick(e, '/')}
          >
            <img
              src={currentLogoUrl}
              alt="Logo Bikin Jingle"
              width="86"
              height="41"
              className="studio-brand-logo"
            />
          </a>

          <nav className="studio-desktop-nav" aria-label="Navigasi utama">
            {NAV_LINKS.map((item) => {
              const current = isNavItemCurrent(item);
              return (
                <a
                  key={item.href}
                  href={item.href}
                  className={`studio-nav-link ${current ? 'is-current' : ''}`}
                  aria-current={current ? 'page' : undefined}
                  onClick={(e) => handleNavClick(e, item.href)}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="studio-header-actions">
            <a
              href="/#brief"
              className="btn btn-nav-cta"
              onClick={(e) => handleNavClick(e, '/#brief')}
            >
              <span>Kirim Brief</span>
              <ArrowRightGlyph size={14} />
            </a>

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
                  onClick={(e) => handleNavClick(e, item.href)}
                >
                  {item.label}
                </a>
              ))}
              <a
                href="/#brief"
                className="btn btn-vibrant-cta mobile-drawer-cta"
                onClick={(e) => handleNavClick(e, '/#brief')}
              >
                <span>Konsultasi &amp; Kirim Brief</span>
                <ArrowRightGlyph size={15} />
              </a>
            </nav>
          </div>
        </div>
      )}

      <main id="main-content" className="site-main" tabIndex={-1}>
        {route.view === 'blog-all' ? (
          <BlogArchivePage
            blogIndex={blogIndex}
            isLoading={blogLoading}
            error={blogError}
            onNavigate={navigateTo}
            initialPage={route.page}
          />
        ) : route.view === 'article' ? (
          <BlogArticlePage
            slug={route.slug}
            blogIndex={blogIndex}
            onNavigate={navigateTo}
          />
        ) : (
          <>
            {/* Band 1: Open Editorial Royal Navy Hero + Studio Showreel Stage */}
            <HeroBentoShowcase
              onOpenModal={openTrackFromExplorer}
              onSelectReference={handleSelectReference}
              onClientClick={handleClientClick}
            />

            {/* Band 2: Warm Cream Color-Block — Official 8 Client Logos */}
            <section id="klien-strip" className="block-band block-cream clients-band" aria-label="Klien Kami">
              <div className="container">
                <div className="clients-strip-head">
                  <span className="section-kicker is-navy">Klien Kami</span>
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
                          className="client-logo-card"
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
                            width="104"
                            height="104"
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

            {/* Band 3: Deep Midnight Stage — 9 Featured Homepage YouTube Reels */}
            <YouTubeReelRail
              tracks={FEATURED_REELS}
              onOpenModal={openTrackFromExplorer}
              onSelectReference={handleSelectReference}
            />

            {/* Band 4: Warm Cream Color-Block — 4 Official Services */}
            <section id="layanan" className="block-band block-cream services-band" aria-labelledby="services-heading">
              <div className="container" data-reveal>
                <div className="section-split-head">
                  <div>
                    <span className="section-kicker is-orange">Servis Kami</span>
                    <h2 id="services-heading" className="display-h2">
                      Empat Layanan Audio Profesional untuk Brand Anda.
                    </h2>
                    <p className="section-lead">
                      Mulai dari produksi dan re-produksi Jingle, Himne &amp; Mars, Mixing &amp; Mastering, hingga distribusi resmi ke Spotify, YouTube Music, dan platform digital lainnya.
                    </p>
                  </div>
                  <div className="section-head-action">
                    <a href="#brief" className="btn btn-navy-solid">
                      <span>Diskusikan Proyek</span>
                      <ArrowRightGlyph size={15} />
                    </a>
                  </div>
                </div>

                <div className="services-bento-grid">
                  {SERVICES.map((service, idx) => {
                    const variantClass =
                      idx === 0
                        ? 'is-featured-navy'
                        : idx === 1
                          ? 'is-warm-amber'
                          : idx === 2
                            ? 'is-electric-cobalt'
                            : 'is-digital-emerald';

                    return (
                      <article key={service.id} className={`service-bento-card ${variantClass}`}>
                        <div className="service-bento-top">
                          <span className="service-bento-icon" aria-hidden="true">
                            <ServiceIcon type={service.icon} />
                          </span>
                          <span className="service-bento-num">{service.number}</span>
                        </div>

                        <div className="service-bento-body">
                          <h3 className="service-bento-title">{service.title}</h3>
                          <p className="service-bento-desc">{service.shortDesc}</p>
                          {service.platforms && (
                            <ul className="service-platform-list" aria-label="Platform distribusi digital">
                              {service.platforms.map((platform) => (
                                <li key={platform}>{platform}</li>
                              ))}
                            </ul>
                          )}
                        </div>

                        {idx === 0 && (
                          <div className="service-featured-stage">
                            <div className="studio-console-panel" aria-hidden="true">
                              <div className="studio-console-head">
                                <span className="studio-console-status">
                                  <span className="studio-live-dot" />
                                  <span>Studio Production Spectrum</span>
                                </span>
                                <div className="studio-format-pills">
                                  <span>Jingle</span>
                                  <span>Himne</span>
                                  <span>Mars</span>
                                </div>
                              </div>

                              <div className="service-wave-strip">
                                <div className="service-wave-playhead" />
                                {[
                                  28, 52, 40, 78, 60, 92, 70, 44, 84, 96, 56, 74,
                                  42, 88, 66, 94, 52, 76, 46, 82, 62, 70, 48, 34
                                ].map((heightPct, barIdx) => (
                                  <span
                                    key={barIdx}
                                    className="service-wave-bar"
                                    style={{
                                      '--bar-h': `${heightPct}%`,
                                      '--bar-delay': `${(barIdx % 8) * -140}ms`,
                                      '--bar-dur': `${1150 + (barIdx % 5) * 190}ms`
                                    }}
                                  />
                                ))}
                              </div>

                              <div className="studio-console-timeline">
                                <span>Brief Tertulis</span>
                                <span>Aransemen</span>
                                <span>Vokal &amp; Choir</span>
                                <span>Master Final</span>
                              </div>
                            </div>

                            <div className="service-scope-grid">
                              <div className="service-scope-tile">
                                <strong>Bisnis &amp; Korporasi</strong>
                                <span>Astra, Alfamart, Toys Kingdom, Mixue</span>
                              </div>
                              <div className="service-scope-tile">
                                <strong>Instansi &amp; Pemerintahan</strong>
                                <span>BP2KY Yogyakarta, Bapelkes, UNICEF</span>
                              </div>
                              <div className="service-scope-tile">
                                <strong>Sekolah &amp; Organisasi</strong>
                                <span>Himne &amp; Mars resmi penuh karakter</span>
                              </div>
                              <div className="service-scope-tile">
                                <strong>Komposer &amp; Choir Juara</strong>
                                <span>Kualitas vokal &amp; aransemen panggung</span>
                              </div>
                            </div>
                          </div>
                        )}

                        <div className="card-actions-row">
                          <button
                            type="button"
                            className={`btn ${idx === 0 ? 'btn-vibrant-cta' : 'btn-navy-solid'}`}
                            onClick={() => handleChooseService(service.briefValue)}
                          >
                            <span>Pilih Layanan</span>
                            <ArrowRightGlyph size={13} />
                          </button>
                          <button
                            type="button"
                            className={`btn ${idx === 0 ? 'btn-navy-glass' : 'btn-outline-ink'}`}
                            onClick={() => openTrackById(service.sampleVideoId)}
                          >
                            <PlayGlyph size={12} />
                            <span>{service.sampleLabel}</span>
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Band 5: Deep Brand Navy Color-Block — Tentang & Tim Kami */}
            <section id="tentang" className="block-band block-navy about-band" aria-labelledby="about-heading">
              <div className="about-ambient" aria-hidden="true" />
              <div className="container about-content" data-reveal>
                <div className="about-bento-grid">
                  <div className="about-intro-block">
                    <span className="section-kicker is-amber-soft">Studio &amp; Kredibilitas</span>
                    <h2 id="about-heading" className="display-h2 is-on-dark">
                      Tentang &amp; Tim Kami.
                    </h2>
                    <p className="section-lead is-on-dark">
                      Anak perusahaan dari{' '}
                      <a
                        href={BRAND.parentUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-gold-link"
                      >
                        {BRAND.parentName}
                      </a>{' '}
                      yang telah berdiri sejak tahun {BRAND.establishedYear} dan dipercaya menangani klien nasional maupun internasional.
                    </p>

                    <div className="about-highlights-row">
                      <div className="about-highlight-chip">
                        <span className="about-chip-icon" aria-hidden="true">
                          <AwardGlyph size={18} />
                        </span>
                        <div>
                          <strong>Komposer Juara Kompetisi</strong>
                          <span>Berpengalaman di Jingle, Himne &amp; Mars</span>
                        </div>
                      </div>
                      <div className="about-highlight-chip">
                        <span className="about-chip-icon" aria-hidden="true">
                          <MicGlyph size={18} />
                        </span>
                        <div>
                          <strong>Paduan Suara Internasional</strong>
                          <span>Kualitas vokal &amp; aransemen panggung megah</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="about-cards-stack">
                    <article className="about-story-card is-cream">
                      <div className="about-card-head">
                        <span className="about-card-num">01</span>
                        <h3 className="about-card-title">{ABOUT_CONTENT.aboutTitle}</h3>
                      </div>
                      <p className="about-card-desc">{ABOUT_CONTENT.aboutText}</p>
                    </article>

                    <article className="about-story-card is-cobalt">
                      <div className="about-card-head">
                        <span className="about-card-num">02</span>
                        <h3 className="about-card-title">{ABOUT_CONTENT.teamTitle}</h3>
                      </div>
                      <p className="about-card-desc">{ABOUT_CONTENT.teamText}</p>
                    </article>
                  </div>
                </div>
              </div>
            </section>

            {/* Band 6: Cool Studio Slate Color-Block — Full 40 YouTube Portfolio Archive */}
            <PortfolioExplorer
              onOpenTrack={openTrackFromExplorer}
              onSelectReference={handleSelectReference}
            />

            {/* Band 7: Latest SEO Blog Articles Preview -> links to /blog-all/ */}
            <LatestBlogPreview blogIndex={blogIndex} onNavigate={navigateTo} />

            {/* Band 8: Warm Sunset Cream Color-Block — Contact & Brief Builder */}
            <BriefBuilder
              selectedReference={selectedReference}
              presetService={presetService}
              onClearCustomReference={() => setSelectedReference(null)}
            />
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="studio-footer">
        <div className="container footer-grid">
          <div className="footer-col footer-brand-col">
            <a
              href="/"
              className="studio-brand-link"
              aria-label="Bikin Jingle, kembali ke beranda"
              onClick={(e) => handleNavClick(e, '/')}
            >
              <img
                src={BRAND.logoDarkUrl}
                alt="Logo Bikin Jingle"
                width="92"
                height="44"
                loading="lazy"
                className="brand-logo-footer"
              />
            </a>
            <p className="footer-note">{BRAND.tagline}</p>
            <p className="footer-sub">
              Bagian dari{' '}
              <a
                href={BRAND.parentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-gold-link"
              >
                {BRAND.parentName}
              </a>{' '}
              sejak tahun {BRAND.establishedYear}.
            </p>
          </div>

          <div className="footer-col">
            <h3 className="footer-heading">Navigasi</h3>
            <ul className="footer-nav-list" aria-label="Navigasi footer">
              {NAV_LINKS.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="footer-nav-link"
                    onClick={(e) => handleNavClick(e, item.href)}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h3 className="footer-heading">Kontak Resmi</h3>
            <ul className="footer-contact-list" aria-label="Kontak resmi Bikin Jingle">
              <li>
                <span className="footer-label">Email</span>
                <a href={`mailto:${BRAND.email}`} className="footer-contact-link">
                  {BRAND.email}
                </a>
                <a href={`mailto:${BRAND.secondaryEmail}`} className="footer-contact-sub">
                  {BRAND.secondaryEmail}
                </a>
              </li>
              <li>
                <span className="footer-label">WhatsApp Admin</span>
                <div className="footer-wa-group">
                  {BRAND.admins.map((admin) => (
                    <a
                      key={admin.id}
                      href={admin.waBase}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="footer-contact-link"
                    >
                      {admin.label}: {admin.phoneDisplay}
                    </a>
                  ))}
                </div>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom-strip">
          <div className="container footer-bottom-inner">
            <span className="footer-copy">© Bikin Jingle · All rights reserved.</span>
            <span className="footer-parent">
              Anak perusahaan dari{' '}
              <a
                href={BRAND.parentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="footer-parent-wordmark"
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
          className="back-to-top-btn"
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
