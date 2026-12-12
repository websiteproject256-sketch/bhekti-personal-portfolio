/* =========================================================================
   LOGIKA INTERAKTIF PORTOFOLIO — BHEKTI NUGROHO SUDYATMOKO
   Petir Intro • Langit Bintang • Bintang Kilau Navbar • Sapuan 2 Foto
   Spotlight Glare • Tab Portofolio • Tumpukan Foto Mekar + Lightbox
   Modal Jelajah Alam • Kirim Langsung WA/Email • Komentar Pengunjung
   ========================================================================= */

(function () {
  let currentLang = localStorage.getItem('bhekti_lang') || 'id';
  if (!PORTFOLIO_DATA[currentLang]) currentLang = 'id';

  let currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
  let activeTab = 'projects';
  let activeProjectId = null;
  let activeAlbumId = null;
  let activeAlbumIndex = 0;
  let activeTravelModal = false;
  let activeTravelFilter = 'ALL';

  let revealObserver = null;
  let statsAnimated = false;
  let toastTimer = null;

  // Variabel animasi typewriter
  let typewriterTimer = null;
  let twPhraseIdx = 0;
  let twCharIdx = 0;
  let twDeleting = false;

  // Variabel upload foto profil komentar
  let pendingCommentAvatar = '';
  let lastSubmitChannel = 'whatsapp';
  let userComments = [];
  const COMMENTS_STORAGE_KEY = 'bhekti_portfolio_comments_v1';

  /* -----------------------------------------------------------------------
     HELPER: KEAMANAN TEKS, PENANDA [ISI-...], NAMA FILE & TOAST
     ----------------------------------------------------------------------- */
  function escapeHtml(text) {
    return String(text || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatText(text) {
    const safe = escapeHtml(text);
    return safe.replace(/\[ISI-[^\]]+\]/g, function (match) {
      return '<span class="isi-tag">' + match + '</span>';
    });
  }

  function getFileName(path) {
    return String(path || '').split('/').pop() || '';
  }

  function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove('show');
    }, 3400);
  }

  function getInitials(name) {
    const parts = String(name || 'U').trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }

  /* -----------------------------------------------------------------------
     HELPER: FOTO OTOMATIS + PLACEHOLDER RAPI
     ----------------------------------------------------------------------- */
  function mountSmartImage(container, options) {
    container.innerHTML = '';
    const img = new Image();
    img.alt = options.alt || '';
    img.loading = options.eager ? 'eager' : 'lazy';

    img.addEventListener('error', function () {
      const data = PORTFOLIO_DATA[currentLang];
      container.innerHTML =
        '<div class="photo-placeholder">' +
          '<div class="photo-placeholder-badge">' + escapeHtml(options.icon || '📷') + '</div>' +
          '<div class="photo-placeholder-title">' + escapeHtml(options.title || data.labels.photoPlaceholderTitle) + '</div>' +
          '<div class="photo-placeholder-hint">' +
            escapeHtml(data.labels.photoPlaceholderHint) + '<br /><strong>' + formatText(options.hint || '') + '</strong>' +
          '</div>' +
        '</div>';
    });

    img.src = options.src;
    container.appendChild(img);
  }

  function mountStackCardImage(cardEl, photo, indexNum) {
    cardEl.innerHTML = '';
    const img = new Image();
    img.alt = photo.caption || '';
    img.loading = 'lazy';

    img.addEventListener('error', function () {
      cardEl.innerHTML =
        '<div class="stack-placeholder">' +
          '<span class="stack-ph-icon">📷</span>' +
          '<span class="stack-ph-file">' + escapeHtml(getFileName(photo.src) || ('foto-' + indexNum)) + '</span>' +
        '</div>';
    });

    img.src = photo.src;
    cardEl.appendChild(img);
  }

  /* -----------------------------------------------------------------------
     1. LAYAR INTRO PETIR (PRELOADER 0% -> 100%)
     ----------------------------------------------------------------------- */
  // Ekstrak ID video dari berbagai format link YouTube (watch, youtu.be, shorts, embed)
  function extractYoutubeId(url) {
    const str = String(url || '').trim();
    if (!str || str.indexOf('[ISI-') !== -1) return '';
    const match = str.match(
      /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
    );
    return match ? match[1] : '';
  }

  // Pasang tampilan Video Demo YouTube (sampul + tombol Putar -> iframe YouTube saat diklik)
  function mountYoutubeSlide(slideEl, sc, project, autoStart) {
    const videoId = extractYoutubeId(sc.youtube);
    delete slideEl.dataset.playing;

    if (!videoId) {
      const titleText =
        currentLang === 'id' ? 'Slot Video Demo YouTube' : 'YouTube Demo Video Slot';
      const hintText =
        currentLang === 'id'
          ? 'Tempel link YouTube di data.js pada bagian:'
          : 'Paste your YouTube link in data.js at:';

      slideEl.innerHTML =
        '<div class="photo-placeholder">' +
          '<div class="photo-placeholder-badge">▶</div>' +
          '<div class="photo-placeholder-title">' + escapeHtml(titleText) + '</div>' +
          '<div class="photo-placeholder-hint">' +
            escapeHtml(hintText) + '<br /><strong>' + escapeHtml(project.id) + ' → youtube: \'...\'</strong>' +
          '</div>' +
        '</div>';
      return;
    }

    function renderIframe(muted) {
      slideEl.dataset.playing = 'true';
      slideEl.innerHTML =
        '<iframe class="ig-video-iframe" ' +
          'src="https://www.youtube.com/embed/' + escapeHtml(videoId) + '?autoplay=1' + (muted ? '&mute=1' : '') + '&rel=0" ' +
          'title="' + escapeHtml(sc.caption || project.title) + '" ' +
          'referrerpolicy="strict-origin-when-cross-origin" ' +
          'allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" ' +
          'allowfullscreen></iframe>';
    }

    // Jika autoStart aktif, langsung putar di dalam web (tanpa suara dulu agar tidak diblokir browser)
    if (autoStart) {
      renderIframe(true);
      return;
    }

    const playLabel = currentLang === 'id' ? 'Putar video demo' : 'Play demo video';
    const badgeLabel = currentLang === 'id' ? 'Video Demo' : 'Demo Video';

    slideEl.innerHTML =
      '<div class="ig-video-cover">' +
        '<img src="https://img.youtube.com/vi/' + escapeHtml(videoId) + '/hqdefault.jpg" alt="' + escapeHtml(sc.caption || project.title) + '" loading="lazy" />' +
        '<span class="ig-video-badge">▶ ' + escapeHtml(badgeLabel) + '</span>' +
        '<button type="button" class="ig-video-play-btn" aria-label="' + escapeHtml(playLabel) + '">' +
          '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
            '<polygon points="6,4 20,12 6,20"></polygon>' +
          '</svg>' +
        '</button>' +
      '</div>';

    const playBtn = slideEl.querySelector('.ig-video-play-btn');
    if (playBtn) {
      playBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        renderIframe(false);
      });
    }
  }

     function initPreloader() {
    return;
    const preloader = document.getElementById('preloader');
    const canvas = document.getElementById('lightning-canvas');
    const bar = document.getElementById('preloader-bar');
    const percentEl = document.getElementById('preloader-percent');
    const skipBtn = document.getElementById('preloader-skip');

    if (!preloader) {
      document.body.classList.remove('is-preloading');
      return;
    }

    if (canvas) {
      canvas.style.display = 'none';
    }

    Array.prototype.slice.call(preloader.children).forEach(function (child) {
      if (child !== canvas && child.id !== 'preloader-star-video') {
        if (!child.style.position) child.style.position = 'relative';
        child.style.zIndex = '3';
      }
    });

    let finished = false;
    let playStarted = false;

    const videoCandidates = [
      'images/opening-star.mp4',
      'images/opening-star.mp4.mp4',
      'opening-star.mp4',
      'images/video_2026-12-01_19-25-06.mp4',
      'video_2026-12-01_19-25-06.mp4'
    ];
    let candidateIdx = 0;

    let bgVideo = document.getElementById('preloader-star-video');
    if (!bgVideo) {
      bgVideo = document.createElement('video');
      bgVideo.id = 'preloader-star-video';
      bgVideo.muted = true;
      bgVideo.defaultMuted = true;
      bgVideo.playsInline = true;
      bgVideo.autoplay = true;
      bgVideo.preload = 'auto';
      bgVideo.setAttribute('muted', '');
      bgVideo.setAttribute('playsinline', '');
      bgVideo.setAttribute('autoplay', '');
      bgVideo.style.cssText =
        'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;' +
        'transform:scale(1.24);pointer-events:none;z-index:1;opacity:1;';
      preloader.insertBefore(bgVideo, preloader.firstChild);
    }

    function startVideoOnce() {
      if (finished || playStarted || !bgVideo) return;
      playStarted = true;
      try {
        bgVideo.muted = true;
        bgVideo.currentTime = 0;
        bgVideo.playbackRate = 1.25;
      } catch (e) {}
      const p = bgVideo.play();
      if (p && typeof p.catch === 'function') {
        p.catch(function () {
          playStarted = false;
        });
      }
    }

    bgVideo.addEventListener('canplaythrough', startVideoOnce, { once: true });
    bgVideo.addEventListener('loadeddata', startVideoOnce, { once: true });

    bgVideo.addEventListener('error', function () {
      playStarted = false;
      candidateIdx += 1;
      if (candidateIdx < videoCandidates.length) {
        bgVideo.src = videoCandidates[candidateIdx];
        bgVideo.load();
      }
    });

    bgVideo.src = videoCandidates[0];
    bgVideo.load();

    function finishPreloader() {
      if (finished) return;
      finished = true;
      if (bar) bar.style.width = '100%';
      if (percentEl) percentEl.textContent = '100%';
      preloader.classList.add('is-done');
      document.body.classList.remove('is-preloading');
      setTimeout(function () {
        if (bgVideo) bgVideo.pause();
        preloader.style.display = 'none';
        positionNavSparkle();
      }, 350);
    }

    if (skipBtn) {
      skipBtn.addEventListener('click', finishPreloader);
    }

    const duration = 5000;
    const startTime = performance.now();

    function stepProgress(now) {
      if (finished) return;
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const pct = Math.round(progress * 100);
      if (bar) bar.style.width = pct + '%';
      if (percentEl) percentEl.textContent = pct + '%';

      if (progress < 1) {
        requestAnimationFrame(stepProgress);
      } else {
        finishPreloader();
      }
    }

    requestAnimationFrame(stepProgress);
  }

  /* -----------------------------------------------------------------------
     2. LATAR LANGIT BERBINTANG + BINTANG JATUH
     ----------------------------------------------------------------------- */
  function initStarfield() {
    return;
    const canvas = document.getElementById('starfield-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let width = 0;
    let height = 0;
    let stars = [];
    let shootingStars = [];
    let trailSparks = [];

    // Geser kedalaman lembut mengikuti kursor di laptop
    let mouseX = 0;
    let mouseY = 0;
    let smoothMouseX = 0;
    let smoothMouseY = 0;
    let smoothScrollY = window.scrollY || 0;

    // Jadwal bintang jatuh agar sering & konsisten (1 - 2.4 detik sekali)
    let nextMeteorAt = performance.now() + 700;

    function createStars() {
      const count = Math.min(185, Math.max(95, Math.floor((width * height) / 7800)));
      stars = [];
      for (let i = 0; i < count; i++) {
        const layerRand = Math.random();
        // 0 = bintang jauh, 1 = sedang, 2 = dekat & lebih terang
        const layer = layerRand > 0.82 ? 2 : layerRand > 0.42 ? 1 : 0;
        const speedMult = layer === 2 ? 1.55 : layer === 1 ? 0.95 : 0.48;
        const toneRand = Math.random();

        stars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: layer === 2 ? 1.5 + Math.random() * 1.15 : layer === 1 ? 0.95 + Math.random() * 0.8 : 0.45 + Math.random() * 0.55,
          vx: (0.12 + Math.random() * 0.16) * speedMult,
          vy: (-0.18 - Math.random() * 0.24) * speedMult,
          layer: layer,
          twinkleSpeed: 0.018 + Math.random() * 0.036,
          phase: Math.random() * Math.PI * 2,
          tone: toneRand > 0.78 ? 'gold' : toneRand > 0.6 ? 'emerald' : 'base',
          hasCrossGlow: layer === 2 && Math.random() > 0.58
        });
      }
    }

    function resize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      createStars();
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });

    window.addEventListener(
      'mousemove',
      function (e) {
        if (width <= 0 || height <= 0) return;
        mouseX = (e.clientX / width - 0.5) * 26;
        mouseY = (e.clientY / height - 0.5) * 18;
      },
      { passive: true }
    );

    function spawnShootingStar() {
      const fromRight = Math.random() < 0.3;
      const baseAngle = 0.42 + Math.random() * 0.26; // sudut diagonal natural
      const angle = fromRight ? Math.PI - baseAngle : baseAngle;
      const speed = 10 + Math.random() * 6.5;
      const toneRand = Math.random();

      shootingStars.push({
        x: fromRight ? width * (0.45 + Math.random() * 0.55) : width * (Math.random() * 0.65),
        y: height * (Math.random() * 0.38),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        angle: angle,
        len: 120 + Math.random() * 110,
        life: 0,
        maxLife: 44 + Math.random() * 24,
        thickness: 1.7 + Math.random() * 1.1,
        tone: toneRand > 0.55 ? 'gold' : toneRand > 0.25 ? 'white' : 'emerald'
      });
    }

    function getToneRGB(tone, isLight) {
      if (tone === 'gold') return isLight ? '166, 124, 0' : '245, 220, 123';
      if (tone === 'emerald') return isLight ? '5, 150, 105' : '52, 211, 153';
      return isLight ? '30, 41, 59' : '243, 246, 250';
    }

    function render(now) {
      ctx.clearRect(0, 0, width, height);
      const isLight = currentTheme === 'light';

      // Haluskan gerak parallax kursor & scroll
      smoothMouseX += (mouseX - smoothMouseX) * 0.04;
      smoothMouseY += (mouseY - smoothMouseY) * 0.04;
      const targetScrollY = window.scrollY || document.documentElement.scrollTop || 0;
      smoothScrollY += (targetScrollY - smoothScrollY) * 0.08;

      // 1. Gambar bintang 3 lapis yang aktif melayang, berkedip & parallax saat scroll
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        s.x += s.vx;
        s.y += s.vy;
        s.phase += s.twinkleSpeed;

        if (s.y < -12) {
          s.y = height + 12;
          s.x = Math.random() * width;
        }
        if (s.x > width + 12) s.x = -12;
        if (s.x < -12) s.x = width + 12;

        const depthFactor = s.layer === 2 ? 1 : s.layer === 1 ? 0.55 : 0.22;
        const scrollShift = smoothScrollY * (s.layer === 2 ? 0.28 : s.layer === 1 ? 0.14 : 0.05);
        const drawX = s.x - smoothMouseX * depthFactor;
        const rawY = s.y - smoothMouseY * depthFactor - scrollShift;
        const wrapH = height + 24;
        const drawY = (((rawY + 12) % wrapH) + wrapH) % wrapH - 12;

        const twinkle = 0.32 + 0.68 * (0.5 + 0.5 * Math.sin(s.phase));
        const alpha = (isLight ? 0.38 : 0.88) * twinkle;
        const rgb = getToneRGB(s.tone, isLight);

        ctx.fillStyle = 'rgba(' + rgb + ', ' + alpha.toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(drawX, drawY, s.r, 0, Math.PI * 2);
        ctx.fill();

        // Kilau silang halus pada bintang paling dekat & terang
        if (s.hasCrossGlow && twinkle > 0.72) {
          const arm = s.r * 3.1;
          ctx.strokeStyle = 'rgba(' + rgb + ', ' + (alpha * 0.45).toFixed(3) + ')';
          ctx.lineWidth = 0.85;
          ctx.beginPath();
          ctx.moveTo(drawX - arm, drawY);
          ctx.lineTo(drawX + arm, drawY);
          ctx.moveTo(drawX, drawY - arm);
          ctx.lineTo(drawX, drawY + arm);
          ctx.stroke();
        }
      }

      // 2. Munculkan bintang jatuh secara rutin (bisa sampai 4 sekaligus)
      if (now >= nextMeteorAt && shootingStars.length < 4) {
        spawnShootingStar();
        // Sesekali (22%) muncul sepasang bintang jatuh berdekatan
        if (Math.random() < 0.22 && shootingStars.length < 4) {
          setTimeout(spawnShootingStar, 260);
        }
        // Jeda berikutnya: 0.95 detik sampai 2.4 detik
        nextMeteorAt = now + 950 + Math.random() * 1450;
      }

      // 3. Gambar bintang jatuh dengan ekor berpendar + kepala bintang
      for (let j = shootingStars.length - 1; j >= 0; j--) {
        const st = shootingStars[j];
        st.x += st.vx;
        st.y += st.vy;
        st.life += 1;

        if (st.life >= st.maxLife || st.x < -250 || st.x > width + 250 || st.y > height + 250) {
          shootingStars.splice(j, 1);
          continue;
        }

        const progress = st.life / st.maxLife;
        // Muncul halus -> terang di tengah -> pudar mulus
        const alpha = Math.sin(progress * Math.PI) * (isLight ? 0.72 : 0.96);
        const tailLen = st.len * (0.45 + 0.55 * Math.sin(progress * Math.PI));
        const tailX = st.x - Math.cos(st.angle) * tailLen;
        const tailY = st.y - Math.sin(st.angle) * tailLen;
        const rgb = getToneRGB(st.tone, isLight);

        const grad = ctx.createLinearGradient(st.x, st.y, tailX, tailY);
        grad.addColorStop(0, 'rgba(' + rgb + ', ' + alpha.toFixed(3) + ')');
        grad.addColorStop(0.35, 'rgba(' + rgb + ', ' + (alpha * 0.45).toFixed(3) + ')');
        grad.addColorStop(1, 'rgba(' + rgb + ', 0)');

        ctx.save();
        ctx.strokeStyle = grad;
        ctx.lineWidth = st.thickness;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(st.x, st.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();

        // Pendar kepala bintang jatuh
        const headGlow = ctx.createRadialGradient(st.x, st.y, 0, st.x, st.y, st.thickness * 4.5);
        headGlow.addColorStop(0, isLight ? 'rgba(' + rgb + ', ' + alpha.toFixed(3) + ')' : 'rgba(255, 255, 255, ' + alpha.toFixed(3) + ')');
        headGlow.addColorStop(0.4, 'rgba(' + rgb + ', ' + (alpha * 0.55).toFixed(3) + ')');
        headGlow.addColorStop(1, 'rgba(' + rgb + ', 0)');
        ctx.fillStyle = headGlow;
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.thickness * 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Percikan mikro di belakang ekor bintang jatuh
        if (Math.random() < 0.45 && trailSparks.length < 45) {
          trailSparks.push({
            x: st.x + (Math.random() - 0.5) * 3,
            y: st.y + (Math.random() - 0.5) * 3,
            vx: -st.vx * 0.08 + (Math.random() - 0.5) * 0.6,
            vy: -st.vy * 0.08 + (Math.random() - 0.5) * 0.6,
            r: 0.8 + Math.random() * 1.1,
            alpha: alpha * 0.85,
            rgb: rgb
          });
        }
      }

      // 4. Gambar percikan mikro yang tertinggal lalu menghilang
      for (let k = trailSparks.length - 1; k >= 0; k--) {
        const sp = trailSparks[k];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.alpha -= 0.032;

        if (sp.alpha <= 0) {
          trailSparks.splice(k, 1);
          continue;
        }

        ctx.fillStyle = 'rgba(' + sp.rgb + ', ' + sp.alpha.toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
        ctx.fill();
      }

      requestAnimationFrame(render);
    }

    requestAnimationFrame(render);
  }

  /* -----------------------------------------------------------------------
     3. BINTANG KILAU MELUNCUR DI ATAS NAVBAR KAPSUL
     ----------------------------------------------------------------------- */
  function positionNavSparkle() {
    const nav = document.getElementById('floating-nav');
    const sparkle = document.getElementById('nav-sparkle');
    if (!nav || !sparkle) return;

    // Ganti maskot bintang menjadi garis lengkungan cahaya biru sekali saja
    if (sparkle.dataset.waveMounted !== 'true') {
      sparkle.dataset.waveMounted = 'true';
      sparkle.innerHTML =
        '<svg viewBox="0 0 1200 48" preserveAspectRatio="none" aria-hidden="true">' +
          '<defs>' +
            '<linearGradient id="navWaveFill" x1="0%" y1="0%" x2="0%" y2="100%">' +
              '<stop offset="0%" stop-color="#60a5fa" stop-opacity="0.48"/>' +
              '<stop offset="100%" stop-color="#2563eb" stop-opacity="0.06"/>' +
            '</linearGradient>' +
            '<linearGradient id="navWaveStroke" x1="0%" y1="0%" x2="100%" y2="0%">' +
              '<stop offset="0%" stop-color="#3b82f6" stop-opacity="0.35"/>' +
              '<stop offset="44%" stop-color="#60a5fa" stop-opacity="0.75"/>' +
              '<stop offset="50%" stop-color="#93c5fd" stop-opacity="1"/>' +
              '<stop offset="56%" stop-color="#60a5fa" stop-opacity="0.75"/>' +
              '<stop offset="100%" stop-color="#3b82f6" stop-opacity="0.35"/>' +
            '</linearGradient>' +
          '</defs>' +
          '<path d="M 538 47 C 566 47, 572 6, 600 6 C 628 6, 634 47, 662 47 Z" fill="url(#navWaveFill)"/>' +
          '<path d="M 0 47 L 538 47 C 566 47, 572 6, 600 6 C 628 6, 634 47, 662 47 L 1200 47" fill="none" stroke="url(#navWaveStroke)" stroke-width="2.4" stroke-linecap="round"/>' +
        '</svg>';
    }

    const activeLink = nav.querySelector('.nav-item.active') || nav.querySelector('.nav-item');
    if (!activeLink) return;

    const centerOffset = activeLink.offsetLeft + activeLink.offsetWidth / 2 - sparkle.offsetWidth / 2;
    sparkle.style.transform = 'translateX(' + centerOffset.toFixed(1) + 'px)';
  }

  function updateScrollUI() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

    const bar = document.getElementById('scroll-progress');
    if (bar) bar.style.width = Math.min(100, Math.max(0, progress)) + '%';

    const sections = document.querySelectorAll('main section[id]');
    let currentId = 'hero';
    sections.forEach(function (sec) {
      if (scrollTop >= sec.offsetTop - 200) {
        currentId = sec.id;
      }
    });

    if (scrollTop + window.innerHeight >= document.documentElement.scrollHeight - 40) {
      currentId = 'contact';
    }

    let changed = false;
    document.querySelectorAll('#floating-nav .nav-item').forEach(function (link) {
      const shouldActive = link.getAttribute('data-section') === currentId;
      if (link.classList.contains('active') !== shouldActive) {
        link.classList.toggle('active', shouldActive);
        changed = true;
      }
    });

    if (changed) {
      positionNavSparkle();
    }
  }

  /* -----------------------------------------------------------------------
     4. EFEK KETIK OTOMATIS (TYPEWRITER) DI HERO
     ----------------------------------------------------------------------- */
  function startTypewriter(phrases) {
    clearTimeout(typewriterTimer);
    const el = document.getElementById('typewriter-text');
    if (!el || !phrases || !phrases.length) return;

    twPhraseIdx = 0;
    twCharIdx = 0;
    twDeleting = false;

    function tick() {
      const phrase = phrases[twPhraseIdx % phrases.length];
      if (!twDeleting) {
        twCharIdx++;
        el.textContent = phrase.slice(0, twCharIdx);
        if (twCharIdx >= phrase.length) {
          twDeleting = true;
          typewriterTimer = setTimeout(tick, 1800);
          return;
        }
        typewriterTimer = setTimeout(tick, 58);
      } else {
        twCharIdx--;
        el.textContent = phrase.slice(0, twCharIdx);
        if (twCharIdx <= 0) {
          twDeleting = false;
          twPhraseIdx = (twPhraseIdx + 1) % phrases.length;
          typewriterTimer = setTimeout(tick, 320);
          return;
        }
        typewriterTimer = setTimeout(tick, 32);
      }
    }

    tick();
  }

  /* -----------------------------------------------------------------------
     5. EFEK SAPUAN KURSOR 2 LAPIS FOTO (ABOUT ME)
     ----------------------------------------------------------------------- */
  function renderTwoLayerPortrait(data) {
    const frontLayer = document.getElementById('reveal-layer-front');
    const backLayer = document.getElementById('reveal-layer-back');
    if (!frontLayer || !backLayer) return;

    function mountPortraitLayer(container, src, fallbackType, label, hint) {
      container.innerHTML = '';
      const img = new Image();
      img.alt = label;

      img.addEventListener('error', function () {
        const isBack = fallbackType === 'back';
        container.innerHTML =
          '<div class="demo-portrait ' + (isBack ? 'demo-portrait-back' : 'demo-portrait-front') + '">' +
            '<span class="demo-portrait-label">' + escapeHtml(label) + '</span>' +
            '<div class="demo-avatar-circle">' + (isBack ? '✦' : 'BN') + '</div>' +
            '<div class="demo-portrait-caption">' + formatText(hint) + '</div>' +
          '</div>';
      });

      img.src = src;
      container.appendChild(img);
    }

    mountPortraitLayer(
      frontLayer,
      SITE_CONFIG.photos.portraitFront,
      'front',
      data.about.portraitFrontLabel,
      data.about.portraitFrontHint
    );

    mountPortraitLayer(
      backLayer,
      SITE_CONFIG.photos.portraitBack,
      'back',
      data.about.portraitBackLabel,
      data.about.portraitBackHint
    );
  }

  function initPhotoRevealInteraction() {
    const stage = document.getElementById('photo-reveal-stage');
    if (!stage || stage.dataset.revealBound === 'true') return;
    stage.dataset.revealBound = 'true';

    let targetRadius = 0;
    let currentRadius = 0;
    let rafRunning = false;

    function animateRadius() {
      currentRadius += (targetRadius - currentRadius) * 0.22;
      if (Math.abs(targetRadius - currentRadius) < 0.4) {
        currentRadius = targetRadius;
      }
      stage.style.setProperty('--reveal-r', currentRadius.toFixed(1) + 'px');

      if (currentRadius !== targetRadius) {
        requestAnimationFrame(animateRadius);
      } else {
        rafRunning = false;
      }
    }

    function setTargetRadius(r) {
      targetRadius = r;
      if (!rafRunning) {
        rafRunning = true;
        requestAnimationFrame(animateRadius);
      }
    }

    function updatePosition(clientX, clientY) {
      const rect = stage.getBoundingClientRect();
      const x = Math.max(0, Math.min(rect.width, clientX - rect.left));
      const y = Math.max(0, Math.min(rect.height, clientY - rect.top));
      stage.style.setProperty('--reveal-x', x.toFixed(1) + 'px');
      stage.style.setProperty('--reveal-y', y.toFixed(1) + 'px');
    }

    stage.addEventListener('pointerenter', function (e) {
      updatePosition(e.clientX, e.clientY);
      stage.classList.add('is-revealing');
      setTargetRadius(92);
    });

    stage.addEventListener('pointermove', function (e) {
      updatePosition(e.clientX, e.clientY);
      if (targetRadius === 0) {
        stage.classList.add('is-revealing');
        setTargetRadius(92);
      }
    });

    stage.addEventListener('pointerdown', function (e) {
      updatePosition(e.clientX, e.clientY);
      stage.classList.add('is-revealing');
      setTargetRadius(104);
    });

    stage.addEventListener('pointerleave', function () {
      stage.classList.remove('is-revealing');
      setTargetRadius(0);
    });

    stage.addEventListener('pointerup', function (e) {
      if (e.pointerType !== 'mouse') {
        stage.classList.remove('is-revealing');
        setTargetRadius(0);
      }
    });
  }

  /* -----------------------------------------------------------------------
     6. EFEK CAHAYA SOROT (SPOTLIGHT GLARE HOVER)
     ----------------------------------------------------------------------- */
  function bindSpotlightSurfaces() {
    if (!window.matchMedia('(pointer: fine)').matches) return;

    document.querySelectorAll('.spotlight-surface').forEach(function (el) {
      if (el.dataset.glareBound === 'true') return;
      el.dataset.glareBound = 'true';

      el.addEventListener('mousemove', function (e) {
        const rect = el.getBoundingClientRect();
        el.style.setProperty('--mx', (e.clientX - rect.left).toFixed(1) + 'px');
        el.style.setProperty('--my', (e.clientY - rect.top).toFixed(1) + 'px');
      });
    });
  }

  /* -----------------------------------------------------------------------
     RENDER SELURUH HALAMAN (DUA BAHASA ID / EN)
     ----------------------------------------------------------------------- */
  function renderAll() {
    const data = PORTFOLIO_DATA[currentLang];

    document.documentElement.lang = currentLang;
    document.title = data.metaTitle;

    const pl1 = document.getElementById('preloader-line-1');
    const pl2 = document.getElementById('preloader-line-2');
    const plLabel = document.querySelector('.preloader-label');
    const plSkip = document.getElementById('preloader-skip');
    if (pl1) pl1.textContent = data.preloader.line1;
    if (pl2) pl2.textContent = data.preloader.line2;
    if (plLabel) plLabel.textContent = data.preloader.loading;
    if (plSkip) plSkip.textContent = data.preloader.skip;

    document.querySelectorAll('.lang-opt').forEach(function (el) {
      el.classList.toggle('active', el.getAttribute('data-lang') === currentLang);
    });

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      const key = el.getAttribute('data-i18n');
      if (data.ui[key] !== undefined) {
        el.textContent = data.ui[key];
      }
    });

    document.querySelectorAll('[data-placeholder-i18n]').forEach(function (el) {
      const key = el.getAttribute('data-placeholder-i18n');
      if (data.ui[key] !== undefined) {
        el.setAttribute('placeholder', data.ui[key]);
      }
    });

    renderHero(data);
    renderAbout(data);
    renderPortfolioTabs(data);
    renderPortfolioStage(data);
    renderContactCards(data);
    renderCommentsList();

    const footerCopy = document.getElementById('footer-copy');
    if (footerCopy) footerCopy.textContent = data.labels.footerCopy;

    if (activeProjectId) {
      openProjectModal(activeProjectId, true);
    } else if (activeAlbumId) {
      openCommitteeLightbox(activeAlbumId, activeAlbumIndex, true);
    } else if (activeTravelModal) {
      openTravelModal(true);
    }

    initRevealObserver();
    bindSpotlightSurfaces();
    requestAnimationFrame(positionNavSparkle);
  }

  /* HERO + WIDGET 4 FAKTA ANGKA */
  /* HERO + KARTU ID GANTUNG ELASTIS 3D (LANYARD) */
  function renderHero(data) {
    document.getElementById('hero-line-1').textContent = currentLang === 'id' ? 'Selamat Datang di' : 'Welcome to';
document.getElementById('hero-line-2').textContent = currentLang === 'id' ? 'Portofolio Saya' : 'My Portfolio';
    document.getElementById('hero-subtagline').textContent = data.hero.subtagline;
    startTypewriter(data.hero.typewriter);

    const waUrl = 'https://wa.me/' + encodeURIComponent(SITE_CONFIG.contacts.whatsappNumber);
    document.getElementById('hero-socials').innerHTML =
      '<a href="' + escapeHtml(SITE_CONFIG.contacts.linkedin) + '" target="_blank" rel="noopener" class="social-square" aria-label="LinkedIn" title="LinkedIn">in</a>' +
      '<a href="' + waUrl + '" target="_blank" rel="noopener" class="social-square" aria-label="WhatsApp" title="WhatsApp">WA</a>' +
      '<a href="mailto:' + escapeHtml(SITE_CONFIG.contacts.email) + '" class="social-square" aria-label="Email" title="Email">✉</a>' +
      '<a href="' + escapeHtml(SITE_CONFIG.contacts.strava) + '" target="_blank" rel="noopener" class="social-square" aria-label="Strava" title="Strava">🏃</a>';

    const widgetCard = document.querySelector('#hero .widget-card') || document.querySelector('.widget-card');
    if (widgetCard) {
      widgetCard.classList.remove('is-command-hub', 'is-lanyard-hub', 'is-reactbits-profile');
      widgetCard.classList.add('is-reactbits-lanyard-3d');

      if (widgetCard.dataset.lanyard3dMounted !== 'true') {
        widgetCard.dataset.lanyard3dMounted = 'true';
        widgetCard.innerHTML = '';

        // Pasang kanvas 3D penuh seukuran area #hero agar tali nyambung ke atas & kartu bebas ditarik
        const heroEl = document.getElementById('hero') || widgetCard.closest('section') || widgetCard.parentElement;
        let overlayEl = document.getElementById('rb-lanyard-3d-root');
        if (!overlayEl && heroEl) {
          overlayEl = document.createElement('div');
          overlayEl.id = 'rb-lanyard-3d-root';
          overlayEl.className = 'lanyard lanyard-rb-fullhero';
          heroEl.appendChild(overlayEl);
        }

        // Pengaturan Lanyard 3D (bebas kamu ubah sewaktu-waktu)
        // Pengaturan Lanyard 3D Mode Gelap / Cyber AI
        const LANYARD_OPTIONS = {
          frontImage: '', // Opsional: isi misal 'images/card-front.png' jika punya desain kartu utuh
          backImage: '',  // Opsional: isi misal 'images/card-back.png'
          strapImage: '', // Opsional: isi misal 'images/band.png'
          imageFit: 'cover',
          cardColor: '#090f1e',    // Hitam karbon gelap (menyatu dengan tepi 3D)
          orientation: 'portrait', // 'portrait' | 'landscape'
          finish: 'holographic',   // 'glossy' | 'matte' | 'holographic' | 'metallic'
          cornerRadius: 0.3,
          size: 0.62,
          anchor: 'right',
          strapLength: 0.45,
          strapColor: '#070d1a',
          strapWidth: 0.65,
          metal: 'silver',         // 'silver' | 'gold' | 'graphite'
          gravity: 1,
          damping: 0.5,
          elasticity: 0.5,
          breeze: 0.55,
          interactive: true,
          intro: true
        };

        function bootLanyard3D() {
          const container = document.getElementById('rb-lanyard-3d-root');
          const THREE = window.THREE;
          if (!container || !THREE || container.dataset.threeInitialized === 'true') return;
          container.dataset.threeInitialized = 'true';

          const CARD_SIZES = { portrait: [1.6, 2.25], landscape: [2.25, 1.6] };
          const THICKNESS = 0.018;
          const BEVEL = 0.007;
          const JOINTS = 4;
          const NODE_WEIGHT = 1 / 0.05;
          const MAX_STEP = 1 / 960;
          const ITERATIONS = 2;
          const SAMPLES = 72;
          const FOV = 24;
          const STRAP_WIDTH = 0.36;
          const RING_RADIUS = 0.095;
          const RING_TUBE = 0.0135;
          const EYELET_RADIUS = 0.036;
          const CLAMP_BODY = 0.15;
          const FACE_WIDTH = 1024;
          const BAND_COLUMNS = [0, 0.07, 0.93, 1];
          const BAND_BEND = [-0.95, -0.28, 0.28, 0.95];
          const FLIP_SPIN = 9;

          const FINISHES = {
            glossy: { roughness: 0.42, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.06, foil: 0, anisotropy: 0 },
            matte: { roughness: 0.85, metalness: 0, clearcoat: 0, clearcoatRoughness: 0.6, foil: 0, anisotropy: 0 },
            holographic: { roughness: 0.3, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.04, foil: 1, anisotropy: 0 },
            metallic: { roughness: 0.36, metalness: 0.75, clearcoat: 0.5, clearcoatRoughness: 0.18, foil: 0, anisotropy: 0.7 }
          };

          const METALS = {
            silver: { color: '#d9dce2', roughness: 0.16 },
            gold: { color: '#e4b965', roughness: 0.2 },
            graphite: { color: '#4d4f55', roughness: 0.28 }
          };

          const FOIL_VERTEX_HEAD = [
            'varying vec2 vFoilUv;',
            'varying vec3 vFoilX;',
            'varying vec3 vFoilY;'
          ].join('\n');

          const FOIL_VERTEX_BODY = [
            'vFoilUv = uv;',
            'vFoilX = normalize((modelViewMatrix * vec4(1.0, 0.0, 0.0, 0.0)).xyz);',
            'vFoilY = normalize((modelViewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);'
          ].join('\n');

          const FOIL_FRAGMENT_HEAD = [
            'uniform float foilStrength;',
            'uniform float foilAspect;',
            'uniform vec3 foilKey;',
            'uniform vec3 foilFill;',
            'uniform vec3 foilTop;',
            'varying vec2 vFoilUv;',
            'varying vec3 vFoilX;',
            'varying vec3 vFoilY;',
            'float foilHash(vec2 p) {',
            '  p = fract(p * vec2(234.34, 435.345));',
            '  p += dot(p, p + 34.23);',
            '  return fract(p.x * p.y);',
            '}',
            'float foilBump(float t, float center, float width) {',
            '  float x = (t - center) / width;',
            '  return max(0.0, 1.0 - x * x);',
            '}',
            'vec3 foilSpectrum(float t) {',
            '  return vec3(',
            '    foilBump(t, 0.82, 0.32) + 0.4 * foilBump(t, 0.02, 0.12),',
            '    foilBump(t, 0.5, 0.26),',
            '    foilBump(t, 0.18, 0.24)',
            '  );',
            '}',
            'vec3 foilGrating(float u, float spacing) {',
            '  vec3 color = vec3(0.0);',
            '  for (int m = 1; m <= 2; m++) {',
            '    float order = float(m);',
            '    float t = (spacing * abs(u) / order - 0.38) / 0.32;',
            '    color += foilSpectrum(t) / order;',
            '  }',
            '  return color;',
            '}',
            'vec3 foilShard(vec2 p) {',
            '  vec2 base = floor(p);',
            '  float best = 9.0;',
            '  float edge = 9.0;',
            '  vec2 id = base;',
            '  for (int j = -1; j <= 1; j++) {',
            '    for (int i = -1; i <= 1; i++) {',
            '      vec2 cell = base + vec2(float(i), float(j));',
            '      vec2 site = cell + vec2(foilHash(cell), foilHash(cell + 7.31)) * 0.9 + 0.05;',
            '      float d = length(site - p);',
            '      if (d < best) {',
            '        edge = best;',
            '        best = d;',
            '        id = cell;',
            '      } else if (d < edge) {',
            '        edge = d;',
            '      }',
            '    }',
            '  }',
            '  return vec3(foilHash(id + 3.17), foilHash(id + 11.73), edge - best);',
            '}'
          ].join('\n');

          const FOIL_FRAGMENT_BODY = [
            'if (foilStrength > 0.0) {',
            '  vec3 foilView = normalize(vViewPosition);',
            '  vec3 foilNormal = normalize(normal);',
            '  vec2 foilP = vec2(vFoilUv.x, vFoilUv.y * foilAspect);',
            '  vec3 shard = foilShard(foilP * 26.0);',
            '  vec2 ray = foilP - vec2(-1.6, 2.6 * foilAspect);',
            '  float angle = atan(ray.y, ray.x) + (shard.x - 0.5) * 0.16;',
            '  vec3 grating = normalize(vFoilX * cos(angle) + vFoilY * sin(angle));',
            '  float spacing = 1.7 * (0.95 + shard.y * 0.1);',
            '  vec3 rainbow = foilGrating(dot(foilKey + foilView, grating), spacing);',
            '  rainbow += 0.6 * foilGrating(dot(foilTop + foilView, grating), spacing);',
            '  rainbow *= 0.8 + 0.2 * smoothstep(0.0, 0.04, shard.z);',
            '  rainbow = max(rainbow - 0.35 * min(rainbow.r, min(rainbow.g, rainbow.b)), 0.0);',
            '  vec2 grid = foilP * 64.0;',
            '  vec2 cell = floor(grid);',
            '  vec2 jitter = vec2(foilHash(cell + 1.7), foilHash(cell + 9.2));',
            '  float flake = smoothstep(0.32, 0.06, length(fract(grid) - jitter * 0.6 - 0.2)) * step(0.45, foilHash(cell + 4.4));',
            '  vec3 facet = normalize(foilNormal + (vFoilX * (jitter.x - 0.5) + vFoilY * (jitter.y - 0.5)) * 0.8);',
            '  float glint = pow(max(dot(reflect(-foilKey, facet), foilView), 0.0), 28.0);',
            '  glint += 0.7 * pow(max(dot(reflect(-foilTop, facet), foilView), 0.0), 28.0);',
            '  float fine = 1.0 - smoothstep(0.35, 0.9, max(fwidth(grid.x), fwidth(grid.y)));',
            '  vec3 sparkle = flake * glint * fine * (vec3(0.7) + foilGrating(dot(foilKey + foilView, grating) + jitter.x * 0.4, spacing));',
            '  float ink = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));',
            '  float foil = foilStrength * (0.08 + 0.92 * smoothstep(0.04, 0.7, ink));',
            '  float facing = clamp(dot(foilNormal, foilView), 0.0, 1.0);',
            '  float tint = clamp(dot(rainbow, vec3(0.4)), 0.0, 1.0);',
            '  outgoingLight = outgoingLight * (1.0 - foil * (0.3 + 0.32 * tint)) + (rainbow * 0.62 * (0.4 + 0.6 * facing) + sparkle * 1.6) * foil;',
            '}'
          ].join('\n');

          function clampNum(value, min, max) {
            return Math.min(max, Math.max(min, value));
          }
          function mixNum(a, b, t) {
            return a + (b - a) * t;
          }
          function parseColor(value, fallback) {
            try {
              const ctx2d = document.createElement('canvas').getContext('2d');
              if (!ctx2d) return fallback;
              ctx2d.fillStyle = '#000000';
              ctx2d.fillStyle = value;
              const resolved = ctx2d.fillStyle;
              if (resolved.startsWith('#')) {
                const n = parseInt(resolved.slice(1), 16);
                return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
              }
              const parts = resolved.match(/[\d.]+/g);
              if (!parts || parts.length < 3) return fallback;
              return [Number(parts[0]) / 255, Number(parts[1]) / 255, Number(parts[2]) / 255];
            } catch (e) {
              return fallback;
            }
          }
          function lum(rgb) {
            return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
          }
          function toCss(rgb, alpha) {
            const a = alpha === undefined ? 1 : alpha;
            return 'rgba(' + Math.round(rgb[0] * 255) + ', ' + Math.round(rgb[1] * 255) + ', ' + Math.round(rgb[2] * 255) + ', ' + a + ')';
          }
          function seeded(start) {
            let state = start >>> 0;
            return function () {
              state = (state + 0x6d2b79f5) >>> 0;
              let t = state;
              t = Math.imul(t ^ (t >>> 15), t | 1);
              t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
              return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
            };
          }
          function traceRoundedRect(path, x, y, w, h, r) {
            const rad = Math.max(0, Math.min(r, w / 2, h / 2));
            const k = rad * 0.4477;
            path.moveTo(x + rad, y);
            path.lineTo(x + w - rad, y);
            path.bezierCurveTo(x + w - k, y, x + w, y + k, x + w, y + rad);
            path.lineTo(x + w, y + h - rad);
            path.bezierCurveTo(x + w, y + h - k, x + w - k, y + h, x + w - rad, y + h);
            path.lineTo(x + rad, y + h);
            path.bezierCurveTo(x + k, y + h, x, y + h - k, x, y + h - rad);
            path.lineTo(x, y + rad);
            path.bezierCurveTo(x, y + k, x + k, y, x + rad, y);
          }
          function roundRect2d(ctx, x, y, w, h, r) {
            ctx.beginPath();
            ctx.moveTo(x + r, y);
            ctx.arcTo(x + w, y, x + w, y + h, r);
            ctx.arcTo(x + w, y + h, x, y + h, r);
            ctx.arcTo(x, y + h, x, y, r);
            ctx.arcTo(x, y, x + w, y, r);
            ctx.closePath();
          }
          function loadImg(url) {
            if (!url) return Promise.resolve(null);
            return new Promise(function (resolve) {
              const img = new Image();
              img.crossOrigin = 'anonymous';
              img.decoding = 'async';
              img.onload = function () { resolve(img); };
              img.onerror = function () { resolve(null); };
              img.src = url;
            });
          }
          function cardLayout(orientation, cornerRadius) {
            const dims = CARD_SIZES[orientation] || CARD_SIZES.portrait;
            const width = dims[0];
            const height = dims[1];
            const radius = mixNum(0.03, Math.min(width, height) * 0.2, clampNum(cornerRadius, 0, 1));
            const slot = { width: 0.34, height: 0.07, y: height / 2 - 0.13 };
            const ringY = height / 2 - 0.055;
            return { width: width, height: height, radius: radius, slot: slot, ringY: ringY, hangY: ringY + RING_RADIUS };
          }
          function buildCardGeometry(layout) {
            const outline = new THREE.Shape();
            traceRoundedRect(
              outline,
              -layout.width / 2 + BEVEL,
              -layout.height / 2 + BEVEL,
              layout.width - BEVEL * 2,
              layout.height - BEVEL * 2,
              Math.max(layout.radius - BEVEL, 0.005)
            );
            const hole = new THREE.Path();
            traceRoundedRect(
              hole,
              -layout.slot.width / 2 - BEVEL,
              layout.slot.y - layout.slot.height / 2 - BEVEL,
              layout.slot.width + BEVEL * 2,
              layout.slot.height + BEVEL * 2,
              layout.slot.height / 2 + BEVEL
            );
            outline.holes.push(hole);
            const body = new THREE.ExtrudeGeometry(outline, {
              depth: THICKNESS,
              bevelEnabled: true,
              bevelThickness: BEVEL,
              bevelSize: BEVEL,
              bevelSegments: 5,
              curveSegments: 24
            });
            body.translate(0, 0, -THICKNESS / 2);
            const face = new THREE.ShapeGeometry(outline, 24);
            const pos = face.getAttribute('position');
            const uv = face.getAttribute('uv');
            for (let i = 0; i < pos.count; i++) {
              uv.setXY(i, (pos.getX(i) + layout.width / 2) / layout.width, (pos.getY(i) + layout.height / 2) / layout.height);
            }
            uv.needsUpdate = true;
            return { body: body, face: face };
          }
          function buildClampGeometry(width) {
            const shape = new THREE.Shape();
            const w = width * 1.16;
            traceRoundedRect(shape, -w / 2 + 0.014, -CLAMP_BODY / 2 + 0.014, w - 0.028, CLAMP_BODY - 0.028, 0.024);
            const geometry = new THREE.ExtrudeGeometry(shape, {
              depth: 0.02,
              bevelEnabled: true,
              bevelThickness: 0.014,
              bevelSize: 0.014,
              bevelSegments: 6,
              curveSegments: 10
            });
            geometry.translate(0, 0, -0.01);
            return geometry;
          }
          function buildBandGeometry(count) {
            const columns = BAND_COLUMNS.length;
            const geometry = new THREE.BufferGeometry();
            geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * columns * 3), 3));
            geometry.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(count * columns * 3), 3));
            geometry.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * columns * 2), 2));
            const index = [];
            for (let i = 0; i < count - 1; i++) {
              for (let c = 0; c < columns - 1; c++) {
                const a = i * columns + c;
                index.push(a, a + columns, a + 1, a + 1, a + columns, a + columns + 1);
              }
            }
            geometry.setIndex(index);
            return geometry;
          }
          function buildEnvironment(r) {
            const envScene = new THREE.Scene();
            envScene.background = new THREE.Color(0.035, 0.035, 0.04);
            const geometry = new THREE.PlaneGeometry(1, 1);
            const materials = [];
            function panel(intensity, pos, scale, rot) {
              const material = new THREE.MeshBasicMaterial({
                color: new THREE.Color(intensity, intensity, intensity),
                side: THREE.DoubleSide
              });
              materials.push(material);
              const mesh = new THREE.Mesh(geometry, material);
              mesh.position.set(pos[0], pos[1], pos[2]);
              mesh.scale.set(scale[0], scale[1], 1);
              mesh.lookAt(0, 0, 0);
              if (rot) mesh.rotateZ(rot);
              envScene.add(mesh);
            }
            panel(2.6, [0, 4.5, 8], [9, 4], 0);
            panel(6, [-5.5, 0.5, 7], [0.9, 14], 0);
            panel(4, [5, -0.5, 8], [0.6, 14], 0);
            panel(3.5, [0, -1, 9], [24, 0.35], Math.PI / 3);
            panel(2.5, [1, 2.5, 9], [24, 0.2], Math.PI / 3);
            panel(1.4, [0, 6, -6], [12, 4], 0);
            panel(0.5, [0, -7, 1], [16, 6], 0);
            panel(0.9, [8, 0, -2], [4, 10], 0);
            const pmrem = new THREE.PMREMGenerator(r);
            const target = pmrem.fromScene(envScene, 0.035);
            pmrem.dispose();
            geometry.dispose();
            materials.forEach(function (m) { m.dispose(); });
            return target;
          }
          function makeCanvasTexture(c, anisotropy) {
            const texture = new THREE.CanvasTexture(c);
            texture.colorSpace = THREE.SRGBColorSpace;
            texture.anisotropy = anisotropy;
            return texture;
          }
          function buildGrainTexture() {
            const size = 128;
            const c = document.createElement('canvas');
            c.width = size;
            c.height = size;
            const ctx = c.getContext('2d');
            if (!ctx) return new THREE.CanvasTexture(c);
            const random = seeded(7);
            const field = Float32Array.from({ length: size * size }, function () { return random(); });
            function hAt(x, y) {
              let sum = 0;
              for (let j = -1; j <= 1; j++) {
                for (let i = -1; i <= 1; i++) sum += field[((y + j + size) % size) * size + ((x + i + size) % size)];
              }
              return (sum / 9) * 1.6;
            }
            const image = ctx.createImageData(size, size);
            for (let y = 0; y < size; y++) {
              for (let x = 0; x < size; x++) {
                const nx = hAt((x - 1 + size) % size, y) - hAt((x + 1) % size, y);
                const ny = hAt(x, (y - 1 + size) % size) - hAt(x, (y + 1) % size);
                const len = Math.hypot(nx, ny, 1);
                const idx = (y * size + x) * 4;
                image.data[idx] = ((nx / len) * 0.5 + 0.5) * 255;
                image.data[idx + 1] = ((ny / len) * 0.5 + 0.5) * 255;
                image.data[idx + 2] = ((1 / len) * 0.5 + 0.5) * 255;
                image.data[idx + 3] = 255;
              }
            }
            ctx.putImageData(image, 0, 0);
            const texture = new THREE.CanvasTexture(c);
            texture.wrapS = THREE.RepeatWrapping;
            texture.wrapT = THREE.RepeatWrapping;
            texture.repeat.set(5, 7);
            return texture;
          }
          function buildWeaveTexture() {
            const size = 128;
            const threads = 8;
            const random = seeded(19);
            const fiber = Float32Array.from({ length: size * size }, function () { return random(); });
            function profile(f) { return Math.sqrt(Math.max(0, 1 - 4 * f * f)); }
            function hAt(x, y) {
              const px = ((x % size) + size) % size;
              const py = ((y % size) + size) % size;
              const u = (px / size) * threads;
              const v = (py / size) * threads;
              const cu = Math.floor(u);
              const cv = Math.floor(v);
              const fu = u - cu - 0.5;
              const fv = v - cv - 0.5;
              const lift = (cu + cv) % 2 === 0;
              const warp = profile(fu) * (0.55 + 0.45 * Math.cos(fv * Math.PI * (lift ? 1 : 0.6)));
              const weft = profile(fv) * (0.55 + 0.45 * Math.cos(fu * Math.PI * (lift ? 0.6 : 1)));
              return (lift ? Math.max(warp, weft * 0.7) : Math.max(weft, warp * 0.7)) + fiber[py * size + px] * 0.08;
            }
            const dataArr = new Uint8Array(size * size * 4);
            for (let y = 0; y < size; y++) {
              for (let x = 0; x < size; x++) {
                const nx = (hAt(x - 1, y) - hAt(x + 1, y)) * 1.6;
                const ny = (hAt(x, y - 1) - hAt(x, y + 1)) * 1.6;
                const len = Math.hypot(nx, ny, 1);
                const idx = (y * size + x) * 4;
                dataArr[idx] = ((nx / len) * 0.5 + 0.5) * 255;
                dataArr[idx + 1] = ((ny / len) * 0.5 + 0.5) * 255;
                dataArr[idx + 2] = ((1 / len) * 0.5 + 0.5) * 255;
                dataArr[idx + 3] = 255;
              }
            }
            const texture = new THREE.DataTexture(dataArr, size, size);
            texture.wrapS = THREE.RepeatWrapping;
            texture.wrapT = THREE.RepeatWrapping;
            texture.magFilter = THREE.LinearFilter;
            texture.minFilter = THREE.LinearMipmapLinearFilter;
            texture.generateMipmaps = true;
            texture.needsUpdate = true;
            return texture;
          }
          function drawFitted(ctx, image, w, h, fit) {
            const scale = (fit === 'contain' ? Math.min : Math.max)(w / image.width, h / image.height);
            const dw = image.width * scale;
            const dh = image.height * scale;
            ctx.drawImage(image, (w - dw) / 2, (h - dh) / 2, dw, dh);
          }

          // Sisi depan ID Card mode Gelap / Cyber AI (#090f1e + sirkuit cyan + chip RFID emas + AI & SYSTEM BUILDER)
          function paintFrontCard(c, customImage, portraitImg, color, fit) {
            const ctx = c.getContext('2d');
            if (!ctx) return;
            const w = c.width;
            const h = c.height;
            ctx.fillStyle = toCss(color, 1);
            ctx.fillRect(0, 0, w, h);

            if (customImage) {
              try {
                drawFitted(ctx, customImage, w, h, fit);
                return;
              } catch (e) {}
            }

            // 1. Dasar hitam karbon gelap (#090f1e)
            const bg = ctx.createLinearGradient(0, 0, w, h);
            bg.addColorStop(0, '#0d162c');
            bg.addColorStop(0.5, '#090f1e');
            bg.addColorStop(1, '#050914');
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, w, h);

            // Tekstur serat karbon diagonal halus
            ctx.save();
            ctx.strokeStyle = 'rgba(148, 163, 184, 0.035)';
            ctx.lineWidth = 2;
            for (let d = -h; d < w + h; d += 18) {
              ctx.beginPath();
              ctx.moveTo(d, 0);
              ctx.lineTo(d + h, h);
              ctx.stroke();
            }
            ctx.restore();

            // 2. Garis sirkuit cyan tipis & titik node (PCB Neural Traces)
            function drawTrace(pts, alpha, hasNode) {
              ctx.save();
              ctx.strokeStyle = 'rgba(34, 211, 238, ' + alpha + ')';
              ctx.lineWidth = 2.4;
              ctx.lineCap = 'round';
              ctx.lineJoin = 'round';
              ctx.beginPath();
              ctx.moveTo(pts[0][0], pts[0][1]);
              for (let i = 1; i < pts.length; i++) {
                ctx.lineTo(pts[i][0], pts[i][1]);
              }
              ctx.stroke();

              if (hasNode) {
                const lastPt = pts[pts.length - 1];
                ctx.fillStyle = 'rgba(34, 211, 238, ' + Math.min(0.95, alpha + 0.35) + ')';
                ctx.beginPath();
                ctx.arc(lastPt[0], lastPt[1], 5.5, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = '#090f1e';
                ctx.lineWidth = 2;
                ctx.stroke();
              }
              ctx.restore();
            }

            // Sirkuit sudut kiri atas & kanan atas
            drawTrace([[0, 120], [115, 120], [155, 160], [265, 160]], 0.34, true);
            drawTrace([[0, 148], [95, 148], [130, 183]], 0.22, true);
            drawTrace([[w, 115], [w - 125, 115], [w - 165, 155], [w - 285, 155]], 0.34, true);
            drawTrace([[w, 146], [w - 105, 146], [w - 140, 181]], 0.22, true);

            // Sirkuit samping & bawah
            drawTrace([[28, 420], [28, 610], [56, 638]], 0.26, true);
            drawTrace([[w - 28, 520], [w - 28, 760], [w - 54, 786]], 0.26, true);
            drawTrace([[0, h - 310], [88, h - 310], [118, h - 280]], 0.3, true);
            drawTrace([[w, h - 295], [w - 92, h - 295], [w - 124, h - 263]], 0.3, true);

            // Bingkai garis cyber tipis di tepi dalam kartu
            roundRect2d(ctx, 26, 26, w - 52, h - 52, 42);
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.24)';
            ctx.lineWidth = 2;
            ctx.stroke();

            // 3. Chip RFID Emas Metalik di kiri atas + ikon sinyal contactless
            const chipX = 76;
            const chipY = 206;
            const chipW = 114;
            const chipH = 88;
            ctx.save();
            roundRect2d(ctx, chipX, chipY, chipW, chipH, 16);
            const chipGrad = ctx.createLinearGradient(chipX, chipY, chipX + chipW, chipY + chipH);
            chipGrad.addColorStop(0, '#fde68a');
            chipGrad.addColorStop(0.45, '#e4b965');
            chipGrad.addColorStop(1, '#b48327');
            ctx.fillStyle = chipGrad;
            ctx.fill();
            ctx.strokeStyle = 'rgba(254, 240, 138, 0.75)';
            ctx.lineWidth = 2;
            ctx.stroke();

            // Garis kontak internal chip RFID
            ctx.strokeStyle = 'rgba(69, 43, 7, 0.58)';
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.moveTo(chipX + 36, chipY + 8);
            ctx.lineTo(chipX + 36, chipY + chipH - 8);
            ctx.moveTo(chipX + chipW - 36, chipY + 8);
            ctx.lineTo(chipX + chipW - 36, chipY + chipH - 8);
            ctx.moveTo(chipX + 8, chipY + chipH * 0.36);
            ctx.lineTo(chipX + 36, chipY + chipH * 0.36);
            ctx.moveTo(chipX + 8, chipY + chipH * 0.64);
            ctx.lineTo(chipX + 36, chipY + chipH * 0.64);
            ctx.moveTo(chipX + chipW - 36, chipY + chipH * 0.36);
            ctx.lineTo(chipX + chipW - 8, chipY + chipH * 0.36);
            ctx.moveTo(chipX + chipW - 36, chipY + chipH * 0.64);
            ctx.lineTo(chipX + chipW - 8, chipY + chipH * 0.64);
            ctx.stroke();
            ctx.restore();

            // Gelombang sinyal RFID (cyan lembut) di sebelah chip
            ctx.save();
            ctx.strokeStyle = 'rgba(34, 211, 238, 0.62)';
            ctx.lineWidth = 2.6;
            ctx.lineCap = 'round';
            for (let wv = 1; wv <= 3; wv++) {
              ctx.beginPath();
              ctx.arc(chipX + chipW + 10, chipY + chipH / 2, wv * 11, -0.58, 0.58);
              ctx.stroke();
            }
            ctx.restore();

            // 4. Header teks (HIMA HKI • STDIIS & PORTFOLIO)
            const headCenterX = 588;
            ctx.textAlign = 'center';
            ctx.fillStyle = '#22d3ee';
            ctx.font = '700 29px Inter, system-ui, sans-serif';
            ctx.fillText('HIMA HKI  •  STDIIS', headCenterX, 232);

            ctx.fillStyle = '#f8fafc';
            ctx.font = '900 76px Inter, system-ui, sans-serif';
            ctx.fillText('PORTFOLIO', headCenterX, 312);

            // 5. Kotak foto tengah dengan bingkai HUD Cyan
            const boxX = 76;
            const boxY = 358;
            const boxW = w - 210;
            const boxH = h - 676;
            ctx.save();
            roundRect2d(ctx, boxX, boxY, boxW, boxH, 34);
            ctx.clip();
            const photoBg = ctx.createLinearGradient(boxX, boxY, boxX + boxW, boxY + boxH);
            photoBg.addColorStop(0, '#13274f');
            photoBg.addColorStop(1, '#060c1a');
            ctx.fillStyle = photoBg;
            ctx.fillRect(boxX, boxY, boxW, boxH);

            let drewPhoto = false;
            if (portraitImg) {
              try {
                const sc = Math.max(boxW / portraitImg.width, boxH / portraitImg.height);
                const dw = portraitImg.width * sc;
                const dh = portraitImg.height * sc;
                ctx.drawImage(portraitImg, boxX + (boxW - dw) / 2, boxY + (boxH - dh) * 0.18, dw, dh);
                drewPhoto = true;
              } catch (e) {
                drewPhoto = false;
              }
            }
            if (!drewPhoto) {
              // Lingkaran radar neural di belakang inisial BN
              ctx.strokeStyle = 'rgba(34, 211, 238, 0.22)';
              ctx.lineWidth = 3;
              ctx.beginPath();
              ctx.arc(boxX + boxW / 2, boxY + boxH / 2, 185, 0, Math.PI * 2);
              ctx.stroke();

              ctx.fillStyle = '#7dd3fc';
              ctx.font = '800 156px Inter, system-ui, sans-serif';
              ctx.textBaseline = 'middle';
              ctx.fillText('BN', boxX + boxW / 2, boxY + boxH / 2 + 8);
              ctx.textBaseline = 'alphabetic';
            }
            ctx.restore();

            // Garis tepi kotak foto cyan
            roundRect2d(ctx, boxX, boxY, boxW, boxH, 34);
            ctx.strokeStyle = 'rgba(34, 211, 238, 0.42)';
            ctx.lineWidth = 3;
            ctx.stroke();

            // Teks vertikal di kanan kotak foto
            ctx.save();
            ctx.translate(w - 72, boxY + boxH / 2);
            ctx.rotate(Math.PI / 2);
            ctx.textAlign = 'center';
            ctx.fillStyle = '#7dd3fc';
            ctx.font = '700 28px Inter, system-ui, sans-serif';
            ctx.fillText('HUKUM KELUARGA ISLAM', 0, 10);
            ctx.restore();

            // 6. Panel identitas bawah (AI & SYSTEM BUILDER)
            const footX = 64;
            const footY = h - 262;
            const footW = w - 128;
            const footH = 196;
            roundRect2d(ctx, footX, footY, footW, footH, 30);
            ctx.fillStyle = '#050a16';
            ctx.fill();
            ctx.strokeStyle = 'rgba(34, 211, 238, 0.34)';
            ctx.lineWidth = 2.5;
            ctx.stroke();

            // Garis aksen cyan menyala di sisi kiri panel bawah
            roundRect2d(ctx, footX + 20, footY + 34, 6, footH - 68, 4);
            ctx.fillStyle = '#22d3ee';
            ctx.fill();

            ctx.textAlign = 'left';
            ctx.fillStyle = '#f8fafc';
            ctx.font = '800 40px Inter, system-ui, sans-serif';
            ctx.fillText('BHEKTI NUGROHO S.', footX + 46, footY + 80);

            ctx.fillStyle = '#22d3ee';
            ctx.font = '700 29px Inter, system-ui, sans-serif';
            ctx.fillText('AI & SYSTEM BUILDER', footX + 46, footY + 144);

            ctx.textAlign = 'right';
            ctx.fillStyle = '#60a5fa';
            ctx.font = '700 30px ui-monospace, SFMono-Regular, Menlo, monospace';
            ctx.fillText('2026', footX + footW - 40, footY + 144);
          }

          // Sisi belakang ID Card mode Gelap / Cyber AI (QR + Jabatan)
          function paintBackCard(c, customImage, color, fit) {
            const ctx = c.getContext('2d');
            if (!ctx) return;
            const w = c.width;
            const h = c.height;

            if (customImage) {
              try {
                ctx.fillStyle = toCss(color, 1);
                ctx.fillRect(0, 0, w, h);
                drawFitted(ctx, customImage, w, h, fit);
                return;
              } catch (e) {}
            }

            const bg = ctx.createLinearGradient(0, 0, w, h);
            bg.addColorStop(0, '#0d162c');
            bg.addColorStop(0.5, '#090f1e');
            bg.addColorStop(1, '#050914');
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, w, h);

            // Bingkai & garis sirkuit cyan halus
            roundRect2d(ctx, 26, 26, w - 52, h - 52, 42);
            ctx.strokeStyle = 'rgba(34, 211, 238, 0.25)';
            ctx.lineWidth = 2;
            ctx.stroke();

            ctx.strokeStyle = 'rgba(34, 211, 238, 0.25)';
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.moveTo(0, 160);
            ctx.lineTo(140, 160);
            ctx.lineTo(180, 200);
            ctx.moveTo(w, 160);
            ctx.lineTo(w - 140, 160);
            ctx.lineTo(w - 180, 200);
            ctx.stroke();

            ctx.textAlign = 'center';
            ctx.fillStyle = '#22d3ee';
            ctx.font = '800 38px Inter, system-ui, sans-serif';
            ctx.fillText('CONNECT WITH ME', w / 2, 285);

            const qrSize = 460;
            const qrX = (w - qrSize) / 2;
            const qrY = 365;
            roundRect2d(ctx, qrX, qrY, qrSize, qrSize, 40);
            ctx.fillStyle = '#f8fafc';
            ctx.fill();
            ctx.strokeStyle = 'rgba(34, 211, 238, 0.55)';
            ctx.lineWidth = 4;
            ctx.stroke();

            const cell = 36;
            const ox = qrX + 50;
            const oy = qrY + 50;
            function finder(cx, cy, accent) {
              ctx.strokeStyle = '#090f1e';
              ctx.lineWidth = 18;
              roundRect2d(ctx, cx, cy, cell * 3, cell * 3, 14);
              ctx.stroke();
              ctx.fillStyle = accent ? '#0891b2' : '#090f1e';
              roundRect2d(ctx, cx + 28, cy + 28, cell * 1.45, cell * 1.45, 8);
              ctx.fill();
            }
            finder(ox, oy, true);
            finder(ox + cell * 7, oy, false);
            finder(ox, oy + cell * 7, false);

            const dots = [
              [4, 0], [5, 0], [5, 1], [4, 2], [4, 3], [0, 4], [2, 4], [4, 4], [5, 4],
              [6, 4], [8, 4], [9, 4], [1, 5], [4, 5], [7, 5], [8, 5], [3, 6], [5, 6],
              [6, 6], [8, 6], [4, 7], [6, 7], [9, 7], [4, 8], [5, 8], [7, 8], [8, 8],
              [6, 9], [8, 9], [9, 9]
            ];
            dots.forEach(function (pt, idx) {
              ctx.fillStyle = idx % 7 === 0 ? '#0284c7' : '#090f1e';
              roundRect2d(ctx, ox + pt[0] * cell, oy + pt[1] * cell, cell - 6, cell - 6, 6);
              ctx.fill();
            });

            ctx.fillStyle = '#f8fafc';
            ctx.font = '700 40px Inter, system-ui, sans-serif';
            ctx.fillText('Kepala Dept. PSDM • HIMA HKI', w / 2, 965);

            ctx.fillStyle = '#94a3b8';
            ctx.font = '500 34px Inter, system-ui, sans-serif';
            ctx.fillText("STDI Imam Syafi'i Jember", w / 2, 1030);

            ctx.fillStyle = '#22d3ee';
            ctx.font = '700 29px Inter, system-ui, sans-serif';
            ctx.fillText('AI & SYSTEM BUILDER • 2026', w / 2, h - 165);
          }

          function paintStrap(c, image, color) {
            const across = 192;
            const along = image ? Math.max(64, Math.round((image.width / image.height) * across)) : across * 2;
            c.width = across;
            c.height = along;
            const ctx = c.getContext('2d');
            if (!ctx) return along / across;
            ctx.fillStyle = toCss(color, 1);
            ctx.fillRect(0, 0, across, along);
            if (image) {
              try {
                ctx.save();
                ctx.translate(across, 0);
                ctx.rotate(Math.PI / 2);
                ctx.drawImage(image, 0, 0, along, across);
                ctx.restore();
                return along / across;
              } catch (e) {}
            }
            const ink = lum(color) > 0.5 ? [0, 0, 0] : [1, 1, 1];
            ctx.fillStyle = toCss(ink, 0.05);
            for (let y = 0; y < along; y += 4) ctx.fillRect(0, y, across, 1);
            ctx.fillStyle = 'rgba(56, 189, 248, 0.28)';
            for (let y = 0; y < along; y += 14) {
              ctx.fillRect(across * 0.075, y, 2, 8);
              ctx.fillRect(across * 0.925 - 2, y, 2, 8);
            }
            ctx.fillStyle = 'rgba(34, 211, 238, 0.65)';
            for (let y = 6; y < along; y += 26) {
              ctx.fillRect(across * 0.5 - 2, y, 4, 14);
            }
            return along / across;
          }

          function createSimulation() {
            function vectors() {
              return Array.from({ length: JOINTS + 1 }, function () { return new THREE.Vector3(); });
            }
            return {
              nodes: vectors(),
              previous: vectors(),
              velocities: vectors(),
              lengths: new Float64Array(JOINTS),
              impulses: new Float64Array(JOINTS),
              rest: 1,
              anchor: new THREE.Vector3(),
              body: {
                position: new THREE.Vector3(),
                previous: new THREE.Vector3(),
                velocity: new THREE.Vector3(),
                quaternion: new THREE.Quaternion(),
                previousQuaternion: new THREE.Quaternion(),
                angular: new THREE.Vector3(),
                mass: 1,
                inverseInertia: new THREE.Vector3(1, 1, 1),
                hang: new THREE.Vector3()
              },
              grab: null,
              turn: 0,
              twist: 0,
              twistRaw: 0,
              calm: 0
            };
          }

          const scratch = {
            a: new THREE.Vector3(),
            b: new THREE.Vector3(),
            c: new THREE.Vector3(),
            d: new THREE.Vector3(),
            e: new THREE.Vector3(),
            f: new THREE.Vector3(),
            g: new THREE.Vector3(),
            pin: new THREE.Vector3(),
            q: new THREE.Quaternion(),
            r: new THREE.Quaternion()
          };

          function applyInverseInertia(body, vector, out) {
            scratch.r.copy(body.quaternion).invert();
            out.copy(vector).applyQuaternion(scratch.r);
            out.set(out.x * body.inverseInertia.x, out.y * body.inverseInertia.y, out.z * body.inverseInertia.z);
            return out.applyQuaternion(body.quaternion);
          }
          function rotateBody(q, w) {
            const qx = q.x, qy = q.y, qz = q.z, qw = q.w;
            q.x += 0.5 * (w.x * qw + w.y * qz - w.z * qy);
            q.y += 0.5 * (w.y * qw + w.z * qx - w.x * qz);
            q.z += 0.5 * (w.z * qw + w.x * qy - w.y * qx);
            q.w += 0.5 * (-w.x * qx - w.y * qy - w.z * qz);
            q.normalize();
          }
          function bodyWeight(body, r, normal) {
            const rn = scratch.c.crossVectors(r, normal);
            return 1 / body.mass + rn.dot(applyInverseInertia(body, rn, scratch.d));
          }
          function pushBody(body, r, impulse) {
            body.position.addScaledVector(impulse, 1 / body.mass);
            rotateBody(body.quaternion, applyInverseInertia(body, scratch.e.crossVectors(r, impulse), scratch.f));
          }
          function solveSegment(sim, i, h, phys) {
            const nodes = sim.nodes, body = sim.body;
            const a = nodes[i];
            const wa = i === 0 ? 0 : NODE_WEIGHT;
            const last = i === JOINTS - 1;
            const r = scratch.g;
            let b = nodes[i + 1];
            if (last) {
              r.copy(body.hang).applyQuaternion(body.quaternion);
              b = scratch.b.copy(body.position).add(r);
            }
            const delta = scratch.a.subVectors(b, a);
            const length = delta.length();
            const stretch = length - sim.rest;
            if (stretch <= 0 || length < 1e-9) return;
            const normal = delta.divideScalar(length);
            const wb = last ? bodyWeight(body, r, normal) : NODE_WEIGHT;
            const rate = (length - sim.lengths[i]) / h;
            const tension =
              phys.hold * Math.tanh((phys.stiffness * stretch) / phys.hold) +
              phys.spring * stretch +
              phys.bandDamping * Math.max(0, rate);
            const room = tension * h * h - sim.impulses[i];
            if (room <= 0) return;
            const lambda = Math.min(stretch / (wa + wb), room);
            sim.impulses[i] += lambda;
            if (wa) a.addScaledVector(normal, lambda * wa);
            if (last) pushBody(body, r, normal.multiplyScalar(-lambda));
            else b.addScaledVector(normal, -lambda * wb);
          }
          function solvePin(body, grab, target) {
            const r = scratch.g.copy(grab.local).applyQuaternion(body.quaternion);
            const delta = scratch.a.copy(target).sub(body.position).sub(r);
            const distance = delta.length();
            if (distance < 1e-9) return;
            const normal = delta.divideScalar(distance);
            const lambda = distance / bodyWeight(body, r, normal);
            pushBody(body, r, normal.multiplyScalar(lambda));
          }
          function placeHanging(sim, layout, intro) {
            const nodes = sim.nodes, previous = sim.previous, velocities = sim.velocities, body = sim.body, anchor = sim.anchor;
            nodes[0].copy(anchor);
            for (let i = 1; i <= JOINTS; i++) {
              nodes[i].copy(nodes[i - 1]);
              if (intro) nodes[i].x += sim.rest;
              else nodes[i].y -= sim.rest;
            }
            body.quaternion.identity();
            if (intro) body.quaternion.setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI / 2);
            body.hang.set(0, layout.hangY, 0);
            const offset = scratch.a.copy(body.hang).applyQuaternion(body.quaternion);
            body.position.copy(nodes[JOINTS]).sub(offset);
            body.previous.copy(body.position);
            body.previousQuaternion.copy(body.quaternion);
            body.velocity.set(0, 0, 0);
            body.angular.set(0, 0, 0);
            for (let i = 0; i <= JOINTS; i++) {
              previous[i].copy(nodes[i]);
              velocities[i].set(0, 0, 0);
            }
            sim.lengths.fill(sim.rest);
            sim.turn = 0;
            sim.twist = 0;
            sim.twistRaw = 0;
            sim.calm = 0;
          }
          function configureSimulation(sim, layout, length) {
            sim.rest = Math.max(0.25, length) / JOINTS;
            const body = sim.body;
            const t = THICKNESS + BEVEL * 2;
            body.mass = 1;
            body.inverseInertia.set(
              12 / (layout.height * layout.height + t * t),
              12 / (layout.width * layout.width + t * t),
              12 / (layout.width * layout.width + layout.height * layout.height)
            );
            body.hang.set(0, layout.hangY, 0);
          }
          function stepSimulation(sim, dt, phys, elapsed) {
            const steps = Math.max(1, Math.ceil(dt / MAX_STEP - 1e-6));
            const h = dt / steps;
            const nodes = sim.nodes, previous = sim.previous, velocities = sim.velocities, body = sim.body;
            const windX = phys.breeze * (Math.sin(elapsed * 0.53) * 0.7 + Math.sin(elapsed * 1.31 + 1.7) * 0.3) * 3;
            const windZ = phys.breeze * Math.sin(elapsed * 0.37 + 0.6) * 2;
            const grab = sim.grab;
            const pin = scratch.pin;
            const nodeDrag = Math.exp(-phys.nodeDrag * h);
            const linearDrag = Math.exp(-phys.linearDrag * h);
            const angularDrag = Math.exp(-phys.angularDrag * h);

            for (let s = 0; s < steps; s++) {
              for (let i = 1; i < JOINTS; i++) {
                const v = velocities[i];
                v.y -= phys.gravity * h;
                v.x += windX * h;
                v.z += windZ * h;
                previous[i].copy(nodes[i]);
                nodes[i].addScaledVector(v, h);
              }
              body.previous.copy(body.position);
              body.previousQuaternion.copy(body.quaternion);
              const q = body.quaternion;
              if (grab) {
                const turn = scratch.q.copy(grab.rotation).multiply(scratch.r.copy(q).invert());
                if (turn.w < 0) turn.set(-turn.x, -turn.y, -turn.z, -turn.w);
                const torque = scratch.a.set(turn.x, turn.y, turn.z).multiplyScalar(2 * phys.grip);
                torque.addScaledVector(body.angular, -phys.gripDamping);
                body.angular.addScaledVector(applyInverseInertia(body, torque, scratch.b), h);
              }
              const up = scratch.a.set(0, 1, 0).applyQuaternion(q);
              const front = scratch.b.set(-up.x * up.z, -up.y * up.z, 1 - up.z * up.z);
              if (front.lengthSq() > 1e-3) {
                const facing = scratch.d.set(0, 0, 1).applyQuaternion(q);
                const raw = Math.atan2(scratch.e.crossVectors(front, facing).dot(up), front.dot(facing));
                let turned = raw - sim.twistRaw;
                if (turned > Math.PI) turned -= Math.PI * 2;
                else if (turned < -Math.PI) turned += Math.PI * 2;
                sim.twist += turned;
                sim.twistRaw = raw;
              }
              if (!grab) {
                const spin = body.angular.dot(up);
                body.angular.addScaledVector(up, (phys.twist * (sim.turn - sim.twist) - phys.twistDamping * spin) * h);
              }
              body.velocity.y -= phys.gravity * h;
              body.velocity.x += windX * 0.35 * h;
              body.velocity.z += windZ * 0.35 * h;
              body.position.addScaledVector(body.velocity, h);
              rotateBody(body.quaternion, scratch.f.copy(body.angular).multiplyScalar(h));

              sim.impulses.fill(0);
              if (grab) pin.lerpVectors(grab.from, grab.target, (s + 1) / steps);
              for (let iter = 0; iter < ITERATIONS; iter++) {
                for (let i = 0; i < JOINTS; i++) solveSegment(sim, i, h, phys);
                if (grab) solvePin(body, grab, pin);
              }

              for (let i = 1; i < JOINTS; i++) {
                const v = velocities[i].subVectors(nodes[i], previous[i]).divideScalar(h).multiplyScalar(nodeDrag);
                v.multiplyScalar(1 / (1 + phys.nodeAir * v.length() * h));
              }
              body.velocity.subVectors(body.position, body.previous).divideScalar(h);
              const dq = scratch.q.copy(body.previousQuaternion).invert().premultiply(body.quaternion);
              body.angular.set(dq.x, dq.y, dq.z).multiplyScalar((2 / h) * (dq.w < 0 ? -1 : 1));

              const normal = scratch.a.set(0, 0, 1).applyQuaternion(body.quaternion);
              const across = body.velocity.dot(normal);
              const along = scratch.b.copy(body.velocity).addScaledVector(normal, -across);
              along.multiplyScalar(1 / (1 + phys.air * along.length() * h));
              body.velocity
                .copy(along)
                .addScaledVector(normal, across / (1 + phys.broadside * Math.abs(across) * h))
                .multiplyScalar(linearDrag);
              body.angular.multiplyScalar(angularDrag / (1 + phys.spinAir * body.angular.length() * h));
              if (body.velocity.lengthSq() > 3600) body.velocity.setLength(60);
              if (body.angular.lengthSq() > 1600) body.angular.setLength(40);

              nodes[JOINTS].copy(body.hang).applyQuaternion(body.quaternion).add(body.position);
              for (let i = 0; i < JOINTS; i++) sim.lengths[i] = nodes[i].distanceTo(nodes[i + 1]);
            }

            if (grab) grab.from.copy(grab.target);

            let energy = body.velocity.lengthSq() + body.angular.lengthSq() * 0.3;
            for (let i = 1; i < JOINTS; i++) energy += velocities[i].lengthSq() * 0.05;
            sim.calm = energy < 2e-4 ? sim.calm + dt : 0;
          }

          let renderer;
          try {
            renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
          } catch (e) {
            return;
          }
          renderer.setClearColor(0x000000, 0);
          renderer.outputColorSpace = THREE.SRGBColorSpace;
          renderer.toneMapping = THREE.NeutralToneMapping || THREE.ACESFilmicToneMapping;
          renderer.toneMappingExposure = 1;

          const canvas = renderer.domElement;
          canvas.className = 'lanyard-canvas';
          canvas.setAttribute('aria-hidden', 'true');
          container.appendChild(canvas);

          const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
          const scene = new THREE.Scene();
          const environment = buildEnvironment(renderer);
          scene.environment = environment.texture;
          const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 200);
          const keyLight = new THREE.DirectionalLight(0xffffff, 1.6);
          keyLight.position.set(-2.5, 4, 6);
          const fillLight = new THREE.DirectionalLight(0xffffff, 0.35);
          fillLight.position.set(3, -1, 4);
          scene.add(keyLight, fillLight);

          const images = { front: null, back: null, strap: null, portrait: null };
          const frontCanvas = document.createElement('canvas');
          const backCanvas = document.createElement('canvas');
          const strapCanvas = document.createElement('canvas');
          const frontTexture = makeCanvasTexture(frontCanvas, anisotropy);
          const backTexture = makeCanvasTexture(backCanvas, anisotropy);
          const strapTexture = makeCanvasTexture(strapCanvas, anisotropy);
          strapTexture.wrapS = THREE.ClampToEdgeWrapping;
          strapTexture.wrapT = THREE.RepeatWrapping;
          const grain = buildGrainTexture();
          const weave = buildWeaveTexture();

          const foilUniforms = {
            foilStrength: { value: 0 },
            foilAspect: { value: 1.4 },
            foilKey: { value: new THREE.Vector3() },
            foilFill: { value: new THREE.Vector3() },
            foilTop: { value: new THREE.Vector3() }
          };
          function injectFoil(shader) {
            Object.assign(shader.uniforms, foilUniforms);
            shader.vertexShader = shader.vertexShader
              .replace('#include <common>', '#include <common>\n' + FOIL_VERTEX_HEAD)
              .replace('#include <project_vertex>', '#include <project_vertex>\n' + FOIL_VERTEX_BODY);
            shader.fragmentShader = shader.fragmentShader
              .replace('#include <common>', '#include <common>\n' + FOIL_FRAGMENT_HEAD)
              .replace('#include <opaque_fragment>', FOIL_FRAGMENT_BODY + '\n#include <opaque_fragment>');
          }

          const frontMaterial = new THREE.MeshPhysicalMaterial({
            map: frontTexture,
            normalMap: grain,
            normalScale: new THREE.Vector2(0.06, 0.06)
          });
          const backMaterial = new THREE.MeshPhysicalMaterial({
            map: backTexture,
            normalMap: grain,
            normalScale: new THREE.Vector2(0.06, 0.06)
          });
          frontMaterial.onBeforeCompile = injectFoil;
          backMaterial.onBeforeCompile = injectFoil;

          const edgeMaterial = new THREE.MeshPhysicalMaterial();
          const metalMaterial = new THREE.MeshStandardMaterial({ metalness: 1 });
          const bandMaterial = new THREE.MeshPhysicalMaterial({
            map: strapTexture,
            normalMap: weave,
            normalScale: new THREE.Vector2(0.7, 0.7),
            roughness: 0.68,
            sheen: 1,
            sheenRoughness: 0.42,
            sheenColor: new THREE.Color(0.32, 0.32, 0.34),
            side: THREE.DoubleSide
          });

          const cardGroup = new THREE.Group();
          const bodyMesh = new THREE.Mesh(undefined, edgeMaterial);
          const frontMesh = new THREE.Mesh(undefined, frontMaterial);
          const backMesh = new THREE.Mesh(undefined, backMaterial);
          const ring = new THREE.Mesh(new THREE.TorusGeometry(RING_RADIUS, RING_TUBE, 18, 72), metalMaterial);
          ring.rotation.y = Math.PI / 2 - 0.7;
          cardGroup.add(bodyMesh, frontMesh, backMesh, ring);
          scene.add(cardGroup);

          const bandGeometry = buildBandGeometry(SAMPLES);
          const band = new THREE.Mesh(bandGeometry, bandMaterial);
          band.frustumCulled = false;
          scene.add(band);

          const clampGroup = new THREE.Group();
          const clampMesh = new THREE.Mesh(buildClampGeometry(STRAP_WIDTH), metalMaterial);
          clampMesh.position.y = EYELET_RADIUS + CLAMP_BODY / 2 - 0.004;
          const eyelet = new THREE.Mesh(new THREE.TorusGeometry(EYELET_RADIUS, 0.0105, 14, 40), metalMaterial);
          clampGroup.add(clampMesh, eyelet);
          scene.add(clampGroup);

          const sim = createSimulation();
          const controls = [];
          const mouth = new THREE.Vector3();
          const tuck = new THREE.Vector3();
          const curve = new THREE.CatmullRomCurve3(controls, false, 'centripetal');
          const view = { width: 1, height: 1 };
          let layout = cardLayout(LANYARD_OPTIONS.orientation, LANYARD_OPTIONS.cornerRadius);
          let strapScale = STRAP_WIDTH * clampNum(LANYARD_OPTIONS.strapWidth, 0.4, 2);
          let tileRatio = 2;
          let raf = 0;
          let last = performance.now();
          let elapsedTime = 0;
          let visible = true;
          let hovering = false;
          let press = null;
          let activePointerId = null;
          let suppressClickUntil = 0;
          let hasDroppedAfterPreload = false;

          const points = Array.from({ length: SAMPLES }, function () { return new THREE.Vector3(); });
          const sides = Array.from({ length: SAMPLES }, function () { return new THREE.Vector3(); });
          const bends = BAND_BEND.map(function (angle) { return [Math.cos(angle), Math.sin(angle)]; });
          const work = {
            tangent: new THREE.Vector3(),
            toCamera: new THREE.Vector3(),
            basis: new THREE.Matrix4(),
            up: new THREE.Vector3(),
            across: new THREE.Vector3(),
            facing: new THREE.Vector3(),
            end: new THREE.Vector3()
          };

          function updateBand() {
            const hang = sim.nodes[JOINTS];
            const reach = EYELET_RADIUS + CLAMP_BODY + 0.05;
            let guide = JOINTS - 1;
            while (guide > 0 && sim.nodes[guide].distanceTo(hang) < reach * 1.1) guide--;
            const axis = work.up.subVectors(sim.nodes[guide], hang);
            if (axis.lengthSq() < 1e-8) axis.set(0, 1, 0).applyQuaternion(sim.body.quaternion);
            axis.normalize();
            mouth.copy(hang).addScaledVector(axis, reach);
            tuck.copy(hang).addScaledVector(axis, EYELET_RADIUS + CLAMP_BODY * 0.35);
            controls.length = 0;
            for (let i = 0; i <= guide; i++) controls.push(sim.nodes[i]);
            controls.push(mouth, tuck);
            curve.updateArcLengths();
            for (let i = 0; i < SAMPLES; i++) curve.getPointAt(i / (SAMPLES - 1), points[i]);
            const length = curve.getLength();
            const held = 1 - mouth.distanceTo(tuck) / Math.max(length, 0.001);
            const position = bandGeometry.getAttribute('position');
            const normal = bandGeometry.getAttribute('normal');
            const uv = bandGeometry.getAttribute('uv');
            const columns = BAND_COLUMNS.length;
            const restLength = sim.rest * JOINTS;
            const repeats = restLength / (strapScale * tileRatio);
            const width = strapScale / Math.pow(Math.max(1, length / Math.max(restLength, 0.001)), 0.35);
            const tangent = work.tangent, toCamera = work.toCamera, across = work.across, facing = work.facing;
            for (let i = 0; i < SAMPLES; i++) {
              tangent.subVectors(points[Math.min(SAMPLES - 1, i + 1)], points[Math.max(0, i - 1)]);
              if (tangent.lengthSq() < 1e-12) tangent.set(0, -1, 0);
              tangent.normalize();
              toCamera.subVectors(camera.position, points[i]).normalize();
              const side = sides[i].crossVectors(toCamera, tangent);
              if (side.lengthSq() < 1e-10) side.copy(i > 0 ? sides[i - 1] : scratch.a.set(1, 0, 0));
              side.normalize();
              if (i > 0 && side.dot(sides[i - 1]) < 0) side.negate();
              const angle = -sim.twist * Math.pow(Math.min(1, i / (SAMPLES - 1) / held), 1.3);
              facing.crossVectors(tangent, side);
              across.copy(side).multiplyScalar(Math.cos(angle)).addScaledVector(facing, Math.sin(angle));
              facing.crossVectors(tangent, across);
              const p = points[i];
              const v = (1 - i / (SAMPLES - 1)) * repeats;
              for (let c = 0; c < columns; c++) {
                const k = i * columns + c;
                const offset = (BAND_COLUMNS[c] - 0.5) * width;
                const bendPair = bends[c];
                position.setXYZ(k, p.x + across.x * offset, p.y + across.y * offset, p.z + across.z * offset);
                normal.setXYZ(
                  k,
                  facing.x * bendPair[0] + across.x * bendPair[1],
                  facing.y * bendPair[0] + across.y * bendPair[1],
                  facing.z * bendPair[0] + across.z * bendPair[1]
                );
                uv.setXY(k, BAND_COLUMNS[c], v);
              }
            }
            work.end.copy(across);
            position.needsUpdate = true;
            normal.needsUpdate = true;
            uv.needsUpdate = true;

            across.copy(work.end).addScaledVector(axis, -work.end.dot(axis)).normalize();
            facing.crossVectors(across, axis).normalize();
            work.basis.makeBasis(across, axis, facing);
            clampGroup.quaternion.setFromRotationMatrix(work.basis);
            clampGroup.position.copy(hang);
          }

          function renderScene() {
            cardGroup.position.copy(sim.body.position);
            cardGroup.quaternion.copy(sim.body.quaternion);
            updateBand();
            renderer.render(scene, camera);
          }

          function getPhysics() {
            const gVal = 40 * clampNum(LANYARD_OPTIONS.gravity, 0, 3);
            const weight = Math.max(gVal, 20);
            const springy = clampNum(LANYARD_OPTIONS.elasticity, 0, 1);
            const settle = clampNum(LANYARD_OPTIONS.damping, 0, 1);
            return {
              gravity: gVal,
              hold: weight * mixNum(2.2, 5.5, springy),
              stiffness: weight * 10 * JOINTS,
              spring: weight * mixNum(0.1, 0.4, springy) * JOINTS,
              bandDamping: weight * mixNum(0.3, 0.08, springy) * JOINTS,
              linearDrag: 0.25 * Math.pow(16, settle),
              angularDrag: 0.5 * Math.pow(12, settle),
              air: 0.15,
              broadside: 0.5,
              spinAir: 0.03,
              nodeDrag: 2,
              nodeAir: 0.2,
              twist: 30,
              twistDamping: 3,
              grip: 40,
              gripDamping: 6,
              breeze: clampNum(LANYARD_OPTIONS.breeze, 0, 1)
            };
          }

          function tick(now) {
            raf = 0;
            const dt = Math.min(1 / 30, Math.max(1 / 240, (now - last) / 1000));
            last = now;
            elapsedTime += dt;

            const preloading = document.body.classList.contains('is-preloading');
            if (preloading) {
              hasDroppedAfterPreload = false;
              placeHanging(sim, layout, LANYARD_OPTIONS.intro);
              renderScene();
              if (visible) raf = requestAnimationFrame(tick);
              return;
            }
            if (!hasDroppedAfterPreload) {
              hasDroppedAfterPreload = true;
              if (LANYARD_OPTIONS.intro) placeHanging(sim, layout, true);
            }

            const current = getPhysics();
            stepSimulation(sim, dt, current, elapsedTime);
            const body = sim.body;
            if (!Number.isFinite(body.position.x + body.position.y + body.position.z + body.quaternion.w)) {
              sim.grab = null;
              placeHanging(sim, layout, false);
            }
            renderScene();
            const resting = sim.calm > 1.2 && !sim.grab && current.breeze === 0;
            if (visible && !resting) raf = requestAnimationFrame(tick);
          }

          function start() {
            if (raf || !visible) return;
            sim.calm = 0;
            last = performance.now();
            raf = requestAnimationFrame(tick);
          }

          function paintAllFaces() {
            const color = parseColor(LANYARD_OPTIONS.cardColor, [1, 1, 1]);
            const w = FACE_WIDTH;
            const h = Math.round((FACE_WIDTH * layout.height) / layout.width);
            if (frontCanvas.width !== w || frontCanvas.height !== h) {
              frontCanvas.width = w;
              frontCanvas.height = h;
              backCanvas.width = w;
              backCanvas.height = h;
              frontTexture.dispose();
              backTexture.dispose();
            }
            paintFrontCard(frontCanvas, images.front, images.portrait, color, LANYARD_OPTIONS.imageFit);
            paintBackCard(backCanvas, images.back, color, LANYARD_OPTIONS.imageFit);
            frontTexture.needsUpdate = true;
            backTexture.needsUpdate = true;
            start();
          }

          function repaintStrap() {
            tileRatio = paintStrap(strapCanvas, images.strap, parseColor(LANYARD_OPTIONS.strapColor, [0.07, 0.07, 0.07]));
            weave.repeat.set(2, 2 * tileRatio);
            strapTexture.dispose();
            strapTexture.needsUpdate = true;
            start();
          }

          const cardGeo = buildCardGeometry(layout);
          bodyMesh.geometry = cardGeo.body;
          frontMesh.geometry = cardGeo.face;
          backMesh.geometry = cardGeo.face.clone();
          frontMesh.position.z = THICKNESS / 2 + BEVEL + 0.0006;
          backMesh.rotation.y = Math.PI;
          backMesh.position.z = -(THICKNESS / 2 + BEVEL + 0.0006);
          ring.position.set(0, layout.ringY, 0);

          const fin = FINISHES[LANYARD_OPTIONS.finish] || FINISHES.glossy;
          const cardRgb = parseColor(LANYARD_OPTIONS.cardColor, [1, 1, 1]);
          [frontMaterial, backMaterial].forEach(function (mat) {
            mat.roughness = fin.roughness;
            mat.metalness = fin.metalness;
            mat.clearcoat = fin.clearcoat;
            mat.clearcoatRoughness = fin.clearcoatRoughness;
            mat.anisotropy = fin.anisotropy;
          });
          foilUniforms.foilStrength.value = fin.foil;
          foilUniforms.foilAspect.value = layout.height / layout.width;
          edgeMaterial.color.setRGB(cardRgb[0] * 0.92, cardRgb[1] * 0.92, cardRgb[2] * 0.92, THREE.SRGBColorSpace);
          edgeMaterial.roughness = Math.min(fin.roughness, 0.35);
          edgeMaterial.metalness = fin.metalness;
          edgeMaterial.clearcoat = 1;
          edgeMaterial.clearcoatRoughness = 0.08;

          const metalLook = METALS[LANYARD_OPTIONS.metal] || METALS.silver;
          metalMaterial.color.set(metalLook.color);
          metalMaterial.roughness = metalLook.roughness;
          clampMesh.geometry.dispose();
          clampMesh.geometry = buildClampGeometry(strapScale);

          // Atur ukuran kanvas: penuh seluruh Hero di desktop, penuh lebar layar pada slot kartu di HP
          function syncOverlayBox() {
            const isMobile = window.innerWidth <= 900;
            if (isMobile && heroEl && widgetCard) {
              const heroRect = heroEl.getBoundingClientRect();
              const slotRect = widgetCard.getBoundingClientRect();
              const topOffset = Math.max(0, slotRect.top - heroRect.top - 12);
              const boxH = Math.max(440, slotRect.height + 24);
              container.style.top = topOffset.toFixed(1) + 'px';
              container.style.height = boxH.toFixed(1) + 'px';
              container.style.bottom = 'auto';
            } else {
              container.style.top = '0px';
              container.style.bottom = '0px';
              container.style.height = '100%';
            }
          }

          function frameView() {
            const isMobile = window.innerWidth <= 900;
            const aspect = view.width / view.height;
            const targetCardPx = isMobile
              ? clampNum(view.height * 0.58, 230, 310)
              : clampNum(view.height * 0.45, 290, 360);
            const effSize = clampNum(targetCardPx / Math.max(1, view.height), 0.32, 0.68);
            let viewHeight = layout.height / effSize;
            const minimumWidth = layout.width / 0.72;
            if (viewHeight * aspect < minimumWidth) viewHeight = minimumWidth / aspect;
            const viewWidth = viewHeight * aspect;

            camera.aspect = aspect;
            camera.position.set(0, 0, viewHeight / 2 / Math.tan((FOV * Math.PI) / 360));
            camera.lookAt(0, 0, 0);
            camera.updateProjectionMatrix();
            camera.updateMatrixWorld();

            foilUniforms.foilKey.value.set(-2.5, 4, 6).normalize().transformDirection(camera.matrixWorldInverse);
            foilUniforms.foilFill.value.set(3, -1, 4).normalize().transformDirection(camera.matrixWorldInverse);
            foilUniforms.foilTop.value.set(0.5, 4.5, 8).normalize().transformDirection(camera.matrixWorldInverse);

            let anchorRatioX = isMobile ? 0.5 : 0.74;
            let slotCenterRatioY = isMobile ? 0.56 : 0.54;
            const contRect = container.getBoundingClientRect();
            const slotRect = widgetCard.getBoundingClientRect();

            if (!isMobile && contRect.width > 100 && slotRect.width > 40) {
              anchorRatioX = clampNum(
                (slotRect.left + slotRect.width * 0.5 - contRect.left) / contRect.width,
                0.56,
                0.84
              );
              if (contRect.height > 100 && slotRect.height > 40) {
                slotCenterRatioY = clampNum(
                  (slotRect.top + slotRect.height * 0.5 - contRect.top) / contRect.height,
                  0.4,
                  0.66
                );
              }
            }

            const anchorX = (anchorRatioX - 0.5) * viewWidth;
            const anchorY = viewHeight / 2 + 0.35; // Nyambung melewati tepi atas layar
            const cardCenterY = (0.5 - slotCenterRatioY) * viewHeight;
            const cardTop = cardCenterY + layout.height / 2;
            const hangTop = cardTop + (layout.hangY - layout.height / 2);

            sim.anchor.set(anchorX, anchorY, 0);
            configureSimulation(sim, layout, anchorY - hangTop);
            sim.nodes[0].copy(sim.anchor);
            sim.previous[0].copy(sim.anchor);
          }

          const portraitSrc = (SITE_CONFIG && SITE_CONFIG.photos && SITE_CONFIG.photos.portraitFront) || '';
          Promise.all([
            loadImg(LANYARD_OPTIONS.frontImage),
            loadImg(LANYARD_OPTIONS.backImage),
            loadImg(LANYARD_OPTIONS.strapImage),
            loadImg(portraitSrc)
          ]).then(function (res) {
            images.front = res[0];
            images.back = res[1];
            images.strap = res[2];
            images.portrait = res[3];
            paintAllFaces();
            repaintStrap();
          });

          // Interaksi tembus-klik: area di luar kartu tetap bisa klik tombol Hero, badan kartu bebas ditarik
          const raycaster = new THREE.Raycaster();
          const pointer = new THREE.Vector2();

          function isBlockedUi(target) {
            return !!(
              target &&
              target.closest &&
              target.closest('#floating-nav, .floating-nav, header, nav, #project-modal, #preloader')
            );
          }

          function toPointer(clientX, clientY) {
            const rect = canvas.getBoundingClientRect();
            if (!rect.width || !rect.height) return false;
            const inside =
              clientX >= rect.left &&
              clientX <= rect.right &&
              clientY >= rect.top &&
              clientY <= rect.bottom;
            pointer.set(
              ((clientX - rect.left) / rect.width) * 2 - 1,
              -((clientY - rect.top) / rect.height) * 2 + 1
            );
            raycaster.setFromCamera(pointer, camera);
            return inside;
          }

          function pickCard() {
            cardGroup.updateMatrixWorld();
            const hits = raycaster.intersectObjects([bodyMesh, frontMesh, backMesh], false);
            return hits[0] || null;
          }

          function flip(point) {
            const body = sim.body;
            const up = scratch.a.set(0, 1, 0).applyQuaternion(body.quaternion);
            let direction = sim.turn > 0 ? -1 : 1;
            if (sim.turn === 0) {
              const away = scratch.c.subVectors(point, camera.position).normalize();
              direction = scratch.b.subVectors(point, body.position).cross(away).dot(up) < 0 ? -1 : 1;
            }
            sim.turn = sim.turn === 0 ? Math.PI * direction : 0;
            body.angular.addScaledVector(up, FLIP_SPIN * direction);
          }

          window.addEventListener(
            'pointerdown',
            function (ev) {
              if (!LANYARD_OPTIONS.interactive || ev.button > 0) return;
              if (isBlockedUi(ev.target)) return;
              if (!toPointer(ev.clientX, ev.clientY)) return;
              const hit = pickCard();
              if (!hit) return;

              activePointerId = ev.pointerId;
              sim.grab = {
                local: hit.point.clone().sub(sim.body.position).applyQuaternion(sim.body.quaternion.clone().invert()),
                rotation: sim.body.quaternion.clone(),
                reach: hit.distance,
                from: hit.point.clone(),
                target: hit.point.clone()
              };
              press = { x: ev.clientX, y: ev.clientY, time: performance.now(), point: hit.point.clone() };
              suppressClickUntil = performance.now() + 600;
              document.body.classList.add('is-lanyard-grabbing');
              ev.preventDefault();
              ev.stopPropagation();
              start();
            },
            true
          );

          window.addEventListener(
            'click',
            function (ev) {
              if (performance.now() < suppressClickUntil) {
                ev.preventDefault();
                ev.stopPropagation();
                suppressClickUntil = 0;
              }
            },
            true
          );

          window.addEventListener('pointermove', function (ev) {
            if (!LANYARD_OPTIONS.interactive) return;
            if (sim.grab) {
              if (activePointerId !== null && ev.pointerId !== activePointerId) return;
              toPointer(ev.clientX, ev.clientY);
              if (press && Math.hypot(ev.clientX - press.x, ev.clientY - press.y) > 6) press = null;
              raycaster.ray.at(sim.grab.reach, sim.grab.target);
              start();
              return;
            }
            if (ev.pointerType === 'touch') return;
            if (isBlockedUi(ev.target) || !toPointer(ev.clientX, ev.clientY)) {
              if (hovering) {
                hovering = false;
                document.body.classList.remove('is-lanyard-hover');
              }
              return;
            }
            const nowHover = !!pickCard();
            if (nowHover !== hovering) {
              hovering = nowHover;
              document.body.classList.toggle('is-lanyard-hover', hovering);
            }
          });

          function onPointerUp(ev) {
            if (!sim.grab) return;
            if (activePointerId !== null && ev.pointerId !== undefined && ev.pointerId !== activePointerId) return;
            sim.grab = null;
            activePointerId = null;
            if (press && ev.type === 'pointerup' && performance.now() - press.time < 450) {
              flip(press.point);
            }
            press = null;
            suppressClickUntil = performance.now() + 80;
            document.body.classList.remove('is-lanyard-grabbing');
            start();
          }

          window.addEventListener('pointerup', onPointerUp);
          window.addEventListener('pointercancel', onPointerUp);

          window.addEventListener(
            'touchstart',
            function (ev) {
              if (!LANYARD_OPTIONS.interactive || ev.touches.length !== 1) return;
              if (isBlockedUi(ev.target)) return;
              const t = ev.touches[0];
              if (!toPointer(t.clientX, t.clientY)) return;
              if (pickCard()) ev.preventDefault();
            },
            { passive: false }
          );

          let placedOnce = false;
          function resize3d() {
            syncOverlayBox();
            view.width = Math.max(1, container.clientWidth || window.innerWidth);
            view.height = Math.max(1, container.clientHeight || 640);
            renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
            renderer.setSize(view.width, view.height, false);
            frameView();
            if (!placedOnce) {
              placeHanging(sim, layout, LANYARD_OPTIONS.intro);
              placedOnce = true;
            }
            paintAllFaces();
            repaintStrap();
            renderScene();
            start();
          }

          if (typeof ResizeObserver === 'function') {
            const ro = new ResizeObserver(resize3d);
            if (heroEl) ro.observe(heroEl);
            ro.observe(widgetCard);
          } else {
            window.addEventListener('resize', resize3d, { passive: true });
          }

          if (typeof IntersectionObserver === 'function') {
            const io = new IntersectionObserver(function (entries) {
              if (entries[0]) {
                visible = entries[0].isIntersecting;
                if (visible) start();
              }
            });
            io.observe(container);
          }

          document.addEventListener('visibilitychange', function () {
            if (!document.hidden) start();
          });

          resize3d();
        }

        if (window.THREE) {
          bootLanyard3D();
        } else {
          window.addEventListener('three:ready', bootLanyard3D, { once: true });
        }
      }
    }
  }

  /* ABOUT ME + REVEAL 2 FOTO + EDU/VALUES + KEPEMIMPINAN + GLARE CARDS */
  function renderAbout(data) {
    document.getElementById('about-greet').textContent = data.about.greet;
    document.getElementById('about-name').textContent = data.about.name;
    document.getElementById('about-role-note').textContent = data.about.roleNote;
    document.getElementById('about-bio').textContent = data.about.bio;
    document.getElementById('reveal-hint').textContent = data.about.revealHint;

    renderTwoLayerPortrait(data);
    initPhotoRevealInteraction();

    const valuesHtml = data.about.values
      .map(function (v) {
        return (
          '<div class="value-mini-card">' +
            '<strong>' + escapeHtml(v.title) + '</strong>' +
            '<span>' + formatText(v.desc) + '</span>' +
          '</div>'
        );
      })
      .join('');

    const fallbackEduCodes = ['S1', 'MA', 'SMP'];
    const eduLevels = Array.isArray(data.about.education.levels) ? data.about.education.levels : [];
    const constellationNodesHtml = eduLevels
      .map(function (edu, idx) {
        const shortCode = fallbackEduCodes[idx] || String(idx + 1);
        return (
          '<article class="edu-tl-item' + (edu.current ? ' is-current' : '') + '">' +
            '<div class="edu-tl-year-col">' +
              '<span class="edu-tl-year">' + formatText(edu.year) + '</span>' +
            '</div>' +
            '<div class="edu-tl-axis" aria-hidden="true">' +
              '<span class="edu-tl-dot"></span>' +
              '<span class="edu-tl-line"></span>' +
            '</div>' +
            '<div class="edu-tl-content">' +
              '<div class="edu-tl-head">' +
                '<div class="edu-tl-logo" id="edu-logo-slot-' + idx + '" aria-hidden="true">' +
                  '<span class="edu-tl-logo-fallback">' + escapeHtml(shortCode) + '</span>' +
                '</div>' +
                '<h4 class="edu-tl-school">' + formatText(edu.school) + '</h4>' +
              '</div>' +
              '<p class="edu-tl-level">' + escapeHtml(edu.level) + '</p>' +
              '<p class="edu-tl-detail">' + formatText(edu.detail) + '</p>' +
            '</div>' +
          '</article>'
        );
      })
      .join('');

    document.getElementById('edu-values-col').innerHTML =
      '<div class="edu-clean-timeline" id="edu-constellation">' +
        constellationNodesHtml +
      '</div>';

      // Muat logo tiap sekolah (cek properti edu.logo di data.js atau file bawaan di folder images/)
    const defaultEduLogos = [
      'images/logo-kuliah.png',
      'images/logo-ma.png',
      'images/logo-smp.png'
    ];

    eduLevels.forEach(function (edu, idx) {
      const slot = document.getElementById('edu-logo-slot-' + idx);
      if (!slot) return;
      const logoSrc = edu.logo || defaultEduLogos[idx];
      if (!logoSrc) return;

      const img = new Image();
      img.alt = edu.school || 'Logo Sekolah';
      img.addEventListener('load', function () {
        slot.innerHTML = '';
        slot.classList.add('has-logo');
        slot.appendChild(img);
      });
      img.src = logoSrc;
    });

      // Interaksi buka-tutup strip editorial momen kepemimpinan
    (function setupEditorialMoment() {
      const box = document.getElementById('editorial-moment');
      const btn = document.getElementById('editorial-moment-btn');
      const label = document.getElementById('editorial-action-label');
      if (!box || !btn) return;

      btn.addEventListener('click', function () {
        const isOpen = box.classList.toggle('is-open');
        btn.setAttribute('aria-expanded', String(isOpen));
        if (label) {
          if (currentLang === 'id') {
            label.textContent = isOpen ? 'Tutup catatan' : 'Baca kisah di balik layar';
          } else {
            label.textContent = isOpen ? 'Close story' : 'Read the behind-the-scenes story';
          }
        }
      });
    })();

    // Gambar garis konstelasi yang menghubungkan 3 bintang & menyala saat disorot
    (function setupEduConstellation() {
      const wrap = document.getElementById('edu-constellation');
      const svg = document.getElementById('constellation-svg');
      if (!wrap || !svg) return;

      const nodes = Array.prototype.slice.call(wrap.querySelectorAll('.constellation-node'));
      let activeIdx = 0;

      function drawConstellation() {
        const box = wrap.getBoundingClientRect();
        if (box.width < 10 || nodes.length < 2) return;

        const pts = nodes.map(function (node) {
          const anchor = node.querySelector('.star-anchor');
          const r = anchor.getBoundingClientRect();
          return {
            x: r.left - box.left + r.width / 2,
            y: r.top - box.top + r.height / 2
          };
        });

        svg.setAttribute('viewBox', '0 0 ' + box.width.toFixed(1) + ' ' + box.height.toFixed(1));

        let linesHtml =
          '<defs>' +
            '<linearGradient id="constellationGrad" x1="0%" y1="0%" x2="0%" y2="100%">' +
              '<stop offset="0%" stop-color="#10b981" />' +
              '<stop offset="55%" stop-color="#f2d472" />' +
              '<stop offset="100%" stop-color="#d4af37" />' +
            '</linearGradient>' +
          '</defs>';

        // Garis cabang kecil & bintang mikro sebagai hiasan konstelasi
        pts.forEach(function (pt, idx) {
          const offsetX = idx % 2 === 0 ? -16 : 18;
          const offsetY = idx === 0 ? -12 : 14;
          linesHtml +=
            '<line class="constellation-branch" x1="' + pt.x.toFixed(1) + '" y1="' + pt.y.toFixed(1) + '" x2="' + (pt.x + offsetX).toFixed(1) + '" y2="' + (pt.y + offsetY).toFixed(1) + '" />' +
            '<circle class="constellation-microdot" cx="' + (pt.x + offsetX).toFixed(1) + '" cy="' + (pt.y + offsetY).toFixed(1) + '" r="1.8" />';
        });

        // Garis dasar penghubung antar bintang + sorotan menyala pada bintang aktif
        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[i];
          const b = pts[i + 1];
          const isLit = i === activeIdx || i + 1 === activeIdx;

          linesHtml +=
            '<line class="constellation-line-base" x1="' + a.x.toFixed(1) + '" y1="' + a.y.toFixed(1) + '" x2="' + b.x.toFixed(1) + '" y2="' + b.y.toFixed(1) + '" />' +
            '<line class="constellation-line-glow" style="opacity:' + (isLit ? '1' : '0.28') + ';" x1="' + a.x.toFixed(1) + '" y1="' + a.y.toFixed(1) + '" x2="' + b.x.toFixed(1) + '" y2="' + b.y.toFixed(1) + '" />';

          if (isLit) {
            linesHtml +=
              '<line class="constellation-line-flow" x1="' + a.x.toFixed(1) + '" y1="' + a.y.toFixed(1) + '" x2="' + b.x.toFixed(1) + '" y2="' + b.y.toFixed(1) + '" />';
          }
        }

        svg.innerHTML = linesHtml;
      }

      function setActive(idx) {
        activeIdx = idx;
        nodes.forEach(function (n, i) {
          n.classList.toggle('is-active', i === idx);
        });
        drawConstellation();
      }

      nodes.forEach(function (node, idx) {
        node.addEventListener('mouseenter', function () { setActive(idx); });
        node.addEventListener('focus', function () { setActive(idx); });
        node.addEventListener('click', function () { setActive(idx); });
      });

      if (window._eduConstellationResize) {
        window.removeEventListener('resize', window._eduConstellationResize);
      }
      window._eduConstellationResize = drawConstellation;
      window.addEventListener('resize', drawConstellation, { passive: true });

      requestAnimationFrame(drawConstellation);
      setTimeout(drawConstellation, 350);
    })();

    const fallbackExpCodes = ['PK', 'HKI', 'BEM', 'UKM'];
    const defaultExpLogos = [
      'images/logo-pkkmb.png',
      'images/logo-himahki.png',
      'images/logo-bem.png',
      'images/logo-ukm.png'
    ];

    document.getElementById('leadership-scroll-col').innerHTML = data.leadership
      .map(function (item, idx) {
        const periodText = item.period || item.year || '';
        const roleText = item.role || item.title || '';
        const orgText = item.org || item.organization || '';
        const descText = item.desc || item.summary || '';
        const descLabel = item.descLabel || '';
        const challengeLabel = item.challengeLabel || data.labels.challengePrefix;
        const resultLabel = item.resultLabel || data.labels.resultPrefix;
        const shortCode = item.logoCode || fallbackExpCodes[idx] || String(idx + 1);

        let challengeHtml = '';
        if (Array.isArray(item.challenge) && item.challenge.length) {
          challengeHtml =
            '<div class="exp-tl-challenge">' +
              '<strong>' + escapeHtml(challengeLabel) + '</strong>' +
              '<ul style="margin:0.35rem 0 0;padding-left:1.15rem;display:flex;flex-direction:column;gap:0.25rem;">' +
                item.challenge
                  .map(function (pt) {
                    return '<li>' + formatText(pt) + '</li>';
                  })
                  .join('') +
              '</ul>' +
            '</div>';
        } else if (item.challenge) {
          challengeHtml =
            '<div class="exp-tl-challenge"><strong>' + escapeHtml(challengeLabel) + '</strong> ' + formatText(item.challenge) + '</div>';
        }

        const resultHtml = item.result
          ? '<div' + (challengeHtml ? ' style="margin-top:0.5rem;"' : '') + '><strong>' + escapeHtml(resultLabel) + '</strong> ' + formatText(item.result) + '</div>'
          : '';

        return (
          '<article class="exp-tl-item">' +
            '<div class="edu-tl-year-col">' +
              '<span class="edu-tl-year">' + formatText(periodText) + '</span>' +
            '</div>' +
            '<div class="edu-tl-axis" aria-hidden="true">' +
              '<span class="edu-tl-dot"></span>' +
              '<span class="edu-tl-line"></span>' +
            '</div>' +
            '<div class="edu-tl-content">' +
              '<div class="edu-tl-head">' +
                '<div class="edu-tl-logo" id="exp-logo-slot-' + idx + '" aria-hidden="true">' +
                  '<span class="edu-tl-logo-fallback">' + escapeHtml(shortCode) + '</span>' +
                '</div>' +
                '<div style="min-width:0;">' +
                  '<h4 class="exp-tl-role" style="margin:0;">' + formatText(roleText) + '</h4>' +
                  (orgText ? '<p class="exp-tl-org" style="margin:0.18rem 0 0;">' + formatText(orgText) + '</p>' : '') +
                '</div>' +
              '</div>' +
              (descText
                ? '<p class="exp-tl-desc">' +
                    (descLabel ? '<strong>' + escapeHtml(descLabel) + '</strong> ' : '') +
                    formatText(descText) +
                  '</p>'
                : '') +
              (challengeHtml || resultHtml
                ? '<div class="exp-tl-outcome">' +
                    challengeHtml +
                    resultHtml +
                  '</div>'
                : '') +
            '</div>' +
          '</article>'
        );
      })
      .join('');

    data.leadership.forEach(function (item, idx) {
      const slot = document.getElementById('exp-logo-slot-' + idx);
      if (!slot) return;
      const logoSrc = item.logo || defaultExpLogos[idx];
      if (!logoSrc) return;

      const img = new Image();
      img.alt = item.org || item.role || 'Logo Organisasi';
      img.addEventListener('load', function () {
        slot.innerHTML = '';
        slot.classList.add('has-logo');
        slot.appendChild(img);
      });
      img.src = logoSrc;
    });

    const glareGrid = document.getElementById('glare-stats-grid');
    if (glareGrid) {
      if (typeof window._cleanupSpotlightStats === 'function') {
        window._cleanupSpotlightStats();
        window._cleanupSpotlightStats = null;
      }

      const isIndo = currentLang === 'id';
      const rawGlare = Array.isArray(data.glareStats) ? data.glareStats.slice() : [];
      const hasCertStat = rawGlare.some(function (c) {
        return c && c.targetTab === 'certificates';
      });

      if (!hasCertStat) {
        const certCount = getNormalizedCertificates(data).length;
        const certCard = {
          icon: '',
          number: String(certCount),
          label: isIndo ? 'Sertifikasi' : 'Certifications',
          desc: isIndo ? 'Sertifikat resmi, pelatihan & prestasi' : 'Verified courses, badges & credentials',
          targetTab: 'certificates'
        };

        const skillsIdx = rawGlare.findIndex(function (c) {
          return c && c.targetTab === 'skills';
        });
        if (skillsIdx >= 0) {
          rawGlare.splice(skillsIdx, 0, certCard);
        } else {
          rawGlare.push(certCard);
        }
      }

      const cardMeta = {
        projects: {
          titleId: 'Proyek Digital',
          titleEn: 'Digital Projects',
          tagsId: ['Web App', 'Otomasi'],
          tagsEn: ['Web App', 'Automation'],
          ctaId: 'Lihat Proyek',
          ctaEn: 'View Projects'
        },
        committee: {
          titleId: 'Kepanitiaan',
          titleEn: 'Committees',
          tagsId: ['PSDM', 'Event'],
          tagsEn: ['PSDM', 'Events'],
          ctaId: 'Lihat Kepanitiaan',
          ctaEn: 'View Committees'
        },
        certificates: {
          titleId: 'Sertifikasi',
          titleEn: 'Certifications',
          tagsId: ['AI & Tech', 'Kredensial'],
          tagsEn: ['AI & Tech', 'Credentials'],
          ctaId: 'Lihat Sertifikasi',
          ctaEn: 'View Certificates'
        },
        skills: {
          titleId: 'Kemampuan & Alat',
          titleEn: 'Skills & Tools',
          tagsId: ['Tools', 'Workflow'],
          tagsEn: ['Tools', 'Workflow'],
          ctaId: 'Lihat Kemampuan',
          ctaEn: 'View Skills'
        }
      };

      const glareSvgIcons = {
        projects:
          '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
            '<rect x="3" y="4" width="18" height="15" rx="2.5"></rect>' +
            '<path d="M3 9h18"></path>' +
            '<path d="m9.5 12.5-2 2 2 2"></path>' +
            '<path d="m14.5 12.5 2 2-2 2"></path>' +
          '</svg>',
        committee:
          '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
            '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>' +
            '<circle cx="9" cy="7" r="4"></circle>' +
            '<path d="M22 21v-2a4 4 0 0 0-3-3.87"></path>' +
            '<path d="M16 3.13a4 4 0 0 1 0 7.75"></path>' +
          '</svg>',
        certificates:
          '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
            '<circle cx="12" cy="8" r="6"></circle>' +
            '<path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"></path>' +
          '</svg>',
        skills:
          '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
            '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"></path>' +
          '</svg>'
      };

      const arrowSvg =
        '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<path d="M7 17 17 7"></path>' +
          '<path d="M8 7h9v9"></path>' +
        '</svg>';

      const NOISE_BG =
        "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

      glareGrid.classList.add('spotlight-stats-grid');
      glareGrid.classList.toggle('has-four-cards', rawGlare.length >= 4);

      glareGrid.innerHTML = rawGlare
        .map(function (card) {
          const meta = cardMeta[card.targetTab] || {};
          const iconMarkup = glareSvgIcons[card.targetTab] || escapeHtml(card.icon);
          const titleText = isIndo ? (meta.titleId || card.label) : (meta.titleEn || card.label);
          const tags = isIndo ? (meta.tagsId || []) : (meta.tagsEn || []);
          const ctaText = isIndo ? (meta.ctaId || 'Lihat Detail') : (meta.ctaEn || 'View Details');

          const tagsHtml = tags
            .map(function (t) {
              return '<span class="sc-stat-pill">' + escapeHtml(t) + '</span>';
            })
            .join('');

          return (
            '<article class="spotlight-card sc-stat-card" tabindex="0" role="button" data-target-tab="' + escapeHtml(card.targetTab) + '">' +
              '<span class="spotlight-card__light" aria-hidden="true"></span>' +
              '<span class="spotlight-card__grain" style="background-image:' + NOISE_BG + ';" aria-hidden="true"></span>' +
              '<div class="sc-stat-content">' +
                '<div class="sc-stat-head">' +
                  '<span class="sc-stat-avatar">' + iconMarkup + '</span>' +
                  '<span class="sc-stat-num">' + escapeHtml(card.number) + '</span>' +
                '</div>' +
                '<div class="sc-stat-identity">' +
                  '<h3 class="sc-stat-title">' + escapeHtml(titleText) + '</h3>' +
                  '<p class="sc-stat-desc">' + escapeHtml(card.desc) + '</p>' +
                '</div>' +
                (tagsHtml ? '<div class="sc-stat-tags">' + tagsHtml + '</div>' : '') +
                '<div class="sc-stat-actions">' +
                  '<span class="sc-stat-cta">' + escapeHtml(ctaText) + '</span>' +
                  '<span class="sc-stat-circle" aria-hidden="true">' + arrowSvg + '</span>' +
                '</div>' +
              '</div>' +
              '<span class="spotlight-card__border" aria-hidden="true"></span>' +
              '<span class="spotlight-card__edge" aria-hidden="true"></span>' +
            '</article>'
          );
        })
        .join('');

      // Mesin SpotlightCard (smooth follow, proximity 80px, border glow, flare saat klik)
      const cards = Array.prototype.slice.call(glareGrid.querySelectorAll('.spotlight-card'));
      const pointer = { x: 0, y: 0, active: false };

      function buildFalloff(rgbStr, softness) {
        const soft = Math.min(1, Math.max(0, softness));
        const core = Math.pow(1 - soft, 1.5) * 0.85;
        const stops = ['rgba(' + rgbStr + ', 1) 0%'];
        for (let i = 0; i <= 14; i++) {
          const t = core + ((1 - core) * i) / 14;
          const g = (t - core) / Math.max(0.0001, 1 - core);
          const smooth = 1 - g * g * (3 - 2 * g);
          const glow = Math.exp(-4.6 * g * g) * (1 - Math.pow(g, 6));
          const alpha = Math.max(0, Math.min(1, smooth + (glow - smooth) * soft));
          stops.push('rgba(' + rgbStr + ', ' + alpha.toFixed(3) + ') ' + (t * 100).toFixed(2) + '%');
        }
        return stops.join(', ');
      }

      const darkFill = buildFalloff('255, 255, 255', 0.7);
      const darkEdge = buildFalloff('255, 255, 255', 1);
      const lightFill = buildFalloff('24, 24, 27', 0.7);
      const lightEdge = buildFalloff('24, 24, 27', 1);

      const PROXIMITY = 80;
      const SPOT_SIZE = 240;
      const SMOOTHING = 0.3;
      const INTENSITY = 0.16;
      const BORDER_GLOW = 0.68;
      const GRAIN_STRENGTH = 0.05;

      const controllers = cards.map(function (cardEl) {
        const lightEl = cardEl.querySelector('.spotlight-card__light');
        const edgeEl = cardEl.querySelector('.spotlight-card__edge');
        const grainEl = cardEl.querySelector('.spotlight-card__grain');

        function goToTab() {
          const target = cardEl.getAttribute('data-target-tab');
          if (target) {
            activeTab = target;
            renderPortfolioTabs(PORTFOLIO_DATA[currentLang]);
            renderPortfolioStage(PORTFOLIO_DATA[currentLang]);
          }
          const portSec = document.getElementById('portfolio');
          if (portSec) portSec.scrollIntoView({ behavior: 'smooth' });
        }

        cardEl.addEventListener('click', goToTab);
        cardEl.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            goToTab();
          }
        });

        const st = {
          root: cardEl,
          light: lightEl,
          edge: edgeEl,
          grain: grainEl,
          x: 0,
          y: 0,
          presence: 0,
          flare: 0,
          pressed: false,
          focus: null,
          drawnLight: '',
          drawnEdge: '',
          drawnGrain: ''
        };

        cardEl.addEventListener('pointerdown', function (e) {
          pointer.x = e.clientX;
          pointer.y = e.clientY;
          pointer.active = true;
          st.pressed = true;
          wakeSpotlight();
        });

        cardEl.addEventListener('focusin', function (e) {
          if (e.target && e.target.matches && e.target.matches(':focus-visible')) {
            st.focus = e.target;
            wakeSpotlight();
          }
        });

        cardEl.addEventListener('focusout', function (e) {
          if (!cardEl.contains(e.relatedTarget)) {
            st.focus = null;
            wakeSpotlight();
          }
        });

        return st;
      });

      let rafId = 0;
      let lastTime = 0;
      let gridVisible = true;

      function paintCard(st, isLight) {
        const fillStops = isLight ? lightFill : darkFill;
        const edgeStops = isLight ? lightEdge : darkEdge;
        const fillMult = isLight ? 0.28 : 1;
        const edgeMult = isLight ? 0.7 : 1;

        const size = SPOT_SIZE * (1 + 0.2 * st.flare);
        const boost = 1 + 0.7 * st.flare;
        const cx = st.x.toFixed(1) + 'px';
        const cy = st.y.toFixed(1) + 'px';

        const fillBg = 'radial-gradient(circle ' + size.toFixed(1) + 'px at ' + cx + ' ' + cy + ', ' + fillStops + ')';
        const rimBg = 'radial-gradient(circle ' + (size * 0.6).toFixed(1) + 'px at ' + cx + ' ' + cy + ', ' + edgeStops + ')';

        if (st.light) {
          if (fillBg !== st.drawnLight) {
            st.drawnLight = fillBg;
            st.light.style.background = fillBg;
          }
          st.light.style.opacity = String(Math.min(1, st.presence * INTENSITY * fillMult * boost));
        }

        if (st.edge) {
          if (rimBg !== st.drawnEdge) {
            st.drawnEdge = rimBg;
            st.edge.style.background = rimBg;
          }
          st.edge.style.opacity = String(Math.min(1, st.presence * BORDER_GLOW * edgeMult * boost));
        }

        if (st.grain) {
          const maskBg = 'radial-gradient(circle ' + size.toFixed(1) + 'px at ' + cx + ' ' + cy + ', #000 0%, transparent 100%)';
          if (maskBg !== st.drawnGrain) {
            st.drawnGrain = maskBg;
            st.grain.style.webkitMaskImage = maskBg;
            st.grain.style.maskImage = maskBg;
          }
          st.grain.style.opacity = String(st.presence * GRAIN_STRENGTH * fillMult);
        }
      }

      function tickSpotlight(now) {
        rafId = 0;
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;
        const isLight = (document.documentElement.getAttribute('data-theme') || currentTheme) === 'light';
        let anyBusy = false;

        for (let i = 0; i < controllers.length; i++) {
          const st = controllers[i];
          const rect = st.root.getBoundingClientRect();
          let tx = st.x;
          let ty = st.y;
          let target = 0;

          if (st.focus && st.root.contains(st.focus)) {
            const box = st.focus.getBoundingClientRect();
            tx = box.left + box.width / 2 - rect.left;
            ty = box.top + box.height / 2 - rect.top;
            target = 1;
          } else if (pointer.active) {
            tx = pointer.x - rect.left;
            ty = pointer.y - rect.top;
            const dx = Math.max(0, -tx, tx - rect.width);
            const dy = Math.max(0, -ty, ty - rect.height);
            const gap = Math.hypot(dx, dy);
            if (gap === 0) target = 1;
            else if (PROXIMITY > 0 && gap < PROXIMITY) target = Math.pow(1 - gap / PROXIMITY, 2);
          }

          if (st.presence < 0.02 && target > 0) {
            st.x = tx;
            st.y = ty;
          }

          const follow = 1 - Math.exp(-dt / (0.015 + SMOOTHING * 0.22));
          st.x += (tx - st.x) * follow;
          st.y += (ty - st.y) * follow;

          const fade = 1 - Math.exp(-dt / (target > st.presence ? 0.1 : 0.32));
          st.presence += (target - st.presence) * fade;
          if (Math.abs(target - st.presence) < 0.002) st.presence = target;

          const pressTarget = st.pressed ? 1 : 0;
          st.flare += (pressTarget - st.flare) * (1 - Math.exp(-dt / (pressTarget ? 0.05 : 0.28)));
          if (Math.abs(pressTarget - st.flare) < 0.002) st.flare = pressTarget;

          paintCard(st, isLight);

          const moving = Math.abs(tx - st.x) > 0.1 || Math.abs(ty - st.y) > 0.1;
          const settled = !moving && st.presence === target && st.flare === pressTarget;
          if (!settled) anyBusy = true;
        }

        if (anyBusy && gridVisible) {
          rafId = requestAnimationFrame(tickSpotlight);
        }
      }

      function wakeSpotlight() {
        if (rafId || !gridVisible) return;
        lastTime = performance.now();
        rafId = requestAnimationFrame(tickSpotlight);
      }

      function onWinMove(e) {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.active = true;
        wakeSpotlight();
      }

      function onDocOut(e) {
        if (e.relatedTarget) return;
        pointer.active = false;
        wakeSpotlight();
      }

      function onWinUp(e) {
        if (e.pointerType !== 'mouse') pointer.active = false;
        let changed = false;
        controllers.forEach(function (st) {
          if (st.pressed) {
            st.pressed = false;
            changed = true;
          }
        });
        if (changed || e.pointerType !== 'mouse') wakeSpotlight();
      }

      function onWinScroll() {
        if (pointer.active) wakeSpotlight();
      }

      let observer = null;
      if (typeof IntersectionObserver === 'function') {
        observer = new IntersectionObserver(function (entries) {
          gridVisible = entries.some(function (en) { return en.isIntersecting; });
          if (gridVisible) wakeSpotlight();
        });
        observer.observe(glareGrid);
      }

      window.addEventListener('pointermove', onWinMove, { passive: true });
      window.addEventListener('pointerup', onWinUp);
      window.addEventListener('pointercancel', onWinUp);
      window.addEventListener('scroll', onWinScroll, { capture: true, passive: true });
      document.addEventListener('pointerout', onDocOut);

      window._cleanupSpotlightStats = function () {
        if (rafId) cancelAnimationFrame(rafId);
        if (observer) observer.disconnect();
        window.removeEventListener('pointermove', onWinMove);
        window.removeEventListener('pointerup', onWinUp);
        window.removeEventListener('pointercancel', onWinUp);
        window.removeEventListener('scroll', onWinScroll, { capture: true });
        document.removeEventListener('pointerout', onDocOut);
      };
    }
  }

  /* PORTOFOLIO: TAB INTERAKTIF & KONTEN DINAMIS */
  function positionPortfolioWave() {
    const bar = document.getElementById('portfolio-tabs');
    const wave = document.getElementById('portfolio-tab-wave');
    if (!bar || !wave) return;

    const activeBtn = bar.querySelector('.portfolio-tab.active') || bar.querySelector('.portfolio-tab');
    if (!activeBtn) return;

    const centerOffset = activeBtn.offsetLeft + activeBtn.offsetWidth / 2 - wave.offsetWidth / 2;
    wave.style.transform = 'translateX(' + centerOffset.toFixed(1) + 'px)';
  }

  function renderPortfolioTabs(data) {
    const bar = document.getElementById('portfolio-tabs');
    if (!bar) return;

    const isId = currentLang === 'id';
    const rawTabs = Array.isArray(data.tabs) ? data.tabs : [];
    const visibleTabs = rawTabs
      .filter(function (t) {
        if (t.id === 'certificates') return true;
        return !t.requiresFlag || SITE_CONFIG[t.requiresFlag];
      })
      .map(function (t) {
        if (t.id === 'certificates') {
          return {
            id: 'certificates',
            icon: t.icon || '🏅',
            label: isId ? 'Sertifikasi' : 'Certifications'
          };
        }
        return t;
      });

    if (!visibleTabs.some(function (t) { return t.id === 'certificates'; })) {
      visibleTabs.push({
        id: 'certificates',
        icon: '🏅',
        label: isId ? 'Sertifikasi' : 'Certifications'
      });
    }

    const tabOrder = ['projects', 'committee', 'certificates', 'skills', 'personal'];
    visibleTabs.sort(function (a, b) {
      const idxA = tabOrder.indexOf(a.id);
      const idxB = tabOrder.indexOf(b.id);
      return (idxA === -1 ? 99 : idxA) - (idxB === -1 ? 99 : idxB);
    });

    bar.classList.toggle('has-five-tabs', visibleTabs.length >= 5);

    if (visibleTabs.length && !visibleTabs.some(function (t) { return t.id === activeTab; })) {
      activeTab = visibleTabs[0].id;
    }

    const waveMarkup =
      '<div class="portfolio-tab-wave" id="portfolio-tab-wave" aria-hidden="true">' +
        '<svg viewBox="0 0 2400 52" preserveAspectRatio="none">' +
          '<defs>' +
            '<linearGradient id="portWaveFill" x1="0%" y1="0%" x2="0%" y2="100%">' +
              '<stop offset="0%" stop-color="#60a5fa" stop-opacity="0.46"/>' +
              '<stop offset="100%" stop-color="#2563eb" stop-opacity="0.06"/>' +
            '</linearGradient>' +
            '<linearGradient id="portWaveStroke" x1="0%" y1="0%" x2="100%" y2="0%">' +
              '<stop offset="0%" stop-color="#3b82f6" stop-opacity="0.35"/>' +
              '<stop offset="46%" stop-color="#60a5fa" stop-opacity="0.75"/>' +
              '<stop offset="50%" stop-color="#93c5fd" stop-opacity="1"/>' +
              '<stop offset="54%" stop-color="#60a5fa" stop-opacity="0.75"/>' +
              '<stop offset="100%" stop-color="#3b82f6" stop-opacity="0.35"/>' +
            '</linearGradient>' +
          '</defs>' +
          '<path d="M 1110 51 C 1150 51, 1160 5, 1200 5 C 1240 5, 1250 51, 1290 51 Z" fill="url(#portWaveFill)"/>' +
          '<path d="M 0 51 L 1110 51 C 1150 51, 1160 5, 1200 5 C 1240 5, 1250 51, 1290 51 L 2400 51" fill="none" stroke="url(#portWaveStroke)" stroke-width="2.4" stroke-linecap="round"/>' +
        '</svg>' +
      '</div>';

    bar.innerHTML =
      waveMarkup +
      visibleTabs
        .map(function (t) {
          const isActive = t.id === activeTab;
          return (
            '<button type="button" role="tab" aria-selected="' + isActive + '" class="portfolio-tab' + (isActive ? ' active' : '') + '" data-tab-id="' + escapeHtml(t.id) + '">' +
              '<span class="tab-icon" aria-hidden="true">' + escapeHtml(t.icon) + '</span>' +
              '<span>' + escapeHtml(t.label) + '</span>' +
            '</button>'
          );
        })
        .join('');

    bar.querySelectorAll('.portfolio-tab').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const id = btn.getAttribute('data-tab-id');
        if (id === activeTab) return;
        activeTab = id;

        // Perbarui status aktif tanpa mereset DOM agar lengkungan meluncur mulus
        bar.querySelectorAll('.portfolio-tab').forEach(function (b) {
          const isNowActive = b.getAttribute('data-tab-id') === activeTab;
          b.classList.toggle('active', isNowActive);
          b.setAttribute('aria-selected', String(isNowActive));
        });

        positionPortfolioWave();
        renderPortfolioStage(PORTFOLIO_DATA[currentLang]);
      });
    });

    requestAnimationFrame(positionPortfolioWave);

    if (bar.dataset.waveResizeBound !== 'true') {
      bar.dataset.waveResizeBound = 'true';
      window.addEventListener('resize', positionPortfolioWave, { passive: true });
    }
  }

  function renderPortfolioStage(data) {
    const stage = document.getElementById('portfolio-stage');
    if (!stage) return;

    stage.style.animation = 'none';
    void stage.offsetWidth;
    stage.style.animation = '';
    if (activeTab === 'projects') {
      /* TAB PROYEK DIGITAL: BENTO GRID ASIMETRIS (HITAM-PUTIH -> BERWARNA SAAT HOVER) */
      stage.innerHTML =
        '<div class="bento-projects-grid">' +
          data.projects
            .map(function (project) {
              return (
                '<article class="bento-proj-card" tabindex="0" role="button" data-bento-project="' + escapeHtml(project.id) + '" aria-label="' + escapeHtml(project.title) + '">' +
                  '<div class="bento-proj-media" id="bento-proj-media-' + escapeHtml(project.id) + '"></div>' +
                  '<div class="bento-proj-overlay">' +
                    '<div class="bento-proj-info">' +
                      '<span class="bento-proj-tag">' + formatText(project.tag) + '</span>' +
                      '<h3 class="bento-proj-title">' + formatText(project.title) + '</h3>' +
                      '<p class="bento-proj-desc">' + formatText(project.summary) + '</p>' +
                      '<span class="bento-proj-cta"><span>' + (currentLang === 'id' ? 'Lihat' : 'View') + '</span><span class="bento-proj-cta-arrow" aria-hidden="true">→</span></span>' +
                    '</div>' +
                  '</div>' +
                '</article>'
              );
            })
            .join('') +
        '</div>';

      // Pasang gambar sampul penuh (otomatis cek thumbnail YouTube jika foto lokal belum dimasukkan)
      data.projects.forEach(function (project) {
        const mediaEl = document.getElementById('bento-proj-media-' + project.id);
        if (!mediaEl) return;

        const screens = Array.isArray(project.screens) ? project.screens : [];
        const ytScreen = screens.find(function (sc) {
          return sc.type === 'youtube' && sc.youtube;
        });
        const ytId =
          ytScreen && typeof extractYoutubeId === 'function'
            ? extractYoutubeId(ytScreen.youtube)
            : '';

        function renderFallback() {
          mediaEl.innerHTML =
            '<div class="bento-proj-fallback">' +
              '<span class="bento-proj-fallback-icon">UI</span>' +
              '<span class="bento-proj-fallback-file">images/' + escapeHtml(project.thumbHint || getFileName(project.thumb)) + '</span>' +
            '</div>';
        }

        const img = new Image();
        img.alt = project.title;
        img.loading = 'lazy';
        img.addEventListener('error', function () {
          if (ytId && img.dataset.triedYt !== 'true') {
            img.dataset.triedYt = 'true';
            img.src = 'https://img.youtube.com/vi/' + ytId + '/hqdefault.jpg';
          } else {
            renderFallback();
          }
        });
        img.src = project.thumb;
        mediaEl.appendChild(img);
      });

      // Klik kartu -> buka modal Studi Kasus + Video Demo YouTube gaya IG
      stage.querySelectorAll('[data-bento-project]').forEach(function (card) {
        const id = card.getAttribute('data-bento-project');
        card.addEventListener('click', function () {
          openProjectModal(id, false, 0, false);
        });
        card.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openProjectModal(id, false, 0, false);
          }
        });
      });

    } else if (activeTab === 'committee') {
      /* TAB KEPANITIAAN: CAROUSEL 3D + FOLDER FLAP GLASS (SPRING PHYSICS) */
      if (typeof window._cleanupCommitteeFolders === 'function') {
        window._cleanupCommitteeFolders();
        window._cleanupCommitteeFolders = null;
      }

      const openLabel = currentLang === 'id' ? 'Buka Folder' : 'Open Folder';
      const closeLabel = currentLang === 'id' ? 'Tutup Folder' : 'Close Folder';
      const focusLabel = currentLang === 'id' ? 'Geser ke Tengah' : 'Bring to Center';
      const photoHintText =
        currentLang === 'id'
          ? 'Klik salah satu foto untuk membuka arsip dokumentasi'
          : 'Click any photo to open the documentation archive';

      const items = data.committee;
      const total = items.length;
      const MAX_PREVIEW = 6;

      if (typeof window._committeeActiveIdx !== 'number' || window._committeeActiveIdx >= total) {
        const hiIdx = items.findIndex(function (c) { return c.highlight; });
        window._committeeActiveIdx = hiIdx >= 0 ? hiIdx : 0;
      }

      // Utilitas geometri & matriks 3D (adaptasi langsung dari Folder React Bits mode flap)
      const TAU = Math.PI * 2;
      const STEP = 1 / 240;
      const FLAP_ANGLES = { open: -62, peek: -16, rest: 0 };
      const FLAP_REST = [
        { x: 0.16, rise: 0.0, r: 3.0 },
        { x: -0.17, rise: 0.05, r: -3.5 },
        { x: 0.0, rise: 0.1, r: 0.5 },
        { x: 0.24, rise: 0.08, r: 5.0 },
        { x: -0.24, rise: 0.09, r: -5.5 },
        { x: 0.08, rise: 0.12, r: 1.5 }
      ];
      const SPREAD_TURN = [5, -6, 3.5, -5.5, 4.5, -3.5];
      const SPREAD_DROP = [0.03, -0.04, 0.045, -0.02, 0.035, -0.045];

      function clampVal(v, min, max) {
        return Math.min(max, Math.max(min, v));
      }

      function multiplyM(a, b) {
        const out = new Array(16);
        for (let col = 0; col < 4; col++) {
          for (let row = 0; row < 4; row++) {
            out[col * 4 + row] =
              a[row] * b[col * 4] +
              a[4 + row] * b[col * 4 + 1] +
              a[8 + row] * b[col * 4 + 2] +
              a[12 + row] * b[col * 4 + 3];
          }
        }
        return out;
      }

      function chainM() {
        let m = arguments[0];
        for (let i = 1; i < arguments.length; i++) {
          m = multiplyM(m, arguments[i]);
        }
        return m;
      }

      function moveM(x, y, z) {
        return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z || 0, 1];
      }

      function stretchM(x, y) {
        return [x, 0, 0, 0, 0, y, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
      }

      function turnXM(deg) {
        const r = (deg * Math.PI) / 180;
        const c = Math.cos(r);
        const s = Math.sin(r);
        return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1];
      }

      function turnYM(deg) {
        const r = (deg * Math.PI) / 180;
        const c = Math.cos(r);
        const s = Math.sin(r);
        return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1];
      }

      function turnZM(deg) {
        const r = (deg * Math.PI) / 180;
        const c = Math.cos(r);
        const s = Math.sin(r);
        return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
      }

      function toCssM(m) {
        return (
          'matrix3d(' +
          m
            .map(function (v) {
              return Math.abs(v) < 1e-7 ? '0' : Number(v.toFixed(6));
            })
            .join(', ') +
          ')'
        );
      }

      function getFolderGeom() {
        const isSmall = window.innerWidth <= 560;
        const scale = isSmall ? 1.02 : 1.24;
        const w = 224 * scale;
        const h = 176 * scale;
        const tabH = 22 * scale;
        const r = 13 * scale;
        const shoulder = tabH * 0.72;
        const frontTop = tabH + h * 0.25;
        const tabW = clampVal(w * 0.36, 74 * scale, w * 0.48);
        const tabX = w - r - 6 * scale - shoulder - tabW;
        const docW = w * 0.48;
        const docH = docW * 1.18;
        return {
          scale: scale,
          w: w,
          h: h,
          tabH: tabH,
          r: r,
          shoulder: shoulder,
          tabW: tabW,
          tabX: tabX,
          frontTop: frontTop,
          frontH: tabH + h - frontTop,
          total: tabH + h,
          docW: docW,
          docH: docH
        };
      }

      function buildBackPath(g) {
        const top = g.tabH;
        const bottom = g.total;
        const r = g.r;
        const tx = g.tabX;
        const tw = g.tabW;
        const sh = g.shoulder;
        return [
          'M 0 ' + (top + r),
          'Q 0 ' + top + ' ' + r + ' ' + top,
          'L ' + (tx - sh) + ' ' + top,
          'C ' + tx + ' ' + top + ' ' + tx + ' 0 ' + (tx + sh) + ' 0',
          'L ' + (tx + tw - sh) + ' 0',
          'C ' + (tx + tw) + ' 0 ' + (tx + tw) + ' ' + top + ' ' + (tx + tw + sh) + ' ' + top,
          'L ' + (g.w - r) + ' ' + top,
          'Q ' + g.w + ' ' + top + ' ' + g.w + ' ' + (top + r),
          'L ' + g.w + ' ' + (bottom - r),
          'Q ' + g.w + ' ' + bottom + ' ' + (g.w - r) + ' ' + bottom,
          'L ' + r + ' ' + bottom,
          'Q 0 ' + bottom + ' 0 ' + (bottom - r),
          'Z'
        ].join(' ');
      }

      let geom = getFolderGeom();
      let backSvgPath = buildBackPath(geom);
      let openAlbumIdx = -1;

      const slidesHtml = items
        .map(function (item, idx) {
          const photos = Array.isArray(item.photos) ? item.photos : [];
          const photoCount = photos.length;
          const shownCount = Math.min(MAX_PREVIEW, photoCount);

          let itemsHtml = '';
          for (let pIdx = 0; pIdx < shownCount; pIdx++) {
            itemsHtml +=
              '<div class="rb-folder-layer rb-folder-item" ' +
                'data-slide-idx="' + idx + '" ' +
                'data-album-id="' + escapeHtml(item.id) + '" ' +
                'data-photo-idx="' + pIdx + '" ' +
                'role="button" tabindex="-1" ' +
                'aria-label="' + escapeHtml((photos[pIdx].caption || item.title) + ' — Slide ' + (pIdx + 1)) + '">' +
                '<div class="rb-folder-photo" id="rbf-' + escapeHtml(item.id) + '-' + pIdx + '"></div>' +
                '<span class="rb-photo-index" aria-hidden="true">' + (pIdx + 1) + '</span>' +
              '</div>';
          }

          return (
            '<div class="folder-slide" data-slide-idx="' + idx + '" data-offset="0">' +
              '<article class="rb-folder-root' + (item.highlight ? ' is-highlight' : '') + '" ' +
                'data-album-id="' + escapeHtml(item.id) + '" ' +
                'data-slide-idx="' + idx + '" ' +
                'style="' +
                  '--rb-w:' + geom.w.toFixed(1) + 'px;' +
                  '--rb-h:' + geom.h.toFixed(1) + 'px;' +
                  '--rb-tab-h:' + geom.tabH.toFixed(1) + 'px;' +
                  '--rb-total:' + geom.total.toFixed(1) + 'px;' +
                  '--rb-front-y:' + geom.frontTop.toFixed(1) + 'px;' +
                  '--rb-front-h:' + geom.frontH.toFixed(1) + 'px;' +
                  '--rb-r:' + geom.r.toFixed(1) + 'px;' +
                  '--rb-doc-w:' + geom.docW.toFixed(1) + 'px;' +
                  '--rb-doc-h:' + geom.docH.toFixed(1) + 'px;' +
                '">' +
                '<div class="rb-folder-stage" role="button" tabindex="0" aria-expanded="false" aria-label="' + escapeHtml(item.title) + '">' +
                  '<span class="rb-folder-layer rb-folder-ground" aria-hidden="true"></span>' +

                  '<div class="rb-folder-layer rb-folder-back" aria-hidden="true">' +
                    '<div class="rb-folder-back-fill" style="clip-path:path(\'' + backSvgPath + '\');-webkit-clip-path:path(\'' + backSvgPath + '\');"></div>' +
                    '<svg class="rb-folder-back-rim" width="' + geom.w.toFixed(1) + '" height="' + geom.total.toFixed(1) + '" viewBox="0 0 ' + geom.w.toFixed(1) + ' ' + geom.total.toFixed(1) + '">' +
                      '<path d="' + backSvgPath + '" />' +
                    '</svg>' +
                    '<span class="rb-folder-tab-text" style="left:' + geom.tabX.toFixed(1) + 'px;width:' + geom.tabW.toFixed(1) + 'px;">' +
                      formatText(item.year) +
                    '</span>' +
                  '</div>' +

                  itemsHtml +

                  '<div class="rb-folder-layer rb-folder-front" aria-hidden="true">' +
                    '<div class="rb-folder-glass-face">' +
                      '<span class="rb-folder-glass-sheen"></span>' +
                      '<span class="rb-folder-glass-dim"></span>' +
                      '<div class="rb-folder-front-inner">' +
                        '<div class="rb-folder-front-top">' +
                          '<span class="rb-folder-role">' + formatText(item.role) + '</span>' +
                          (item.highlight ? '<span class="rb-folder-peak-star" title="Peran Puncak">★</span>' : '') +
                        '</div>' +
                        '<h3 class="rb-folder-title">' + formatText(item.title) + '</h3>' +
                        '<div class="rb-folder-front-foot">' +
                          '<span class="rb-folder-count">📷 ' + photoCount + ' ' + escapeHtml(data.labels.photosUnit) + '</span>' +
                          '<span class="rb-folder-cta" data-cta-idx="' + idx + '">' + escapeHtml(openLabel) + ' →</span>' +
                        '</div>' +
                      '</div>' +
                    '</div>' +
                  '</div>' +
                '</div>' +
              '</article>' +
            '</div>'
          );
        })
        .join('');

      const dotsHtml = items
        .map(function (item, idx) {
          return (
            '<button type="button" class="carousel-dot" data-dot-idx="' + idx + '" aria-label="' + escapeHtml(item.title) + '"></button>'
          );
        })
        .join('');

      stage.innerHTML =
        '<div class="folder-carousel-wrap rb-carousel-wrap">' +
          '<div class="folder-carousel-stage rb-carousel-stage" id="folder-carousel-stage">' +
            '<div class="folder-carousel-glow" aria-hidden="true"></div>' +
            slidesHtml +
          '</div>' +
          '<p class="rb-folder-open-hint" id="rb-folder-open-hint" aria-live="polite">' + escapeHtml(photoHintText) + '</p>' +
          '<div class="folder-carousel-controls">' +
            '<button type="button" class="carousel-nav-btn" id="carousel-prev" aria-label="Sebelumnya">‹</button>' +
            '<div class="carousel-dots" id="carousel-dots">' + dotsHtml + '</div>' +
            '<button type="button" class="carousel-nav-btn" id="carousel-next" aria-label="Berikutnya">›</button>' +
          '</div>' +
        '</div>';

      // Pasang gambar foto asli di setiap lembaran dalam folder
      items.forEach(function (item) {
        const photos = Array.isArray(item.photos) ? item.photos : [];
        const shownCount = Math.min(MAX_PREVIEW, photos.length);
        for (let pIdx = 0; pIdx < shownCount; pIdx++) {
          const slotEl = document.getElementById('rbf-' + item.id + '-' + pIdx);
          if (slotEl && photos[pIdx]) {
            mountStackCardImage(slotEl, photos[pIdx], pIdx + 1);
          }
        }
      });

      const slides = stage.querySelectorAll('.folder-slide');
      const dots = stage.querySelectorAll('.carousel-dot');
      const openHintEl = document.getElementById('rb-folder-open-hint');
      const reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

      function makeSpring(v) {
        return { value: v, velocity: 0 };
      }

      function integrateSpring(sp, target, omega, zeta, dt) {
        const k = omega * omega;
        const d = 2 * zeta * omega;
        const steps = Math.max(1, Math.ceil(dt / STEP));
        const h = dt / steps;
        for (let s = 0; s < steps; s++) {
          sp.velocity += (k * (target - sp.value) - d * sp.velocity) * h;
          sp.value += sp.velocity * h;
        }
        return Math.abs(target - sp.value) > 0.012 || Math.abs(sp.velocity) > 0.012;
      }

      function placeFlapItem(rank, count, phase, g, pointerX) {
        const rest = FLAP_REST[rank] || FLAP_REST[FLAP_REST.length - 1];
        const floor = g.total - 8 * g.scale - g.docH / 2;
        const mid = (count - 1) / 2;

        if (phase === 'open') {
          const gap = 10 * g.scale;
          const spreadWidth = Math.min(window.innerWidth - 36, g.w * 2.15);
          const fit = Math.min(0.96, (spreadWidth - gap * Math.max(0, count - 1)) / Math.max(1, count * g.docW));
          const step = g.docW * fit + gap;
          const liftY = g.tabH - g.h * 0.14;
          return {
            x: g.w / 2 + (rank - mid) * step,
            y: liftY + (SPREAD_DROP[rank % SPREAD_DROP.length] || 0) * g.h * 0.75,
            z: 14 * g.scale,
            r: (SPREAD_TURN[rank % SPREAD_TURN.length] || 0) * 0.65,
            s: fit
          };
        }

        const part = phase === 'peek' ? 1.28 : 1;
        const x = g.w / 2 + rest.x * g.w * part;
        if (phase === 'rest') {
          return {
            x: x,
            y: floor - rest.rise * g.h,
            z: 0,
            r: rest.r,
            s: 0.94
          };
        }

        const near =
          pointerX !== null ? Math.max(0, 1 - Math.abs(pointerX - x) / (g.w * 0.34)) : 0;
        const rise = rest.rise + 0.12;
        return {
          x: x,
          y: floor - rise * g.h - near * near * g.h * 0.1,
          z: 0,
          r: rest.r * 1.55,
          s: 0.96
        };
      }

      // Inisialisasi state fisika pegas untuk setiap folder di carousel
      const folderControllers = Array.prototype.map.call(slides, function (slide, idx) {
        const root = slide.querySelector('.rb-folder-root');
        const folderStage = slide.querySelector('.rb-folder-stage');
        const backEl = slide.querySelector('.rb-folder-back');
        const frontEl = slide.querySelector('.rb-folder-front');
        const groundEl = slide.querySelector('.rb-folder-ground');
        const itemEls = Array.prototype.slice.call(slide.querySelectorAll('.rb-folder-item'));

        const itemStates = itemEls.map(function (el, rank) {
          const initial = placeFlapItem(rank, itemEls.length, 'rest', geom, null);
          return {
            el: el,
            rank: rank,
            x: makeSpring(initial.x),
            y: makeSpring(initial.y),
            z: makeSpring(initial.z),
            r: makeSpring(initial.r),
            s: makeSpring(initial.s),
            hover: makeSpring(0),
            mx: makeSpring(0),
            my: makeSpring(0),
            localX: 0,
            localY: 0
          };
        });

        return {
          idx: idx,
          albumId: items[idx].id,
          slide: slide,
          root: root,
          folderStage: folderStage,
          backEl: backEl,
          frontEl: frontEl,
          groundEl: groundEl,
          items: itemStates,
          hovered: false,
          pressed: false,
          hoveredItem: -1,
          pointerX: 0,
          pointerY: 0,
          phase: 'rest',
          previous: 'rest',
          changedAt: performance.now(),
          front: makeSpring(0),
          rx: makeSpring(0),
          ry: makeSpring(0),
          lift: makeSpring(0),
          squash: makeSpring(1)
        };
      });

      let rafId = 0;
      let lastFrameTime = 0;

      function writeFolder(ctrl) {
        const g = geom;
        const pivotX = g.w / 2;
        const pivotY = g.tabH + g.h / 2;
        const theta = ctrl.front.value;
        const angleRad = (theta * Math.PI) / 180;
        const zoom = (1 + ctrl.lift.value * 0.018) * ctrl.squash.value;

        const desk = chainM(
          moveM(pivotX, pivotY, 0),
          turnXM(ctrl.rx.value),
          turnYM(ctrl.ry.value),
          stretchM(zoom, zoom),
          moveM(-pivotX, -pivotY, 0)
        );

        if (ctrl.backEl) {
          ctrl.backEl.style.transform = toCssM(desk);
        }

        const frontMatrix = chainM(
          desk,
          moveM(0, g.total, 2 * g.scale),
          turnXM(theta),
          moveM(0, -g.frontH, 0)
        );
        const facing = Math.sin(angleRad) * 0.5 + Math.cos(angleRad) * 0.86;
        const light = facing / 0.86;
        const glint = clampVal((light - 1) * 0.95, 0, 0.24);
        const dim = clampVal((1 - light) * 0.28, 0, 0.42);

        if (ctrl.frontEl) {
          ctrl.frontEl.style.transform = toCssM(frontMatrix);
          ctrl.frontEl.style.setProperty('--rb-glint', glint.toFixed(3));
          ctrl.frontEl.style.setProperty('--rb-dim', dim.toFixed(3));
        }

        if (ctrl.groundEl) {
          ctrl.groundEl.style.transform = toCssM(multiplyM(desk, moveM(0, g.total, 0)));
          ctrl.groundEl.style.opacity = (0.72 + ctrl.lift.value * 0.28).toFixed(3);
        }

        const isOpen = ctrl.phase === 'open';
        const count = ctrl.items.length;
        for (let i = 0; i < count; i++) {
          const it = ctrl.items[i];
          const z = 3 * g.scale + it.z.value + it.hover.value * 24 * g.scale;
          const matrix = chainM(
            desk,
            moveM(it.x.value + it.mx.value, it.y.value + it.my.value, z),
            turnZM(it.r.value),
            stretchM(it.s.value, it.s.value),
            moveM(-g.docW / 2, -g.docH / 2, 0)
          );

          let zIdx = 12 + count - it.rank;
          if (isOpen) {
            zIdx = 44 + it.rank;
            if (ctrl.hoveredItem === i) zIdx = 60;
          }

          it.el.style.transform = toCssM(matrix);
          it.el.style.zIndex = String(zIdx);
          it.el.style.setProperty('--rb-lift', clampVal(it.hover.value, 0, 2).toFixed(3));
        }
      }

      function stepFolders(now) {
        rafId = 0;
        const dt = lastFrameTime ? Math.min(0.05, (now - lastFrameTime) / 1000) : 1 / 60;
        lastFrameTime = now;

        const bounce = 0.42;
        const zeta = reduceMotion ? 1 : 1 - 0.72 * bounce;
        const frontOmega = TAU * 2.05;
        const itemOmega = TAU * 2.15;
        const softOmega = TAU * 1.65;
        const tiltStrength = 0.55;
        let anyBusy = false;

        for (let c = 0; c < folderControllers.length; c++) {
          const ctrl = folderControllers[c];
          const isCenter = ctrl.idx === window._committeeActiveIdx;
          const isOpen = openAlbumIdx === ctrl.idx && isCenter;

          const nextPhase = isOpen ? 'open' : isCenter && ctrl.hovered ? 'peek' : 'rest';
          if (nextPhase !== ctrl.phase) {
            ctrl.previous = ctrl.phase;
            ctrl.phase = nextPhase;
            ctrl.changedAt = now;
          }

          const elapsed = (now - ctrl.changedAt) / 1000;
          const count = ctrl.items.length;
          const closing = ctrl.previous === 'open' && ctrl.phase !== 'open';
          const opening = ctrl.phase === 'open' && ctrl.previous !== 'open';
          const frontDelay = closing && !reduceMotion ? 0.05 + 0.025 * count : 0;
          const frontPhase = elapsed < frontDelay ? ctrl.previous : ctrl.phase;
          const frontTarget = FLAP_ANGLES[frontPhase];

          let busy = false;
          busy = integrateSpring(ctrl.front, frontTarget, frontOmega, zeta, dt) || busy;
          if (ctrl.front.value > 0) {
            ctrl.front.value = -ctrl.front.value;
            ctrl.front.velocity = -ctrl.front.velocity * 0.32;
          }
          if (elapsed < frontDelay) busy = true;

          const engaged = isCenter && ctrl.hovered && !reduceMotion;
          busy = integrateSpring(ctrl.rx, engaged ? -ctrl.pointerY * 8 * tiltStrength : 0, softOmega, 1, dt) || busy;
          busy = integrateSpring(ctrl.ry, engaged ? ctrl.pointerX * 10 * tiltStrength : 0, softOmega, 1, dt) || busy;
          busy = integrateSpring(ctrl.lift, engaged && !isOpen ? 1 : 0, softOmega, 1, dt) || busy;
          busy = integrateSpring(ctrl.squash, ctrl.pressed ? 0.975 : 1, TAU * 3.2, 0.6, dt) || busy;

          const pointerInFolder =
            engaged ? ((ctrl.pointerX + 1) / 2) * geom.w : null;
          const lead =
            isOpen && ctrl.hoveredItem >= 0
              ? placeFlapItem(ctrl.hoveredItem, count, 'open', geom, null)
              : null;

          for (let i = 0; i < count; i++) {
            const it = ctrl.items[i];
            const delay = reduceMotion
              ? 0
              : opening
                ? 0.04 + it.rank * 0.04
                : it.rank * 0.022;
            const activePhase = elapsed >= delay ? ctrl.phase : ctrl.previous;
            if (elapsed < delay) busy = true;

            let target = placeFlapItem(it.rank, count, activePhase, geom, pointerInFolder);
            let lift = activePhase === 'open' ? 0.25 : 0;
            let magnet = false;

            if (lead && activePhase === 'open') {
              if (ctrl.hoveredItem === i) {
                target = {
                  x: target.x,
                  y: target.y - 12 * geom.scale,
                  z: target.z + 10 * geom.scale,
                  r: target.r * 0.18,
                  s: target.s * 1.07
                };
                lift = 1.15;
                magnet = true;
              } else {
                const dist = target.x - lead.x;
                target = {
                  x:
                    target.x +
                    Math.sign(dist) * 14 * geom.scale * Math.max(0, 1 - Math.abs(dist) / (geom.w * 1.15)),
                  y: target.y,
                  z: target.z,
                  r: target.r,
                  s: target.s
                };
              }
            }

            busy = integrateSpring(it.x, target.x, itemOmega, zeta, dt) || busy;
            busy = integrateSpring(it.y, target.y, itemOmega, zeta, dt) || busy;
            busy = integrateSpring(it.z, target.z, itemOmega, zeta, dt) || busy;
            busy = integrateSpring(it.r, target.r, itemOmega, zeta, dt) || busy;
            busy = integrateSpring(it.s, target.s, itemOmega, zeta, dt) || busy;
            busy = integrateSpring(it.hover, lift, itemOmega, zeta, dt) || busy;
            busy = integrateSpring(it.mx, magnet ? it.localX * 6 * geom.scale : 0, softOmega, 0.85, dt) || busy;
            busy = integrateSpring(it.my, magnet ? it.localY * 6 * geom.scale : 0, softOmega, 0.85, dt) || busy;
          }

          writeFolder(ctrl);
          if (busy) anyBusy = true;
        }

        if (anyBusy) {
          rafId = requestAnimationFrame(stepFolders);
        } else {
          lastFrameTime = 0;
        }
      }

      function wakeFolders() {
        if (!rafId) {
          rafId = requestAnimationFrame(stepFolders);
        }
      }

      function syncOpenUI() {
        const current = window._committeeActiveIdx;
        folderControllers.forEach(function (ctrl) {
          const isCenter = ctrl.idx === current;
          const isOpen = openAlbumIdx === ctrl.idx && isCenter;
          if (ctrl.root) {
            ctrl.root.classList.toggle('is-center', isCenter);
            ctrl.root.classList.toggle('is-open', isOpen);
          }
          if (ctrl.folderStage) {
            ctrl.folderStage.setAttribute('aria-expanded', String(isOpen));
          }
          const cta = ctrl.slide.querySelector('.rb-folder-cta');
          if (cta) {
            cta.textContent = !isCenter
              ? focusLabel
              : isOpen
                ? closeLabel + ' ↑'
                : openLabel + ' →';
          }
          ctrl.items.forEach(function (it) {
            it.el.tabIndex = isOpen ? 0 : -1;
          });
        });

        if (openHintEl) {
          openHintEl.classList.toggle('is-visible', openAlbumIdx >= 0);
        }
        wakeFolders();
      }

      function syncCarousel() {
        const current = window._committeeActiveIdx;
        if (openAlbumIdx !== current) {
          openAlbumIdx = -1;
        }

        slides.forEach(function (slide, idx) {
          let offset = idx - current;
          if (offset > total / 2) offset -= total;
          if (offset < -total / 2) offset += total;
          const clamped = Math.max(-3, Math.min(3, Math.round(offset)));
          slide.setAttribute('data-offset', String(clamped));
        });

        dots.forEach(function (dot, idx) {
          dot.classList.toggle('active', idx === current);
        });

        syncOpenUI();
      }

      function rotateCarousel(step) {
        openAlbumIdx = -1;
        window._committeeActiveIdx = ((window._committeeActiveIdx + step) % total + total) % total;
        syncCarousel();
      }

      const prevBtn = document.getElementById('carousel-prev');
      const nextBtn = document.getElementById('carousel-next');
      if (prevBtn) prevBtn.addEventListener('click', function () { rotateCarousel(-1); });
      if (nextBtn) nextBtn.addEventListener('click', function () { rotateCarousel(1); });

      dots.forEach(function (dot) {
        dot.addEventListener('click', function () {
          openAlbumIdx = -1;
          window._committeeActiveIdx = Number(dot.getAttribute('data-dot-idx')) || 0;
          syncCarousel();
        });
      });

      let didDrag = false;

      // Interaksi hover tilt/peek, klik buka-tutup folder, dan klik foto -> slide IG
      folderControllers.forEach(function (ctrl) {
        const root = ctrl.root;
        if (!root) return;

        root.addEventListener('pointermove', function (e) {
          if (e.pointerType === 'touch' || ctrl.idx !== window._committeeActiveIdx) return;
          const box = root.getBoundingClientRect();
          if (!box.width || !box.height) return;
          ctrl.pointerX = clampVal(((e.clientX - box.left) / box.width) * 2 - 1, -1.4, 1.4);
          ctrl.pointerY = clampVal(((e.clientY - box.top) / box.height) * 2 - 1, -1.4, 1.4);
          ctrl.hovered = true;

          const itemEl = e.target.closest ? e.target.closest('.rb-folder-item') : null;
          if (itemEl && root.contains(itemEl) && openAlbumIdx === ctrl.idx) {
            const pIdx = Number(itemEl.getAttribute('data-photo-idx'));
            ctrl.hoveredItem = isNaN(pIdx) ? -1 : pIdx;
            if (ctrl.hoveredItem >= 0 && ctrl.items[ctrl.hoveredItem]) {
              const r = itemEl.getBoundingClientRect();
              ctrl.items[ctrl.hoveredItem].localX = clampVal(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1);
              ctrl.items[ctrl.hoveredItem].localY = clampVal(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1);
            }
          } else {
            ctrl.hoveredItem = -1;
          }
          wakeFolders();
        });

        root.addEventListener('pointerleave', function (e) {
          if (e.pointerType === 'touch') return;
          ctrl.hovered = false;
          ctrl.pressed = false;
          ctrl.hoveredItem = -1;
          wakeFolders();
        });

        root.addEventListener('pointerdown', function (e) {
          if (e.button !== undefined && e.button !== 0) return;
          if (ctrl.idx === window._committeeActiveIdx && !e.target.closest('.rb-folder-item')) {
            ctrl.pressed = true;
            wakeFolders();
          }
        });

        // Klik pada tiap foto yang terbuka -> langsung buka tampilan IG di slide foto tersebut
        ctrl.items.forEach(function (it, pIdx) {
          function openSlide() {
            if (didDrag) return;
            if (ctrl.idx !== window._committeeActiveIdx) {
              openAlbumIdx = -1;
              window._committeeActiveIdx = ctrl.idx;
              syncCarousel();
              return;
            }
            if (openAlbumIdx !== ctrl.idx) {
              openAlbumIdx = ctrl.idx;
              syncOpenUI();
              return;
            }
            openCommitteeLightbox(ctrl.albumId, pIdx);
          }

          it.el.addEventListener('click', function (e) {
            e.stopPropagation();
            openSlide();
          });

          it.el.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              e.stopPropagation();
              openSlide();
            }
          });
        });

        // Klik pada badan/sampul folder
        function handleFolderToggle() {
          if (didDrag) return;
          if (ctrl.idx !== window._committeeActiveIdx) {
            openAlbumIdx = -1;
            window._committeeActiveIdx = ctrl.idx;
            syncCarousel();
          } else {
            openAlbumIdx = openAlbumIdx === ctrl.idx ? -1 : ctrl.idx;
            syncOpenUI();
          }
        }

        if (ctrl.folderStage) {
          ctrl.folderStage.addEventListener('click', handleFolderToggle);
          ctrl.folderStage.addEventListener('keydown', function (e) {
            if (e.target !== ctrl.folderStage) return;
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleFolderToggle();
            } else if (e.key === 'ArrowRight') {
              e.preventDefault();
              rotateCarousel(1);
            } else if (e.key === 'ArrowLeft') {
              e.preventDefault();
              rotateCarousel(-1);
            }
          });
        }
      });

      // Lepas tekanan squash, klik luar menutup folder, dan tombol Escape
      function onGlobalPointerUp() {
        let changed = false;
        folderControllers.forEach(function (ctrl) {
          if (ctrl.pressed) {
            ctrl.pressed = false;
            changed = true;
          }
        });
        if (changed) wakeFolders();
      }

      function onDocPointerDown(e) {
        if (openAlbumIdx < 0) return;
        const modal = document.getElementById('project-modal');
        if (modal && !modal.hidden) return;
        const openCtrl = folderControllers[openAlbumIdx];
        if (openCtrl && openCtrl.root && openCtrl.root.contains(e.target)) return;
        openAlbumIdx = -1;
        syncOpenUI();
      }

      function onDocKeyDown(e) {
        if (e.key !== 'Escape' || openAlbumIdx < 0) return;
        const modal = document.getElementById('project-modal');
        if (modal && !modal.hidden) return;
        openAlbumIdx = -1;
        syncOpenUI();
      }

      function onResizeFolders() {
        const nextGeom = getFolderGeom();
        if (Math.abs(nextGeom.scale - geom.scale) < 0.01) return;
        geom = nextGeom;
        backSvgPath = buildBackPath(geom);
        folderControllers.forEach(function (ctrl) {
          if (!ctrl.root) return;
          ctrl.root.style.setProperty('--rb-w', geom.w.toFixed(1) + 'px');
          ctrl.root.style.setProperty('--rb-h', geom.h.toFixed(1) + 'px');
          ctrl.root.style.setProperty('--rb-tab-h', geom.tabH.toFixed(1) + 'px');
          ctrl.root.style.setProperty('--rb-total', geom.total.toFixed(1) + 'px');
          ctrl.root.style.setProperty('--rb-front-y', geom.frontTop.toFixed(1) + 'px');
          ctrl.root.style.setProperty('--rb-front-h', geom.frontH.toFixed(1) + 'px');
          ctrl.root.style.setProperty('--rb-r', geom.r.toFixed(1) + 'px');
          ctrl.root.style.setProperty('--rb-doc-w', geom.docW.toFixed(1) + 'px');
          ctrl.root.style.setProperty('--rb-doc-h', geom.docH.toFixed(1) + 'px');
          const fill = ctrl.root.querySelector('.rb-folder-back-fill');
          if (fill) {
            fill.style.clipPath = "path('" + backSvgPath + "')";
            fill.style.webkitClipPath = "path('" + backSvgPath + "')";
          }
          const rimSvg = ctrl.root.querySelector('.rb-folder-back-rim');
          if (rimSvg) {
            rimSvg.setAttribute('width', geom.w.toFixed(1));
            rimSvg.setAttribute('height', geom.total.toFixed(1));
            rimSvg.setAttribute('viewBox', '0 0 ' + geom.w.toFixed(1) + ' ' + geom.total.toFixed(1));
            const p = rimSvg.querySelector('path');
            if (p) p.setAttribute('d', backSvgPath);
          }
          const tabTxt = ctrl.root.querySelector('.rb-folder-tab-text');
          if (tabTxt) {
            tabTxt.style.left = geom.tabX.toFixed(1) + 'px';
            tabTxt.style.width = geom.tabW.toFixed(1) + 'px';
          }
        });
        wakeFolders();
      }

      window.addEventListener('pointerup', onGlobalPointerUp);
      window.addEventListener('pointercancel', onGlobalPointerUp);
      document.addEventListener('pointerdown', onDocPointerDown);
      document.addEventListener('keydown', onDocKeyDown);
      window.addEventListener('resize', onResizeFolders, { passive: true });

      window._cleanupCommitteeFolders = function () {
        if (rafId) cancelAnimationFrame(rafId);
        window.removeEventListener('pointerup', onGlobalPointerUp);
        window.removeEventListener('pointercancel', onGlobalPointerUp);
        document.removeEventListener('pointerdown', onDocPointerDown);
        document.removeEventListener('keydown', onDocKeyDown);
        window.removeEventListener('resize', onResizeFolders);
      };

      // Geser langsung di layar (usap jari di HP, seret mouse, & touchpad 2 jari)
      const carouselStage = document.getElementById('folder-carousel-stage');
      if (carouselStage) {
        let isPointerDown = false;
        let startX = 0;
        let startY = 0;
        let lastStepX = 0;
        let rotatedDuringDrag = false;
        let lockAxis = '';

        function onPointerMove(e) {
          if (!isPointerDown) return;
          const totalDx = e.clientX - startX;
          const totalDy = e.clientY - startY;

          if (!lockAxis && (Math.abs(totalDx) > 8 || Math.abs(totalDy) > 8)) {
            lockAxis = Math.abs(totalDx) >= Math.abs(totalDy) ? 'x' : 'y';
          }
          if (lockAxis === 'y') return;

          if (Math.abs(totalDx) > 10) {
            didDrag = true;
            carouselStage.classList.add('is-dragging');
          }

          const stepDx = e.clientX - lastStepX;
          if (Math.abs(stepDx) >= 65) {
            rotateCarousel(stepDx < 0 ? 1 : -1);
            lastStepX = e.clientX;
            rotatedDuringDrag = true;
          }
        }

        function onPointerUp(e) {
          if (!isPointerDown) return;
          isPointerDown = false;
          carouselStage.classList.remove('is-dragging');
          window.removeEventListener('pointermove', onPointerMove);
          window.removeEventListener('pointerup', onPointerUp);
          window.removeEventListener('pointercancel', onPointerUp);

          const totalDx = e.clientX - startX;
          if (lockAxis !== 'y' && !rotatedDuringDrag && Math.abs(totalDx) >= 28) {
            didDrag = true;
            rotateCarousel(totalDx < 0 ? 1 : -1);
          }

          if (didDrag) {
            setTimeout(function () {
              didDrag = false;
            }, 60);
          }
        }

        carouselStage.addEventListener('pointerdown', function (e) {
          if (e.button !== undefined && e.button !== 0) return;
          // Jika folder sedang terbuka dan pengunjung klik foto, jangan ganggu klik foto
          if (openAlbumIdx >= 0 && e.target.closest('.rb-folder-item')) return;
          isPointerDown = true;
          didDrag = false;
          rotatedDuringDrag = false;
          lockAxis = '';
          startX = e.clientX;
          startY = e.clientY;
          lastStepX = e.clientX;

          window.addEventListener('pointermove', onPointerMove);
          window.addEventListener('pointerup', onPointerUp);
          window.addEventListener('pointercancel', onPointerUp);
        });

        let wheelAccum = 0;
        let lastWheelRotate = 0;

        carouselStage.addEventListener(
          'wheel',
          function (e) {
            const isHorizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 4;
            const isShiftScroll = e.shiftKey && Math.abs(e.deltaY) > 4;
            if (!isHorizontal && !isShiftScroll) return;

            e.preventDefault();
            const delta = isHorizontal ? e.deltaX : e.deltaY;
            wheelAccum += delta;

            const now = Date.now();
            if (Math.abs(wheelAccum) >= 40 && now - lastWheelRotate > 260) {
              rotateCarousel(wheelAccum > 0 ? 1 : -1);
              wheelAccum = 0;
              lastWheelRotate = now;
            }
          },
          { passive: false }
        );
      }

      // Render posisi awal semua folder
      folderControllers.forEach(writeFolder);
      syncCarousel();

      syncCarousel();
    } else if (activeTab === 'skills') {
      stage.innerHTML =
        '<div class="skills-proof-grid">' +
          data.skills
            .map(function (skill) {
              return (
                '<article class="skill-proof-card spotlight-surface">' +
                  '<h4>' + escapeHtml(skill.title) + '</h4>' +
                  '<p>' + formatText(skill.proof) + '</p>' +
                '</article>'
              );
            })
            .join('') +
        '</div>' +
        '<h3 class="tech-stack-heading">' + escapeHtml(data.labels.techStackTitle) + '</h3>' +
        '<div class="tech-stack-grid">' +
          data.techStack
            .map(function (tool) {
              return (
                '<div class="tech-tile spotlight-surface">' +
                  '<div class="tech-tile-icon">' + escapeHtml(tool.icon) + '</div>' +
                  '<span>' + formatText(tool.name) + '</span>' +
                '</div>'
              );
            })
            .join('') +
        '</div>';
        } else if (activeTab === 'certificates') {
      renderCertificatesTab(stage, data);
    } else if (activeTab === 'personal') {
      /* TAB DI LUAR KERJA: LARI & MENJELAJAHI ALAM (DENGAN TOMBOL BUKA DESTINASI) */
      const destList = Array.isArray(data.personal.destinations) ? data.personal.destinations : [];
      const uniqueTypes = [];
      destList.forEach(function (d) {
        if (d.type && uniqueTypes.indexOf(d.type) === -1) uniqueTypes.push(d.type);
      });

      const paragraphsHtml = (data.personal.travelParagraphs || [])
        .map(function (par) {
          return '<p>' + formatText(par) + '</p>';
        })
        .join('');

      const pillsHtml =
        '<span class="travel-meta-pill accent">🧭 ' + destList.length + ' ' + escapeHtml(data.labels.destinationsUnit) + '</span>' +
        uniqueTypes
          .map(function (t) {
            return '<span class="travel-meta-pill">' + escapeHtml(t) + '</span>';
          })
          .join('');

      stage.innerHTML =
        '<div class="personal-grid">' +
          '<article class="personal-card spotlight-surface">' +
            '<div class="personal-photo-box" id="running-photo-slot"></div>' +
            '<h3>' + escapeHtml(data.personal.runningTitle) + '</h3>' +
            '<p style="flex:1;">' + formatText(data.personal.runningText) + '</p>' +
            '<div class="travel-card-footer">' +
              '<a href="' + escapeHtml(SITE_CONFIG.contacts.strava) + '" target="_blank" rel="noopener" class="btn btn-primary">' +
                escapeHtml(data.labels.stravaBtn) +
              '</a>' +
            '</div>' +
          '</article>' +
          '<article class="personal-card spotlight-surface">' +
            '<span class="project-tag">⛰ ' + escapeHtml(data.personal.travelModalTag) + '</span>' +
            '<h3>' + escapeHtml(data.personal.travelTitle) + '</h3>' +
            '<div class="travel-paragraphs">' + paragraphsHtml + '</div>' +
            '<div class="travel-meta-pills">' + pillsHtml + '</div>' +
            '<div class="travel-card-footer">' +
              '<button type="button" id="open-travel-btn" class="btn btn-primary">' +
                '<span>🧭</span>' +
                '<span>' + escapeHtml(data.personal.travelBtn) + '</span>' +
                '<span aria-hidden="true">↗</span>' +
              '</button>' +
            '</div>' +
          '</article>' +
        '</div>';

      mountSmartImage(document.getElementById('running-photo-slot'), {
        src: SITE_CONFIG.photos.running,
        alt: data.personal.runningTitle,
        hint: data.personal.runningPhotoHint,
        icon: '🏃'
      });

      const openTravelBtn = document.getElementById('open-travel-btn');
      if (openTravelBtn) {
        openTravelBtn.addEventListener('click', function () {
          activeTravelFilter = 'ALL';
          openTravelModal();
        });
      }
    }

    bindSpotlightSurfaces();
  }

  /* -----------------------------------------------------------------------
     MODAL STUDI KASUS PROYEK, LIGHTBOX KEPANITIAAN & GALERI JELAJAH ALAM
     ----------------------------------------------------------------------- */
  /* =========================================================================
     BAGIAN SERTIFIKASI: CAROUSEL 3D (1 FILE) & MODAL GAYA IG
     ========================================================================= */
  function getNormalizedCertificates(data) {
    const raw =
      data && Array.isArray(data.certificates) && data.certificates.length
        ? data.certificates
        : PORTFOLIO_DATA.id && Array.isArray(PORTFOLIO_DATA.id.certificates)
          ? PORTFOLIO_DATA.id.certificates
          : [];

    return raw.map(function (cert, idx) {
      return Object.assign({}, cert, {
        id: cert && cert.id ? String(cert.id) : 'cert-' + (idx + 1),
        image: cert && cert.image ? String(cert.image) : '',
        title: cert && cert.title ? cert.title : (currentLang === 'id' ? 'Sertifikat ' + (idx + 1) : 'Certificate ' + (idx + 1)),
        issuer: cert && cert.issuer ? cert.issuer : '',
        year: cert && cert.year ? cert.year : '',
        category: cert && cert.category ? cert.category : (currentLang === 'id' ? 'Sertifikat' : 'Certificate'),
        desc: cert && cert.desc ? cert.desc : ''
      });
    });
  }

  function openCertLightbox(cert) {
    if (!cert) return;

    let overlay = document.getElementById('cert-lightbox');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'cert-lightbox';
      overlay.className = 'cert-lightbox';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.innerHTML =
        '<button type="button" class="cert-lightbox-close" id="cert-lightbox-close" aria-label="Tutup">×</button>' +
        '<div class="cert-lightbox-frame">' +
          '<img class="cert-lightbox-img" id="cert-lightbox-img" alt="" />' +
          '<div id="cert-lightbox-empty" style="display:none;padding:2.2rem 1.8rem;border-radius:12px;background:#0f172a;border:1px solid rgba(148,163,184,0.25);color:#cbd5e1;text-align:center;max-width:420px;">' +
            '<div style="font-size:2rem;margin-bottom:0.5rem;">🏅</div>' +
            '<div style="font-weight:700;color:#f8fafc;margin-bottom:0.35rem;">Gambar Sertifikat Belum Dimasukkan</div>' +
            '<div id="cert-lightbox-empty-path" style="font-size:0.82rem;color:#94a3b8;"></div>' +
          '</div>' +
          '<div>' +
            '<p class="cert-lightbox-caption" id="cert-lightbox-caption"></p>' +
            '<p class="cert-lightbox-sub" id="cert-lightbox-sub"></p>' +
            '<p class="cert-lightbox-desc" id="cert-lightbox-desc"></p>' +
          '</div>' +
        '</div>';
      document.body.appendChild(overlay);

      function closeLightbox() {
        overlay.classList.remove('is-open');
        document.body.style.overflow = '';
      }

      document.getElementById('cert-lightbox-close').addEventListener('click', closeLightbox);
      overlay.addEventListener('click', function (e) {
        if (e.target === overlay) closeLightbox();
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && overlay.classList.contains('is-open')) {
          closeLightbox();
        }
      });
    }

    const imgEl = document.getElementById('cert-lightbox-img');
    const emptyEl = document.getElementById('cert-lightbox-empty');
    const emptyPathEl = document.getElementById('cert-lightbox-empty-path');
    const capEl = document.getElementById('cert-lightbox-caption');
    const subEl = document.getElementById('cert-lightbox-sub');
    const descEl = document.getElementById('cert-lightbox-desc');
    const briefDesc = cert.summary || cert.desc || '';

    capEl.textContent = cert.title || '';
    subEl.textContent = [cert.issuer, cert.year].filter(Boolean).join(' • ');
    descEl.textContent = briefDesc;
    descEl.style.display = briefDesc ? 'block' : 'none';

    if (cert.image) {
      imgEl.style.display = 'block';
      emptyEl.style.display = 'none';
      imgEl.onerror = function () {
        imgEl.style.display = 'none';
        emptyEl.style.display = 'block';
        emptyPathEl.textContent = 'Pastikan file gambar ada di: ' + cert.image;
      };
      imgEl.src = cert.image;
      imgEl.alt = cert.title || 'Sertifikat';
    } else {
      imgEl.style.display = 'none';
      emptyEl.style.display = 'block';
      emptyPathEl.textContent = 'Tambahkan alamat file gambar (image) di data.js';
    }

    document.body.style.overflow = 'hidden';
    requestAnimationFrame(function () {
      overlay.classList.add('is-open');
    });
  }

  function renderCertificatesTab(stage, data) {
    const isId = currentLang === 'id';
    const items = getNormalizedCertificates(data);
    const total = items.length;

    if (!total) {
      stage.innerHTML =
        '<div class="cert-empty-note" style="text-align:center;padding:2.5rem 1.25rem;opacity:0.85;">' +
          '<p>' + (isId ? 'Belum ada data sertifikasi yang dimasukkan di data.js.' : 'No certification items found in data.js yet.') + '</p>' +
        '</div>';
      return;
    }

    const viewText = isId ? 'Perbesar Sertifikat' : 'View Certificate';

    stage.innerHTML =
      '<div class="bento-certs-grid">' +
        items
          .map(function (cert, idx) {
            const metaLine = [cert.issuer, cert.year].filter(Boolean).join(' • ');
            const briefDesc = cert.summary || cert.desc || '';
            return (
              '<article class="bento-cert-card" tabindex="0" role="button" data-cert-idx="' + idx + '" aria-label="' + escapeHtml(cert.title) + '">' +
                '<div class="bento-proj-media" id="bento-cert-media-' + escapeHtml(cert.id) + '"></div>' +
                '<div class="bento-proj-overlay">' +
                  '<div class="bento-proj-info">' +
                    (metaLine ? '<span class="bento-cert-meta">' + formatText(metaLine) + '</span>' : '') +
                    '<h3 class="bento-proj-title">' + formatText(cert.title) + '</h3>' +
                    (briefDesc ? '<p class="bento-cert-summary">' + formatText(briefDesc) + '</p>' : '') +
                    '<span class="bento-proj-cta"><span>' + escapeHtml(viewText) + '</span><span class="bento-proj-cta-arrow" aria-hidden="true">↗</span></span>' +
                  '</div>' +
                '</div>' +
              '</article>'
            );
          })
          .join('') +
      '</div>';

    items.forEach(function (cert) {
      const mediaEl = document.getElementById('bento-cert-media-' + cert.id);
      if (!mediaEl) return;

      function renderCertFallback() {
        const fname = getFileName(cert.image);
        mediaEl.innerHTML =
          '<div class="bento-proj-fallback">' +
            '<span class="bento-proj-fallback-icon">🏅</span>' +
            '<span class="bento-proj-fallback-file">' + escapeHtml(fname ? 'images/' + fname : (isId ? 'Slot Sertifikat' : 'Certificate Slot')) + '</span>' +
          '</div>';
      }

      if (!cert.image) {
        renderCertFallback();
        return;
      }

      const img = new Image();
      img.alt = cert.title;
      img.loading = 'lazy';
      img.addEventListener('error', renderCertFallback);
      img.src = cert.image;
      mediaEl.appendChild(img);
    });

    stage.querySelectorAll('[data-cert-idx]').forEach(function (card) {
      const idx = Number(card.getAttribute('data-cert-idx'));
      const cert = items[idx];
      if (!cert) return;

      card.addEventListener('click', function () {
        openCertLightbox(cert);
      });
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openCertLightbox(cert);
        }
      });
    });
  }

  function openCommitteeLightbox(albumId, startIndex, keepLock) {
    const data = PORTFOLIO_DATA[currentLang];
    const isId = currentLang === 'id';
    const item = data.committee.find(function (c) {
      return c.id === albumId;
    });
    if (!item || !item.photos || !item.photos.length) return;

    const modal = document.getElementById('project-modal');
    const panel = modal ? modal.querySelector('.modal-panel') : null;
    const body = document.getElementById('modal-body');
    if (!modal || !body) return;

    const total = item.photos.length;
    const clampedIdx = Math.max(0, Math.min(total - 1, startIndex || 0));

    // Jika arsip acara & bahasa yang sama sudah terbuka, cukup geser slidenya
    if (
      !modal.hidden &&
      activeAlbumId === albumId &&
      modal.dataset.archiveLang === currentLang &&
      typeof window._archiveGoToSlide === 'function'
    ) {
      window._archiveGoToSlide(clampedIdx);
      return;
    }

    activeProjectId = null;
    activeTravelModal = false;
    activeAlbumId = albumId;
    activeAlbumIndex = clampedIdx;
    modal.dataset.archiveLang = currentLang;

    if (panel) {
      panel.classList.remove('travel-modal-panel');
      panel.classList.remove('lightbox-panel');
    }

    const eventCode = String(item.id || 'EVENT')
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, '_');

    const slidesHtml = item.photos
      .map(function (p, idx) {
        return '<div class="ai-archive-slide" id="archive-slide-' + idx + '"></div>';
      })
      .join('');

    const thumbsHtml = item.photos
      .map(function (p, idx) {
        return (
          '<button type="button" class="ai-archive-thumb' + (idx === activeAlbumIndex ? ' active' : '') + '" data-archive-idx="' + idx + '" aria-label="' + escapeHtml((p.caption || item.title) + ' — ' + (idx + 1)) + '">' +
            '<span class="ai-archive-thumb-media" id="archive-thumb-' + idx + '"></span>' +
            '<span class="ai-archive-thumb-num">' + String(idx + 1).padStart(2, '0') + '</span>' +
          '</button>'
        );
      })
      .join('');

    const docLabel = isId ? 'DOK' : 'DOC';

    body.innerHTML =
      '<article class="ai-archive-viewer">' +
        /* 1. Bilah Header Arsip AI Lab */
        '<div class="ai-case-topbar">' +
          '<div class="ai-case-topbar-left">' +
            '<span class="ai-case-dot-live" aria-hidden="true"></span>' +
            '<span class="ai-case-sys-code">EVENT_ARCHIVE // ' + escapeHtml(eventCode) + '</span>' +
          '</div>' +
          '<div class="ai-case-topbar-right">' +
            '<span class="ai-case-tag-pill">' + formatText(item.year) + '</span>' +
            '<button type="button" class="ai-case-share-btn" id="archive-share-btn">' +
              '<span>' + (isId ? 'Bagikan' : 'Share') + '</span>' +
              '<span aria-hidden="true">↗</span>' +
            '</button>' +
          '</div>' +
        '</div>' +

        /* 2. Identitas Acara & Peran */
        '<header class="ai-archive-head">' +
          '<div class="ai-archive-role-row">' +
            '<span class="ai-archive-role-pill' + (item.highlight ? ' is-highlight' : '') + '">' +
              (item.highlight ? '★ ' : '') + formatText(item.role) +
            '</span>' +
            '<span class="ai-archive-count-pill">' +
              String(total).padStart(2, '0') + ' ' + escapeHtml(data.labels.photosUnit) +
            '</span>' +
          '</div>' +
          '<h3 class="ai-case-title" id="modal-title">' + formatText(item.title) + '</h3>' +
          '<p class="ai-case-summary">' + formatText(item.desc) + '</p>' +
        '</header>' +

        /* 3. Layar Galeri Dokumentasi (Geser / Panah / Keyboard) */
        '<div class="ai-case-media-shell ai-archive-shell">' +
          '<div class="ai-archive-stage" id="archive-media-stage">' +
            '<div class="ai-case-track" id="archive-track">' + slidesHtml + '</div>' +
            (total > 1
              ? '<span class="ai-case-counter" id="archive-slide-pill">' +
                  String(activeAlbumIndex + 1).padStart(2, '0') + ' / ' + String(total).padStart(2, '0') +
                '</span>' +
                '<button type="button" class="ai-case-arrow ai-case-prev" id="archive-prev" aria-label="' + (isId ? 'Foto sebelumnya' : 'Previous photo') + '">‹</button>' +
                '<button type="button" class="ai-case-arrow ai-case-next" id="archive-next" aria-label="' + (isId ? 'Foto berikutnya' : 'Next photo') + '">›</button>'
              : '') +
          '</div>' +
          '<div class="ai-case-caption-bar">' +
            '<div class="ai-case-slide-note" id="archive-slide-note"></div>' +
            (total > 1 ? '<div class="ai-archive-strip" id="archive-strip" role="tablist">' + thumbsHtml + '</div>' : '') +
          '</div>' +
        '</div>' +
      '</article>';

    // Muat foto utama & thumbnail filmstrip
    item.photos.forEach(function (p, idx) {
      const slideEl = document.getElementById('archive-slide-' + idx);
      if (slideEl) {
        mountSmartImage(slideEl, {
          src: p.src,
          alt: p.caption || item.title,
          title: data.labels.albumPlaceholderTitle,
          hint: getFileName(p.src),
          icon: '📷',
          eager: idx === activeAlbumIndex
        });
      }

      const thumbSlot = document.getElementById('archive-thumb-' + idx);
      if (thumbSlot) {
        const tImg = new Image();
        tImg.alt = p.caption || item.title;
        tImg.loading = 'lazy';
        tImg.addEventListener('error', function () {
          thumbSlot.innerHTML = '<span class="ai-archive-thumb-ph">IMG</span>';
        });
        tImg.src = p.src;
        thumbSlot.appendChild(tImg);
      }
    });

    const track = document.getElementById('archive-track');
    const pill = document.getElementById('archive-slide-pill');
    const prevBtn = document.getElementById('archive-prev');
    const nextBtn = document.getElementById('archive-next');
    const slideNoteEl = document.getElementById('archive-slide-note');
    const thumbs = body.querySelectorAll('[data-archive-idx]');

    function updateArchiveSlide(index) {
      activeAlbumIndex = Math.max(0, Math.min(total - 1, index));

      if (track) {
        track.style.transform = 'translateX(' + (-activeAlbumIndex * 100) + '%)';
      }
      if (pill) {
        pill.textContent =
          String(activeAlbumIndex + 1).padStart(2, '0') + ' / ' + String(total).padStart(2, '0');
      }
      if (prevBtn) prevBtn.hidden = activeAlbumIndex === 0;
      if (nextBtn) nextBtn.hidden = activeAlbumIndex === total - 1;

      thumbs.forEach(function (btn, i) {
        const isActive = i === activeAlbumIndex;
        btn.classList.toggle('active', isActive);
        if (isActive && typeof btn.scrollIntoView === 'function') {
          btn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        }
      });

      if (slideNoteEl) {
        const photo = item.photos[activeAlbumIndex];
        slideNoteEl.innerHTML =
          '<span class="ai-case-note-text">' +
            '<span class="ai-case-note-kicker">' +
              escapeHtml(docLabel + '_' + String(activeAlbumIndex + 1).padStart(2, '0')) +
            '</span>' +
            '<span>' + formatText(photo.caption || item.title) + '</span>' +
          '</span>' +
          '<span class="ai-case-file-pill">' + escapeHtml(getFileName(photo.src)) + '</span>';
      }
    }

    window._archiveGoToSlide = updateArchiveSlide;
    window._igGoToSlide = updateArchiveSlide;
    updateArchiveSlide(activeAlbumIndex);

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        updateArchiveSlide(activeAlbumIndex - 1);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        updateArchiveSlide(activeAlbumIndex + 1);
      });
    }

    thumbs.forEach(function (btn) {
      btn.addEventListener('click', function () {
        updateArchiveSlide(Number(btn.getAttribute('data-archive-idx')) || 0);
      });
    });

    const shareBtn = document.getElementById('archive-share-btn');
    if (shareBtn) {
      shareBtn.addEventListener('click', function () {
        const shareText = item.title + ' (' + item.role + ') — Portofolio Bhekti Nugroho';
        if (navigator.share) {
          navigator.share({
            title: item.title,
            text: shareText,
            url: window.location.href
          }).catch(function () {});
        } else {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(window.location.href).catch(function () {});
          }
          showToast(
            isId
              ? 'Tautan dokumentasi disalin: ' + shareText
              : 'Archive link copied: ' + shareText
          );
        }
      });
    }

    // Geser / Seret Foto Kiri-Kanan (Mouse & Touch)
    const mediaStage = document.getElementById('archive-media-stage');
    if (mediaStage && track && total > 1) {
      let dragging = false;
      let startX = 0;
      let startY = 0;
      let deltaX = 0;
      let axis = '';

      function onMove(e) {
        if (!dragging) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;

        if (!axis && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) {
          axis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
        }
        if (axis !== 'x') return;

        deltaX = dx;
        const stageW = mediaStage.offsetWidth || 1;
        const atEdge =
          (activeAlbumIndex === 0 && deltaX > 0) ||
          (activeAlbumIndex === total - 1 && deltaX < 0);
        const dragPct = ((atEdge ? deltaX * 0.28 : deltaX) / stageW) * 100;
        track.style.transform = 'translateX(' + (-activeAlbumIndex * 100 + dragPct) + '%)';
      }

      function onUp() {
        if (!dragging) return;
        dragging = false;
        mediaStage.classList.remove('is-dragging');
        track.classList.remove('is-dragging');
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onUp);

        if (axis === 'x' && Math.abs(deltaX) > 48) {
          updateArchiveSlide(activeAlbumIndex + (deltaX < 0 ? 1 : -1));
        } else {
          updateArchiveSlide(activeAlbumIndex);
        }
      }

      mediaStage.addEventListener('pointerdown', function (e) {
        if (e.target.closest('.ai-case-arrow')) return;
        if (e.button !== undefined && e.button !== 0) return;
        dragging = true;
        startX = e.clientX;
        startY = e.clientY;
        deltaX = 0;
        axis = '';
        mediaStage.classList.add('is-dragging');
        track.classList.add('is-dragging');
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', onUp);
      });
    }

    modal.hidden = false;
    if (!keepLock) {
      document.body.style.overflow = 'hidden';
    }
  }

  /* MODAL GALERI DESTINASI ALAM ("Mari Berjelajah Bersama Saya") */
  function openTravelModal(keepLock) {
    const data = PORTFOLIO_DATA[currentLang];
    const destList = Array.isArray(data.personal.destinations) ? data.personal.destinations : [];

    activeProjectId = null;
    activeAlbumId = null;
    activeTravelModal = true;

    const modal = document.getElementById('project-modal');
    const panel = modal.querySelector('.modal-panel');
    const body = document.getElementById('modal-body');
    if (panel) {
      panel.classList.remove('lightbox-panel');
      panel.classList.add('travel-modal-panel');
    }

    const categories = [];
    destList.forEach(function (d) {
      if (d.type && categories.indexOf(d.type) === -1) categories.push(d.type);
    });

    if (activeTravelFilter !== 'ALL' && categories.indexOf(activeTravelFilter) === -1) {
      activeTravelFilter = 'ALL';
    }

    const filtered =
      activeTravelFilter === 'ALL'
        ? destList
        : destList.filter(function (d) { return d.type === activeTravelFilter; });

    const filterBtnsHtml =
      '<button type="button" class="travel-filter-btn' + (activeTravelFilter === 'ALL' ? ' active' : '') + '" data-travel-filter="ALL">' +
        escapeHtml(data.personal.travelFilterAll) + ' (' + destList.length + ')' +
      '</button>' +
      categories
        .map(function (cat) {
          const cnt = destList.filter(function (d) { return d.type === cat; }).length;
          return (
            '<button type="button" class="travel-filter-btn' + (activeTravelFilter === cat ? ' active' : '') + '" data-travel-filter="' + escapeHtml(cat) + '">' +
              escapeHtml(cat) + ' (' + cnt + ')' +
            '</button>'
          );
        })
        .join('');

    const cardsHtml = filtered
      .map(function (dest, idx) {
        return (
          '<article class="travel-modal-card">' +
            '<div class="travel-modal-thumb" id="travel-modal-thumb-' + idx + '"></div>' +
            '<div class="travel-modal-card-head">' +
              '<span class="project-tag" style="margin-bottom:0;">' + escapeHtml(dest.type) + '</span>' +
              '<span class="travel-modal-date">' + formatText(dest.date) + '</span>' +
            '</div>' +
            '<h4 class="travel-modal-name">' + formatText(dest.name) + '</h4>' +
            '<p class="travel-modal-story">' + formatText(dest.story) + '</p>' +
          '</article>'
        );
      })
      .join('');

    body.innerHTML =
      '<div class="modal-header">' +
        '<span class="project-tag">⛰ ' + escapeHtml(data.personal.travelModalTag) + '</span>' +
        '<h3 class="modal-title" id="modal-title">' + escapeHtml(data.personal.travelModalTitle) + '</h3>' +
        '<p class="modal-subtitle">' + escapeHtml(data.personal.travelModalDesc) + '</p>' +
      '</div>' +
      '<div class="travel-filter-bar">' + filterBtnsHtml + '</div>' +
      '<div class="travel-modal-grid">' + cardsHtml + '</div>';

    filtered.forEach(function (dest, idx) {
      const slot = document.getElementById('travel-modal-thumb-' + idx);
      if (slot) {
        mountSmartImage(slot, {
          src: dest.image,
          alt: dest.name,
          hint: dest.hint || getFileName(dest.image),
          icon: '⛰'
        });
      }
    });

    body.querySelectorAll('[data-travel-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeTravelFilter = btn.getAttribute('data-travel-filter') || 'ALL';
        openTravelModal(true);
      });
    });

    modal.hidden = false;
    if (!keepLock) {
      document.body.style.overflow = 'hidden';
    }
  }

  function closeModal() {
    const modal = document.getElementById('project-modal');
    if (!modal || modal.hidden) return;
    const panel = modal.querySelector('.modal-panel');
    if (panel) {
      panel.classList.remove('lightbox-panel');
      panel.classList.remove('travel-modal-panel');
    }
    modal.hidden = true;
    const body = document.getElementById('modal-body');
if (body) body.innerHTML = '';
    activeProjectId = null;
    activeAlbumId = null;
    activeTravelModal = false;
    document.body.style.overflow = '';
  }

  /* -----------------------------------------------------------------------
     7. KARTU FIND ME, FORM KIRIM LANGSUNG (WA / EMAIL) & KOMENTAR
     ----------------------------------------------------------------------- */
  function renderContactCards(data) {
    const waUrl = 'https://wa.me/' + encodeURIComponent(SITE_CONFIG.contacts.whatsappNumber);
    document.getElementById('find-me-cards').innerHTML =
      '<a href="' + escapeHtml(SITE_CONFIG.contacts.linkedin) + '" target="_blank" rel="noopener" class="findme-card">' +
        '<div class="findme-card-left">' +
          '<span class="findme-card-icon">in</span>' +
          '<div><span class="findme-card-title">LinkedIn</span><span class="findme-card-sub">Bhekti Nugroho Sudyatmoko</span></div>' +
        '</div>' +
        '<span>↗</span>' +
      '</a>' +
      '<a href="' + waUrl + '" target="_blank" rel="noopener" class="findme-card">' +
        '<div class="findme-card-left">' +
          '<span class="findme-card-icon">WA</span>' +
          '<div><span class="findme-card-title">WhatsApp</span><span class="findme-card-sub">' + escapeHtml(SITE_CONFIG.contacts.whatsappDisplay) + '</span></div>' +
        '</div>' +
        '<span>↗</span>' +
      '</a>' +
      '<a href="mailto:' + escapeHtml(SITE_CONFIG.contacts.email) + '" class="findme-card">' +
        '<div class="findme-card-left">' +
          '<span class="findme-card-icon">✉</span>' +
          '<div><span class="findme-card-title">Email</span><span class="findme-card-sub">' + escapeHtml(SITE_CONFIG.contacts.email) + '</span></div>' +
        '</div>' +
        '<span>↗</span>' +
      '</a>' +
      '<a href="' + escapeHtml(SITE_CONFIG.contacts.strava) + '" target="_blank" rel="noopener" class="findme-card">' +
        '<div class="findme-card-left">' +
          '<span class="findme-card-icon">🏃</span>' +
          '<div><span class="findme-card-title">Strava</span><span class="findme-card-sub">' + escapeHtml(data.labels.stravaBtn.replace(' ↗', '')) + '</span></div>' +
        '</div>' +
        '<span>↗</span>' +
      '</a>';
  }

  function initDirectContactForm() {
    const form = document.getElementById('direct-contact-form');
    if (!form) return;

    form.querySelectorAll('button[data-channel]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        lastSubmitChannel = btn.getAttribute('data-channel') || 'whatsapp';
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const data = PORTFOLIO_DATA[currentLang];
      const name = document.getElementById('msg-name').value.trim();
      const email = document.getElementById('msg-email').value.trim();
      const body = document.getElementById('msg-body').value.trim();

      if (!name || !email || !body) {
        showToast(data.labels.formEmptyError);
        return;
      }

      const channel =
        (e.submitter && e.submitter.getAttribute('data-channel')) || lastSubmitChannel || 'whatsapp';

      if (channel === 'email') {
        const subject =
          currentLang === 'id'
            ? 'Pesan dari Portofolio — ' + name
            : 'Portfolio Message from ' + name;
        const mailBody =
          (currentLang === 'id' ? 'Nama: ' : 'Name: ') + name + '\n' +
          'Email: ' + email + '\n\n' +
          (currentLang === 'id' ? 'Pesan:\n' : 'Message:\n') + body;

        showToast(data.labels.emailRedirectToast);
        window.location.href =
          'mailto:' + encodeURIComponent(SITE_CONFIG.contacts.email) +
          '?subject=' + encodeURIComponent(subject) +
          '&body=' + encodeURIComponent(mailBody);
      } else {
        const waMessage =
          (currentLang === 'id' ? 'Halo Bhekti, saya ' : 'Hi Bhekti, I am ') + name +
          ' (' + email + ').\n\n' + body;

        showToast(data.labels.waRedirectToast);
        window.open(
          'https://wa.me/' + encodeURIComponent(SITE_CONFIG.contacts.whatsappNumber) + '?text=' + encodeURIComponent(waMessage),
          '_blank',
          'noopener'
        );
      }

      form.reset();
    });
  }

  /* KOMENTAR PENGUNJUNG (LOKAL + SIAP DISAMBUNG GOOGLE APPS SCRIPT) */
  function loadComments() {
    if (SITE_CONFIG.commentsApiUrl) {
      fetch(SITE_CONFIG.commentsApiUrl)
        .then(function (res) { return res.json(); })
        .then(function (rows) {
          if (Array.isArray(rows)) {
            userComments = rows;
            renderCommentsList();
          }
        })
        .catch(function () {
          loadLocalComments();
        });
    } else {
      loadLocalComments();
    }
  }

  function loadLocalComments() {
    try {
      const saved = JSON.parse(localStorage.getItem(COMMENTS_STORAGE_KEY) || '[]');
      userComments = Array.isArray(saved) ? saved : [];
    } catch (err) {
      userComments = [];
    }
    renderCommentsList();
  }

  function saveLocalComments() {
    try {
      localStorage.setItem(COMMENTS_STORAGE_KEY, JSON.stringify(userComments));
    } catch (err) {
      userComments.forEach(function (c, i) {
        if (i > 4) c.avatar = '';
      });
      try {
        localStorage.setItem(COMMENTS_STORAGE_KEY, JSON.stringify(userComments));
      } catch (e2) {}
    }
  }

  function renderCommentsList() {
    const data = PORTFOLIO_DATA[currentLang];
    const listEl = document.getElementById('comments-list');
    const countEl = document.getElementById('comments-count');
    const modeEl = document.getElementById('comments-mode-pill');
    if (!listEl) return;

    const allComments = [data.pinnedComment].concat(userComments);
    if (countEl) countEl.textContent = '(' + allComments.length + ')';
    if (modeEl) {
      modeEl.textContent = SITE_CONFIG.commentsApiUrl
        ? data.labels.commentsOnlineMode
        : data.labels.commentsLocalMode;
    }

    listEl.innerHTML = allComments
      .map(function (item) {
        const avatarHtml = item.avatar
          ? '<img src="' + escapeHtml(item.avatar) + '" alt="' + escapeHtml(item.author) + '" />'
          : escapeHtml(getInitials(item.author));

        return (
          '<article class="comment-item' + (item.pinned ? ' is-pinned' : '') + '">' +
            '<div class="comment-avatar">' + avatarHtml + '</div>' +
            '<div class="comment-body">' +
              '<div class="comment-meta">' +
                '<span class="comment-author">' +
                  escapeHtml(item.author) +
                  (item.pinned
                    ? '<span class="comment-pin-badge">📌 ' + escapeHtml(data.labels.pinnedBadge) + '</span>'
                    : '') +
                '</span>' +
                '<span class="comment-date">' + escapeHtml(item.date) + '</span>' +
              '</div>' +
              '<p class="comment-text">' + escapeHtml(item.text) + '</p>' +
            '</div>' +
          '</article>'
        );
      })
      .join('');
  }

  function compressAvatarFile(file, callback) {
    const reader = new FileReader();
    reader.onload = function (ev) {
      const img = new Image();
      img.onload = function () {
        const size = 120;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');

        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);

        callback(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  function initCommentForm() {
    const form = document.getElementById('comment-form');
    const fileInput = document.getElementById('comment-photo-input');
    const triggerBtn = document.getElementById('comment-photo-trigger');
    const previewWrap = document.getElementById('comment-photo-preview');
    const thumbImg = document.getElementById('comment-photo-thumb');
    const clearBtn = document.getElementById('comment-photo-clear');

    if (!form) return;

    function resetPhotoSelection() {
      pendingCommentAvatar = '';
      if (fileInput) fileInput.value = '';
      if (previewWrap) previewWrap.hidden = true;
      if (thumbImg) thumbImg.removeAttribute('src');
    }

    if (triggerBtn && fileInput) {
      triggerBtn.addEventListener('click', function () {
        fileInput.click();
      });

      fileInput.addEventListener('change', function () {
        const file = fileInput.files && fileInput.files[0];
        if (!file) return;

        if (file.size > 5 * 1024 * 1024) {
          showToast(PORTFOLIO_DATA[currentLang].labels.photoTooBigError);
          resetPhotoSelection();
          return;
        }

        compressAvatarFile(file, function (dataUrl) {
          pendingCommentAvatar = dataUrl;
          if (thumbImg) thumbImg.src = dataUrl;
          if (previewWrap) previewWrap.hidden = false;
        });
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', resetPhotoSelection);
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const data = PORTFOLIO_DATA[currentLang];
      const author = document.getElementById('comment-name').value.trim();
      const text = document.getElementById('comment-text').value.trim();

      if (!author || !text) {
        showToast(data.labels.commentEmptyError);
        return;
      }

      const now = new Date();
      const dateStr = now.toLocaleDateString(currentLang === 'id' ? 'id-ID' : 'en-US', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      });

      const newComment = {
        author: author,
        text: text,
        avatar: pendingCommentAvatar,
        date: dateStr,
        pinned: false
      };

      userComments.unshift(newComment);

      if (SITE_CONFIG.commentsApiUrl) {
        fetch(SITE_CONFIG.commentsApiUrl, {
          method: 'POST',
          body: JSON.stringify(newComment)
        }).catch(function () {});
      } else {
        saveLocalComments();
      }

      renderCommentsList();
      form.reset();
      resetPhotoSelection();
      showToast(data.labels.commentAdded);
    });
  }

  /* -----------------------------------------------------------------------
     ANIMASI MUNCUL SAAT SCROLL (REVEAL) & KONTROL UMUM
     ----------------------------------------------------------------------- */
  function initRevealObserver() {
    if (revealObserver) revealObserver.disconnect();

    const els = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }

    revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    els.forEach(function (el) { revealObserver.observe(el); });
  }

  function initControls() {
    const themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) {
      themeBtn.addEventListener('click', function () {
        currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', currentTheme);
        localStorage.setItem('bhekti_theme', currentTheme);
      });
    }

    const langBtn = document.getElementById('lang-toggle');
    if (langBtn) {
      langBtn.addEventListener('click', function () {
        currentLang = currentLang === 'id' ? 'en' : 'id';
        activeTravelFilter = 'ALL';
        localStorage.setItem('bhekti_lang', currentLang);
        renderAll();
      });
    }

    document.querySelectorAll('#floating-nav .nav-item').forEach(function (link) {
      link.addEventListener('click', function () {
        document.querySelectorAll('#floating-nav .nav-item').forEach(function (l) {
          l.classList.remove('active');
        });
        link.classList.add('active');
        positionNavSparkle();
      });
    });

    const cvBtn = document.getElementById('about-cv-btn');
    if (cvBtn) {
      cvBtn.addEventListener('click', function (e) {
        if (!SITE_CONFIG.cvReady) {
          e.preventDefault();
          showToast(PORTFOLIO_DATA[currentLang].labels.cvNotReady);
        }
      });
    }

    const modalClose = document.getElementById('modal-close');
    const modalBackdrop = document.getElementById('modal-backdrop');
    if (modalClose) modalClose.addEventListener('click', closeModal);
    if (modalBackdrop) modalBackdrop.addEventListener('click', closeModal);

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeModal();
      } else if (activeAlbumId && e.key === 'ArrowRight') {
        openCommitteeLightbox(activeAlbumId, activeAlbumIndex + 1, true);
      } else if (activeAlbumId && e.key === 'ArrowLeft') {
        openCommitteeLightbox(activeAlbumId, activeAlbumIndex - 1, true);
      }
    });

    window.addEventListener('scroll', updateScrollUI, { passive: true });
    window.addEventListener('resize', positionNavSparkle, { passive: true });
  }

  /* -----------------------------------------------------------------------
     JALANKAN SEMUA FITUR SAAT HALAMAN SIAP
     ----------------------------------------------------------------------- */
  /* -----------------------------------------------------------------------
     EFEK PARALLAX HALUS: HERO + JENDELA FOTO (OTOMATIS RINGAN DI HP)
     ----------------------------------------------------------------------- */
  function initScrollParallax() {
    const reducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    let currentY = window.scrollY || 0;
    let targetY = currentY;
    let rafId = null;

    function findHeroLeftColumn(heroSec, widgetCard) {
      const anchor =
        document.getElementById('hero-subtagline') || document.getElementById('hero-line-1');
      if (!heroSec || !anchor) return null;
      let node = anchor;
      while (node && node.parentElement && node.parentElement !== heroSec) {
        if (
          widgetCard &&
          node.parentElement.contains(widgetCard) &&
          !node.contains(widgetCard)
        ) {
          return node;
        }
        node = node.parentElement;
      }
      return node !== heroSec ? node : null;
    }

    function applyPhotoParallax(box, imgs, maxShift) {
      if (!box || !imgs || !imgs.length) return;
      const rect = box.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      if (rect.bottom < -120 || rect.top > vh + 120) return;

      const progress = (rect.top + rect.height / 2 - vh / 2) / (vh / 2);
      const clamped = Math.max(-1, Math.min(1, progress));
      const offset = clamped * maxShift;

      imgs.forEach(function (img) {
        img.style.transform = 'translate3d(0, ' + offset.toFixed(1) + 'px, 0) scale(1.1)';
      });
    }

    function resetAll() {
      const heroSec = document.getElementById('hero');
      const widgetCard =
        document.querySelector('#hero .widget-card') || document.querySelector('.widget-card');
      const heroLeft = findHeroLeftColumn(heroSec, widgetCard);
      if (heroLeft) {
        heroLeft.style.transform = '';
        heroLeft.style.opacity = '';
      }
      if (widgetCard) {
        widgetCard.style.transform = '';
      }
      document
        .querySelectorAll('#photo-reveal-stage img, #running-photo-slot img')
        .forEach(function (img) {
          img.style.transform = '';
        });
    }

    function renderFrame() {
      if (window.innerWidth < 768) {
        resetAll();
        rafId = null;
        return;
      }

      currentY += (targetY - currentY) * 0.12;
      if (Math.abs(targetY - currentY) < 0.25) {
        currentY = targetY;
      }

      // 1. Parallax Hero (kolom teks & kartu lanyard bergerak pada kedalaman berbeda)
      const heroSec = document.getElementById('hero');
      const widgetCard =
        document.querySelector('#hero .widget-card') || document.querySelector('.widget-card');
      const heroLeft = findHeroLeftColumn(heroSec, widgetCard);

      if (heroSec) {
        const heroH = Math.max(heroSec.offsetHeight || 700, 500);
        const ratio = Math.max(0, Math.min(1, currentY / heroH));

        if (heroLeft) {
          const leftShift = Math.min(currentY * 0.22, 130);
          heroLeft.style.transform = 'translate3d(0, ' + leftShift.toFixed(1) + 'px, 0)';
          heroLeft.style.opacity = String(Math.max(0.18, 1 - ratio * 0.85).toFixed(3));
        }
        if (widgetCard) {
          const cardShift = Math.min(currentY * 0.1, 65);
          widgetCard.style.transform = 'translate3d(0, ' + cardShift.toFixed(1) + 'px, 0)';
        }
      }

      // 2. Parallax Jendela Foto di Bagian Tentang (2 lapis foto bergerak serempak)
      const portraitStage = document.getElementById('photo-reveal-stage');
      if (portraitStage) {
        applyPhotoParallax(portraitStage, portraitStage.querySelectorAll('img'), 16);
      }

      // 3. Parallax Jendela Foto di Tab Di Luar Kerja (Lari & Alam)
      const runningSlot = document.getElementById('running-photo-slot');
      if (runningSlot) {
        applyPhotoParallax(runningSlot, runningSlot.querySelectorAll('img'), 12);
      }

      if (currentY !== targetY) {
        rafId = requestAnimationFrame(renderFrame);
      } else {
        rafId = null;
      }
    }

    function schedule() {
      targetY = window.scrollY || document.documentElement.scrollTop || 0;
      if (!rafId) {
        rafId = requestAnimationFrame(renderFrame);
      }
    }

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    schedule();
  }

  /* -----------------------------------------------------------------------
     JALANKAN SEMUA FITUR SAAT HALAMAN SIAP
     ----------------------------------------------------------------------- */
  document.addEventListener('DOMContentLoaded', function () {
    initControls();
    initDirectContactForm();
    initCommentForm();
    initStarfield();
    renderAll();
    loadComments();
    updateScrollUI();
    initScrollParallax();
    initPreloader();
  });
})();

