// Accessibility Features Implementation

class AccessibilityManager {
    constructor() {
        this.textSize = 1;
        this.highContrast = false;
        this.speechEnabled = false;
        this.speechInstance = null;
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.loadPreferences();
        this.checkScreenReader();
    }
    
    setupEventListeners() {
        // Text size controls
        document.getElementById('increaseText').addEventListener('click', () => this.adjustTextSize(0.1));
        document.getElementById('decreaseText').addEventListener('click', () => this.adjustTextSize(-0.1));
        
        // High contrast toggle
        document.getElementById('highContrast').addEventListener('click', () => this.toggleHighContrast());
        
        // Text-to-speech
        document.getElementById('readPage').addEventListener('click', () => this.readPageAloud());
        
        // Keyboard navigation
        document.addEventListener('keydown', (e) => this.handleKeyboardNavigation(e));
        
        // Focus management
        this.setupFocusManagement();
    }
    
    loadPreferences() {
        const savedSize = localStorage.getItem('textSize');
        const savedContrast = localStorage.getItem('highContrast');
        
        if (savedSize) {
            this.textSize = parseFloat(savedSize);
            this.applyTextSize();
        }
        
        if (savedContrast === 'true') {
            this.highContrast = true;
            document.body.classList.add('high-contrast');
        }
    }
    
    savePreferences() {
        localStorage.setItem('textSize', this.textSize.toString());
        localStorage.setItem('highContrast', this.highContrast.toString());
    }
    
    adjustTextSize(change) {
        this.textSize = Math.max(0.8, Math.min(2, this.textSize + change));
        this.applyTextSize();
        this.savePreferences();
    }
    
    applyTextSize() {
        document.documentElement.style.fontSize = `${this.textSize * 16}px`;
    }
    
    toggleHighContrast() {
        this.highContrast = !this.highContrast;
        document.body.classList.toggle('high-contrast', this.highContrast);
        this.savePreferences();
        
        const message = this.highContrast ? 
            'High contrast mode enabled' : 'High contrast mode disabled';
        this.showAccessibilityNotification(message);
    }
    
    checkScreenReader() {
        // Check if user is likely using a screen reader
        const isScreenReader = 
            window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
            document.documentElement.getAttribute('aria-hidden') === 'true';
        
        if (isScreenReader) {
            this.enhanceScreenReaderSupport();
        }
    }
    
    enhanceScreenReaderSupport() {
        // Add ARIA labels where needed
        this.addAriaLabels();
        
        // Improve focus indicators
        this.enhanceFocusIndicators();
        
        // Announce dynamic content changes
        this.setupLiveRegions();
    }
    
    addAriaLabels() {
        // Add labels to interactive elements
        const buttons = document.querySelectorAll('button');
        buttons.forEach(button => {
            if (!button.getAttribute('aria-label') && !button.textContent.trim()) {
                const icon = button.querySelector('i');
                if (icon) {
                    const iconType = icon.className.match(/fa-([\w-]+)/);
                    if (iconType) {
                        button.setAttribute('aria-label', iconType[1].replace('-', ' '));
                    }
                }
            }
        });
    }
    
    enhanceFocusIndicators() {
        const style = document.createElement('style');
        style.textContent = `
            *:focus {
                outline: 3px solid #005A9C !important;
                outline-offset: 2px !important;
            }
            
            .focus-visible {
                box-shadow: 0 0 0 3px rgba(0, 90, 156, 0.5) !important;
            }
        `;
        document.head.appendChild(style);
    }
    
    setupLiveRegions() {
        // Create live region for announcements
        const liveRegion = document.createElement('div');
        liveRegion.id = 'a11y-announcements';
        liveRegion.setAttribute('aria-live', 'polite');
        liveRegion.setAttribute('aria-atomic', 'true');
        liveRegion.style.cssText = `
            position: absolute;
            width: 1px;
            height: 1px;
            padding: 0;
            margin: -1px;
            overflow: hidden;
            clip: rect(0, 0, 0, 0);
            white-space: nowrap;
            border: 0;
        `;
        document.body.appendChild(liveRegion);
        
        this.liveRegion = liveRegion;
    }
    
    announce(message) {
        if (this.liveRegion) {
            this.liveRegion.textContent = message;
            
            // Clear after announcement
            setTimeout(() => {
                this.liveRegion.textContent = '';
            }, 1000);
        }
    }
    
