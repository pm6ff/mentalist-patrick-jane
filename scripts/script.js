'use strict';

/* ===== ВСТУПИТЕЛЬНАЯ ЗАСТАВКА ===== */
const intro = document.getElementById('intro');
const introVideo = document.getElementById('introVideo');
const skipIntro = document.getElementById('skipIntro');
const introProgress = document.querySelector('.intro__progress span');

let introClosed = false;

function closeIntro() {
    if (introClosed || !intro) return;
    introClosed = true;
    intro.classList.add('closing');
    document.body.classList.add('loaded');
    setTimeout(() => {
        intro.classList.add('hidden');
        setTimeout(() => intro.remove(), 900);
    }, 450);
}

if (intro) {
    if (introVideo) {
        const playPromise = introVideo.play();
        if (playPromise && typeof playPromise.catch === 'function') {
            playPromise.catch(() => setTimeout(closeIntro, 2000));
        }
        introVideo.addEventListener('ended', closeIntro);
        introVideo.addEventListener('error', () => setTimeout(closeIntro, 600));
        introVideo.addEventListener('timeupdate', () => {
            if (introProgress && introVideo.duration) {
                introProgress.style.width =
                    `${(introVideo.currentTime / introVideo.duration) * 100}%`;
            }
        });
        setTimeout(() => {
            if (introVideo.readyState < 2) closeIntro();
        }, 3000);
    }
    setTimeout(closeIntro, 8000);
    if (skipIntro) skipIntro.addEventListener('click', closeIntro);
    document.addEventListener('keydown', (e) => {
        if (!introClosed && (e.key === 'Escape' || e.key === 'Enter')) closeIntro();
    });
} else {
    document.body.classList.add('loaded');
}

/* ===== ПАСХАЛКА «REDJOHN» ===== */
const rjEasteregg = document.getElementById('rjEasteregg');
let typedBuffer = '';
let rjTimeout = null;

function showRedJohnEasterEgg() {
    if (!rjEasteregg) return;
    rjEasteregg.classList.add('active');
    rjEasteregg.setAttribute('aria-hidden', 'false');
    clearTimeout(rjTimeout);
    rjTimeout = setTimeout(() => {
        rjEasteregg.classList.remove('active');
        rjEasteregg.setAttribute('aria-hidden', 'true');
    }, 2500);
}

document.addEventListener('keydown', (e) => {
    if (e.target.matches('input, textarea')) return;
    if (e.key.length === 1) {
        typedBuffer += e.key.toLowerCase();
        if (typedBuffer.length > 20) typedBuffer = typedBuffer.slice(-20);
        if (typedBuffer.includes('redjohn')) {
            typedBuffer = '';
            showRedJohnEasterEgg();
        }
    }
});

/* ===== ЗОЛОТОЕ СВЕЧЕНИЕ ЗА КУРСОРОМ ===== */
const glow = document.getElementById('cursorGlow');
if (glow && window.matchMedia('(pointer: fine)').matches) {
    let tx = window.innerWidth / 2;
    let ty = window.innerHeight / 2;
    let cx = tx, cy = ty;

    window.addEventListener('mousemove', (e) => {
        tx = e.clientX;
        ty = e.clientY;
    });

    const render = () => {
        cx += (tx - cx) * 0.08;
        cy += (ty - cy) * 0.08;
        glow.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;
        requestAnimationFrame(render);
    };
    render();
} else if (glow) {
    glow.style.display = 'none';
}

/* ===== HEADER SCROLL + ПРОГРЕСС ===== */
const header = document.getElementById('header');
const progress = document.getElementById('scrollProgress');

const onScroll = () => {
    if (header) header.classList.toggle('scrolled', window.scrollY > 30);
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docH > 0 ? (window.scrollY / docH) * 100 : 0;
    if (progress) progress.style.width = pct + '%';
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ===== БУРГЕР-МЕНЮ ===== */
const burger = document.getElementById('burger');
const nav = document.getElementById('nav');

if (burger && nav) {
    const backdrop = document.createElement('div');
    backdrop.className = 'nav-backdrop';
    document.body.appendChild(backdrop);

    const openNav = () => {
        burger.classList.add('is-open');
        nav.classList.add('is-open');
        backdrop.classList.add('is-open');
        burger.setAttribute('aria-expanded', 'true');
        burger.setAttribute('aria-label', 'Закрыть меню');
        document.body.classList.add('nav-locked');
    };

    const closeNav = () => {
        burger.classList.remove('is-open');
        nav.classList.remove('is-open');
        backdrop.classList.remove('is-open');
        burger.setAttribute('aria-expanded', 'false');
        burger.setAttribute('aria-label', 'Открыть меню');
        document.body.classList.remove('nav-locked');
    };

    const toggleNav = () => {
        nav.classList.contains('is-open') ? closeNav() : openNav();
    };

    burger.addEventListener('click', toggleNav);
    backdrop.addEventListener('click', closeNav);

    nav.querySelectorAll('.nav__link').forEach(link => {
        link.addEventListener('click', closeNav);
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && nav.classList.contains('is-open')) closeNav();
    });

    window.addEventListener('resize', () => {
        if (window.innerWidth > 768 && nav.classList.contains('is-open')) closeNav();
    });
}

/* ===== ПАРАЛЛАКС ===== */
const parallaxEls = document.querySelectorAll('[data-parallax]');
if (parallaxEls.length
    && window.matchMedia('(pointer: fine)').matches
    && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.addEventListener('scroll', () => {
        const y = window.scrollY;
        parallaxEls.forEach(el => {
            const speed = parseFloat(el.dataset.parallax) || 0.05;
            el.style.transform = `translateY(${y * speed}px)`;
        });
    }, { passive: true });
}

/* ===== REVEAL ===== */
const revealEls = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                io.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });
    revealEls.forEach(el => io.observe(el));
} else {
    revealEls.forEach(el => el.classList.add('visible'));
}

/* ===== ПОЯВЛЕНИЕ ЗАМЕТОК НА ПОЛЯХ ===== */
const annotationHosts = document.querySelectorAll('#personality, #gallery, .card--quote');
if ('IntersectionObserver' in window) {
    const aIO = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.querySelectorAll('.annotation').forEach(a => {
                    a.classList.add('annotation--on');
                });
                aIO.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });
    annotationHosts.forEach(el => aIO.observe(el));
} else {
    document.querySelectorAll('.annotation').forEach(a => a.classList.add('annotation--on'));
}

/* ===== ЧЕРНИЛЬНЫЙ БЛИК НА ПАНЕЛЯХ ===== */
if (window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('.panel').forEach(panel => {
        panel.addEventListener('mousemove', (e) => {
            const r = panel.getBoundingClientRect();
            panel.style.setProperty('--mx', `${e.clientX - r.left}px`);
            panel.style.setProperty('--my', `${e.clientY - r.top}px`);
        });
    });
}

/* ===== TIMELINE DRAW ===== */
const timeline = document.querySelector('[data-timeline]');
if (timeline && 'IntersectionObserver' in window) {
    const tIO = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                timeline.classList.add('is-drawn');
                tIO.unobserve(timeline);
            }
        });
    }, { threshold: 0.25 });
    tIO.observe(timeline);
} else if (timeline) {
    timeline.classList.add('
