// ===================================
// UTILITÁRIOS
// ===================================

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

// Debounce para otimizar eventos
const debounce = (func, wait = 20) => {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
};

// Throttle para eventos de scroll
const throttle = (func, limit = 100) => {
    let inThrottle;
    return function executedFunction(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
};

// ===================================
// MENU MOBILE
// ===================================

class MobileMenu {
    constructor() {
        this.menuToggle = $('.menu-toggle');
        this.nav = $('.nav');
        this.navLinks = $$('.nav-link');
        this.body = document.body;
        
        if (this.menuToggle && this.nav) {
            this.init();
        }
    }

    init() {
        this.menuToggle.addEventListener('click', () => this.toggleMenu());
        
        // Fechar menu ao clicar em um link
        this.navLinks.forEach(link => {
            link.addEventListener('click', () => this.closeMenu());
        });

        // Fechar menu ao clicar fora
        document.addEventListener('click', (e) => {
            if (!this.nav.contains(e.target) && !this.menuToggle.contains(e.target)) {
                this.closeMenu();
            }
        });

        // Fechar menu ao pressionar ESC
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.nav.classList.contains('active')) {
                this.closeMenu();
            }
        });
    }

    toggleMenu() {
        const isOpen = this.nav.classList.contains('active');
        
        if (isOpen) {
            this.closeMenu();
        } else {
            this.openMenu();
        }
    }

    openMenu() {
        this.nav.classList.add('active');
        this.menuToggle.setAttribute('aria-expanded', 'true');
        this.body.style.overflow = 'hidden'; // Prevenir scroll do body
    }

    closeMenu() {
        this.nav.classList.remove('active');
        this.menuToggle.setAttribute('aria-expanded', 'false');
        this.body.style.overflow = '';
    }
}

// ===================================
// SCROLL SUAVE
// ===================================

class SmoothScroll {
    constructor() {
        this.links = $$('a[href^="#"]');
        this.init();
    }

    init() {
        this.links.forEach(link => {
            link.addEventListener('click', (e) => {
                const href = link.getAttribute('href');
                
                // Ignorar links vazios ou apenas #
                if (!href || href === '#') return;
                
                const target = $(href);
                
                if (target) {
                    e.preventDefault();
                    this.scrollToTarget(target);
                    
                    // Atualizar URL sem recarregar
                    if (history.pushState) {
                        history.pushState(null, null, href);
                    }
                }
            });
        });
    }

    scrollToTarget(target) {
        const headerHeight = $('.header')?.offsetHeight || 80;
        const targetPosition = target.getBoundingClientRect().top + window.pageYOffset;
        const offsetPosition = targetPosition - headerHeight;

        window.scrollTo({
            top: offsetPosition,
            behavior: 'smooth'
        });

        // Focar no elemento após scroll (acessibilidade)
        setTimeout(() => {
            target.setAttribute('tabindex', '-1');
            target.focus();
        }, 500);
    }
}

// ===================================
// HEADER SCROLL
// ===================================

class HeaderScroll {
    constructor() {
        this.header = $('.header');
        this.scrollThreshold = 100;
        
        if (this.header) {
            this.init();
        }
    }

    init() {
        window.addEventListener('scroll', throttle(() => {
            this.handleScroll();
        }, 100));
    }

    handleScroll() {
        if (window.pageYOffset > this.scrollThreshold) {
            this.header.classList.add('scrolled');
        } else {
            this.header.classList.remove('scrolled');
        }
    }
}

// ===================================
// LAZY LOADING DE IMAGENS
// ===================================

class LazyImageLoader {
    constructor() {
        this.images = $$('img[loading="lazy"]');
        this.init();
    }

    init() {
        // Verificar se o navegador suporta lazy loading nativo
        if ('loading' in HTMLImageElement.prototype) {
            // Navegador suporta, não fazer nada
            return;
        }

        // Fallback para navegadores antigos
        this.observer = new IntersectionObserver(
            (entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        this.loadImage(img);
                        this.observer.unobserve(img);
                    }
                });
            },
            {
                rootMargin: '50px'
            }
        );

        this.images.forEach(img => this.observer.observe(img));
    }

    loadImage(img) {
        const src = img.getAttribute('data-src');
        if (src) {
            img.src = src;
            img.removeAttribute('data-src');
        }
    }
}

