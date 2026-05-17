// ============================================================
// APEXCODE — PROFESSIONAL ANIMATION ENGINE
// ============================================================

gsap.registerPlugin(ScrollTrigger);
let scroller;

// ── PAGE LOADER ─────────────────────────────────────────────
function initLoader() {
    const loader    = document.getElementById('page-loader');
    const bar       = document.querySelector('.loader-bar');
    const label     = document.querySelector('.loader-label');
    const messages  = ['Initializing Systems...', 'Loading Assets...', 'Launching Interface...'];
    let msgIdx = 0;

    const ticker = setInterval(() => {
        msgIdx++;
        if (msgIdx < messages.length && label) label.textContent = messages[msgIdx];
    }, 600);

    gsap.to(bar, {
        width: '100%', duration: 1.8, ease: 'power2.inOut',
        onComplete: () => {
            clearInterval(ticker);
            gsap.to(loader, {
                opacity: 0, duration: 0.6, delay: 0.2,
                onComplete: () => { loader.style.display = 'none'; initAfterLoad(); }
            });
        }
    });
}

// Everything that runs AFTER the loader hides
function initAfterLoad() {
    initLocomotive();
    initThree();
    initKineticTitle();
    initStatsCounter();
    initMagneticButtons();
    initTextReveal();
    initStaggerCards();
    initScrollProgress();
    initNavbarEffect();
    initNavLinks();
    initHeroParallax();
    initHeroTechTags();
    initProjectConfirmation();
    initVideoSpeed();
}

function initVideoSpeed() {
    const video = document.getElementById('bg-video');
    if (video) video.playbackRate = 0.5;
}

// ── LOCOMOTIVE SCROLL ────────────────────────────────────────
function initLocomotive() {
    scroller = new LocomotiveScroll({
        el: document.querySelector('[data-scroll-container]'),
        smooth: true,
        multiplier: 1.0,
        lerp: 0.08,
        tablet: { smooth: true },
        smartphone: { smooth: true }
    });

    let scrollTimeout;
    scroller.on('scroll', (args) => {
        ScrollTrigger.update();
        
        // Play video on scroll
        const video = document.getElementById('bg-video');
        if (video) {
            clearTimeout(scrollTimeout);
            
            // Only call play if it's currently paused
            if (video.paused) {
                const playPromise = video.play();
                if (playPromise !== undefined) {
                    playPromise.catch(() => { /* Handle interruption gracefully */ });
                }
            }
            
            scrollTimeout = setTimeout(() => {
                // Only pause if the video is actually playing to avoid interrupting a starting promise
                if (!video.paused) {
                    video.pause();
                }
            }, 100); // Increased slightly for stability
        }
    });

    ScrollTrigger.scrollerProxy('[data-scroll-container]', {
        scrollTop(value) {
            return arguments.length
                ? scroller.scrollTo(value, 0, 0)
                : scroller.scroll.instance.scroll.y;
        },
        getBoundingClientRect() {
            return { top: 0, left: 0, width: window.innerWidth, height: window.innerHeight };
        },
        pinType: document.querySelector('[data-scroll-container]').style.transform ? 'transform' : 'fixed'
    });

    ScrollTrigger.addEventListener('refresh', () => scroller.update());
    ScrollTrigger.refresh();
}

// ── SCROLL PROGRESS BAR ──────────────────────────────────────
function initScrollProgress() {
    const bar = document.getElementById('scroll-progress');
    if (!bar || !scroller) return;
    scroller.on('scroll', ({ scroll, limit }) => {
        const pct = (scroll.y / limit.y) * 100;
        gsap.to(bar, { width: pct + '%', duration: 0.1, ease: 'none' });
    });
}

// ── NAVBAR SCROLL EFFECT ─────────────────────────────────────
function initNavbarEffect() {
    const nav = document.getElementById('navbar');
    if (!nav || !scroller) return;
    scroller.on('scroll', ({ scroll }) => {
        if (scroll.y > 80) {
            nav.classList.add('scrolled');
        } else {
            nav.classList.remove('scrolled');
        }
    });
}

