/**
 * User Dashboard Functionality
 * Handles all interactive elements of the User Dashboard
 */

document.addEventListener('DOMContentLoaded', function() {
    // Initialize dashboard components
    initDashboard();
    
    // Set up event listeners
    setupEventListeners();
    
    // Load initial data
    loadDashboardData();
});

// Initialize dashboard components
function initDashboard() {
    // Initialize charts if they exist
    initProgressChart();
    initWeightTrendChart();
    
    // Load motivational quote
    loadMotivationalQuote();
    
    // Update streak counter
    updateStreakCounter();
    
    // Load achievements
    loadAchievements();
}

// Set up event listeners
function setupEventListeners() {
    // Chart period toggles
    const periodToggles = document.querySelectorAll('.btn-chart-period');
    periodToggles.forEach(toggle => {
        toggle.addEventListener('click', function() {
            // Remove active class from all toggles in the same group
            const parent = this.closest('.chart-actions');
            parent.querySelectorAll('.btn-chart-period').forEach(btn => {
                btn.classList.remove('active');
            });
            
            // Add active class to clicked toggle
            this.classList.add('active');
            
            // Update the chart data based on selected period
            const chartId = this.closest('.chart-card').id;
            const period = this.dataset.period;
            
            if (chartId === 'progress-chart') {
                updateProgressChart(period);
            } else if (chartId === 'weight-trend-chart') {
                updateWeightTrendChart(period);
            }
        });
    });
    
    // Quick action buttons
    const quickActionBtns = document.querySelectorAll('.quick-action-btn');
    quickActionBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const action = this.dataset.action;
            handleQuickAction(action);
        });
    });
    
    // Refresh quote button
    const refreshQuoteBtn = document.querySelector('.btn-refresh-quote');
    if (refreshQuoteBtn) {
        refreshQuoteBtn.addEventListener('click', loadMotivationalQuote);
    }
    
    // Share buttons
    const shareBtns = document.querySelectorAll('.share-option');
    shareBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const platform = this.dataset.platform;
            shareProgress(platform);
        });
    });
    
    // Close modal buttons
    const closeModalBtns = document.querySelectorAll('.close-modal');
    closeModalBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const modal = this.closest('.modal');
            closeModal(modal);
        });
    });
    
    // Close modal when clicking outside content
    window.addEventListener('click', function(event) {
        if (event.target.classList.contains('modal')) {
            closeModal(event.target);
        }
    });
}
