// Wait for DOM to load
document.addEventListener('DOMContentLoaded', function() {
    // Initialize the app
    initializeApp();
});

function initializeApp() {
    // Initialize navigation
    initNavigation();
    
    // Initialize charts
    initCharts();
    
    // Initialize modal
    initModal();
    
    // Initialize time range buttons
    initTimeRangeButtons();
    
    // Initialize notifications
    initNotifications();
    
    // Simulate real-time updates
    startRealTimeUpdates();
}

// Navigation functionality
function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    
    navItems.forEach(item => {
        item.addEventListener('click', function() {
            // Remove active class from all items
            navItems.forEach(nav => nav.classList.remove('active'));
            
            // Add active class to clicked item
            this.classList.add('active');
            
            // Update page title
            const pageName = this.querySelector('span').textContent;
            document.querySelector('.page-title').textContent = pageName;
            
            // Show notification
            showNotification(`Switched to ${pageName}`, 'info');
        });
    });
}

// Chart initialization
function initCharts() {
    // Portfolio Performance Chart
    const ctx = document.getElementById('portfolio-chart');
    if (ctx) {
        const chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: generateDateLabels(30),
                datasets: [{
                    label: 'Portfolio Value',
                    data: generateRandomData(30, 100000, 130000),
                    borderColor: '#4F46E5',
                    backgroundColor: 'rgba(79, 70, 229, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4,
                    pointRadius: 0,
                    pointHoverRadius: 6,
                    pointHoverBackgroundColor: '#4F46E5',
                    pointHoverBorderColor: '#fff',
                    pointHoverBorderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        mode: 'index',
                        intersect: false,
                        backgroundColor: 'rgba(30, 41, 59, 0.95)',
                        titleColor: '#F1F5F9',
                        bodyColor: '#94A3B8',
                        borderColor: '#334155',
                        borderWidth: 1,
                        padding: 12,
                        displayColors: false,
                        callbacks: {
                            label: function(context) {
                                return '$' + context.parsed.y.toLocaleString();
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        grid: {
                            display: false,
                            borderColor: '#334155'
                        },
                        ticks: {
                            color: '#64748B',
                            maxTicksLimit: 8
                        }
                    },
                    y: {
                        grid: {
                            color: 'rgba(51, 65, 85, 0.3)',
                            borderColor: '#334155'
                        },
                        ticks: {
                            color: '#64748B',
                            callback: function(value) {
                                return '$' + (value / 1000) + 'k';
                            }
                        }
                    }
                },
                interaction: {
                    mode: 'nearest',
                    axis: 'x',
                    intersect: false
                }
            }
        });
        
        // Store chart instance for updates
        window.portfolioChart = chart;
    }
    
    // Initialize sparklines
    initSparklines();
}

// Generate sparkline data
function initSparklines() {
    const sparklines = [
        { id: 'balance-sparkline', color: '#10B981' },
        { id: 'profit-sparkline', color: '#10B981' },
        { id: 'invested-sparkline', color: '#F59E0B' },
        { id: 'cash-sparkline', color: '#EF4444' }
    ];
    
    sparklines.forEach(sparkline => {
        const element = document.getElementById(sparkline.id);
        if (element) {
            // Create mini chart visualization
            const data = generateRandomData(20, 0, 100);
            const svg = createSparklineSVG(data, sparkline.color);
            element.innerHTML = svg;
        }
    });
}

// Create SVG sparkline
function createSparklineSVG(data, color) {
    const width = 100;
    const height = 40;
    const max = Math.max(...data);
    const min = Math.min(...data);
    const range = max - min;
    
    const points = data.map((value, index) => {
        const x = (index / (data.length - 1)) * width;
        const y = height - ((value - min) / range) * height;
        return `${x},${y}`;
    }).join(' ');
    
    return `
        <svg width="100%" height="${height}" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none">
            <polyline
                points="${points}"
                fill="none"
                stroke="${color}"
                stroke-width="2"
                opacity="0.8"
            />
            <polyline
                points="0,${height} ${points} ${width},${height}"
                fill="${color}"
                opacity="0.1"
            />
        </svg>
    `;
}