/* =========================================================================
   SPECULAR BUTTON WEBGL2 (ADAPTASI REACT BITS)
   Target: Hero, About Me & Tab "Di Luar Kerja" (Strava & Berkelana)
   ========================================================================= */
(function () {
  const SPECULAR_CONFIG = {
    autoAnimate: false,
    proximity: 250,
    radius: 16,
    intensity: 1,
    idleIntensity: 0.38,
    shineSize: 10,
    shineFade: 34,
    thickness: 1.25,
    glow: 1,
    speed: 0.35
  };

  const PAD = 24;
  const TAU = Math.PI * 2;

  const VERTEX = `#version 300 es
in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

  const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uCenter;
uniform vec2 uHalf;
uniform float uRadius;
uniform float uPx;
uniform float uSpot;
uniform vec2 uEntry;
uniform vec3 uLineColor;
uniform vec3 uBaseColor;
uniform float uIntensity;
uniform vec2 uWindow;
uniform float uThickness;
uniform float uGlow;
out vec4 outColor;

float roundedBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

float loopPosition(vec2 p, vec2 b, float r) {
  vec2 inner = b - r;
  float arc = 1.5707963 * r;
  float quarter = inner.x + inner.y + arc;
  vec2 a = abs(p);
  vec2 q = a - inner;
  float s = q.x > 0.0 && q.y > 0.0
    ? inner.y + atan(q.y, q.x) * r
    : (q.x > q.y ? min(a.y, inner.y) : inner.y + arc + inner.x - min(a.x, inner.x));
  if (p.x < 0.0) s = p.y >= 0.0 ? 2.0 * quarter - s : 2.0 * quarter + s;
  else if (p.y < 0.0) s = 4.0 * quarter - s;
  return s / max(4.0 * quarter, 0.0001);
}

float lobe(float position, float center) {
  float gap = abs(fract(position - center + 0.5) - 0.5);
  return 1.0 - smoothstep(uWindow.x, uWindow.x + uWindow.y, gap);
}

void main() {
  vec2 p = gl_FragCoord.xy - uCenter;
  float d = roundedBox(p, uHalf, uRadius);
  float position = loopPosition(p, uHalf, uRadius);
  float key = lobe(position, uSpot);
  float back = lobe(position, uSpot + 0.5);
  float streak = key + back * 0.45;
  float width = max(uThickness * uPx * mix(1.0, max(key, back), 0.6), 0.35);
  float band = smoothstep(-width - 0.6, -width + 0.6, d) * (1.0 - smoothstep(-0.6, 0.6, d));
  float hair = smoothstep(-uPx - 0.6, -uPx + 0.6, d) * (1.0 - smoothstep(-0.6, 0.6, d));
  float inside = 1.0 - smoothstep(-0.6, 0.6, d);
  vec2 pool = (p - uEntry) / (uHalf.y * vec2(1.6, 1.1));
  float glow = streak * 0.2 * exp(-abs(d + width * 0.5) / (5.0 * uPx)) + inside * 0.08 * exp(-dot(pool, pool));
  float light = clamp((band * streak + glow * uGlow) * uIntensity, 0.0, 1.0);
  vec4 base = vec4(uBaseColor, 1.0) * hair * 0.6;
  outColor = vec4(uLineColor, 1.0) * light + base * (1.0 - light);
}`;

  const UNIFORMS = [
    'uCenter',
    'uHalf',
    'uRadius',
    'uPx',
    'uSpot',
    'uEntry',
    'uLineColor',
    'uBaseColor',
    'uIntensity',
    'uWindow',
    'uThickness',
    'uGlow'
  ];

  function clampNum(v, min, max) {
    return Math.min(max, Math.max(min, v));
  }

  function wrapNum(v) {
    return v - Math.floor(v);
  }

  function loopPos(x, y, halfX, halfY, r) {
    const innerX = halfX - r;
    const innerY = halfY - r;
    const arc = (Math.PI / 2) * r;
    const quarter = innerX + innerY + arc;
    const ax = Math.abs(x);
    const ay = Math.abs(y);
    const qx = ax - innerX;
    const qy = ay - innerY;
    let s;
    if (qx > 0 && qy > 0) s = innerY + Math.atan2(qy, qx) * r;
    else if (qx > qy) s = Math.min(ay, innerY);
    else s = innerY + arc + innerX - Math.min(ax, innerX);
    if (x < 0) s = y >= 0 ? 2 * quarter - s : 2 * quarter + s;
    else if (y < 0) s = 4 * quarter - s;
    return wrapNum(s / Math.max(4 * quarter, 0.0001));
  }

  function rimPt(position, halfX, halfY, r) {
    const innerX = halfX - r;
    const innerY = halfY - r;
    const arc = (Math.PI / 2) * r;
    const quarter = innerX + innerY + arc;
    let s = wrapNum(position) * 4 * quarter;
    let signX = 1;
    let signY = 1;
    if (s > 3 * quarter) {
      s = 4 * quarter - s;
      signY = -1;
    } else if (s > 2 * quarter) {
      s -= 2 * quarter;
      signX = -1;
      signY = -1;
    } else if (s > quarter) {
      s = 2 * quarter - s;
      signX = -1;
    }
    let x = innerX - (s - innerY - arc);
    let y = halfY;
    if (s <= innerY) {
      x = halfX;
      y = s;
    } else if (s <= innerY + arc) {
      const angle = (s - innerY) / Math.max(r, 0.0001);
      x = innerX + Math.cos(angle) * r;
      y = innerY + Math.sin(angle) * r;
    }
    return [x * signX, y * signY];
  }

  function compileShader(gl, type, source) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
    gl.deleteShader(shader);
    return null;
  }

  function linkProgram(gl) {
    const v = compileShader(gl, gl.VERTEX_SHADER, VERTEX);
    const f = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT);
    const prog = gl.createProgram();
    if (!v || !f || !prog) return null;
    gl.attachShader(prog, v);
    gl.attachShader(prog, f);
    gl.bindAttribLocation(prog, 0, 'aPosition');
    gl.linkProgram(prog);
    gl.deleteShader(v);
    gl.deleteShader(f);
    if (gl.getProgramParameter(prog, gl.LINK_STATUS)) return prog;
    gl.deleteProgram(prog);
    return null;
  }

  const colorProbe = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const colorCache = new Map();
  function toRgb(value) {
    if (colorCache.has(value)) return colorCache.get(value);
    let rgb = [1, 1, 1];
    if (colorProbe) {
      colorProbe.clearRect(0, 0, 1, 1);
      colorProbe.fillStyle = '#000000';
      colorProbe.fillStyle = value;
      colorProbe.fillRect(0, 0, 1, 1);
      const px = colorProbe.getImageData(0, 0, 1, 1).data;
      rgb = [px[0] / 255, px[1] / 255, px[2] / 255];
    }
    colorCache.set(value, rgb);
    return rgb;
  }

  const activeInstances = new Map();

  function attachSpecular(el, isPrimary) {
    if (!el) return;

    const existingCanvas = el.querySelector(':scope > canvas.specular-button__light');
    if (existingCanvas && activeInstances.has(el)) {
      activeInstances.get(el).wake();
      return;
    }

    if (activeInstances.has(el)) {
      activeInstances.get(el).destroy();
      activeInstances.delete(el);
    }

    el.classList.add('specular-button');
    el.classList.toggle('specular-button--primary', Boolean(isPrimary));
    el.classList.toggle('specular-button--secondary', !isPrimary);
    el.style.setProperty('--sb-radius', SPECULAR_CONFIG.radius + 'px');

    let labelSpan = el.querySelector(':scope > span.specular-button__label');
    if (!labelSpan) {
      labelSpan = document.createElement('span');
      labelSpan.className = 'specular-button__label';
      while (el.firstChild) {
        labelSpan.appendChild(el.firstChild);
      }
      el.appendChild(labelSpan);
    }

    const canvas = document.createElement('canvas');
    canvas.className = 'specular-button__light';
    canvas.setAttribute('aria-hidden', 'true');
    el.insertBefore(canvas, labelSpan);

    const gl = canvas.getContext('webgl2', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false
    });
    if (!gl) return;

    const program = linkProgram(gl);
    if (!program) return;

    const uniforms = {};
    UNIFORMS.forEach(function (name) {
      uniforms[name] = gl.getUniformLocation(program, name);
    });

    const buffer = gl.createBuffer();
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);

    const reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const view = { width: 1, height: 1, ratio: 1 };
    const pointer = { x: 0, y: 0, known: false };
    const state = { spot: 0, level: 0, press: 0, ready: false };
    let raf = 0;
    let last = 0;
    let visible = true;
    let alive = true;

    function cornerRadius() {
      return Math.min(SPECULAR_CONFIG.radius, view.width / 2, view.height / 2);
    }

    function restSpot() {
      const r = cornerRadius();
      const inset = r * (1 - Math.SQRT1_2);
      return loopPos(inset - view.width / 2, view.height / 2 - inset, view.width / 2, view.height / 2, r);
    }

    function aim() {
      if (el.disabled || !pointer.known) return null;
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      const scale = rect.width / view.width || 1;
      const halfX = view.width / 2;
      const halfY = view.height / 2;
      const x = (pointer.x - rect.left - rect.width / 2) / scale;
      const y = (rect.top + rect.height / 2 - pointer.y) / scale;
      const distance = Math.hypot(Math.max(Math.abs(x) - halfX, 0), Math.max(Math.abs(y) - halfY, 0));
      const t = clampNum(1 - distance / SPECULAR_CONFIG.proximity, 0, 1);
      const near = t * t * (3 - 2 * t);
      const nearest = loopPos(x, y, halfX, halfY, cornerRadius());
      if (distance > 0) return { spot: nearest, near: near };
      const depth = clampNum(Math.min(halfX - Math.abs(x), halfY - Math.abs(y)) / Math.max(halfY * 0.8, 0.001), 0, 1);
      const sway = restSpot() - (x / Math.max(halfX, 0.001)) * 0.06 - (y / Math.max(halfY, 0.001)) * 0.02;
      const offset = sway - nearest - Math.round(sway - nearest);
      return { spot: wrapNum(nearest + offset * depth * depth * (3 - 2 * depth)), near: near };
    }

    function draw() {
      if (!alive || gl.isContextLost()) return;
      const width = view.width;
      const height = view.height;
      const scaleX = canvas.width / (width + PAD * 2);
      const scaleY = canvas.height / (height + PAD * 2);
      const isLight = document.documentElement.getAttribute('data-theme') === 'light';

      const lineHex = isPrimary
        ? (isLight ? '#2563eb' : '#60a5fa')
        : (isLight ? '#334155' : '#ffffff');
      const baseHex = isPrimary
        ? (isLight ? '#93c5fd' : '#2b4a78')
        : (isLight ? '#cbd5e1' : '#525252');

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(program);
      gl.uniform2f(uniforms.uCenter, (PAD + width / 2) * scaleX, (PAD + height / 2) * scaleY);
      gl.uniform2f(uniforms.uHalf, (width / 2) * scaleX, (height / 2) * scaleY);
      gl.uniform1f(uniforms.uRadius, Math.min(SPECULAR_CONFIG.radius, width / 2, height / 2) * scaleX);
      gl.uniform1f(uniforms.uPx, view.ratio);

      const r = Math.min(SPECULAR_CONFIG.radius, width / 2, height / 2);
      const rim = rimPt(state.spot, width / 2, height / 2, r);
      const rimLen = Math.max(Math.hypot(rim[0], rim[1]), 0.0001);
      const pull = 1 - Math.min(0.35 * (height / 2), rimLen) / rimLen;

      gl.uniform1f(uniforms.uSpot, state.spot);
      gl.uniform2f(uniforms.uEntry, rim[0] * pull * scaleX, rim[1] * pull * scaleY);
      gl.uniform3fv(uniforms.uLineColor, toRgb(lineHex));
      gl.uniform3fv(uniforms.uBaseColor, toRgb(baseHex));
      gl.uniform1f(uniforms.uIntensity, SPECULAR_CONFIG.intensity * (state.level + state.press * 0.8));
      gl.uniform2f(
        uniforms.uWindow,
        SPECULAR_CONFIG.shineSize / 360 + state.press * 0.06,
        SPECULAR_CONFIG.shineFade / 360 + 0.0001
      );
      gl.uniform1f(uniforms.uThickness, SPECULAR_CONFIG.thickness);
      gl.uniform1f(uniforms.uGlow, SPECULAR_CONFIG.glow);
      gl.bindVertexArray(vao);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindVertexArray(null);
    }

    function frame(now) {
      raf = 0;
      if (!visible || !alive) return;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      const target = aim();
      const spinning = SPECULAR_CONFIG.autoAnimate && !reduce;
      const steering = !!target && target.near > 0;

      if (!state.ready) {
        state.spot = restSpot();
        state.level = SPECULAR_CONFIG.autoAnimate ? 1 : SPECULAR_CONFIG.idleIntensity;
        state.ready = true;
      }

      let diff = 0;
      if (spinning && !steering) {
        state.spot = wrapNum(state.spot + (SPECULAR_CONFIG.speed / TAU) * dt);
      } else {
        diff = (steering ? target.spot : restSpot()) - state.spot;
        diff -= Math.round(diff);
        state.spot = wrapNum(state.spot + diff * (1 - Math.exp(-dt * 8)));
      }

      const targetLevel = SPECULAR_CONFIG.autoAnimate
        ? 1
        : SPECULAR_CONFIG.idleIntensity + (1 - SPECULAR_CONFIG.idleIntensity) * (target ? target.near : 0);
      state.level += (targetLevel - state.level) * (1 - Math.exp(-dt * 7));
      state.press *= Math.exp(-dt * 5);

      draw();

      const settling = Math.abs(diff) > 0.0002 || Math.abs(targetLevel - state.level) > 0.001 || state.press > 0.002;
      if (settling || (spinning && !steering)) {
        raf = requestAnimationFrame(frame);
      } else {
        last = 0;
      }
    }

    function wake() {
      if (!raf && visible && alive) raf = requestAnimationFrame(frame);
    }

    function measure() {
      if (!alive) return;
      const rect = el.getBoundingClientRect();
      view.width = Math.max(1, el.offsetWidth || rect.width || 120);
      view.height = Math.max(1, el.offsetHeight || rect.height || 44);
      view.ratio = Math.min(window.devicePixelRatio || 1, 3);
      canvas.width = Math.max(1, Math.round((view.width + PAD * 2) * view.ratio));
      canvas.height = Math.max(1, Math.round((view.height + PAD * 2) * view.ratio));
      if (state.ready) draw();
      wake();
    }

    function onMove(ev) {
      pointer.x = ev.clientX;
      pointer.y = ev.clientY;
      pointer.known = true;
      wake();
    }

    function onDown(ev) {
      pointer.x = ev.clientX;
      pointer.y = ev.clientY;
      pointer.known = true;
      if (!el.disabled) state.press = 1;
      wake();
    }

    function onEnd(ev) {
      if (ev.pointerType === 'mouse') return;
      pointer.known = false;
      wake();
    }

    function onLeave() {
      pointer.known = false;
      wake();
    }

    let ro = null;
    if (typeof ResizeObserver === 'function') {
      ro = new ResizeObserver(measure);
      ro.observe(el);
    }

    let io = null;
    if (typeof IntersectionObserver === 'function') {
      io = new IntersectionObserver(function (entries) {
        visible = entries.some(function (entry) { return entry.isIntersecting; });
        if (visible) {
          last = 0;
          wake();
        }
      });
      io.observe(el);
    }

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onEnd, { passive: true });
    window.addEventListener('pointercancel', onEnd, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    el.addEventListener('pointerdown', onDown);
    measure();

    activeInstances.set(el, {
      wake: wake,
      redraw: draw,
      destroy: function () {
        alive = false;
        if (raf) cancelAnimationFrame(raf);
        if (ro) ro.disconnect();
        if (io) io.disconnect();
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onEnd);
        window.removeEventListener('pointercancel', onEnd);
        document.documentElement.removeEventListener('pointerleave', onLeave);
        el.removeEventListener('pointerdown', onDown);
        gl.deleteBuffer(buffer);
        gl.deleteVertexArray(vao);
        gl.deleteProgram(program);
      }
    });
  }

  function findFourTargetButtons() {
    const targets = [];
    const seen = new Set();

    function addTarget(el, isPrimary) {
      if (!el || seen.has(el)) return;
      if (el.classList.contains('social-square')) return;
      seen.add(el);
      targets.push({ el: el, isPrimary: isPrimary });
    }

    // 1 & 2. Tombol di Hero: Proyek & Hubungi Saya
    const hero = document.getElementById('hero');
    if (hero) {
      const heroBtns = hero.querySelectorAll(
        'a[href="#portfolio"], a[href="#contact"], .hero-actions a, .hero-actions button, .hero-cta a, .hero-cta button, .btn, .btn-primary, .btn-secondary'
      );
      heroBtns.forEach(function (btn) {
        if (btn.closest('.widget-card') || btn.closest('.hero-socials') || btn.classList.contains('social-square')) return;
        const href = (btn.getAttribute('href') || '').toLowerCase();
        const txt = (btn.textContent || '').toLowerCase();
        const isPrimary =
          href.indexOf('portfolio') >= 0 ||
          txt.indexOf('proyek') >= 0 ||
          txt.indexOf('project') >= 0 ||
          btn.classList.contains('btn-primary');
        addTarget(btn, isPrimary);
      });
    }

    // 3 & 4. Tombol di About Me: Lihat CV & Lihat Proyek
    const cvBtn = document.getElementById('about-cv-btn');
    if (cvBtn) {
      addTarget(cvBtn, true);
      if (cvBtn.parentElement) {
        cvBtn.parentElement.querySelectorAll('a, button').forEach(function (sib) {
          if (sib !== cvBtn) addTarget(sib, false);
        });
      }
    }

    const about = document.getElementById('about');
    if (about) {
      about
        .querySelectorAll('a[href="#portfolio"], .about-actions a, .about-actions button, .about-cta a, .about-cta button')
        .forEach(function (btn) {
          const isCv = btn.id === 'about-cv-btn' || (btn.textContent || '').toLowerCase().indexOf('cv') >= 0;
          addTarget(btn, isCv);
        });
    }

    // 5 & 6. Tombol di tab "Di Luar Kerja": Lihat Profil Strava & Mari Berkelana Bersamaku
    const portfolioSec = document.getElementById('portfolio');
    if (portfolioSec) {
      portfolioSec.querySelectorAll('a, button').forEach(function (ctrl) {
        if (ctrl.closest('#portfolio-tabs')) return;
        const txt = (ctrl.textContent || '').trim().toLowerCase();
        const href = (ctrl.getAttribute('href') || '').toLowerCase();
        const isStrava = href.indexOf('strava') >= 0 || txt.indexOf('strava') >= 0;
        const isWander =
          txt.indexOf('berkelana') >= 0 ||
          txt.indexOf('wander') >= 0 ||
          txt.indexOf('jelajah') >= 0 ||
          txt.indexOf('explore') >= 0;
        if (isStrava || isWander) {
          addTarget(ctrl, false);
        }
      });
    }

    return targets;
  }

  function syncSpecularButtons() {
    findFourTargetButtons().forEach(function (item) {
      attachSpecular(item.el, item.isPrimary);
    });
  }

  function initSpecularSystem() {
    syncSpecularButtons();

    ['hero', 'about', 'portfolio'].forEach(function (id) {
      const sec = document.getElementById(id);
      if (!sec || typeof MutationObserver !== 'function') return;
      let timer = 0;
      const mo = new MutationObserver(function () {
        clearTimeout(timer);
        timer = setTimeout(syncSpecularButtons, 40);
      });
      mo.observe(sec, { childList: true, subtree: true });
    });

    if (typeof MutationObserver === 'function') {
      const themeObserver = new MutationObserver(function () {
        activeInstances.forEach(function (inst) {
          inst.redraw();
          inst.wake();
        });
      });
      themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme']
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      setTimeout(initSpecularSystem, 60);
    });
  } else {
    setTimeout(initSpecularSystem, 60);
  }
})();

