# Timesheet Timer Chrome/Edge Extension

A beautiful timer extension that syncs with your timesheet management system.

## Features

✅ Beautiful circular timer with color animations
✅ Start, pause, and stop functionality
✅ Project and task type selection
✅ Automatic sync with timesheet API
✅ Session history tracking
✅ Today's total time calculation
✅ Persistent timer state
✅ Custom API URL configuration

## Installation

### For Development:

1. Open Chrome/Edge and go to `chrome://extensions/` or `edge://extensions/`
2. Enable "Developer mode" (toggle in top right)
3. Click "Load unpacked"
4. Select the extension folder

### File Structure:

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

## Usage

1. **Login**: Enter your API URL, email, and password
2. **Select Project**: Choose a project from the dropdown
3. **Select Task Type**: Choose the type of task you're working on
4. **Start Timer**: Click the green start button
5. **Pause/Resume**: Pause and resume as needed
6. **Stop & Save**: Stop the timer to save to your timesheet

## Timer Colors

- **Green**: Timer is running
- **Pink/Red**: Timer is paused
- **Yellow**: Timer stopped (briefly shown when saving)

## Settings

- Configure API URL
- Clear all local data
- Logout

## API Integration

The extension connects to your timesheet API:
- `POST /api/auth/login` - Authentication
- `GET /api/projects` - Fetch projects
- `POST /api/timesheets` - Save time entries

## Notes

- Timer continues running even if popup is closed
- All sessions are saved locally and synced to API
- Automatic calculation of hours worked per project/task
