// --- SPA Page Switching Logic ---
const navLinks=document.querySelectorAll(".nav-links a");
const pageSections=document.querySelectorAll(".page-section");
const heroBackground=document.getElementById("hero-background");
const footer=document.querySelector("footer");
let progressChartInstance=null;

// Function to handle showing the correct page content
function showPage(pageId) {

    // 1. Hide all pages and remove 'active' class from all links
    pageSections.forEach((section)=> {
            section.classList.remove("active");
            // Ensure error page is also hidden initially
            section.style.display="none";
        }

    );

    navLinks.forEach((link)=> {
            link.classList.remove("nav-active");
        }

    );
    // 2. Show the target page
    const targetSection=document.getElementById(pageId);

    if (targetSection) {
        targetSection.classList.add("active");
        // Set display to 'flex' only for error page centering, 'block' for others
        targetSection.style.display=pageId==="error-502"? "flex": "block";
    }

    // 3. Highlight the active link
    // Only highlight if it's a known navigation page (not an error page)
    const activeLink=document.querySelector(`.nav-links a[href="#${pageId}"]`);

    if (activeLink) {
        activeLink.classList.add("nav-active");
    }

    // 4. Control Footer Visibility based on pageId
    if (footer) {
        // Only show the footer if it's NOT the error page
        footer.style.display=pageId==="error-502"? "none": "block";
    }

    // 5. Initialize Dashboard chart if the dashboard page is active
    if (pageId==="dashboard") {
        initializeProgressChart();
    }

    // 6. Ensure we are scrolled to the top of the page transition
    if (window.location.hash.substring(1) !==pageId) {
        window.scrollTo( {
                top: 0
            }

        );
    }
}

// --- ERROR HANDLER FUNCTION ---
function showErrorPage(errorCode) {

    // 1. Force all page sections to be hidden
    pageSections.forEach((section)=> {
            section.classList.remove("active");
            section.style.display="none";
        }

    );

    // 2. Clear active nav links
    navLinks.forEach((link)=> {
            link.classList.remove("nav-active");
        }

    );
    // 3. Set URL hash to a generic error state (optional, but clean)
    window.history.pushState(null, null, `#error`);

    // 4. Hide the footer when the error page is active
    if (footer) {
        footer.style.display="none";
    }

// 5. Display the specific error page
    // Ensure there are NO spaces inside the ${} or around it
    const errorPageId = `error-${errorCode}`; 
    const errorSection = document.getElementById(errorPageId);

    if (errorSection) {
        // Set display to 'flex' to activate CSS centering
        errorSection.style.display = "flex";
        errorSection.classList.add("active");
        window.scrollTo({ top: 0 });
    } else {
        // Fallback if the ID is not found
        showPage("home");
        console.error(`ID ${errorPageId} not found in HTML`);
    }
}

// 6. Initial Load: Check the URL for a fragment (#page-id) or default to 'home'
function loadPageFromURL() {
    const hash=window.location.hash.substring(1);
    const initialPage=hash || "home";
    showPage(initialPage);
    updateHeroBackground();
}

// 7. Event Listeners for Navigation Links
navLinks.forEach((link)=> {
        link.addEventListener("click", function (e) {
                e.preventDefault();
                const targetId=this.getAttribute("href").substring(1);

                // Update the URL fragment and show the page
                window.history.pushState(null, null, `#$ {
                        targetId
                    }

                    `);
                showPage(targetId);
            }

        );
    }

);
// Listener for the back/forward buttons in the browser
window.addEventListener("popstate", loadPageFromURL);
// Load the initial page on startup
document.addEventListener("DOMContentLoaded", loadPageFromURL);

// Update the scrollToTop function to also handle the "Home" content display
function scrollToTop() {
    window.scrollTo( {
            top: 0,
            behavior: "smooth",
        }

    );
    window.history.pushState(null, null, `#home`);
    showPage("home");
}

// --- Dynamic Hero Background Logic ---
function updateHeroBackground() {
    if ( !heroBackground) return;

    // Use CSS classes to control the background image source based on theme
    if (document.body.classList.contains("light-mode")) {
        heroBackground.style.backgroundImage=`var(--hero-bg-light)`;
    }

    else {
        heroBackground.style.backgroundImage=`var(--hero-bg-dark)`;
    }
}

// --- Theme Toggle ---
const themeBtn=document.getElementById("theme-toggle");
const body=document.body;

