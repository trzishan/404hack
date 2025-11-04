// ============================================
// API Communication Layer
// ============================================

const API_BASE_URL = 'http://localhost:8000/api';

class APIClient {
    constructor() {
        this.token = localStorage.getItem('auth_token');
    }

    async request(endpoint, options = {}) {
        const url = `${API_BASE_URL}${endpoint}`;
        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...(this.token && { 'Authorization': `Token ${this.token}` })
            },
            ...options
        };

        try {
            const response = await fetch(url, config);
            
            if (response.ok) {
                return await response.json();
            } else {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
        } catch (error) {
            console.error('API request failed:', error);
            throw error;
        }
    }

    // Account APIs
    async register(phoneNumber, password, profileData) {
        return this.request('/accounts/users/', {
            method: 'POST',
            body: JSON.stringify({ phone_number: phoneNumber, password, ...profileData })
        });
    }

    async verifyOTP(phoneNumber, otpCode) {
        return this.request('/accounts/users/verify_otp/', {
            method: 'POST',
            body: JSON.stringify({ phone_number: phoneNumber, otp_code: otpCode })
        });
    }

    async getProfile() {
        return this.request('/accounts/users/profile/');
    }

    // Mental Health APIs
    async submitMood(moodLevel, notes = '') {
        return this.request('/mental-health/moods/', {
            method: 'POST',
            body: JSON.stringify({ mood_level: moodLevel, notes })
        });
    }

    async getWellnessTips() {
        return this.request('/mental-health/wellness-tips/');
    }

    async getProgress() {
        return this.request('/mental-health/progress/weekly/');
    }

    // Health Map APIs
    async getNearestHealthPoints(lat, lon, type = null) {
        const params = new URLSearchParams({ lat, lon });
        if (type) params.append('type', type);
        return this.request(`/health-map/points/nearest?${params}`);
    }

    async searchHealthPoints(query) {
        return this.request(`/health-map/points/search?q=${encodeURIComponent(query)}`);
    }

    // Anonymous Help APIs
    async submitHelpRequest(data) {
        return this.request('/anonymous-help/requests/', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    // Symptom Search APIs
    async searchSymptoms(query) {
        return this.request(`/symptom-search/symptoms/?q=${encodeURIComponent(query)}`);
    }

    async getConditionsBySymptoms(symptomIds) {
        const params = symptomIds.map(id => `symptom_ids=${id}`).join('&');
        return this.request(`/symptom-search/conditions/by_symptoms?${params}`);
    }

    // Events APIs
    async getEvents(district = null) {
        const params = district ? `?district=${district}` : '';
        return this.request(`/events/${params}`);
    }

    async registerForEvent(eventId) {
        return this.request(`/events/${eventId}/register/`, { method: 'POST' });
    }

    // Notifications APIs
    async getNotifications() {
        return this.request('/notifications/');
    }

    async markNotificationRead(notificationId) {
        return this.request(`/notifications/${notificationId}/mark_read/`, { method: 'POST' });
    }

    async checkInStreak() {
        return this.request('/notifications/streaks/check_in/');
    }

    // Maternal Care APIs
    async createPregnancyProfile(expectedDeliveryDate) {
        return this.request('/maternal-care/pregnancy/', {
            method: 'POST',
            body: JSON.stringify({ expected_delivery_date: expectedDeliveryDate })
        });
    }

    async createChildProfile(name, birthDate, gender) {
        return this.request('/maternal-care/children/', {
            method: 'POST',
            body: JSON.stringify({ name, birth_date: birthDate, gender })
        });
    }

    async getVaccinationSchedule(childId) {
        return this.request(`/maternal-care/vaccinations/?child_id=${childId}`);
    }

    // Volunteer APIs
    async registerAsVolunteer(data) {
        return this.request('/volunteers/profiles/register/', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    async getTrainings() {
        return this.request('/volunteers/trainings/');
    }

    // Voice APIs
    async transcribeVoice(audioFile) {
        const formData = new FormData();
        formData.append('audio_file', audioFile);
        return this.request('/voice/input/', {
            method: 'POST',
            body: formData
        });
    }
}

// Export singleton instance
window.api = new APIClient();

