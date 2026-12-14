/* Core interactive behaviors for the GORIBER BAZAR Django Template Kit */
document.addEventListener('DOMContentLoaded', function () {
    const currency = (window.SITE_CONFIG && window.SITE_CONFIG.currency) || '৳';

    /* ----------------------------------------------------------
       1. Mobile Navigation Drawer
    ---------------------------------------------------------- */
    const mobileOpenBtn = document.getElementById('mobile-menu-open');
    const mobileCloseBtn = document.getElementById('mobile-menu-close');
    const mobileOverlay = document.getElementById('mobile-nav-overlay');
    const mobileDrawer = document.getElementById('mobile-nav-drawer');

    function openMobileNav() {
        if (!mobileDrawer || !mobileOverlay) return;
        mobileOverlay.classList.remove('hidden');
        requestAnimationFrame(() => {
            mobileOverlay.classList.remove('opacity-0');
            mobileDrawer.classList.remove('-translate-x-full');
        });
    }

    function closeMobileNav() {
        if (!mobileDrawer || !mobileOverlay) return;
        mobileOverlay.classList.add('opacity-0');
        mobileDrawer.classList.add('-translate-x-full');
        setTimeout(() => mobileOverlay.classList.add('hidden'), 300);
    }

    if (mobileOpenBtn) mobileOpenBtn.addEventListener('click', openMobileNav);
    if (mobileCloseBtn) mobileCloseBtn.addEventListener('click', closeMobileNav);
    if (mobileOverlay) mobileOverlay.addEventListener('click', closeMobileNav);

    document.querySelectorAll('.mobile-submenu-toggle').forEach((btn) => {
        btn.addEventListener('click', () => {
            const parent = btn.closest('.mobile-cat-item');
            const submenu = parent ? parent.querySelector('.mobile-submenu') : null;
            const icon = btn.querySelector('i');
            if (submenu) submenu.classList.toggle('hidden');
            if (icon) icon.classList.toggle('rotate-180');
        });
    });

    /* ----------------------------------------------------------
       2. Slide-Over Cart Drawer + Local Cart State
    ---------------------------------------------------------- */
    const cartOverlay = document.getElementById('cart-drawer-overlay');
    const cartDrawer = document.getElementById('cart-drawer');
    const cartCloseBtn = document.getElementById('cart-drawer-close');
    const cartItemsContainer = document.getElementById('cart-items-container');
    const CART_KEY = 'gb_kit_cart_v1';

    function loadCart() {
        try {
            return JSON.parse(localStorage.getItem(CART_KEY) || '[]');
        } catch (e) {
            return [];
        }
    }

    function saveCart(items) {
        localStorage.setItem(CART_KEY, JSON.stringify(items));
    }

    function renderCart() {
        const items = loadCart();
        const totalQty = items.reduce((sum, item) => sum + item.qty, 0);
        const totalAmt = items.reduce((sum, item) => sum + Number(item.price) * item.qty, 0);

        document.querySelectorAll('[data-cart-count]').forEach((el) => {
            el.textContent = String(totalQty);
        });
        document.querySelectorAll('[data-cart-total]').forEach((el) => {
            el.textContent = totalAmt.toFixed(2);
        });

        if (!cartItemsContainer) return;

        if (items.length === 0) {
            cartItemsContainer.innerHTML = `
                <div class="h-full flex flex-col items-center justify-center text-center text-gray-400 py-12">
                    <i class="fa-solid fa-cart-shopping text-4xl text-gray-200 mb-3"></i>
                    <p class="text-[14px] font-medium text-gray-600">Your cart is currently empty</p>
                    <p class="text-[12px] text-gray-400 mt-1">Add items to get started.</p>
                </div>`;
            return;
        }

        cartItemsContainer.innerHTML = items.map((item, idx) => `
            <div class="flex items-center gap-3 border border-cardborder rounded p-2.5 bg-white">
                <img src="${item.image || ''}" alt="" class="w-14 h-14 object-contain rounded border border-gray-100 shrink-0 bg-white">
                <div class="flex-1 min-w-0">
                    <a href="${item.url || '#'}" class="text-[13px] font-semibold text-gray-800 hover:text-brand line-clamp-1">${item.name}</a>
                    <div class="text-[12px] font-bold text-brand mt-0.5">${currency}${Number(item.price).toFixed(0)}</div>
                    <div class="flex items-center gap-2 mt-1.5">
                        <button type="button" data-cart-dec="${idx}" class="w-6 h-6 border border-gray-200 rounded text-xs hover:border-brand">-</button>
                        <span class="text-xs font-semibold w-5 text-center">${item.qty}</span>
                        <button type="button" data-cart-inc="${idx}" class="w-6 h-6 border border-gray-200 rounded text-xs hover:border-brand">+</button>
                    </div>
                </div>
                <button type="button" data-cart-rem="${idx}" class="text-gray-400 hover:text-red-500 p-1" aria-label="Remove item">
                    <i class="fa-regular fa-trash-can text-sm"></i>
                </button>
            </div>
        `).join('');
    }

    function openCartDrawer() {
        if (!cartDrawer || !cartOverlay) return;
        renderCart();
        cartOverlay.classList.remove('hidden');
        requestAnimationFrame(() => {
            cartOverlay.classList.remove('opacity-0');
            cartDrawer.classList.remove('translate-x-full');
        });
    }

    function closeCartDrawer() {
        if (!cartDrawer || !cartOverlay) return;
        cartOverlay.classList.add('opacity-0');
        cartDrawer.classList.add('translate-x-full');
        setTimeout(() => cartOverlay.classList.add('hidden'), 300);
    }

    document.querySelectorAll('[data-open-cart]').forEach((btn) => {
        btn.addEventListener('click', openCartDrawer);
    });
    if (cartCloseBtn) cartCloseBtn.addEventListener('click', closeCartDrawer);
    if (cartOverlay) cartOverlay.addEventListener('click', closeCartDrawer);

    document.addEventListener('click', function (e) {
        const addBtn = e.target.closest('[data-add-to-cart]');
        if (addBtn) {
            const id = addBtn.dataset.id;
            const name = addBtn.dataset.name;
            const price = parseFloat(addBtn.dataset.price || '0');
            const image = addBtn.dataset.image || '';
            const url = addBtn.dataset.url || '#';
            const qtyInput = document.getElementById('detail-qty');
            const qty = addBtn.id === 'detail-add-to-cart' && qtyInput ? Math.max(1, parseInt(qtyInput.value || '1', 10)) : 1;

            const items = loadCart();
            const existing = items.find((i) => String(i.id) === String(id));
            if (existing) {
                existing.qty += qty;
            } else {
                items.push({ id, name, price, image, url, qty });
            }
            saveCart(items);
            renderCart();
            openCartDrawer();
        }

        const incBtn = e.target.closest('[data-cart-inc]');
        if (incBtn) {
            const idx = parseInt(incBtn.dataset.cartInc, 10);
            const items = loadCart();
            if (items[idx]) {
                items[idx].qty += 1;
                saveCart(items);
                renderCart();
            }
        }

        const decBtn = e.target.closest('[data-cart-dec]');
        if (decBtn) {
            const idx = parseInt(decBtn.dataset.cartDec, 10);
            const items = loadCart();
            if (items[idx]) {
                items[idx].qty = Math.max(1, items[idx].qty - 1);
                saveCart(items);
                renderCart();
            }
        }

        const remBtn = e.target.closest('[data-cart-rem]');
        if (remBtn) {
            const idx = parseInt(remBtn.dataset.cartRem, 10);
            const items = loadCart();
            items.splice(idx, 1);
            saveCart(items);
            renderCart();
        }
    });

    const detailAddBtn = document.getElementById('detail-add-to-cart');
    if (detailAddBtn) {
        detailAddBtn.setAttribute('data-add-to-cart', 'true');
    }

    renderCart();

    /* ----------------------------------------------------------
       3. Swiper Sliders Init
    ---------------------------------------------------------- */
    if (typeof Swiper !== 'undefined') {
        document.querySelectorAll('.hero-swiper').forEach((el) => {
            new Swiper(el, {
                loop: true,
                autoplay: { delay: 4500, disableOnInteraction: false },
                pagination: { el: el.querySelector('.swiper-pagination'), clickable: true },
                navigation: {
                    nextEl: el.querySelector('.swiper-button-next'),
                    prevEl: el.querySelector('.swiper-button-prev'),
                },
            });
        });

        document.querySelectorAll('.category-swiper').forEach((el) => {
            new Swiper(el, {
                slidesPerView: 3,
                spaceBetween: 12,
                navigation: {
                    nextEl: el.parentElement.querySelector('.cat-next'),
                    prevEl: el.parentElement.querySelector('.cat-prev'),
                },
                breakpoints: {
                    640: { slidesPerView: 5, spaceBetween: 14 },
                    1024: { slidesPerView: 8, spaceBetween: 16 },
                },
            });
        });

        document.querySelectorAll('.brands-swiper').forEach((el) => {
            new Swiper(el, {
                slidesPerView: 2,
                spaceBetween: 12,
                pagination: { el: el.querySelector('.swiper-pagination'), clickable: true },
                breakpoints: {
                    640: { slidesPerView: 3, spaceBetween: 14 },
                    1024: { slidesPerView: 4, spaceBetween: 16 },
                },
            });
        });

        document.querySelectorAll('.product-carousel').forEach((el) => {
            new Swiper(el, {
                slidesPerView: 2,
                spaceBetween: 12,
                pagination: { el: el.querySelector('.swiper-pagination'), clickable: true },
                breakpoints: {
                    640: { slidesPerView: 3, spaceBetween: 14 },
                    1024: { slidesPerView: 5, spaceBetween: 14 },
                },
            });
        });

        document.querySelectorAll('.testimonials-swiper').forEach((el) => {
            new Swiper(el, {
                slidesPerView: 1,
                spaceBetween: 16,
                pagination: { el: el.querySelector('.swiper-pagination'), clickable: true },
                breakpoints: {
                    768: { slidesPerView: 2, spaceBetween: 16 },
                    1024: { slidesPerView: 3, spaceBetween: 18 },
                },
            });
        });
    }

    /* ----------------------------------------------------------
       4. Home Page: Just For You "Load More"
    ---------------------------------------------------------- */
    const loadMoreBtn = document.getElementById('load-more-jfy');
    if (loadMoreBtn) {
        loadMoreBtn.addEventListener('click', () => {
            const hiddenItems = document.querySelectorAll('#just-for-you-grid .jfy-item.hidden');
            Array.from(hiddenItems).slice(0, 10).forEach((el) => el.classList.remove('hidden'));
            if (document.querySelectorAll('#just-for-you-grid .jfy-item.hidden').length === 0) {
                loadMoreBtn.classList.add('hidden');
            }
        });
    }

    /* ----------------------------------------------------------
       5. Category Listing: Collapsible Filters & Dual Price Slider
    ---------------------------------------------------------- */
    const filterToggle = document.getElementById('filter-sidebar-toggle');
    const filterForm = document.getElementById('filter-form');
    if (filterToggle && filterForm) {
        filterToggle.addEventListener('click', () => {
            filterForm.classList.toggle('hidden');
        });
    }

    document.querySelectorAll('.filter-collapse-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            const card = btn.closest('.filter-card');
            const body = card ? card.querySelector('.filter-body') : null;
            const icon = btn.querySelector('i');
            if (body) body.classList.toggle('hidden');
            if (icon) {
                icon.classList.toggle('fa-minus');
                icon.classList.toggle('fa-plus');
            }
        });
    });

    document.querySelectorAll('.filter-auto-submit').forEach((input) => {
        input.addEventListener('change', () => {
            if (filterForm) filterForm.submit();
        });
    });

    const minSlider = document.getElementById('min-price-slider');
    const maxSlider = document.getElementById('max-price-slider');
    const minDisplay = document.getElementById('price-min-display');
    const maxDisplay = document.getElementById('price-max-display');
    const rangeTrack = document.getElementById('price-range-track');

    function syncPriceRange() {
        if (!minSlider || !maxSlider) return;
        let minVal = parseInt(minSlider.value, 10);
        let maxVal = parseInt(maxSlider.value, 10);
        const ceiling = parseInt(minSlider.max || '2500', 10);

        if (minVal > maxVal - 10) {
            minVal = Math.max(0, maxVal - 10);
            minSlider.value = String(minVal);
        }

        if (minDisplay) minDisplay.textContent = minVal.toLocaleString();
        if (maxDisplay) maxDisplay.textContent = maxVal.toLocaleString();

        if (rangeTrack && ceiling > 0) {
            const leftPct = (minVal / ceiling) * 100;
            const rightPct = 100 - (maxVal / ceiling) * 100;
            rangeTrack.style.left = leftPct + '%';
            rangeTrack.style.right = rightPct + '%';
        }
    }

    if (minSlider && maxSlider) {
        minSlider.addEventListener('input', syncPriceRange);
        maxSlider.addEventListener('input', syncPriceRange);
        syncPriceRange();
    }

    /* ----------------------------------------------------------
       6. Product Detail: Gallery, Stepper, Tabs & Review Upload
    ---------------------------------------------------------- */
    const mainImg = document.getElementById('detail-main-image');
    const thumbs = Array.from(document.querySelectorAll('.gallery-thumb'));
    let activeThumbIdx = 0;

    function selectThumb(index) {
        if (!thumbs.length || !mainImg) return;
        activeThumbIdx = (index + thumbs.length) % thumbs.length;
        const selected = thumbs[activeThumbIdx];
        mainImg.src = selected.dataset.image;

        thumbs.forEach((btn, idx) => {
            if (idx === activeThumbIdx) {
                btn.classList.add('border-brand', 'ring-1', 'ring-brand');
                btn.classList.remove('border-cardborder');
            } else {
                btn.classList.remove('border-brand', 'ring-1', 'ring-brand');
                btn.classList.add('border-cardborder');
            }
        });
    }

    thumbs.forEach((btn, idx) => btn.addEventListener('click', () => selectThumb(idx)));
    const prevImgBtn = document.getElementById('gallery-prev');
    const nextImgBtn = document.getElementById('gallery-next');
    if (prevImgBtn) prevImgBtn.addEventListener('click', () => selectThumb(activeThumbIdx - 1));
    if (nextImgBtn) nextImgBtn.addEventListener('click', () => selectThumb(activeThumbIdx + 1));

    const detailQty = document.getElementById('detail-qty');
    document.querySelectorAll('[data-qty-minus]').forEach((btn) => {
        btn.addEventListener('click', () => {
            if (!detailQty) return;
            detailQty.value = String(Math.max(1, parseInt(detailQty.value || '1', 10) - 1));
        });
    });
    document.querySelectorAll('[data-qty-plus]').forEach((btn) => {
        btn.addEventListener('click', () => {
            if (!detailQty) return;
            detailQty.value = String(Math.min(99, parseInt(detailQty.value || '1', 10) + 1));
        });
    });

    const tabBtns = document.querySelectorAll('.detail-tab-btn');
    tabBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            const target = document.querySelector(btn.dataset.tabTarget);
            tabBtns.forEach((b) => {
                b.classList.remove('bg-[#F3F4F6]', 'text-[#222222]');
                b.classList.add('text-gray-500');
            });
            btn.classList.add('bg-[#F3F4F6]', 'text-[#222222]');
            btn.classList.remove('text-gray-500');
            if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    });

    const reviewInput = document.getElementById('review-images');
    const reviewHint = document.getElementById('review-file-hint');
    if (reviewInput && reviewHint) {
        reviewInput.addEventListener('change', () => {
            const count = Math.min(3, reviewInput.files ? reviewInput.files.length : 0);
            reviewHint.textContent = count > 0 ? `${count} image(s) selected (max 3)` : 'or click to browse files ( 3 max )';
        });
    }

    /* ----------------------------------------------------------
       7. Login Password Visibility Toggle
    ---------------------------------------------------------- */
    const togglePassBtn = document.getElementById('toggle-password-vis');
    const passInput = document.getElementById('login-password');
    if (togglePassBtn && passInput) {
        togglePassBtn.addEventListener('click', () => {
            const isHidden = passInput.type === 'password';
            passInput.type = isHidden ? 'text' : 'password';
            const icon = togglePassBtn.querySelector('i');
            if (icon) {
                icon.classList.toggle('fa-eye');
                icon.classList.toggle('fa-eye-slash');
            }
        });
    }

    /* ----------------------------------------------------------
       8. Back To Top Button
    ---------------------------------------------------------- */
    const backToTopBtn = document.getElementById('back-to-top-btn');
    if (backToTopBtn) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 320) {
                backToTopBtn.classList.remove('opacity-0', 'pointer-events-none', 'translate-y-2');
            } else {
                backToTopBtn.classList.add('opacity-0', 'pointer-events-none', 'translate-y-2');
            }
        });
        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }
});
