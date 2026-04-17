// Project Showcase Module
(function() {
    // DOM Elements
    const projectsGrid = document.getElementById('projects-grid');
    const filterContainer = document.getElementById('filter-container');
    
    // State
    let allProjects = [];
    let currentCategory = 'all';
    let isLoading = false;

    // Extract unique categories from projects
    function getCategories(projects) {
        const categories = new Set(projects.map(p => p.category));
        return ['all', ...Array.from(categories).sort()];
    }

    // Create skeleton loading cards
    function renderSkeletons(count = 6) {
        let html = '';
        for (let i = 0; i < count; i++) {
            html += `
                <div class="group relative rounded-xl overflow-hidden bg-white dark:bg-slate-800 shadow-sm animate-pulse">
                    <div class="aspect-video bg-slate-200 dark:bg-slate-700"></div>
                    <div class="p-4 space-y-3">
                        <div class="h-6 bg-slate-200 dark:bg-slate-700 rounded w-3/4"></div>
                        <div class="h-4 bg-slate-200 dark:bg-slate-700 rounded w-full"></div>
                        <div class="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/2"></div>
                    </div>
                </div>
            `;
        }
        projectsGrid.innerHTML = html;
    }

    // Render project card
    function createProjectCard(project, index) {
        const featuredBadge = project.featured ? `
            <span class="absolute top-3 left-3 px-3 py-1 text-xs font-semibold text-white bg-primary-500 rounded-full shadow-md z-10">
                Featured
            </span>
        ` : '';

        return `
            <article class="group relative rounded-xl overflow-hidden bg-white dark:bg-slate-800 shadow-sm hover:shadow-xl hover:shadow-primary-500/10 transition-all duration-300 transform hover:scale-105 reveal-on-scroll" style="opacity: 0; animation-delay: ${index * 0.05}s">
                <div class="aspect-video overflow-hidden relative">
                    <img 
                        src="${project.image_url}" 
                        alt="${project.title}"
                        class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        loading="lazy"
                        onerror="this.src='https://via.placeholder.com/600x400?text=Project+Image'"
                    />
                    ${featuredBadge}
                    <div class="absolute inset-0 bg-gradient-to-t from-slate-900/95 via-slate-900/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-6">
                        <div class="flex gap-3">
                            ${project.demo_url ? `
                                <a href="${project.demo_url}" target="_blank" rel="noopener noreferrer" 
                                   class="px-5 py-2.5 text-sm font-medium text-white bg-primary-500 hover:bg-primary-600 rounded-lg shadow-lg transform hover:scale-105 active:scale-95 transition-all flex items-center gap-2">
                                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/>
                                    </svg>
                                    Demo
                                </a>
                            ` : ''}
                            ${project.github_url ? `
                                <a href="${project.github_url}" target="_blank" rel="noopener noreferrer"
                                   class="px-5 py-2.5 text-sm font-medium text-white bg-slate-700/90 hover:bg-slate-700 rounded-lg shadow-lg transform hover:scale-105 active:scale-95 transition-all flex items-center gap-2">
                                    <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                                        <path fill-rule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clip-rule="evenodd"/>
                                    </svg>
                                    Code
                                </a>
                            ` : ''}
                        </div>
                    </div>
                </div>
                <div class="p-5">
                    <div class="flex items-start justify-between gap-2 mb-2">
                        <h3 class="text-lg font-semibold text-slate-900 dark:text-white group-hover:text-primary-500 transition-colors line-clamp-1">
                            ${project.title}
                        </h3>
                        <span class="px-2.5 py-0.5 text-xs font-medium text-primary-600 bg-primary-50 dark:bg-primary-500/10 dark:text-primary-400 rounded-md shrink-0">
                            ${project.category}
                        </span>
                    </div>
                    <p class="text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
                        ${project.description}
                    </p>
                </div>
            </article>
        `;
    }

    // Render projects grid
    function renderProjects(projects) {
        if (projects.length === 0) {
            projectsGrid.innerHTML = `
                <div class="col-span-full flex flex-col items-center justify-center py-16 text-center">
                    <svg class="w-16 h-16 text-slate-300 dark:text-slate-700 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"/>
                    </svg>
                    <p class="text-slate-500 dark:text-slate-400 text-lg">No projects found</p>
                    <button onclick="filterProjects('all')" class="mt-4 px-5 py-2 text-sm font-medium text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300 transition-colors">
                        View all projects →
                    </button>
                </div>
            `;
            return;
        }

        let html = '';
        projects.forEach((project, index) => {
            html += createProjectCard(project, index);
        });
        projectsGrid.innerHTML = html;

        // Re-setup scroll reveal for new elements
        if (typeof setupScrollReveal === 'function') {
            setupScrollReveal();
        }
    }

    // Filter projects by category
    async function filterProjects(category) {
        if (isLoading || category === currentCategory) return;
        
        currentCategory = category;
        isLoading = true;
        
        // Update active filter button
        document.querySelectorAll('.filter-btn').forEach(btn => {
            const btnCategory = btn.dataset.category;
            if (btnCategory === category) {
                btn.classList.add('bg-primary-500', 'text-white', 'shadow-md');
                btn.classList.remove('bg-white', 'text-slate-600', 'dark:bg-slate-800', 'dark:text-slate-400', 'hover:bg-slate-100', 'dark:hover:bg-slate-700');
            } else {
                btn.classList.remove('bg-primary-500', 'text-white', 'shadow-md');
                btn.classList.add('bg-white', 'text-slate-600', 'dark:bg-slate-800', 'dark:text-slate-400', 'hover:bg-slate-100', 'dark:hover:bg-slate-700');
            }
        });

        // Show loading state
        renderSkeletons(6);

        // Simulate slight delay for smooth transition
        await new Promise(resolve => setTimeout(resolve, 200));

        const filteredProjects = category === 'all' 
            ? allProjects 
            : allProjects.filter(p => p.category === category);

        renderProjects(filteredProjects);
        isLoading = false;
    }

    // Load all projects from API
    async function loadProjects() {
        isLoading = true;
        renderSkeletons(6);

        try {
            allProjects = await fetchProjects();
            renderProjects(allProjects);
            
            // Update filter buttons with actual categories
            const categories = getCategories(allProjects);
            setupFilterButtons(categories);
        } catch (err) {
            console.error('Failed to load projects:', err);
            projectsGrid.innerHTML = `
                <div class="col-span-full flex flex-col items-center justify-center py-16 text-center">
                    <svg class="w-16 h-16 text-red-300 dark:text-red-900 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
                    </svg>
                    <p class="text-red-500 dark:text-red-400 text-lg">Failed to load projects</p>
                    <p class="text-slate-500 dark:text-slate-500 text-sm mt-2">${err.message}</p>
                    <button onclick="window.location.reload()" class="mt-4 px-5 py-2 text-sm font-medium text-white bg-primary-500 hover:bg-primary-600 rounded-lg transition-colors">
                        Try Again
                    </button>
                </div>
            `;
        } finally {
            isLoading = false;
        }
    }

    // Setup category filter buttons
    function setupFilterButtons(categories) {
        if (!filterContainer) return;

        filterContainer.innerHTML = categories.map(cat => `
            <button 
                data-category="${cat}"
                class="filter-btn px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                    cat === currentCategory 
                        ? 'bg-primary-500 text-white shadow-md' 
                        : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'
                }"
            >
                ${cat.charAt(0).toUpperCase() + cat.slice(1)}
            </button>
        `).join('');

        // Attach event listeners to new buttons
        filterContainer.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', () => filterProjects(btn.dataset.category));
        });
    }

    // Initialize module
    function init() {
        // Setup initial filter buttons
        const initialCategories = ['all', 'Web App', 'Productivity', 'Tool'];
        setupFilterButtons(initialCategories);
        loadProjects();
    }

    // Expose filterProjects globally
    window.filterProjects = filterProjects;

    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();