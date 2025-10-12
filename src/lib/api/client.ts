const API_BASE = '/api';

export async function login(email: string, password: string) {
  const response = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });

  if (!response.ok) {
    throw new Error('Login failed');
  }

  return response.json();
}

export async function register(name: string, email: string, password: string) {
  const response = await fetch(`${API_BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password })
  });

  if (!response.ok) {
    throw new Error('Registration failed');
  }

  return response.json();
}

export async function fetchUsers() {
  const response = await fetch(`${API_BASE}/users`);

  if (!response.ok) {
    throw new Error('Failed to fetch users');
  }

  const data = await response.json();
  return data.users;
}

export async function fetchProjects() {
  const response = await fetch(`${API_BASE}/projects`);

  if (!response.ok) {
    throw new Error('Failed to fetch projects');
  }

  const data = await response.json();
  return data.projects;
}

export async function createProject(name: string, subtypes: string[], userId: string) {
  const response = await fetch(`${API_BASE}/projects`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, subtypes, userId })
  });

  if (!response.ok) {
    throw new Error('Failed to create project');
  }

  return response.json();
}

export async function fetchTimesheets(startDate: string, endDate: string, userId?: string) {
  const params = new URLSearchParams({ startDate, endDate });
  if (userId) params.append('userId', userId);

  const response = await fetch(`${API_BASE}/timesheets?${params}`);

  if (!response.ok) {
    throw new Error('Failed to fetch timesheets');
  }

  const data = await response.json();
  return data.timesheets;
}

export async function fetchReviewTimesheets(supervisorId: string) {

  const params = new URLSearchParams({ supervisorId });

  const response = await fetch(`${API_BASE}/timesheets/review?${params}`);

  if (!response.ok) {
    throw new Error('Failed to fetch review timesheets');
  }

  const data = await response.json();
  return data.timesheets;


}

export async function saveTimesheet(key: string, entries: any[]) {
  const response = await fetch(`${API_BASE}/timesheets`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ key, entries })
  });

  if (!response.ok) {
    throw new Error('Failed to save timesheet');
  }

  return response.json();
}

export async function submitTimesheetForReview(userId: string, date: string) {

  const response = await fetch(`${API_BASE}/timesheets/submit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, date })
  });

  if (!response.ok) {
    throw new Error('Failed to save submit review');
  }

  return response.json();
}

export async function saveReview(timesheetId: string, supervisorId: string, status: string, comment: string
) {

  const response = await fetch(`${API_BASE}/timesheets/review`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ timesheetId, supervisorId, status, comment })
  });

  if (!response.ok) {
    throw new Error('Failed to save review');
  }

  return response.json();


}

export async function fetchReport(year: number, month: number, userId?: string) {
  const params = new URLSearchParams({
    year: year.toString(),
    month: month.toString()
  });
  if (userId) params.append('userId', userId);

  const response = await fetch(`${API_BASE}/reports?${params}`);

  if (!response.ok) {
    throw new Error('Failed to fetch report');
  }

  const data = await response.json();
  return data.report;
}