// Modal functionality
function initModal() {
    const modal = document.getElementById('transaction-modal');
    const addBtn = document.querySelector('.btn-primary');
    const closeBtn = document.querySelector('.modal-close');
    const cancelBtn = document.querySelector('.modal-cancel');
    const form = document.getElementById('transaction-form');
    
    // Open modal
    addBtn.addEventListener('click', function() {
        modal.classList.add('active');
    });
    
    // Close modal
    function closeModal() {
        modal.classList.remove('active');
        form.reset();
    }
    
    closeBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);
    
    // Close on outside click
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            closeModal();
        }
    });
    
    // Handle form submission
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const type = document.getElementById('transaction-type').value;
        const symbol = document.getElementById('stock-symbol').value;
        const quantity = document.getElementById('quantity').value;
        const price = document.getElementById('price').value;
        
        if (symbol && quantity && price) {
            // Add transaction to list
            addTransactionToList(type, symbol, quantity, price);
            
            // Show success notification
            showNotification(`Transaction added: ${type.toUpperCase()} ${quantity} shares of ${symbol}`, 'success');
            
            // Update stats
            updateStats();
            
            // Close modal
            closeModal();
        }
    });
}

// Add transaction to the list
function addTransactionToList(type, symbol, quantity, price) {
    const transactionList = document.querySelector('.transaction-list');
    const total = (quantity * price).toFixed(2);
    
    const newTransaction = document.createElement('div');
    newTransaction.className = 'transaction-item';
    newTransaction.style.animation = 'slideUp 0.3s ease';
    
    const iconClass = type === 'buy' ? 'buy' : 'sell';
    const amountClass = type === 'buy' ? 'positive' : 'negative';
    const amountPrefix = type === 'buy' ? '+' : '-';
    
    newTransaction.innerHTML = `
        <div class="transaction-icon ${iconClass}">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                <path d="${type === 'buy' ? 'M8 4l-4 4h3v4h2V8h3L8 4z' : 'M8 12l4-4h-3V4H7v4H4l4 4z'}"/>
            </svg>
        </div>
        <div class="transaction-details">
            <div class="transaction-title">${type === 'buy' ? 'Bought' : 'Sold'} ${symbol.toUpperCase()}</div>
            <div class="transaction-date">Just now</div>
        </div>
        <div class="transaction-amount ${amountClass}">${amountPrefix}$${total}</div>
    `;
    
    // Add to top of list
    transactionList.insertBefore(newTransaction, transactionList.firstChild);
    
    // Remove last item if list is too long
    if (transactionList.children.length > 5) {
        transactionList.removeChild(transactionList.lastChild);
    }
}

// Time range buttons
function initTimeRangeButtons() {
    const timeButtons = document.querySelectorAll('.time-btn');
    
    timeButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Remove active class from all buttons
            timeButtons.forEach(btn => btn.classList.remove('active'));
            
            // Add active class to clicked button
            this.classList.add('active');
            
            // Update chart data based on range
            const range = this.dataset.range;
            updateChartData(range);
            
            showNotification(`Chart updated to ${range} view`, 'info');
        });
    });
}

// Update chart data based on time range
function updateChartData(range) {
    if (!window.portfolioChart) return;
    
    const ranges = {
        '1D': 24,
        '1W': 7,
        '1M': 30,
        '3M': 90,
        '1Y': 365,
        'ALL': 730
    };
    
    const days = ranges[range] || 30;
    
    // Generate new data
    const newLabels = generateDateLabels(days);
    const newData = generateRandomData(days, 100000, 130000);
    
    // Update chart
    window.portfolioChart.data.labels = newLabels;
    window.portfolioChart.data.datasets[0].data = newData;
    window.portfolioChart.update('active');
}

// Notification system
function initNotifications() {
    const notificationBtn = document.querySelector('.notification-btn');
    
    notificationBtn.addEventListener('click', function() {
        showNotification('You have 3 new notifications', 'info');
        
        // Clear badge
        const badge = this.querySelector('.notification-badge');
        if (badge) {
            badge.style.display = 'none';
        }
    });
}

