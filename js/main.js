/* ==========================================================================
   MAIN APPLICATION SCRIPT: AVANI & DIVYANG WEDDING (V3 - SINGLE URL)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // 1. LANGUAGE SWITCHER (SINGLE-URL IN-PLACE TOGGLE)
  const savedLang = localStorage.getItem('wedding_lang') || 'en';
  window.setLanguage(savedLang);

  // 2. DAY / NIGHT THEME TOGGLE
  const themeToggle = document.getElementById('theme-toggle');
  const savedTheme = localStorage.getItem('wedding_theme');
  if (savedTheme === 'dark') {
    document.body.classList.add('dark-mode');
    updateThemeIcon(true);
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      document.body.classList.toggle('dark-mode');
      const isDark = document.body.classList.contains('dark-mode');
      localStorage.setItem('wedding_theme', isDark ? 'dark' : 'light');
      updateThemeIcon(isDark);
    });
  }

  function updateThemeIcon(isDark) {
    if (!themeToggle) return;
    themeToggle.innerHTML = isDark
      ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>`
      : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
  }

  // 3. GROOM SIDE VS BRIDE SIDE SCHEDULE TOGGLE & DAY FILTER
  const sideBtns = document.querySelectorAll('.side-btn');
  const scheduleGroom = document.getElementById('schedule-groom');
  const scheduleBride = document.getElementById('schedule-bride');
  const sideBanner = document.getElementById('schedule-side-banner');
  const bannerEn = document.getElementById('banner-text-en');
  const bannerGu = document.getElementById('banner-text-gu');
  const venueGroom = document.getElementById('venue-groom');
  const venueBride = document.getElementById('venue-bride');
  const dayFilterBtns = document.querySelectorAll('.day-filter-btn');

  const urlParams = new URLSearchParams(window.location.search);
  let currentSide = urlParams.get('side') === 'bride' ? 'bride' : 'groom';
  let currentDayFilter = 'all';

  sideBtns.forEach(btn => {
    btn.classList.toggle('active', btn.dataset.side === currentSide);
    btn.addEventListener('click', () => {
      sideBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentSide = btn.dataset.side || 'groom';
      updateSideDisplay(currentSide);
    });
  });

  dayFilterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      dayFilterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentDayFilter = btn.dataset.dayFilter || 'all';
      applyDayFilter(currentDayFilter);
    });
  });

  function applyDayFilter(day) {
    document.querySelectorAll('.schedule-pane .event-card').forEach(card => {
      if (day === 'all' || card.dataset.day === day) {
        card.classList.remove('hidden-by-day');
      } else {
        card.classList.add('hidden-by-day');
      }
    });
  }

  function updateSideDisplay(side) {
    const isGroom = side === 'groom';

    // Switch top invocation (Shree Ganeshay Namah for Groom vs Namo Buddhay for Bride)
    document.body.classList.toggle('side-mode-bride', !isGroom);

    // If returning to Groom side while '15' day filter was active, reset to 'all'
    if (isGroom && currentDayFilter === '15') {
      currentDayFilter = 'all';
      dayFilterBtns.forEach(b => b.classList.toggle('active', b.dataset.dayFilter === 'all'));
    }

    if (scheduleGroom && scheduleBride) {
      if (isGroom) {
        scheduleBride.classList.remove('active');
        scheduleGroom.classList.add('active');
      } else {
        scheduleGroom.classList.remove('active');
        scheduleBride.classList.add('active');
      }
    }

    if (sideBanner) {
      sideBanner.classList.toggle('bride-mode', !isGroom);
    }
    if (bannerEn) {
      bannerEn.innerHTML = isGroom
        ? "🤵 Groom's Schedule • Satapar (16 Jan) &amp; Wedding at Junagadh (17 Jan)"
        : "🪷 Bride's Schedule • Namo Buddhay • Junagadh (15, 16 &amp; 17 Jan)";
    }
    if (bannerGu) {
      bannerGu.innerHTML = isGroom
        ? "🤵 વર પક્ષ સમયાવલી • સતાપર (૧૬ જાન્યુ.) અને શુભ લગ્ન જૂનાગઢ (૧૭ જાન્યુ.)"
        : "🪷 કન્યા પક્ષ સમયાવલી • નમો બુદ્ધાય • જૂનાગઢ (૧૫, ૧૬ અને ૧૭ જાન્યુ.)";
    }

    if (venueGroom && venueBride) {
      if (isGroom) {
        venueGroom.style.borderColor = 'var(--gold-primary)';
        venueBride.style.borderColor = 'var(--card-border)';
      } else {
        venueBride.style.borderColor = 'var(--gold-primary)';
        venueGroom.style.borderColor = 'var(--card-border)';
      }
    }

    applyDayFilter(currentDayFilter);
  }

  updateSideDisplay(currentSide);

  // 6. BACKGROUND MUSIC CONTROLLER (KEHNE KO JASHN-E-BAHARA HAI + FALLBACK)
  const audioToggle = document.getElementById('audio-toggle');
  const fallbackAudio = document.getElementById('wedding-audio');
  let ytPlayer = null;
  let ytReady = false;
  let ytFailed = false;
  let isPlayingMusic = false;
  let pendingPlayMusic = false;

  function setMusicPlayingUI(playing) {
    isPlayingMusic = playing;
    if (audioToggle) {
      audioToggle.classList.toggle('paused', !playing);
    }
  }

  function playFallbackAudio() {
    if (!fallbackAudio) return;
    fallbackAudio.volume = 0.65;
    fallbackAudio.play().then(() => setMusicPlayingUI(true)).catch(() => {});
  }

  window.startWeddingMusic = function() {
    pendingPlayMusic = true;
    if (ytReady && ytPlayer && !ytFailed) {
      try {
        ytPlayer.unMute();
        ytPlayer.setVolume(75);
        ytPlayer.playVideo();
        setMusicPlayingUI(true);
        return;
      } catch (e) {}
    }
    if (ytFailed) {
      playFallbackAudio();
    }
  };

  window.pauseWeddingMusic = function() {
    pendingPlayMusic = false;
    if (ytReady && ytPlayer && !ytFailed) {
      try { ytPlayer.pauseVideo(); } catch (e) {}
    }
    if (fallbackAudio && !fallbackAudio.paused) {
      fallbackAudio.pause();
    }
    setMusicPlayingUI(false);
  };

  if (audioToggle) {
    audioToggle.addEventListener('click', () => {
      if (isPlayingMusic) {
        audioToggle.dataset.userPaused = '1';
        window.pauseWeddingMusic();
      } else {
        delete audioToggle.dataset.userPaused;
        window.startWeddingMusic();
        if (!ytReady && !ytFailed) {
          // If YouTube API is still buffering, ensure quick feedback & fallback if needed
          setTimeout(() => {
            if (!isPlayingMusic && (!ytReady || ytFailed)) {
              playFallbackAudio();
            }
          }, 1800);
        }
      }
    });
  }

  // Load official YouTube IFrame API for "Jashn-E-Bahaaraa" (YYq0zm67bH8)
  window.onYouTubeIframeAPIReady = function() {
    const hostEl = document.getElementById('yt-bgm-player');
    if (!hostEl || !window.YT || !window.YT.Player) {
      ytFailed = true;
      return;
    }
    ytPlayer = new window.YT.Player('yt-bgm-player', {
      height: '1',
      width: '1',
      videoId: 'YYq0zm67bH8',
      playerVars: {
        autoplay: 0,
        controls: 0,
        disablekb: 1,
        fs: 0,
        iv_load_policy: 3,
        loop: 1,
        playlist: 'YYq0zm67bH8',
        playsinline: 1,
        rel: 0,
        origin: window.location.origin === 'null' ? undefined : window.location.origin
      },
      events: {
        onReady: function() {
          ytReady = true;
          if (pendingPlayMusic && !(audioToggle && audioToggle.dataset.userPaused)) {
            if (fallbackAudio && !fallbackAudio.paused) fallbackAudio.pause();
            try {
              ytPlayer.unMute();
              ytPlayer.setVolume(75);
              ytPlayer.playVideo();
              setMusicPlayingUI(true);
            } catch (e) {}
          }
        },
        onStateChange: function(ev) {
          if (ev.data === window.YT.PlayerState.PLAYING) {
            if (fallbackAudio && !fallbackAudio.paused) fallbackAudio.pause();
            setMusicPlayingUI(true);
          } else if (ev.data === window.YT.PlayerState.PAUSED) {
            setMusicPlayingUI(false);
          } else if (ev.data === window.YT.PlayerState.ENDED) {
            try { ytPlayer.playVideo(); } catch (e) {}
          }
        },
        onError: function() {
          ytFailed = true;
          if (pendingPlayMusic) playFallbackAudio();
        }
      }
    });
  };

  if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
    const ytScript = document.createElement('script');
    ytScript.src = 'https://www.youtube.com/iframe_api';
    ytScript.async = true;
    ytScript.onerror = function() {
      ytFailed = true;
      if (pendingPlayMusic) playFallbackAudio();
    };
    document.head.appendChild(ytScript);
  }

  // 7. GALLERY LIGHTBOX MODAL
  const galleryItems = document.querySelectorAll('.gallery-item');
  const lightbox = document.getElementById('lightbox-modal');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');

  if (lightbox && lightboxImg) {
    galleryItems.forEach(item => {
      item.addEventListener('click', () => {
        const img = item.querySelector('.gallery-img');
        const isGu = document.body.classList.contains('lang-mode-gu');
        const activeOverlay = item.querySelector(isGu ? '.gallery-overlay.lang-gu' : '.gallery-overlay.lang-en');
        const title = activeOverlay?.querySelector('.gallery-caption-title')?.innerText || '';
        const sub = activeOverlay?.querySelector('.gallery-caption-sub')?.innerText || '';
        if (img) {
          lightboxImg.src = img.src;
          lightboxCaption.innerText = sub ? `${title} • ${sub}` : title;
          lightbox.classList.add('active');
          document.body.style.overflow = 'hidden';
        }
      });
    });

    const closeLightbox = () => {
      lightbox.classList.remove('active');
      document.body.style.overflow = 'auto';
    };

    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lightbox.classList.contains('active')) {
        closeLightbox();
      }
    });
  }
});

// Single URL Language Switcher Function
window.setLanguage = function(lang) {
  const btnEn = document.getElementById('btn-lang-en');
  const btnGu = document.getElementById('btn-lang-gu');

  if (lang === 'gu') {
    document.body.classList.add('lang-mode-gu');
    document.documentElement.lang = 'gu';
    if (btnEn) btnEn.classList.remove('active');
    if (btnGu) btnGu.classList.add('active');
    localStorage.setItem('wedding_lang', 'gu');
  } else {
    document.body.classList.remove('lang-mode-gu');
    document.documentElement.lang = 'en';
    if (btnEn) btnEn.classList.add('active');
    if (btnGu) btnGu.classList.remove('active');
    localStorage.setItem('wedding_lang', 'en');
  }

  // Re-render countdown digits if available
  if (typeof window.renderCountdown === 'function') {
    window.renderCountdown();
  }
};
