# Timesheet Management System

## MongoDB Database Setup

1. Create MongoDB Database named `timesheet_db`
2. Create the following collections:
   - `users`
   - `projects`
   - `timesheets`

3. Create indexes for performance:

```javascript
// Users collection indexes
db.users.createIndex({ email: 1 }, { unique: true })

// Timesheets collection indexes
db.timesheets.createIndex({ userId: 1, date: 1 }, { unique: true })
db.timesheets.createIndex({ date: 1 })

// Projects collection indexes
db.projects.createIndex({ name: 1 })
db.projects.createIndex({ isActive: 1 })
```

## Installation

1. Clone the repository
2. Install dependencies:
```bash
npm install
```

3. Create `.env.local` file with your MongoDB URI:
```
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

4. Run development server:
```bash
npm run dev
```

## API Endpoints

- POST /api/auth/login - User login
- POST /api/auth/register - User registration
- GET /api/users - Get all users
- GET /api/projects - Get all projects
- POST /api/projects - Create new project
- GET /api/timesheets - Get timesheets by date range
- POST /api/timesheets - Save/update timesheet
- GET /api/reports - Generate reports

## Features

✅ User authentication with JWT
✅ MongoDB integration
✅ Timesheet entry and management
✅ Project management
✅ Reporting and analytics
✅ Week navigation
✅ Role-based access control