themeBtn.addEventListener("click", ()=> {
        body.classList.toggle("light-mode");
        // Switch Icon
        const themeIcon=themeBtn.querySelector("i");

        if (body.classList.contains("light-mode")) {
            themeIcon.classList.remove("fa-moon");
            themeIcon.classList.add("fa-sun");
        }

        else {
            themeIcon.classList.remove("fa-sun");
            themeIcon.classList.add("fa-moon");
        }

        updateHeroBackground(); // Update image on theme change

        // Update chart colors if chart exists
        if (progressChartInstance) {
            updateChartColors();
            progressChartInstance.update();
        }
    }

);

// --- Membership Detail Scroll/Link Handler ---
function scrollToDetail(id) {
    const element=document.getElementById(id);

    if (element) {
        // Scroll the element into view with an offset to account for sticky nav
        const offset=80; // height of the fixed navigation bar
        const bodyRect=document.body.getBoundingClientRect().top;
        const elementRect=element.getBoundingClientRect().top;
        const elementPosition=elementRect - bodyRect;
        const offsetPosition=elementPosition - offset;

        window.scrollTo( {
                top: offsetPosition,
                behavior: "smooth",
            }

        );
    }
}

// Handles "Learn More" click from HOME page
function handleLearnMore(detailId) {
    // 1. Switch to Membership page
    window.history.pushState(null, null, `#membership`);
    showPage("membership");

    // 2. Wait for the page transition, then scroll to the detail
    setTimeout(()=> {
            scrollToDetail(detailId);
        }

        , 500); // Wait 500ms for opacity transition to finish
}

// Attach the global function to the window object so HTML can call it
window.scrollToDetail=scrollToDetail;
window.handleLearnMore=handleLearnMore;

// --- Dashboard Chart Logic (using Chart.js) ---
function getChartConfig() {
    const isDarkMode= !document.body.classList.contains("light-mode");
    const chartColor=isDarkMode ? "rgba(0, 242, 255, 1)"
    : "rgba(0, 123, 255, 1)";
    const gridColor=isDarkMode ? "rgba(42, 46, 61, 0.5)"
    : "rgba(221, 221, 221, 1)";
    const textColor=isDarkMode ? "white": "black";
    const chartData=[85,
    83.5,
    83,
    82,
    80.5,
    79,
    78.5]; // Sample Data

    // Color-coded points based on weight change (simulated logic)
    const pointBorderColors=chartData.map((weight, index)=> {
            if (index===0) return chartColor;
            const prevWeight=chartData[index - 1];
            if (weight < prevWeight) return "rgba(0, 255, 0, 1)"; // Green for loss
            if (weight > prevWeight) return "rgba(255, 0, 0, 1)"; // Red for gain
            return "rgba(255, 255, 0, 1)"; // Yellow for plateau
        }

    );

    return {

        type: "line",
        data: {

            labels: [ "Week 1",
            "Week 2",
            "Week 3",
            "Week 4",
            "Week 5",
            "Week 6",
            "Week 7",
            ],
            datasets: [ {

                label: "Weight (kg)",
                data: chartData,
                borderColor: chartColor,
                backgroundColor: (context)=> {
                    const chart=context.chart;

                    const {
                        ctx,
                        chartArea
                    }

                    =chart;
                    if ( !chartArea) return;
                    const gradient=ctx.createLinearGradient(0,
                        chartArea.bottom,
                        0,
                        chartArea.top);
                    gradient.addColorStop(0,
                        isDarkMode ? "rgba(0, 242, 255, 0.1)"
                        : "rgba(0, 123, 255, 0.1)"
                    );
                    gradient.addColorStop(1,
                        isDarkMode ? "rgba(0, 242, 255, 0.4)"
                        : "rgba(0, 123, 255, 0.4)"
                    );
                    return gradient;
                }

                ,
                tension: 0.4,
                borderWidth: 3,
                pointRadius: 5,
                pointBorderColor: pointBorderColors,
                pointBackgroundColor: pointBorderColors,
                fill: true,
            }

            ,
            ],
        }

        ,
        options: {

            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {

                    beginAtZero: false,
                    grid: {
                        color: gridColor
                    }

                    ,
                    ticks: {
                        color: textColor
                    }

                    ,
                    title: {
                        display: true,
                            text: "Weight (kg)",
                            color: textColor,
                    }

                    ,
                }

                ,
                x: {
                    grid: {
                        display: false
                    }

                    ,
                    ticks: {
                        color: textColor
                    }

                    ,
                }

                ,
            }

            ,
            plugins: {
                legend: {
                    labels: {
                        color: textColor
                    }
                }

                ,
                tooltip: {
                    backgroundColor: chartColor,
                        titleColor: isDarkMode ? "#000": "#fff",
                        bodyColor: isDarkMode ? "#000": "#fff",
                }

                ,
            }

            ,
        }

        ,
    }

    ;
}