// Show notification
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#10B981' : type === 'error' ? '#EF4444' : '#4F46E5'};
        color: white;
        padding: 16px 24px;
        border-radius: 8px;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
        z-index: 10000;
        animation: slideInRight 0.3s ease;
        max-width: 400px;
    `;
    notification.textContent = message;
    
    // Add animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideInRight {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
    `;
    document.head.appendChild(style);
    
    // Add to body
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

// Real-time updates simulation
function startRealTimeUpdates() {
    // Update stock prices every 5 seconds
    setInterval(() => {
        updateStockPrices();
    }, 5000);
    
    // Update stats every 10 seconds
    setInterval(() => {
        updateStats();
    }, 10000);
}

// Update stock prices
function updateStockPrices() {
    const watchlistItems = document.querySelectorAll('.watchlist-item');
    
    watchlistItems.forEach(item => {
        const priceElement = item.querySelector('.price-value');
        const changeElement = item.querySelector('.price-change');
        
        if (priceElement && changeElement) {
            // Get current price
            const currentPrice = parseFloat(priceElement.textContent.replace('$', ''));
            
            // Generate random change (-3% to +3%)
            const changePercent = (Math.random() * 6 - 3);
            const newPrice = currentPrice * (1 + changePercent / 100);
            
            // Update price
            priceElement.textContent = '$' + newPrice.toFixed(2);
            
            // Update change
            changeElement.textContent = (changePercent >= 0 ? '+' : '') + changePercent.toFixed(2) + '%';
            changeElement.className = 'price-change ' + (changePercent >= 0 ? 'positive' : 'negative');
            
            // Add flash effect
            priceElement.style.animation = 'flash 0.5s';
            setTimeout(() => {
                priceElement.style.animation = '';
            }, 500);
        }
    });
}

// Update stats
function updateStats() {
    const statCards = document.querySelectorAll('.stat-card');
    
    statCards.forEach(card => {
        const valueElement = card.querySelector('.stat-value');
        const changeElement = card.querySelector('.stat-change');
        
        if (valueElement) {
            // Get current value
            const currentValue = parseFloat(valueElement.textContent.replace(/[$,]/g, ''));
            
            // Generate small random change
            const changePercent = (Math.random() * 2 - 1);
            const newValue = currentValue * (1 + changePercent / 100);
            
            // Update value with animation
            animateValue(valueElement, currentValue, newValue, 500);
            
            // Update change indicator
            if (changeElement) {
                const currentChange = parseFloat(changeElement.textContent);
                const newChange = currentChange + changePercent;
                changeElement.textContent = (newChange >= 0 ? '+' : '') + newChange.toFixed(1) + '%';
                changeElement.className = 'stat-change ' + 
                    (newChange > 0 ? 'positive' : newChange < 0 ? 'negative' : 'neutral');
            }
        }
    });
}

// Animate value change
function animateValue(element, start, end, duration) {
    const startTime = performance.now();
    const format = element.textContent.includes('$');
    
    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        const current = start + (end - start) * progress;
        element.textContent = format ? '$' + current.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : current.toFixed(2);
        
        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }
    
    requestAnimationFrame(update);
}

// Helper function to generate date labels
function generateDateLabels(days) {
    const labels = [];
    const today = new Date();
    
    for (let i = days - 1; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        
        if (days <= 30) {
            labels.push(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
        } else if (days <= 90) {
            if (i % 7 === 0) {
                labels.push(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
            } else {
                labels.push('');
            }
        } else {
            if (i % 30 === 0) {
                labels.push(date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }));
            } else {
                labels.push('');
            }
        }
    }
    
    return labels;
}

// Helper function to generate random data
function generateRandomData(count, min, max) {
    const data = [];
    let current = min + (max - min) / 2;
    
    for (let i = 0; i < count; i++) {
        const change = (Math.random() - 0.5) * (max - min) * 0.1;
        current = Math.max(min, Math.min(max, current + change));
        data.push(Math.round(current));
    }
    
    return data;
}

// Add CSS animation for flash effect
const flashStyle = document.createElement('style');
flashStyle.textContent = `
    @keyframes flash {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.5; }
    }
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(flashStyle);