/* =========================================================================
   TEMA AI GELAP: NEURAL CYAN & ELECTRIC BLUE (DARK MODE ONLY)
   - Mengunci Dark Mode & menyembunyikan tombol ganti tema
   - Mengganti langit bintang menjadi Jaringan Saraf AI interaktif + Data Pulse
   - Menambahkan animasi AI Neural Boot (opsional via AI_THEME_CONFIG)
   ========================================================================= */
(function () {
  const AI_THEME_CONFIG = {
    useAiBootPreloader: true,        // Ubah ke false jika tetap ingin memakai video opening lama
    nodeColorBlue: '59, 130, 246',   // Electric Blue (#3b82f6)
    nodeColorCyan: '34, 211, 238',   // Neural Cyan (#22d3ee)
    maxConnectDist: 145,
    cursorConnectDist: 195
  };

  // 1. Kunci penuh ke Dark Mode Only
  function enforceDarkOnly() {
    document.documentElement.setAttribute('data-theme', 'dark');
    document.documentElement.classList.add('ai-neural-theme');
    try {
      localStorage.setItem('bhekti_theme', 'dark');
    } catch (e) {}

    const themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) {
      themeBtn.style.display = 'none';
      themeBtn.setAttribute('aria-hidden', 'true');
    }
  }

  enforceDarkOnly();

  if (typeof MutationObserver === 'function') {
    const themeLock = new MutationObserver(function () {
      if (document.documentElement.getAttribute('data-theme') !== 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
      }
    });
    themeLock.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme']
    });
  }

  // 2. Sembunyikan latar bintang lama tanpa mengganggu Lanyard 3D / SpecularButton / Folder
  function hideLegacyStarfield() {
    const legacySelectors = [
      '#starfield',
      '#stars-canvas',
      '#cosmos-canvas',
      '#bg-canvas',
      '#particle-canvas',
      '.starfield',
      '.stars-bg',
      '.shooting-star',
      '.shooting-stars',
      '.cosmos-stars'
    ];
    document.querySelectorAll(legacySelectors.join(',')).forEach(function (el) {
      if (el.id !== 'ai-neural-canvas') {
        el.style.display = 'none';
      }
    });

    document.querySelectorAll('body > canvas').forEach(function (cv) {
      if (
        cv.id !== 'ai-neural-canvas' &&
        !cv.classList.contains('lanyard-canvas') &&
        !cv.classList.contains('specular-button__light') &&
        !cv.classList.contains('folder-glass')
      ) {
        cv.style.display = 'none';
      }
    });
  }

  // 3. Bangun Jaringan Saraf AI (Neural Network + Pulsa Data + Reaksi Kursor)
  function initNeuralBackground() {
    if (document.getElementById('ai-neural-bg-layer')) return;
    hideLegacyStarfield();

    const layer = document.createElement('div');
    layer.id = 'ai-neural-bg-layer';
    layer.className = 'ai-neural-bg-layer';
    layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML =
      '<div class="ai-tech-grid"></div>' +
      '<div class="ai-ambient-orb ai-orb-blue"></div>' +
      '<div class="ai-ambient-orb ai-orb-cyan"></div>' +
      '<canvas id="ai-neural-canvas"></canvas>';

    document.body.insertBefore(layer, document.body.firstChild);

    const canvas = document.getElementById('ai-neural-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let nodes = [];
    let pulses = [];
    let rafId = 0;

    const pointer = { x: -9999, y: -9999, active: false };

    function createNodes() {
      const isMobile = width < 768;
      const count = isMobile ? 34 : Math.min(72, Math.max(46, Math.floor((width * height) / 22000)));
      nodes = [];
      for (let i = 0; i < count; i++) {
        const isCyan = i % 3 === 0;
        const speed = reduceMotion ? 0.08 : 0.24 + Math.random() * 0.34;
        const angle = Math.random() * Math.PI * 2;
        nodes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          r: isCyan ? 1.8 + Math.random() * 1.4 : 1.3 + Math.random() * 1.2,
          isCyan: isCyan,
          phase: Math.random() * Math.PI * 2
        });
      }
      pulses = [];
    }

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createNodes();
    }

    function spawnPulse(a, b) {
      if (pulses.length >= 14 || reduceMotion) return;
      pulses.push({
        ax: a.x,
        ay: a.y,
        bx: b.x,
        by: b.y,
        t: 0,
        speed: 0.022 + Math.random() * 0.02,
        isCyan: a.isCyan || b.isCyan
      });
    }

    function drawFrame(now) {
      rafId = 0;
      if (document.hidden) return;

      ctx.clearRect(0, 0, width, height);
      const tSec = now * 0.001;
      const maxDist = AI_THEME_CONFIG.maxConnectDist;
      const maxDistSq = maxDist * maxDist;
      const cursorDist = AI_THEME_CONFIG.cursorConnectDist;
      const cursorDistSq = cursorDist * cursorDist;

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;

        if (n.x < -20) n.x = width + 20;
        else if (n.x > width + 20) n.x = -20;
        if (n.y < -20) n.y = height + 20;
        else if (n.y > height + 20) n.y = -20;

        if (pointer.active && !reduceMotion) {
          const dx = pointer.x - n.x;
          const dy = pointer.y - n.y;
          const d2 = dx * dx + dy * dy;
          if (d2 > 900 && d2 < cursorDistSq) {
            const pull = (1 - Math.sqrt(d2) / cursorDist) * 0.006;
            n.x += dx * pull;
            n.y += dy * pull;
          }
        }
      }

      ctx.lineWidth = 0.85;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < maxDistSq) {
            const ratio = 1 - Math.sqrt(d2) / maxDist;
            const rgb = a.isCyan && b.isCyan ? AI_THEME_CONFIG.nodeColorCyan : AI_THEME_CONFIG.nodeColorBlue;
            ctx.strokeStyle = 'rgba(' + rgb + ', ' + (ratio * 0.24).toFixed(3) + ')';
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();

            if (ratio > 0.45 && Math.random() < 0.0012) {
              spawnPulse(a, b);
            }
          }
        }

        if (pointer.active) {
          const cdx = pointer.x - a.x;
          const cdy = pointer.y - a.y;
          const cd2 = cdx * cdx + cdy * cdy;
          if (cd2 < cursorDistSq) {
            const cRatio = 1 - Math.sqrt(cd2) / cursorDist;
            ctx.strokeStyle = 'rgba(' + AI_THEME_CONFIG.nodeColorCyan + ', ' + (cRatio * 0.42).toFixed(3) + ')';
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
          }
        }
      }

      for (let p = pulses.length - 1; p >= 0; p--) {
        const pl = pulses[p];
        pl.t += pl.speed;
        if (pl.t >= 1) {
          pulses.splice(p, 1);
          continue;
        }
        const px = pl.ax + (pl.bx - pl.ax) * pl.t;
        const py = pl.ay + (pl.by - pl.ay) * pl.t;
        const alpha = Math.sin(pl.t * Math.PI) * 0.9;
        const pRgb = pl.isCyan ? AI_THEME_CONFIG.nodeColorCyan : AI_THEME_CONFIG.nodeColorBlue;

        ctx.beginPath();
        ctx.fillStyle = 'rgba(' + pRgb + ', ' + alpha.toFixed(3) + ')';
        ctx.arc(px, py, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const glowPulse = 0.55 + 0.45 * Math.sin(tSec * 1.8 + n.phase);
        const rgb = n.isCyan ? AI_THEME_CONFIG.nodeColorCyan : AI_THEME_CONFIG.nodeColorBlue;

        ctx.beginPath();
        ctx.fillStyle = 'rgba(' + rgb + ', ' + (0.14 * glowPulse).toFixed(3) + ')';
        ctx.arc(n.x, n.y, n.r * 3.1, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.fillStyle = 'rgba(' + rgb + ', ' + (0.55 + 0.4 * glowPulse).toFixed(3) + ')';
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(drawFrame);
    }

    function startBg() {
      if (!rafId && !document.hidden) {
        rafId = requestAnimationFrame(drawFrame);
      }
    }

    window.addEventListener('pointermove', function (e) {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    }, { passive: true });

    document.documentElement.addEventListener('pointerleave', function () {
      pointer.active = false;
    });

    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else {
        startBg();
      }
    });

    resize();
    startBg();
  }

  // 4. Animasi Opening AI Neural Boot (menggantikan preloader langit bintang)
  function initAiBootPreloader() {
    if (!AI_THEME_CONFIG.useAiBootPreloader) return;
    const preloader = document.getElementById('preloader');
    if (!preloader || preloader.dataset.aiBootMounted === 'true') return;
    preloader.dataset.aiBootMounted = 'true';

    preloader.querySelectorAll('video').forEach(function (v) {
      try { v.pause(); } catch (e) {}
    });

    preloader.classList.add('ai-boot-preloader');
    preloader.innerHTML =
      '<div class="ai-boot-shell">' +
        '<div class="ai-boot-core" aria-hidden="true">' +
          '<span class="ai-boot-ring ai-boot-ring-outer"></span>' +
          '<span class="ai-boot-ring ai-boot-ring-inner"></span>' +
          '<span class="ai-boot-dot"></span>' +
        '</div>' +
        '<div class="ai-boot-tag">NEURAL INTERFACE • v2.6</div>' +
        '<div class="ai-boot-status" id="ai-boot-status">INITIALIZING AI SYSTEM...</div>' +
        '<div class="ai-boot-bar"><span class="ai-boot-progress" id="ai-boot-progress"></span></div>' +
      '</div>';

    const statusEl = document.getElementById('ai-boot-status');
    const progEl = document.getElementById('ai-boot-progress');

    setTimeout(function () {
      if (progEl) progEl.style.width = '48%';
      if (statusEl) statusEl.textContent = 'LOADING NEURAL MODULES...';
    }, 180);

    setTimeout(function () {
      if (progEl) progEl.style.width = '88%';
      if (statusEl) statusEl.textContent = 'CALIBRATING WORKSPACE...';
    }, 680);

    setTimeout(function () {
      if (progEl) progEl.style.width = '100%';
      if (statusEl) statusEl.textContent = 'SYSTEM ONLINE';
    }, 1150);

    setTimeout(function () {
      preloader.classList.add('is-ai-done');
      document.body.classList.remove('is-preloading');
      setTimeout(function () {
        preloader.style.display = 'none';
      }, 450);
    }, 1480);
  }

  // 5. Tambahkan status chip AI halus di atas judul Hero
  function mountHeroAiBadge() {
    const hero = document.getElementById('hero');
    if (!hero || document.getElementById('ai-hero-status-chip')) return;
    const h1 = hero.querySelector('h1');
    if (!h1 || !h1.parentElement) return;

    const chip = document.createElement('div');
    chip.id = 'ai-hero-status-chip';
    chip.className = 'ai-status-chip';
    chip.innerHTML =
      '<span class="ai-status-pulse" aria-hidden="true"></span>' +
      '<span class="ai-status-text">AI BUILDER // SYSTEM ONLINE</span>';

    h1.parentElement.insertBefore(chip, h1);
  }

  function bootAiTheme() {
    enforceDarkOnly();
    initNeuralBackground();
    initAiBootPreloader();
    mountHeroAiBadge();
    setTimeout(hideLegacyStarfield, 350);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootAiTheme);
  } else {
    bootAiTheme();
  }
})();

