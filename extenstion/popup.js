class TimesheetTimer {
  constructor() {
    this.apiUrl = '';
    this.token = '';
    this.user = null;
    this.projects = [];
    this.currentProject = null;
    this.currentTaskType = null;
    this.timerInterval = null;
    this.startTime = null;
    this.elapsedTime = 0;
    this.isRunning = false;
    this.isPaused = false;
    this.sessions = [];

    this.init();
  }

  async init() {
    await this.loadSettings();
    await this.checkAuth();
    this.setupEventListeners();
  }

  async loadSettings() {
    const data = await chrome.storage.local.get(['apiUrl', 'token', 'user', 'sessions']);
    this.apiUrl = data.apiUrl || 'http://localhost:3000';
    this.token = data.token || '';
    this.user = data.user || null;
    this.sessions = data.sessions || [];

    document.getElementById('apiUrl').value = this.apiUrl;
    document.getElementById('settingsApiUrl').value = this.apiUrl;
  }

  async checkAuth() {
    if (this.token && this.user) {
      await this.loadProjects();
      this.showScreen('timer');
      document.getElementById('userName').textContent = this.user.name;
      this.renderSessions();
    } else {
      this.showScreen('login');
    }
  }

  setupEventListeners() {
    // Login
    document.getElementById('loginBtn').addEventListener('click', () => this.login());

    // Logout
    document.getElementById('logoutBtn').addEventListener('click', () => this.logout());

    // Project selection
    document.getElementById('projectSelect').addEventListener('change', (e) => {
      this.selectProject(e.target.value);
    });

    // Task type selection
    document.getElementById('taskTypeSelect').addEventListener('change', (e) => {
      this.currentTaskType = parseInt(e.target.value);
    });

    // Timer controls
    document.getElementById('startBtn').addEventListener('click', () => this.startTimer());
    document.getElementById('pauseBtn').addEventListener('click', () => this.pauseTimer());
    document.getElementById('stopBtn').addEventListener('click', () => this.stopTimer());

    // Settings
    document.getElementById('settingsBtn').addEventListener('click', () => this.showScreen('settings'));
    document.getElementById('backBtn').addEventListener('click', () => this.showScreen('timer'));
    document.getElementById('saveSettingsBtn').addEventListener('click', () => this.saveSettings());
    document.getElementById('clearDataBtn').addEventListener('click', () => this.clearData());

    // Enter key on login
    ['email', 'password'].forEach(id => {
      document.getElementById(id).addEventListener('keypress', (e) => {
        if (e.key === 'Enter') this.login();
      });
    });
  }

  async login() {
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    this.apiUrl = document.getElementById('apiUrl').value;

    if (!email || !password) {
      this.showError('loginError', 'Please enter email and password');
      return;
    }

    try {
      const response = await fetch(`${this.apiUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      if (!response.ok) {
        throw new Error('Invalid credentials');
      }

      const data = await response.json();
      this.token = data.token;
      this.user = data.user;

      await chrome.storage.local.set({
        apiUrl: this.apiUrl,
        token: this.token,
        user: this.user
      });

      await this.loadProjects();
      this.showScreen('timer');
      document.getElementById('userName').textContent = this.user.name;
    } catch (error) {
      this.showError('loginError', error.message);
    }
  }

  async logout() {
    await chrome.storage.local.clear();
    this.token = '';
    this.user = null;
    this.projects = [];
    this.stopTimer();
    this.showScreen('login');
  }

  async loadProjects() {
    try {
      const response = await fetch(`${this.apiUrl}/api/projects`, {
        headers: { 'Authorization': `Bearer ${this.token}` }
      });

      if (!response.ok) throw new Error('Failed to load projects');

      const data = await response.json();
      this.projects = data.projects;
      this.renderProjects();
    } catch (error) {
      console.error('Error loading projects:', error);
    }
  }

  renderProjects() {
    const select = document.getElementById('projectSelect');
    select.innerHTML = '<option value="">Select a project...</option>';

    this.projects.forEach(project => {
      const option = document.createElement('option');
      option.value = project._id || project.id;
      option.textContent = project.name;
      select.appendChild(option);
    });
  }

  selectProject(projectId) {
    if (this.isRunning) {
      alert('Please stop the current timer before changing projects');
      return;
    }

    this.currentProject = this.projects.find(p => (p._id || p.id).toString() === projectId);

    if (this.currentProject) {
      // Show task types
      const taskTypeGroup = document.getElementById('taskTypeGroup');
      const taskTypeSelect = document.getElementById('taskTypeSelect');

      taskTypeGroup.style.display = 'block';
      taskTypeSelect.innerHTML = '<option value="">Select task type...</option>';

      this.currentProject.subtypes.forEach((subtype, index) => {
        const option = document.createElement('option');
        option.value = index;
        option.textContent = subtype;
        taskTypeSelect.appendChild(option);
      });

      document.getElementById('currentProject').textContent = this.currentProject.name;
      this.elapsedTime = 0;
      this.updateTimerDisplay();
    }
  }

  startTimer() {
    if (!this.currentProject) {
      alert('Please select a project first');
      return;
    }

    if (this.currentTaskType === null) {
      alert('Please select a task type');
      return;
    }

    this.isRunning = true;
    this.isPaused = false;
    this.startTime = Date.now() - this.elapsedTime;

    this.timerInterval = setInterval(() => {
      this.elapsedTime = Date.now() - this.startTime;
      this.updateTimerDisplay();
    }, 100);

    document.getElementById('startBtn').style.display = 'none';
    document.getElementById('pauseBtn').style.display = 'block';
    document.getElementById('stopBtn').style.display = 'block';
    document.querySelector('.timer-circle').classList.add('running');

    // Save state
    this.saveTimerState();
  }

  pauseTimer() {
    if (this.isRunning) {
      this.isRunning = false;
      this.isPaused = true;
      clearInterval(this.timerInterval);

      document.getElementById('startBtn').style.display = 'block';
      document.getElementById('startBtn').innerHTML = '<span class="btn-icon">▶️</span><span>Resume</span>';
      document.getElementById('pauseBtn').style.display = 'none';
      document.querySelector('.timer-circle').classList.remove('running');
      document.querySelector('.timer-circle').classList.add('paused');
    }
  }

  async stopTimer() {
    if (!this.isRunning && !this.isPaused) return;

    clearInterval(this.timerInterval);

    const hours = this.elapsedTime / (1000 * 60 * 60);

    // Create session
    const session = {
      project: this.currentProject.name,
      projectId: this.currentProject._id || this.currentProject.id,
      taskType: this.currentProject.subtypes[this.currentTaskType],
      taskTypeIndex: this.currentTaskType,
      duration: hours,
      startTime: new Date(this.startTime).toISOString(),
      endTime: new Date().toISOString(),
      date: new Date().toISOString().split('T')[0]
    };

    this.sessions.push(session);
    await chrome.storage.local.set({ sessions: this.sessions });

    // Save to API
    await this.saveToTimesheet(session);

    // Reset
    this.isRunning = false;
    this.isPaused = false;
    this.elapsedTime = 0;
    this.currentTaskType = null;

    document.getElementById('startBtn').style.display = 'block';
    document.getElementById('startBtn').innerHTML = '<span class="btn-icon">▶️</span><span>Start</span>';
    document.getElementById('pauseBtn').style.display = 'none';
    document.getElementById('stopBtn').style.display = 'none';
    document.querySelector('.timer-circle').classList.remove('running', 'paused');
    document.querySelector('.timer-circle').classList.add('stopped');

    setTimeout(() => {
      document.querySelector('.timer-circle').classList.remove('stopped');
    }, 1000);

    this.updateTimerDisplay();
    this.renderSessions();
  }

  async saveToTimesheet(session) {
    try {
      // Create hours array for the project
      const hours = new Array(this.currentProject.subtypes.length).fill(0);
      hours[session.taskTypeIndex] = session.duration;

      const entry = {
        projectId: session.projectId,
        projectName: session.project,
        subtypes: this.currentProject.subtypes,
        hours: hours
      };

      await fetch(`${this.apiUrl}/api/timesheets`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.token}`
        },
        body: JSON.stringify({
          userId: this.user.id,
          date: session.date,
          entries: [entry]
        })
      });
    } catch (error) {
      console.error('Error saving to timesheet:', error);
    }
  }

  updateTimerDisplay() {
    const totalSeconds = Math.floor(this.elapsedTime / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    const display = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    document.getElementById('timerDisplay').textContent = display;

    // Update circle progress
    const maxSeconds = 8 * 60 * 60; // 8 hours max
    const progress = Math.min(totalSeconds / maxSeconds, 1);
    const dashOffset = 534 - (534 * progress);
    document.querySelector('.timer-progress').style.strokeDashoffset = dashOffset;
  }

  renderSessions() {
    const today = new Date().toISOString().split('T')[0];
    const todaySessions = this.sessions.filter(s => s.date === today);

    const sessionList = document.getElementById('sessionList');
    sessionList.innerHTML = '';

    if (todaySessions.length === 0) {
      sessionList.innerHTML = '<p style="color: #999; text-align: center; padding: 20px;">No sessions today</p>';
    } else {
      todaySessions.forEach(session => {
        const div = document.createElement('div');
        div.className = 'session-item';

        const hours = Math.floor(session.duration);
        const minutes = Math.round((session.duration - hours) * 60);

        div.innerHTML = `
          <div class="session-item-header">
            <span>${session.project}</span>
            <span>${hours}h ${minutes}m</span>
          </div>
          <div class="session-item-details">
            ${session.taskType} • ${new Date(session.startTime).toLocaleTimeString()} - ${new Date(session.endTime).toLocaleTimeString()}
          </div>
        `;
        sessionList.appendChild(div);
      });
    }

    // Calculate total
    const totalHours = todaySessions.reduce((sum, s) => sum + s.duration, 0);
    const h = Math.floor(totalHours);
    const m = Math.round((totalHours - h) * 60);
    document.getElementById('totalTime').textContent = `${h}h ${m}m`;
  }

  async saveSettings() {
    this.apiUrl = document.getElementById('settingsApiUrl').value;
    await chrome.storage.local.set({ apiUrl: this.apiUrl });
    alert('Settings saved!');
  }

  async clearData() {
    if (confirm('Are you sure you want to clear all data? This will log you out.')) {
      await chrome.storage.local.clear();
      this.logout();
    }
  }

  async saveTimerState() {
    await chrome.storage.local.set({
      timerState: {
        isRunning: this.isRunning,
        isPaused: this.isPaused,
        elapsedTime: this.elapsedTime,
        startTime: this.startTime,
        currentProject: this.currentProject,
        currentTaskType: this.currentTaskType
      }
    });
  }

  showScreen(screenName) {
    document.querySelectorAll('.screen').forEach(s => s.style.display = 'none');
    document.getElementById(`${screenName}Screen`).style.display = 'flex';
  }

  showError(elementId, message) {
    const errorElement = document.getElementById(elementId);
    errorElement.textContent = message;
    errorElement.classList.add('show');
    setTimeout(() => errorElement.classList.remove('show'), 3000);
  }
}

new TimesheetTimer();

