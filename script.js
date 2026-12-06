/**
 * Yash & Unnati Wedding Invitation JavaScript
 * Fresco Opening, Falling Petals, Rich Glitter, Bottom Fireworks & 12-Photo Gallery
 */

document.addEventListener('DOMContentLoaded', () => {

  // Initialize AOS Animation (Lightweight for fast smooth scrolling)
  if (typeof AOS !== 'undefined') {
    AOS.init({
      once: true,
      mirror: false,
      duration: 600,
      offset: 20
    });
  }

  // Ensure initial scroll position is locked at the very top
  window.scrollTo(0, 0);

  // =========================================================================
  // 1. FRESCO STYLE ENVELOPE OPENING & HERO ANIMATION
  // =========================================================================
  const envelopeOverlay = document.getElementById('envelope-overlay');
  const envelopeVideo = document.getElementById('envelope-video');
  const envelopePoster = document.getElementById('envelope-poster');
  const envelopeTapCue = document.getElementById('envelope-tap-cue');
  const heroLogoBox = document.getElementById('hero-logo-box');
  const bgAudio = document.getElementById('invitation-audio');
  const audioControl = document.getElementById('audio-control');
  const audioDisc = document.getElementById('audio-disc');
  const musicNoteIcon = document.getElementById('music-note-icon');
  const pauseNoteIcon = document.getElementById('pause-note-icon');
  const scrollControl = document.getElementById('scroll-control');

  let envelopeState = 'idle'; // 'idle' -> 'playing' -> 'fading' -> 'done'
  let isAudioPlaying = false;
  let stallFallbackTimer = null;
  let prePlayFallbackTimer = null;

  function triggerEnvelopeOpen() {
    if (envelopeState !== 'idle') return;
    envelopeState = 'playing';

    // Immediately hide tap cue cleanly on tap
    if (envelopeTapCue) {
      envelopeTapCue.style.opacity = '0';
      envelopeTapCue.style.transform = 'translate(-50%, -50%) scale(0.9)';
      envelopeTapCue.style.transition = 'all 0.25s ease';
      setTimeout(() => {
        envelopeTapCue.style.display = 'none';
      }, 260);
    }

    // Start background music immediately
    if (bgAudio) {
      bgAudio.volume = 0.65;
      bgAudio.play().then(() => {
        isAudioPlaying = true;
        if (musicNoteIcon) musicNoteIcon.style.display = 'none';
        if (pauseNoteIcon) pauseNoteIcon.style.display = 'block';
      }).catch(err => {
        console.log('Autoplay audio notification:', err);
      });
    }

    // Play full envelope opening animation (jaise pahle pura open hota tha)
    if (envelopeVideo) {
      envelopeVideo.muted = true;
      envelopeVideo.currentTime = 0;

      const onPlaying = () => {
        if (prePlayFallbackTimer) {
          clearTimeout(prePlayFallbackTimer);
          prePlayFallbackTimer = null;
        }
        envelopeVideo.style.opacity = '1';
        if (!stallFallbackTimer) {
          // Generous fallback after actual playback starts so slow networks still finish full opening
          stallFallbackTimer = setTimeout(finishEnvelopeTransition, 9200);
        }
      };

      const onTimeUpdate = () => {
        if (envelopeVideo.currentTime > 0.04) {
          if (envelopePoster) envelopePoster.style.opacity = '0';
          envelopeVideo.style.opacity = '1';
          if (prePlayFallbackTimer) {
            clearTimeout(prePlayFallbackTimer);
            prePlayFallbackTimer = null;
          }
        }

        // Wait until the envelope is nearly 100% open (~dur - 1.1s of 8.04s) before crossfading into Hero
        const dur = (envelopeVideo.duration && isFinite(envelopeVideo.duration)) ? envelopeVideo.duration : 8.04;
        if (dur > 0 && envelopeVideo.currentTime >= (dur - 1.1)) {
          envelopeVideo.removeEventListener('timeupdate', onTimeUpdate);
          finishEnvelopeTransition();
        }
      };

      const onEnded = () => {
        finishEnvelopeTransition();
      };

      const onError = () => {
        finishEnvelopeTransition();
      };

      envelopeVideo.addEventListener('playing', onPlaying);
      envelopeVideo.addEventListener('timeupdate', onTimeUpdate);
      envelopeVideo.addEventListener('ended', onEnded);
      envelopeVideo.addEventListener('error', onError);

      envelopeVideo.play().catch(e => {
        console.log('Video play error:', e);
        finishEnvelopeTransition();
      });

      // If video fails to start within 4s (e.g. strict autoplay block), proceed gracefully
      prePlayFallbackTimer = setTimeout(() => {
        if (envelopeVideo.currentTime <= 0.04 && envelopeState === 'playing') {
          finishEnvelopeTransition();
        }
      }, 4000);
    } else {
      finishEnvelopeTransition();
    }
  }

  function finishEnvelopeTransition() {
    if (envelopeState === 'fading' || envelopeState === 'done') return;
    envelopeState = 'fading';

    if (stallFallbackTimer) {
      clearTimeout(stallFallbackTimer);
      stallFallbackTimer = null;
    }
    if (prePlayFallbackTimer) {
      clearTimeout(prePlayFallbackTimer);
      prePlayFallbackTimer = null;
    }

    // Fade overlay out smoothly over 1.5s (Fresco crossfade as envelope finishes opening)
    if (envelopeOverlay) {
      envelopeOverlay.classList.add('hide-envelope');
    }

    // Unlock document scrolling cleanly at the exact top of Hero
    document.body.classList.remove('locked-scroll');
    window.scrollTo({ top: 0, behavior: 'instant' });

    // Reveal Hero Logo with 1800ms smooth fade-in
    if (heroLogoBox) {
      setTimeout(() => {
        heroLogoBox.classList.add('show-hero-logo');
      }, 120);
    }

    // Show floating music control
    setTimeout(() => {
      if (audioControl) audioControl.classList.add('visible');
    }, 1000);

    // Start flower petals drifting down
    startPetalsAnimation();

    // Arm interrupt listeners immediately and begin continuous auto-scroll after crossfade finishes
    const autoScrollCtrl = prepareAutoScroll();

    setTimeout(() => {
      envelopeState = 'done';
      if (envelopeOverlay) {
        envelopeOverlay.style.display = 'none';
      }
      if (typeof AOS !== 'undefined') AOS.refresh();
      autoScrollCtrl.beginAfter(450);
    }, 1550);
  }

  // Continuous Auto-Scroll after Envelope Opening (scrolls all the way to the bottom until user interacts)
  function prepareAutoScroll() {
    let autoScrollRaf = null;
    let hasInterrupted = false;
    let lastTimestamp = null;
    let scrollCarry = 0;
    const speedPxPerSec = 58; // Gentle storytelling pace independent of 60Hz/120Hz refresh rate

    function stopAutoScroll() {
      if (hasInterrupted) return;
      hasInterrupted = true;
      if (autoScrollRaf) {
        cancelAnimationFrame(autoScrollRaf);
        autoScrollRaf = null;
      }
      window.removeEventListener('touchstart', onUserInterrupt, { passive: true });
      window.removeEventListener('touchmove', onUserInterrupt, { passive: true });
      window.removeEventListener('wheel', onUserInterrupt, { passive: true });
      window.removeEventListener('mousedown', onUserInterrupt, { passive: true });
      window.removeEventListener('pointerdown', onUserInterrupt, { passive: true });
      window.removeEventListener('keydown', onUserInterrupt);
    }

    function onUserInterrupt() {
      stopAutoScroll();
    }

    // Immediately stop if user touches screen, scrolls with wheel, or presses keys
    window.addEventListener('touchstart', onUserInterrupt, { passive: true });
    window.addEventListener('touchmove', onUserInterrupt, { passive: true });
    window.addEventListener('wheel', onUserInterrupt, { passive: true });
    window.addEventListener('mousedown', onUserInterrupt, { passive: true });
    window.addEventListener('pointerdown', onUserInterrupt, { passive: true });
    window.addEventListener('keydown', onUserInterrupt);

    function step(now) {
      if (hasInterrupted) return;
      if (lastTimestamp === null) lastTimestamp = now;
      const dt = Math.min(0.05, (now - lastTimestamp) / 1000);
      lastTimestamp = now;

      const maxScroll = Math.max(
        document.body.scrollHeight,
        document.documentElement.scrollHeight
      ) - window.innerHeight;

      if (window.scrollY < maxScroll - 2) {
        scrollCarry += speedPxPerSec * dt;
        const px = Math.floor(scrollCarry);
        if (px >= 1) {
          window.scrollBy(0, px);
          scrollCarry -= px;
        }
        autoScrollRaf = requestAnimationFrame(step);
      } else {
        stopAutoScroll();
      }
    }

    return {
      beginAfter(delayMs) {
        setTimeout(() => {
          if (!hasInterrupted) {
            lastTimestamp = null;
            autoScrollRaf = requestAnimationFrame(step);
          }
        }, delayMs);
      }
    };
  }

  if (envelopeOverlay) {
    envelopeOverlay.addEventListener('click', triggerEnvelopeOpen);
  }

  // Floating Glassmorphism Music Toggle
  if (audioControl && bgAudio) {
    audioControl.addEventListener('click', (e) => {
      e.stopPropagation();
      if (bgAudio.paused) {
        bgAudio.play().then(() => {
          isAudioPlaying = true;
          if (musicNoteIcon) musicNoteIcon.style.display = 'none';
          if (pauseNoteIcon) pauseNoteIcon.style.display = 'block';
        });
      } else {
        bgAudio.pause();
        isAudioPlaying = false;
        if (musicNoteIcon) musicNoteIcon.style.display = 'block';
        if (pauseNoteIcon) pauseNoteIcon.style.display = 'none';
      }
    });
  }

  // Smooth Scroll Button
  if (scrollControl) {
    scrollControl.addEventListener('click', () => {
      window.scrollBy({
        top: window.innerHeight * 0.85,
        left: 0,
        behavior: 'smooth'
      });
    });
  }

  // =========================================================================
  // 2. FALLING FLOWER PETALS (flowers.png / petal_*.png)
  // =========================================================================
  const petalsCanvas = document.getElementById('petals-canvas');
  let petalsCtx = null;
  const petalImages = [];
  const activePetals = [];
  let isPetalsRunning = false;

  // Preload cropped petal sprites
  const petalSrcs = ['petal_1.png', 'petal_2.png', 'petal_3.png', 'petal_4.png'];
  petalSrcs.forEach(src => {
    const img = new Image();
    img.src = src;
    petalImages.push(img);
  });

  function startPetalsAnimation() {
    if (isPetalsRunning || !petalsCanvas) return;
    isPetalsRunning = true;
    petalsCtx = petalsCanvas.getContext('2d');

    let pWidth = petalsCanvas.width = window.innerWidth;
    let pHeight = petalsCanvas.height = window.innerHeight;

    window.addEventListener('resize', () => {
      pWidth = petalsCanvas.width = window.innerWidth;
      pHeight = petalsCanvas.height = window.innerHeight;
    });

    class FallingPetal {
      constructor() {
        this.reset(true);
      }

      reset(init = false) {
        this.x = Math.random() * pWidth;
        this.y = init ? Math.random() * pHeight : -40;
        this.speedY = Math.random() * 1.2 + 0.8;
        this.speedX = (Math.random() - 0.5) * 0.8;
        this.size = Math.random() * 14 + 18; // 18-32px
        this.angle = Math.random() * Math.PI * 2;
        this.angularSpeed = (Math.random() - 0.5) * 0.04;
        this.sway = Math.random() * Math.PI * 2;
        this.swaySpeed = Math.random() * 0.03 + 0.015;
        this.opacity = Math.random() * 0.4 + 0.6;
        this.img = petalImages[Math.floor(Math.random() * petalImages.length)];
      }

      update() {
        this.y += this.speedY;
        this.sway += this.swaySpeed;
        this.x += Math.sin(this.sway) * 0.9 + this.speedX;
        this.angle += this.angularSpeed;

        if (this.y > pHeight + 40 || this.x < -40 || this.x > pWidth + 40) {
          this.reset(false);
        }
      }

      draw(ctx) {
        if (!this.img || !this.img.complete) return;
        ctx.save();
        ctx.globalAlpha = this.opacity;
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);
        ctx.drawImage(this.img, -this.size / 2, -this.size / 2, this.size, this.size);
        ctx.restore();
      }
    }

    // Spawn 22 gentle petals
    for (let i = 0; i < 22; i++) {
      activePetals.push(new FallingPetal());
    }

    function renderPetals() {
      petalsCtx.clearRect(0, 0, pWidth, pHeight);
      for (let i = 0; i < activePetals.length; i++) {
        activePetals[i].update();
        activePetals[i].draw(petalsCtx);
      }
      requestAnimationFrame(renderPetals);
    }
    renderPetals();
  }

  // =========================================================================
  // 3. RICH METALLIC BRONZE SPARKLES & FAIRY DUST SHOWER (Crisp on White BG)
  // =========================================================================
  const sparkleCanvas = document.getElementById('sparkle-canvas');
  if (sparkleCanvas) {
    const sCtx = sparkleCanvas.getContext('2d');
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let sWidth = window.innerWidth;
    let sHeight = window.innerHeight;

    function resizeSparkleCanvas() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      sWidth = window.innerWidth;
      sHeight = window.innerHeight;
      sparkleCanvas.width = Math.floor(sWidth * dpr);
      sparkleCanvas.height = Math.floor(sHeight * dpr);
      sparkleCanvas.style.width = `${sWidth}px`;
      sparkleCanvas.style.height = `${sHeight}px`;
      sCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resizeSparkleCanvas();
    window.addEventListener('resize', resizeSparkleCanvas);

    const particles = [];
    // High-contrast Metallic Bronze & Burnished Gold palettes designed to stand out sharply on WHITE backgrounds as well as photos
    const sparklePalettes = [
      { fill: '#8f4f19', highlight: '#f5cc7b', stroke: '#4d2607' }, // Antique Deep Bronze
      { fill: '#a86424', highlight: '#ffe29c', stroke: '#5e320b' }, // Classic Metallic Bronze
      { fill: '#cd7f32', highlight: '#fff0be', stroke: '#703d0c' }, // Bright Polished Bronze
      { fill: '#b87333', highlight: '#ffe099', stroke: '#63330a' }, // Warm Copper Bronze
      { fill: '#996218', highlight: '#f8d377', stroke: '#523007' }, // Burnished Brass Gold
      { fill: '#753f12', highlight: '#e3a54d', stroke: '#3c1d04' }  // Deep Espresso Bronze
    ];

    class MetallicBronzeSparkle {
      constructor(x, y, vx, vy, size, decay, kind) {
        this.x = x;
        this.y = y;
        this.vx = vx !== undefined ? vx : (Math.random() - 0.5) * 3.2;
        this.vy = vy !== undefined ? vy : (Math.random() * 1.4 - 0.4);
        this.gravity = Math.random() * 0.055 + 0.038; // Smooth downward cascade
        this.drag = 0.986;
        this.size = size || (Math.random() * 8 + 6);
        this.alpha = 1.0;
        this.decay = decay || (Math.random() * 0.008 + 0.008);
        this.palette = sparklePalettes[Math.floor(Math.random() * sparklePalettes.length)];
        this.rotation = Math.random() * Math.PI * 2;
        this.rotSpeed = (Math.random() - 0.5) * 0.14;
        this.twinklePhase = Math.random() * Math.PI * 2;
        this.twinkleSpeed = Math.random() * 0.16 + 0.09;
        this.shimmerPhase = Math.random() * Math.PI * 2;
        this.shimmerSpeed = Math.random() * 0.22 + 0.1;

        if (kind) {
          this.kind = kind;
        } else {
          const r = Math.random();
          if (r < 0.45) this.kind = 'star4';
          else if (r < 0.72) this.kind = 'flake';
          else if (r < 0.90) this.kind = 'flare';
          else this.kind = 'dot';
        }
      }

      update() {
        this.vx *= this.drag;
        this.x += this.vx;
        this.y += this.vy;
        this.vy += this.gravity;
        this.rotation += this.rotSpeed;
        this.twinklePhase += this.twinkleSpeed;
        this.shimmerPhase += this.shimmerSpeed;
        this.alpha -= this.decay;
        this.size *= 0.994;
      }

      draw(c) {
        if (this.alpha <= 0 || this.size < 0.8) return;
        const twinkle = 0.72 + 0.28 * Math.sin(this.twinklePhase);
        const effAlpha = Math.max(0, Math.min(1, this.alpha * twinkle));
        const r = this.size;
        const { fill, highlight, stroke } = this.palette;

        c.save();
        c.translate(this.x, this.y);
        c.rotate(this.rotation);

        if (this.kind === 'star4' || this.kind === 'flare') {
          // Delicate halo so stars stay crisp on both bright white & dark images
          c.globalAlpha = effAlpha * 0.18;
          c.fillStyle = fill;
          c.beginPath();
          c.arc(0, 0, r * 0.82, 0, Math.PI * 2);
          c.fill();

          // Sharp 4-point faceted concave star
          const inner = r * 0.24;
          c.globalAlpha = effAlpha;
          c.beginPath();
          c.moveTo(0, -r);
          c.quadraticCurveTo(0, 0, r, 0);
          c.quadraticCurveTo(0, 0, 0, r);
          c.quadraticCurveTo(0, 0, -r, 0);
          c.quadraticCurveTo(0, 0, 0, -r);
          c.closePath();
          c.fillStyle = fill;
          c.fill();
          c.lineWidth = Math.max(0.65, r * 0.08);
          c.strokeStyle = stroke;
          c.stroke();

          // Diagonal gleam rays for 'flare' stars
          if (this.kind === 'flare') {
            const diag = r * 0.56;
            c.beginPath();
            c.moveTo(-diag * 0.707, -diag * 0.707);
            c.lineTo(diag * 0.707, diag * 0.707);
            c.moveTo(diag * 0.707, -diag * 0.707);
            c.lineTo(-diag * 0.707, diag * 0.707);
            c.lineWidth = Math.max(0.7, r * 0.09);
            c.strokeStyle = stroke;
            c.stroke();
          }

          // Bright metallic specular center
          c.beginPath();
          c.moveTo(0, -r * 0.52);
          c.quadraticCurveTo(0, 0, r * 0.52, 0);
          c.quadraticCurveTo(0, 0, 0, r * 0.52);
          c.quadraticCurveTo(0, 0, -r * 0.52, 0);
          c.quadraticCurveTo(0, 0, 0, -r * 0.52);
          c.closePath();
          c.fillStyle = highlight;
          c.fill();

          c.beginPath();
          c.arc(0, 0, inner * 0.45, 0, Math.PI * 2);
          c.fillStyle = '#fff9e6';
          c.fill();
        } else if (this.kind === 'flake') {
          // Tumbling 3D metallic glitter diamond (flickers from dark bronze edge to gold sheen)
          const tumbleScale = Math.cos(this.shimmerPhase);
          const absScale = Math.max(0.18, Math.abs(tumbleScale));
          const w = r * 0.52 * absScale;
          const h = r * 0.72;

          c.globalAlpha = effAlpha;
          c.beginPath();
          c.moveTo(0, -h);
          c.lineTo(w, 0);
          c.lineTo(0, h);
          c.lineTo(-w, 0);
          c.closePath();
          c.fillStyle = tumbleScale > 0 ? fill : highlight;
          c.fill();
          c.lineWidth = 0.75;
          c.strokeStyle = stroke;
          c.stroke();
        } else {
          // Shimmering bronze dust orb with dark metallic rim
          c.globalAlpha = effAlpha * 0.25;
          c.fillStyle = fill;
          c.beginPath();
          c.arc(0, 0, r * 0.65, 0, Math.PI * 2);
          c.fill();

          c.globalAlpha = effAlpha;
          c.beginPath();
          c.arc(0, 0, Math.max(1.6, r * 0.32), 0, Math.PI * 2);
          c.fillStyle = fill;
          c.fill();
          c.lineWidth = 0.65;
          c.strokeStyle = stroke;
          c.stroke();

          c.beginPath();
          c.arc(-r * 0.08, -r * 0.08, Math.max(0.7, r * 0.14), 0, Math.PI * 2);
          c.fillStyle = highlight;
          c.fill();
        }

        c.restore();
      }
    }

    function capParticles() {
      if (particles.length > 420) {
        particles.splice(0, particles.length - 420);
      }
    }

    function spawnShower(x, y, count = 28) {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
        const speed = Math.random() * 4.2 + 0.8;
        const vx = Math.cos(angle) * speed * 0.85 + (Math.random() - 0.5) * 1.4;
        const vy = Math.sin(angle) * speed * 0.65 - Math.random() * 2.2 - 0.3; // gentle pop then downward shower
        const size = Math.random() * 9.5 + 4.5;
        const decay = Math.random() * 0.0075 + 0.0075;
        particles.push(new MetallicBronzeSparkle(x, y, vx, vy, size, decay));
      }
      capParticles();
    }

    function spawnTrail(x, y, count = 4) {
      for (let i = 0; i < count; i++) {
        const offsetX = (Math.random() - 0.5) * 18;
        const offsetY = (Math.random() - 0.5) * 18;
        const vx = (Math.random() - 0.5) * 2.2;
        const vy = Math.random() * 1.2 + 0.25;
        const size = Math.random() * 8 + 4.2;
        const decay = Math.random() * 0.009 + 0.009;
        particles.push(new MetallicBronzeSparkle(x + offsetX, y + offsetY, vx, vy, size, decay));
      }
      capParticles();
    }

    // Track last touch to prevent duplicate synthetic click bursts on mobile
    let lastTouchBurstTime = 0;
    let lastMoveSpawnTime = 0;
    let lastTouchMoveTime = 0;

    // Desktop Click Burst
    window.addEventListener('click', (e) => {
      if (Date.now() - lastTouchBurstTime < 450) return;
      spawnShower(e.clientX, e.clientY, 32);
    }, { passive: true });

    // Rich Mouse Move Glitter Ribbon
    window.addEventListener('mousemove', (e) => {
      const now = performance.now();
      if (now - lastMoveSpawnTime < 16) return;
      lastMoveSpawnTime = now;
      spawnTrail(e.clientX, e.clientY, 4);
    }, { passive: true });

    // Mobile Touch Tap Burst
    window.addEventListener('touchstart', (e) => {
      lastTouchBurstTime = Date.now();
      for (let i = 0; i < e.touches.length; i++) {
        spawnShower(e.touches[i].clientX, e.touches[i].clientY, 32);
      }
    }, { passive: true });

    // Mobile Touch Swipe / Scroll Glitter Trail (strictly passive so scrolling stays buttery-smooth)
    window.addEventListener('touchmove', (e) => {
      const now = performance.now();
      if (now - lastTouchMoveTime < 22) return;
      lastTouchMoveTime = now;
      for (let i = 0; i < e.touches.length; i++) {
        spawnTrail(e.touches[i].clientX, e.touches[i].clientY, 4);
      }
    }, { passive: true });

    // Subtle ambient shimmering bronze stars so white pages always gently sparkle
    let lastAmbientTime = 0;
    function spawnAmbientSparkle() {
      const x = Math.random() * sWidth;
      const y = Math.random() * sHeight * 0.92;
      const vx = (Math.random() - 0.5) * 0.5;
      const vy = Math.random() * 0.35 + 0.15;
      const size = Math.random() * 7 + 4.5;
      const decay = Math.random() * 0.006 + 0.0065;
      const kind = Math.random() < 0.65 ? 'star4' : 'flake';
      const p = new MetallicBronzeSparkle(x, y, vx, vy, size, decay, kind);
      p.gravity = 0.008;
      particles.push(p);
      capParticles();
    }

    function renderSparkles(now) {
      if (now - lastAmbientTime > 125 && document.visibilityState !== 'hidden') {
        lastAmbientTime = now;
        spawnAmbientSparkle();
        if (Math.random() > 0.45) spawnAmbientSparkle();
      }

      sCtx.clearRect(0, 0, sWidth, sHeight);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.update();
        p.draw(sCtx);
        if (p.alpha <= 0) {
          particles.splice(i, 1);
        }
      }
      requestAnimationFrame(renderSparkles);
    }
    requestAnimationFrame(renderSparkles);
  }

  // =========================================================================
  // 4. BOTTOM FIREWORKS CRACKERS ("sabse niche patakhe phate")
  // =========================================================================
  const fwCanvas = document.getElementById('fireworks-canvas');
  if (fwCanvas) {
    const fCtx = fwCanvas.getContext('2d');
    let fwWidth = fwCanvas.width = fwCanvas.parentElement.clientWidth;
    let fwHeight = fwCanvas.height = fwCanvas.parentElement.clientHeight;

    window.addEventListener('resize', () => {
      fwWidth = fwCanvas.width = fwCanvas.parentElement.clientWidth;
      fwHeight = fwCanvas.height = fwCanvas.parentElement.clientHeight;
    });

    const fwParticles = [];
    const fwColors = ['#ff2a55', '#d64562', '#ffd700', '#ff85a1', '#ffffff', '#b8334e', '#ffb703', '#e040fb'];

    class CrackerSpark {
      constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.color = color;
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 4.5 + 1.2;
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
        this.alpha = 1;
        this.decay = Math.random() * 0.02 + 0.015;
        this.size = Math.random() * 3.5 + 1.5;
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += 0.05; // gravity
        this.vx *= 0.98;
        this.alpha -= this.decay;
      }

      draw(c) {
        if (this.alpha <= 0) return;
        c.save();
        c.globalAlpha = this.alpha;
        c.fillStyle = this.color;
        c.shadowColor = this.color;
        c.shadowBlur = 6;
        c.beginPath();
        c.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        c.fill();
        c.restore();
      }
    }

    function explodeCracker(x, y) {
      const color = fwColors[Math.floor(Math.random() * fwColors.length)];
      for (let i = 0; i < 40; i++) {
        fwParticles.push(new CrackerSpark(x, y, color));
      }
    }

    // Launch firework bursts periodically when footer is near
    setInterval(() => {
      const x = Math.random() * (fwWidth - 80) + 40;
      const y = Math.random() * (fwHeight * 0.7) + (fwHeight * 0.15);
      explodeCracker(x, y);
    }, 1800);

    function renderFireworks() {
      fCtx.clearRect(0, 0, fwWidth, fwHeight);
      for (let i = fwParticles.length - 1; i >= 0; i--) {
        const p = fwParticles[i];
        p.update();
        p.draw(fCtx);
        if (p.alpha <= 0) {
          fwParticles.splice(i, 1);
        }
      }
      requestAnimationFrame(renderFireworks);
    }
    renderFireworks();
  }

  // =========================================================================
  // 5. 12-PHOTO GALLERY SLIDER & MINI THUMBNAILS
  // =========================================================================
  const slides = document.querySelectorAll('.gallery-slide');
  const dots = document.querySelectorAll('.gallery-dot');
  const thumbs = document.querySelectorAll('.thumb-frame-item');
  const prevBtn = document.getElementById('gallery-prev-btn');
  const nextBtn = document.getElementById('gallery-next-btn');

  let currentSlide = 0;
  const totalSlides = slides.length;
  let galleryAutoInterval = null;

  function showSlide(index) {
    if (totalSlides === 0) return;
    currentSlide = (index + totalSlides) % totalSlides;

    slides.forEach((slide, idx) => {
      slide.classList.toggle('active', idx === currentSlide);
    });

    dots.forEach((dot, idx) => {
      dot.classList.toggle('active', idx === currentSlide);
    });

    thumbs.forEach((thumb, idx) => {
      thumb.classList.toggle('active', idx === currentSlide);
    });

    // Scroll active thumbnail inside the horizontal strip container only (never the window!)
    const thumbStrip = document.getElementById('gallery-thumbs');
    if (thumbStrip && thumbs[currentSlide]) {
      const thumb = thumbs[currentSlide];
      const stripWidth = thumbStrip.clientWidth;
      const thumbLeft = thumb.offsetLeft;
      const thumbWidth = thumb.offsetWidth;
      thumbStrip.scrollTo({
        left: thumbLeft - (stripWidth / 2) + (thumbWidth / 2),
        behavior: 'smooth'
      });
    }
  }

  function nextSlide() {
    showSlide(currentSlide + 1);
  }

  function prevSlide() {
    showSlide(currentSlide - 1);
  }

  if (nextBtn) nextBtn.addEventListener('click', (e) => { e.stopPropagation(); nextSlide(); resetGalleryTimer(); });
  if (prevBtn) prevBtn.addEventListener('click', (e) => { e.stopPropagation(); prevSlide(); resetGalleryTimer(); });

  dots.forEach(dot => {
    dot.addEventListener('click', (e) => {
      e.stopPropagation();
      const idx = parseInt(dot.getAttribute('data-index'));
      showSlide(idx);
      resetGalleryTimer();
    });
  });

  thumbs.forEach(thumb => {
    thumb.addEventListener('click', (e) => {
      e.stopPropagation();
      const idx = parseInt(thumb.getAttribute('data-index'));
      showSlide(idx);
      resetGalleryTimer();
    });
  });

  function startGalleryTimer() {
    if (galleryAutoInterval) clearInterval(galleryAutoInterval);
    galleryAutoInterval = setInterval(nextSlide, 3500);
  }

  function resetGalleryTimer() {
    clearInterval(galleryAutoInterval);
    startGalleryTimer();
  }

  // Gate auto-advance with IntersectionObserver so it only runs when gallery is on screen
  const galleryElem = document.getElementById('gallery-section');
  if ('IntersectionObserver' in window && galleryElem) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          startGalleryTimer();
        } else {
          clearInterval(galleryAutoInterval);
        }
      });
    }, { threshold: 0.15 });
    observer.observe(galleryElem);
  } else {
    startGalleryTimer();
  }

  // Touch Swipe for Gallery Stage
  const galleryStage = document.querySelector('.gallery-frame-stage');
  if (galleryStage) {
    let touchStartX = 0;
    let touchEndX = 0;

    galleryStage.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
      clearInterval(galleryAutoInterval);
    }, { passive: true });

    galleryStage.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      const diff = touchStartX - touchEndX;
      if (Math.abs(diff) > 40) {
        if (diff > 0) nextSlide();
        else prevSlide();
      }
      startGalleryTimer();
    }, { passive: true });
  }

  // =========================================================================
  // 5B. FULLSCREEN GALLERY LIGHTBOX MODAL
  // ("Gallery ki image ko jab touch kare to wo khul jaye and baki ka bg blur ho jaye")
  // =========================================================================
  const lightbox = document.getElementById('gallery-lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxBackdrop = document.getElementById('lightbox-backdrop');

  function openLightbox(slideIndex) {
    if (!lightbox || !lightboxImg) return;
    const formattedNum = String(slideIndex + 1).padStart(2, '0');
    lightboxImg.src = `gallery-framed/framed_${formattedNum}.png`;
    lightbox.classList.add('active');
    lightbox.setAttribute('aria-hidden', 'false');
    clearInterval(galleryAutoInterval);
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('active');
    lightbox.setAttribute('aria-hidden', 'true');
    startGalleryTimer();
  }

  // Click / touch on active slide to enlarge
  slides.forEach((slide, idx) => {
    slide.addEventListener('click', () => {
      openLightbox(idx);
    });
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxBackdrop) lightboxBackdrop.addEventListener('click', closeLightbox);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox && lightbox.classList.contains('active')) {
      closeLightbox();
    }
  });

  // =========================================================================
  // 6. WEDDING COUNTDOWN TIMER (JANUARY 30, 2027, 11:00 AM)
  // =========================================================================
  const targetWeddingDate = new Date("2027-01-30T11:00:00").getTime();

  function updateCountdown() {
    const now = new Date().getTime();
    const distance = targetWeddingDate - now;

    if (distance < 0) {
      const cdElem = document.getElementById('countdown');
      if (cdElem) {
        cdElem.innerHTML = "<h3 style='color: var(--color-pink-red); font-family: var(--font-serif);'>🎉 The Wedding Celebrations Have Begun!</h3>";
      }
      return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    const dElem = document.getElementById('days');
    const hElem = document.getElementById('hours');
    const mElem = document.getElementById('minutes');
    const sElem = document.getElementById('seconds');

    if (dElem) dElem.innerText = String(days).padStart(2, '0');
    if (hElem) hElem.innerText = String(hours).padStart(2, '0');
    if (mElem) mElem.innerText = String(minutes).padStart(2, '0');
    if (sElem) sElem.innerText = String(seconds).padStart(2, '0');
  }

  setInterval(updateCountdown, 1000);
  updateCountdown();

});
