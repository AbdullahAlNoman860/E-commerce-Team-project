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
       2. Slide-Over Cart Drawer + Server Cart State
    ---------------------------------------------------------- */
    const cartOverlay = document.getElementById('cart-drawer-overlay');
    const cartDrawer = document.getElementById('cart-drawer');
    const cartCloseBtn = document.getElementById('cart-drawer-close');
    const cartItemsContainer = document.getElementById('cart-items-container');
    const cartStateUrl = cartDrawer ? cartDrawer.dataset.cartStateUrl : '';
    const toast = document.getElementById('cart-toast');
    const toastMessage = document.getElementById('cart-toast-message');
    let toastTimer;

    function element(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    }

    function showCartToast(message, success) {
        if (!toast || !toastMessage) return;
        toastMessage.textContent = message;
        toast.classList.toggle('bg-green-600', success);
        toast.classList.toggle('bg-red-600', !success);
        toast.classList.remove('hidden');
        toast.classList.add('flex');
        window.clearTimeout(toastTimer);
        toastTimer = window.setTimeout(() => {
            toast.classList.add('hidden');
            toast.classList.remove('flex');
        }, 3000);
    }

    function csrfToken() {
        const input = document.querySelector('#cart-csrf-token input[name="csrfmiddlewaretoken"]');
        if (input) return input.value;
        const cookie = document.cookie.split('; ').find((part) => part.startsWith('csrftoken='));
        return cookie ? decodeURIComponent(cookie.split('=').slice(1).join('=')) : '';
    }

    function renderRecommendations(products) {
        const section = document.getElementById('cart-recommendations');
        const list = document.getElementById('cart-recommendation-list');
        if (!section || !list) return;
        list.replaceChildren();
        if (!products || products.length === 0) {
            section.classList.add('hidden');
            return;
        }

        section.classList.remove('hidden');
        products.forEach((product) => {
            const card = element('div', 'min-w-[118px] max-w-[118px] snap-start border border-gray-200 rounded p-2');
            if (product.image) {
                const image = element('img', 'w-full h-14 object-contain mb-1');
                image.src = product.image;
                image.alt = '';
                card.appendChild(image);
            }
            const link = element('a', 'block text-[11px] leading-4 text-gray-700 hover:text-brand line-clamp-2', product.name);
            link.href = product.url;
            card.appendChild(link);
            card.appendChild(element('div', 'text-[11px] font-bold text-brand mt-1', `${currency}${Number(product.price).toFixed(2)}`));
            const addButton = element('button', 'mt-1 w-full text-[10px] font-semibold text-brand border border-brand rounded py-1 hover:bg-brand hover:text-white', 'Add');
            addButton.type = 'button';
            addButton.dataset.recommendAdd = product.add_url;
            card.appendChild(addButton);
            list.appendChild(card);
        });
    }

    function renderCart(payload) {
        if (!payload) return;
        document.querySelectorAll('[data-cart-count]').forEach((node) => {
            node.textContent = String(payload.count || 0);
        });
        document.querySelectorAll('[data-cart-total]').forEach((node) => {
            node.textContent = Number(payload.total || 0).toFixed(2);
        });

        if (cartItemsContainer) {
            cartItemsContainer.replaceChildren();
            if (!payload.items || payload.items.length === 0) {
                const empty = element('div', 'h-full flex flex-col items-center justify-center text-center text-gray-400 py-12');
                empty.appendChild(element('i', 'fa-solid fa-cart-shopping text-4xl text-gray-200 mb-3'));
                empty.appendChild(element('p', 'text-[14px] font-medium text-gray-600', 'Your cart is currently empty'));
                empty.appendChild(element('p', 'text-[12px] text-gray-400 mt-1', 'Add items to get started.'));
                cartItemsContainer.appendChild(empty);
            } else {
                payload.items.forEach((item) => {
                    const row = element('div', 'flex items-center gap-3 border border-cardborder rounded p-2.5 bg-white');
                    if (item.image) {
                        const image = element('img', 'w-14 h-14 object-contain rounded border border-gray-100 shrink-0 bg-white');
                        image.src = item.image;
                        image.alt = '';
                        row.appendChild(image);
                    }

                    const details = element('div', 'flex-1 min-w-0');
                    const name = element('a', 'text-[13px] font-semibold text-gray-800 hover:text-brand line-clamp-1', item.name);
                    name.href = item.url;
                    details.appendChild(name);
                    details.appendChild(element('div', 'text-[12px] font-bold text-brand mt-0.5', `${currency}${Number(item.price).toFixed(2)}`));
                    const controls = element('div', 'flex items-center gap-2 mt-1.5');

                    const decrease = element('button', 'w-6 h-6 border border-gray-200 rounded text-xs hover:border-brand disabled:opacity-40', '-');
                    decrease.type = 'button';
                    decrease.dataset.cartUpdate = item.update_url;
                    decrease.dataset.quantity = String(item.quantity - 1);
                    decrease.disabled = item.quantity <= 1;
                    controls.appendChild(decrease);
                    controls.appendChild(element('span', 'text-xs font-semibold w-5 text-center', String(item.quantity)));
                    const increase = element('button', 'w-6 h-6 border border-gray-200 rounded text-xs hover:border-brand disabled:opacity-40', '+');
                    increase.type = 'button';
                    increase.dataset.cartUpdate = item.update_url;
                    increase.dataset.quantity = String(item.quantity + 1);
                    increase.disabled = item.quantity >= item.stock;
                    increase.title = increase.disabled ? 'Available stock limit reached' : 'Increase quantity';
                    controls.appendChild(increase);
                    details.appendChild(controls);
                    if (item.quantity > item.stock) {
                        details.appendChild(element('p', 'text-[10px] text-red-600 mt-1', `Only ${item.stock} item(s) currently available`));
                    }
                    row.appendChild(details);

                    const actions = element('div', 'text-right shrink-0');
                    actions.appendChild(element('div', 'text-[14px] font-bold text-gray-800 mb-1', `${currency}${Number(item.line_total).toFixed(2)}`));
                    const remove = element('button', 'text-gray-400 hover:text-red-500 p-1', '');
                    remove.type = 'button';
                    remove.dataset.cartRemove = item.remove_url;
                    remove.setAttribute('aria-label', `Remove ${item.name}`);
                    remove.title = `Remove ${item.name}`;
                    remove.appendChild(element('i', 'fa-solid fa-trash-can text-lg'));
                    actions.appendChild(remove);
                    row.appendChild(actions);
                    cartItemsContainer.appendChild(row);
                });
            }
        }
        renderRecommendations(payload.recommendations);
    }

    async function readCartState() {
        if (!cartStateUrl) return;
        try {
            const response = await fetch(cartStateUrl, { headers: { Accept: 'application/json' } });
            if (!response.ok) throw new Error('Could not load cart.');
            renderCart(await response.json());
        } catch (error) {
            showCartToast(error.message || 'Could not load cart.', false);
        }
    }

    async function sendCartAction(url, formData) {
        if (!formData.has('csrfmiddlewaretoken')) {
            formData.set('csrfmiddlewaretoken', csrfToken());
        }
        try {
            const response = await fetch(url, {
                method: 'POST',
                body: formData,
                headers: {
                    Accept: 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                },
            });
            const payload = await response.json();
            renderCart(payload);
            if (!response.ok || !payload.success) {
                showCartToast(payload.message || 'Could not update cart.', false);
                return false;
            }
            showCartToast(payload.message || 'Added to Cart', true);
            return true;
        } catch (error) {
            showCartToast(error.message || 'Could not update cart.', false);
            return false;
        }
    }

    function openCartDrawer() {
        if (!cartDrawer || !cartOverlay) return;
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
        btn.addEventListener('click', () => {
            readCartState();
            openCartDrawer();
        });
    });
    if (cartCloseBtn) cartCloseBtn.addEventListener('click', closeCartDrawer);
    if (cartOverlay) cartOverlay.addEventListener('click', closeCartDrawer);

    document.addEventListener('click', function (e) {
        const updateButton = e.target.closest('[data-cart-update]');
        if (updateButton && !updateButton.disabled) {
            const data = new FormData();
            data.set('quantity', updateButton.dataset.quantity);
            sendCartAction(updateButton.dataset.cartUpdate, data);
            return;
        }

        const removeButton = e.target.closest('[data-cart-remove]');
        if (removeButton) {
            sendCartAction(removeButton.dataset.cartRemove, new FormData());
            return;
        }

        const recommendationButton = e.target.closest('[data-recommend-add]');
        if (recommendationButton) {
            const data = new FormData();
            data.set('quantity', '1');
            sendCartAction(recommendationButton.dataset.recommendAdd, data).then((success) => {
                if (success) openCartDrawer();
            });
            return;
        }

        const previous = e.target.closest('[data-recommend-prev]');
        const next = e.target.closest('[data-recommend-next]');
        const list = document.getElementById('cart-recommendation-list');
        if (list && (previous || next)) {
            list.scrollBy({ left: previous ? -140 : 140, behavior: 'smooth' });
        }
    });

    document.querySelectorAll('form[data-cart-add]').forEach((form) => {
        form.addEventListener('submit', async (event) => {
            event.preventDefault();
            const button = form.querySelector('button[type="submit"]');
            if (button) button.disabled = true;
            const success = await sendCartAction(form.action, new FormData(form));
            if (button) button.disabled = false;
            if (success) openCartDrawer();
        });
    });

    document.querySelectorAll('[data-cart-clear]').forEach((form) => {
        form.addEventListener('submit', (event) => {
            event.preventDefault();
            sendCartAction(form.action, new FormData(form));
        });
    });

    const recommendationList = document.getElementById('cart-recommendation-list');
    if (recommendationList) {
        recommendationList.addEventListener('wheel', (event) => {
            if (event.deltaY !== 0) {
                event.preventDefault();
                recommendationList.scrollLeft += event.deltaY;
            }
        }, { passive: false });
    }

    readCartState();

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
