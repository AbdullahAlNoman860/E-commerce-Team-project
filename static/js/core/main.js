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

    /* 5. Hero Slider (Autoplay, Horizontal Bars, Pause on Hover, Touch Swipe) */
    const slider = document.getElementById('hero-slider');
    const track = document.getElementById('hero-track');
    const dotsContainer = document.getElementById('hero-dots');

    if (slider && track && dotsContainer) {
        const slides = Array.from(track.querySelectorAll('.hero-slide'));
        const total = slides.length;
        let currentIndex = 0;
        let autoplayTimer = null;

        // Build horizontal bar indicators
        slides.forEach((_, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'hero-dot' + (idx === 0 ? ' active' : '');
            btn.setAttribute('aria-label', `Go to slide ${idx + 1}`);
            btn.addEventListener('click', () => {
                goToSlide(idx);
                restartAutoplay();
            });
            dotsContainer.appendChild(btn);
        });

        const dots = Array.from(dotsContainer.querySelectorAll('.hero-dot'));

        function goToSlide(index) {
            currentIndex = (index + total) % total;
            track.style.transform = `translateX(-${currentIndex * 100}%)`;
            dots.forEach((dot, i) => {
                dot.classList.toggle('active', i === currentIndex);
            });
        }

        function startAutoplay() {
            if (total <= 1) return;
            autoplayTimer = setInterval(() => {
                goToSlide(currentIndex + 1);
            }, 5000);
        }

        function stopAutoplay() {
            if (autoplayTimer) clearInterval(autoplayTimer);
        }

        function restartAutoplay() {
            stopAutoplay();
            startAutoplay();
        }

        // Pause on hover
        slider.addEventListener('mouseenter', stopAutoplay);
        slider.addEventListener('mouseleave', startAutoplay);

        // Touch swipe support
        let touchStartX = 0;
        slider.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        }, { passive: true });

        slider.addEventListener('touchend', (e) => {
            const diff = touchStartX - e.changedTouches[0].screenX;
            if (Math.abs(diff) > 45) {
                goToSlide(diff > 0 ? currentIndex + 1 : currentIndex - 1);
                restartAutoplay();
            }
        }, { passive: true });

        startAutoplay();
    }
});