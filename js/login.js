// ============================================
// Login Page Script
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    initLanguageToggle();
    initTabSwitching();
    initForms();
    initCascadingSelects();
});

// BDAPIs Base URL
const BDAPIS_URL = 'https://bdapis.com/api/v1.2';

// Cascading Selects with BDAPIs
async function initCascadingSelects() {
    const divisionSelect = document.getElementById('divisionSelect');
    const districtSelect = document.getElementById('districtSelect');
    const upazilaSelect = document.getElementById('upazilaSelect');
    const unionSelect = document.getElementById('unionSelect');
    
    if (!divisionSelect) return;
    
    // Load divisions on page load
    try {
        divisionSelect.innerHTML = '<option value="">লোড হচ্ছে... / Loading...</option>';
        const response = await fetch(`${BDAPIS_URL}/divisions`);
        const data = await response.json();
        
        if (data.success && data.data) {
            divisionSelect.innerHTML = '<option value="">সিলেক্ট করুন / Select</option>';
            data.data.forEach(division => {
                const option = document.createElement('option');
                option.value = division.division;
                option.textContent = division.division;
                divisionSelect.appendChild(option);
            });
        }
    } catch (error) {
        console.error('Error loading divisions:', error);
        divisionSelect.innerHTML = '<option value="">ত্রুটি হয়েছে / Error loading</option>';
    }
    
    // Division changed - load districts
    divisionSelect.addEventListener('change', async (e) => {
        const division = e.target.value;
        
        // Clear dependent selects
        districtSelect.innerHTML = '<option value="">সিলেক্ট করুন / Select</option>';
        upazilaSelect.innerHTML = '<option value="">প্রথমে জেলা সিলেক্ট করুন / Select district first</option>';
        unionSelect.innerHTML = '<option value="">প্রথমে উপজেলা সিলেক্ট করুন / Select upazila first</option>';
        
        if (!division) return;
        
        try {
            districtSelect.innerHTML = '<option value="">লোড হচ্ছে... / Loading...</option>';
            const response = await fetch(`${BDAPIS_URL}/division/${encodeURIComponent(division)}`);
            const data = await response.json();
            
            if (data.success && data.data && data.data.districts) {
                districtSelect.innerHTML = '<option value="">সিলেক্ট করুন / Select</option>';
                data.data.districts.forEach(district => {
                    const option = document.createElement('option');
                    option.value = district.bn_name || district.en_name;
                    option.textContent = district.bn_name || district.en_name;
                    districtSelect.appendChild(option);
                });
            }
        } catch (error) {
            console.error('Error loading districts:', error);
            districtSelect.innerHTML = '<option value="">ত্রুটি হয়েছে / Error loading</option>';
        }
    });
    
    // District changed - load upazilas
    districtSelect.addEventListener('change', async (e) => {
        const district = e.target.value;
        
        // Clear dependent selects
        upazilaSelect.innerHTML = '<option value="">সিলেক্ট করুন / Select</option>';
        unionSelect.innerHTML = '<option value="">প্রথমে উপজেলা সিলেক্ট করুন / Select upazila first</option>';
        
        if (!district) return;
        
        try {
            upazilaSelect.innerHTML = '<option value="">লোড হচ্ছে... / Loading...</option>';
            const response = await fetch(`${BDAPIS_URL}/district/${encodeURIComponent(district)}`);
            const data = await response.json();
            
            if (data.success && data.data && data.data.upazilas) {
                upazilaSelect.innerHTML = '<option value="">সিলেক্ট করুন / Select</option>';
                data.data.upazilas.forEach(upazila => {
                    const option = document.createElement('option');
                    option.value = upazila.bn_name || upazila.en_name;
                    option.textContent = upazila.bn_name || upazila.en_name;
                    upazilaSelect.appendChild(option);
                });
            }
        } catch (error) {
            console.error('Error loading upazilas:', error);
            upazilaSelect.innerHTML = '<option value="">ত্রুটি হয়েছে / Error loading</option>';
        }
    });
    
    // Upazila changed - load unions
    upazilaSelect.addEventListener('change', async (e) => {
        const upazila = e.target.value;
        
        // Clear unions
        unionSelect.innerHTML = '<option value="">সিলেক্ট করুন / Select</option>';
        
        if (!upazila) return;
        
        try {
            unionSelect.innerHTML = '<option value="">লোড হচ্ছে... / Loading...</option>';
            const response = await fetch(`${BDAPIS_URL}/upazilla/${encodeURIComponent(upazila)}`);
            const data = await response.json();
            
            if (data.success && data.data && data.data.unions) {
                unionSelect.innerHTML = '<option value="">সিলেক্ট করুন / Select</option>';
                data.data.unions.forEach(union => {
                    const option = document.createElement('option');
                    option.value = union.bn_name || union.en_name;
                    option.textContent = union.bn_name || union.en_name;
                    unionSelect.appendChild(option);
                });
            } else {
                unionSelect.innerHTML = '<option value="">ইউনিয়ন পাওয়া যায়নি / No unions found</option>';
            }
        } catch (error) {
            console.error('Error loading unions:', error);
            // Fallback: Show empty or dummy unions since API might not support unions directly
            unionSelect.innerHTML = '<option value="">ত্রুটি হয়েছে / Error loading</option>';
        }
    });
}