function initializeProgressChart() {
    const ctx=document.getElementById("progressChart");
    if ( !ctx) return;

    if (progressChartInstance) {
        progressChartInstance.destroy();
    }

    progressChartInstance=new Chart(ctx, getChartConfig());
}

function updateChartColors() {
    if ( !progressChartInstance) return;
    const config=getChartConfig();
    // Update dataset properties
    progressChartInstance.data.datasets[0].borderColor=config.data.datasets[0].borderColor;
    progressChartInstance.data.datasets[0].backgroundColor=config.data.datasets[0].backgroundColor;
    progressChartInstance.data.datasets[0].pointBorderColor=config.data.datasets[0].pointBorderColor;
    progressChartInstance.data.datasets[0].pointBackgroundColor=config.data.datasets[0].pointBackgroundColor;
    // Update scale/tick colors
    progressChartInstance.options.scales.y.grid.color=config.options.scales.y.grid.color;
    progressChartInstance.options.scales.y.ticks.color=config.options.scales.y.ticks.color;
    progressChartInstance.options.scales.y.title.color=config.options.scales.y.title.color;
    progressChartInstance.options.scales.x.ticks.color=config.options.scales.x.ticks.color;
    // Update legend/tooltip colors
    progressChartInstance.options.plugins.legend.labels.color=config.options.plugins.legend.labels.color;
    progressChartInstance.options.plugins.tooltip.backgroundColor=config.options.plugins.tooltip.backgroundColor;
    progressChartInstance.options.plugins.tooltip.titleColor=config.options.plugins.tooltip.titleColor;
    progressChartInstance.options.plugins.tooltip.bodyColor=config.options.plugins.tooltip.bodyColor;
}

// --- Community Tab Logic ---
document.querySelectorAll(".community-tabs .tab-btn").forEach((button)=> {
        button.addEventListener("click", function () {
                // 1. Remove active class from all buttons and content
                document .querySelectorAll(".community-tabs .tab-btn") .forEach((btn)=> btn.classList.remove("active"));
                document .querySelectorAll(".community-content-wrapper .tab-content") .forEach((content)=> content.classList.remove("active"));
                // 2. Add active class to the clicked button and corresponding content
                this.classList.add("active");
                const targetTab=this.getAttribute("data-tab");
                document.getElementById(targetTab).classList.add("active");
            }

        );
    }

);

// --- Modal Logic (Login/Signup/Forgot Password/General) ---
function openModal(modalId) {
    document.getElementById(modalId).style.display="flex";
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display="none";
}

function switchModal(currentId, targetId) {
    closeModal(currentId);
    openModal(targetId);
}

window.onclick=function (event) {
    if (event.target.classList.contains("modal")) {
        event.target.style.display="none";
    }
}

;

/*--- Form Submission Handlers (Simulated) ---*/
function handleLoginSubmit() {
    // Closes the login modal and directs to a simulated server error
    closeModal("login-modal");
    showErrorPage("502");
}

function handleSignupSubmit() {
    // Closes signup modal and opens the login modal
    closeModal("signup-modal");
    openModal("login-modal");
}

function handleResetPasswordSubmit() {
    // Closes password reset modal and directs to a simulated server error
    closeModal("forgot-password-modal");
    showErrorPage("502");
}

function selectPlanAndLogin(planName) {
    // Closes the plan selection modal and opens the login modal
    closeModal("plan-select-modal");
    openModal("login-modal");

    console.log(`User attempted to select plan: $ {
            planName
        }

        . Redirecting to login.`);
}

function joinLeaderboardAndLogin() {
    // <-- NEW FUNCTION: Handles 'Join Now' click
    // 1. Close the leaderboard info modal
    closeModal('leaderboard-info-modal');
    // 2. Open the login modal
    openModal('login-modal');
}

