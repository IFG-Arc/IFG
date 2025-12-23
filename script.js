// Force Scroll to Top on Load
if (history.scrollRestoration) {
    history.scrollRestoration = 'manual';
}
window.scrollTo(0, 0);

// Initialize AOS
AOS.init({
    once: true,
    offset: 100,
    duration: 800,
    easing: 'ease-out-cubic',
});

// Custom Notification System
const showNotification = (title, message, type = 'success') => {
    // Create container if it doesn't exist
    let container = document.getElementById('notification-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'notification-container';
        container.className = 'fixed top-24 left-1/2 transform -translate-x-1/2 z-[9999] w-full max-w-md px-4 flex flex-col gap-3';
        document.body.appendChild(container);
    }

    // Define styles based on type
    const styles = {
        success: {
            icon: 'fa-check-circle',
            color: 'text-green-500',
            border: 'border-l-4 border-green-500'
        },
        error: {
            icon: 'fa-times-circle',
            color: 'text-red-500',
            border: 'border-l-4 border-red-500'
        },
        info: {
            icon: 'fa-info-circle',
            color: 'text-blue-500',
            border: 'border-l-4 border-blue-500'
        }
    };

    const style = styles[type] || styles.success;

    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification-glass notification-enter p-4 rounded-lg flex items-start gap-4 ${style.border}`;
    
    notification.innerHTML = `
        <div class="flex-shrink-0 pt-1">
            <i class="fas ${style.icon} ${style.color} text-2xl"></i>
        </div>
        <div class="flex-1">
            <h4 class="font-bold text-gray-800 dark:text-white text-sm mb-1">${title}</h4>
            <p class="text-gray-600 dark:text-gray-300 text-xs leading-relaxed">${message}</p>
        </div>
        <button class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition" onclick="this.parentElement.remove()">
            <i class="fas fa-times"></i>
        </button>
    `;

    // Append to container
    container.appendChild(notification);

    // Remove after 5 seconds
    setTimeout(() => {
        notification.classList.remove('notification-enter');
        notification.classList.add('notification-leave');
        setTimeout(() => {
            notification.remove();
        }, 300); // Wait for animation to finish
    }, 5000);
};

// Preloader
window.addEventListener('load', () => {
    // Force scroll to top again on load to ensure mobile browsers comply
    window.scrollTo(0, 0);

    const loader = document.getElementById('loader');
    if (!loader) return;
    
    // Ensure header is invisible initially if covered by loader
    const header = document.getElementById('header');
    
    setTimeout(() => {
        loader.style.opacity = '0';
        setTimeout(() => {
            loader.style.display = 'none';
            // Trigger AOS or other entry animations here if needed
            if (header) {
                // Ensure header animation plays correctly
                header.style.animationPlayState = 'running';
            }
        }, 500);
    }, 1000);
});

// Theme Toggle
const themeToggleBtn = document.getElementById('theme-toggle');
const themeToggleMobileBtn = document.getElementById('theme-toggle-mobile');
const html = document.documentElement;

function toggleTheme() {
    if (html.classList.contains('dark')) {
        html.classList.remove('dark');
        localStorage.setItem('theme', 'light');
    } else {
        html.classList.add('dark');
        localStorage.setItem('theme', 'dark');
    }
}

// Check Local Storage
if (localStorage.getItem('theme') === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
    html.classList.add('dark');
} else {
    html.classList.remove('dark');
}

if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', toggleTheme);
}
if (themeToggleMobileBtn) {
    themeToggleMobileBtn.addEventListener('click', toggleTheme);
}

// Mobile Menu Manager
const MobileMenuManager = {
    init() {
        this.overlay = document.getElementById('mobile-menu-overlay');
        this.sidebar = document.getElementById('mobile-menu-sidebar');
        this.desktopNav = document.getElementById('desktop-nav');
        this.mobileNavContainer = document.getElementById('mobile-nav-links');
        this.toggleBtn = document.getElementById('mobile-menu-btn');
        this.closeBtn = document.getElementById('mobile-menu-close-btn');
        this.contactBtn = document.getElementById('mobile-menu-contact-btn');

        if (!this.overlay || !this.sidebar || !this.desktopNav || !this.mobileNavContainer) return;

        this.injectLinks();
        this.bindEvents();
    },

    injectLinks() {
        // Clear existing
        this.mobileNavContainer.innerHTML = '';
        
        // Clone desktop links
        const desktopLinks = this.desktopNav.querySelectorAll('a');
        desktopLinks.forEach(link => {
            const clone = link.cloneNode(true);
            
            // Clean up clone classes
            clone.className = 'block px-4 py-3 rounded-xl text-lg font-bold text-gray-700 dark:text-gray-200 hover:bg-blue-50 dark:hover:bg-gray-700 hover:text-primary dark:hover:text-gold transition flex items-center gap-3';
            
            // Ensure icon visibility
            const icon = clone.querySelector('i');
            if (icon) {
                icon.className = icon.className.replace('md:hidden', '').trim(); // Remove md:hidden if present
                if (!icon.className.includes('w-6')) icon.classList.add('w-6', 'text-center', 'text-gray-400', 'group-hover:text-primary');
            }

            // Remove desktop specific elements like the underline span
            const spanUnderline = clone.querySelector('span.absolute');
            if (spanUnderline) spanUnderline.remove();

            // Add click handler to close menu
            clone.addEventListener('click', () => this.close());

            this.mobileNavContainer.appendChild(clone);
        });
    },

    bindEvents() {
        if (this.toggleBtn) {
            this.toggleBtn.onclick = (e) => {
                e.preventDefault();
                this.toggle();
            };
        }
        if (this.closeBtn) {
            this.closeBtn.onclick = () => this.close();
        }
        if (this.overlay) {
            this.overlay.onclick = () => this.close();
        }
        if (this.contactBtn) {
            this.contactBtn.onclick = () => this.close();
        }
    },

    open() {
        this.overlay.classList.remove('hidden');
        this.sidebar.classList.remove('hidden');
        
        // Force reflow
        void this.sidebar.offsetWidth;

        this.overlay.classList.remove('opacity-0');
        requestAnimationFrame(() => {
            this.sidebar.classList.remove('mobile-sidebar-closed');
        });
        document.body.classList.add('overflow-hidden');
    },

    close() {
        this.overlay.classList.add('opacity-0');
        this.sidebar.classList.add('mobile-sidebar-closed');
        document.body.classList.remove('overflow-hidden');

        setTimeout(() => {
            this.overlay.classList.add('hidden');
            this.sidebar.classList.add('hidden');
        }, 300);
    },

    toggle() {
        if (this.overlay.classList.contains('hidden')) {
            this.open();
        } else {
            this.close();
        }
    }
};

// Initialize Mobile Menu
document.addEventListener('DOMContentLoaded', () => {
    MobileMenuManager.init();
});

// Legacy support for inline onclicks (if any remain)
window.toggleMobileMenu = () => MobileMenuManager.toggle();

// Sticky Navbar with Glass Effect on Scroll
const header = document.getElementById('header');
const navLinks = document.querySelectorAll('nav a[href^="#"]');
const sections = document.querySelectorAll('section');

const handleScroll = () => {
    // Glass Header
    if (window.scrollY > 50) {
        header.classList.add('glass', 'shadow-md');
        header.classList.remove('bg-transparent');
    } else {
        header.classList.remove('glass', 'shadow-md');
        header.classList.add('bg-transparent');
    }

    // Active Link Highlight
    let current = '';
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        if (window.scrollY >= (sectionTop - 150)) {
            current = section.getAttribute('id');
        }
    });

    navLinks.forEach(link => {
        link.classList.remove('text-primary', 'dark:text-gold');
        link.classList.add('text-gray-700', 'dark:text-gray-300');
        
        // Handle the underline span if it exists
        const span = link.querySelector('span');
        if (span) {
            span.classList.remove('w-full');
            span.classList.add('w-0');
        }

        if (current && link.getAttribute('href').includes(current)) {
            link.classList.remove('text-gray-700', 'dark:text-gray-300');
            link.classList.add('text-primary', 'dark:text-gold');
            
            if (span) {
                span.classList.remove('w-0');
                span.classList.add('w-full');
            }
        }
    });
};

window.addEventListener('scroll', handleScroll);
// Check on initial load in case user refreshes mid-page
handleScroll();

// Close Mobile Menu on Resize
window.addEventListener('resize', () => {
    if (window.innerWidth >= 768) {
        const overlay = document.getElementById('mobile-menu-overlay');
        const sidebar = document.getElementById('mobile-menu-sidebar');
        
        if (overlay && !overlay.classList.contains('hidden')) {
            toggleMobileMenu();
        }
    }
});

// Language Toggle UI
function syncLanguageToggleButtons() {
    const current = window.i18nSystem?.currentLang || 'ar';
    const text = current === 'ar' ? 'AR' : 'EN';
    const desktopBtn = document.getElementById('lang-toggle');
    const mobileBtn = document.getElementById('lang-toggle-mobile');
    if (desktopBtn) {
        const span = desktopBtn.querySelector('span');
        if (span) span.textContent = text;
    }
    if (mobileBtn) {
        const span = mobileBtn.querySelector('span');
        if (span) span.textContent = text;
    }
}

function setupLanguageToggleButtons() {
    const desktopBtn = document.getElementById('lang-toggle');
    const mobileBtn = document.getElementById('lang-toggle-mobile');
    const handler = (e) => {
        if (e && typeof e.stopPropagation === 'function') {
            e.stopPropagation();
        }
        const current = (window.i18nSystem && window.i18nSystem.currentLang) || document.documentElement.lang || 'ar';
        const next = current === 'ar' ? 'en' : 'ar';
        if (window.i18nSystem && typeof window.i18nSystem.setLanguage === 'function') {
            window.i18nSystem.setLanguage(next);
        }
    };
    if (desktopBtn) desktopBtn.addEventListener('click', handler);
    if (mobileBtn) mobileBtn.addEventListener('click', handler);
    syncLanguageToggleButtons();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupLanguageToggleButtons);
} else {
    // DOM is already ready (e.g., script executed after DOMContentLoaded)
    setupLanguageToggleButtons();
}
window.addEventListener('languageChanged', syncLanguageToggleButtons);

// Number Counter Animation
const counters = document.querySelectorAll('.counter');
const speed = 200;

const animateCounters = () => {
    counters.forEach(counter => {
        const updateCount = () => {
            const target = +counter.getAttribute('data-target');
            const count = +counter.innerText;
            const inc = target / speed;

            if (count < target) {
                counter.innerText = Math.ceil(count + inc);
                setTimeout(updateCount, 20);
            } else {
                counter.innerText = target + "+";
            }
        };
        updateCount();
    });
};

// Trigger counter animation when section is in view
let counted = false;
const statsSection = document.querySelector('.counter')?.closest('section');

if (statsSection) {
    window.addEventListener('scroll', () => {
        if (!counted && window.scrollY + window.innerHeight > statsSection.offsetTop) {
            animateCounters();
            counted = true;
        }
    });
}

// Contact Form Handling with Dual Submission (WhatsApp + Email)
const contactForm = document.getElementById('contact-form');
if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const submitBtn = document.getElementById('submit-btn');
        const originalBtnText = submitBtn.innerText;
        submitBtn.innerText = window.i18nSystem.translate('CONTACT.FORM.BTN_SENDING');
        submitBtn.disabled = true;

        // 1. Gather Data
        const formData = new FormData(contactForm);
        const data = {
            name: formData.get('name'),
            phone: formData.get('phone'),
            service: formData.get('service'),
            message: formData.get('message')
        };

        // Validation
        const phoneRegex = /^01[0125][0-9]{8}$/;
        if (!phoneRegex.test(data.phone)) {
            showNotification(
                window.i18nSystem.translate('CONTACT.NOTIFICATIONS.PHONE_ERROR_TITLE'),
                window.i18nSystem.translate('CONTACT.NOTIFICATIONS.PHONE_ERROR_DESC'),
                'error'
            );
            submitBtn.innerText = originalBtnText;
            submitBtn.disabled = false;
            return;
        }

        // 2. WhatsApp Logic
        const waNumber = "201150333001";
        const waMessage = `*${window.i18nSystem.translate('CONTACT.LABEL')}*%0a` +
            `*${window.i18nSystem.translate('CONTACT.FORM.NAME_LABEL')}:* ${data.name}%0a` +
            `*${window.i18nSystem.translate('CONTACT.FORM.PHONE_LABEL')}:* ${data.phone}%0a` +
            `*${window.i18nSystem.translate('CONTACT.FORM.SERVICE_LABEL')}:* ${data.service}%0a` +
            `*${window.i18nSystem.translate('CONTACT.FORM.MESSAGE_LABEL')}:* ${data.message}`;

        const waURL = `https://wa.me/${waNumber}?text=${waMessage}`;

        // Open WhatsApp immediately to avoid popup blockers
        window.open(waURL, '_blank');

        // 3. Email Logic (Formspree)
        // Note: Replace 'YOUR_FORMSPREE_ID' with your actual Formspree Form ID
        // e.g., 'https://formspree.io/f/mqkgnqkz'
        const formspreeEndpoint = 'https://formspree.io/f/xwverqno';

        try {
            const response = await fetch(formspreeEndpoint, {
                method: 'POST',
                body: formData,
                headers: {
                    'Accept': 'application/json'
                }
            });

            if (response.ok) {
                showNotification(
                    window.i18nSystem.translate('CONTACT.NOTIFICATIONS.SUCCESS_TITLE'),
                    window.i18nSystem.translate('CONTACT.NOTIFICATIONS.SUCCESS_DESC'),
                    'success'
                );
                contactForm.reset();
            } else {
                // Even if email fails, WhatsApp might have succeeded
                showNotification(
                    window.i18nSystem.translate('CONTACT.NOTIFICATIONS.WHATSAPP_TITLE'),
                    window.i18nSystem.translate('CONTACT.NOTIFICATIONS.WHATSAPP_DESC'),
                    'info'
                );
            }
        } catch (error) {
            console.error('Email sending error:', error);
            showNotification(
                window.i18nSystem.translate('CONTACT.NOTIFICATIONS.WHATSAPP_TITLE'),
                window.i18nSystem.translate('CONTACT.NOTIFICATIONS.WHATSAPP_DESC'),
                'info'
            );
        } finally {
            submitBtn.innerText = originalBtnText;
            submitBtn.disabled = false;
        }
    });
}


