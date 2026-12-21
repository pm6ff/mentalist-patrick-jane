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
    const logo = header && header.querySelector('.logo');
    if (logo) logo.addEventListener('click', closeNav);

    nav.querySelectorAll('.nav__link').forEach(link => {
        link.addEventListener('click', closeNav);
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && nav.classList.contains('is-open')) {
            closeNav();
            burger.focus();
        }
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
    timeline.classList.add('is-drawn');
}

/* ===== СЧЁТЧИКИ ===== */
function animateCount(el, target, duration = 1500) {
    const start = performance.now();
    const step = (now) => {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased);
        if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
}
const counters = document.querySelectorAll('[data-count]');
if (counters.length && 'IntersectionObserver' in window) {
    const cIO = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCount(entry.target, parseInt(entry.target.dataset.count, 10) || 0);
                cIO.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });
    counters.forEach(el => cIO.observe(el));
} else {
    counters.forEach(el => el.textContent = el.dataset.count || '0');
}

/* ===== SKILLS ===== */
const skillsPanel = document.getElementById('skillsPanel');
if (skillsPanel && 'IntersectionObserver' in window) {
    const sIO = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.querySelectorAll('.skill__fill').forEach(bar => {
                    bar.style.width = bar.dataset.width || '0%';
                });
                sIO.unobserve(entry.target);
            }
        });
    }, { threshold: 0.3 });
    sIO.observe(skillsPanel);
} else if (skillsPanel) {
    skillsPanel.querySelectorAll('.skill__fill').forEach(bar => {
        bar.style.width = bar.dataset.width || '0%';
    });
}

/* ===== ACTIVE NAV ===== */
const sections = document.querySelectorAll('main section[id]');
const navLinks = document.querySelectorAll('.nav__link');
if ('IntersectionObserver' in window && sections.length) {
    const nIO = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.id;
                navLinks.forEach(link => {
                    link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
                });
            }
        });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    sections.forEach(s => nIO.observe(s));
}

/* ===== ГАЛЕРЕЯ + МОДАЛКА ===== */
const modal = document.getElementById('modal');
const modalImg = document.getElementById('modalImg');
const modalClose = document.getElementById('modalClose');
const modalPrev = document.getElementById('modalPrev');
const modalNext = document.getElementById('modalNext');
const modalCounter = document.getElementById('modalCounter');

const galleryItems = Array.from(document.querySelectorAll('.gallery__item'));
let currentIndex = -1;

function openModal(index) {
    if (!modal || index < 0 || index >= galleryItems.length) return;
    currentIndex = index;
    const img = galleryItems[index].querySelector('img');
    if (!img) return;
    modalImg.src = img.src;
    modalImg.alt = img.alt || '';
    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (modalCounter) {
        modalCounter.textContent =
            `${String(index + 1).padStart(2, '0')} / ${String(galleryItems.length).padStart(2, '0')}`;
    }
    if (modalPrev) modalPrev.style.visibility = index === 0 ? 'hidden' : 'visible';
    if (modalNext) modalNext.style.visibility = index === galleryItems.length - 1 ? 'hidden' : 'visible';
}
function closeModal() {
    if (!modal) return;
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    modalImg.src = '';
    document.body.style.overflow = '';
    currentIndex = -1;
}
galleryItems.forEach((item, i) => item.addEventListener('click', () => openModal(i)));
if (modalClose) modalClose.addEventListener('click', closeModal);
if (modalPrev) modalPrev.addEventListener('click', () => openModal(currentIndex - 1));
if (modalNext) modalNext.addEventListener('click', () => openModal(currentIndex + 1));
if (modal) {
    modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
}
document.addEventListener('keydown', (e) => {
    if (!modal || !modal.classList.contains('active')) return;
    if (e.key === 'Escape') closeModal();
    if (e.key === 'ArrowLeft') openModal(currentIndex - 1);
    if (e.key === 'ArrowRight') openModal(currentIndex + 1);
});

/* ===== КНОПКА "НАВЕРХ" ===== */
const toTop = document.getElementById('toTop');
if (toTop) {
    window.addEventListener('scroll', () => {
        toTop.classList.toggle('visible', window.scrollY > 500);
    }, { passive: true });
    toTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

/* ===== ФОРМА ===== */
const form = document.getElementById('contactForm');
const statusEl = document.getElementById('formStatus');
const submitBtn = document.getElementById('submitBtn');
const FORMSPREE_ENDPOINT = 'https://formspree.io/f/myejdjgk';

const fields = {
    name: document.getElementById('name'),
    email: document.getElementById('email'),
    message: document.getElementById('message'),
};

function setError(fieldName, message) {
    const input = fields[fieldName];
    if (!input) return;
    const wrapper = input.closest('.form__field');
    const errorEl = wrapper.querySelector('.form__error');
    wrapper.classList.toggle('invalid', Boolean(message));
    errorEl.textContent = message || '';
}

function validateField(fieldName) {
    const input = fields[fieldName];
    if (!input) return true;
    const value = input.value.trim();
    if (fieldName === 'name' && value.length < 2) {
        setError('name', 'Введите имя (минимум 2 символа).');
        return false;
    }
    if (fieldName === 'email') {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
        if (!emailRegex.test(value)) {
            setError('email', 'Введите корректный email.');
            return false;
        }
    }
    if (fieldName === 'message' && value.length < 10) {
        setError('message', 'Сообщение должно быть не короче 10 символов.');
        return false;
    }
    setError(fieldName, '');
    return true;
}

Object.keys(fields).forEach(fieldName => {
    const input = fields[fieldName];
    if (!input) return;
    input.addEventListener('blur', () => validateField(fieldName));
    input.addEventListener('input', () => {
        if (input.closest('.form__field').classList.contains('invalid')) {
            validateField(fieldName);
        }
    });
});

if (form) {
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (statusEl) statusEl.textContent = '';
        const isValid = Object.keys(fields).map(validateField).every(Boolean);
        if (!isValid) {
            if (statusEl) statusEl.textContent = 'Пожалуйста, исправьте ошибки в форме.';
            return;
        }
        if (submitBtn) {
            submitBtn.disabled = true;
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'Отправка...';
            try {
                const response = await fetch(FORMSPREE_ENDPOINT, {
                    method: 'POST',
                    headers: { 'Accept': 'application/json' },
                    body: new FormData(form),
                });
                if (response.ok) {
                    if (statusEl) statusEl.textContent = 'Спасибо! Сообщение отправлено.';
                    form.reset();
                    Object.keys(fields).forEach(name => setError(name, ''));
                } else {
                    if (statusEl) statusEl.textContent = 'Не удалось отправить сообщение. Попробуйте позже.';
                }
            } catch (error) {
                if (statusEl) statusEl.textContent = 'Ошибка сети. Проверьте подключение и попробуйте снова.';
            } finally {
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
            }
        }
    });
}
