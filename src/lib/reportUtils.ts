export function generateReport(timesheets: any, users: any[]) {
  const report: any = {};
  
  Object.keys(timesheets).forEach(key => {
    const [userId, date] = key.split('-');
    const user = users.find(u => u.id === parseInt(userId));
    const entries = timesheets[key];
    
    entries.forEach((entry: any) => {
      const projectKey = entry.projectName;
      if (!report[projectKey]) {
        report[projectKey] = { total: 0, subtypes: {}, users: {} };
      }
      
      entry.subtypes.forEach((subtype: string, idx: number) => {
        const hours = entry.hours[idx];
        report[projectKey].total += hours;
        report[projectKey].subtypes[subtype] = (report[projectKey].subtypes[subtype] || 0) + hours;
        
        if (!report[projectKey].users[user.name]) {
          report[projectKey].users[user.name] = 0;
        }
        report[projectKey].users[user.name] += hours;
      });
    });
  });
  
  return report;
}
