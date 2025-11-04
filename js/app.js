// ============================================
// Healthcare Companion - Main App Logic
// ============================================

class HealthcareApp {
    constructor() {
        this.currentSection = 'home';
        this.checkAuth();
        this.init();
    }

    checkAuth() {
        const isLoggedIn = localStorage.getItem('isLoggedIn');
        if (!isLoggedIn || isLoggedIn !== 'true') {
            window.location.href = 'index.html';
        }
    }

    init() {
        this.bindNavigation();
        this.bindMoodButtons();
        this.bindHelpForm();
        this.bindLogout();
        this.loadOfflineData();
    }
    
    bindLogout() {
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                if (confirm('আপনি কি লগআউট করতে চান?')) {
                    localStorage.removeItem('isLoggedIn');
                    localStorage.removeItem('userPhone');
                    localStorage.removeItem('userAddress');
                    window.location.href = 'index.html';
                }
            });
        }
    }

    // Navigation
    bindNavigation() {
        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const sectionId = link.getAttribute('href').substring(1);
                this.showSection(sectionId);
            });
        });

        // Quick action navigation
        const actionCards = document.querySelectorAll('.action-card');
        actionCards.forEach(card => {
            card.addEventListener('click', (e) => {
                e.preventDefault();
                const href = card.getAttribute('href').substring(1);
                this.showSection(href);
            });
        });
    }

    showSection(sectionId) {
        // Hide all sections
        document.querySelectorAll('.section').forEach(section => {
            section.classList.remove('active');
        });

        // Show selected section
        const targetSection = document.getElementById(sectionId);
        if (targetSection) {
            targetSection.classList.add('active');
        }

        // Update nav links
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${sectionId}`) {
                link.classList.add('active');
            }
        });

        // Load section-specific data
        this.loadSectionData(sectionId);
    }

    // Mood buttons
    bindMoodButtons() {
        const moodButtons = document.querySelectorAll('.mood-btn');
        moodButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                moodButtons.forEach(b => b.classList.remove('selected'));
                btn.classList.add('selected');
                
                const moodLevel = btn.getAttribute('data-mood');
                this.submitMood(moodLevel);
            });
        });
    }

    async submitMood(moodLevel) {
        try {
            const response = await fetch('/api/mental-health/moods/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    mood_level: moodLevel,
                    notes: ''
                })
            });

            if (response.ok) {
                const data = await response.json();
                this.showNotification('আপনার অনুভূতি সংরক্ষিত হয়েছে!');
                this.loadWellnessTips();
            }
        } catch (error) {
            console.error('Error submitting mood:', error);
            // Store offline
            this.storeOffline('moods', { mood_level: moodLevel });
        }
    }

    async loadWellnessTips() {
        try {
            const response = await fetch('/api/mental-health/wellness-tips/');
            if (response.ok) {
                const tips = await response.json();
                this.displayTips(tips);
            }
        } catch (error) {
            console.error('Error loading tips:', error);
        }
    }

    displayTips(tips) {
        const tipsList = document.getElementById('tipsList');
        if (!tipsList) return;

        tipsList.innerHTML = '';
        tips.slice(0, 3).forEach(tip => {
            const tipCard = document.createElement('div');
            tipCard.className = 'tip-card';
            tipCard.innerHTML = `
                <h4>${tip.title}</h4>
                <p>${tip.content}</p>
            `;
            tipsList.appendChild(tipCard);
        });
    }

    // Help form
    bindHelpForm() {
        const helpForm = document.getElementById('helpForm');
        if (helpForm) {
            helpForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                await this.submitHelpRequest();
            });
        }
    }

    async submitHelpRequest() {
        const form = document.getElementById('helpForm');
        const formData = new FormData(form);

        const data = {
            request_type: document.getElementById('requestType').value,
            title: document.getElementById('helpTitle').value,
            description: document.getElementById('helpDescription').value,
            priority: document.querySelector('input[name="priority"]:checked').value,
            anonymous_contact: true
        };

        try {
            const response = await fetch('/api/anonymous-help/requests/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data)
            });

            if (response.ok) {
                this.showNotification('আপনার অনুরোধ জমা দেওয়া হয়েছে। ৪৮ ঘন্টার মধ্যে উত্তর পাবেন।');
                form.reset();
            }
        } catch (error) {
            console.error('Error submitting help request:', error);
            this.showNotification('অফলাইন। নেটওয়ার্ক ফিরলে স্বয়ংক্রিয়ভাবে জমা হবে।');
            this.storeOffline('help_requests', data);
        }
    }

    // Section-specific data loading
    loadSectionData(sectionId) {
        switch (sectionId) {
            case 'mental-health':
                this.loadWellnessTips();
                this.loadProgressChart();
                break;
            case 'map':
                this.loadHealthMap();
                break;
            case 'profile':
                this.loadProfile();
                break;
        }
    }

    async loadProgressChart() {
        // Draw simple progress chart
        const canvas = document.getElementById('progressCanvas');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Sample data
        const data = [3, 4, 3, 4, 5, 4, 3];
        const barWidth = canvas.width / data.length;
        const maxValue = 5;

        data.forEach((value, index) => {
            const barHeight = (value / maxValue) * canvas.height * 0.8;
            const x = index * barWidth;
            const y = canvas.height - barHeight;

            ctx.fillStyle = '#4B9560';
            ctx.fillRect(x, y, barWidth - 5, barHeight);
        });
    }

    async loadHealthMap() {
        // Initialize map
        const mapContainer = document.getElementById('healthMap');
        if (!mapContainer) return;

        // Placeholder for map initialization
        mapContainer.innerHTML = `
            <div style="display: flex; align-items: center; justify-content: center; height: 100%; background: #f0f0f0; border-radius: 12px;">
                <p>মানচিত্র লোড হচ্ছে...</p>
            </div>
        `;
    }

    async loadProfile() {
        const profileInfo = document.getElementById('profileInfo');
        if (!profileInfo) return;

        try {
            const response = await fetch('/api/accounts/users/profile/');
            if (response.ok) {
                const user = await response.json();
                profileInfo.innerHTML = `
                    <div class="profile-card">
                        <h3>${user.full_name || 'ব্যবহারকারী'}</h3>
                        <p>${user.phone_number}</p>
                        <p>${user.district}</p>
                    </div>
                `;
            }
        } catch (error) {
            console.error('Error loading profile:', error);
        }
    }

    // Offline support
    loadOfflineData() {
        const offlineData = localStorage.getItem('offline_queue');
        if (offlineData) {
            const queue = JSON.parse(offlineData);
            if (queue.length > 0) {
                this.showNotification(`${queue.length} টি আইটেম অফলাইনে আছে`);
            }
        }
    }

    storeOffline(type, data) {
        const offlineData = localStorage.getItem('offline_queue');
        let queue = offlineData ? JSON.parse(offlineData) : [];
        queue.push({ type, data, timestamp: Date.now() });
        localStorage.setItem('offline_queue', JSON.stringify(queue));
    }

    // Utility
    showNotification(message) {
        // Simple notification
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            bottom: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: #4B9560;
            color: white;
            padding: 15px 25px;
            border-radius: 8px;
            box-shadow: 0 4px 6px rgba(0,0,0,0.2);
            z-index: 10000;
        `;
        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.remove();
        }, 3000);
    }
}

// Initialize app on load
document.addEventListener('DOMContentLoaded', () => {
    window.app = new HealthcareApp();
});