function initNavLinks() {
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const target = link.getAttribute('href');
            if (scroller) {
                scroller.scrollTo(target, {
                    offset: -50,
                    duration: 1500,
                    easing: [0.25, 0.00, 0.35, 1.00]
                });
            }
        });
    });
}

// ── HERO MOUSE PARALLAX ───────────────────────────────────────
function initHeroParallax() {
    const hero = document.getElementById('hero');
    if (!hero) return;
    window.addEventListener('mousemove', (e) => {
        const dx = (e.clientX / window.innerWidth  - 0.5) * 30;
        const dy = (e.clientY / window.innerHeight - 0.5) * 20;
        gsap.to('.hero-content', { x: dx, y: dy, duration: 1.5, ease: 'power2.out' });
        // Parallax the 3D torus
        if (acGroup) {
            gsap.to(acGroup.rotation, { y: dx * 0.02, x: dy * 0.02, duration: 2, ease: 'power2.out' });
        }
    });
}

// ── HERO TECH TAGS STAGGER ────────────────────────────────────
function initHeroTechTags() {
    gsap.from('.tech-tag', {
        opacity: 0, y: 20, scale: 0.8,
        duration: 0.6, stagger: 0.1, delay: 2.2, ease: 'back.out(2)'
    });
}

// ── MAGNETIC BUTTONS ──────────────────────────────────────────
function initMagneticButtons() {
    document.querySelectorAll('.mag-btn').forEach(btn => {
        btn.addEventListener('mousemove', (e) => {
            const r = btn.getBoundingClientRect();
            const x = (e.clientX - r.left - r.width  / 2) * 0.35;
            const y = (e.clientY - r.top  - r.height / 2) * 0.35;
            gsap.to(btn, { x, y, duration: 0.5, ease: 'power3.out' });
        });
        btn.addEventListener('mouseleave', () => {
            gsap.to(btn, { x: 0, y: 0, duration: 1.2, ease: 'elastic.out(1, 0.4)' });
        });
    });
}

// ── TEXT REVEAL ───────────────────────────────────────────────
function initTextReveal() {
    gsap.utils.toArray('.reveal-text').forEach(el => {
        gsap.from(el, {
            y: 80, opacity: 0, duration: 1.4, ease: 'power4.out',
            scrollTrigger: {
                trigger: el, scroller: '[data-scroll-container]',
                start: 'top 92%', toggleActions: 'play none none none'
            }
        });
    });

    // Section overlines
    gsap.utils.toArray('.section-overline').forEach(el => {
        gsap.from(el, {
            x: -30, opacity: 0, duration: 1, ease: 'power3.out',
            scrollTrigger: {
                trigger: el, scroller: '[data-scroll-container]',
                start: 'top 95%', toggleActions: 'play none none none'
            }
        });
    });
}

// ── STAGGERED CARD ENTRANCE ───────────────────────────────────
function initStaggerCards() {
    gsap.utils.toArray('.stagger-card').forEach((card, i) => {
        gsap.from(card, {
            y: 80, opacity: 0, scale: 0.95,
            duration: 1, delay: i * 0.12, ease: 'power4.out',
            scrollTrigger: {
                trigger: card, scroller: '[data-scroll-container]',
                start: 'top 92%', toggleActions: 'play none none none'
            }
        });
    });
}