// ==========================================
// PORTFOLIO & MODAL SYSTEM
// ==========================================

// Configuration
const PROJECTS_CONFIG = {
    initialVisible: 3,
    loadBatch: 6,
    totalProjects: 30,
    autoSlideInterval: 4000
};

// State
let portfolioState = {
    visibleCount: PROJECTS_CONFIG.initialVisible,
    currentProject: null,
    currentSlide: 0,
    slideTimer: null,
    images: [],
    isAutoPlaying: true
};

// Mock Data Generator (Rich Content)
const generateProjectData = (index) => {
    const t = window.i18nSystem;
    const items = t.translate('PORTFOLIO.ITEMS');
    const dynamic = t.translate('PORTFOLIO.DYNAMIC');
    const locations = t.translate('PORTFOLIO.LOCATIONS');
    const title =
        (Array.isArray(items) && items[index] && items[index].TITLE) ||
        `${(dynamic && dynamic.TITLE_PREFIX) || 'Project'} ${index + 1}`;
    let category =
        (Array.isArray(items) && items[index] && items[index].CATEGORY) || '';
    if (!category) {
        const catKeys = ['FINISHING', 'DECOR', 'OFFICE', 'COMMERCIAL', 'MEDICAL', 'RESIDENTIAL', 'LANDSCAPE'];
        const key = catKeys[index % catKeys.length];
        category = t.translate(`PORTFOLIO.CATEGORIES.${key}`);
    }
    const description = (dynamic && dynamic.DESCRIPTION) || '';
    const clientPrefix = (dynamic && dynamic.CLIENT_PREFIX) || '';
    const client = `${clientPrefix} ${index + 1}`.trim();
    const unit = t.currentLang === 'ar' ? 'م²' : 'm²';
    const area = `${150 + (index * 10)} ${unit}`;
    const year = 2020 + (index % 5);
    const location =
        (Array.isArray(locations) && locations[index % locations.length]) || '';
    return { id: index, title, category, description, client, area, year, location };
};

