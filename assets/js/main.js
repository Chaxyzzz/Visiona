/**
 * VISIONA Official Multi-Page Website Controller
 * Shared Navigation, Cross-Page Transitions, Scroll Reveal, Video & Release Modals
 * Zero External Dependencies · Compatible with file:// and GitHub Pages
 */

(function initVisionaEarlyPageEnter() {
  try {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    // Only add subtle entry animation on browsers that don't handle cross-document View Transitions natively
    document.documentElement.classList.add('js-page-entering');
    window.addEventListener('DOMContentLoaded', () => {
      requestAnimationFrame(() => {
        document.documentElement.classList.remove('js-page-entering');
      });
    });
    // Failsafe to guarantee visibility even if DOMContentLoaded timing races
    setTimeout(() => {
      document.documentElement.classList.remove('js-page-entering');
    }, 350);
  } catch (_) {}
})();

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 0. Ensure Back/Forward cache restores cleanly with zero stuck transition state
  window.addEventListener('pageshow', () => {
    document.documentElement.classList.remove('js-page-entering', 'js-page-leaving');
  });

  // 1. Sticky Navbar Elevation on Scroll
  const siteHeader = document.querySelector('.site-header');
  function syncHeaderScrollState() {
    if (!siteHeader) return;
    if (window.scrollY > 18) {
      siteHeader.classList.add('is-scrolled');
    } else {
      siteHeader.classList.remove('is-scrolled');
    }
  }
  syncHeaderScrollState();
  window.addEventListener('scroll', syncHeaderScrollState, { passive: true });

  // 2. Mobile Menu Toggle + Accessible Dropdown Menu ("Aplikasi")
  const mobileToggle = document.getElementById('mobile-menu-toggle');
  const navMenu = document.getElementById('nav-menu');
  const appsDropdown = document.getElementById('nav-apps-dropdown');
  const appsTrigger = document.getElementById('nav-apps-trigger');

  function setDropdownOpen(isOpen) {
    if (!appsDropdown || !appsTrigger) return;
    appsDropdown.classList.toggle('is-open', isOpen);
    appsTrigger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  }

  function closeMobileDrawer() {
    if (!navMenu || !mobileToggle) return;
    navMenu.classList.remove('is-active');
    mobileToggle.setAttribute('aria-expanded', 'false');
  }

  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', () => {
      const isExpanded = mobileToggle.getAttribute('aria-expanded') === 'true';
      mobileToggle.setAttribute('aria-expanded', isExpanded ? 'false' : 'true');
      navMenu.classList.toggle('is-active');
    });

    navMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        closeMobileDrawer();
        setDropdownOpen(false);
      });
    });
  }

  if (appsDropdown && appsTrigger) {
    appsTrigger.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const willOpen = !appsDropdown.classList.contains('is-open');
      setDropdownOpen(willOpen);
    });

    document.addEventListener('click', (e) => {
      if (appsDropdown.classList.contains('is-open') && !appsDropdown.contains(e.target)) {
        setDropdownOpen(false);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        setDropdownOpen(false);
        closeMobileDrawer();
      }
    });
  }

  // 3. Smooth Cross-Page Navigation & Same-Page Anchor Scrolling
  document.querySelectorAll('a[href]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href') || '';
      if (!href || href === '#') return;

      // Same-page hash link
      if (href.startsWith('#')) {
        const target = document.getElementById(href.slice(1));
        if (target) {
          e.preventDefault();
          const headerH = siteHeader ? siteHeader.offsetHeight : 74;
          const top = target.getBoundingClientRect().top + window.pageYOffset - (headerH + 14);
          window.scrollTo({ top: Math.max(0, top), behavior: prefersReducedMotion ? 'auto' : 'smooth' });
          if (history.pushState) {
            history.pushState(null, '', href);
          }
          closeMobileDrawer();
        }
        return;
      }

      // Skip special protocols, downloads, new tabs, or modified clicks
      if (
        anchor.hasAttribute('download') ||
        anchor.target === '_blank' ||
        e.metaKey || e.ctrlKey || e.shiftKey || e.altKey ||
        href.startsWith('http://') || href.startsWith('https://') ||
        href.startsWith('mailto:') || href.startsWith('tel:')
      ) {
        return;
      }

      // Smooth fade-out transition for relative multi-page navigation
      // Use native Cross-Document View Transitions on supported HTTP/HTTPS browsers, fallback elsewhere (incl. file://)
      const isHttpProto = window.location.protocol === 'http:' || window.location.protocol === 'https:';
      const supportsCrossDocVT = isHttpProto && ('onpagereveal' in window);
      if (!prefersReducedMotion && !supportsCrossDocVT && document.querySelector('.page-transition-stage')) {
        e.preventDefault();
        document.documentElement.classList.add('js-page-leaving');
        setTimeout(() => {
          window.location.href = href;
        }, 170);
      }
    });
  });

  // 4. Staggered Progressive Scroll Reveal (Guarantees Zero Hidden Elements)
  (function initScrollReveal() {
    const revealEls = Array.from(document.querySelectorAll('.reveal-on-scroll'));
    if (!revealEls.length) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('is-revealed'));
      return;
    }

    // Apply subtle automatic stagger for sibling reveal cards inside grids
    document.querySelectorAll('[data-reveal-stagger]').forEach((container) => {
      const items = container.querySelectorAll('.reveal-on-scroll');
      items.forEach((item, idx) => {
        item.style.setProperty('--reveal-delay', `${Math.min(idx, 5) * 70}ms`);
      });
    });

    function revealVisibleAndAbove() {
      const viewportH = window.innerHeight || document.documentElement.clientHeight;
      const triggerY = viewportH + 60;
      revealEls.forEach((el) => {
        if (el.classList.contains('is-revealed')) return;
        const rect = el.getBoundingClientRect();
        if (rect.top <= triggerY) {
          el.classList.add('is-revealed');
        }
      });
    }

    document.documentElement.classList.add('js-reveal-ready');
    revealVisibleAndAbove();

    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          obs.unobserve(entry.target);
        }
      });
    }, { root: null, rootMargin: '60px 0px 60px 0px', threshold: 0.01 });

    revealEls.forEach((el) => {
      if (!el.classList.contains('is-revealed')) {
        observer.observe(el);
      }
    });

    window.addEventListener('scroll', revealVisibleAndAbove, { passive: true });
    window.addEventListener('hashchange', revealVisibleAndAbove, { passive: true });
    window.addEventListener('resize', revealVisibleAndAbove, { passive: true });
  })();

  // 5. Dynamic Copyright Year
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // 6. Muted Ambient Video Experience Controller (Present on index.html)
  (function initVideoExperience() {
    const video = document.getElementById('visiona-feature-video');
    const overlay = document.getElementById('video-white-fade-overlay');
    if (!video || !overlay) return;

    video.muted = true;
    video.volume = 0;
    video.addEventListener('volumechange', () => {
      video.muted = true;
      video.volume = 0;
    });

    let videoDuration = 0;
    const FADE_WINDOW_SEC = 1.5;
    let isTransitioningLoop = false;

    function getDuration() {
      if (video.duration && !isNaN(video.duration) && isFinite(video.duration) && video.duration > 0) {
        videoDuration = video.duration;
      }
      return videoDuration;
    }

    video.addEventListener('loadedmetadata', getDuration);
    video.addEventListener('durationchange', getDuration);
    video.addEventListener('canplay', getDuration);

    video.addEventListener('timeupdate', () => {
      if (prefersReducedMotion || isTransitioningLoop) return;
      const dur = getDuration();
      if (!dur || dur <= 0) return;
      const fadeStart = Math.max(0, dur - FADE_WINDOW_SEC);
      if (video.currentTime >= fadeStart) {
        const progress = Math.min(1, Math.max(0, (video.currentTime - fadeStart) / (dur - fadeStart)));
        overlay.style.opacity = progress.toFixed(3);
      } else {
        overlay.style.opacity = '0';
      }
    });

    video.addEventListener('ended', () => {
      if (!prefersReducedMotion) overlay.style.opacity = '1';
      isTransitioningLoop = true;
      setTimeout(() => {
        video.currentTime = 0;
        const p = video.play();
        if (p && typeof p.then === 'function') {
          p.then(() => {
            setTimeout(() => {
              overlay.style.opacity = '0';
              isTransitioningLoop = false;
            }, 150);
          }).catch(() => {
            isTransitioningLoop = false;
          });
        } else {
          overlay.style.opacity = '0';
          isTransitioningLoop = false;
        }
      }, 1200);
    });

    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {});
    }
  })();

  // 7. Official Release & Download Status Modal Controller
  const VISIONA_RELEASE_CONFIG = {
    githubOwner: 'Chaxyzzz',
    githubRepo: 'Visiona',
    releaseTag: 'Visiona',
    isPublished: true,
    platforms: {
      winSetup: {
        title: 'Unduh VISIONA Personal',
        fileName: 'VISIONA-Setup.exe',
        fileSizeText: 'Tersedia (Installer Windows)',
        isLocalReady: true,
        desc: 'Paket installer mandiri (NSIS) VISIONA Personal untuk Windows 10/11 tersedia melalui GitHub Releases resmi.'
      },
      winPortable: {
        title: 'Unduh VISIONA Personal Portable',
        fileName: 'VISIONA-Portable.exe',
        fileSizeText: 'Tersedia (Portable Windows)',
        isLocalReady: true,
        desc: 'Aplikasi portabel mandiri VISIONA Personal untuk Windows 10/11 (tanpa instalasi) tersedia melalui GitHub Releases resmi.'
      },
      macDmg: {
        title: 'VISIONA Personal untuk macOS',
        fileName: '',
        fileSizeText: 'Dalam Persiapan',
        isLocalReady: false,
        desc: 'Paket distribusi macOS (.dmg) untuk VISIONA Personal sedang dalam tahap persiapan dan belum tersedia untuk diunduh.'
      },
      clinicWin: {
        title: 'Unduh VISIONA Clinic',
        releaseTag: 'Visiona-Clinic',
        fileName: 'VISIONA-Clinic-Setup.exe',
        fileSizeText: 'Tersedia (Installer Windows)',
        isLocalReady: true,
        desc: 'Paket installer mandiri (NSIS) VISIONA Clinic untuk Windows 10/11 tersedia melalui GitHub Releases resmi.'
      },
      clinicWinSetup: {
        title: 'Unduh VISIONA Clinic',
        releaseTag: 'Visiona-Clinic',
        fileName: 'VISIONA-Clinic-Setup.exe',
        fileSizeText: 'Tersedia (Installer Windows)',
        isLocalReady: true,
        desc: 'Paket installer mandiri (NSIS) VISIONA Clinic untuk Windows 10/11 tersedia melalui GitHub Releases resmi.'
      },
      clinicWinPortable: {
        title: 'Unduh VISIONA Clinic Portable',
        releaseTag: 'Visiona-Clinic',
        fileName: 'VISIONA-Clinic-Portable.exe',
        fileSizeText: 'Tersedia (Portable Windows)',
        isLocalReady: true,
        desc: 'Aplikasi portabel mandiri VISIONA Clinic untuk Windows 10/11 (tanpa instalasi) tersedia melalui GitHub Releases resmi.'
      },
      clinicMac: {
        title: 'VISIONA Clinic untuk macOS',
        fileName: '',
        fileSizeText: 'Dalam Persiapan',
        isLocalReady: false,
        desc: 'Paket distribusi VISIONA Clinic untuk sistem operasi macOS (.dmg) sedang dalam tahap persiapan dan belum tersedia untuk diunduh.'
      }
    },
    getReleaseUrl(platformKey) {
      const cfg = this.platforms[platformKey];
      if (!cfg || !cfg.isLocalReady || !this.isPublished) return null;
      const tag = cfg.releaseTag || this.releaseTag;
      return `https://github.com/${this.githubOwner}/${this.githubRepo}/releases/download/${tag}/${cfg.fileName}`;
    }
  };

  const modal = document.getElementById('download-modal');
  const modalTitle = document.getElementById('modal-title');
  const modalFilenameTag = document.getElementById('modal-filename-tag');
  const modalLocalStatus = document.getElementById('modal-local-status');
  const modalOnlineStatus = document.getElementById('modal-online-status');
  const modalDesc = document.getElementById('modal-desc');
  const modalCloseBtn = document.getElementById('modal-close-btn');

  function openDownloadModal(platformKey) {
    if (!modal) return;
    const config = VISIONA_RELEASE_CONFIG.platforms[platformKey] || VISIONA_RELEASE_CONFIG.platforms.macDmg;
    if (modalTitle) modalTitle.textContent = config.title;
    if (modalFilenameTag) {
      if (config.fileName) {
        modalFilenameTag.textContent = config.fileName;
        modalFilenameTag.style.display = 'inline-block';
      } else {
        modalFilenameTag.textContent = '';
        modalFilenameTag.style.display = 'none';
      }
    }
    if (modalLocalStatus) {
      modalLocalStatus.textContent = config.fileSizeText;
      modalLocalStatus.className = 'modal-status-val ' + (config.isLocalReady ? 'text-success' : 'text-muted');
    }
    if (modalOnlineStatus) {
      const isOnline = Boolean(VISIONA_RELEASE_CONFIG.isPublished && config.isLocalReady);
      modalOnlineStatus.textContent = isOnline ? 'Aktif di GitHub Releases' : 'Dalam Persiapan';
      modalOnlineStatus.className = 'modal-status-val ' + (isOnline ? 'text-success' : 'text-pending');
    }
    if (modalDesc) modalDesc.textContent = config.desc;

    modal.classList.add('is-active');
    modal.setAttribute('aria-hidden', 'false');
    if (modalCloseBtn) modalCloseBtn.focus();
  }

  function closeDownloadModal() {
    if (!modal) return;
    modal.classList.remove('is-active');
    modal.setAttribute('aria-hidden', 'true');
  }

  if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeDownloadModal);
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeDownloadModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('is-active')) {
        closeDownloadModal();
      }
    });
  }

  document.querySelectorAll('.download-action-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const platformKey = btn.getAttribute('data-platform') || 'macDmg';
      const releaseUrl = VISIONA_RELEASE_CONFIG.getReleaseUrl(platformKey);
      if (!releaseUrl) {
        e.preventDefault();
        openDownloadModal(platformKey);
      }
    });
  });

  // 8. Screenshot Lightbox Preview (Visual Gallery Zoom on personal.html & clinic.html)
  const lightbox = document.getElementById('lightbox-modal');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxCloseBtn = document.getElementById('lightbox-close-btn');

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('is-active');
    lightbox.setAttribute('aria-hidden', 'true');
  }

  if (lightbox && lightboxImg) {
    document.querySelectorAll('[data-lightbox-src]').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const src = trigger.getAttribute('data-lightbox-src');
        const title = trigger.getAttribute('data-lightbox-title') || 'Pratinjau Antarmuka VISIONA';
        const caption = trigger.getAttribute('data-lightbox-caption') || '';
        const alt = trigger.getAttribute('data-lightbox-alt') || title;
        if (!src) return;
        lightboxImg.src = src;
        lightboxImg.alt = alt;
        if (lightboxTitle) lightboxTitle.textContent = title;
        if (lightboxCaption) lightboxCaption.textContent = caption;
        lightbox.classList.add('is-active');
        lightbox.setAttribute('aria-hidden', 'false');
        if (lightboxCloseBtn) lightboxCloseBtn.focus();
      });
    });

    if (lightboxCloseBtn) lightboxCloseBtn.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lightbox.classList.contains('is-active')) {
        closeLightbox();
      }
    });
  }
});