/* =========================================================================
   MINI CHATBOT "ASK BHEKTI AI" (LOCAL RAG + STREAMING RESPONSE)
   ========================================================================= */
(function () {
  function getSiteLang() {
    const lang = (document.documentElement.lang || localStorage.getItem('bhekti_lang') || 'id').toLowerCase();
    return lang.startsWith('en') ? 'en' : 'id';
  }

  function escapeHtmlSafe(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatAiMarkdown(text) {
    const escaped = escapeHtmlSafe(text);
    const withBold = escaped.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    return withBold
      .split('\n')
      .map(function (line) {
        const trimmed = line.trim();
        if (trimmed.startsWith('- ') || trimmed.startsWith('• ')) {
          return '<div class="bai-msg-bullet"><span class="bai-bullet-dot">▹</span><span>' + trimmed.slice(2) + '</span></div>';
        }
        if (!trimmed) return '<div class="bai-msg-gap"></div>';
        return '<p class="bai-msg-p">' + line + '</p>';
      })
      .join('');
  }

  function detectReplyLang(query) {
    const q = (query || '').toLowerCase();
    const enSignals = [
      'who are you', 'what ', 'how ', 'tell me', 'projects', 'skills',
      'contact', 'hire', 'collaborate', 'certifications', 'background', 'hello', 'hi '
    ];
    for (let i = 0; i < enSignals.length; i++) {
      if (q.indexOf(enSignals[i]) >= 0) return 'en';
    }
    const idSignals = [
      'apa', 'siapa', 'gimana', 'bagaimana', 'cerita', 'proyek', 'kepanitiaan',
      'organisasi', 'sertifikat', 'sertifikasi', 'kontak', 'kolaborasi', 'halo', 'hai', 'kuliah', 'skill'
    ];
    for (let i = 0; i < idSignals.length; i++) {
      if (q.indexOf(idSignals[i]) >= 0) return 'id';
    }
    return getSiteLang();
  }

  function buildAiResponse(rawQuery) {
    const q = (rawQuery || '').toLowerCase().trim();
    const lang = detectReplyLang(q);
    const isEn = lang === 'en';

    if (/(proyek|project|aplikasi|app|sistem|system|myday|veritra|scanly|buat apa|karya|portfolio|portofolio)/.test(q)) {
      return {
        text: isEn
          ? 'Bhekti focuses on building practical AI workflows and digital systems that eliminate repetitive organizational work:\n- **MYDAY AI**: A personal Telegram AI assistant powered by **Gemini API**, Google Calendar, and Google Sheets for natural-language scheduling and reminders.\n- **AI Agent Prototype**: Built with **Langflow & IBM Bob** for the IBM SkillsBuild AI Agent capstone.\n- **Veritra (formerly KasPanitia)**: Web-based financial & receipt management app for campus event committees powered by **Supabase**.\n- **SCANLY & Event Portals**: Multi-user QR barcode check-in scanner and automated certificate/documentation retrieval portals.'
          : 'Bhekti fokus membangun **alur kerja AI** dan **sistem digital praktis** untuk memangkas pekerjaan administratif yang berulang:\n- **MYDAY AI**: Asisten pribadi berbasis Telegram yang terhubung ke **Gemini API**, Google Calendar, dan Google Sheets untuk mengatur jadwal & pengingat otomatis.\n- **Prototipe AI Agent**: Dibangun menggunakan **Langflow & IBM Bob** dalam program IBM SkillsBuild AI Agent.\n- **Veritra (sebelumnya KasPanitia)**: Aplikasi web manajemen keuangan dan nota kepanitiaan berbasis **Supabase**.\n- **SCANLY & Portal Event**: Pemindai check-in QR barcode multi-user serta portal distribusi sertifikat & dokumentasi acara otomatis.',
        action: {
          label: isEn ? 'Explore Projects Tab ↗' : 'Lihat Tab Proyek ↗',
          type: 'tab',
          target: 'projects'
        }
      };
    }

    if (/(siapa|who|profil|profile|tentang|about|hukum|law|stdiis|jember|bekasi|latar|background|kuliah)/.test(q)) {
      return {
        text: isEn
          ? '**Bhekti Nugroho Sudyatmoko** is an undergraduate **Islamic Family Law (Hukum Keluarga Islam)** student at **STDI Imam Syafi\'i Jember** (originally from Bekasi) who actively builds AI-powered digital systems.\n\nInstead of treating law and technology as separate worlds, he combines structured legal & organizational governance with **AI-assisted development, LLM automation, and web engineering** to modernize student organizations and committees.'
          : '**Bhekti Nugroho Sudyatmoko** adalah mahasiswa **Hukum Keluarga Islam** di **STDI Imam Syafi\'i Jember** (asal Bekasi) yang aktif membangun sistem digital berbasis AI.\n\nBaginya, hukum dan teknologi justru saling melengkapi: pemahaman tata kelola organisasi dipadukan dengan **AI-assisted development, otomasi LLM, dan pengembangan web** untuk mendigitalisasi kerja kepanitiaan dan organisasi kampus.',
        action: {
          label: isEn ? 'Read About Section ↓' : 'Lihat Bagian Tentang Saya ↓',
          type: 'scroll',
          target: '#about'
        }
      };
    }

    if (/(organisasi|kepanitiaan|committee|psdm|hima|bem|ketua|lead|leadership|acara|makrab|feedback)/.test(q)) {
      return {
        text: isEn
          ? 'In organizational leadership, Bhekti bridges human resource development with digital operations:\n- **Head of PSDM Department** at **HIMA HKI (Kabinet Al Hikam 2026–2027)** — leading internal member evaluation, committee standards, and event management playbooks.\n- **Project Lead (Ketua Pelaksana) — Feedback 360°** at BEM STDIIS, achieving **85% board participation** with personalized evaluation reports.\n- **Former Staff of Kaderisasi & PSDM** at BEM STDIIS and **Event Division Coordinator (Kadiv Acara)** across major campus retreats & seminars.'
          : 'Di dunia organisasi dan kepanitiaan, Bhekti memadukan pengembangan SDM dengan sistem kerja berbasis data:\n- **Kepala Departemen PSDM** di **HIMA HKI (Kabinet Al Hikam 2026–2027)** — merancang evaluasi internal, standar kerja kepanitiaan, dan *Event Management Playbook*.\n- **Ketua Pelaksana Feedback 360°** di BEM STDIIS dengan tingkat partisipasi pengurus **85%** serta laporan evaluasi terpersonalisasi.\n- **Staf Kementerian Kaderisasi & Pengembangan SDM** BEM STDIIS serta **Kadiv Acara** di berbagai seminar dan kegiatan kampus.',
        action: {
          label: isEn ? 'Open Committees Folder ↗' : 'Buka Folder Kepanitiaan ↗',
          type: 'tab',
          target: 'committee'
        }
      };
    }

    if (/(sertifikat|sertifikasi|certificate|certification|pelatihan|training|course|google|ibm|coursera|createch|prestasi)/.test(q)) {
      return {
        text: isEn
          ? 'Bhekti continuously validates his AI & digital workflow skills through structured industry programs:\n- **Google AI Professional Certificate** (Coursera & Credly verified).\n- **IBM SkillsBuild AI Agent Program (Wave 26)** — building autonomous AI agents with Langflow & IBM Bob.\n- **CREATech Future Talents Program (Track AI Batch 2)** by the Ministry of Creative Economy.'
          : 'Bhekti memperkuat kompetensi AI dan sistem digitalnya melalui berbagai pelatihan terstruktur:\n- **Google AI Professional Certificate** (terverifikasi di Coursera & Credly).\n- **IBM SkillsBuild AI Agent Program (Wave 26)** — merancang prototipe *AI Agent* menggunakan Langflow & IBM Bob.\n- **CREATech Future Talents Program (Track AI Batch 2)** dari Kementerian Ekonomi Kreatif.',
        action: {
          label: isEn ? 'View Certifications ↗' : 'Lihat Sertifikasi ↗',
          type: 'tab',
          target: 'certificates'
        }
      };
    }

    if (/(skill|kemampuan|tool|alat|tech|stack|bahasa|coding|vscode|supabase|gemini|langflow|apps script)/.test(q)) {
      return {
        text: isEn
          ? 'Bhekti\'s core workflow blends AI orchestration with lightweight, reliable web & cloud tools:\n- **AI & Agents**: Gemini API, Langflow, AI Prompt Engineering, AI-Assisted Rapid Prototyping.\n- **Web & Database**: HTML5, CSS3, JavaScript, Three.js / WebGL, and **Supabase**.\n- **Workflow Automation**: **Google Apps Script**, Google Sheets relational databases, Google Drive API, and Telegram Bot integrations.'
          : 'Alur kerja Bhekti menggabungkan orkestrasi AI dengan web dan otomasi *cloud* yang ringan serta cepat dipakai:\n- **AI & Agent**: Gemini API, Langflow, *Prompt Engineering*, dan *AI-Assisted Web Development*.\n- **Web & Database**: HTML5, CSS3, JavaScript, Three.js / WebGL, dan **Supabase**.\n- **Otomasi Sistem**: **Google Apps Script**, database Google Sheets, integrasi Google Drive, dan Telegram Bot.',
        action: {
          label: isEn ? 'Check Skills & Tools ↗' : 'Lihat Kemampuan & Alat ↗',
          type: 'tab',
          target: 'skills'
        }
      };
    }

    if (/(kontak|contact|hubungi|kolaborasi|collaborate|kerjasama|freelance|jasa|website|email|wa|whatsapp|linkedin|cv|hire)/.test(q)) {
      return {
        text: isEn
          ? 'Want to collaborate on a **digital system, organizational automation, or static/interactive website**? You can reach Bhekti directly via WhatsApp, Email, or LinkedIn in the Contact section below.'
          : 'Ingin berdiskusi atau berkolaborasi membangun **sistem digital kepanitiaan, otomasi Google Sheets/Telegram, atau website modern**? Kamu bisa langsung menghubungi Bhekti lewat WhatsApp, Email, atau LinkedIn di bagian Kontak.',
        action: {
          label: isEn ? 'Go to Contact Section ↓' : 'Menuju Bagian Kontak ↓',
          type: 'scroll',
          target: '#contact'
        }
      };
    }

    if (/^(halo|hai|hello|hi|assalamualaikum|p|test|tes)\b/.test(q)) {
      return {
        text: isEn
          ? 'Hello! 👋 I\'m **Bhekti AI**, your interactive guide to Bhekti Nugroho\'s portfolio. Ask me anything about his **AI projects (MYDAY AI, AI Agent)**, **web systems (Veritra, SCANLY)**, **PSDM leadership**, or how to **collaborate**!'
          : 'Halo! 👋 Saya **Bhekti AI**, asisten virtual portofolio Bhekti Nugroho. Silakan tanya apa saja seputar **proyek AI (MYDAY AI, AI Agent)**, **sistem web (Veritra, SCANLY)**, **pengalaman PSDM**, atau cara **berkolaborasi**!',
        action: null
      };
    }

    return {
      text: isEn
        ? 'Great question! Here is a quick snapshot: Bhekti is an **Islamic Family Law undergraduate & AI Builder** who creates tools like **MYDAY AI** (Gemini + Telegram), **Veritra**, and **SCANLY**, while leading **PSDM at HIMA HKI**.\n\nTry clicking one of the quick topics below to dive deeper into his projects, certifications, or contact info.'
        : 'Pertanyaan menarik! Singkatnya, Bhekti adalah mahasiswa **Hukum Keluarga Islam & AI Builder** yang membangun sistem seperti **MYDAY AI** (Gemini + Telegram), **Veritra**, dan **SCANLY**, sekaligus menjabat **Kepala Dept. PSDM HIMA HKI**.\n\nKamu bisa klik salah satu topik cepat di bawah untuk melihat detail proyek, sertifikasi, atau kontak kolaborasinya.',
      action: {
        label: isEn ? 'Explore Full Portfolio ↓' : 'Jelajahi Portofolio ↓',
        type: 'scroll',
        target: '#portfolio'
      }
    };
  }

  function executeAction(action) {
    if (!action) return;
    if (action.type === 'tab') {
      const tabBtn = document.querySelector('#portfolio-tabs [data-tab="' + action.target + '"]');
      if (tabBtn) tabBtn.click();
      const portSec = document.getElementById('portfolio');
      if (portSec) portSec.scrollIntoView({ behavior: 'smooth' });
    } else if (action.type === 'scroll') {
      const el = document.querySelector(action.target);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  }

  function initAskBhektiAi() {
    if (document.getElementById('bhekti-ai-widget')) return;

    const wrap = document.createElement('div');
    wrap.id = 'bhekti-ai-widget';
    wrap.className = 'bai-widget';
    wrap.innerHTML =
      '<div class="bai-panel" id="bai-panel" role="dialog" aria-modal="false" aria-labelledby="bai-title" hidden>' +
        '<div class="bai-header">' +
          '<div class="bai-header-left">' +
            '<div class="bai-avatar" aria-hidden="true">' +
              '<span class="bai-avatar-ring"></span>' +
              '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
                '<path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3z"></path>' +
              '</svg>' +
            '</div>' +
            '<div>' +
              '<div class="bai-title" id="bai-title">Ask Bhekti AI</div>' +
              '<div class="bai-sub"><span class="bai-live-dot"></span>NEURAL PORTFOLIO ASSISTANT</div>' +
            '</div>' +
          '</div>' +
          '<div class="bai-header-actions">' +
            '<button type="button" class="bai-icon-btn" id="bai-reset-btn" title="Reset Chat" aria-label="Reset Chat">↻</button>' +
            '<button type="button" class="bai-icon-btn" id="bai-close-btn" title="Tutup" aria-label="Tutup">✕</button>' +
          '</div>' +
        '</div>' +

        '<div class="bai-messages" id="bai-messages"></div>' +

        '<div class="bai-prompts" id="bai-prompts"></div>' +

        '<form class="bai-input-bar" id="bai-form" autocomplete="off">' +
          '<input type="text" class="bai-input" id="bai-input" maxlength="220" placeholder="Tanya tentang proyek AI, skill, atau kontak..." aria-label="Tanya Bhekti AI" />' +
          '<button type="submit" class="bai-send-btn" id="bai-send-btn" aria-label="Kirim">' +
            '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
              '<path d="M22 2 11 13"></path>' +
              '<path d="m22 2-7 20-4-9-9-4 20-7z"></path>' +
            '</svg>' +
          '</button>' +
        '</form>' +
      '</div>' +

      '<button type="button" class="bai-fab" id="bai-fab" aria-expanded="false" aria-controls="bai-panel">' +
        '<span class="bai-fab-glow" aria-hidden="true"></span>' +
        '<span class="bai-fab-dot" aria-hidden="true"></span>' +
        '<svg class="bai-fab-icon" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3z"></path>' +
        '</svg>' +
        '<span class="bai-fab-label" id="bai-fab-label">Ask Bhekti AI</span>' +
      '</button>';

    document.body.appendChild(wrap);

    const panel = document.getElementById('bai-panel');
    const fab = document.getElementById('bai-fab');
    const closeBtn = document.getElementById('bai-close-btn');
    const resetBtn = document.getElementById('bai-reset-btn');
    const messagesEl = document.getElementById('bai-messages');
    const promptsEl = document.getElementById('bai-prompts');
    const formEl = document.getElementById('bai-form');
    const inputEl = document.getElementById('bai-input');

    let isOpen = false;
    let isStreaming = false;
    let streamTimer = 0;

    function getPromptList() {
      const isEn = getSiteLang() === 'en';
      return isEn
        ? [
            'AI & digital projects?',
            'Law × AI background',
            'Leadership & PSDM',
            'AI Certifications',
            'How to collaborate?'
          ]
        : [
            'Proyek AI & sistem?',
            'Kombinasi Hukum × AI',
            'Organisasi & PSDM',
            'Sertifikasi AI',
            'Cara kolaborasi?'
          ];
    }

    function renderQuickPrompts() {
      const isEn = getSiteLang() === 'en';
      if (inputEl) {
        inputEl.placeholder = isEn
          ? 'Ask about AI projects, skills, or contact...'
          : 'Tanya tentang proyek AI, skill, atau kontak...';
      }
      if (!promptsEl) return;
      promptsEl.innerHTML = getPromptList()
        .map(function (txt) {
          return '<button type="button" class="bai-chip" data-q="' + escapeHtmlSafe(txt) + '">' + escapeHtmlSafe(txt) + '</button>';
        })
        .join('');
    }

    function scrollBottom() {
      if (messagesEl) {
        messagesEl.scrollTop = messagesEl.scrollHeight;
      }
    }

    function appendUserBubble(text) {
      const row = document.createElement('div');
      row.className = 'bai-row bai-row-user';
      row.innerHTML = '<div class="bai-bubble bai-bubble-user">' + escapeHtmlSafe(text) + '</div>';
      messagesEl.appendChild(row);
      scrollBottom();
    }

    function appendAiBubble(responseObj, instant) {
      const row = document.createElement('div');
      row.className = 'bai-row bai-row-ai';
      const bubble = document.createElement('div');
      bubble.className = 'bai-bubble bai-bubble-ai';
      row.appendChild(bubble);
      messagesEl.appendChild(row);

      if (instant) {
        bubble.innerHTML = formatAiMarkdown(responseObj.text);
        if (responseObj.action) {
          attachActionButton(bubble, responseObj.action);
        }
        scrollBottom();
        return;
      }

      isStreaming = true;
      bubble.innerHTML =
        '<div class="bai-thinking"><span></span><span></span><span></span></div>';
      scrollBottom();

      setTimeout(function () {
        const words = responseObj.text.split(/(\s+)/);
        let idx = 0;
        let acc = '';

        streamTimer = setInterval(function () {
          const step = Math.min(words.length, idx + 3);
          while (idx < step) {
            acc += words[idx];
            idx++;
          }
          bubble.innerHTML = formatAiMarkdown(acc) + (idx < words.length ? '<span class="bai-cursor">▍</span>' : '');
          scrollBottom();

          if (idx >= words.length) {
            clearInterval(streamTimer);
            streamTimer = 0;
            isStreaming = false;
            bubble.innerHTML = formatAiMarkdown(responseObj.text);
            if (responseObj.action) {
              attachActionButton(bubble, responseObj.action);
            }
            scrollBottom();
          }
        }, 28);
      }, 340);
    }

    function attachActionButton(container, action) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bai-action-btn';
      btn.textContent = action.label;
      btn.addEventListener('click', function () {
        executeAction(action);
        if (window.innerWidth <= 640) togglePanel(false);
      });
      container.appendChild(btn);
    }

    function resetConversation() {
      if (streamTimer) {
        clearInterval(streamTimer);
        streamTimer = 0;
      }
      isStreaming = false;
      messagesEl.innerHTML = '';
      renderQuickPrompts();
      const isEn = getSiteLang() === 'en';
      appendAiBubble(
        {
          text: isEn
            ? 'Hi! 👋 I\'m **Bhekti AI**. Ask me anything about Bhekti\'s **AI projects**, **tech stack**, **PSDM leadership**, or **collaboration**.'
            : 'Halo! 👋 Saya **Bhekti AI**. Tanya apa saja tentang **proyek AI**, **tech stack**, **pengalaman PSDM**, atau **kolaborasi** dengan Bhekti.',
          action: null
        },
        true
      );
    }

    function handleUserQuestion(text) {
      const clean = (text || '').trim();
      if (!clean || isStreaming) return;
      appendUserBubble(clean);
      const reply = buildAiResponse(clean);
      appendAiBubble(reply, false);
    }

    function togglePanel(forceState) {
      isOpen = typeof forceState === 'boolean' ? forceState : !isOpen;
      panel.hidden = !isOpen;
      wrap.classList.toggle('is-open', isOpen);
      fab.setAttribute('aria-expanded', String(isOpen));
      if (isOpen) {
        renderQuickPrompts();
        setTimeout(function () {
          if (inputEl && window.innerWidth > 640) inputEl.focus();
          scrollBottom();
        }, 60);
      }
    }

    fab.addEventListener('click', function () {
      togglePanel();
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', function () {
        togglePanel(false);
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', resetConversation);
    }

    if (promptsEl) {
      promptsEl.addEventListener('click', function (e) {
        const chip = e.target.closest ? e.target.closest('.bai-chip') : null;
        if (!chip) return;
        const q = chip.getAttribute('data-q') || chip.textContent;
        handleUserQuestion(q);
      });
    }

    if (formEl) {
      formEl.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!inputEl) return;
        const val = inputEl.value;
        if (!val.trim() || isStreaming) return;
        inputEl.value = '';
        handleUserQuestion(val);
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isOpen) {
        togglePanel(false);
      }
    });

    if (typeof MutationObserver === 'function') {
      const langObs = new MutationObserver(function () {
        renderQuickPrompts();
      });
      langObs.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['lang']
      });
    }

    resetConversation();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAskBhektiAi);
  } else {
    initAskBhektiAi();
  }
})();

