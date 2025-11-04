# Frontend - ShasthoSheba

## Pages

### 1. `index.html` - Login/Signup Page
- Beautiful login/signup form
- Bangla/English language toggle
- Cascading address dropdowns (Division → District → Upazila → Union)
- Phone number + password authentication
- Auto-redirects to app.html on successful login

### 2. `app.html` - Main Application
- Complete healthcare companion interface
- 5 main sections:
  - Home (quick actions)
  - Mental Health (mood tracking)
  - Health Map (find doctors)
  - Anonymous Help (incognito requests)
  - Profile (user info)
- Protected route (requires login)
- Logout functionality

## Authentication Flow

1. User lands on `index.html`
2. User enters phone + password
3. On submit, saves `isLoggedIn` flag in localStorage
4. Redirects to `app.html`
5. `app.html` checks for auth, redirects back to login if not authenticated
6. Logout button clears session and redirects to login

## How to Test

1. Open `index.html` in browser
2. Try both login and signup
3. Fill in address fields (all 4 cascading)
4. Submit form
5. Should redirect to `app.html`
6. Navigate between sections
7. Click logout to return to login page

## Files Structure

```
frontend/
├── index.html          # Login/Signup page
├── app.html            # Main app interface
├── css/
│   ├── login.css       # Login page styles
│   ├── main.css        # App styles (muted green design)
│   └── mobile.css      # Mobile responsiveness
├── js/
│   ├── login.js        # Login logic + cascading selects
│   ├── app.js          # Main app logic + auth check
│   ├── api.js          # Backend API client
│   └── offline.js      # Offline support
├── offline.html        # Offline fallback page
└── service-worker.js   # PWA service worker
```

## Features

✅ **Login/Signup**: Phone-based auth
✅ **Address Cascading**: Division → District → Upazila → Union
✅ **Language Toggle**: Bangla ↔ English
✅ **Protected Routes**: Auth check on app.html
✅ **Session Management**: localStorage-based
✅ **Logout**: Clean session clear
✅ **Offline Support**: Service worker ready
✅ **Responsive**: Mobile-first design
✅ **Muted Green Theme**: Consistent branding

## Next Steps

- Connect to backend API for real authentication
- Add OTP verification
- Integrate with Django backend
- Add loading states
- Error handling for failed logins