// ===================================
// ANIMAÇÃO DE ENTRADA (INTERSECTION OBSERVER)
// ===================================

class AnimateOnScroll {
    constructor() {
        this.elements = $$('.section, .room-category, .gallery img');
        this.init();
    }

    init() {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.style.opacity = '1';
                        entry.target.style.transform = 'translateY(0)';
                        observer.unobserve(entry.target);
                    }
                });
            },
            {
                threshold: 0.1,
                rootMargin: '0px 0px -50px 0px'
            }
        );

        this.elements.forEach(element => {
            element.style.opacity = '0';
            element.style.transform = 'translateY(30px)';
            element.style.transition = 'opacity 0.6s ease-out, transform 0.6s ease-out';
            observer.observe(element);
        });
    }
}

// ===================================
// GALERIA DE IMAGENS (MODAL)
// ===================================

class ImageGallery {
    constructor() {
        this.galleryImages = $$('.gallery img');
        this.init();
    }

    init() {
        this.createModal();
        
        this.galleryImages.forEach(img => {
            img.addEventListener('click', () => this.openModal(img));
            img.style.cursor = 'pointer';
            img.setAttribute('tabindex', '0');
            img.setAttribute('role', 'button');
            
            // Acessibilidade: abrir com Enter ou Space
            img.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.openModal(img);
                }
            });
        });
    }

    createModal() {
        this.modal = document.createElement('div');
        this.modal.className = 'image-modal';
        this.modal.innerHTML = `
            <div class="modal-overlay"></div>
            <div class="modal-content">
                <button class="modal-close" aria-label="Fechar modal">
                    <i class="fa-solid fa-times"></i>
                </button>
                <img src="" alt="" class="modal-image">
                <div class="modal-navigation">
                    <button class="modal-prev" aria-label="Imagem anterior">
                        <i class="fa-solid fa-chevron-left"></i>
                    </button>
                    <button class="modal-next" aria-label="Próxima imagem">
                        <i class="fa-solid fa-chevron-right"></i>
                    </button>
                </div>
            </div>
        `;
        document.body.appendChild(this.modal);

        // Estilos do modal
        const style = document.createElement('style');
        style.textContent = `
            .image-modal {
                display: none;
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                z-index: 9999;
            }
            .image-modal.active {
                display: flex;
                align-items: center;
                justify-content: center;
            }
            .modal-overlay {
                position: absolute;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.95);
            }
            .modal-content {
                position: relative;
                max-width: 90%;
                max-height: 90%;
                z-index: 10000;
            }
            .modal-image {
                max-width: 100%;
                max-height: 90vh;
                object-fit: contain;
                border-radius: 8px;
            }
            .modal-close {
                position: absolute;
                top: -50px;
                right: 0;
                background: none;
                border: none;
                color: white;
                font-size: 32px;
                cursor: pointer;
                padding: 10px;
                transition: color 0.3s;
            }
            .modal-close:hover {
                color: #25D366;
            }
            .modal-navigation {
                position: absolute;
                top: 50%;
                left: 0;
                right: 0;
                transform: translateY(-50%);
                display: flex;
                justify-content: space-between;
                pointer-events: none;
            }
            .modal-prev, .modal-next {
                background: rgba(255, 255, 255, 0.2);
                border: none;
                color: white;
                font-size: 24px;
                padding: 15px 20px;
                cursor: pointer;
                border-radius: 4px;
                transition: all 0.3s;
                pointer-events: all;
            }
            .modal-prev:hover, .modal-next:hover {
                background: rgba(37, 211, 102, 0.8);
            }
            @media (max-width: 768px) {
                .modal-close {
                    top: -40px;
                    font-size: 24px;
                }
                .modal-prev, .modal-next {
                    font-size: 20px;
                    padding: 10px 15px;
                }
            }
        `;
        document.head.appendChild(style);

        // Event listeners
        this.modal.querySelector('.modal-close').addEventListener('click', () => this.closeModal());
        this.modal.querySelector('.modal-overlay').addEventListener('click', () => this.closeModal());
        this.modal.querySelector('.modal-prev').addEventListener('click', () => this.navigateImage(-1));
        this.modal.querySelector('.modal-next').addEventListener('click', () => this.navigateImage(1));
        
        document.addEventListener('keydown', (e) => {
            if (!this.modal.classList.contains('active')) return;
            
            if (e.key === 'Escape') this.closeModal();
            if (e.key === 'ArrowLeft') this.navigateImage(-1);
            if (e.key === 'ArrowRight') this.navigateImage(1);
        });
    }

    openModal(img) {
        this.currentImage = img;
        this.modal.querySelector('.modal-image').src = img.src;
        this.modal.querySelector('.modal-image').alt = img.alt;
        this.modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    closeModal() {
        this.modal.classList.remove('active');
        document.body.style.overflow = '';
    }

    navigateImage(direction) {
        const currentGallery = this.currentImage.closest('.gallery');
        const images = Array.from(currentGallery.querySelectorAll('img'));
        const currentIndex = images.indexOf(this.currentImage);
        let newIndex = currentIndex + direction;

        if (newIndex < 0) newIndex = images.length - 1;
        if (newIndex >= images.length) newIndex = 0;

        this.openModal(images[newIndex]);
    }
}