/* =========================================================================
   EFEK TEXT DECODE AI PADA JUDUL SECTION (ABOUT, PORTFOLIO, CONTACT)
   ========================================================================= */
(function () {
  const DECODE_CONFIG = {
    durationMs: 680, // Durasi animasi cepat & halus (ms)
    charset: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#/%&$@*<>+=-',
    cooldownMs: 900  // Jeda minimal agar tidak bergetar saat scroll kecil
  };

  const reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const activeTimers = new WeakMap();

  function escapeChar(ch) {
    if (ch === '&') return '&amp;';
    if (ch === '<') return '&lt;';
    if (ch === '>') return '&gt;';
    return ch;
  }

  function getTargetHeadings() {
    const sections = ['about', 'portfolio', 'contact'];
    const found = [];
    const seen = new Set();

    sections.forEach(function (secId) {
      const sec = document.getElementById(secId);
      if (!sec) return;
      const heading = sec.querySelector('h2, .section-title');
      if (heading && !seen.has(heading)) {
        seen.add(heading);
        found.push(heading);
      }
    });

    return found;
  }

  function syncOriginalSnapshot(el) {
    if (!el || el.dataset.isDecoding === 'true') return;
    const currentText = (el.textContent || '').replace(/\s+/g, ' ').trim();
    if (!currentText) return;
    if (el.dataset.decodeText !== currentText) {
      el.dataset.decodeText = currentText;
      el.dataset.decodeHtml = el.innerHTML;
    }
  }

  function runTextDecode(el, forceRun) {
    if (!el || reduceMotion) return;
    syncOriginalSnapshot(el);

    const targetText = el.dataset.decodeText;
    const targetHtml = el.dataset.decodeHtml;
    if (!targetText) return;

    const now = performance.now();
    const lastRun = Number(el.dataset.lastDecodeAt || 0);
    if (!forceRun && now - lastRun < DECODE_CONFIG.cooldownMs) return;
    el.dataset.lastDecodeAt = String(now);

    const prevRaf = activeTimers.get(el);
    if (prevRaf) {
      cancelAnimationFrame(prevRaf);
      activeTimers.delete(el);
    }

    el.dataset.isDecoding = 'true';
    el.classList.add('is-ai-decoding');

    const chars = Array.from(targetText);
    const len = chars.length;
    const charset = DECODE_CONFIG.charset;
    const cLen = charset.length;
    const startTime = performance.now();
    const totalDur = DECODE_CONFIG.durationMs;

    // Setiap huruf punya titik kunci (lock threshold) bertahap dari kiri ke kanan
    const lockThresholds = chars.map(function (_, idx) {
      const base = (idx / Math.max(1, len)) * 0.72;
      const jitter = Math.random() * 0.14;
      return Math.min(0.95, base + jitter);
    });

    let lastStepTick = 0;

    function tick(frameNow) {
      const elapsed = frameNow - startTime;
      const progress = Math.min(1, elapsed / totalDur);

      if (progress >= 1) {
        el.innerHTML = targetHtml;
        el.dataset.isDecoding = 'false';
        el.classList.remove('is-ai-decoding');
        activeTimers.delete(el);
        return;
      }

      if (frameNow - lastStepTick >= 26) {
        lastStepTick = frameNow;
        let outHtml = '';

        for (let i = 0; i < len; i++) {
          const ch = chars[i];
          if (ch === ' ') {
            outHtml += ' ';
            continue;
          }

          if (progress >= lockThresholds[i]) {
            outHtml += escapeChar(ch);
          } else {
            const randChar = charset[Math.floor(Math.random() * cLen)];
            outHtml += '<span class="ai-decode-glyph">' + escapeChar(randChar) + '</span>';
          }
        }

        el.innerHTML = outHtml;
      }

      const nextRaf = requestAnimationFrame(tick);
      activeTimers.set(el, nextRaf);
    }

    const firstRaf = requestAnimationFrame(tick);
    activeTimers.set(el, firstRaf);
  }

  function initSectionTextDecode() {
    const headings = getTargetHeadings();
    if (!headings.length) return;

    headings.forEach(function (h) {
      syncOriginalSnapshot(h);
    });

    // Jalankan decode setiap kali section masuk ke layar saat di-scroll
    if (typeof IntersectionObserver === 'function') {
      const io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            const h = entry.target;
            if (entry.isIntersecting) {
              if (h.dataset.inView !== 'true') {
                h.dataset.inView = 'true';
                runTextDecode(h, false);
              }
            } else {
              h.dataset.inView = 'false';
            }
          });
        },
        {
          threshold: 0.25,
          rootMargin: '0px 0px -8% 0px'
        }
      );

      headings.forEach(function (h) {
        io.observe(h);
      });
    }

    // Perbarui teks asli & jalankan decode singkat saat tombol bahasa ID <-> EN diklik
    if (typeof MutationObserver === 'function') {
      let langTimer = 0;
      const langObserver = new MutationObserver(function () {
        clearTimeout(langTimer);
        langTimer = setTimeout(function () {
          getTargetHeadings().forEach(function (h) {
            if (h.dataset.isDecoding === 'true') {
              const prev = activeTimers.get(h);
              if (prev) cancelAnimationFrame(prev);
              h.dataset.isDecoding = 'false';
              h.classList.remove('is-ai-decoding');
            }
            syncOriginalSnapshot(h);
            if (h.dataset.inView === 'true') {
              runTextDecode(h, true);
            }
          });
        }, 45);
      });

      langObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['lang']
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      setTimeout(initSectionTextDecode, 80);
    });
  } else {
    setTimeout(initSectionTextDecode, 80);
  }
})();

