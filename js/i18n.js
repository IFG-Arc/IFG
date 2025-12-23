import ar from './locales/ar.js';
import en from './locales/en.js';

const translations = {
    ar,
    en
};

class I18n {
    constructor() {
        this.currentLang = localStorage.getItem('lang') || 'ar';
        this.translations = translations;
    }

    init() {
        this.setLanguage(this.currentLang);
        this.bindEvents();
    }

    bindEvents() {
        // Find language toggle buttons (desktop and mobile)
        // We will add these buttons to the HTML later
        document.addEventListener('click', (e) => {
            if (e.target.closest('.lang-toggle')) {
                this.toggleLanguage();
            }
        });
    }

    toggleLanguage() {
        const newLang = this.currentLang === 'ar' ? 'en' : 'ar';
        this.setLanguage(newLang);
    }

    setLanguage(lang) {
        if (!this.translations[lang]) {
            console.error(`Language ${lang} not found`);
            return;
        }

        this.currentLang = lang;
        localStorage.setItem('lang', lang);

        // Update HTML attributes
        const dir = lang === 'ar' ? 'rtl' : 'ltr';
        document.documentElement.lang = lang;
        document.documentElement.dir = dir;

        // Update Body Classes for specific overrides if needed
        document.body.classList.remove('lang-ar', 'lang-en');
        document.body.classList.add(`lang-${lang}`);

        // Update content
        this.updateDOM();
        
        // Dispatch event for other scripts (like AOS or custom JS that needs to re-render)
        window.dispatchEvent(new CustomEvent('languageChanged', { detail: { lang, dir } }));
    }

    translate(key) {
        const keys = key.split('.');
        let value = this.translations[this.currentLang];
        
        for (const k of keys) {
            if (value && value[k] !== undefined) {
                value = value[k];
            } else {
                return key; // Fallback to key if not found
            }
        }
        
        return value;
    }

    updateDOM() {
        // Update text content
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            const translation = this.translate(key);
            // Use innerHTML to allow simple formatting like bolding or spans
            el.innerHTML = translation;
        });
        // Update only text nodes while preserving child elements (e.g., icons, underline spans)
        document.querySelectorAll('[data-i18n-text]').forEach(el => {
            const key = el.getAttribute('data-i18n-text');
            const translation = this.translate(key);
            const textNode = Array.from(el.childNodes).find(n => n.nodeType === Node.TEXT_NODE);
            if (textNode) {
                textNode.textContent = translation;
            } else {
                el.prepend(document.createTextNode(translation + ' '));
            }
        });

        // Update placeholders
        document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
            const key = el.getAttribute('data-i18n-placeholder');
            el.placeholder = this.translate(key);
        });

        // Update alt text
        document.querySelectorAll('[data-i18n-alt]').forEach(el => {
            const key = el.getAttribute('data-i18n-alt');
            el.alt = this.translate(key);
        });

        // Update aria-labels
        document.querySelectorAll('[data-i18n-aria]').forEach(el => {
            const key = el.getAttribute('data-i18n-aria');
            el.setAttribute('aria-label', this.translate(key));
        });

        // Update specific meta tags if needed (title, description)
        document.title = this.translate('META.TITLE');
        const metaDesc = document.querySelector('meta[name="description"]');
        if (metaDesc) metaDesc.content = this.translate('META.DESCRIPTION');
        
        const metaKeywords = document.querySelector('meta[name="keywords"]');
        if (metaKeywords) metaKeywords.content = this.translate('META.KEYWORDS');
        
        // Update language toggle button text if specific button exists
        document.querySelectorAll('.lang-toggle-text').forEach(el => {
            el.textContent = this.currentLang === 'ar' ? 'English' : 'عربي';
        });
    }
}

// Create global instance
window.i18nSystem = new I18n();

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.i18nSystem.init();
});
