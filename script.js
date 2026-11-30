(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     Feature Flag: Where to get it (Amazon KDP launch link)
     Set SHOW_WHERE_TO_GET = true and provide AMAZON_URL when ready to publish.
     ------------------------------------------------------------------------ */
  const SHOW_WHERE_TO_GET = false;
  const AMAZON_URL = '';

  const root = document.documentElement;
  root.classList.add('js');

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const pointerFineQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
  const isReducedMotion = () => motionQuery.matches;

  /* ------------------------------------------------------------------------
     1. Hero Word-by-Word Bounce Animation
     ------------------------------------------------------------------------ */
  function initHeroHeadline() {
    const headline = document.getElementById('hero-headline');
    if (!headline || isReducedMotion()) return;

    const rawText = headline.textContent.trim();
    const words = rawText.split(/\s+/);
    if (!words.length) return;

    headline.textContent = '';
    words.forEach((word, index) => {
      const span = document.createElement('span');
      span.className = 'hero-word hero-word--animated';
      span.style.animationDelay = `${index * 80}ms`;
      span.textContent = word;
      headline.appendChild(span);

      if (index < words.length - 1) {
        headline.appendChild(document.createTextNode(' '));
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. Floating Stickers Mouse & Scroll Parallax
     ------------------------------------------------------------------------ */
  function initStickerParallax() {
    const hero = document.getElementById('hero');
    const stickers = Array.from(document.querySelectorAll('.sticker[data-depth]'));
    if (!hero || !stickers.length || isReducedMotion()) return;

    let targetX = 0;
    let targetY = 0;
    let scrollOffset = 0;
    let rafId = null;

    function applyTransforms() {
      rafId = null;
      stickers.forEach((sticker) => {
        const depth = Number(sticker.dataset.depth) || 16;
        const mx = (targetX * depth).toFixed(2);
        const my = (targetY * depth).toFixed(2);
        const sy = (scrollOffset * (depth * 0.45)).toFixed(2);
        sticker.style.setProperty('--mx', `${mx}px`);
        sticker.style.setProperty('--my', `${my}px`);
        sticker.style.setProperty('--sy', `${sy}px`);
      });
    }

    function scheduleUpdate() {
      if (!rafId) {
        rafId = window.requestAnimationFrame(applyTransforms);
      }
    }

    if (pointerFineQuery.matches) {
      hero.addEventListener('pointermove', (event) => {
        if (event.pointerType !== 'mouse') return;
        const rect = hero.getBoundingClientRect();
        targetX = ((event.clientX - rect.left) / rect.width - 0.5) * 1.4;
        targetY = ((event.clientY - rect.top) / rect.height - 0.5) * 1.4;
        scheduleUpdate();
      }, { passive: true });

      hero.addEventListener('pointerleave', () => {
        targetX = 0;
        targetY = 0;
        scheduleUpdate();
      }, { passive: true });
    }

    window.addEventListener('scroll', () => {
      const heroHeight = hero.offsetHeight || 600;
      const ratio = Math.min(Math.max(window.scrollY / heroHeight, 0), 1.4);
      scrollOffset = ratio * 1.2;
      scheduleUpdate();
    }, { passive: true });
  }

  /* ------------------------------------------------------------------------
     3. Subtle Animated Particle / Spark Canvas Behind Hero
     ------------------------------------------------------------------------ */
  function initHeroCanvas() {
    const canvas = document.getElementById('hero-sparks');
    const hero = document.getElementById('hero');
    if (!canvas || !hero) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const colors = ['#FFE14D', '#FF3D8B', '#3DF0FF', '#7B4DFF', '#FFFFFF'];
    let particles = [];
    let width = 0;
    let height = 0;
    let animationFrame = null;
    let isHeroVisible = true;

    function createParticles() {
      const count = width < 640 ? 22 : 38;
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 2.2 + 1.1,
        vx: (Math.random() - 0.5) * 0.32,
        vy: (Math.random() - 0.5) * 0.28 - 0.08,
        color: colors[Math.floor(Math.random() * colors.length)],
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.03 + 0.015,
        isStar: Math.random() > 0.72
      }));
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = hero.clientWidth;
      height = hero.clientHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createParticles();
      drawFrame(false);
    }

    function drawSpark(x, y, radius) {
      ctx.beginPath();
      ctx.moveTo(x, y - radius * 2.2);
      ctx.lineTo(x + radius * 0.65, y - radius * 0.65);
      ctx.lineTo(x + radius * 2.2, y);
      ctx.lineTo(x + radius * 0.65, y + radius * 0.65);
      ctx.lineTo(x, y + radius * 2.2);
      ctx.lineTo(x - radius * 0.65, y + radius * 0.65);
      ctx.lineTo(x - radius * 2.2, y);
      ctx.lineTo(x - radius * 0.65, y - radius * 0.65);
      ctx.closePath();
      ctx.fill();
    }

    function drawFrame(advance = true) {
      ctx.clearRect(0, 0, width, height);
      particles.forEach((p) => {
        if (advance) {
          p.x += p.vx;
          p.y += p.vy;
          p.phase += p.speed;

          if (p.x < -10) p.x = width + 10;
          if (p.x > width + 10) p.x = -10;
          if (p.y < -10) p.y = height + 10;
          if (p.y > height + 10) p.y = -10;
        }

        const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(p.phase));
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;

        if (p.isStar) {
          drawSpark(p.x, p.y, p.r);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      });
      ctx.globalAlpha = 1;
    }

    function tick() {
      if (isReducedMotion() || document.hidden || !isHeroVisible) {
        animationFrame = null;
        return;
      }
      drawFrame(true);
      animationFrame = window.requestAnimationFrame(tick);
    }

    function startLoop() {
      if (!isReducedMotion() && !animationFrame && isHeroVisible && !document.hidden) {
        animationFrame = window.requestAnimationFrame(tick);
      }
    }

    function stopLoop() {
      if (animationFrame) {
        window.cancelAnimationFrame(animationFrame);
        animationFrame = null;
      }
    }

    resize();

    let resizeTimer = null;
    window.addEventListener('resize', () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 150);
    });

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          isHeroVisible = entry.isIntersecting;
          if (isHeroVisible) {
            startLoop();
          } else {
            stopLoop();
          }
        });
      }, { threshold: 0.05 });
      observer.observe(hero);
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        stopLoop();
      } else {
        startLoop();
      }
    });

    startLoop();
  }

  /* ------------------------------------------------------------------------
     4. Sample Prompt Typing Animation + Interactive Next Prompt Button
     ------------------------------------------------------------------------ */
  function initTypingPrompts() {
    const target = document.getElementById('typing-prompt');
    const tipText = document.getElementById('typing-tip-text');
    const nextBtn = document.getElementById('next-prompt-btn');
    const lab = document.querySelector('.hero-lab');
    if (!target) return;

    const samples = [
      {
        prompt: "Explain how a cricket ball swings, as if I'm 14...",
        tip: 'Give AI your age or level so it skips textbook jargon.'
      },
      {
        prompt: 'Turn my Class 9 science notes into 5 quick quiz questions...',
        tip: 'Ask for active recall quizzes instead of passive summaries.'
      },
      {
        prompt: 'Help me build a live scoreboard for our school match...',
        tip: 'Break a real school project into small steps you can test.'
      },
      {
        prompt: 'Give me 5 creative science project ideas using everyday items...',
        tip: 'Add real-world constraints so AI stops giving generic ideas.'
      }
    ];

    let promptIndex = 0;
    let charIndex = samples[0].prompt.length;
    let isDeleting = true;
    let timer = null;
    let active = true;

    const syncTip = () => {
      if (tipText) {
        tipText.textContent = samples[promptIndex].tip;
      }
    };

    if (isReducedMotion()) {
      target.textContent = samples[0].prompt;
      syncTip();
      if (nextBtn) {
        nextBtn.addEventListener('click', () => {
          promptIndex = (promptIndex + 1) % samples.length;
          target.textContent = samples[promptIndex].prompt;
          syncTip();
        });
      }
      return;
    }

    function step() {
      if (!active || document.hidden || isReducedMotion()) return;

      const current = samples[promptIndex].prompt;
      if (!isDeleting) {
        charIndex += 1;
        target.textContent = current.slice(0, charIndex);

        if (charIndex >= current.length) {
          isDeleting = true;
          timer = window.setTimeout(step, 2400);
          return;
        }
        timer = window.setTimeout(step, 38);
      } else {
        charIndex -= 1;
        target.textContent = current.slice(0, Math.max(0, charIndex));

        if (charIndex <= 0) {
          isDeleting = false;
          promptIndex = (promptIndex + 1) % samples.length;
          syncTip();
          timer = window.setTimeout(step, 300);
          return;
        }
        timer = window.setTimeout(step, 18);
      }
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        window.clearTimeout(timer);
        promptIndex = (promptIndex + 1) % samples.length;
        charIndex = 0;
        isDeleting = false;
        target.textContent = '';
        syncTip();
        timer = window.setTimeout(step, 60);
      });
    }

    if ('IntersectionObserver' in window && lab) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          active = entry.isIntersecting;
          window.clearTimeout(timer);
          if (active) {
            timer = window.setTimeout(step, 700);
          }
        });
      }, { threshold: 0.1 });
      observer.observe(lab);
    }

    syncTip();
    timer = window.setTimeout(step, 2000);
  }

  /* ------------------------------------------------------------------------
     5. Scroll-Reveal Sections
     ------------------------------------------------------------------------ */
  function initScrollReveal() {
    const sections = Array.from(document.querySelectorAll('.reveal'));
    if (!sections.length) return;

    if (isReducedMotion() || !('IntersectionObserver' in window)) {
      sections.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const viewportH = window.innerHeight || 800;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.remove('reveal-pending');
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.08,
      rootMargin: '0px 0px -32px 0px'
    });

    sections.forEach((section) => {
      const rect = section.getBoundingClientRect();
      if (rect.top < viewportH * 0.92) {
        section.classList.add('is-visible');
      } else {
        section.classList.add('reveal-pending');
        observer.observe(section);
      }
    });
  }

  /* ------------------------------------------------------------------------
     6. Magnetic Hover on CTA Buttons
     ------------------------------------------------------------------------ */
  function initMagneticButtons() {
    if (isReducedMotion() || !pointerFineQuery.matches) return;

    const buttons = document.querySelectorAll('.magnetic-btn');
    buttons.forEach((btn) => {
      btn.addEventListener('pointermove', (event) => {
        if (event.pointerType !== 'mouse') return;
        const rect = btn.getBoundingClientRect();
        const relX = (event.clientX - rect.left) / rect.width - 0.5;
        const relY = (event.clientY - rect.top) / rect.height - 0.5;
        const pullX = (relX * 10).toFixed(2);
        const pullY = (relY * 8).toFixed(2);
        btn.style.transform = `translate(${pullX}px, ${pullY}px)`;
      });

      btn.addEventListener('pointerleave', () => {
        btn.style.transform = '';
      });
    });
  }

  /* ------------------------------------------------------------------------
     7. Video Lazy-Loading & Graceful Fallbacks
     ------------------------------------------------------------------------ */
  function wireVideoElement(video, shouldPlay) {
    const source = video.querySelector('source');

    const markLoaded = () => {
      video.classList.add('is-loaded');
    };

    const markMissing = () => {
      video.style.display = 'none';
    };

    if (video.readyState >= 2) {
      markLoaded();
    } else {
      video.addEventListener('loadeddata', markLoaded, { once: true });
      video.addEventListener('canplay', markLoaded, { once: true });
    }

    if (source) {
      source.addEventListener('error', markMissing, { once: true });
    }
    video.addEventListener('error', markMissing, { once: true });

    if (shouldPlay) {
      video.autoplay = true;
      video.load();
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          /* Autoplay blocked or missing file: fallback background stays visible */
        });
      }
    }
  }

  function initVideos() {
    const heroVideo = document.querySelector('.hero .bg-video');
    if (heroVideo) {
      wireVideoElement(heroVideo, false);
    }

    const lazyVideos = Array.from(document.querySelectorAll('.lazy-video'));
    if (!lazyVideos.length) return;

    if (!('IntersectionObserver' in window)) {
      lazyVideos.forEach((video) => wireVideoElement(video, true));
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          wireVideoElement(entry.target, true);
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '240px 0px' });

    lazyVideos.forEach((video) => observer.observe(video));
  }

  /* ------------------------------------------------------------------------
     8. Blurred Cover Image Fallback
     ------------------------------------------------------------------------ */
  function initCoverSlot() {
    const heroPoster = document.querySelector('.hero-poster-bg');
    if (heroPoster) {
      if (heroPoster.complete && heroPoster.naturalWidth === 0) {
        heroPoster.classList.add('is-missing');
      } else {
        heroPoster.addEventListener('error', () => heroPoster.classList.add('is-missing'), { once: true });
      }
    }

    const coverImg = document.querySelector('.cover-img');
    if (!coverImg) return;

    const showLoaded = () => {
      coverImg.classList.remove('is-pending');
    };

    const hideMissing = () => {
      coverImg.classList.remove('is-pending');
      coverImg.classList.add('is-missing');
    };

    if (coverImg.complete) {
      if (coverImg.naturalWidth === 0) {
        hideMissing();
      } else {
        showLoaded();
      }
      return;
    }

    coverImg.classList.add('is-pending');
    coverImg.addEventListener('load', showLoaded, { once: true });
    coverImg.addEventListener('error', hideMissing, { once: true });
  }

  /* ------------------------------------------------------------------------
     8b. Scroll Progress Strip
     ------------------------------------------------------------------------ */
  function initScrollProgress() {
    const bar = document.querySelector('.scroll-progress');
    if (!bar) return;

    let ticking = false;
    const update = () => {
      ticking = false;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
      bar.style.transform = `scaleX(${progress.toFixed(4)})`;
    };

    window.addEventListener('scroll', () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    }, { passive: true });
    update();
  }

  /* ------------------------------------------------------------------------
     9. Accessible FAQ Accordion
     ------------------------------------------------------------------------ */
  function initFaqAccordion() {
    const faqList = document.querySelector('[data-faq-list]');
    if (!faqList) return;

    const triggers = Array.from(faqList.querySelectorAll('.faq-trigger'));

    triggers.forEach((trigger) => {
      const panelId = trigger.getAttribute('aria-controls');
      const panel = panelId ? document.getElementById(panelId) : null;
      if (!panel) return;

      // Collapse on JS initialization while keeping open if JS fails
      trigger.setAttribute('aria-expanded', 'false');
      panel.classList.add('is-collapsed');

      trigger.addEventListener('click', () => {
        const expanded = trigger.getAttribute('aria-expanded') === 'true';
        const nextState = !expanded;
        trigger.setAttribute('aria-expanded', String(nextState));
        panel.classList.toggle('is-collapsed', !nextState);
      });

      trigger.addEventListener('keydown', (event) => {
        const currentIndex = triggers.indexOf(trigger);
        if (event.key === 'ArrowDown') {
          event.preventDefault();
          triggers[(currentIndex + 1) % triggers.length].focus();
        } else if (event.key === 'ArrowUp') {
          event.preventDefault();
          triggers[(currentIndex - 1 + triggers.length) % triggers.length].focus();
        } else if (event.key === 'Home') {
          event.preventDefault();
          triggers[0].focus();
        } else if (event.key === 'End') {
          event.preventDefault();
          triggers[triggers.length - 1].focus();
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     10. Footer Copy Email Utility
     ------------------------------------------------------------------------ */
  function initCopyEmail() {
    const copyBtn = document.querySelector('[data-copy-email]');
    if (!copyBtn) return;

    const email = copyBtn.getAttribute('data-copy-email');
    let resetTimer = null;

    copyBtn.addEventListener('click', async () => {
      if (!email) return;

      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(email);
        } else {
          const temp = document.createElement('textarea');
          temp.value = email;
          temp.setAttribute('readonly', '');
          temp.style.position = 'absolute';
          temp.style.left = '-9999px';
          document.body.appendChild(temp);
          temp.select();
          document.execCommand('copy');
          document.body.removeChild(temp);
        }

        copyBtn.textContent = 'Copied!';
        window.clearTimeout(resetTimer);
        resetTimer = window.setTimeout(() => {
          copyBtn.textContent = 'Copy';
        }, 1800);
      } catch {
        copyBtn.textContent = 'Select above';
      }
    });
  }

  /* ------------------------------------------------------------------------
     11. Conditional "Where to get it" Section
     ------------------------------------------------------------------------ */
  function initWhereToGetIt() {
    if (!SHOW_WHERE_TO_GET || !AMAZON_URL) return;

    const faqSection = document.getElementById('faq');
    const main = document.getElementById('main');
    if (!main) return;

    const section = document.createElement('section');
    section.id = 'where-to-get-it';
    section.className = 'section section-where';

    const container = document.createElement('div');
    container.className = 'container container--narrow';

    const card = document.createElement('div');
    card.className = 'where-card';

    const heading = document.createElement('h2');
    heading.className = 'section-title';
    heading.textContent = 'Where to get it';

    const link = document.createElement('a');
    link.href = AMAZON_URL;
    link.target = '_blank';
    link.rel = 'noopener';
    link.className = 'cta-btn cta-btn--large magnetic-btn';

    const copyWrap = document.createElement('span');
    copyWrap.className = 'cta-copy';

    const label = document.createElement('span');
    label.className = 'cta-label';
    label.textContent = 'Get it on Amazon';

    copyWrap.appendChild(label);
    link.appendChild(copyWrap);
    card.appendChild(heading);
    card.appendChild(link);
    container.appendChild(card);
    section.appendChild(container);

    if (faqSection) {
      main.insertBefore(section, faqSection);
    } else {
      main.appendChild(section);
    }
  }

  /* ------------------------------------------------------------------------
     12. Beta Cover Image Fallback
     ------------------------------------------------------------------------ */
  function initBetaCoverFallback() {
    const betaImg = document.querySelector('.beta-cover-img');
    if (!betaImg) return;

    const hideBroken = () => betaImg.classList.add('is-missing');
    if (betaImg.complete && betaImg.naturalWidth === 0) {
      hideBroken();
      return;
    }
    betaImg.addEventListener('error', hideBroken, { once: true });
  }

  /* Initialize */
  initWhereToGetIt();
  initBetaCoverFallback();
  initHeroHeadline();
  initStickerParallax();
  initHeroCanvas();
  initTypingPrompts();
  initScrollReveal();
  initMagneticButtons();
  initVideos();
  initCoverSlot();
  initScrollProgress();
  initFaqAccordion();
  initCopyEmail();
})();