/* =========================================================================
   GENERATOR AVATAR CYBER AI UNTUK BAGIAN KOMENTAR (NEURAL CYAN)
   ========================================================================= */
(function () {
  function getLang() {
    const lang = (document.documentElement.lang || localStorage.getItem('bhekti_lang') || 'id').toLowerCase();
    return lang.startsWith('en') ? 'en' : 'id';
  }

  function hashString(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function createRng(seed) {
    let s = seed >>> 0;
    return function () {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function renderCyberAvatarCanvas(seedText) {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return { canvas: canvas, code: 'AI-0000' };

    const hash = hashString(seedText);
    const rand = createRng(hash);
    const codeHex = (hash & 0xffff).toString(16).toUpperCase().padStart(4, '0');

    // Palet Neural Cyan & Electric Blue (seragam dengan tema AI)
    const palettes = [
      { bg1: '#0c1d3d', bg2: '#050a16', primary: '#22d3ee', secondary: '#3b82f6', glow: '#67e8f9' },
      { bg1: '#0b1a36', bg2: '#040812', primary: '#38bdf8', secondary: '#6366f1', glow: '#7dd3fc' },
      { bg1: '#0a2233', bg2: '#050a14', primary: '#2dd4bf', secondary: '#2563eb', glow: '#5eead4' },
      { bg1: '#101938', bg2: '#050915', primary: '#22d3ee', secondary: '#818cf8', glow: '#a5f3fc' }
    ];
    const pal = palettes[hash % palettes.length];

    // 1. Latar belakang radial gelap + grid halus
    const bg = ctx.createRadialGradient(size * 0.5, size * 0.42, 12, size * 0.5, size * 0.5, size * 0.72);
    bg.addColorStop(0, pal.bg1);
    bg.addColorStop(1, pal.bg2);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
    ctx.lineWidth = 1;
    for (let g = 24; g < size; g += 24) {
      ctx.beginPath();
      ctx.moveTo(g, 0);
      ctx.lineTo(g, size);
      ctx.moveTo(0, g);
      ctx.lineTo(size, g);
      ctx.stroke();
    }

    // 2. Lingkaran HUD neural luar
    const cx = size / 2;
    const cy = size / 2;
    ctx.save();
    ctx.strokeStyle = pal.secondary;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 108, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = pal.primary;
    ctx.globalAlpha = 0.65;
    ctx.lineWidth = 2.5;
    const arcStart = rand() * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 100, arcStart, arcStart + Math.PI * 0.75);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, 100, arcStart + Math.PI, arcStart + Math.PI * 1.65);
    ctx.stroke();
    ctx.restore();

    // 3. Pola geometris cyber simetris (3 gaya unik dipilih otomatis dari seed)
    const styleVariant = (hash >>> 4) % 3;

    if (styleVariant === 0) {
      // Gaya A: Matriks Identicon Cyber 5x5 simetris + kilau neon
      const gridN = 5;
      const cell = 24;
      const startX = cx - (gridN * cell) / 2;
      const startY = cy - (gridN * cell) / 2;

      for (let row = 0; row < gridN; row++) {
        for (let col = 0; col <= 2; col++) {
          const active = rand() > 0.42 || (row === 2 && col === 2);
          if (!active) continue;
          const isPrimary = rand() > 0.38;
          const fill = isPrimary ? pal.primary : pal.secondary;
          const drawCols = col === 2 ? [2] : [col, gridN - 1 - col];

          drawCols.forEach(function (cIdx) {
            const x = startX + cIdx * cell + 3;
            const y = startY + row * cell + 3;
            const w = cell - 6;

            ctx.save();
            ctx.shadowColor = fill;
            ctx.shadowBlur = 14;
            ctx.fillStyle = fill;
            ctx.beginPath();
            ctx.moveTo(x + 4, y);
            ctx.lineTo(x + w - 4, y);
            ctx.lineTo(x + w, y + 4);
            ctx.lineTo(x + w, y + w - 4);
            ctx.lineTo(x + w - 4, y + w);
            ctx.lineTo(x + 4, y + w);
            ctx.lineTo(x, y + w - 4);
            ctx.lineTo(x, y + 4);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          });
        }
      }
    } else if (styleVariant === 1) {
      // Gaya B: Inti Heksagonal Neural + Simpul Sirkuit
      const sides = 6;
      const baseRot = (Math.PI / 6) * Math.floor(rand() * 2);
      [76, 52, 28].forEach(function (rad, idx) {
        ctx.save();
        ctx.strokeStyle = idx === 1 ? pal.primary : pal.secondary;
        ctx.fillStyle = idx === 2 ? pal.primary : 'rgba(34, 211, 238, 0.08)';
        ctx.lineWidth = idx === 1 ? 3 : 2;
        ctx.shadowColor = pal.primary;
        ctx.shadowBlur = idx === 2 ? 18 : 10;
        ctx.beginPath();
        for (let i = 0; i < sides; i++) {
          const a = baseRot + (i * Math.PI * 2) / sides;
          const px = cx + Math.cos(a) * rad;
          const py = cy + Math.sin(a) * rad;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });

      // Garis konektor neural ke simpul luar
      for (let i = 0; i < sides; i++) {
        if (rand() < 0.25) continue;
        const a = baseRot + (i * Math.PI * 2) / sides;
        const x1 = cx + Math.cos(a) * 28;
        const y1 = cy + Math.sin(a) * 28;
        const x2 = cx + Math.cos(a) * 76;
        const y2 = cy + Math.sin(a) * 76;

        ctx.save();
        ctx.strokeStyle = pal.glow;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        ctx.fillStyle = '#f8fafc';
        ctx.shadowColor = pal.primary;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(x2, y2, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    } else {
      // Gaya C: Sigil Cyber Geometris Berlapis (Diamond & Orbit)
      const count = 4 + Math.floor(rand() * 3);
      for (let i = 0; i < count; i++) {
        const rx = 34 + rand() * 44;
        const ry = 18 + rand() * 30;
        const rot = (i * Math.PI) / count;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rot);
        ctx.strokeStyle = i % 2 === 0 ? pal.primary : pal.secondary;
        ctx.lineWidth = 2.4;
        ctx.shadowColor = pal.primary;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Inti berlian menyala di tengah
      ctx.save();
      ctx.shadowColor = pal.glow;
      ctx.shadowBlur = 18;
      ctx.fillStyle = pal.primary;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 26);
      ctx.lineTo(cx + 26, cy);
      ctx.lineTo(cx, cy + 26);
      ctx.lineTo(cx - 26, cy);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#050a16';
      ctx.beginPath();
      ctx.arc(cx, cy, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 4. Efek garis scan tipis
    ctx.fillStyle = 'rgba(255, 255, 255, 0.035)';
    for (let y = 0; y < size; y += 6) {
      ctx.fillRect(0, y, size, 1);
    }

    return { canvas: canvas, code: 'NEURAL-' + codeHex };
  }

  function canvasToPngFile(canvas, filename) {
    const dataUrl = canvas.toDataURL('image/png');
    const parts = dataUrl.split(',');
    const binStr = atob(parts[1]);
    const len = binStr.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binStr.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: 'image/png' });
    let file = null;
    try {
      file = new File([blob], filename, { type: 'image/png', lastModified: Date.now() });
    } catch (e) {
      file = blob;
    }
    return { dataUrl: dataUrl, file: file };
  }

  function findCommentUploadContext() {
    const contactSec = document.getElementById('contact') || document;
    const fileInput = contactSec.querySelector('input[type="file"]');
    if (!fileInput) return null;

    const form = fileInput.closest('form') || contactSec;
    const textInputs = Array.prototype.slice.call(form.querySelectorAll('input[type="text"], input:not([type])'));
    let nameInput = textInputs.find(function (inp) {
      const hint = ((inp.id || '') + ' ' + (inp.name || '') + ' ' + (inp.placeholder || '')).toLowerCase();
      return hint.indexOf('nama') >= 0 || hint.indexOf('name') >= 0;
    });
    if (!nameInput && textInputs.length) {
      nameInput = textInputs[0];
    }

    let anchorBox = null;
    const linkedLabel = fileInput.id ? form.querySelector('label[for="' + fileInput.id + '"]') : null;
    let cur = (linkedLabel || fileInput).parentElement;
    while (cur && cur !== form && cur !== document.body) {
      const cls = (cur.className || '').toLowerCase();
      if (/(upload|drop|avatar|photo|file)/.test(cls)) {
        anchorBox = cur;
        break;
      }
      cur = cur.parentElement;
    }
    if (!anchorBox) {
      anchorBox = (linkedLabel || fileInput).parentElement || fileInput;
    }

    return {
      form: form,
      fileInput: fileInput,
      nameInput: nameInput,
      anchorBox: anchorBox
    };
  }

  function mountCyberAvatarGenerator() {
    if (document.getElementById('ai-cyber-avatar-bar')) return;
    const ctx = findCommentUploadContext();
    if (!ctx || !ctx.anchorBox || !ctx.anchorBox.parentElement) return;

    const bar = document.createElement('div');
    bar.id = 'ai-cyber-avatar-bar';
    bar.className = 'ai-avatar-bar';
    bar.innerHTML =
      '<div class="ai-avatar-controls">' +
        '<button type="button" class="ai-avatar-gen-btn" id="ai-avatar-gen-btn">' +
          '<span class="ai-avatar-dice" aria-hidden="true">🎲</span>' +
          '<span class="ai-avatar-btn-text" id="ai-avatar-btn-text">Generate AI Avatar</span>' +
        '</button>' +
        '<span class="ai-avatar-hint" id="ai-avatar-hint">Otomatis dari namamu • Tema Neural Cyan</span>' +
      '</div>' +
      '<div class="ai-avatar-preview" id="ai-avatar-preview" hidden>' +
        '<img class="ai-avatar-thumb" id="ai-avatar-thumb" alt="Cyber AI Avatar" />' +
        '<div class="ai-avatar-meta">' +
          '<span class="ai-avatar-code" id="ai-avatar-code">NEURAL-0000</span>' +
          '<span class="ai-avatar-status" id="ai-avatar-status">Avatar AI aktif siap dikirim</span>' +
        '</div>' +
        '<button type="button" class="ai-avatar-clear" id="ai-avatar-clear" title="Hapus Avatar AI" aria-label="Hapus Avatar AI">✕</button>' +
      '</div>';

    ctx.anchorBox.parentElement.insertBefore(bar, ctx.anchorBox.nextSibling);

    const genBtn = document.getElementById('ai-avatar-gen-btn');
    const btnTextEl = document.getElementById('ai-avatar-btn-text');
    const hintEl = document.getElementById('ai-avatar-hint');
    const previewEl = document.getElementById('ai-avatar-preview');
    const thumbEl = document.getElementById('ai-avatar-thumb');
    const codeEl = document.getElementById('ai-avatar-code');
    const statusEl = document.getElementById('ai-avatar-status');
    const clearBtn = document.getElementById('ai-avatar-clear');

    let rollCount = 0;
    let hasGenerated = false;
    let isSyntheticChange = false;

    function syncCopy() {
      const isEn = getLang() === 'en';
      if (btnTextEl) {
        btnTextEl.textContent = hasGenerated
          ? (isEn ? 'Re-roll AI Avatar' : 'Acak Ulang AI Avatar')
          : 'Generate AI Avatar';
      }
      if (hintEl) {
        hintEl.textContent = isEn
          ? 'Unique cyber avatar from your name'
          : 'Otomatis dari namamu • Tema Neural Cyan';
      }
      if (statusEl) {
        statusEl.textContent = isEn
          ? 'AI Avatar attached & ready'
          : 'Avatar AI aktif siap dikirim';
      }
    }

    function clearGeneratedPreview(alsoClearInput) {
      hasGenerated = false;
      rollCount = 0;
      if (previewEl) previewEl.hidden = true;
      bar.classList.remove('has-ai-avatar');
      if (alsoClearInput && ctx.fileInput) {
        try {
          ctx.fileInput.value = '';
          isSyntheticChange = true;
          ctx.fileInput.dispatchEvent(new Event('change', { bubbles: true }));
          isSyntheticChange = false;
        } catch (e) {}
      }
      syncCopy();
    }

    function generateNow(ev) {
      if (ev) {
        ev.preventDefault();
        ev.stopPropagation();
      }

      const rawName = ctx.nameInput && ctx.nameInput.value ? ctx.nameInput.value.trim() : '';
      const baseSeed = rawName || 'VISITOR-' + Math.floor(1000 + Math.random() * 9000);
      const seedText = rollCount === 0 ? baseSeed : baseSeed + '#v' + rollCount;
      rollCount += 1;

      const rendered = renderCyberAvatarCanvas(seedText);
      const slug = (rawName || 'cyber-guest').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 20) || 'avatar';
      const png = canvasToPngFile(rendered.canvas, 'ai-avatar-' + slug + '.png');

      // Suntikkan file PNG langsung ke input file asli agar sistem komentar yang ada langsung memakainya
      if (ctx.fileInput && typeof DataTransfer === 'function' && png.file) {
        try {
          const dt = new DataTransfer();
          dt.items.add(png.file);
          ctx.fileInput.files = dt.files;
          isSyntheticChange = true;
          ctx.fileInput.dispatchEvent(new Event('change', { bubbles: true }));
          isSyntheticChange = false;
        } catch (e) {}
      }

      hasGenerated = true;
      if (thumbEl) thumbEl.src = png.dataUrl;
      if (codeEl) codeEl.textContent = rendered.code;
      if (previewEl) previewEl.hidden = false;
      bar.classList.add('has-ai-avatar');

      const dice = genBtn ? genBtn.querySelector('.ai-avatar-dice') : null;
      if (dice) {
        dice.classList.remove('is-rolling');
        void dice.offsetWidth;
        dice.classList.add('is-rolling');
      }

      syncCopy();
    }

    if (genBtn) genBtn.addEventListener('click', generateNow);

    if (clearBtn) {
      clearBtn.addEventListener('click', function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        clearGeneratedPreview(true);
      });
    }

    // Jika pengunjung memilih foto manual lewat tombol Upload lama, sembunyikan pratinjau Avatar AI
    ctx.fileInput.addEventListener('change', function () {
      if (isSyntheticChange) return;
      if (hasGenerated) {
        clearGeneratedPreview(false);
      }
    });

    // Reset pratinjau setelah komentar dikirim atau form di-reset
    if (ctx.form && ctx.form.tagName === 'FORM') {
      ctx.form.addEventListener('reset', function () {
        clearGeneratedPreview(false);
      });
      ctx.form.addEventListener('submit', function () {
        setTimeout(function () {
          if (!ctx.fileInput.files || ctx.fileInput.files.length === 0) {
            clearGeneratedPreview(false);
          }
        }, 250);
      });
    }

    if (typeof MutationObserver === 'function') {
      const langObs = new MutationObserver(syncCopy);
      langObs.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['lang']
      });
    }

    syncCopy();
  }

  function initAvatarGenerator() {
    mountCyberAvatarGenerator();
    // Jika bagian komentar di-render ulang saat ganti bahasa, pasang kembali otomatis
    const contact = document.getElementById('contact');
    if (contact && typeof MutationObserver === 'function') {
      let t = 0;
      const mo = new MutationObserver(function () {
        clearTimeout(t);
        t = setTimeout(mountCyberAvatarGenerator, 60);
      });
      mo.observe(contact, { childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      setTimeout(initAvatarGenerator, 100);
    });
  } else {
    setTimeout(initAvatarGenerator, 100);
  }
})();