// Dynamic Local Images Loader
// - Maps project index to `/Photos/NN/` where NN is zero-padded (01, 02, ...)
// - First tries a per-folder `manifest.json` (scalable, maintainable)
// - Falls back to probing numbered files (01.jpg/png/webp, 02.jpg/...)
const pad2 = (n) => String(n).padStart(2, '0');
const getProjectFolder = (index) => `./Photos/${pad2(index + 1)}/`;

// Check if an image exists using HTMLImageElement (works on static hosting)
const imageExists = (url, timeout = 8000) => new Promise((resolve) => {
    const img = new Image();
    let settled = false;
    const t = setTimeout(() => {
        if (!settled) {
            settled = true;
            resolve(false);
            try { img.src = ''; } catch (_) {}
        }
    }, timeout);
    img.onload = () => {
        if (!settled) {
            settled = true;
            clearTimeout(t);
            resolve(true);
        }
    };
    img.onerror = () => {
        if (!settled) {
            settled = true;
            clearTimeout(t);
            resolve(false);
        }
    };
    // Cache-bust to avoid stale 404s on some hosts
    img.src = url + (url.includes('?') ? '&' : '?') + 'v=' + Date.now();
});

// Probe sequentially: 01, 02, 03... across common extensions; stops after consecutive misses
const discoverImagesByProbe = async (folder) => {
    const results = [];
    const maxImages = 100;
    const exts = ['.jpg', '.jpeg', '.png', '.webp'];
    let misses = 0;
    for (let i = 1; i <= maxImages; i++) {
        const base = pad2(i);
        const candidates = exts.map(ext => `${folder}${base}${ext}`);
        const exists = await Promise.all(candidates.map(url => imageExists(url)));
        const foundIdx = exists.findIndex(Boolean);
        if (foundIdx >= 0) {
            results.push(candidates[foundIdx]);
            misses = 0;
        } else {
            misses++;
            // After finding at least one image, stop if we hit a few consecutive gaps
            if (results.length > 0 && misses >= 3) break;
        }
    }
    return results;
};

