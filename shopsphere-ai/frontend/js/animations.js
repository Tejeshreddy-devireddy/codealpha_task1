/**
 * ============================================================
 *  ShopSphere AI — Premium Animation Engine
 *  World-class animations: Apple × Stripe × Linear × Vercel
 * ============================================================
 */

'use strict';

// ─── LENIS SMOOTH SCROLL ────────────────────────────────────
class Lenis {
  constructor({ duration = 1.2, easing, smooth = true } = {}) {
    this.duration = duration;
    this.easing = easing || ((t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)));
    this.smooth = smooth;
    this.currentY = window.scrollY;
    this.targetY = window.scrollY;
    this.velocity = 0;
    this.isScrolling = false;
    this.callbacks = [];
    this._bindEvents();
    this._raf();
  }
  _bindEvents() {
    window.addEventListener('wheel', (e) => {
      if (!this.smooth) return;
      e.preventDefault();
      this.targetY = Math.max(0, Math.min(
        document.documentElement.scrollHeight - window.innerHeight,
        this.targetY + e.deltaY
      ));
    }, { passive: false });
  }
  _raf() {
    const animate = () => {
      const diff = this.targetY - this.currentY;
      this.velocity = diff * (1 / (this.duration * 60));
      if (Math.abs(diff) < 0.5) {
        this.currentY = this.targetY;
        this.isScrolling = false;
      } else {
        this.currentY += diff * 0.085;
        this.isScrolling = true;
      }
      window.scrollTo(0, this.currentY);
      this.callbacks.forEach(cb => cb({ scroll: this.currentY, velocity: this.velocity }));
      requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }
  on(event, cb) { if (event === 'scroll') this.callbacks.push(cb); }
  scrollTo(target, { offset = 0, duration = 1.2 } = {}) {
    const el = typeof target === 'string' ? document.querySelector(target) : target;
    if (el) this.targetY = el.getBoundingClientRect().top + window.scrollY + offset;
  }
}

// ─── GSAP LITE ───────────────────────────────────────────────
const gsap = {
  _tweens: [],
  _raf: null,
  _tick() {
    const now = performance.now();
    this._tweens = this._tweens.filter(t => {
      const elapsed = now - t.start;
      const progress = Math.min(elapsed / t.duration, 1);
      const eased = t.ease(progress);
      t.targets.forEach(el => {
        Object.entries(t.props).forEach(([key, { from, to }]) => {
          const val = from + (to - from) * eased;
          if (key === 'opacity') el.style.opacity = val;
          else if (key === 'y') el.style.transform = `translateY(${val}px) ${el._gsapExtra || ''}`;
          else if (key === 'x') el.style.transform = `translateX(${val}px) ${el._gsapExtra || ''}`;
          else if (key === 'scale') el.style.transform = `scale(${val}) ${el._gsapExtra || ''}`;
          else if (key === 'rotation') el.style.transform = `rotate(${val}deg)`;
          else el.style[key] = val + (t.units[key] || '');
        });
      });
      if (progress >= 1 && t.onComplete) t.onComplete();
      return progress < 1;
    });
    this._raf = requestAnimationFrame(() => this._tick());
  },
  _start() { if (!this._raf) this._tick(); },
  _easePower3Out: t => 1 - Math.pow(1 - t, 3),
  _easeElastic: t => {
    const c4 = (2 * Math.PI) / 3;
    return t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * c4) + 1;
  },
  _easeBack: t => {
    const c1 = 1.70158, c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  },
  to(targets, { duration = 0.6, ease = 'power3.out', delay = 0, onComplete, ...props }) {
    const els = typeof targets === 'string'
      ? [...document.querySelectorAll(targets)]
      : Array.isArray(targets) ? targets : [targets];
    const easeFn = ease === 'elastic.out' ? this._easeElastic
      : ease === 'back.out' ? this._easeBack
      : this._easePower3Out;
    const computed = {};
    const units = {};
    els.forEach(el => {
      const style = getComputedStyle(el);
      Object.entries(props).forEach(([k, v]) => {
        let from;
        if (k === 'opacity') from = parseFloat(style.opacity);
        else if (k === 'y') from = parseFloat(el.style.transform?.match(/translateY\((.+?)px\)/)?.[1] || 0);
        else if (k === 'x') from = parseFloat(el.style.transform?.match(/translateX\((.+?)px\)/)?.[1] || 0);
        else if (k === 'scale') from = parseFloat(el.style.transform?.match(/scale\((.+?)\)/)?.[1] || 1);
        else from = parseFloat(style[k]) || 0;
        computed[k] = { from, to: parseFloat(v) };
      });
    });
    setTimeout(() => {
      this._tweens.push({
        targets: els, props: computed, units,
        duration: duration * 1000, start: performance.now(),
        ease: easeFn, onComplete
      });
      this._start();
    }, delay * 1000);
    return this;
  },
  from(targets, { duration = 0.6, ease = 'power3.out', delay = 0, onComplete, ...props }) {
    const els = typeof targets === 'string'
      ? [...document.querySelectorAll(targets)]
      : Array.isArray(targets) ? targets : [targets];
    const easeFn = ease === 'elastic.out' ? this._easeElastic
      : ease === 'back.out' ? this._easeBack
      : this._easePower3Out;
    els.forEach(el => {
      Object.entries(props).forEach(([k, v]) => {
        if (k === 'opacity') el.style.opacity = v;
        else if (k === 'y') el.style.transform = `translateY(${v}px)`;
        else if (k === 'x') el.style.transform = `translateX(${v}px)`;
        else if (k === 'scale') el.style.transform = `scale(${v})`;
      });
    });
    setTimeout(() => this.to(targets, { duration, ease, delay: 0, onComplete, ...Object.fromEntries(Object.entries(props).map(([k]) => [k, k === 'scale' ? 1 : k === 'opacity' ? 1 : 0])) }), delay * 1000);
    return this;
  },
  set(targets, props) {
    const els = typeof targets === 'string' ? [...document.querySelectorAll(targets)] : Array.isArray(targets) ? targets : [targets];
    els.forEach(el => {
      Object.entries(props).forEach(([k, v]) => {
        if (k === 'opacity') el.style.opacity = v;
        else if (k === 'y') el.style.transform = `translateY(${v}px)`;
        else if (k === 'scale') el.style.transform = `scale(${v})`;
        else if (k === 'visibility') el.style.visibility = v;
      });
    });
    return this;
  }
};