    readPageAloud() {
        if (this.speechEnabled && this.speechInstance) {
            this.speechInstance.cancel();
            this.speechEnabled = false;
            this.showAccessibilityNotification('Speech stopped');
            return;
        }
        
        if ('speechSynthesis' in window) {
            const speech = new SpeechSynthesisUtterance();
            const pageTitle = document.title;
            const mainContent = document.querySelector('main').textContent;
            
            speech.text = `${pageTitle}. ${mainContent.substring(0, 5000)}`;
            speech.rate = 1;
            speech.pitch = 1;
            speech.volume = 1;
            
            speech.onstart = () => {
                this.speechEnabled = true;
                this.speechInstance = speech;
                this.showAccessibilityNotification('Reading page aloud');
            };
            
            speech.onend = () => {
                this.speechEnabled = false;
                this.speechInstance = null;
            };
            
            speechSynthesis.speak(speech);
        } else {
            this.showAccessibilityNotification('Text-to-speech is not supported in your browser');
        }
    }
    
    handleKeyboardNavigation(e) {
        // Skip navigation for form elements
        if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) {
            return;
        }
        
        switch(e.key) {
            case 'Tab':
                this.handleTabNavigation(e);
                break;
            case 'Escape':
                this.closeAllModals();
                break;
            case 'ArrowLeft':
            case 'ArrowRight':
                this.navigateSections(e.key);
                break;
            case ' ':
            case 'Enter':
                this.activateFocusedElement(e);
                break;
        }
    }
    
    handleTabNavigation(e) {
        // Ensure focus stays within modal when open
        const openModal = document.querySelector('.modal.active');
        if (openModal) {
            const focusableElements = openModal.querySelectorAll(
                'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
            );
            
            if (focusableElements.length === 0) return;
            
            const firstElement = focusableElements[0];
            const lastElement = focusableElements[focusableElements.length - 1];
            
            if (e.shiftKey && document.activeElement === firstElement) {
                lastElement.focus();
                e.preventDefault();
            } else if (!e.shiftKey && document.activeElement === lastElement) {
                firstElement.focus();
                e.preventDefault();
            }
        }
    }
    
    navigateSections(direction) {
        const sections = Array.from(document.querySelectorAll('.section'));
        const currentIndex = sections.findIndex(section => section.classList.contains('active'));
        
        if (currentIndex === -1) return;
        
        let newIndex;
        if (direction === 'ArrowRight') {
            newIndex = (currentIndex + 1) % sections.length;
        } else {
            newIndex = (currentIndex - 1 + sections.length) % sections.length;
        }
        
        const sectionId = sections[newIndex].id;
        showSection(sectionId);
        this.announce(`Navigated to ${sectionId.replace('_', ' ')} section`);
    }
    
    activateFocusedElement(e) {
        const focused = document.activeElement;
        
        if (focused.tagName === 'BUTTON' || focused.tagName === 'A') {
            e.preventDefault();
            focused.click();
        }
    }
    
    closeAllModals() {
        document.querySelectorAll('.modal.active').forEach(modal => {
            modal.classList.remove('active');
        });
        this.announce('All modals closed');
    }
    
    setupFocusManagement() {
        // Trap focus in modals
        document.addEventListener('focusin', (e) => {
            const openModal = document.querySelector('.modal.active');
            if (openModal && !openModal.contains(e.target)) {
                const focusable = openModal.querySelector(
                    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
                );
                if (focusable) focusable.focus();
            }
        });
    }
    
    showAccessibilityNotification(message) {
        // Create notification
        const notification = document.createElement('div');
        notification.className = 'accessibility-notification';
        notification.setAttribute('aria-live', 'polite');
        notification.textContent = message;
        
        notification.style.cssText = `
            position: fixed;
            bottom: 80px;
            right: 20px;
            background: #333;
            color: white;
            padding: 10px 20px;
            border-radius: 5px;
            z-index: 10000;
            font-size: 14px;
            animation: fadeInOut 3s ease;
        `;
        
        // Add animation
        const style = document.createElement('style');
        style.textContent = `
            @keyframes fadeInOut {
                0% { opacity: 0; transform: translateY(10px); }
                10% { opacity: 1; transform: translateY(0); }
                90% { opacity: 1; transform: translateY(0); }
                100% { opacity: 0; transform: translateY(10px); }
            }
        `;
        document.head.appendChild(style);
        
        document.body.appendChild(notification);
        
        // Remove after animation
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 3000);
    }
}

// Initialize accessibility manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.a11yManager = new AccessibilityManager();
    
    // Add skip to main content link
    const skipLink = document.createElement('a');
    skipLink.href = '#main-content';
    skipLink.className = 'skip-to-content';
    skipLink.textContent = 'Skip to main content';
    
    skipLink.style.cssText = `
        position: absolute;
        top: -40px;
        left: 0;
        background: #005A9C;
        color: white;
        padding: 8px;
        z-index: 10000;
        text-decoration: none;
    `;
    
    skipLink.addEventListener('focus', function() {
        this.style.top = '0';
    });
    
    skipLink.addEventListener('blur', function() {
        this.style.top = '-40px';
    });
    
    document.body.insertBefore(skipLink, document.body.firstChild);
    
    // Update main content id
    document.querySelector('main').id = 'main-content';
});