// Load images for a given project index
const loadImagesFromFolder = async (index) => {
    const folder = getProjectFolder(index);
    // Try manifest first
    try {
        const res = await fetch(`${folder}manifest.json`, { cache: 'no-cache' });
        if (res.ok) {
            const payload = await res.json();
            const list = Array.isArray(payload) ? payload : (payload.files || payload.images || []);
            const urls = list
                .filter(name => typeof name === 'string')
                .filter(name => /\.(jpe?g|png|webp)$/i.test(name))
                .map(name => `${folder}${name}`);
            if (urls.length) return urls;
        }
    } catch (_) {
        // Silent: will fall back to probe
    }
    // Fallback: probe numbered files
    const probed = await discoverImagesByProbe(folder);
    return probed;
};

// --- Load More / Show Less Functionality ---
const updateLoadButtons = () => {
    const loadMoreBtn = document.getElementById('load-more-btn');
    const showLessBtn = document.getElementById('show-less-btn');
    if (!loadMoreBtn || !showLessBtn) return;
    const allProjects = document.querySelectorAll('.project-card');
    const totalAvailable = allProjects.length;
    // Clamp visibleCount to [initialVisible, totalAvailable]
    portfolioState.visibleCount = Math.max(
        PROJECTS_CONFIG.initialVisible,
        Math.min(portfolioState.visibleCount, totalAvailable)
    );
    const canLoadMore = portfolioState.visibleCount < totalAvailable;
    const canShowLess = portfolioState.visibleCount > PROJECTS_CONFIG.initialVisible;
    // Show buttons independently:
    // - Load More when items remain hidden
    // - Show Less when above the initial count
    loadMoreBtn.classList.toggle('hidden', !canLoadMore);
    showLessBtn.classList.toggle('hidden', !canShowLess);
};