// ─── SPLIT TEXT ───────────────────────────────────────────────
function splitTextIntoWords(el) {
  const text = el.textContent.trim();
  const words = text.split(' ');
  el.innerHTML = words.map(w => `<span class="split-word" style="display:inline-block;overflow:hidden;vertical-align:bottom;"><span class="split-inner" style="display:inline-block;transform:translateY(110%);opacity:0;">${w}</span></span>`).join(' ');
  return el.querySelectorAll('.split-inner');
}

// ─── MAGNETIC ELEMENT ────────────────────────────────────────
function initMagnetic(el, strength = 0.35) {
  el.addEventListener('mousemove', e => {
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = (e.clientX - cx) * strength;
    const dy = (e.clientY - cy) * strength;
    el.style.transform = `translate(${dx}px, ${dy}px)`;
    el.style.transition = 'transform 0.15s cubic-bezier(0.23, 1, 0.32, 1)';
  });
  el.addEventListener('mouseleave', () => {
    el.style.transform = 'translate(0,0)';
    el.style.transition = 'transform 0.5s cubic-bezier(0.23, 1, 0.32, 1)';
  });
}

// ─── 3D TILT ────────────────────────────────────────────────
function initTilt(el, strength = 8) {
  el.style.transformStyle = 'preserve-3d';
  el.style.transition = 'transform 0.05s linear';
  el.addEventListener('mousemove', e => {
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.transform = `perspective(800px) rotateX(${-y * strength}deg) rotateY(${x * strength}deg) scale3d(1.02,1.02,1.02)`;
    el.style.transition = 'transform 0.05s linear';
  });
  el.addEventListener('mouseleave', () => {
    el.style.transform = 'perspective(800px) rotateX(0) rotateY(0) scale3d(1,1,1)';
    el.style.transition = 'transform 0.6s cubic-bezier(0.23,1,0.32,1)';
  });
}

// ─── CURSOR SPOTLIGHT ────────────────────────────────────────
function initCursorSpotlight() {
  const cursor = document.createElement('div');
  cursor.id = 'cursor-spotlight';
  cursor.style.cssText = `
    position: fixed; pointer-events: none; z-index: 9999; mix-blend-mode: normal;
    width: 400px; height: 400px; border-radius: 50%;
    background: radial-gradient(circle, rgba(99,102,241,0.08) 0%, transparent 70%);
    transform: translate(-50%, -50%); transition: opacity 0.3s ease;
    will-change: transform; top: 0; left: 0;
  `;
  document.body.appendChild(cursor);

  const cursorDot = document.createElement('div');
  cursorDot.id = 'cursor-dot';
  cursorDot.style.cssText = `
    position: fixed; pointer-events: none; z-index: 10000;
    width: 8px; height: 8px; border-radius: 50%;
    background: rgba(99,102,241,0.8);
    transform: translate(-50%, -50%); top: 0; left: 0;
    transition: transform 0.1s ease, width 0.2s ease, height 0.2s ease, opacity 0.2s ease;
    will-change: transform;
  `;
  document.body.appendChild(cursorDot);

  const cursorRing = document.createElement('div');
  cursorRing.id = 'cursor-ring';
  cursorRing.style.cssText = `
    position: fixed; pointer-events: none; z-index: 9998;
    width: 32px; height: 32px; border-radius: 50%;
    border: 1.5px solid rgba(99,102,241,0.4);
    transform: translate(-50%, -50%); top: 0; left: 0;
    transition: transform 0.35s cubic-bezier(0.23,1,0.32,1), width 0.3s, height 0.3s, opacity 0.3s;
    will-change: transform;
  `;
  document.body.appendChild(cursorRing);

  let mx = 0, my = 0, rx = 0, ry = 0;

  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    cursor.style.left = mx + 'px';
    cursor.style.top = my + 'px';
    cursorDot.style.left = mx + 'px';
    cursorDot.style.top = my + 'px';
  });

  (function animateRing() {
    rx += (mx - rx) * 0.12;
    ry += (my - ry) * 0.12;
    cursorRing.style.left = rx + 'px';
    cursorRing.style.top = ry + 'px';
    requestAnimationFrame(animateRing);
  })();

  // Hover states
  document.querySelectorAll('a, button, .btn, .category-card, .product-card, .feature-card, .testimonial-card').forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursorRing.style.width = '52px';
      cursorRing.style.height = '52px';
      cursorRing.style.borderColor = 'rgba(99,102,241,0.7)';
      cursorDot.style.opacity = '0';
      cursor.style.background = 'radial-gradient(circle, rgba(99,102,241,0.12) 0%, transparent 70%)';
    });
    el.addEventListener('mouseleave', () => {
      cursorRing.style.width = '32px';
      cursorRing.style.height = '32px';
      cursorRing.style.borderColor = 'rgba(99,102,241,0.4)';
      cursorDot.style.opacity = '1';
      cursor.style.background = 'radial-gradient(circle, rgba(99,102,241,0.08) 0%, transparent 70%)';
    });
  });
}