// Language Toggle
function initLanguageToggle() {
    const langButtons = document.querySelectorAll('.lang-btn');
    const bnElements = document.querySelectorAll('.bn');
    const enElements = document.querySelectorAll('.en');
    
    langButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const lang = btn.getAttribute('data-lang');
            
            // Update active button
            langButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // Toggle language
            if (lang === 'bn') {
                bnElements.forEach(el => el.style.display = '');
                enElements.forEach(el => el.style.display = 'none');
                document.documentElement.setAttribute('lang', 'bn');
            } else {
                bnElements.forEach(el => el.style.display = 'none');
                enElements.forEach(el => el.style.display = '');
                document.documentElement.setAttribute('lang', 'en');
            }
            
            // Save preference
            localStorage.setItem('preferred_language', lang);
        });
    });
    
    // Load saved preference
    const savedLang = localStorage.getItem('preferred_language') || 'bn';
    const btnToClick = document.querySelector(`.lang-btn[data-lang="${savedLang}"]`);
    if (btnToClick) btnToClick.click();
}

// Tab Switching
function initTabSwitching() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    
    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabId = btn.getAttribute('data-tab');
            
            // Update active button (both languages)
            document.querySelectorAll(`.tab-btn[data-tab="${tabId}"]`).forEach(b => {
                b.classList.add('active');
            });
            document.querySelectorAll(`.tab-btn:not([data-tab="${tabId}"])`).forEach(b => {
                b.classList.remove('active');
            });
            
            // Update active tab
            tabContents.forEach(content => {
                content.classList.remove('active');
            });
            document.getElementById(`${tabId}Tab`).classList.add('active');
        });
    });
}

// Form Handlers
function initForms() {
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');
    
    // Login Form
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(loginForm);
            const data = Object.fromEntries(formData);
            
            console.log('Login attempt:', data);
            
            // TODO: Implement actual login with backend
            // For now, just redirect to app
            localStorage.setItem('isLoggedIn', 'true');
            localStorage.setItem('userPhone', data.phone);
            window.location.href = 'app.html';
        });
    }
    
    // Signup Form
    if (signupForm) {
        signupForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(signupForm);
            const data = Object.fromEntries(formData);
            
            console.log('Signup attempt:', data);
            
            // TODO: Implement actual signup with backend
            // For now, just redirect to app
            localStorage.setItem('isLoggedIn', 'true');
            localStorage.setItem('userPhone', data.phone);
            localStorage.setItem('userAddress', JSON.stringify({
                division: data.division,
                district: data.district,
                upazila: data.upazila,
                union: data.union
            }));
            window.location.href = 'app.html';
        });
    }
}