function selectPlanAndLogin(planName) {
    // Closes the plan selection modal and opens the login modal
    closeModal("plan-select-modal");
    openModal("login-modal");

    console.log(`User attempted to select plan: $ {
            planName
        }

        . Redirecting to login.`);
}

function joinLeaderboardAndLogin() {
    // Handles 'Join Now' click
    closeModal('leaderboard-info-modal');
    openModal('login-modal');
}

function logSetAndLogin() {
    // <-- NEW FUNCTION: Handles 'Log Next Set' click
    // 1. Close the workout detail modal
    closeModal('workout-detail-modal');
    // 2. Open the login modal
    openModal('login-modal');
}

// --- DOMContentLoaded Listener for Tooltip Toggling (Must run after DOM loads) ---
document.addEventListener('DOMContentLoaded', ()=> {
        // Handle click on 'How points are earned?' text to toggle the tooltip
        const infoTrigger=document.querySelector('#leaderboard-info-modal .points-info-trigger');
        const tooltip=document.getElementById('points-tooltip');
        const modal=document.getElementById('leaderboard-info-modal');

        if (infoTrigger && tooltip && modal) {
            infoTrigger.addEventListener('click', function(e) {
                    // Prevent the click from propagating and closing the modal
                    e.stopPropagation();
                    // Toggle visibility
                    tooltip.style.display=tooltip.style.display==='block'? 'none' : 'block';
                }

            );

            // Add a listener to close the tooltip if the user clicks anywhere else in the modal
            modal.addEventListener('click', function(e) {

                    // Check if the tooltip is open and the click target is NOT the trigger/tooltip itself
                    if (tooltip.style.display==='block'&& !e.target.closest('.points-info-trigger') && !e.target.closest('.points-tooltip')) {
                        tooltip.style.display='none';
                    }
                }

            );
            // Listener for the internal close button (x) inside the tooltip
            const tooltipCloseBtn=tooltip.querySelector('.tooltip-close-btn');

            if (tooltipCloseBtn) {
                tooltipCloseBtn.addEventListener('click', function(e) {
                        e.stopPropagation(); // Stop click from propagating to the parent modal
                        tooltip.style.display='none';
                    }

                );
            }
        }
    }

);

/**
 * Changes the text of the "Share" action item to "Copied!" for feedback.
 * @param {HTMLElement} element - The <span> element that was clicked.
 */
function copyLinkFeedback(element) {
    // 1. Store the original text to revert later
    const originalText = 'Share';
    
    // 2. Locate the text node or the inner HTML content to change
    // Using innerHTML simplifies things, assuming the icon is the only other child
    const icon = element.querySelector('i');
    
    // If the element has children, clear and set the new text/icon
    if (icon) {
        // This is a simple way to change the text next to the icon
        element.innerHTML = '<i class="fas fa-check"></i> Copied!';
    } else {
        // Fallback for simpler structure
        element.textContent = 'Copied!';
    }
    
    // 3. (Optional but recommended) Simulate copying a URL to the clipboard
    // In a real application, you'd copy the post's URL here.
    const tempUrl = 'https://purrfectlyfit.com/post/123';
    navigator.clipboard.writeText(tempUrl).catch(() => {
        // Fail silently if clipboard access is denied
    });

    // 4. Revert the text back to "Share" after 2 seconds
    setTimeout(() => {
        if (icon) {
            // Revert icon and text
            element.innerHTML = `<i class="fas fa-share-alt"></i> ${originalText}`;
        } else {
            element.textContent = originalText;
        }
    }, 2000);
}

// 5. Attach the new function to the window object (at the end of script.js)
// Find the list of window. attachments near the bottom and add:
// window.copyLinkFeedback = copyLinkFeedback;

// --- End DOMContentLoaded Listener ---
// Global functions must be attached to the window object to be called from HTML
window.showPage=showPage;
window.showErrorPage=showErrorPage;
window.scrollToTop=scrollToTop;
window.openModal=openModal;
window.closeModal=closeModal;
window.switchModal=switchModal;
window.handleLoginSubmit=handleLoginSubmit;
window.handleSignupSubmit=handleSignupSubmit;
window.handleResetPasswordSubmit=handleResetPasswordSubmit;
window.selectPlanAndLogin=selectPlanAndLogin;
window.joinLeaderboardAndLogin=joinLeaderboardAndLogin;
window.logSetAndLogin=logSetAndLogin;
