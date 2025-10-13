chrome.runtime.onInstalled.addListener(() => {
  console.log('Timesheet Timer Extension Installed');
});

// Keep timer running even when popup is closed
chrome.alarms.create('keepAlive', { periodInMinutes: 1 });

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === 'keepAlive') {
    // Check timer state and update if needed
    chrome.storage.local.get(['timerState'], (data) => {
      if (data.timerState && data.timerState.isRunning) {
        // Timer is running, keep extension alive
        console.log('Timer is running');
      }
    });
  }
});