// ── KINETIC HERO TITLE ────────────────────────────────────────
function initKineticTitle() {
    const title = document.getElementById('hero-main-title');
    if (!title) return;

    // Save gradient span before splitting
    const gradSpan = title.querySelector('.gradient-text');
    const gradText = gradSpan ? gradSpan.textContent : '';

    const rawText = title.textContent;
    title.innerHTML = '';

    let charIdx = 0;
    rawText.split('').forEach((char) => {
        const span = document.createElement('span');
        span.textContent = char === ' ' ? '\u00A0' : char;
        span.style.display = 'inline-block';

        // Re-apply gradient class to last word
        if (gradText && rawText.indexOf(gradText) !== -1) {
            const gradStart = rawText.indexOf(gradText);
            if (charIdx >= gradStart && charIdx < gradStart + gradText.length) {
                span.classList.add('gradient-text');
            }
        }

        title.appendChild(span);
        gsap.from(span, {
            opacity: 0, y: 60, rotateX: -90,
            duration: 1.4, delay: 0.8 + charIdx * 0.04,
            ease: 'power4.out'
        });
        charIdx++;
    });

    // Hero badge
    gsap.from('.badge', { opacity: 0, y: -20, duration: 1, delay: 0.3, ease: 'power3.out' });
    // Hero subtext
    gsap.from('.hero-subtext', { opacity: 0, y: 30, duration: 1, delay: 1.8, ease: 'power3.out' });
    // Hero buttons
    gsap.from('.hero-btns a', {
        opacity: 0, y: 20, scale: 0.9, duration: 0.8, stagger: 0.15, delay: 2, ease: 'back.out(2)'
    });
}

// ── STATS COUNTER ─────────────────────────────────────────────
function initStatsCounter() {
    document.querySelectorAll('.counter').forEach(counter => {
        const target = +counter.getAttribute('data-target');
        gsap.to(counter, {
            innerText: target, duration: 2.5, snap: { innerText: 1 },
            ease: 'power2.out',
            scrollTrigger: {
                trigger: counter, scroller: '[data-scroll-container]', start: 'top 88%'
            }
        });
    });
}

// ── THREE.JS SCENE ────────────────────────────────────────────
let scene, camera, renderer, acGroup, codingCharsGroup;
let mouse = { x: 0, y: 0 };

function initThree() {
    const container = document.getElementById('canvas-container');
    if (!container) return;

    scene    = new THREE.Scene();
    camera   = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 1000);
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // Lighting
    scene.add(new THREE.AmbientLight(0xffffff, 0.8));
    const p1 = new THREE.PointLight(0x3b82f6, 15, 80);
    p1.position.set(8, 8, 8); scene.add(p1);
    const p2 = new THREE.PointLight(0x60a5fa, 8, 60);
    p2.position.set(-8, -4, 4); scene.add(p2);

    // Central torus logo
    acGroup = new THREE.Group();
    scene.add(acGroup);
    acGroup.position.set(window.innerWidth > 768 ? 5 : 0, 0, -6);

    const torusMat = new THREE.MeshStandardMaterial({
        color: 0x3b82f6, metalness: 0.9, roughness: 0.05,
        emissive: 0x1d4ed8, emissiveIntensity: 0.4
    });

    // Outer ring
    acGroup.add(new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.04, 16, 100), torusMat));
    // Inner ring tilted
    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.03, 16, 100), torusMat);
    innerRing.rotation.x = Math.PI / 2;
    acGroup.add(innerRing);
    // Diagonal ring
    const diagRing = new THREE.Mesh(new THREE.TorusGeometry(1.8, 0.025, 16, 100), torusMat);
    diagRing.rotation.z = Math.PI / 4;
    acGroup.add(diagRing);

    // Icosahedron fragments
    const fragMat = new THREE.MeshStandardMaterial({
        color: 0x60a5fa, metalness: 1, roughness: 0.1, emissive: 0x3b82f6, emissiveIntensity: 0.3
    });
    for (let i = 0; i < 30; i++) {
        const frag = new THREE.Mesh(new THREE.IcosahedronGeometry(0.08 + Math.random() * 0.06, 0), fragMat);
        frag.position.set(
            (Math.random() - 0.5) * 7,
            (Math.random() - 0.5) * 7,
            (Math.random() - 0.5) * 4
        );
        frag.userData.speed = 0.005 + Math.random() * 0.01;
        acGroup.add(frag);
    }

    // Coding background characters
    initCodingBackground();

    camera.position.z = 10;
    animate();
}

