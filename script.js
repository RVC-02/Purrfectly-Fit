// --- SPA Page Switching Logic ---

const navLinks = document.querySelectorAll('.nav-links a');
const pageSections = document.querySelectorAll('.page-section');
const heroBackground = document.getElementById('hero-background');
let progressChartInstance = null; 

// Function to handle showing the correct page content
function showPage(pageId) {
    // 1. Hide all pages and remove 'active' class from all links
    pageSections.forEach(section => {
        section.classList.remove('active');
    });

    navLinks.forEach(link => {
        link.classList.remove('nav-active');
    });

    // 2. Show the target page
    const targetSection = document.getElementById(pageId);
    if (targetSection) {
        targetSection.classList.add('active');
        // Do not scroll here if a specific detail scroll is coming next
    }

    // 3. Highlight the active link
    const activeLink = document.querySelector(`.nav-links a[href="#${pageId}"]`);
    if (activeLink) {
        activeLink.classList.add('nav-active');
    }
    
    // 4. Initialize Dashboard chart if the dashboard page is active
    if (pageId === 'dashboard') {
        initializeProgressChart();
    }
    
    // 5. Ensure we are scrolled to the top of the page transition
    if (window.location.hash.substring(1) !== pageId) {
        window.scrollTo({ top: 0 }); 
    }
}

// 4. Initial Load: Check the URL for a fragment (#page-id) or default to 'home'
function loadPageFromURL() {
    const hash = window.location.hash.substring(1); 
    const initialPage = hash || 'home'; 
    showPage(initialPage);
    updateHeroBackground();
}

// 5. Event Listeners for Navigation Links
navLinks.forEach(link => {
    link.addEventListener('click', function(e) {
        e.preventDefault(); 
        
        const targetId = this.getAttribute('href').substring(1);

        // Update the URL fragment and show the page
        window.history.pushState(null, null, `#${targetId}`);
        showPage(targetId);
    });
});

// Listener for the back/forward buttons in the browser
window.addEventListener('popstate', loadPageFromURL);

// Load the initial page on startup
document.addEventListener('DOMContentLoaded', loadPageFromURL);


// Update the scrollToTop function to also handle the "Home" content display
function scrollToTop() {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
    window.history.pushState(null, null, `#home`);
    showPage('home');
}

// --- Dynamic Hero Background Logic ---

function updateHeroBackground() {
    if (!heroBackground) return;

    // Use CSS classes to control the background image source based on theme
    if (document.body.classList.contains('light-mode')) {
        heroBackground.style.backgroundImage = `var(--hero-bg-light)`;
    } else {
        heroBackground.style.backgroundImage = `var(--hero-bg-dark)`;
    }
}

// --- Theme Toggle ---
const themeBtn = document.getElementById('theme-toggle');
const body = document.body;

themeBtn.addEventListener('click', () => {
    body.classList.toggle('light-mode');
    
    // Switch Icon
    const themeIcon = themeBtn.querySelector('i');
    if (body.classList.contains('light-mode')) {
        themeIcon.classList.remove('fa-moon');
        themeIcon.classList.add('fa-sun');
    } else {
        themeIcon.classList.remove('fa-sun');
        themeIcon.classList.add('fa-moon');
    }

    updateHeroBackground(); // Update image on theme change
    
    // Update chart colors if chart exists
    if (progressChartInstance) {
        updateChartColors();
        progressChartInstance.update();
    }
});


// --- Membership Detail Scroll/Link Handler ---
function scrollToDetail(id) {
    const element = document.getElementById(id);
    if (element) {
        // Scroll the element into view with an offset to account for sticky nav
        const offset = 80; // height of the fixed navigation bar
        const bodyRect = document.body.getBoundingClientRect().top;
        const elementRect = element.getBoundingClientRect().top;
        const elementPosition = elementRect - bodyRect;
        const offsetPosition = elementPosition - offset;

        window.scrollTo({
            top: offsetPosition,
            behavior: 'smooth'
        });
    }
}

// Handles "Learn More" click from HOME page
function handleLearnMore(detailId) {
    // 1. Switch to Membership page
    window.history.pushState(null, null, `#membership`);
    showPage('membership');
    
    // 2. Wait for the page transition, then scroll to the detail
    setTimeout(() => {
        scrollToDetail(detailId);
    }, 500); // Wait 500ms for opacity transition to finish
}

// Attach the global function to the window object so HTML can call it
window.scrollToDetail = scrollToDetail;
window.handleLearnMore = handleLearnMore;


// --- Dashboard Chart Logic (using Chart.js) ---

