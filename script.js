/* ==========================================================================
   UMAR SOLAR SERVICES — INTERACTIVE ENGINE
   Booking Sync, UPI Pay, WhatsApp Routing, Savings Estimator, Gallery & Lightbox
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Initialize AOS Scroll Animations
    if (typeof AOS !== 'undefined') {
        AOS.init({ once: true, duration: 750, offset: 60 });
    }

    // Utility: Toast Notification
    const toastEl = document.getElementById('toast');
    let toastTimer = null;
    function showToast(message) {
        if (!toastEl) return;
        toastEl.textContent = message;
        toastEl.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastEl.classList.remove('show'), 3200);
    }

    // 2. Sticky Header & Mobile Drawer
    const siteHeader = document.getElementById('siteHeader');
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const mobileDrawer = document.getElementById('mobileDrawer');

    window.addEventListener('scroll', () => {
        if (!siteHeader) return;
        siteHeader.classList.toggle('scrolled', window.scrollY > 36);
    }, { passive: true });

    if (mobileMenuBtn && mobileDrawer) {
        mobileMenuBtn.addEventListener('click', () => {
            const isOpen = mobileDrawer.classList.toggle('open');
            mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
        });
        mobileDrawer.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                mobileDrawer.classList.remove('open');
                mobileMenuBtn.setAttribute('aria-expanded', 'false');
            });
        });
    }

    // 3. Curated High-Res Solar Fallback Imagery (used gracefully when local 1.jpg..25.jpg are absent)
    const SOLAR_FALLBACKS = [
        'https://images.unsplash.com/photo-1509391366360-fe58f9671767?q=80&w=1600&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?q=80&w=1600&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1613665813446-82a78c468a1d?q=80&w=1600&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1559302504-64aae6ca6b6d?q=80&w=1600&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1595437193398-f24279553f4f?q=80&w=1600&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1592833159155-c62df1b65634?q=80&w=1600&auto=format&fit=crop'
    ];

    // 4. Hero Background Slider (Loads 1.jpg..25.jpg with graceful fallback)
    const heroSlider = document.getElementById('heroSlider');
    const HERO_COUNT = 8; // Lightweight smooth loop; checks 1.jpg..8.jpg first
    if (heroSlider) {
        for (let i = 1; i <= HERO_COUNT; i++) {
            const img = document.createElement('img');
            img.src = `${i}.jpg`;
            img.alt = `Umar Solar rooftop installation ${i}`;
            img.className = 'slider-img';
            img.loading = i === 1 ? 'eager' : 'lazy';
            img.onerror = function () {
                this.src = SOLAR_FALLBACKS[(i - 1) % SOLAR_FALLBACKS.length];
                this.onerror = null;
            };
            heroSlider.appendChild(img);
        }
        let heroIdx = 0;
        setInterval(() => {
            heroIdx = (heroIdx + 1) % HERO_COUNT;
            heroSlider.style.transform = `translateX(-${heroIdx * 100}%)`;
        }, 5000);
    }

    // 5. Lightbox Modal System
    const lightboxModal = document.getElementById('lightboxModal');
    const lightboxImg = document.getElementById('lightboxImg');
    const lightboxCaption = document.getElementById('lightboxCaption');
    const lightboxClose = document.getElementById('lightboxClose');

    function openLightbox(src, caption) {
        if (!lightboxModal || !lightboxImg) return;
        lightboxImg.src = src;
        if (lightboxCaption) lightboxCaption.textContent = caption || '';
        lightboxModal.classList.add('open');
        lightboxModal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
        if (!lightboxModal) return;
        lightboxModal.classList.remove('open');
        lightboxModal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    }

    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    if (lightboxModal) {
        lightboxModal.addEventListener('click', (e) => {
            if (e.target === lightboxModal) closeLightbox();
        });
    }
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && lightboxModal?.classList.contains('open')) closeLightbox();
    });

    // Attach lightbox to Recognition image cards
    document.querySelectorAll('.lightbox-trigger').forEach(el => {
        el.addEventListener('click', () => {
            const src = el.getAttribute('data-src') || el.querySelector('img')?.src;
            const caption = el.getAttribute('data-caption') || el.querySelector('img')?.alt || '';
            if (src) openLightbox(src, caption);
        });
    });

    // 6. Installation Gallery (1.jpg..25.jpg with varied fallbacks + Prev/Next + Lightbox)
    const gallery = document.getElementById('autoGallery');
    const galleryPrev = document.getElementById('galleryPrev');
    const galleryNext = document.getElementById('galleryNext');

    if (gallery) {
        for (let i = 1; i <= 25; i++) {
            const card = document.createElement('div');
            card.className = 'gallery-item-card';

            const img = document.createElement('img');
            img.src = `${i}.jpg`;
            img.alt = `Umar Solar Installation Site #${i}`;
            img.loading = 'lazy';
            img.onerror = function () {
                this.src = SOLAR_FALLBACKS[(i - 1) % SOLAR_FALLBACKS.length];
                this.onerror = null;
            };

            const badge = document.createElement('span');
            badge.className = 'gallery-item-badge';
            badge.textContent = `Site #${String(i).padStart(2, '0')}`;

            card.appendChild(img);
            card.appendChild(badge);
            card.addEventListener('click', () => {
                openLightbox(img.currentSrc || img.src, `Umar Solar Rooftop Installation — Site #${String(i).padStart(2, '0')}`);
            });
            gallery.appendChild(card);
        }

        let isPaused = false;
        gallery.addEventListener('mouseenter', () => { isPaused = true; });
        gallery.addEventListener('mouseleave', () => { isPaused = false; });
        gallery.addEventListener('touchstart', () => { isPaused = true; }, { passive: true });
        gallery.addEventListener('touchend', () => { setTimeout(() => { isPaused = false; }, 3000); });

        setInterval(() => {
            if (isPaused) return;
            gallery.scrollBy({ left: 300, behavior: 'smooth' });
            if (gallery.scrollLeft + gallery.clientWidth >= gallery.scrollWidth - 80) {
                setTimeout(() => gallery.scrollTo({ left: 0, behavior: 'smooth' }), 600);
            }
        }, 3200);

        if (galleryPrev) {
            galleryPrev.addEventListener('click', () => gallery.scrollBy({ left: -320, behavior: 'smooth' }));
        }
        if (galleryNext) {
            galleryNext.addEventListener('click', () => gallery.scrollBy({ left: 320, behavior: 'smooth' }));
        }
    }

    // 7. Graceful Monogram Fallback for Team Photos & QR Image
    document.querySelectorAll('.team-photo-fallback').forEach(img => {
        img.addEventListener('error', function () {
            const parent = this.closest('.team-avatar-wrap');
            this.style.display = 'none';
            if (parent) parent.classList.add('is-initials');
        });
    });

    const qrImg = document.getElementById('qrImage');
    const qrFallback = document.getElementById('qrFallback');
    if (qrImg && qrFallback) {
        qrImg.addEventListener('error', () => {
            qrImg.style.display = 'none';
            qrFallback.style.display = 'flex';
        });
    }

    // 8. Consultation Booking Form Logic
    const consultSelect = document.getElementById('consultTypeSelect');
    const liveFeeAmount = document.getElementById('liveFeeAmount');
    const payBtnText = document.getElementById('payBtnText');
    const cDateInput = document.getElementById('cDate');
    const hiddenTimeInput = document.getElementById('selectedTimeSlot');
    const slotReadout = document.getElementById('slotReadout');
    const payNowBtn = document.getElementById('payNowBtn');
    const submitReceiptBtn = document.getElementById('submitReceiptBtn');
    const copyUpiBtn = document.getElementById('copyUpiBtn');

    // Set min consultation date to today
    if (cDateInput) {
        const today = new Date();
        const yyyy = today.getFullYear();
        const mm = String(today.getMonth() + 1).padStart(2, '0');
        const dd = String(today.getDate()).padStart(2, '0');
        cDateInput.min = `${yyyy}-${mm}-${dd}`;
    }

    function updatePackageUI() {
        if (!consultSelect) return;
        const selectedOption = consultSelect.options[consultSelect.selectedIndex];
        const amount = selectedOption?.getAttribute('data-amount');
        const val = consultSelect.value;

        document.querySelectorAll('.package-card').forEach(card => {
            card.classList.toggle('active-package', card.getAttribute('data-package') === val);
        });

        if (amount) {
            const formatted = `₹${Number(amount).toLocaleString('en-IN')}`;
            if (liveFeeAmount) liveFeeAmount.textContent = val.includes('per kW') ? `${formatted} / kW` : formatted;
            if (payBtnText) payBtnText.textContent = `Pay ${formatted} via UPI App`;
        } else {
            if (liveFeeAmount) liveFeeAmount.textContent = 'Select Plan';
            if (payBtnText) payBtnText.textContent = 'Pay Now via UPI App';
        }
    }

    if (consultSelect) {
        consultSelect.addEventListener('change', updatePackageUI);
    }

    // One-click select from Service Package Cards
    document.querySelectorAll('[data-select-package]').forEach(btn => {
        btn.addEventListener('click', () => {
            const pkgValue = btn.getAttribute('data-select-package');
            if (consultSelect && pkgValue) {
                consultSelect.value = pkgValue;
                updatePackageUI();
                const bookingSection = document.getElementById('booking');
                bookingSection?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                showToast('Package selected! Choose your date & 30-min slot below.');
            }
        });
    });

    // 30-Min Time Slot Chips
    document.querySelectorAll('.time-chip').forEach(chip => {
        chip.addEventListener('click', function () {
            document.querySelectorAll('.time-chip').forEach(c => c.classList.remove('selected'));
            this.classList.add('selected');
            const timeVal = this.getAttribute('data-time');
            if (hiddenTimeInput) hiddenTimeInput.value = timeVal;
            if (slotReadout) slotReadout.textContent = `Selected: ${timeVal} IST`;
        });
    });

    // Copy UPI ID Button
    if (copyUpiBtn) {
        copyUpiBtn.addEventListener('click', async () => {
            const upiId = '8625003089@kotak';
            try {
                await navigator.clipboard.writeText(upiId);
                copyUpiBtn.textContent = 'Copied ✓';
                showToast('UPI ID copied: 8625003089@kotak');
                setTimeout(() => { copyUpiBtn.textContent = 'Copy UPI'; }, 2200);
            } catch {
                showToast('UPI ID: 8625003089@kotak');
            }
        });
    }

    function validateConsultForm() {
        const name = document.getElementById('cName')?.value.trim();
        const mobile = document.getElementById('cMobile')?.value.trim();
        const slot = hiddenTimeInput?.value;
        const date = cDateInput?.value;

        if (!name || !mobile) {
            showToast('Please enter your Full Name and Mobile Number.');
            document.getElementById(!name ? 'cName' : 'cMobile')?.focus();
            return false;
        }
        if (!consultSelect?.value) {
            showToast('Please select a Consultation Package.');
            consultSelect?.focus();
            return false;
        }
        if (!date) {
            showToast('Please choose your Preferred Consultation Date.');
            cDateInput?.focus();
            return false;
        }
        if (!slot) {
            showToast('Please select a 30-minute Time Slot.');
            return false;
        }
        return true;
    }

    // PAY NOW (Exact Original UPI Deep Link)
    if (payNowBtn) {
        payNowBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if (!validateConsultForm()) return;

            const selectedOption = consultSelect.options[consultSelect.selectedIndex];
            const amount = selectedOption.getAttribute('data-amount');
            const tn = selectedOption.getAttribute('data-tn');

            const upiLink = `upi://pay?pa=8625003089@kotak&pn=Umar%20Solar&am=${amount}&cu=INR&tn=${encodeURIComponent(tn)}`;
            showToast('Opening UPI payment app...');
            window.location.href = upiLink;
        });
    }

    // SUBMIT PAYMENT RECEIPT (Exact Original WhatsApp Booking Format)
    const WHATSAPP_PHONE = '9420531413';
    if (submitReceiptBtn) {
        submitReceiptBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if (!validateConsultForm()) return;

            const name = document.getElementById('cName').value.trim();
            const mobile = document.getElementById('cMobile').value.trim();
            const email = document.getElementById('cEmail').value.trim() || 'not provided';
            const empanelled = document.getElementById('cEmpanelled').value;
            const city = document.getElementById('cCity').value.trim() || '—';
            const state = document.getElementById('cState').value.trim() || '—';
            const address = document.getElementById('cAddress').value.trim() || '—';
            const consultType = consultSelect.options[consultSelect.selectedIndex]?.text || 'not selected';
            const amount = consultSelect.options[consultSelect.selectedIndex]?.getAttribute('data-amount') || '0';
            const slot = hiddenTimeInput.value || 'not selected';
            const date = cDateInput.value;

            const msg = `📌 *EXPERT SESSION + PAYMENT RECEIPT*%0A👤 *Name:* ${encodeURIComponent(name)}%0A📱 *Mobile:* ${encodeURIComponent(mobile)}%0A📧 *Email:* ${encodeURIComponent(email)}%0A🏢 *Empanelled:* ${encodeURIComponent(empanelled)}%0A📍 *City:* ${encodeURIComponent(city)}%0A🗺️ *State:* ${encodeURIComponent(state)}%0A📮 *Address:* ${encodeURIComponent(address)}%0A📋 *Consultation:* ${encodeURIComponent(consultType)} (₹${amount})%0A⏰ *Slot:* ${encodeURIComponent(slot)}%0A📅 *Date:* ${encodeURIComponent(date)}%0A%0A📎 *[Please attach payment receipt screenshot]*%0A%0A(Submitted via Umar Solar website)`;

            window.open(`https://wa.me/${WHATSAPP_PHONE}?text=${msg}`, '_blank');
        });
    }

    const consultForm = document.getElementById('consultForm');
    if (consultForm) {
        consultForm.addEventListener('submit', (e) => {
            e.preventDefault();
            submitReceiptBtn?.click();
        });
    }

    // 9. Live Solar Bill Savings Estimator + Free Quote Form
    const rBillInput = document.getElementById('rBill');
    const rTypeSelect = document.getElementById('rType');
    const estSystemSize = document.getElementById('estSystemSize');
    const estSubsidy = document.getElementById('estSubsidy');
    const estYearlySavings = document.getElementById('estYearlySavings');
    const estLifetimeSavings = document.getElementById('estLifetimeSavings');

    function updateSavingsEstimate() {
        const bill = parseFloat(rBillInput?.value) || 3000;
        const type = rTypeSelect?.value || 'Residential rooftop';
        const kw = Math.max(1, Math.min(20, Math.round(bill / 950)));

        let subsidy = 0;
        if (type === 'Residential rooftop') {
            if (kw === 1) subsidy = 30000;
            else if (kw === 2) subsidy = 60000;
            else subsidy = 78000;
        }

        const yearly = Math.round(bill * 12 * 0.9);
        const lifetimeLakhs = ((yearly * 25) / 100000).toFixed(1);

        if (estSystemSize) estSystemSize.textContent = `${kw} kW Recommended`;
        if (estSubsidy) estSubsidy.textContent = subsidy > 0 ? `₹${subsidy.toLocaleString('en-IN')}` : 'Commercial Tax Benefit';
        if (estYearlySavings) estYearlySavings.textContent = `₹${yearly.toLocaleString('en-IN')}+`;
        if (estLifetimeSavings) estLifetimeSavings.textContent = `₹${lifetimeLakhs}L+`;
    }

    if (rBillInput) rBillInput.addEventListener('input', updateSavingsEstimate);
    if (rTypeSelect) rTypeSelect.addEventListener('change', updateSavingsEstimate);
    updateSavingsEstimate();

    const reqForm = document.getElementById('reqForm');
    if (reqForm) {
        reqForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const owner = document.getElementById('rName')?.value.trim();
            const bill = rBillInput?.value.trim();
            const type = rTypeSelect?.value || 'Residential rooftop';
            const detail = document.getElementById('rDetail')?.value.trim() || '—';

            if (!owner || !bill) {
                showToast('Please enter Owner Name and Monthly Electricity Bill.');
                return;
            }
            const msg = `🔋 *UMAR SOLAR - NEW QUOTE*%0A👤 Owner: ${encodeURIComponent(owner)}%0A⚡ Bill: ₹${encodeURIComponent(bill)}%0A🏗 Type: ${encodeURIComponent(type)}%0A📝 Note: ${encodeURIComponent(detail)}`;
            window.open(`https://wa.me/${WHATSAPP_PHONE}?text=${msg}`, '_blank');
        });
    }

    // 10. Curated Amazon Affiliate Storefront (All 11 Exact Links Preserved)
    // TIP: Update title, tag, or img below anytime to customize individual Amazon product cards.
    const AFFILIATE_PRODUCTS = [
        {
            rank: '01',
            title: 'Umar Solar Top Pick #01',
            category: 'Field-Tested Pick',
            note: 'Handpicked solar installation & performance essential recommended by our engineering team.',
            url: 'https://link.amazon/B0elIa6qQ',
            img: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?q=80&w=640&auto=format&fit=crop'
        },
        {
            rank: '02',
            title: 'Umar Solar Top Pick #02',
            category: 'Installer Favorite',
            note: 'Reliable everyday solar hardware & accessory tested on active Maharashtra rooftops.',
            url: 'https://link.amazon/B0ba01DVf',
            img: 'https://images.unsplash.com/photo-1509391366360-fe58f9671767?q=80&w=640&auto=format&fit=crop'
        },
        {
            rank: '03',
            title: 'Umar Solar Top Pick #03',
            category: 'Pro Toolkit',
            note: 'Curated precision tool & electrical accessory trusted during commissioning audits.',
            url: 'https://link.amazon/B0gVDACMt',
            img: 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?q=80&w=640&auto=format&fit=crop'
        },
        {
            rank: '04',
            title: 'Umar Solar Top Pick #04',
            category: 'Site Essential',
            note: 'Selected for durability, safety standards, and long-term rooftop reliability.',
            url: 'https://link.amazon/B01kZeBuJ',
            img: 'https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?q=80&w=640&auto=format&fit=crop'
        },
        {
            rank: '05',
            title: 'Umar Solar Top Pick #05',
            category: 'Recommended Gear',
            note: 'Verified value-for-money Amazon pick for solar technicians and homeowners.',
            url: 'https://link.amazon/B0fPfkheY',
            img: 'https://images.unsplash.com/photo-1613665813446-82a78c468a1d?q=80&w=640&auto=format&fit=crop'
        },
        {
            rank: '06',
            title: 'Umar Solar Top Pick #06',
            category: 'Safety & Testing',
            note: 'Practical field accessory featured in Umar Solar practical installation guides.',
            url: 'https://link.amazon/B00BarWNa',
            img: 'https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?q=80&w=640&auto=format&fit=crop'
        },
        {
            rank: '07',
            title: 'Umar Solar Top Pick #07',
            category: 'Vendor Essential',
            note: 'Ideal addition for solar EPC teams, electricians, and maintenance engineers.',
            url: 'https://link.amazon/B00CJ5RXK',
            img: 'https://images.unsplash.com/photo-1559302504-64aae6ca6b6d?q=80&w=640&auto=format&fit=crop'
        },
        {
            rank: '08',
            title: 'Umar Solar Top Pick #08',
            category: 'Smart Utility',
            note: 'Chosen for consistent field accuracy and seamless daily rooftop usage.',
            url: 'https://link.amazon/B0aURBBhr',
            img: 'https://images.unsplash.com/photo-1592833159155-c62df1b65634?q=80&w=640&auto=format&fit=crop'
        },
        {
            rank: '09',
            title: 'Umar Solar Top Pick #09',
            category: 'Pro Selection',
            note: 'Recommended on Amazon for clean installation finish and electrical reliability.',
            url: 'https://link.amazon/B0eb7d3yA',
            img: 'https://images.unsplash.com/photo-1581092335397-9583eb92d232?q=80&w=640&auto=format&fit=crop'
        },
        {
            rank: '10',
            title: 'Umar Solar Top Pick #10',
            category: 'Top Rated',
            note: 'Trusted solar gadget & accessory curated by Mohammad Yasir Arfat.',
            url: 'https://link.amazon/B078lFtTz',
            img: 'https://images.unsplash.com/photo-1595437193398-f24279553f4f?q=80&w=640&auto=format&fit=crop'
        },
        {
            rank: '11',
            title: 'Umar Solar Top Pick #11',
            category: 'Community Choice',
            note: 'Popular pick among our 500+ trained PM Surya Ghar solar vendor community.',
            url: 'https://link.amazon/B0aU4yoiq',
            img: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?q=80&w=640&auto=format&fit=crop'
        }
    ];

    const affiliateGrid = document.getElementById('affiliateGrid');
    if (affiliateGrid) {
        affiliateGrid.innerHTML = AFFILIATE_PRODUCTS.map((item, idx) => `
            <a href="${item.url}" target="_blank" rel="noopener noreferrer" class="gear-card" data-aos="fade-up" data-aos-delay="${(idx % 4) * 50}">
                <div class="gear-visual">
                    <img src="${item.img}" alt="${item.title}" loading="lazy">
                    <span class="gear-rank-pill">PICK #${item.rank}</span>
                    <span class="gear-cat-pill">${item.category}</span>
                </div>
                <div class="gear-body">
                    <h3>${item.title}</h3>
                    <p>${item.note}</p>
                    <span class="gear-cta-bar">
                        <span>Check Price on Amazon</span>
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6M15 3h6v6M10 14L21 3"/></svg>
                    </span>
                </div>
            </a>
        `).join('');
    }
});
