// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeExtension();
});

function initializeExtension() {
    loadSettings();
    setupEventListeners();
}

// Load user settings from storage
function loadSettings() {
    if (typeof chrome !== 'undefined' && chrome.storage) {
        chrome.storage.sync.get(['openInNewTab'], function(result) {
            const checkbox = document.getElementById('openInNewTab');
            if (checkbox) {
                checkbox.checked = result.openInNewTab || false;
            }
        });
    }
}

// Setup all event listeners
function setupEventListeners() {
    // Test button
    const testBtn = document.getElementById('testBtn');
    if (testBtn) {
        testBtn.addEventListener('click', function() {
            alert('Extension is working! Now try the search boxes.');
        });
    }

    // Settings toggle
    const checkbox = document.getElementById('openInNewTab');
    if (checkbox) {
        checkbox.addEventListener('change', function() {
            if (typeof chrome !== 'undefined' && chrome.storage) {
                chrome.storage.sync.set({
                    openInNewTab: this.checked
                });
            }
        });
    }

    // Search functionality
    setupSearchListeners();
    
    // Quick action buttons
    setupActionButtons();
    
    // Card clicks
    setupCardClicks();
}

function setupSearchListeners() {
    const searchInputs = document.querySelectorAll('.search-input');
    const searchButtons = document.querySelectorAll('.search-btn');
    
    searchInputs.forEach(function(input) {
        input.addEventListener('keydown', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                handleSearch(this);
            }
        });
    });
    
    searchButtons.forEach(function(button) {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            const input = this.previousElementSibling;
            handleSearch(input);
        });
    });
}

function setupActionButtons() {
    const actionButtons = document.querySelectorAll('.action-btn');
    actionButtons.forEach(function(button) {
        button.addEventListener('click', function(e) {
            e.stopPropagation();
            const card = this.closest('.platform-card');
            if (card) {
                const url = card.getAttribute('data-url');
                openPlatform(url);
            }
        });
    });
}

function setupCardClicks() {
    const platformCards = document.querySelectorAll('.platform-card');
    platformCards.forEach(function(card) {
        card.addEventListener('click', function(e) {
            // Don't trigger if clicking on input or button
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'BUTTON') {
                return;
            }
            const url = this.getAttribute('data-url');
            openPlatform(url);
        });
    });
}

// Open platform in full page
function openPlatform(url) {
    if (!url) return;
    
    const checkbox = document.getElementById('openInNewTab');
    const openInNewTab = checkbox ? checkbox.checked : false;
    
    if (openInNewTab) {
        // Try to open in new tab
        if (typeof chrome !== 'undefined' && chrome.tabs && chrome.tabs.create) {
            chrome.tabs.create({ url: url });
        } else {
            // Fallback
            window.open(url, '_blank');
        }
    } else {
        // Open in current tab
        window.location.href = url;
    }
}

// Handle search functionality
function handleSearch(input) {
    if (!input) return;
    
    const query = input.value.trim();
    const card = input.closest('.platform-card');
    if (!card) return;
    
    const platform = input.getAttribute('data-platform');
    const baseUrl = card.getAttribute('data-url');
    
    if (query && platform) {
        const searchUrl = buildSearchUrl(platform, query, baseUrl);
        openPlatformWithQuery(searchUrl, platform, query);
    } else {
        // If no query, just open the platform
        openPlatform(baseUrl);
    }
}

// Simplified approach focusing on what works
function openPlatformWithQuery(url, platform, query) {
    const checkbox = document.getElementById('openInNewTab');
    const openInNewTab = checkbox ? checkbox.checked : false;
    
    // Show a brief notification about what's happening
    showSearchNotification(query, platform);
    
    if (openInNewTab) {
        if (typeof chrome !== 'undefined' && chrome.tabs && chrome.tabs.create) {
            chrome.tabs.create({ url: url });
        } else {
            window.open(url, '_blank');
        }
    } else {
        window.location.href = url;
    }
}

// Show notification about the search
function showSearchNotification(query, platform) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #007bff;
        color: white;
        padding: 12px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        z-index: 10000;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        font-size: 14px;
        max-width: 300px;
        animation: slideIn 0.3s ease;
    `;
    
    const platformName = platform.charAt(0).toUpperCase() + platform.slice(1);
    
    if (platform === 'perplexity') {
        notification.innerHTML = `
            <strong>🚀 Searching ${platformName}</strong><br>
            "${query}"
        `;
        notification.style.background = '#28a745';
    } else {
        notification.innerHTML = `
            <strong>🔍 Opening ${platformName}</strong><br>
            "${query}"<br>
            <small>Query ready to search!</small>
        `;
    }
    
    // Add animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
    `;
    document.head.appendChild(style);
    
    document.body.appendChild(notification);
    
    // Remove notification after 3 seconds
    setTimeout(function() {
        if (notification.parentNode) {
            notification.style.animation = 'slideIn 0.3s ease reverse';
            setTimeout(function() {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }
    }, 3000);
}



// Build search URL for each platform - focusing on what works
function buildSearchUrl(platform, query, baseUrl) {
    const encodedQuery = encodeURIComponent(query);
    
    switch (platform) {
        case 'chatgpt':
            // ChatGPT: Try the URL parameter approach (sometimes works)
            return `https://chatgpt.com/?q=${encodedQuery}`;
            
        case 'perplexity':
            // Perplexity: This works perfectly!
            return `https://www.perplexity.ai/search?q=${encodedQuery}`;
            
        case 'gemini':
            // Gemini: Try URL parameter (limited success)
            return `https://gemini.google.com/app?q=${encodedQuery}`;
            
        case 'claude':
            // Claude: URL parameters don't work reliably, but try anyway
            return `https://claude.ai/chat?q=${encodedQuery}`;
            
        default:
            return baseUrl;
    }
}

// Handle keyboard shortcuts
document.addEventListener('keydown', function(e) {
    // Ctrl/Cmd + 1-4 to open specific platforms
    if ((e.ctrlKey || e.metaKey) && e.key >= '1' && e.key <= '4') {
        e.preventDefault();
        const index = parseInt(e.key) - 1;
        const platforms = document.querySelectorAll('.platform-card');
        if (platforms[index]) {
            const url = platforms[index].getAttribute('data-url');
            openPlatform(url);
        }
    }
    
    // ESC to clear focused input
    if (e.key === 'Escape') {
        const focusedInput = document.activeElement;
        if (focusedInput && focusedInput.classList.contains('search-input')) {
            focusedInput.blur();
        }
    }
});

// Auto-focus first search input when page loads
window.addEventListener('load', function() {
    const firstInput = document.querySelector('.search-input');
    if (firstInput) {
        setTimeout(function() {
            firstInput.focus();
        }, 100);
    }
});