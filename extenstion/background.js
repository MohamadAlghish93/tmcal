// Background script for timer management
let timerInterval = null;
let currentTimer = null;

chrome.runtime.onInstalled.addListener(() => {
  console.log('Timesheet Timer Extension Installed');
});

// Handle messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  switch (request.action) {
    case 'startTimer':
      startBackgroundTimer(request.startTime, request.elapsedTime);
      break;
    case 'pauseTimer':
      pauseBackgroundTimer();
      break;
    case 'stopTimer':
      stopBackgroundTimer(request.session);
      break;
  }
});

function startBackgroundTimer(startTime, elapsedTime) {
  if (timerInterval) {
    clearInterval(timerInterval);
  }

  currentTimer = {
    startTime: startTime,
    elapsedTime: elapsedTime,
    isRunning: true
  };

  timerInterval = setInterval(() => {
    if (currentTimer && currentTimer.isRunning) {
      currentTimer.elapsedTime = Date.now() - currentTimer.startTime;
      
      // Update storage
      chrome.storage.local.get(['timerState'], (data) => {
        if (data.timerState) {
          chrome.storage.local.set({
            timerState: {
              ...data.timerState,
              elapsedTime: currentTimer.elapsedTime
            }
          });
        }
      });

      // Notify all popups (if multiple are open)
      chrome.runtime.sendMessage({
        action: 'timerUpdate',
        elapsedTime: currentTimer.elapsedTime
      }).catch(() => {
        // Ignore errors when no popup is open
      });
    }
  }, 1000); // Update every second instead of 100ms for better performance
}

function pauseBackgroundTimer() {
  if (currentTimer) {
    currentTimer.isRunning = false;
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

function stopBackgroundTimer(session) {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
  
  currentTimer = null;

  // Notify popup that timer has been stopped
  chrome.runtime.sendMessage({
    action: 'timerStopped',
    session: session
  }).catch(() => {
    // Ignore errors when no popup is open
  });
}

// Keep service worker alive
chrome.alarms.create('keepAlive', { periodInMinutes: 1 });

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === 'keepAlive') {
    // Check if timer is running
    if (currentTimer && currentTimer.isRunning) {
      console.log('Timer is running in background');
    }
  }
});