window.loadMoreProjects = () => {
    const allProjects = document.querySelectorAll('.project-card');
    const totalAvailable = allProjects.length;
    const nextBatch = Math.min(
        portfolioState.visibleCount + PROJECTS_CONFIG.loadBatch,
        totalAvailable
    );
    // Animate new items safely within bounds
    for (let i = portfolioState.visibleCount; i < nextBatch; i++) {
        const card = allProjects[i];
        if (!card) continue;
        card.classList.remove('hidden');
        card.style.animation = 'fadeInUp 0.5s ease forwards';
    }
    if (typeof AOS !== 'undefined') AOS.refresh();
    portfolioState.visibleCount = nextBatch;
    updateLoadButtons();
    if (portfolioState.visibleCount >= totalAvailable) {
        if (typeof showNotification !== 'undefined') {
            showNotification(
                window.i18nSystem.translate('PORTFOLIO.ALERT_ALL_SHOWN'),
                window.i18nSystem.translate('PORTFOLIO.ALERT_ALL_SHOWN_DESC'),
                'info'
            );
        }
    }
};

window.showLessProjects = () => {
    const allProjects = document.querySelectorAll('.project-card');
    const totalAvailable = allProjects.length;
    const upper = Math.min(portfolioState.visibleCount, totalAvailable);
    const prevCount = Math.max(
        PROJECTS_CONFIG.initialVisible,
        upper - PROJECTS_CONFIG.loadBatch
    );
    // Hide items safely within bounds
    for (let i = prevCount; i < upper; i++) {
        const card = allProjects[i];
        if (!card) continue;
        card.classList.add('hidden');
    }
    if (typeof AOS !== 'undefined') AOS.refresh();
    portfolioState.visibleCount = prevCount;
    updateLoadButtons();
    const container = document.getElementById('load-more-container');
    if (container) {
        container.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
};

// --- Modal Functionality ---
window.openProjectModal = (index) => {
    const project = generateProjectData(index);
    portfolioState.currentProject = project;
    portfolioState.images = [];
    portfolioState.currentSlide = 0;
    
    // Populate Data
    document.getElementById('modal-title').textContent = project.title;
    document.getElementById('modal-category').textContent = project.category;
    document.getElementById('modal-description').textContent = project.description;
    document.getElementById('modal-client').textContent = project.client;
    document.getElementById('modal-area').textContent = project.area;
    document.getElementById('modal-year').textContent = project.year;
    document.getElementById('modal-location').textContent = project.location;
    
    // Initialize Gallery (empty until images load)
    updateGallery();
    
    // Show Modal
    const modal = document.getElementById('project-modal');
    modal.classList.remove('hidden');
    
    requestAnimationFrame(() => {
        const content = document.getElementById('modal-content');
        content.classList.remove('scale-95', 'opacity-0');
        content.classList.add('scale-100', 'opacity-100');
    });
    
    document.body.style.overflow = 'hidden';
    
    // Load images asynchronously from local folder, then start auto slide
    (async () => {
        const images = await loadImagesFromFolder(index);
        if (!images || images.length === 0) {
            // Graceful fallback: notify and use the grid thumbnail if available
            if (typeof showNotification !== 'undefined') {
                showNotification(
                    window.i18nSystem.translate('PORTFOLIO.NOTIFICATIONS.NO_IMAGES_TITLE'),
                    window.i18nSystem.translate('PORTFOLIO.NOTIFICATIONS.NO_IMAGES_DESC'),
                    'info'
                );
            }
            const thumb = document.querySelector(`.project-card[data-index="${index}"] img`);
            if (thumb && thumb.src) {
                portfolioState.images = [thumb.src];
            } else {
                portfolioState.images = [];
            }
        } else {
            portfolioState.images = images;
        }
        portfolioState.currentSlide = 0;
        updateGallery();
        startAutoSlide();
    })();
};

window.closeProjectModal = () => {
    const content = document.getElementById('modal-content');
    content.classList.remove('scale-100', 'opacity-100');
    content.classList.add('scale-95', 'opacity-0');
    
    setTimeout(() => {
        document.getElementById('project-modal').classList.add('hidden');
        document.body.style.overflow = '';
        stopAutoSlide();
    }, 500);
};

// --- Gallery Controls ---
const updateGallery = () => {
    const imgElement = document.getElementById('modal-image');
    if (!portfolioState.images || portfolioState.images.length === 0) {
        imgElement.src = '';
        return;
    }
    // Fade effect
    imgElement.style.opacity = '0';
    setTimeout(() => {
        imgElement.src = portfolioState.images[portfolioState.currentSlide];
        imgElement.style.opacity = '1';
    }, 200);
};

window.nextSlide = (e) => {
    if(e) e.stopPropagation();
    if (!portfolioState.images || portfolioState.images.length === 0) return;
    if (portfolioState.images.length === 1) {
        // Single image: no-op
        return;
    }
    portfolioState.currentSlide = (portfolioState.currentSlide + 1) % portfolioState.images.length;
    updateGallery();
    if (portfolioState.isAutoPlaying) {
        resetAutoSlide();
    }
};

window.prevSlide = (e) => {
    if(e) e.stopPropagation();
    if (!portfolioState.images || portfolioState.images.length === 0) return;
    if (portfolioState.images.length === 1) {
        // Single image: no-op
        return;
    }
    portfolioState.currentSlide = (portfolioState.currentSlide - 1 + portfolioState.images.length) % portfolioState.images.length;
    updateGallery();
    if (portfolioState.isAutoPlaying) {
        resetAutoSlide();
    }
};

// --- Auto Slide Logic ---
window.toggleAutoSlide = () => {
    if (portfolioState.isAutoPlaying) {
        stopAutoSlide();
        portfolioState.isAutoPlaying = false;
        // Update Icon to Play
        const icon = document.getElementById('auto-slide-icon');
        if(icon) {
            icon.classList.remove('fa-pause');
            icon.classList.add('fa-play');
        }
    } else {
        startAutoSlide();
        portfolioState.isAutoPlaying = true;
        // Update Icon to Pause
        const icon = document.getElementById('auto-slide-icon');
        if(icon) {
            icon.classList.remove('fa-play');
            icon.classList.add('fa-pause');
        }
    }
};

const startAutoSlide = () => {
    if (portfolioState.slideTimer) clearInterval(portfolioState.slideTimer);
    // Do not auto-slide if we have less than 2 images
    if (!portfolioState.images || portfolioState.images.length < 2) return;
    portfolioState.slideTimer = setInterval(() => {
        portfolioState.currentSlide = (portfolioState.currentSlide + 1) % portfolioState.images.length;
        updateGallery();
    }, PROJECTS_CONFIG.autoSlideInterval);
    
    portfolioState.isAutoPlaying = true;
    const icon = document.getElementById('auto-slide-icon');
    if(icon) {
        icon.classList.remove('fa-play');
        icon.classList.add('fa-pause');
    }
};

const stopAutoSlide = () => {
    if (portfolioState.slideTimer) clearInterval(portfolioState.slideTimer);
    portfolioState.slideTimer = null;
};

const resetAutoSlide = () => {
    stopAutoSlide();
    startAutoSlide();
};

// Keyboard Navigation
document.addEventListener('keydown', (e) => {
    const modal = document.getElementById('project-modal');
    if (!modal || modal.classList.contains('hidden')) return;
    
    if (e.key === 'Escape') window.closeProjectModal();
    if (e.key === 'ArrowRight') window.nextSlide();
    if (e.key === 'ArrowLeft') window.prevSlide();
    if (e.key === ' ') window.toggleAutoSlide();
});