/* =========================================================================
   AI WRITER: TOMBOL "✨ RAPIKAN DENGAN AI" + QUICK CHIPS DI KOMENTAR
   ========================================================================= */
(function () {
  function getLang() {
    const lang = (document.documentElement.lang || localStorage.getItem('bhekti_lang') || 'id').toLowerCase();
    return lang.startsWith('en') ? 'en' : 'id';
  }

  function escapeAttr(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function findCommentTextareaContext() {
    const contact = document.getElementById('contact') || document;
    // Cari form yang punya input[type="file"] (khusus panel Komentar sebelah kanan)
    const fileInput = contact.querySelector('input[type="file"]');
    let form = fileInput ? fileInput.closest('form') : null;
    let textarea = form ? form.querySelector('textarea') : null;

    if (!textarea) {
      const areas = Array.prototype.slice.call(contact.querySelectorAll('textarea'));
      textarea = areas.find(function (ta) {
        const meta = ((ta.id || '') + ' ' + (ta.name || '') + ' ' + (ta.placeholder || '')).toLowerCase();
        return meta.indexOf('komentar') >= 0 || meta.indexOf('comment') >= 0;
      });
      if (!textarea && areas.length > 1) {
        textarea = areas[areas.length - 1];
      }
      if (textarea) form = textarea.closest('form') || textarea.parentElement;
    }

    if (!textarea) return null;
    return { form: form, textarea: textarea };
  }

  function cleanCasualIndonesian(text) {
    const map = [
      [/\byg\b/gi, 'yang'],
      [/\bbgt\b/gi, 'banget'],
      [/\bdgn\b/gi, 'dengan'],
      [/\butk\b/gi, 'untuk'],
      [/\btdk\b/gi, 'tidak'],
      [/\bgk\b/gi, 'tidak'],
      [/\bgak\b/gi, 'tidak'],
      [/\bga\b/gi, 'tidak'],
      [/\bsy\b/gi, 'saya'],
      [/\baku\b/gi, 'saya'],
      [/\bkeren\s+bgt\b/gi, 'sangat keren'],
      [/\bgokil\b/gi, 'luar biasa keren'],
      [/\bwebnya\b/gi, 'websitenya'],
      [/\bportonya\b/gi, 'portofolionya'],
      [/\bcollab\b/gi, 'kolaborasi']
    ];
    let out = text.replace(/\s+/g, ' ').trim();
    for (let i = 0; i < map.length; i++) {
      out = out.replace(map[i][0], map[i][1]);
    }
    if (out.length > 0) {
      out = out.charAt(0).toUpperCase() + out.slice(1);
    }
    if (out && !/[.!?]$/.test(out)) {
      out += '.';
    }
    return out;
  }

  function cleanCasualEnglish(text) {
    let out = text.replace(/\s+/g, ' ').trim();
    out = out
      .replace(/\bu\b/gi, 'you')
      .replace(/\bur\b/gi, 'your')
      .replace(/\bcollab\b/gi, 'collaboration')
      .replace(/\bawesome\b/gi, 'impressive');
    if (out.length > 0) {
      out = out.charAt(0).toUpperCase() + out.slice(1);
    }
    if (out && !/[.!?]$/.test(out)) {
      out += '.';
    }
    return out;
  }

  let starterIdx = 0;

  function polishWithAi(rawText, isEn) {
    const trimmed = (rawText || '').replace(/\s+/g, ' ').trim();

    // Jika kosong -> Bantu Tulis otomatis (berputar di antara 3 draf natural)
    if (!trimmed) {
      const startersId = [
        'Portofolionya sangat keren dan futuristik! Perpaduan tema AI, lanyard 3D interaktif, dan proyek sistem digitalnya benar-benar berkesan. Sukses selalu untuk karya-karya berikutnya!',
        'Kagum melihat kombinasi latar belakang hukum dengan pengembangan sistem berbasis AI di sini. Interaksi websitenya halus banget—semoga terus berkembang dan menginspirasi!',
        'Desain 3D dan efek cahayanya terasa sangat niat dan modern seperti produk teknologi beneran. Tertarik banget melihat perkembangan proyek AI seperti MYDAY AI ke depannya!'
      ];
      const startersEn = [
        'Super impressive and futuristic portfolio! The AI neural theme, interactive 3D lanyard, and real digital systems really stand out. Wishing you continued success!',
        'Love seeing the unique blend of legal studies and AI system building here. The micro-interactions feel super smooth—keep up the awesome work!',
        'The 3D visuals and lighting effects feel like a real tech product. Excited to see what AI workflows and projects you build next!'
      ];
      const pool = isEn ? startersEn : startersId;
      const picked = pool[starterIdx % pool.length];
      starterIdx += 1;
      return { text: picked, badge: isEn ? '✦ DRAFTED BY AI' : '✦ DITULIS BANTUAN AI' };
    }

    const lower = trimmed.toLowerCase();
    const isCollab = /(kolaborasi|kerjasama|kerja sama|collab|project|proyek|bikin|buat|jasa|hire|diskusi|partner|kontak)/.test(lower);
    const is3dVisual = /(3d|lanyard|desain|design|animasi|tampilan|visual|futuristik|ui|ux|gokil|cahaya|folder|tema)/.test(lower);
    const isFeedback = /(saran|masukan|feedback|perbaiki|tambah|mungkin|kurang|coba|improve|suggest)/.test(lower);
    const isInspire = /(inspiratif|semangat|sukses|keren|mantap|hebat|bagus|inspiring|awesome|great|nice|cool|love)/.test(lower);

    // Jika komentar sudah panjang (> 115 karakter), rapikan bahasa & tanda bacanya tanpa menghapus isi asli
    if (trimmed.length > 115) {
      const cleanedLong = isEn ? cleanCasualEnglish(trimmed) : cleanCasualIndonesian(trimmed);
      return {
        text: cleanedLong,
        badge: isEn ? '✦ GRAMMAR POLISHED' : '✦ BAHASA DIRAPIKAN'
      };
    }

    if (isEn) {
      const clean = cleanCasualEnglish(trimmed);
      if (isCollab) {
        return {
          text: clean + ' Would love to connect and discuss potential AI workflow or web project collaborations soon!',
          badge: '⚡ COLLABORATION TONE'
        };
      }
      if (is3dVisual) {
        return {
          text: clean + ' The interactive 3D elements and Neural Cyan aesthetics make the whole portfolio feel super refined and modern.',
          badge: '✦ VISUAL APPRECIATION'
        };
      }
      if (isFeedback) {
        return {
          text: 'Quick constructive feedback: ' + clean + ' Overall the portfolio already looks really sharp and well-crafted!',
          badge: '💡 FEEDBACK TONE'
        };
      }
      if (isInspire) {
        return {
          text: clean + ' Really inspiring to see how thoughtfully everything is built—wishing you all the best on your upcoming AI projects!',
          badge: '✦ APPRECIATION TONE'
        };
      }
      return {
        text: clean + ' Really enjoyed exploring your portfolio—keep building great things!',
        badge: '✦ POLISHED BY AI'
      };
    }

    // Bahasa Indonesia
    const cleanId = cleanCasualIndonesian(trimmed);
    if (isCollab) {
      return {
        text: cleanId + ' Semoga kita bisa segera berdiskusi lebih lanjut terkait kolaborasi proyek AI atau pengembangan sistem digitalnya!',
        badge: '⚡ NADA KOLABORASI'
      };
    }
    if (is3dVisual) {
      return {
        text: cleanId + ' Detail animasi 3D dan nuansa tema AI-nya terasa sangat rapi, modern, dan bikin betah mengeksplorasi seluruh portofolio.',
        badge: '✦ APRESIASI VISUAL'
      };
    }
    if (isFeedback) {
      return {
        text: 'Sedikit masukan membangun: ' + cleanId + ' Secara keseluruhan portofolionya sudah sangat keren dan terstruktur rapi!',
        badge: '💡 NADA MASUKAN'
      };
    }
    if (isInspire) {
      return {
        text: cleanId + ' Benar-benar menginspirasi melihat perpaduan organisasi dan karya AI di sini—semangat terus untuk proyek-proyek selanjutnya!',
        badge: '✦ APRESIASI HANGAT'
      };
    }

    return {
      text: cleanId + ' Senang sekali bisa melihat langsung karya dan eksplorasi sistem digital di portofolio ini. Sukses selalu!',
      badge: '✦ DIRAPIKAN OLEH AI'
    };
  }

  function mountAiCommentAssist() {
    if (document.getElementById('ai-comment-assist')) return;
    const ctx = findCommentTextareaContext();
    if (!ctx || !ctx.textarea || !ctx.textarea.parentElement) return;

    const textarea = ctx.textarea;
    const bar = document.createElement('div');
    bar.id = 'ai-comment-assist';
    bar.className = 'ai-assist-bar';
    bar.innerHTML =
      '<div class="ai-assist-chips" id="ai-assist-chips" role="group" aria-label="Pilihan komentar cepat"></div>' +
      '<div class="ai-assist-actions">' +
        '<div class="ai-assist-left">' +
          '<button type="button" class="ai-polish-btn" id="ai-polish-btn">' +
            '<span class="ai-polish-spark" aria-hidden="true">✨</span>' +
            '<span id="ai-polish-label">Rapikan dengan AI</span>' +
          '</button>' +
          '<button type="button" class="ai-undo-btn" id="ai-undo-btn" hidden>↩ Asli</button>' +
        '</div>' +
        '<span class="ai-assist-status" id="ai-assist-status">AI WRITER READY</span>' +
      '</div>';

    // Letakkan tepat di bawah textarea Komentar
    textarea.parentElement.insertBefore(bar, textarea.nextSibling);

    const chipsWrap = document.getElementById('ai-assist-chips');
    const polishBtn = document.getElementById('ai-polish-btn');
    const polishLabel = document.getElementById('ai-polish-label');
    const undoBtn = document.getElementById('ai-undo-btn');
    const statusEl = document.getElementById('ai-assist-status');

    let isAnimating = false;
    let streamTimer = 0;
    let previousDraft = '';

    function getChips() {
      return getLang() === 'en'
        ? [
            { label: 'Awesome 3D design!', fill: 'The 3D lanyard and interactive design look awesome!' },
            { label: 'Interested in AI collab', fill: 'Interested in collaborating on an AI or web project!' },
            { label: 'Clean & futuristic', fill: 'The portfolio feels super clean, futuristic, and smooth.' },
            { label: 'Keep inspiring!', fill: 'Really inspiring work, keep building great things!' }
          ]
        : [
            { label: 'Desain 3D-nya gokil', fill: 'Desain 3D dan animasi interaktifnya gokil banget!' },
            { label: 'Tertarik kolaborasi AI', fill: 'Tertarik kolaborasi bikin proyek AI atau sistem digital bareng!' },
            { label: 'Futuristik & rapi', fill: 'Portofolionya terasa futuristik, rapi, dan keren banget.' },
            { label: 'Inspiratif, semangat!', fill: 'Karyanya inspiratif banget, semangat terus ke depannya!' }
          ];
    }

    function syncCopy() {
      const isEn = getLang() === 'en';
      if (chipsWrap) {
        chipsWrap.innerHTML = getChips()
          .map(function (c) {
            return (
              '<button type="button" class="ai-quick-chip" data-fill="' +
              escapeAttr(c.fill) +
              '">' +
              escapeAttr(c.label) +
              '</button>'
            );
          })
          .join('');
      }
      if (polishLabel && !isAnimating) {
        const hasText = Boolean(textarea.value && textarea.value.trim());
        polishLabel.textContent = isEn
          ? (hasText ? 'Polish with AI' : 'Help me write')
          : (hasText ? 'Rapikan dengan AI' : 'Bantu tulis (AI)');
      }
      if (undoBtn) {
        undoBtn.textContent = isEn ? '↩ Undo' : '↩ Asli';
      }
    }

    function setTextareaValue(val) {
      textarea.value = val;
      textarea.dispatchEvent(new Event('input', { bubbles: true }));
    }

    function streamIntoTextarea(targetText, badgeText) {
      if (streamTimer) {
        clearInterval(streamTimer);
        streamTimer = 0;
      }
      isAnimating = true;
      bar.classList.add('is-polishing');
      textarea.classList.add('is-ai-polishing');

      const isEn = getLang() === 'en';
      if (polishLabel) polishLabel.textContent = isEn ? 'Polishing...' : 'Merapikan...';
      if (statusEl) statusEl.textContent = isEn ? 'NEURAL REWRITE...' : 'MEMPROSES KALIMAT...';

      const words = targetText.split(/(\s+)/);
      let idx = 0;
      let acc = '';

      setTimeout(function () {
        streamTimer = setInterval(function () {
          const nextIdx = Math.min(words.length, idx + 2);
          while (idx < nextIdx) {
            acc += words[idx];
            idx++;
          }
          setTextareaValue(acc);

          if (idx >= words.length) {
            clearInterval(streamTimer);
            streamTimer = 0;
            isAnimating = false;
            bar.classList.remove('is-polishing');
            textarea.classList.remove('is-ai-polishing');
            if (statusEl) statusEl.textContent = badgeText;
            if (undoBtn && previousDraft) undoBtn.hidden = false;
            syncCopy();
            textarea.focus();
          }
        }, 22);
      }, 220);
    }

    if (chipsWrap) {
      chipsWrap.addEventListener('click', function (ev) {
        const chip = ev.target.closest ? ev.target.closest('.ai-quick-chip') : null;
        if (!chip || isAnimating) return;
        ev.preventDefault();
        const fillText = chip.getAttribute('data-fill') || chip.textContent || '';
        previousDraft = textarea.value || '';
        setTextareaValue(fillText);
        if (undoBtn) undoBtn.hidden = true;
        if (statusEl) {
          statusEl.textContent = getLang() === 'en' ? 'CHIP INSERTED • CLICK POLISH' : 'DRAF MASUK • KLIK RAPIKAN';
        }
        syncCopy();
        textarea.focus();
      });
    }

    if (polishBtn) {
      polishBtn.addEventListener('click', function (ev) {
        ev.preventDefault();
        if (isAnimating) return;
        const isEn = getLang() === 'en';
        previousDraft = textarea.value || '';
        const res = polishWithAi(previousDraft, isEn);
        streamIntoTextarea(res.text, res.badge);
      });
    }

    if (undoBtn) {
      undoBtn.addEventListener('click', function (ev) {
        ev.preventDefault();
        if (isAnimating) return;
        setTextareaValue(previousDraft);
        previousDraft = '';
        undoBtn.hidden = true;
        if (statusEl) statusEl.textContent = getLang() === 'en' ? 'RESTORED ORIGINAL' : 'DIKEMBALIKAN KE ASLI';
        syncCopy();
        textarea.focus();
      });
    }

    textarea.addEventListener('input', function () {
      if (!isAnimating) {
        syncCopy();
      }
    });

    if (ctx.form && ctx.form.tagName === 'FORM') {
      ctx.form.addEventListener('submit', function () {
        setTimeout(function () {
          if (!textarea.value.trim()) {
            previousDraft = '';
            if (undoBtn) undoBtn.hidden = true;
            if (statusEl) statusEl.textContent = 'AI WRITER READY';
            syncCopy();
          }
        }, 220);
      });
    }

    if (typeof MutationObserver === 'function') {
      const langObs = new MutationObserver(syncCopy);
      langObs.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['lang']
      });
    }

    syncCopy();
  }

  function initAiCommentAssist() {
    mountAiCommentAssist();
    const contact = document.getElementById('contact');
    if (contact && typeof MutationObserver === 'function') {
      let t = 0;
      const mo = new MutationObserver(function () {
        clearTimeout(t);
        t = setTimeout(mountAiCommentAssist, 60);
      });
      mo.observe(contact, { childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      setTimeout(initAiCommentAssist, 110);
    });
  } else {
    setTimeout(initAiCommentAssist, 110);
  }
})();

