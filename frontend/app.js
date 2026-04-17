// Global State
const state = {
    theme: localStorage.getItem('theme') || 'system',
    currentCategory: 'all'
};

// DOM Elements
const toastEl = document.getElementById('toast');
const toastMsgEl = document.getElementById('toast-msg');
const toastIconEl = document.getElementById('toast-icon');

// Dark Mode Management
function initTheme() {
    if (state.theme === 'dark' || (state.theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        document.documentElement.classList.add('dark');
    } else {
        document.documentElement.classList.remove('dark');
    }
}

function toggleDark() {
    const isDark = document.documentElement.classList.toggle('dark');
    state.theme = isDark ? 'dark' : 'light';
    localStorage.setItem('theme', state.theme);
}

// Toast Notification System
let toastTimeout;

function showToast(message, type = 'success') {
    if (!toastEl || !toastMsgEl || !toastIconEl) return;

    toastMsgEl.textContent = message;

    // Update icon and colors based on type
    if (type === 'success') {
        toastIconEl.innerHTML = '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>';
        toastEl.querySelector('div').className = 'flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-lg animate-slide-up';
    } else if (type === 'error') {
        toastIconEl.innerHTML = '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>';
        toastEl.querySelector('div').className = 'flex items-center gap-3 px-4 py-3 rounded-xl bg-red-600 text-white shadow-lg animate-slide-up';
    }

    toastEl.classList.remove('hidden');

    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
        toastEl.classList.add('hidden');
    }, 4000);
}

// API Helper Functions
async function fetchProjects(category = null) {
    try {
        const url = category ? `/api/projects?category=${encodeURIComponent(category)}` : '/api/projects';
        const res = await fetch(url);
        
        if (!res.ok) {
            const errorData = await res.json();
            throw new Error(errorData.error || 'Failed to fetch projects');
        }
        
        const data = await res.json();
        return data.success ? data.data : [];
    } catch (err) {
        console.error('Error fetching projects:', err);
        showToast(err.message, 'error');
        return [];
    }
}

async function submitContact(formData) {
    try {
        const res = await fetch('/api/contact', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        });

        const data = await res.json();

        if (!res.ok) {
            throw new Error(data.error || 'Failed to send message');
        }

        if (data.success) {
            showToast('Message sent successfully!', 'success');
            return true;
        } else {
            throw new Error(data.error || 'Unknown error occurred');
        }
    } catch (err) {
        console.error('Contact form error:', err);
        showToast(err.message, 'error');
        return false;
    }
}

// Scroll Reveal Animation Setup
function setupScrollReveal() {
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Add fade-in animation class
                entry.target.classList.add('animate-fade-in');
                // Ensure opacity becomes 1 if it was set by stagger classes
                entry.target.style.opacity = '1';
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll('.reveal-on-scroll').forEach(el => {
        // Check if element has initial opacity from stagger classes
        if (el.style.opacity === '0' || getComputedStyle(el).opacity === '0') {
            // Keep opacity 0 until animation starts
        } else {
            el.style.opacity = '1';
        }
        observer.observe(el);
    });
}

// App Initialization
function init() {
    // Initialize Theme
    initTheme();

    // Setup Scroll Reveal
    setupScrollReveal();

    // Setup Contact Form
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const submitBtn = contactForm.querySelector('button[type="submit"]');
            const submitText = document.getElementById('submit-text');
            const submitSpinner = document.getElementById('submit-spinner');
            const errorMsg = document.getElementById('contact-error');

            // Clear previous errors
            if (errorMsg) errorMsg.classList.add('hidden');

            // Validate
            const name = contactForm.name.value.trim();
            const email = contactForm.email.value.trim();
            const subject = contactForm.subject.value.trim();
            const message = contactForm.message.value.trim();

            if (!name || name.length < 2) {
                if (errorMsg) { errorMsg.textContent = 'Name must be at least 2 characters'; errorMsg.classList.remove('hidden'); }
                return;
            }

            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!email || !emailRegex.test(email)) {
                if (errorMsg) { errorMsg.textContent = 'Please enter a valid email address'; errorMsg.classList.remove('hidden'); }
                return;
            }

            if (!message || message.length < 10) {
                if (errorMsg) { errorMsg.textContent = 'Message must be at least 10 characters'; errorMsg.classList.remove('hidden'); }
                return;
            }

            // Show loading state
            submitBtn.disabled = true;
            if (submitText) submitText.textContent = 'Sending...';
            if (submitSpinner) submitSpinner.classList.remove('hidden');

            // Submit
            const success = await submitContact({ name, email, subject, message });

            // Reset form on success
            if (success) {
                contactForm.reset();
            }

            // Reset button state
            submitBtn.disabled = false;
            if (submitText) submitText.textContent = 'Send Message';
            if (submitSpinner) submitSpinner.classList.add('hidden');
        });
    }
}

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}