function getChartConfig() {
    const isDarkMode = !document.body.classList.contains('light-mode');
    const chartColor = isDarkMode ? 'rgba(0, 242, 255, 1)' : 'rgba(0, 123, 255, 1)';
    const gridColor = isDarkMode ? 'rgba(42, 46, 61, 0.5)' : 'rgba(221, 221, 221, 1)';
    const textColor = isDarkMode ? 'white' : 'black';
    const chartData = [85, 83.5, 83, 82, 80.5, 79, 78.5]; // Sample Data

    // Color-coded points based on weight change (simulated logic)
    const pointBorderColors = chartData.map((weight, index) => {
        if (index === 0) return chartColor;
        const prevWeight = chartData[index - 1];
        if (weight < prevWeight) return 'rgba(0, 255, 0, 1)'; // Green for loss
        if (weight > prevWeight) return 'rgba(255, 0, 0, 1)'; // Red for gain
        return 'rgba(255, 255, 0, 1)'; // Yellow for plateau
    });
    
    return {
        type: 'line',
        data: {
            labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6', 'Week 7'],
            datasets: [{
                label: 'Weight (kg)',
                data: chartData,
                borderColor: chartColor,
                backgroundColor: (context) => {
                    const chart = context.chart;
                    const {ctx, chartArea} = chart;
                    if (!chartArea) return;
                    
                    const gradient = ctx.createLinearGradient(0, chartArea.bottom, 0, chartArea.top);
                    gradient.addColorStop(0, isDarkMode ? 'rgba(0, 242, 255, 0.1)' : 'rgba(0, 123, 255, 0.1)');
                    gradient.addColorStop(1, isDarkMode ? 'rgba(0, 242, 255, 0.4)' : 'rgba(0, 123, 255, 0.4)');
                    return gradient;
                },
                tension: 0.4,
                borderWidth: 3,
                pointRadius: 5,
                pointBorderColor: pointBorderColors,
                pointBackgroundColor: pointBorderColors,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: false,
                    grid: { color: gridColor },
                    ticks: { color: textColor },
                    title: { display: true, text: 'Weight (kg)', color: textColor }
                },
                x: {
                    grid: { display: false },
                    ticks: { color: textColor }
                }
            },
            plugins: {
                legend: { labels: { color: textColor } },
                tooltip: { 
                    backgroundColor: chartColor, 
                    titleColor: isDarkMode ? '#000' : '#fff', 
                    bodyColor: isDarkMode ? '#000' : '#fff'
                }
            }
        }
    };
}

function initializeProgressChart() {
    const ctx = document.getElementById('progressChart');
    if (!ctx) return;

    if (progressChartInstance) {
        progressChartInstance.destroy();
    }
    
    progressChartInstance = new Chart(ctx, getChartConfig());
}

function updateChartColors() {
    if (!progressChartInstance) return;

    const config = getChartConfig();
    
    // Update dataset properties
    progressChartInstance.data.datasets[0].borderColor = config.data.datasets[0].borderColor;
    progressChartInstance.data.datasets[0].backgroundColor = config.data.datasets[0].backgroundColor;
    progressChartInstance.data.datasets[0].pointBorderColor = config.data.datasets[0].pointBorderColor;
    progressChartInstance.data.datasets[0].pointBackgroundColor = config.data.datasets[0].pointBackgroundColor;

    // Update scale/tick colors
    progressChartInstance.options.scales.y.grid.color = config.options.scales.y.grid.color;
    progressChartInstance.options.scales.y.ticks.color = config.options.scales.y.ticks.color;
    progressChartInstance.options.scales.y.title.color = config.options.scales.y.title.color;
    progressChartInstance.options.scales.x.ticks.color = config.options.scales.x.ticks.color;

    // Update legend/tooltip colors
    progressChartInstance.options.plugins.legend.labels.color = config.options.plugins.legend.labels.color;
    progressChartInstance.options.plugins.tooltip.backgroundColor = config.options.plugins.tooltip.backgroundColor;
    progressChartInstance.options.plugins.tooltip.titleColor = config.options.plugins.tooltip.titleColor;
    progressChartInstance.options.plugins.tooltip.bodyColor = config.options.plugins.tooltip.bodyColor;
}


// --- Community Tab Logic ---
document.querySelectorAll('.community-tabs .tab-btn').forEach(button => {
    button.addEventListener('click', function() {
        // 1. Remove active class from all buttons and content
        document.querySelectorAll('.community-tabs .tab-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('.community-content-wrapper .tab-content').forEach(content => content.classList.remove('active'));

        // 2. Add active class to the clicked button and corresponding content
        this.classList.add('active');
        const targetTab = this.getAttribute('data-tab');
        document.getElementById(targetTab).classList.add('active');
    });
});


// --- Modal Logic (Login/Signup/Forgot Password) ---
function openModal(modalId) {
    document.getElementById(modalId).style.display = 'flex';
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

function switchModal(currentId, targetId) {
    closeModal(currentId);
    openModal(targetId);
}

window.onclick = function(event) {
    if (event.target.classList.contains('modal')) {
        event.target.style.display = "none";
    }
}