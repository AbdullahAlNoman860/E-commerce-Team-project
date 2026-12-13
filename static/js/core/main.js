document.addEventListener('DOMContentLoaded', () => {
    /* 1. Sticky Header Shadow */
    const header = document.getElementById('site-header');
    if (header) {
        window.addEventListener('scroll', () => {
            header.classList.toggle('is-scrolled', window.scrollY > 10);
        }, { passive: true });
    }

    /* 2. Mobile Menu Toggle */
    const mobileToggle = document.getElementById('mobile-menu-toggle');
    const mobileMenu = document.getElementById('mobile-menu');
    if (mobileToggle && mobileMenu) {
        mobileToggle.addEventListener('click', () => {
            mobileMenu.classList.toggle('hidden');
        });
    }

    /* 3. Search Bar Overlay */
    const searchToggle = document.getElementById('search-toggle');
    const searchOverlay = document.getElementById('search-bar-overlay');
    const searchClose = document.getElementById('search-close');
    if (searchToggle && searchOverlay) {
        searchToggle.addEventListener('click', () => {
            searchOverlay.classList.toggle('hidden');
            const input = searchOverlay.querySelector('input[name="q"]');
            if (input && !searchOverlay.classList.contains('hidden')) {
                input.focus();
            }
        });
    }
    if (searchClose && searchOverlay) {
        searchClose.addEventListener('click', () => {
            searchOverlay.classList.add('hidden');
        });
    }

    /* 4. User Account Dropdown */
    const userToggle = document.getElementById('user-menu-toggle');
    const userDropdown = document.getElementById('user-dropdown');
    const userWrapper = document.getElementById('user-menu-wrapper');
    if (userToggle && userDropdown) {
        userToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            userDropdown.classList.toggle('hidden');
        });
        document.addEventListener('click', (e) => {
            if (userWrapper && !userWrapper.contains(e.target)) {
                userDropdown.classList.add('hidden');
            }
        });
    }

    /* 5. Missing image -> neat placeholder (home page + product cards) */
    const PH = 'data:image/svg+xml;utf8,' + encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="#ececE8"/>' +
        '<g fill="none" stroke="#b9bbb2" stroke-width="10" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M110 230v-40a30 30 0 0 1 30-30h120a30 30 0 0 1 30 30v40"/><rect x="90" y="230" width="220" height="50" rx="16"/>' +
        '<path d="M120 280v26M280 280v26"/></g></svg>');
    document.querySelectorAll('#home-page img, .product-card img').forEach((img) => {
        const fix = () => {
            if (img.dataset.fb) return;
            img.dataset.fb = '1';
            img.src = PH;
            img.classList.add('img-ph');
        };
        img.addEventListener('error', fix);
        if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) fix();
    });

    /* 6. Hero Slider: infinite loop, smooth slide, arrows, bars, swipe, keyboard, autoplay */
    const slider = document.getElementById('hero-slider');
    const track = document.getElementById('hero-track');
    const viewport = document.getElementById('hero-viewport') || track;
    const dotsBox = document.getElementById('hero-dots');
    const prevBtn = document.getElementById('hero-prev');
    const nextBtn = document.getElementById('hero-next');

    if (slider && track && dotsBox) {
        const slides = Array.from(track.querySelectorAll('.hero-slide'));
        const n = slides.length;
        const DELAY = 6000;
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        if (n < 2) {
            if (slides[0]) slides[0].classList.add('is-active');
            [prevBtn, nextBtn].forEach((b) => b && (b.style.display = 'none'));
        } else {
            // clones at both ends make the loop seamless
            const firstClone = slides[0].cloneNode(true);
            const lastClone = slides[n - 1].cloneNode(true);
            firstClone.setAttribute('aria-hidden', 'true');
            lastClone.setAttribute('aria-hidden', 'true');
            track.insertBefore(lastClone, slides[0]);
            track.appendChild(firstClone);
            const all = Array.from(track.querySelectorAll('.hero-slide'));

            let index = 1, busy = false, timer = null, paused = false;

            const dots = slides.map((_, i) => {
                const b = document.createElement('button');
                b.type = 'button';
                b.className = 'hero-dot';
                b.setAttribute('aria-label', `Go to slide ${i + 1}`);
                b.innerHTML = '<span></span>';
                b.addEventListener('click', () => { go(i + 1); restart(); });
                dotsBox.appendChild(b);
                return b;
            });
            dotsBox.style.setProperty('--dur', (DELAY / 1000) + 's');

            function render(animate) {
                track.classList.toggle('no-anim', !animate);
                track.style.transform = `translate3d(${-index * 100}%,0,0)`;
                const real = (index - 1 + n) % n;
                all.forEach((s, i) => s.classList.toggle('is-active', i === index));
                dots.forEach((d, i) => d.classList.toggle('active', i === real));
                dotsBox.classList.remove('is-playing');
                void dotsBox.offsetWidth;                       // restart progress animation
                if (!paused && !reduce) dotsBox.classList.add('is-playing');
            }
            function go(i) {
                if (busy) return;
                busy = true; index = i; render(true);
                setTimeout(() => { busy = false; }, 950);
            }
            const next = () => go(index + 1);
            const prev = () => go(index - 1);

            track.addEventListener('transitionend', (e) => {
                if (e.target !== track) return;
                if (index === 0) { index = n; render(false); }
                else if (index === n + 1) { index = 1; render(false); }
                busy = false;
            });

            const stop = () => { clearInterval(timer); timer = null; };
            const start = () => { if (!reduce && !timer) timer = setInterval(next, DELAY); };
            function restart() { stop(); if (!paused) start(); render(true); }

            prevBtn && prevBtn.addEventListener('click', () => { prev(); restart(); });
            nextBtn && nextBtn.addEventListener('click', () => { next(); restart(); });

            slider.addEventListener('keydown', (e) => {
                if (e.key === 'ArrowLeft') { prev(); restart(); }
                if (e.key === 'ArrowRight') { next(); restart(); }
            });
            ['mouseenter', 'focusin'].forEach((ev) => slider.addEventListener(ev, () => {
                paused = true; stop(); dotsBox.classList.remove('is-playing');
            }));
            ['mouseleave', 'focusout'].forEach((ev) => slider.addEventListener(ev, () => {
                paused = false; start(); render(true);
            }));
            document.addEventListener('visibilitychange', () => {
                if (document.hidden) stop(); else if (!paused) start();
            });

            // mouse drag + touch swipe
            let sx = null, dx = 0;
            viewport.addEventListener('pointerdown', (e) => { sx = e.clientX; dx = 0; });
            viewport.addEventListener('pointermove', (e) => { if (sx !== null) dx = e.clientX - sx; });
            const endSwipe = () => {
                if (sx === null) return;
                if (Math.abs(dx) > 50) { dx < 0 ? next() : prev(); restart(); }
                sx = null;
            };
            viewport.addEventListener('pointerup', endSwipe);
            viewport.addEventListener('pointerleave', endSwipe);
            viewport.addEventListener('dragstart', (e) => e.preventDefault());

            render(false);
            start();
        }
    }

    /* 7. Scroll reveal (staggered inside grids) */
    const items = document.querySelectorAll('[data-reveal]');
    document.querySelectorAll('[data-reveal-group]').forEach((g) => {
        g.querySelectorAll(':scope > [data-reveal]').forEach((el, i) => el.style.setProperty('--rd', `${i * 0.09}s`));
    });
    if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver((entries) => {
            entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
        items.forEach((el) => io.observe(el));
    } else {
        items.forEach((el) => el.classList.add('in'));
    }
});
