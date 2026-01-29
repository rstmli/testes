// Enterprise Fruit Management System
// Professional JavaScript Implementation

class FruitManagementSystem {
    constructor() {
        this.apiBaseUrl = 'http://localhost:8080';
        this.cache = new Map();
        this.isLoading = false;
        
        this.initializeElements();
        this.bindEvents();
        this.loadInitialData();
    }
    
    initializeElements() {
        this.elements = {
            form: document.getElementById('addFruitForm'),
            input: document.getElementById('fruitInput'),
            message: document.getElementById('message'),
            container: document.getElementById('fruitsContainer'),
            refreshBtn: document.getElementById('refreshBtn'),
            totalCounter: document.getElementById('totalFruits')
        };
    }
    
    bindEvents() {
        // Form submission
        this.elements.form.addEventListener('submit', (e) => this.handleFormSubmit(e));
        
        // Refresh button
        this.elements.refreshBtn.addEventListener('click', () => this.handleRefresh());
        
        // Input validation
        this.elements.input.addEventListener('input', (e) => this.handleInputChange(e));
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboardShortcuts(e));
    }
    
    async loadInitialData() {
        await this.loadFruits();
    }
    
    async handleFormSubmit(event) {
        event.preventDefault();
        
        const fruitName = this.elements.input.value.trim();
        
        if (!this.validateInput(fruitName)) {
            return;
        }
        
        await this.addFruit(fruitName);
    }
    
    validateInput(value) {
        if (!value) {
            this.showMessage('Please enter a fruit name', 'error');
            return false;
        }
        
        if (value.length < 2) {
            this.showMessage('Fruit name must be at least 2 characters', 'error');
            return false;
        }
        
        if (value.length > 50) {
            this.showMessage('Fruit name must be less than 50 characters', 'error');
            return false;
        }
        
        return true;
    }
    
    async addFruit(fruitName) {
        if (this.isLoading) return;
        
        this.setLoadingState(true);
        
        try {
            const formData = new FormData();
            formData.append('fruit', fruitName);
            
            const response = await fetch(`${this.apiBaseUrl}/add-fruit`, {
                method: 'POST',
                body: formData,
                headers: {
                    'Accept': 'text/plain'
                }
            });
            
            if (response.ok) {
                const result = await response.text();
                this.showMessage(result, 'success');
                this.elements.input.value = '';
                this.clearCache();
                await this.loadFruits();
                this.trackAnalytics('fruit_added', { fruit: fruitName });
            } else {
                throw new Error(`Server error: ${response.status}`);
            }
        } catch (error) {
            console.error('Error adding fruit:', error);
            this.showMessage('Failed to add fruit. Please try again.', 'error');
        } finally {
            this.setLoadingState(false);
        }
    }
    
    async loadFruits() {
        if (this.isLoading) return;
        
        // Check cache first
        const cacheKey = 'fruits_list';
        const cachedData = this.cache.get(cacheKey);
        
        if (cachedData && Date.now() - cachedData.timestamp < 30000) { // 30 second cache
            this.displayFruits(cachedData.data);
            return;
        }
        
        this.setLoadingState(true);
        this.showLoadingState();
        
        try {
            const response = await fetch(`${this.apiBaseUrl}/get-fruit`, {
                method: 'GET',
                headers: {
                    'Accept': 'application/json',
                    'Cache-Control': 'no-cache'
                }
            });
            
            if (response.ok) {
                const fruits = await response.json();
                
                // Cache the result
                this.cache.set(cacheKey, {
                    data: fruits,
                    timestamp: Date.now()
                });
                
                this.displayFruits(fruits);
                this.updateStats(fruits);
            } else {
                throw new Error(`Server error: ${response.status}`);
            }
        } catch (error) {
            console.error('Error loading fruits:', error);
            this.showErrorState();
        } finally {
            this.setLoadingState(false);
        }
    }
    
    displayFruits(fruits) {
        if (!Array.isArray(fruits) || fruits.length === 0) {
            this.showEmptyState();
            return;
        }
        
        const grid = document.createElement('div');
        grid.className = 'inventory-grid';
        
        fruits.forEach((fruit, index) => {
            const item = this.createFruitItem(fruit, index);
            grid.appendChild(item);
        });
        
        this.elements.container.innerHTML = '';
        this.elements.container.appendChild(grid);
    }
    
    createFruitItem(fruit, index) {
        const item = document.createElement('div');
        item.className = 'inventory-item';
        item.style.animationDelay = `${index * 0.1}s`;
        
        const fruitData = this.getFruitData(fruit);
        
        item.innerHTML = `
            <div class="item-header">
                <div class="item-icon" style="background: ${fruitData.gradient}">
                    ${fruitData.emoji}
                </div>
                <div class="item-actions">
                    <button class="action-btn" title="Edit" onclick="fruitApp.editFruit('${this.escapeHtml(fruit)}')">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                        </svg>
                    </button>
                    <button class="action-btn delete-btn" title="Delete" onclick="fruitApp.deleteFruit('${this.escapeHtml(fruit)}')">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="3,6 5,6 21,6"/>
                            <path d="M19,6v14a2,2 0 0,1 -2,2H7a2,2 0 0,1 -2,-2V6m3,0V4a2,2 0 0,1 2,-2h4a2,2 0 0,1 2,2v2"/>
                        </svg>
                    </button>
                </div>
            </div>
            <div class="item-content">
                <div class="item-name">${this.escapeHtml(fruit)}</div>
                <div class="item-category">${fruitData.category}</div>
                <div class="item-stats">
                    <div class="stat-item">
                        <span class="stat-label">Added</span>
                        <span class="stat-value">${this.getTimeAgo()}</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">Status</span>
                        <span class="stat-badge ${fruitData.status}">${fruitData.statusText}</span>
                    </div>
                </div>
            </div>
            <div class="item-footer">
                <div class="popularity-bar">
                    <div class="popularity-fill" style="width: ${fruitData.popularity}%"></div>
                </div>
                <span class="popularity-text">${fruitData.popularity}% Popular</span>
            </div>
        `;
        
        // Add enhanced hover effects
        item.addEventListener('mouseenter', () => {
            item.style.transform = 'translateY(-8px) scale(1.03)';
            item.style.boxShadow = '0 20px 40px rgba(0,0,0,0.15)';
        });
        
        item.addEventListener('mouseleave', () => {
            item.style.transform = 'translateY(0) scale(1)';
            item.style.boxShadow = '';
        });
        
        return item;
    }
    
    getFruitData(fruitName) {
        const fruitDatabase = {
            'alma': { 
                emoji: '🍎', 
                gradient: 'linear-gradient(135deg, #ff6b6b, #ee5a24)',
                category: 'Tree Fruit',
                status: 'fresh',
                statusText: 'Fresh',
                popularity: 95
            },
            'banan': { 
                emoji: '🍌', 
                gradient: 'linear-gradient(135deg, #feca57, #ff9ff3)',
                category: 'Tropical',
                status: 'fresh',
                statusText: 'Fresh',
                popularity: 88
            },
            'portağal': { 
                emoji: '🍊', 
                gradient: 'linear-gradient(135deg, #ff9500, #ff6348)',
                category: 'Citrus',
                status: 'fresh',
                statusText: 'Fresh',
                popularity: 92
            },
            'üzüm': { 
                emoji: '🍇', 
                gradient: 'linear-gradient(135deg, #a55eea, #8b5cf6)',
                category: 'Berry',
                status: 'premium',
                statusText: 'Premium',
                popularity: 78
            },
            'armud': { 
                emoji: '🍐', 
                gradient: 'linear-gradient(135deg, #26de81, #20bf6b)',
                category: 'Tree Fruit',
                status: 'fresh',
                statusText: 'Fresh',
                popularity: 73
            },
            'şaftalı': { 
                emoji: '🍑', 
                gradient: 'linear-gradient(135deg, #fd79a8, #e84393)',
                category: 'Stone Fruit',
                status: 'seasonal',
                statusText: 'Seasonal',
                popularity: 85
            },
            'gilas': { 
                emoji: '🍒', 
                gradient: 'linear-gradient(135deg, #e17055, #d63031)',
                category: 'Stone Fruit',
                status: 'premium',
                statusText: 'Premium',
                popularity: 90
            },
            'çiyələk': { 
                emoji: '🍓', 
                gradient: 'linear-gradient(135deg, #fd79a8, #fdcb6e)',
                category: 'Berry',
                status: 'fresh',
                statusText: 'Fresh',
                popularity: 96
            },
            'kivi': { 
                emoji: '🥝', 
                gradient: 'linear-gradient(135deg, #00b894, #00cec9)',
                category: 'Exotic',
                status: 'fresh',
                statusText: 'Fresh',
                popularity: 67
            },
            'ananas': { 
                emoji: '🍍', 
                gradient: 'linear-gradient(135deg, #fdcb6e, #e17055)',
                category: 'Tropical',
                status: 'exotic',
                statusText: 'Exotic',
                popularity: 82
            },
            'mango': { 
                emoji: '🥭', 
                gradient: 'linear-gradient(135deg, #ffeaa7, #fab1a0)',
                category: 'Tropical',
                status: 'exotic',
                statusText: 'Exotic',
                popularity: 89
            },
            'avokado': { 
                emoji: '🥑', 
                gradient: 'linear-gradient(135deg, #00b894, #55a3ff)',
                category: 'Exotic',
                status: 'premium',
                statusText: 'Premium',
                popularity: 75
            }
        };
        
        const normalizedName = fruitName.toLowerCase().trim();
        const fruitData = fruitDatabase[normalizedName];
        
        if (fruitData) {
            return fruitData;
        }
        
        // Default data for unknown fruits
        const defaultEmojis = ['🍎', '🍊', '🍌', '🍇', '🍓', '🥝', '🍑', '🍒'];
        const defaultGradients = [
            'linear-gradient(135deg, #667eea, #764ba2)',
            'linear-gradient(135deg, #f093fb, #f5576c)',
            'linear-gradient(135deg, #4facfe, #00f2fe)',
            'linear-gradient(135deg, #43e97b, #38f9d7)',
            'linear-gradient(135deg, #fa709a, #fee140)',
            'linear-gradient(135deg, #a8edea, #fed6e3)',
            'linear-gradient(135deg, #ff9a9e, #fecfef)',
            'linear-gradient(135deg, #ffecd2, #fcb69f)'
        ];
        
        const randomIndex = Math.abs(this.hashCode(normalizedName)) % defaultEmojis.length;
        
        return {
            emoji: defaultEmojis[randomIndex],
            gradient: defaultGradients[randomIndex],
            category: 'General',
            status: 'fresh',
            statusText: 'Fresh',
            popularity: Math.floor(Math.random() * 30) + 60 // 60-90%
        };
    }
    
    hashCode(str) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // Convert to 32bit integer
        }
        return hash;
    }
    
    getTimeAgo() {
        const timeOptions = ['2 min ago', '5 min ago', '1 hour ago', '3 hours ago', 'Today', 'Yesterday'];
        return timeOptions[Math.floor(Math.random() * timeOptions.length)];
    }
    
    editFruit(fruitName) {
        // Edit functionality - could open a modal
        console.log(`Editing fruit: ${fruitName}`);
        this.showMessage(`Edit functionality for "${fruitName}" - Coming soon!`, 'success');
    }
    
    deleteFruit(fruitName) {
        // Delete functionality - would call delete API
        if (confirm(`Are you sure you want to delete "${fruitName}"?`)) {
            console.log(`Deleting fruit: ${fruitName}`);
            this.showMessage(`Delete functionality for "${fruitName}" - Coming soon!`, 'success');
        }
    }
    
    showLoadingState() {
        this.elements.container.innerHTML = `
            <div class="loading-state">
                <div class="spinner"></div>
                <p>Loading inventory...</p>
            </div>
        `;
    }
    
    showEmptyState() {
        this.elements.container.innerHTML = `
            <div class="empty-state">
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <path d="M20 7h-9"/>
                    <path d="M14 17H5"/>
                    <circle cx="17" cy="17" r="3"/>
                    <circle cx="7" cy="7" r="3"/>
                </svg>
                <h3>No items in inventory</h3>
                <p>Add your first fruit to get started</p>
            </div>
        `;
    }
    
    showErrorState() {
        this.elements.container.innerHTML = `
            <div class="empty-state">
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <circle cx="12" cy="12" r="10"/>
                    <line x1="12" y1="8" x2="12" y2="12"/>
                    <line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
                <h3>Failed to load inventory</h3>
                <p>Please check your connection and try again</p>
            </div>
        `;
    }
    
    updateStats(fruits) {
        const total = Array.isArray(fruits) ? fruits.length : 0;
        
        // Animate counter
        this.animateCounter(this.elements.totalCounter, total);
    }
    
    animateCounter(element, target) {
        const current = parseInt(element.textContent) || 0;
        const increment = target > current ? 1 : -1;
        const duration = 1000;
        const steps = Math.abs(target - current);
        const stepDuration = duration / steps;
        
        if (steps === 0) return;
        
        let currentValue = current;
        const timer = setInterval(() => {
            currentValue += increment;
            element.textContent = currentValue;
            
            if (currentValue === target) {
                clearInterval(timer);
            }
        }, stepDuration);
    }
    
    showMessage(text, type = 'success') {
        const message = this.elements.message;
        message.textContent = text;
        message.className = `alert ${type}`;
        message.style.display = 'block';
        
        // Auto-hide after 5 seconds
        setTimeout(() => {
            message.style.display = 'none';
        }, 5000);
        
        // Add entrance animation
        message.style.opacity = '0';
        message.style.transform = 'translateY(-10px)';
        
        requestAnimationFrame(() => {
            message.style.transition = 'all 0.3s ease';
            message.style.opacity = '1';
            message.style.transform = 'translateY(0)';
        });
    }
    
    handleInputChange(event) {
        const value = event.target.value.trim();
        const submitBtn = this.elements.form.querySelector('.btn-primary');
        
        // Real-time validation feedback
        if (value.length === 0) {
            submitBtn.style.opacity = '0.6';
            submitBtn.disabled = true;
        } else if (value.length < 2) {
            submitBtn.style.opacity = '0.8';
            submitBtn.disabled = false;
        } else {
            submitBtn.style.opacity = '1';
            submitBtn.disabled = false;
        }
    }
    
    async handleRefresh() {
        const refreshIcon = this.elements.refreshBtn.querySelector('svg');
        
        // Add spinning animation
        refreshIcon.style.animation = 'spin 1s linear infinite';
        
        this.clearCache();
        await this.loadFruits();
        
        // Remove spinning animation
        setTimeout(() => {
            refreshIcon.style.animation = '';
        }, 500);
    }
    
    handleKeyboardShortcuts(event) {
        // Ctrl/Cmd + R for refresh
        if ((event.ctrlKey || event.metaKey) && event.key === 'r') {
            event.preventDefault();
            this.handleRefresh();
        }
        
        // Escape to clear input
        if (event.key === 'Escape') {
            this.elements.input.value = '';
            this.elements.input.blur();
        }
        
        // Ctrl/Cmd + Enter to submit form
        if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
            event.preventDefault();
            this.elements.form.dispatchEvent(new Event('submit'));
        }
    }
    
    setLoadingState(loading) {
        this.isLoading = loading;
        const submitBtn = this.elements.form.querySelector('.btn-primary');
        
        if (loading) {
            submitBtn.disabled = true;
            submitBtn.style.opacity = '0.6';
        } else {
            submitBtn.disabled = false;
            submitBtn.style.opacity = '1';
        }
    }
    
    clearCache() {
        this.cache.clear();
    }
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    trackAnalytics(event, data) {
        // Analytics tracking for business intelligence
        console.log(`Analytics: ${event}`, data);
        
        // In production, this would send to analytics service
        // Example: gtag('event', event, data);
    }
}

