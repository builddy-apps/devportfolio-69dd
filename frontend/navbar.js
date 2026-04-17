// DOM Elements
const navbar = document.getElementById('navbar');
const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const mobileMenu = document.getElementById('mobile-menu');
const navLinks = document.querySelectorAll('.nav-link');
const mobileNavLinks = mobileMenu?.querySelectorAll('a') || [];

// State
let lastScrollY = window.scrollY;
let isMobileMenuOpen = false;

// Navbar offset for fixed header (h-16 = 64px)
const NAVBAR_HEIGHT = 64;

// Smooth scroll with offset for fixed header
function setupSmoothScroll() {
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');
            if (href.startsWith('#')) {
                e.preventDefault();
                const targetId = href;
                const targetElement = document.querySelector(targetId);
                
                if (targetElement) {
                    const targetPosition = targetElement.offsetTop - NAVBAR_HEIGHT;
                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                    
                    if (isMobileMenuOpen) {
                        closeMobileMenu();
                    }
                }
            }
        });
    });
}

// Active link highlighting using Intersection Observer
function setupActiveLinkHighlighting() {
    const sections = document.querySelectorAll('section[id]');
    
    const observerOptions = {
        root: null,
        rootMargin: `-${NAVBAR_HEIGHT}px 0px -60% 0px`,
        threshold: 0
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const activeId = entry.target.getAttribute('id');
                
                navLinks.forEach(link => {
                    const linkHref = link.getAttribute('href');
                    if (linkHref === `#${activeId}`) {
                        link.classList.add('text-primary-500', 'bg-white/50', 'dark:bg-slate-800/50');
                        link.classList.remove('text-slate-600', 'dark:text-slate-400');
                    } else {
                        link.classList.remove('text-primary-500', 'bg-white/50', 'dark:bg-slate-800/50');
                        link.classList.add('text-slate-600', 'dark:text-slate-400');
                    }
                });
            }
        });
    }, observerOptions);
    
    sections.forEach(section => observer.observe(section));
}

// Smart hide/show on scroll direction
function setupScrollBehavior() {
    window.addEventListener('scroll', () => {
        const currentScrollY = window.scrollY;
        
        if (currentScrollY > NAVBAR_HEIGHT) {
            if (currentScrollY > lastScrollY && !isMobileMenuOpen) {
                navbar.style.transform = 'translateY(-100%)';
            } else {
                navbar.style.transform = 'translateY(0)';
            }
        } else {
            navbar.style.transform = 'translateY(0)';
        }
        
        // Apply glass effect when scrolled
        if (currentScrollY > 10) {
            navbar.querySelector('div:first-child')?.classList.add('glass', 'dark:glass-dark');
        } else {
            navbar.querySelector('div:first-child')?.classList.remove('glass', 'dark:glass-dark');
        }
        
        lastScrollY = currentScrollY;
    }, { passive: true });
}

// Open mobile menu with glassmorphism overlay
function openMobileMenu() {
    isMobileMenuOpen = true;
    mobileMenu.classList.remove('hidden');
    
    // Add staggered animations to links
    mobileNavLinks.forEach((link, index) => {
        link.style.opacity = '0';
        link.style.transform = 'translateX(-20px)';
        
        setTimeout(() => {
            link.style.transition = 'all 0.3s ease-out';
            link.style.opacity = '1';
            link.style.transform = 'translateX(0)';
        }, 50 + (index * 75));
    });
    
    // Update hamburger icon to X
    mobileMenuBtn.innerHTML = `
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
        </svg>
    `;
    
    // Prevent body scroll
    document.body.style.overflow = 'hidden';
}

// Close mobile menu
function closeMobileMenu() {
    isMobileMenuOpen = false;
    
    // Animate links out
    mobileNavLinks.forEach((link, index) => {
        setTimeout(() => {
            link.style.transition = 'all 0.2s ease-in';
            link.style.opacity = '0';
            link.style.transform = 'translateX(-20px)';
        }, index * 50);
    });
    
    setTimeout(() => {
        mobileMenu.classList.add('hidden');
    }, 200 + (mobileNavLinks.length * 50));
    
    // Reset hamburger icon
    mobileMenuBtn.innerHTML = `
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/>
        </svg>
    `;
    
    // Restore body scroll
    document.body.style.overflow = '';
}

// Setup mobile menu toggle
function setupMobileMenu() {
    if (!mobileMenuBtn || !mobileMenu) return;
    
    mobileMenuBtn.addEventListener('click', () => {
        if (isMobileMenuOpen) {
            closeMobileMenu();
        } else {
            openMobileMenu();
        }
    });
    
    // Close menu when clicking a link
    mobileNavLinks.forEach(link => {
        link.addEventListener('click', closeMobileMenu);
    });
    
    // Close menu on escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && isMobileMenuOpen) {
            closeMobileMenu();
        }
    });
    
    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
        if (isMobileMenuOpen && !navbar.contains(e.target)) {
            closeMobileMenu();
        }
    });
}

// Initialize navbar functionality
function initNavbar() {
    setupSmoothScroll();
    setupActiveLinkHighlighting();
    setupScrollBehavior();
    setupMobileMenu();
    
    // Set initial active link based on current scroll position
    setTimeout(() => {
        const currentScrollY = window.scrollY;
        const sections = document.querySelectorAll('section[id]');
        let activeSection = null;
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop - NAVBAR_HEIGHT - 20;
            if (currentScrollY >= sectionTop) {
                activeSection = section;
            }
        });
        
        if (activeSection) {
            const activeId = activeSection.getAttribute('id');
            navLinks.forEach(link => {
                const linkHref = link.getAttribute('href');
                if (linkHref === `#${activeId}`) {
                    link.classList.add('text-primary-500', 'bg-white/50', 'dark:bg-slate-800/50');
                    link.classList.remove('text-slate-600', 'dark:text-slate-400');
                }
            });
        }
    }, 100);
}

// Export functions for external use if needed
export { initNavbar, openMobileMenu, closeMobileMenu };

// Auto-initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initNavbar);
} else {
    initNavbar();
}