// ===================================
// PRELOADER (OPCIONAL)
// ===================================

class Preloader {
    constructor() {
        this.init();
    }

    init() {
        window.addEventListener('load', () => {
            const preloader = $('#preloader');
            if (preloader) {
                preloader.style.opacity = '0';
                setTimeout(() => {
                    preloader.style.display = 'none';
                }, 300);
            }
        });
    }
}

// ===================================
// PERFORMANCE MONITORING
// ===================================

class PerformanceMonitor {
    constructor() {
        if ('PerformanceObserver' in window) {
            this.observeLCP();
            this.observeFID();
            this.observeCLS();
        }
    }

    observeLCP() {
        new PerformanceObserver((list) => {
            const entries = list.getEntries();
            const lastEntry = entries[entries.length - 1];
            console.log('LCP:', lastEntry.renderTime || lastEntry.loadTime);
        }).observe({ entryTypes: ['largest-contentful-paint'] });
    }

    observeFID() {
        new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
                console.log('FID:', entry.processingStart - entry.startTime);
            }
        }).observe({ entryTypes: ['first-input'] });
    }

    observeCLS() {
        let clsScore = 0;
        new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
                if (!entry.hadRecentInput) {
                    clsScore += entry.value;
                    console.log('CLS:', clsScore);
                }
            }
        }).observe({ entryTypes: ['layout-shift'] });
    }
}

// ===================================
// INICIALIZAÇÃO
// ===================================

document.addEventListener('DOMContentLoaded', () => {
    // Inicializar componentes
    new MobileMenu();
    new SmoothScroll();
    new HeaderScroll();
    new LazyImageLoader();
    new AnimateOnScroll();
    new ImageGallery();
    
    // Monitoramento de performance (apenas em desenvolvimento)
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
        new PerformanceMonitor();
    }

    // Log de inicialização
    console.log('%c✓ Stillus Hotel Website Loaded', 'color: #25D366; font-size: 16px; font-weight: bold;');
});

// Service Worker para PWA (opcional)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => console.log('SW registered:', registration))
            .catch(err => console.log('SW registration failed:', err));
    });
}

// ===================================
// EXPORTAR PARA USO EXTERNO (SE NECESSÁRIO)
// ===================================

window.StilusHotel = {
    version: '1.0.0',
    components: {
        MobileMenu,
        SmoothScroll,
        HeaderScroll,
        LazyImageLoader,
        AnimateOnScroll,
        ImageGallery
    }
};