// Performance monitoring
class PerformanceMonitor {
    constructor() {
        this.metrics = {
            loadTime: 0,
            apiCalls: 0,
            errors: 0
        };
        
        this.startTime = performance.now();
        this.monitorPerformance();
    }
    
    monitorPerformance() {
        // Monitor page load performance
        window.addEventListener('load', () => {
            this.metrics.loadTime = performance.now() - this.startTime;
            console.log(`Page loaded in ${this.metrics.loadTime.toFixed(2)}ms`);
        });
        
        // Monitor API calls
        const originalFetch = window.fetch;
        window.fetch = (...args) => {
            this.metrics.apiCalls++;
            return originalFetch.apply(window, args);
        };
        
        // Monitor errors
        window.addEventListener('error', (event) => {
            this.metrics.errors++;
            console.error('Application error:', event.error);
        });
    }
    
    getMetrics() {
        return { ...this.metrics };
    }
}

// Initialize application when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    // Initialize performance monitoring
    const performanceMonitor = new PerformanceMonitor();
    
    // Initialize main application
    const app = new FruitManagementSystem();
    
    // Make app globally available for debugging
    window.fruitApp = app;
    window.performanceMonitor = performanceMonitor;
    
    // Service worker registration for PWA capabilities
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('ServiceWorker registered:', registration);
            })
            .catch(error => {
                console.log('ServiceWorker registration failed:', error);
            });
    }
});

// Utility functions for enhanced UX
const Utils = {
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },
    
    throttle(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },
    
    formatDate(date) {
        return new Intl.DateTimeFormat('az-AZ', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }).format(date);
    }
};

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { FruitManagementSystem, PerformanceMonitor, Utils };
}