function initCodingBackground() {
    codingCharsGroup = new THREE.Group();
    scene.add(codingCharsGroup);

    const chars = ['{', '}', '=>', 'const', 'fn()', ';', '[]', '//', '&&', '++', 'return', 'async', 'await', 'import', 'export', 'class', 'interface', 'type', 'enum', 'main()', 'printf', 'System.out', 'cout', 'include'];

    for (let i = 0; i < 180; i++) {
        const char    = chars[Math.floor(Math.random() * chars.length)];
        const texture = makeCharTexture(char);
        const mat     = new THREE.SpriteMaterial({
            map: texture, transparent: true,
            opacity: 0.12 + Math.random() * 0.22
        });
        const sprite  = new THREE.Sprite(mat);
        sprite.position.set(
            (Math.random() - 0.5) * 80,
            (Math.random() - 0.5) * 80,
            (Math.random() - 0.5) * 40
        );
        const s = 0.5 + Math.random() * 0.9;
        sprite.scale.set(s, s, 1);
        sprite.userData.vel = {
            x: (Math.random() - 0.5) * 0.018,
            y: (Math.random() - 0.5) * 0.018,
            z: (Math.random() - 0.5) * 0.012
        };
        codingCharsGroup.add(sprite);
    }
}

function makeCharTexture(char) {
    const c   = document.createElement('canvas');
    c.width   = 128; c.height = 80;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#3b82f6';
    ctx.font = 'bold 42px "JetBrains Mono", monospace';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(char, 64, 40);
    return new THREE.CanvasTexture(c);
}

function animate() {
    requestAnimationFrame(animate);

    const t = Date.now() * 0.001;

    if (acGroup) {
        acGroup.rotation.y += 0.003;
        acGroup.rotation.x  = Math.sin(t * 0.3) * 0.1;
        // Subtle float
        acGroup.position.y  = Math.sin(t * 0.5) * 0.3;

        // Animate fragments
        acGroup.children.forEach((child, idx) => {
            if (child.userData.speed) {
                child.rotation.x += child.userData.speed;
                child.rotation.y += child.userData.speed * 0.7;
            }
        });
    }

    if (codingCharsGroup) {
        codingCharsGroup.children.forEach(sprite => {
            sprite.position.x += sprite.userData.vel.x;
            sprite.position.y += sprite.userData.vel.y;
            sprite.position.z += sprite.userData.vel.z;
            if (Math.abs(sprite.position.x) > 28) sprite.userData.vel.x *= -1;
            if (Math.abs(sprite.position.y) > 28) sprite.userData.vel.y *= -1;
            if (Math.abs(sprite.position.z) > 14) sprite.userData.vel.z *= -1;
        });
    }

    renderer.render(scene, camera);
}

// ── PROJECT CONFIRMATION ──────────────────────────────────────
function initProjectConfirmation() {
    const confirmBtn = document.getElementById('send-btn');
    if (confirmBtn) {
        confirmBtn.addEventListener('click', () => {
            if (!document.getElementById('confirm-check').checked) {
                alert('Please confirm project seriousness.'); return;
            }
            const n = document.getElementById('user-name').value;
            const r = document.getElementById('user-req').value;
            if (!n || !r) { alert('Complete form data.'); return; }
            window.open(`https://wa.me/919490304884?text=CONFIRMED REQ:%0AName: ${n}%0AReqs: ${r}`, '_blank');
        });
    }

    const termsBtn   = document.getElementById('terms-open-btn');
    const termsModal = document.getElementById('terms-modal');
    const closeTerms = document.getElementById('close-modal');
    if (termsBtn)   termsBtn.addEventListener('click',   () => termsModal.classList.remove('hidden'));
    if (closeTerms) closeTerms.addEventListener('click', () => termsModal.classList.add('hidden'));
}

// ── BOOT ──────────────────────────────────────────────────────
window.addEventListener('DOMContentLoaded', () => {
    initLoader();
});

window.addEventListener('resize', () => {
    if (camera && renderer) {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    }
    if (scroller) scroller.update();
});