// ─── AI PARTICLE FIELD ───────────────────────────────────────
function initParticleField() {
  const canvas = document.createElement('canvas');
  canvas.id = 'particle-canvas';
  canvas.style.cssText = `
    position: fixed; top: 0; left: 0; width: 100%; height: 100%;
    pointer-events: none; z-index: 0; opacity: 0.6;
  `;
  document.body.insertBefore(canvas, document.body.firstChild);

  const ctx = canvas.getContext('2d');
  let W, H, particles = [], mouse = { x: -999, y: -999 };

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  document.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });

  const COUNT = window.innerWidth < 768 ? 40 : 80;

  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x = Math.random() * W;
      this.y = Math.random() * H;
      this.size = Math.random() * 1.5 + 0.3;
      this.speedX = (Math.random() - 0.5) * 0.3;
      this.speedY = (Math.random() - 0.5) * 0.3;
      this.opacity = Math.random() * 0.5 + 0.1;
      this.pulse = Math.random() * Math.PI * 2;
      this.color = Math.random() > 0.5 ? '99,102,241' : '139,92,246';
    }
    update() {
      this.x += this.speedX;
      this.y += this.speedY;
      this.pulse += 0.02;
      // Mouse repulsion
      const dx = this.x - mouse.x;
      const dy = this.y - mouse.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 100) {
        this.x += (dx / dist) * 0.8;
        this.y += (dy / dist) * 0.8;
      }
      if (this.x < 0 || this.x > W || this.y < 0 || this.y > H) this.reset();
    }
    draw() {
      const pulseOpacity = this.opacity * (0.7 + 0.3 * Math.sin(this.pulse));
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${this.color},${pulseOpacity})`;
      ctx.fill();
    }
  }

  for (let i = 0; i < COUNT; i++) particles.push(new Particle());

  // Neural network connections
  function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(99,102,241,${0.12 * (1 - dist / 120)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
  }

  function animate() {
    ctx.clearRect(0, 0, W, H);
    drawConnections();
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(animate);
  }
  animate();
}

// ─── AURORA BACKGROUND ───────────────────────────────────────
function initAurora() {
  const aurora = document.createElement('div');
  aurora.id = 'aurora-bg';
  aurora.style.cssText = `
    position: fixed; top: 0; left: 0; width: 100%; height: 100%;
    pointer-events: none; z-index: 0; overflow: hidden;
  `;
  aurora.innerHTML = `
    <div class="aurora-blob aurora-blob-1"></div>
    <div class="aurora-blob aurora-blob-2"></div>
    <div class="aurora-blob aurora-blob-3"></div>
    <div class="aurora-blob aurora-blob-4"></div>
  `;
  document.body.insertBefore(aurora, document.body.firstChild);

  const style = document.createElement('style');
  style.textContent = `
    #aurora-bg { pointer-events: none; }
    .aurora-blob {
      position: absolute; border-radius: 50%;
      filter: blur(80px); opacity: 0.12;
      will-change: transform;
      animation: aurora-float linear infinite;
    }
    .aurora-blob-1 {
      width: 600px; height: 600px;
      background: radial-gradient(circle, #6366f1 0%, transparent 70%);
      top: -200px; left: -100px;
      animation-duration: 20s; animation-delay: 0s;
    }
    .aurora-blob-2 {
      width: 500px; height: 500px;
      background: radial-gradient(circle, #8b5cf6 0%, transparent 70%);
      top: 20%; right: -150px;
      animation-duration: 25s; animation-delay: -8s;
    }
    .aurora-blob-3 {
      width: 400px; height: 400px;
      background: radial-gradient(circle, #06b6d4 0%, transparent 70%);
      bottom: 30%; left: 30%;
      animation-duration: 18s; animation-delay: -4s;
    }
    .aurora-blob-4 {
      width: 350px; height: 350px;
      background: radial-gradient(circle, #ec4899 0%, transparent 70%);
      bottom: -100px; right: 20%;
      animation-duration: 22s; animation-delay: -12s;
    }
    @keyframes aurora-float {
      0%   { transform: translate(0, 0) scale(1); }
      25%  { transform: translate(30px, -40px) scale(1.05); }
      50%  { transform: translate(-20px, 30px) scale(0.95); }
      75%  { transform: translate(40px, 20px) scale(1.02); }
      100% { transform: translate(0, 0) scale(1); }
    }
  `;
  document.head.appendChild(style);
}

// ─── ANIMATED GRID BACKGROUND ────────────────────────────────
function initGridBackground() {
  const style = document.createElement('style');
  style.textContent = `
    body::before {
      content: '';
      position: fixed; top: 0; left: 0; width: 100%; height: 100%;
      pointer-events: none; z-index: 0;
      background-image:
        linear-gradient(rgba(99,102,241,0.04) 1px, transparent 1px),
        linear-gradient(90deg, rgba(99,102,241,0.04) 1px, transparent 1px);
      background-size: 60px 60px;
      mask-image: radial-gradient(ellipse 80% 60% at 50% 50%, black 40%, transparent 100%);
      animation: grid-breathe 8s ease-in-out infinite;
    }
    @keyframes grid-breathe {
      0%, 100% { opacity: 0.6; }
      50%       { opacity: 1; }
    }
  `;
  document.head.appendChild(style);
}

// ─── CLICK RIPPLE ────────────────────────────────────────────
function initRipple() {
  document.addEventListener('click', e => {
    const btn = e.target.closest('.btn, button');
    if (!btn) return;
    const ripple = document.createElement('span');
    const rect = btn.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 2;
    ripple.style.cssText = `
      position: absolute; border-radius: 50%; pointer-events: none;
      width: ${size}px; height: ${size}px;
      left: ${e.clientX - rect.left - size / 2}px;
      top: ${e.clientY - rect.top - size / 2}px;
      background: rgba(255,255,255,0.2);
      animation: ripple-expand 0.6s ease-out forwards;
    `;
    if (getComputedStyle(btn).position === 'static') btn.style.position = 'relative';
    btn.style.overflow = 'hidden';
    btn.appendChild(ripple);
    ripple.addEventListener('animationend', () => ripple.remove());
  });
  const style = document.createElement('style');
  style.textContent = `
    @keyframes ripple-expand {
      from { transform: scale(0); opacity: 1; }
      to   { transform: scale(1); opacity: 0; }
    }
  `;
  document.head.appendChild(style);
}

// ─── NAVBAR ANIMATIONS ───────────────────────────────────────
function animateNavbar() {
  const navbar = document.querySelector('.navbar');
  const brand = document.querySelector('.nav-brand');
  const links = document.querySelectorAll('.nav-link');
  const actions = document.querySelectorAll('.nav-actions > *');

  if (!navbar) return;

  // Initial state
  navbar.style.transform = 'translateY(-100%)';
  navbar.style.opacity = '0';

  setTimeout(() => {
    navbar.style.transition = 'transform 0.8s cubic-bezier(0.16,1,0.3,1), opacity 0.6s ease';
    navbar.style.transform = 'translateY(0)';
    navbar.style.opacity = '1';
  }, 1600);

  // Stagger nav links
  links.forEach((link, i) => {
    link.style.opacity = '0';
    link.style.transform = 'translateY(-10px)';
    setTimeout(() => {
      link.style.transition = 'opacity 0.5s ease, transform 0.5s cubic-bezier(0.16,1,0.3,1), color 0.3s, text-shadow 0.3s';
      link.style.opacity = '1';
      link.style.transform = 'translateY(0)';
    }, 1800 + i * 80);

    // Gradient underline hover
    if (!link.querySelector('.nav-underline')) {
      const underline = document.createElement('span');
      underline.className = 'nav-underline';
      underline.style.cssText = `
        position: absolute; bottom: -2px; left: 0; width: 0; height: 2px;
        background: linear-gradient(90deg, #6366f1, #8b5cf6, #06b6d4);
        border-radius: 2px; transition: width 0.3s cubic-bezier(0.16,1,0.3,1);
        box-shadow: 0 0 8px rgba(99,102,241,0.6);
      `;
      if (getComputedStyle(link).position === 'static') link.style.position = 'relative';
      link.appendChild(underline);
      link.addEventListener('mouseenter', () => {
        underline.style.width = '100%';
        link.style.textShadow = '0 0 20px rgba(99,102,241,0.6)';
        link.style.color = '#a5b4fc';
      });
      link.addEventListener('mouseleave', () => {
        underline.style.width = '0';
        link.style.textShadow = 'none';
        link.style.color = '';
      });
    }
  });

  // Stagger actions
  actions.forEach((el, i) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(-8px)';
    setTimeout(() => {
      el.style.transition = 'opacity 0.5s ease, transform 0.5s cubic-bezier(0.16,1,0.3,1)';
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';
    }, 2000 + i * 60);
  });

  // Icon hover effects
  document.querySelectorAll('.nav-icon-btn').forEach(icon => {
    icon.addEventListener('mouseenter', () => {
      icon.style.transform = 'scale(1.2) rotate(10deg)';
      icon.style.filter = 'drop-shadow(0 0 8px rgba(99,102,241,0.8))';
      icon.style.transition = 'transform 0.3s cubic-bezier(0.34,1.56,0.64,1), filter 0.3s ease';
    });
    icon.addEventListener('mouseleave', () => {
      icon.style.transform = 'scale(1) rotate(0deg)';
      icon.style.filter = 'none';
    });
  });

  // Sign In button pulse + glow
  const signInBtn = document.querySelector('#nav-auth .btn');
  if (signInBtn) {
    signInBtn.style.animation = 'btn-pulse 3s ease-in-out infinite';
    signInBtn.style.boxShadow = '0 0 0 0 rgba(99,102,241,0.4)';
    const btnStyle = document.createElement('style');
    btnStyle.textContent = `
      @keyframes btn-pulse {
        0%, 100% { box-shadow: 0 0 0 0 rgba(99,102,241,0.3), 0 4px 24px rgba(99,102,241,0.2); }
        50%       { box-shadow: 0 0 0 8px rgba(99,102,241,0), 0 4px 32px rgba(99,102,241,0.4); }
      }
    `;
    document.head.appendChild(btnStyle);
    initMagnetic(signInBtn, 0.25);
  }
}

// ─── HERO SECTION ────────────────────────────────────────────
function animateHero() {
  const eyebrow = document.querySelector('.hero-eyebrow');
  const title = document.querySelector('.hero-title');
  const subtitle = document.querySelector('.hero-subtitle');
  const ctaBtns = document.querySelectorAll('.hero-cta .btn');
  const stats = document.querySelectorAll('.hero-stat');
  const showcase = document.querySelector('.hero-product-showcase');
  const floatCards = document.querySelectorAll('.floating-card');

  const BASE_DELAY = 1700;

  // Eyebrow badge
  if (eyebrow) {
    eyebrow.style.opacity = '0';
    eyebrow.style.transform = 'translateY(20px) scale(0.9)';
    eyebrow.style.animation = 'eyebrow-glow 3s ease-in-out 2.5s infinite';
    const eyebrowStyle = document.createElement('style');
    eyebrowStyle.textContent = `
      @keyframes eyebrow-glow {
        0%, 100% { box-shadow: 0 0 0 0 rgba(99,102,241,0.1); }
        50%       { box-shadow: 0 0 0 6px rgba(99,102,241,0.08), 0 0 20px rgba(99,102,241,0.15); }
      }
    `;
    document.head.appendChild(eyebrowStyle);
    setTimeout(() => {
      eyebrow.style.transition = 'opacity 0.6s ease, transform 0.8s cubic-bezier(0.16,1,0.3,1)';
      eyebrow.style.opacity = '1';
      eyebrow.style.transform = 'translateY(0) scale(1)';
    }, BASE_DELAY);
  }

  // Split text title
  if (title) {
    const lines = title.innerHTML.split('<br>');
    title.innerHTML = lines.map((line, i) => {
      const clean = line.replace(/<[^>]+>/g, '').trim();
      const hasGradient = line.includes('gradient-text');
      const words = clean.split(' ');
      return `<span class="title-line" style="display:block;overflow:hidden;">${
        words.map(w => `<span class="word-wrap" style="display:inline-block;overflow:hidden;vertical-align:bottom;"><span class="word-inner" style="display:inline-block;transform:translateY(110%);opacity:0;${hasGradient ? 'background:var(--gradient-primary);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;' : ''}">${w}</span></span>`).join(' ')
      }</span>`;
    }).join('');

    const words = title.querySelectorAll('.word-inner');
    words.forEach((word, i) => {
      setTimeout(() => {
        word.style.transition = `transform 0.7s cubic-bezier(0.16,1,0.3,1), opacity 0.5s ease`;
        word.style.transform = 'translateY(0)';
        word.style.opacity = '1';
      }, BASE_DELAY + 150 + i * 90);
    });

    // Shimmer on gradient text
    const gradText = title.querySelectorAll('.word-inner[style*="gradient"]');
    gradText.forEach(el => {
      el.style.backgroundSize = '200% auto';
      el.style.animation = 'shimmer-text 4s linear 3s infinite';
    });
    const shimmerStyle = document.createElement('style');
    shimmerStyle.textContent = `
      @keyframes shimmer-text {
        0%   { background-position: 0% center; }
        100% { background-position: 200% center; }
      }
    `;
    document.head.appendChild(shimmerStyle);
  }

  // Subtitle
  if (subtitle) {
    subtitle.style.opacity = '0';
    subtitle.style.transform = 'translateY(24px)';
    setTimeout(() => {
      subtitle.style.transition = 'opacity 0.8s ease, transform 0.8s cubic-bezier(0.16,1,0.3,1)';
      subtitle.style.opacity = '1';
      subtitle.style.transform = 'translateY(0)';
    }, BASE_DELAY + 600);
  }

  // CTA Buttons
  ctaBtns.forEach((btn, i) => {
    btn.style.opacity = '0';
    btn.style.transform = 'translateY(24px)';
    setTimeout(() => {
      btn.style.transition = 'opacity 0.6s ease, transform 0.7s cubic-bezier(0.16,1,0.3,1)';
      btn.style.opacity = '1';
      btn.style.transform = 'translateY(0)';
    }, BASE_DELAY + 800 + i * 120);
    initMagnetic(btn, 0.3);
  });

  // "Shop Now" shimmer
  const shopNowBtn = ctaBtns[0];
  if (shopNowBtn) {
    const shimmerEl = document.createElement('span');
    shimmerEl.style.cssText = `
      position: absolute; top: 0; left: -100%; width: 60%; height: 100%;
      background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
      animation: btn-shimmer 3s ease-in-out 2s infinite;
      pointer-events: none; border-radius: inherit;
    `;
    if (getComputedStyle(shopNowBtn).position === 'static') shopNowBtn.style.position = 'relative';
    shopNowBtn.style.overflow = 'hidden';
    shopNowBtn.appendChild(shimmerEl);
    const shStyle = document.createElement('style');
    shStyle.textContent = `@keyframes btn-shimmer { 0% { left: -100%; } 100% { left: 200%; } }`;
    document.head.appendChild(shStyle);
  }

  // "Explore Collection" border trace
  const exploreBtn = ctaBtns[1];
  if (exploreBtn) {
    exploreBtn.style.position = 'relative';
    exploreBtn.style.overflow = 'hidden';
    const arrow = exploreBtn.textContent.match(/→/);
    if (arrow) {
      exploreBtn.addEventListener('mouseenter', () => {
        exploreBtn.style.paddingRight = '2rem';
        exploreBtn.style.transition = 'padding 0.3s ease';
      });
      exploreBtn.addEventListener('mouseleave', () => {
        exploreBtn.style.paddingRight = '';
      });
    }
  }

  // Stats counter-up
  stats.forEach((stat, i) => {
    stat.style.opacity = '0';
    stat.style.transform = 'translateY(20px)';
    setTimeout(() => {
      stat.style.transition = 'opacity 0.6s ease, transform 0.7s cubic-bezier(0.16,1,0.3,1)';
      stat.style.opacity = '1';
      stat.style.transform = 'translateY(0)';
      animateCounter(stat.querySelector('[data-count]'));
    }, BASE_DELAY + 1100 + i * 100);
  });

  // Product showcase - 3D entrance
  if (showcase) {
    showcase.style.opacity = '0';
    showcase.style.transform = 'perspective(1000px) rotateY(20deg) rotateX(5deg) scale(0.85) translateX(60px)';
    setTimeout(() => {
      showcase.style.transition = 'opacity 1.2s ease, transform 1.4s cubic-bezier(0.16,1,0.3,1)';
      showcase.style.opacity = '1';
      showcase.style.transform = 'perspective(1000px) rotateY(0deg) rotateX(0deg) scale(1) translateX(0)';
    }, BASE_DELAY + 200);

    // Mouse parallax tracking
    const heroSection = document.querySelector('.hero');
    if (heroSection) {
      heroSection.addEventListener('mousemove', e => {
        const rect = heroSection.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        showcase.style.transform = `perspective(1000px) rotateY(${x * 8}deg) rotateX(${-y * 6}deg) scale(1.02)`;
        showcase.style.transition = 'transform 0.1s linear';
      });
      heroSection.addEventListener('mouseleave', () => {
        showcase.style.transform = 'perspective(1000px) rotateY(0) rotateX(0) scale(1)';
        showcase.style.transition = 'transform 0.8s cubic-bezier(0.23,1,0.32,1)';
      });
    }

    // Neon border glow on the main image
    const mainImg = showcase.querySelector('.hero-main-image');
    if (mainImg) {
      mainImg.style.animation = 'img-border-glow 4s ease-in-out infinite';
      const imgStyle = document.createElement('style');
      imgStyle.textContent = `
        @keyframes img-border-glow {
          0%, 100% { box-shadow: 0 0 30px rgba(99,102,241,0.2), 0 0 60px rgba(139,92,246,0.1); }
          50%       { box-shadow: 0 0 50px rgba(99,102,241,0.4), 0 0 100px rgba(139,92,246,0.2); }
        }
      `;
      document.head.appendChild(imgStyle);
    }
  }

  // Floating cards spring animation
  floatCards.forEach((card, i) => {
    card.style.opacity = '0';
    card.style.transform = i === 0
      ? 'translateX(-40px) scale(0.8)'
      : 'translateX(40px) scale(0.8)';
    setTimeout(() => {
      card.style.transition = 'opacity 0.7s ease, transform 0.9s cubic-bezier(0.34,1.56,0.64,1)';
      card.style.opacity = '1';
      card.style.transform = 'translateX(0) scale(1)';
    }, BASE_DELAY + 900 + i * 200);
  });
}

// ─── COUNTER ANIMATION ───────────────────────────────────────
function animateCounter(el) {
  if (!el || el._counted) return;
  el._counted = true;
  const target = parseInt(el.getAttribute('data-count') || '0');
  const duration = 2000;
  const start = performance.now();
  function easeOutExpo(t) { return t === 1 ? 1 : 1 - Math.pow(2, -10 * t); }
  function step(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = easeOutExpo(progress);
    const val = Math.floor(eased * target);
    el.textContent = target >= 1000 ? val.toLocaleString('en-IN') : val;
    if (progress < 1) requestAnimationFrame(step);
    else el.textContent = target >= 1000 ? target.toLocaleString('en-IN') : target;
  }
  requestAnimationFrame(step);
}

// ─── SCROLL REVEAL ────────────────────────────────────────────
function initScrollReveal() {
  const style = document.createElement('style');
  style.textContent = `
    .sr-hidden {
      opacity: 0 !important;
      transform: translateY(40px) !important;
      transition: opacity 0.7s ease, transform 0.9s cubic-bezier(0.16,1,0.3,1) !important;
    }
    .sr-visible {
      opacity: 1 !important;
      transform: translateY(0) !important;
    }
    .sr-scale-hidden {
      opacity: 0 !important;
      transform: scale(0.9) !important;
      transition: opacity 0.7s ease, transform 0.9s cubic-bezier(0.16,1,0.3,1) !important;
    }
    .sr-scale-visible {
      opacity: 1 !important;
      transform: scale(1) !important;
    }
  `;
  document.head.appendChild(style);

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const delay = parseInt(el.dataset.aosDelay || 0);
        setTimeout(() => {
          if (el.classList.contains('sr-scale-hidden')) {
            el.classList.remove('sr-scale-hidden');
            el.classList.add('sr-scale-visible');
          } else {
            el.classList.remove('sr-hidden');
            el.classList.add('sr-visible');
          }
          // Counters
          el.querySelectorAll('[data-count]').forEach(c => animateCounter(c));
        }, delay);
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  // Apply to all AOS elements
  document.querySelectorAll('[data-aos]').forEach(el => {
    if (el.getAttribute('data-aos') === 'zoom-in') {
      el.classList.add('sr-scale-hidden');
    } else {
      el.classList.add('sr-hidden');
    }
    observer.observe(el);
  });

  // Also observe section headers, cards etc.
  document.querySelectorAll('.section-header, .category-card, .feature-card, .testimonial-card, .product-card').forEach(el => {
    if (!el.hasAttribute('data-aos')) {
      el.classList.add('sr-hidden');
      observer.observe(el);
    }
  });
}

// ─── 3D CARD TILT ─────────────────────────────────────────────
function initCardTilts() {
  document.querySelectorAll('.category-card, .feature-card, .testimonial-card').forEach(card => {
    initTilt(card, 6);

    // Glow shadow on hover
    card.addEventListener('mouseenter', () => {
      card.style.boxShadow = '0 20px 60px rgba(99,102,241,0.2), 0 0 0 1px rgba(99,102,241,0.15), inset 0 1px 0 rgba(255,255,255,0.05)';
      card.style.zIndex = '10';
    });
    card.addEventListener('mouseleave', () => {
      card.style.boxShadow = '';
      card.style.zIndex = '';
    });
  });
}

// ─── PARALLAX ────────────────────────────────────────────────
function initParallax() {
  const orbs = document.querySelectorAll('.orb');
  const heroGrid = document.querySelector('.hero-grid');

  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    orbs.forEach((orb, i) => {
      const speed = 0.1 + i * 0.05;
      orb.style.transform = `translateY(${scrollY * speed}px)`;
    });
    if (heroGrid) {
      heroGrid.style.transform = `translateY(${scrollY * 0.03}px)`;
    }
  }, { passive: true });
}

// ─── PREMIUM PRELOADER ────────────────────────────────────────
function initPremiumPreloader() {
  const preloader = document.getElementById('preloader');
  if (!preloader) return;

  // Enhanced preloader HTML
  preloader.innerHTML = `
    <div class="preloader-content" style="text-align:center;display:flex;flex-direction:column;align-items:center;gap:1.5rem;">
      <div class="pl-logo" style="font-size:2rem;font-weight:900;background:linear-gradient(135deg,#6366f1,#8b5cf6,#06b6d4);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;letter-spacing:-1px;">
        ShopSphere AI
      </div>
      <div class="pl-bar-wrap" style="width:200px;height:2px;background:rgba(99,102,241,0.15);border-radius:999px;overflow:hidden;">
        <div class="pl-bar" style="height:100%;width:0%;background:linear-gradient(90deg,#6366f1,#8b5cf6,#06b6d4);border-radius:999px;transition:width 0.05s linear;box-shadow:0 0 12px rgba(99,102,241,0.6);"></div>
      </div>
      <div class="pl-text" style="font-size:0.75rem;color:rgba(255,255,255,0.4);letter-spacing:3px;text-transform:uppercase;">Initializing...</div>
    </div>
  `;

  preloader.style.cssText = `
    position: fixed; inset: 0; z-index: 100000;
    background: #030712;
    display: flex; align-items: center; justify-content: center;
    flex-direction: column;
  `;

  const bar = preloader.querySelector('.pl-bar');
  const text = preloader.querySelector('.pl-text');
  const messages = ['Initializing...', 'Loading Assets...', 'Preparing AI...', 'Almost There...'];

  let progress = 0;
  let msgIdx = 0;

  const interval = setInterval(() => {
    progress += Math.random() * 12 + 3;
    if (progress > 100) progress = 100;
    bar.style.width = progress + '%';

    const newIdx = Math.floor((progress / 100) * messages.length);
    if (newIdx !== msgIdx && newIdx < messages.length) {
      msgIdx = newIdx;
      text.style.opacity = '0';
      setTimeout(() => {
        text.textContent = messages[msgIdx];
        text.style.opacity = '1';
      }, 150);
      text.style.transition = 'opacity 0.2s ease';
    }

    if (progress >= 100) {
      clearInterval(interval);
      setTimeout(() => {
        preloader.style.transition = 'opacity 0.7s ease, transform 0.7s cubic-bezier(0.16,1,0.3,1)';
        preloader.style.opacity = '0';
        preloader.style.transform = 'scale(1.05)';
        setTimeout(() => {
          preloader.style.display = 'none';
          document.body.style.overflow = '';
          startPageAnimations();
        }, 700);
      }, 200);
    }
  }, 60);

  document.body.style.overflow = 'hidden';
}

// ─── SMOOTH SCROLL LINKS ─────────────────────────────────────
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // Scroll-based navbar
  const navbar = document.querySelector('.navbar');
  let lastScroll = 0;
  window.addEventListener('scroll', () => {
    const now = window.scrollY;
    if (navbar) {
      if (now > 80) {
        navbar.style.background = 'rgba(3,7,18,0.95)';
        navbar.style.backdropFilter = 'blur(20px)';
        navbar.style.boxShadow = '0 1px 0 rgba(99,102,241,0.15)';
        navbar.style.transition = 'all 0.3s ease';
      } else {
        navbar.style.background = '';
        navbar.style.boxShadow = '';
      }
      // Hide on scroll down, show on scroll up
      if (now > lastScroll + 5 && now > 200) {
        navbar.style.transform = 'translateY(-100%)';
      } else if (now < lastScroll - 5) {
        navbar.style.transform = 'translateY(0)';
        navbar.style.transition = 'transform 0.4s cubic-bezier(0.16,1,0.3,1), background 0.3s ease, box-shadow 0.3s ease';
      }
    }
    lastScroll = now;
  }, { passive: true });
}

// ─── FOOTER REVEAL ───────────────────────────────────────────
function initFooterAnims() {
  const footer = document.querySelector('.footer');
  if (!footer) return;

  const links = footer.querySelectorAll('.footer-link');
  links.forEach(link => {
    link.style.position = 'relative';
    const ul = document.createElement('span');
    ul.style.cssText = `
      position:absolute;bottom:-1px;left:0;width:0;height:1px;
      background:linear-gradient(90deg,#6366f1,#8b5cf6);
      transition:width 0.3s cubic-bezier(0.16,1,0.3,1);
    `;
    link.appendChild(ul);
    link.addEventListener('mouseenter', () => { ul.style.width = '100%'; });
    link.addEventListener('mouseleave', () => { ul.style.width = '0'; });
  });

  const social = footer.querySelectorAll('.social-link');
  social.forEach((s, i) => {
    s.addEventListener('mouseenter', () => {
      s.style.transform = 'translateY(-4px) scale(1.1)';
      s.style.filter = 'drop-shadow(0 0 8px rgba(99,102,241,0.8))';
      s.style.color = '#a5b4fc';
    });
    s.addEventListener('mouseleave', () => {
      s.style.transform = '';
      s.style.filter = '';
      s.style.color = '';
    });
    s.style.transition = 'transform 0.3s cubic-bezier(0.34,1.56,0.64,1), filter 0.3s ease, color 0.3s ease';
  });
}

// ─── PRODUCT CARD EFFECTS ─────────────────────────────────────
function initProductCardEffects() {
  const observer = new MutationObserver(() => {
    document.querySelectorAll('.product-card:not([data-fx])').forEach(card => {
      card.setAttribute('data-fx', '1');
      initTilt(card, 5);

      card.addEventListener('mouseenter', () => {
        card.style.boxShadow = '0 20px 60px rgba(99,102,241,0.18), 0 0 0 1px rgba(99,102,241,0.12)';
        const img = card.querySelector('img');
        if (img) { img.style.transform = 'scale(1.08)'; img.style.transition = 'transform 0.6s cubic-bezier(0.23,1,0.32,1)'; }
      });
      card.addEventListener('mouseleave', () => {
        card.style.boxShadow = '';
        const img = card.querySelector('img');
        if (img) { img.style.transform = 'scale(1)'; }
      });

      // Ripple on Add to Cart
      const addBtn = card.querySelector('.add-to-cart-btn, button');
      if (addBtn) initMagnetic(addBtn, 0.2);
    });
  });

  observer.observe(document.body, { childList: true, subtree: true });
}

// ─── NEWSLETTER ANIMATION ─────────────────────────────────────
function initNewsletterAnim() {
  const input = document.querySelector('.newsletter-input');
  if (!input) return;
  input.addEventListener('focus', () => {
    input.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.25), 0 0 30px rgba(99,102,241,0.1)';
    input.style.borderColor = 'rgba(99,102,241,0.6)';
    input.style.transition = 'box-shadow 0.3s ease, border-color 0.3s ease';
  });
  input.addEventListener('blur', () => {
    input.style.boxShadow = '';
    input.style.borderColor = '';
  });
}

// ─── PAGE TRANSITION ─────────────────────────────────────────
function initPageTransitions() {
  const overlay = document.createElement('div');
  overlay.id = 'page-transition';
  overlay.style.cssText = `
    position: fixed; inset: 0; background: #030712;
    z-index: 99999; pointer-events: none;
    transform: translateX(-100%);
    transition: transform 0.5s cubic-bezier(0.76,0,0.24,1);
  `;
  document.body.appendChild(overlay);

  document.querySelectorAll('a').forEach(link => {
    if (link.href && link.href.startsWith(window.location.origin)
      && !link.href.includes('#')
      && !link.target
      && link.href !== window.location.href) {
      link.addEventListener('click', e => {
        e.preventDefault();
        const href = link.href;
        overlay.style.transform = 'translateX(0)';
        setTimeout(() => { window.location.href = href; }, 500);
      });
    }
  });
}

// ─── BREATHING BACKGROUND ─────────────────────────────────────
function initBreathingBg() {
  const heroGrad = document.querySelector('.hero-gradient');
  if (heroGrad) {
    heroGrad.style.animation = 'hero-breathe 8s ease-in-out infinite';
    const bStyle = document.createElement('style');
    bStyle.textContent = `
      @keyframes hero-breathe {
        0%, 100% { opacity: 0.8; transform: scale(1); }
        50%       { opacity: 1; transform: scale(1.05); }
      }
    `;
    document.head.appendChild(bStyle);
  }
}

// ─── GLOBAL STYLES ────────────────────────────────────────────
function injectGlobalStyles() {
  const style = document.createElement('style');
  style.textContent = `
    html { scroll-behavior: smooth; }
    *, *::before, *::after { box-sizing: border-box; }

    /* Ensure elements on top of canvas */
    .navbar, .mobile-nav, .preloader, #preloader,
    section, footer, .hero { position: relative; z-index: 1; }

    /* Smooth transitions for all interactive elements */
    .btn, button, a, .category-card, .feature-card,
    .testimonial-card, .product-card {
      transition: box-shadow 0.3s ease, border-color 0.3s ease;
    }

    /* Category card hover glow */
    .category-card:hover {
      transform: translateY(-8px) scale(1.02) !important;
      box-shadow: 0 20px 60px rgba(99,102,241,0.25) !important;
    }

    /* Feature icon bounce */
    .feature-card:hover .feature-icon {
      animation: icon-bounce 0.5s cubic-bezier(0.34,1.56,0.64,1);
    }
    @keyframes icon-bounce {
      0%   { transform: scale(1); }
      40%  { transform: scale(1.3) rotate(-5deg); }
      60%  { transform: scale(0.9) rotate(3deg); }
      100% { transform: scale(1); }
    }

    /* Testimonial quote glow */
    .testimonial-quote {
      transition: text-shadow 0.3s ease, color 0.3s ease;
    }
    .testimonial-card:hover .testimonial-quote {
      text-shadow: 0 0 30px rgba(99,102,241,0.6);
      color: #6366f1;
    }

    /* Smooth image zoom */
    .hero-main-image {
      transition: transform 0.6s cubic-bezier(0.23,1,0.32,1);
      border-radius: 16px;
    }

    /* Floating card enhanced glow */
    .floating-card {
      backdrop-filter: blur(20px) saturate(180%);
      transition: transform 0.3s ease, box-shadow 0.3s ease !important;
    }
    .floating-card:hover {
      box-shadow: 0 20px 60px rgba(99,102,241,0.3) !important;
      transform: translateY(-4px) !important;
    }

    /* Section labels shimmer */
    .section-label {
      animation: label-glow 3s ease-in-out infinite;
    }
    @keyframes label-glow {
      0%, 100% { box-shadow: 0 0 0 0 rgba(99,102,241,0.1); }
      50%       { box-shadow: 0 0 20px rgba(99,102,241,0.15); }
    }

    /* Gradient text shimmer */
    .gradient-text {
      background-size: 200% auto !important;
      animation: gradient-shift 4s linear infinite !important;
    }
    @keyframes gradient-shift {
      0%   { background-position: 0% center; }
      100% { background-position: 200% center; }
    }

    /* Navbar brand animation */
    .nav-brand {
      background: linear-gradient(135deg, #6366f1, #8b5cf6, #06b6d4, #6366f1) !important;
      background-size: 200% auto !important;
      -webkit-background-clip: text !important;
      -webkit-text-fill-color: transparent !important;
      background-clip: text !important;
      animation: brand-shimmer 4s linear infinite;
    }
    @keyframes brand-shimmer {
      0%   { background-position: 0% center; }
      100% { background-position: 200% center; }
    }

    /* Cart badge pulse */
    .cart-badge {
      animation: badge-pulse 2s ease-in-out infinite;
    }
    @keyframes badge-pulse {
      0%, 100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(239,68,68,0.4); }
      50%       { transform: scale(1.1); box-shadow: 0 0 0 4px rgba(239,68,68,0); }
    }

    /* Footer brand glow */
    .footer-brand {
      animation: brand-shimmer 4s linear infinite;
      background: linear-gradient(135deg, #6366f1, #8b5cf6, #06b6d4, #6366f1) !important;
      background-size: 200% auto !important;
      -webkit-background-clip: text !important;
      -webkit-text-fill-color: transparent !important;
      background-clip: text !important;
    }

    /* Hero stat number glow */
    .hero-stat-number {
      text-shadow: 0 0 20px rgba(99,102,241,0.3);
    }

    /* Prevent layout shift from particle canvas */
    #particle-canvas { position: fixed !important; }
    #aurora-bg { position: fixed !important; }

    @media (max-width: 768px) {
      #cursor-spotlight, #cursor-dot, #cursor-ring { display: none !important; }
      #particle-canvas { opacity: 0.3 !important; }
      .aurora-blob { opacity: 0.07 !important; }
    }

    /* Testimonial avatar glow on hover */
    .testimonial-card:hover .testimonial-avatar {
      box-shadow: 0 0 0 3px rgba(99,102,241,0.4), 0 0 20px rgba(99,102,241,0.3);
      transition: box-shadow 0.3s ease;
    }
  `;
  document.head.appendChild(style);
}

// ─── MAIN BOOTSTRAP ───────────────────────────────────────────
function startPageAnimations() {
  animateNavbar();
  animateHero();
  initScrollReveal();
  initCardTilts();
  initParallax();
  initProductCardEffects();
  initNewsletterAnim();
  initFooterAnims();
  initSmoothScroll();
  initPageTransitions();
  initBreathingBg();
}

// ─── INIT ─────────────────────────────────────────────────────
(function init() {
  injectGlobalStyles();
  initGridBackground();
  initAurora();
  initParticleField();
  initRipple();

  // Cursor only on non-touch
  if (!('ontouchstart' in window)) {
    initCursorSpotlight();
    document.body.style.cursor = 'none';
  }

  // Wait for DOM
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPremiumPreloader);
  } else {
    initPremiumPreloader();
  }
})();