/* =========================================================================
   MODUL KACA AI UNTUK PANEL KONTAK & KOMENTAR (DIRECT_CHANNEL & GUESTBOOK)
   ========================================================================= */
(function () {
  function mountAiContactModules() {
    const contact = document.getElementById('contact');
    if (!contact) return;

    const forms = Array.prototype.slice.call(contact.querySelectorAll('form'));
    const panels = [];

    forms.forEach(function (form) {
      const hasFile = !!form.querySelector('input[type="file"]');
      let card = form.parentElement;
      while (card && card !== contact && card.parentElement !== contact) {
        const cls = (card.className || '').toLowerCase();
        if (/(card|panel|box|col|wrap|glass|comment|contact)/.test(cls)) {
          break;
        }
        card = card.parentElement;
      }
      const targetPanel = card && card !== contact ? card : form;
      panels.push({
        el: targetPanel,
        form: form,
        isGuestbook: hasFile
      });
    });

    if (!panels.length) {
      const fileInp = contact.querySelector('input[type="file"]');
      const guestPanel = fileInp ? fileInp.closest('div[class*="card"], div[class*="panel"], div[class*="box"]') : null;
      if (guestPanel) {
        panels.push({ el: guestPanel, form: guestPanel, isGuestbook: true });
      }
    }

    panels.forEach(function (item) {
      const panel = item.el;
      if (!panel) return;

      panel.classList.add('ai-glass-module');
      panel.classList.toggle('ai-module-guestbook', item.isGuestbook);
      panel.classList.toggle('ai-module-direct', !item.isGuestbook);

      // Pasang bilah header terminal tipis di atas masing-masing modul
      if (!panel.querySelector(':scope > .ai-module-bar')) {
        const bar = document.createElement('div');
        bar.className = 'ai-module-bar';
        bar.setAttribute('aria-hidden', 'true');
        bar.innerHTML =
          '<div class="ai-module-bar-left">' +
            '<span class="ai-module-dot"></span>' +
            '<span class="ai-module-code">' +
              (item.isGuestbook ? 'NEURAL_GUESTBOOK // ACTIVE' : 'DIRECT_CHANNEL // WHATSAPP & MAIL') +
            '</span>' +
          '</div>' +
          '<div class="ai-module-bar-right">' +
            '<span class="ai-module-tag">' + (item.isGuestbook ? 'LOG_02' : 'CH_01') + '</span>' +
          '</div>';
        panel.insertBefore(bar, panel.firstChild);
      }

      // Tandai tombol WhatsApp, Email, Kirim & Upload agar memakai gaya kaca AI
      panel.querySelectorAll('button, a, label').forEach(function (ctrl) {
        if (
          ctrl.closest('#ai-cyber-avatar-bar') ||
          ctrl.closest('#ai-comment-assist') ||
          ctrl.classList.contains('ai-avatar-gen-btn') ||
          ctrl.classList.contains('ai-polish-btn') ||
          ctrl.classList.contains('ai-quick-chip') ||
          ctrl.classList.contains('ai-undo-btn')
        ) {
          return;
        }

        const txt = (ctrl.textContent || '').toLowerCase();
        if (txt.indexOf('whatsapp') >= 0) {
          ctrl.classList.add('ai-glass-btn', 'ai-glass-btn--primary');
        } else if (txt.indexOf('email') >= 0) {
          ctrl.classList.add('ai-glass-btn', 'ai-glass-btn--secondary');
        } else if (txt.indexOf('pilih foto') >= 0 || txt.indexOf('choose photo') >= 0 || txt.indexOf('upload') >= 0) {
          ctrl.classList.add('ai-upload-trigger');
        } else if (ctrl.tagName === 'BUTTON' && (ctrl.type === 'submit' || txt.indexOf('kirim') >= 0 || txt.indexOf('post') >= 0 || txt.indexOf('send') >= 0)) {
          ctrl.classList.add('ai-glass-btn', 'ai-glass-btn--primary');
        }
      });
    });
  }

  function initAiContactModules() {
    mountAiContactModules();
    const contact = document.getElementById('contact');
    if (contact && typeof MutationObserver === 'function') {
      let t = 0;
      const mo = new MutationObserver(function () {
        clearTimeout(t);
        t = setTimeout(mountAiContactModules, 70);
      });
      mo.observe(contact, { childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      setTimeout(initAiContactModules, 90);
    });
  } else {
    setTimeout(initAiContactModules, 90);
  }
})();

/* =========================================================================
   TIPOGRAFI KHAS "AI LAB": KATA KUNCI AKSEN + LABEL MONOSPACE 01/02/03
   ========================================================================= */
(function () {
  function getLang() {
    const lang = (document.documentElement.lang || localStorage.getItem('bhekti_lang') || 'id').toLowerCase();
    return lang.startsWith('en') ? 'en' : 'id';
  }

  function escapeHtmlSafe(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // 1. Sorot satu kata kunci dengan gradasi biru-cyan halus pada judul utama ("Portofolio" / "Portfolio")
  function formatHeroAccentHeading() {
    const h1 = document.querySelector('#hero h1');
    if (!h1) return;

    const line2El = document.getElementById('hero-line-2');
    const isEn = getLang() === 'en';

    if (line2El) {
      const raw = (line2El.textContent || '').trim();
      const targetWord = isEn ? 'Portfolio' : 'Portofolio';
      const idx = raw.toLowerCase().indexOf(targetWord.toLowerCase());

      if (idx >= 0) {
        const before = raw.slice(0, idx);
        const matched = raw.slice(idx, idx + targetWord.length);
        const after = raw.slice(idx + targetWord.length);
        const nextHtml =
          escapeHtmlSafe(before) +
          '<span class="ai-hero-keyword">' + escapeHtmlSafe(matched) + '</span>' +
          escapeHtmlSafe(after);

        if (line2El.innerHTML !== nextHtml) {
          line2El.innerHTML = nextHtml;
        }
        return;
      }
    }

    const fullText = (h1.textContent || '').replace(/\s+/g, ' ').trim();
    if (!fullText || h1.dataset.aiKeywordApplied === fullText) return;

    const words = fullText.split(' ');
    const kwIdx = isEn
      ? words.findIndex(function (w) { return /portfolio/i.test(w); })
      : words.findIndex(function (w) { return /portofolio/i.test(w); });

    const pick = kwIdx >= 0 ? kwIdx : Math.max(0, words.length - 2);
    h1.innerHTML = words
      .map(function (w, i) {
        return i === pick
          ? '<span class="ai-hero-keyword">' + escapeHtmlSafe(w) + '</span>'
          : escapeHtmlSafe(w);
      })
      .join(' ');
    h1.dataset.aiKeywordApplied = fullText;
  }

  // 2. Pasang label monospace 01 // PROFILE, 02 // SYSTEMS & WORKS, 03 // TRANSMISSION di atas judul section
  function syncSectionMonospaceCodes() {
    const isEn = getLang() === 'en';
    const specs = [
      {
        secId: 'about',
        codeId: 'ai-sec-code-about',
        text: isEn ? '01 // PROFILE' : '01 // PROFIL'
      },
      {
        secId: 'portfolio',
        codeId: 'ai-sec-code-portfolio',
        text: isEn ? '02 // SYSTEMS & WORKS' : '02 // SISTEM & KARYA'
      },
      {
        secId: 'contact',
        codeId: 'ai-sec-code-contact',
        text: isEn ? '03 // TRANSMISSION' : '03 // TRANSMISI'
      }
    ];

    specs.forEach(function (sp) {
      const sec = document.getElementById(sp.secId);
      if (!sec) return;
      const heading = sec.querySelector('h2, .section-title');
      if (!heading || !heading.parentElement) return;

      const greetEl = sp.secId === 'about' ? document.getElementById('about-greet') : null;
      const anchor =
        greetEl && greetEl.parentElement === heading.parentElement ? greetEl : heading;

      let badge = document.getElementById(sp.codeId);
      if (!badge) {
        badge = document.createElement('div');
        badge.id = sp.codeId;
        badge.className = 'ai-section-mono-tag';
        badge.setAttribute('aria-hidden', 'true');
        anchor.parentElement.insertBefore(badge, anchor);
      } else if (badge.nextElementSibling !== anchor) {
        anchor.parentElement.insertBefore(badge, anchor);
      }

      if (badge.textContent !== sp.text) {
        badge.textContent = sp.text;
      }
    });
  }

  // 3. Tandai elemen tag teknologi agar seragam memakai font monospace teknis
  function tagTechMonospaceElements() {
    const selectors = [
      '.showcase-tech-chip',
      '.sc-stat-pill',
      '.project-tag',
      '.bento-proj-tag',
      '.bento-cert-meta',
      '.travel-meta-pill',
      '.tech-tile span',
      '.skill-tag',
      '.tech-badge'
    ];
    document.querySelectorAll(selectors.join(',')).forEach(function (el) {
      el.classList.add('ai-tech-mono-label');
    });
  }

  function applyAiLabTypography() {
    formatHeroAccentHeading();
    syncSectionMonospaceCodes();
    tagTechMonospaceElements();
  }

  function initAiLabTypography() {
    applyAiLabTypography();

    ['hero', 'about', 'portfolio', 'contact'].forEach(function (id) {
      const sec = document.getElementById(id);
      if (!sec || typeof MutationObserver !== 'function') return;
      let timer = 0;
      const mo = new MutationObserver(function () {
        clearTimeout(timer);
        timer = setTimeout(applyAiLabTypography, 45);
      });
      mo.observe(sec, { childList: true, subtree: true });
    });

    if (typeof MutationObserver === 'function') {
      const langMo = new MutationObserver(function () {
        setTimeout(applyAiLabTypography, 50);
      });
      langMo.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['lang']
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      setTimeout(initAiLabTypography, 70);
    });
  } else {
    setTimeout(initAiLabTypography, 70);
  }
})();

/* =========================================================================
   ABOUT ME AI LAB HUD: CORNER BRACKETS PADA BINGKAI FOTO 2 LAPIS
   ========================================================================= */
(function () {
  function mountPortraitHud() {
    const stage = document.getElementById('photo-reveal-stage');
    if (!stage || stage.querySelector(':scope > .ai-portrait-hud')) return;

    const hud = document.createElement('div');
    hud.className = 'ai-portrait-hud';
    hud.setAttribute('aria-hidden', 'true');
    hud.innerHTML =
      '<span class="ai-hud-corner ai-hud-tl"></span>' +
      '<span class="ai-hud-corner ai-hud-tr"></span>' +
      '<span class="ai-hud-corner ai-hud-bl"></span>' +
      '<span class="ai-hud-corner ai-hud-br"></span>' +
      '<span class="ai-hud-readout">' +
        '<span class="ai-hud-dot"></span>' +
        '<span>DUAL_LAYER // SCAN</span>' +
      '</span>';

    stage.appendChild(hud);
  }

  function initAboutAiHud() {
    mountPortraitHud();

    const about = document.getElementById('about');
    if (about && typeof MutationObserver === 'function') {
      let t = 0;
      const mo = new MutationObserver(function () {
        clearTimeout(t);
        t = setTimeout(mountPortraitHud, 60);
      });
      mo.observe(about, { childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      setTimeout(initAboutAiHud, 90);
    });
  } else {
    setTimeout(initAboutAiHud, 90);
  }
})();
