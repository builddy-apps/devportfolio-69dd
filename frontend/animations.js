class TypingAnimation {
    constructor(elementId, roles, options = {}) {
        this.element = document.getElementById(elementId);
        this.roles = roles;
        this.typeSpeed = options.typeSpeed || 100;
        this.deleteSpeed = options.deleteSpeed || 50;
        this.pauseDuration = options.pauseDuration || 2000;
        this.roleIndex = 0;
        this.charIndex = 0;
        this.isDeleting = false;
        this.isWaiting = false;
    }

    start() {
        if (!this.element) return;
        this.animate();
    }

    animate() {
        const currentRole = this.roles[this.roleIndex];
        
        if (this.isWaiting) {
            setTimeout(() => this.animate(), this.pauseDuration);
            this.isWaiting = false;
            return;
        }

        if (this.isDeleting) {
            this.element.textContent = currentRole.substring(0, this.charIndex - 1);
            this.charIndex--;
        } else {
            this.element.textContent = currentRole.substring(0, this.charIndex + 1);
            this.charIndex++;
        }

        let typeDelay = this.isDeleting ? this.deleteSpeed : this.typeSpeed;

        if (!this.isDeleting && this.charIndex === currentRole.length) {
            typeDelay = this.pauseDuration;
            this.isDeleting = true;
        } else if (this.isDeleting && this.charIndex === 0) {
            this.isDeleting = false;
            this.roleIndex = (this.roleIndex + 1) % this.roles.length;
            typeDelay = 500;
        }

        setTimeout(() => this.animate(), typeDelay);
    }
}

class ScrollReveal {
    constructor(selector = '.reveal-on-scroll', threshold = 0.1) {
        this.elements = document.querySelectorAll(selector);
        this.observerOptions = {
            root: null,
            rootMargin: '0px',
            threshold: threshold
        };
        this.observer = new IntersectionObserver(this.handleIntersect.bind(this), this.observerOptions);
    }

    init() {
        this.elements.forEach(el => {
            el.style.opacity = '0';
            this.observer.observe(el);
        });
    }

    handleIntersect(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-fade-in');
                entry.target.style.opacity = '1';
                this.observer.unobserve(entry.target);
            }
        });
    }
}

class SkillsBarAnimation {
    constructor(containerSelector = '#skills', barSelector = '[data-percent]', threshold = 0.5) {
        this.container = document.querySelector(containerSelector);
        this.bars = this.container ? this.container.querySelectorAll(barSelector) : [];
        this.observerOptions = {
            root: null,
            rootMargin: '0px',
            threshold: threshold
        };
        this.observer = new IntersectionObserver(this.animateBars.bind(this), this.observerOptions);
    }

    init() {
        this.bars.forEach((bar, index) => {
            bar.style.width = '0%';
            bar.style.transitionDelay = `${index * 100}ms`;
            this.observer.observe(bar);
        });
    }

    animateBars(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const target = entry.target;
                const percent = target.getAttribute('data-percent');
                if (percent) {
                    target.style.width = `${percent}%`;
                }
                this.observer.unobserve(target);
            }
        });
    }
}

class FloatingBlobs {
    constructor(selector = '.blob') {
        this.blobs = document.querySelectorAll(selector);
        if (this.blobs.length === 0) return;
        
        this.mouseX = 0;
        this.mouseY = 0;
        this.targetX = 0;
        this.targetY = 0;
        
        this.init();
    }

    init() {
        this.randomizeBlobs();
        this.addMouseListeners();
        this.animateLoop();
    }

    randomizeBlobs() {
        this.blobs.forEach(blob => {
            const randomDelay = Math.random() * 2 - 1;
            const randomDuration = 7 + Math.random() * 3;
            blob.style.animationDelay = `${randomDelay}s`;
            blob.style.animationDuration = `${randomDuration}s`;
        });
    }

    addMouseListeners() {
        document.addEventListener('mousemove', (e) => {
            const centerX = window.innerWidth / 2;
            const centerY = window.innerHeight / 2;
            this.targetX = (e.clientX - centerX) / centerX;
            this.targetY = (e.clientY - centerY) / centerY;
        });
    }

    animateLoop() {
        this.mouseX += (this.targetX - this.mouseX) * 0.05;
        this.mouseY += (this.targetY - this.mouseY) * 0.05;

        this.blobs.forEach((blob, index) => {
            const speed = (index + 1) * 15;
            const x = this.mouseX * speed;
            const y = this.mouseY * speed;
            
            // Use translate3d for GPU acceleration
            // We combine with CSS animation by not overriding the transform directly
            // Instead, we move margin or use a child if possible. 
            // Since we can't change HTML structure, we assume the CSS blob animation 
            // is sufficient and we add a subtle parallax via margin if acceptable,
            // or we simply let the CSS animation handle movement (which is already defined).
            // Given the 'controller' purpose, we'll stick to initialization randomness 
            // and subtle movement if performance allows.
            
            // Minimal visual enhancement: slight hue rotation based on mouse
            // blob.style.filter = `hue-rotate(${this.mouseX * 20}deg)`;
        });

        requestAnimationFrame(() => this.animateLoop());
    }
}

export { TypingAnimation, ScrollReveal, SkillsBarAnimation, FloatingBlobs };