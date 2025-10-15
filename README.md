# 🕐 Timesheet Timer Chrome/Edge Extension

A beautiful, persistent timer extension that tracks your work time and automatically syncs with your timesheet management system.

---

## 📋 Table of Contents

- [Features](#features)
- [Requirements](#requirements)
- [Installation](#installation)
- [Configuration](#configuration)
- [Project Structure](#project-structure)
- [Backend Integration](#backend-integration)
- [How It Works](#how-it-works)
- [Troubleshooting](#troubleshooting)

---

## ✨ Features

### Core Functionality
- ⏱️ **Persistent Timer** - Continues running even when popup is closed
- 🎨 **Beautiful Circular Design** - Color-coded timer states (Green = Running, Pink = Paused, Yellow = Stopped)
- 📊 **Project & Task Tracking** - Select projects and task types before starting
- 💾 **Auto-Sync** - Automatically saves time entries to your backend
- 📅 **Session History** - View all today's tracked sessions
- 🔐 **Dual Authentication** - Login with email/password OR Google account
- ⚙️ **Configurable API** - Set your own backend URL

### Timer States
- **Green (Running)**: Timer is actively counting with pulsing animation
- **Pink (Paused)**: Timer is paused, can be resumed
- **Yellow (Stopped)**: Brief state shown when saving (1 second)

---

## 📦 Requirements

### Browser Requirements
- Google Chrome (Version 88+) OR Microsoft Edge (Version 88+)
- Developer mode enabled for installation

### Backend Requirements
Your backend API must have these endpoints:

```
POST   /api/auth/login          - Email/Password authentication
POST   /api/auth/google         - Google OAuth authentication
GET    /api/projects            - Get list of projects
GET    /api/timesheets          - Get existing timesheets
POST   /api/timesheets          - Save/Update timesheet entries
```

### Google OAuth Configuration (Optional)
If you want Google Sign-In functionality:
1. Google Cloud Project with OAuth 2.0 credentials
2. Chrome Identity API permissions
3. Authorized JavaScript origins configured

---

## 🚀 Installation

### Step 1: Download Extension Files

Create a new folder `timesheet-timer-extension` and add these files:

```
timesheet-timer-extension/
├── manifest.json
├── popup.html
├── popup.css
├── popup.js
├── background.js
├── icons/
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── README.md
```

### Step 2: Create Icons

Create three PNG icons in the `icons/` folder:
- **icon16.png** (16x16 pixels)
- **icon48.png** (48x48 pixels)  
- **icon128.png** (128x128 pixels)

**Quick Icon Creation:**
- Use [Favicon.io](https://favicon.io/) or [Canva](https://www.canva.com/)
- Use a timer/stopwatch emoji (⏱️) or clock icon
- Export in PNG format at required sizes

### Step 3: Install in Browser

#### For Chrome:
1. Open Chrome and go to `chrome://extensions/`
2. Enable **Developer mode** (toggle in top-right corner)
3. Click **Load unpacked**
4. Select your `timesheet-timer-extension` folder
5. Extension icon should appear in toolbar

#### For Edge:
1. Open Edge and go to `edge://extensions/`
2. Enable **Developer mode** (toggle in left sidebar)
3. Click **Load unpacked**
4. Select your `timesheet-timer-extension` folder
5. Extension icon should appear in toolbar

---

## ⚙️ Configuration

### 1. Configure manifest.json

#### Update Google OAuth Client ID (if using Google Sign-In):

```json
{
  "oauth2": {
    "client_id": "YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com",
    "scopes": [
      "openid",
      "email",
      "profile"
    ]
  }
}
```

**How to get Google Client ID:**
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Go to **APIs & Services** > **Credentials**
4. Create **OAuth 2.0 Client ID**
5. Choose **Chrome App** as application type
6. Copy the Client ID

#### Update Host Permissions (if backend is not localhost):

```json
{
  "host_permissions": [
    "https://your-api-domain.com/*",
    "http://localhost:3000/*"
  ]
}
```

### 2. Configure Backend API URL

When you first open the extension:
1. Enter your API URL (e.g., `http://localhost:3000` or `https://api.yourcompany.com`)
2. This can be changed later in Settings

---

## 📁 Project Structure

### File Breakdown

```
📄 manifest.json
   - Extension metadata and permissions
   - Defines popup, background worker, and icons
   - Sets OAuth configuration

📄 popup.html
   - Main UI structure
   - Login screen, Timer screen, Settings screen
   - Contains circular timer SVG

📄 popup.css  
   - All styling and animations
   - Circular timer animations
   - Color states and transitions

📄 popup.js
   - Frontend logic and UI interactions
   - Handles authentication (email/password + Google)
   - Communicates with background.js
   - Manages project selection and display

📄 background.js
   - Service worker (runs persistently)
   - Maintains timer state even when popup closed
   - Handles actual time counting
   - Stores timer state in chrome.storage

📁 icons/
   - Extension icons (16px, 48px, 128px)
```

### Key Components

#### 1. **Popup UI** (`popup.html` + `popup.css`)
- Login form with Google Sign-In button
- Project and task type dropdowns
- Circular timer with SVG animation
- Session history list
- Settings panel

#### 2. **Timer Logic** (`popup.js`)
- Project selection and validation
- Start/Pause/Stop controls
- Session tracking and history
- API integration for saving

#### 3. **Background Worker** (`background.js`)
- Persistent timer counting
- Chrome alarm for keep-alive
- Message passing with popup
- State persistence in chrome.storage

---

## 🔌 Backend Integration

### Required API Endpoints

#### 1. **POST /api/auth/login**
Authenticate user with email and password.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "123",
    "name": "John Doe",
    "email": "user@example.com",
    "role": "user"
  }
}
```

#### 2. **POST /api/auth/google**
Authenticate user with Google OAuth.

**Request:**
```json
{
  "email": "user@gmail.com",
  "name": "John Doe",
  "googleId": "1234567890"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "123",
    "name": "John Doe",
    "email": "user@gmail.com",
    "role": "user"
  }
}
```

#### 3. **GET /api/projects**
Get list of available projects with subtypes.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "projects": [
    {
      "id": "1",
      "_id": "507f1f77bcf86cd799439011",
      "name": "PSA",
      "subtypes": ["Support", "Integration", "Migration", "HR"]
    },
    {
      "id": "2",
      "_id": "507f1f77bcf86cd799439012",
      "name": "CRM Implementation",
      "subtypes": ["Development", "Testing", "Documentation"]
    }
  ]
}
```

#### 4. **GET /api/timesheets**
Get existing timesheets for date range.

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
```
startDate=2025-01-15
endDate=2025-01-15
userId=123
```

**Response:**
```json
{
  "timesheets": [
    {
      "userId": "123",
      "date": "2025-01-15",
      "entries": [
        {
          "projectId": "507f1f77bcf86cd799439011",
          "projectName": "PSA",
          "subtypes": ["Support", "Integration", "Migration", "HR"],
          "hours": [2.5, 1.5, 0, 0.5]
        }
      ]
    }
  ]
}
```

#### 5. **POST /api/timesheets**
Save or update timesheet entries.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request:**
```json
{
  "userId": "123",
  "date": "2025-01-15",
  "entries": [
    {
      "projectId": "507f1f77bcf86cd799439011",
      "projectName": "PSA",
      "subtypes": ["Support", "Integration", "Migration", "HR"],
      "hours": [2.5, 1.5, 0, 0.5]
    }
  ]
}
```

**Response:**
```json
{
  "message": "Timesheet saved successfully"
}
```

### Backend Implementation Example

Add this to your Next.js API:

```typescript
// app/api/auth/google/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getUserByEmail, createUser } from '@/lib/db/users';
import jwt from 'jsonwebtoken';

export async function POST(request: NextRequest) {
  try {
    const { email, name, googleId } = await request.json();
    
    let user = await getUserByEmail(email);
    
    if (!user) {
      user = await createUser({
        name,
        email,
        password: '', // No password for Google users
        role: 'user'
      });
    }
    
    const token = jwt.sign(
      { userId: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );
    
    return NextResponse.json({
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role
      },
      token
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Authentication failed' },
      { status: 500 }
    );
  }
}
```

---

## 🎯 How It Works

### Timer Flow

```
1. User opens extension
   ↓
2. Login with email/password or Google
   ↓
3. Backend returns JWT token
   ↓
4. Extension loads projects from API
   ↓
5. User selects Project + Task Type
   ↓
6. Clicks "Start" → Timer starts in background.js
   ↓
7. User can close popup - Timer continues running
   ↓
8. User reopens popup - Timer state restored from background
   ↓
9. User clicks "Stop & Save"
   ↓
10. Extension calculates hours worked
    ↓
11. Fetches existing timesheet for date
    ↓
12. Merges new hours with existing (or creates new entry)
    ↓
13. POSTs to /api/timesheets
    ↓
14. Saves session locally in chrome.storage
    ↓
15. Updates session history display
```

### Persistence Mechanism

The extension uses **two storage systems**:

#### 1. **chrome.storage.local**
Stores persistent data:
- API URL
- Authentication token
- User information
- Session history
- Timer state

#### 2. **Background Service Worker**
Keeps timer running:
- Active timer interval
- Current elapsed time
- Project/task being tracked
- Chrome alarms for keep-alive

### Message Passing

Communication between popup and background:

```javascript
// Popup → Background
chrome.runtime.sendMessage({
  type: 'START_TIMER',
  data: { project, taskTypeIndex, taskType }
});

// Background → Popup
chrome.runtime.sendMessage({
  type: 'TIMER_UPDATE',
  elapsedTime: 3600000 // 1 hour in milliseconds
});
```

---

## 🔧 Troubleshooting

### Issue 1: Timer Resets When Popup Closes

**Problem:** Timer starts over when reopening popup.

**Solution:**
- Ensure `background.js` is properly registered as service worker
- Check that timer state is being saved to chrome.storage
- Verify message passing between popup and background

**Debug:**
```javascript
// In popup.js
chrome.storage.local.get(['timerState'], (data) => {
  console.log('Timer State:', data.timerState);
});
```

### Issue 2: Timesheet Not Saving to Backend

**Problem:** Timer completes but data doesn't appear in backend.

**Solution:**
- Open browser DevTools (F12) → Console tab
- Check for any error messages
- Verify API URL is correct in Settings
- Check authentication token is valid
- Ensure backend endpoints match expected format

**Debug:**
```javascript
// Check in popup.js saveToTimesheet() method
console.log('Saving session:', session);
console.log('API URL:', this.apiUrl);
console.log('Token:', this.token);
```

### Issue 3: Google Sign-In Not Working

**Problem:** Google button does nothing or shows error.

**Solution:**
- Verify `manifest.json` has correct Google Client ID
- Check that `identity` permission is in manifest
- Ensure Google Cloud Console has Chrome App configured
- Try removing and re-adding the extension

**Backend Required:**
```typescript
// You MUST add this endpoint to your backend
POST /api/auth/google
```

### Issue 4: Projects Not Loading

**Problem:** Project dropdown is empty.

**Solution:**
- Check backend `/api/projects` endpoint is working
- Verify Authorization header is being sent
- Check token format: `Authorization: Bearer <token>`
- Look for CORS errors in console

### Issue 5: Extension Icon Not Showing

**Problem:** No icon appears in browser toolbar.

**Solution:**
- Ensure all three icon files exist (16, 48, 128)
- Check icons are PNG format (not JPG)
- Verify icon paths in `manifest.json` are correct
- Try reloading the extension

---

## 📝 Configuration Checklist

Before using the extension:

- [ ] Create all required files
- [ ] Add icon images (16px, 48px, 128px)
- [ ] Update `manifest.json` with Google Client ID (if using Google login)
- [ ] Update host permissions for your API domain
- [ ] Install extension in browser (Developer mode)
- [ ] Configure API URL in extension
- [ ] Test login with credentials
- [ ] Test Google Sign-In (if configured)
- [ ] Verify projects load correctly
- [ ] Test timer start/stop/pause
- [ ] Verify data saves to backend
- [ ] Check session history displays

---

## 🔐 Security Notes

### Token Storage
- JWT tokens are stored in `chrome.storage.local`
- Tokens are sent in Authorization header: `Bearer <token>`
- Never expose tokens in console logs in production

### Google OAuth
- Uses Chrome Identity API (secure)
- Tokens are managed by browser
- Automatic token refresh

### API Communication
- Always use HTTPS in production
- Validate SSL certificates
- Implement rate limiting on backend

---

## 🚀 Deployment

### For Production Use:

1. **Update manifest.json:**
   - Change version number
   - Update host_permissions to production domain
   - Set production Google Client ID

2. **Package Extension:**
   - Zip the extension folder
   - Do NOT include .git or node_modules

3. **Chrome Web Store (Optional):**
   - Create developer account ($5 one-time fee)
   - Upload ZIP file
   - Fill in store listing details
   - Submit for review

4. **Enterprise Deployment:**
   - Use Chrome Enterprise Policy
   - Deploy via Group Policy (Windows)
   - Use MDM solutions (macOS)

---

## 📞 Support

### Common Questions

**Q: Can I use this without a backend?**
A: No, the extension requires a backend API to save timesheet data.

**Q: Does it work offline?**
A: Timer works offline but cannot sync data until reconnected.

**Q: Can I track multiple projects simultaneously?**
A: No, you must stop the current timer before switching projects.

**Q: Where is my data stored?**
A: Locally in chrome.storage and synced to your backend API.

**Q: Can I export my time data?**
A: Yes, through the backend timesheet reports (with charts and Excel export).

---

## 📄 License

This extension is part of the Timesheet Management System.

---

## 🎉 Version History

### v1.0.0 (Current)
- ✅ Persistent timer with background service worker
- ✅ Dual authentication (Email + Google)
- ✅ Project and task type tracking
- ✅ Automatic backend sync
- ✅ Session history
- ✅ Circular timer UI with animations
- ✅ Color-coded states

---

**Built with ❤️ for efficient time tracking**
