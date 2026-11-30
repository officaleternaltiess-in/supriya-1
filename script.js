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

  function triggerEnvelopeOpen() {
    if (envelopeState !== 'idle') return;
    envelopeState = 'playing';

    // Unlock document scrolling immediately on tap so scroll is never blocked or stiff
    document.body.classList.remove('locked-scroll');

    // Immediately hide tap cue on tap
    if (envelopeTapCue) {
      envelopeTapCue.style.opacity = '0';
      envelopeTapCue.style.transform = 'translate(-50%, -50%) scale(0.9)';
      envelopeTapCue.style.transition = 'all 0.2s ease';
      setTimeout(() => {
        envelopeTapCue.style.display = 'none';
      }, 200);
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

    // Play envelope opening video
    if (envelopeVideo) {
      envelopeVideo.muted = true;
      envelopeVideo.play().catch(e => console.log('Video error:', e));

      // Swap poster to video as soon as first frame renders (> 0.05s)
      const onTimeUpdate = () => {
        if (envelopeVideo.currentTime > 0.05 && envelopePoster) {
          envelopePoster.style.opacity = '0';
          envelopeVideo.style.opacity = '1';
        }

        // When envelope card emerges (~3.6s), smoothly transition to Hero slide!
        if (envelopeVideo.currentTime >= 3.6) {
          envelopeVideo.removeEventListener('timeupdate', onTimeUpdate);
          finishEnvelopeTransition();
        }
      };

      envelopeVideo.addEventListener('timeupdate', onTimeUpdate);
      envelopeVideo.addEventListener('ended', finishEnvelopeTransition);
      
      // Safety timeout in case video stalls
      setTimeout(finishEnvelopeTransition, 4200);
    } else {
      finishEnvelopeTransition();
    }
  }

  function finishEnvelopeTransition() {
    if (envelopeState === 'fading' || envelopeState === 'done') return;
    envelopeState = 'fading';

    // Fade overlay out over 0.8s
    if (envelopeOverlay) {
      envelopeOverlay.classList.add('hide-envelope');
    }

    // Ensure scrolling is completely unlocked
    document.body.classList.remove('locked-scroll');

    // Reveal Hero Logo with smooth fade-in
    if (heroLogoBox) {
      setTimeout(() => {
        heroLogoBox.classList.add('show-hero-logo');
      }, 100);
    }

    // Show floating music control
    setTimeout(() => {
      if (audioControl) audioControl.classList.add('visible');
    }, 600);

    // Start flower petals drifting down
    startPetalsAnimation();

    // Start gentle auto-scroll hint ("invitation open hone ke baad website slightly scroll ho")
    startGentleAutoScrollHint();

    setTimeout(() => {
      envelopeState = 'done';
      if (envelopeOverlay) {
        envelopeOverlay.style.display = 'none';
      }
      if (typeof AOS !== 'undefined') AOS.refresh();
    }, 850);
  }

  // Continuous Auto-Scroll after Envelope Opening (scrolls all the way to the bottom until user interacts)
  function startGentleAutoScrollHint() {
    let autoScrollRaf = null;
    let hasInterrupted = false;
    const scrollSpeed = 1.0; // Slow, pleasant storytelling drift (~60px/sec)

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

    function step() {
      if (hasInterrupted) return;

      const maxScroll = Math.max(
        document.body.scrollHeight,
        document.documentElement.scrollHeight
      ) - window.innerHeight;

      // Continue scrolling down smoothly until the very bottom is reached
      if (window.scrollY < maxScroll - 2) {
        window.scrollBy(0, scrollSpeed);
        autoScrollRaf = requestAnimationFrame(step);
      } else {
        stopAutoScroll();
      }
    }

    // Begin after envelope fades so user sees the hero slide first
    setTimeout(() => {
      if (!hasInterrupted) {
        autoScrollRaf = requestAnimationFrame(step);
      }
    }, 700);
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
  // 3. ENHANCED GLITTER & FAIRY DUST SHOWER ON TAP/TOUCH/MOVE
  // =========================================================================
  
  // A. Desktop cursor effects (Glittery Bronze - pointer/mouse only, avoiding mobile gesture interference)
  const isDesktopPointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (isDesktopPointer && typeof cursoreffects !== 'undefined' && cursoreffects.fairyDustCursor) {
    try {
      new cursoreffects.fairyDustCursor({
        colors: ["#cd7f32", "#b87333", "#d4af37", "#e5a65d", "#f5c27a"],
        fairySymbol: "★"
      });
    } catch (e) {
      console.log('Cursor library init:', e);
    }
  }

  // B. High Performance Falling Sparkle Shower Canvas (Glittery Bronze on Touch & Click)
  const sparkleCanvas = document.getElementById('sparkle-canvas');
  if (sparkleCanvas) {
    const sCtx = sparkleCanvas.getContext('2d');
    let sWidth = sparkleCanvas.width = window.innerWidth;
    let sHeight = sparkleCanvas.height = window.innerHeight;

    window.addEventListener('resize', () => {
      sWidth = sparkleCanvas.width = window.innerWidth;
      sHeight = sparkleCanvas.height = window.innerHeight;
    });

    const particles = [];
    // Glittery Bronze Palette
    const sparkleColors = ['#cd7f32', '#b87333', '#d4af37', '#e5a65d', '#c59b27', '#f0c27b', '#9c6634', '#ffd97d'];
    const symbols = ['✦', '★', '✨', '•', '✧'];

    class ShowerSparkle {
      constructor(x, y, vx, vy, size) {
        this.x = x;
        this.y = y;
        this.vx = vx || (Math.random() - 0.5) * 3;
        this.vy = vy !== undefined ? vy : (Math.random() * 2 - 1);
        this.gravity = Math.random() * 0.08 + 0.06; // downward drift ("glitter jhade niche")
        this.size = size || (Math.random() * 10 + 8);
        this.alpha = 1.0;
        this.decay = Math.random() * 0.02 + 0.015;
        this.color = sparkleColors[Math.floor(Math.random() * sparkleColors.length)];
        this.rotation = Math.random() * Math.PI * 2;
        this.rotSpeed = (Math.random() - 0.5) * 0.2;
        this.symbol = symbols[Math.floor(Math.random() * symbols.length)];
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += this.gravity;
        this.rotation += this.rotSpeed;
        this.alpha -= this.decay;
        this.size *= 0.985;
      }

      draw(c) {
        if (this.alpha <= 0) return;
        c.save();
        c.globalAlpha = Math.max(0, this.alpha);
        c.translate(this.x, this.y);
        c.rotate(this.rotation);
        c.fillStyle = this.color;
        c.shadowColor = '#b87333';
        c.shadowBlur = 10;
        c.font = `${this.size}px serif`;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(this.symbol, 0, 0);
        c.restore();
      }
    }

    function spawnShower(x, y, count = 12) {
      for (let i = 0; i < count; i++) {
        const vx = (Math.random() - 0.5) * 4.5;
        const vy = (Math.random() * -3) - 0.5; // slight initial upward pop, then cascades down
        particles.push(new ShowerSparkle(x, y, vx, vy));
      }
      if (particles.length > 250) {
        particles.splice(0, particles.length - 250);
      }
    }

    // Tap/Click burst
    window.addEventListener('click', (e) => {
      spawnShower(e.clientX, e.clientY, 16);
    }, { passive: true });

    // Mouse move subtle trail
    window.addEventListener('mousemove', (e) => {
      if (Math.random() > 0.4) {
        particles.push(new ShowerSparkle(e.clientX, e.clientY, (Math.random() - 0.5) * 2, Math.random() * 1.5 + 0.5));
      }
    }, { passive: true });

    // Touch tap burst (tap only, so scrolling is smooth & fast)
    window.addEventListener('touchstart', (e) => {
      for (let i = 0; i < e.touches.length; i++) {
        spawnShower(e.touches[i].clientX, e.touches[i].clientY, 16);
      }
    }, { passive: true });

    function renderSparkles() {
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
    renderSparkles();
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
