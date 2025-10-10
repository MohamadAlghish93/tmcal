'use client';

import { useState } from 'react';
import { X, Download, Filter } from 'lucide-react';
import { BarChart, Bar, PieChart, Pie, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#14B8A6', '#F97316'];

interface ReportModalProps {
  timesheets: any;
  users: any[];
  projects: any[];
  onClose: () => void;
}

export default function ReportModal({ timesheets, users, projects, onClose }: ReportModalProps) {
  const [reportFilters, setReportFilters] = useState({
    selectedUser: 'all',
    selectedProject: 'all',
    startDate: '',
    endDate: ''
  });

  const generateReport = () => {
    const report: any = {};
    
    Object.keys(timesheets).forEach(key => {
      const [userId, date] = key.split('-');
      const user = users.find(u => u.id === parseInt(userId));
      const entries = timesheets[key];
      
      // Apply filters
      if (reportFilters.selectedUser !== 'all' && parseInt(userId) !== parseInt(reportFilters.selectedUser)) {
        return;
      }
      
      if (reportFilters.startDate && date < reportFilters.startDate) return;
      if (reportFilters.endDate && date > reportFilters.endDate) return;
      
      entries.forEach((entry: any) => {
        // Apply project filter
        if (reportFilters.selectedProject !== 'all' && 
            entry.projectName !== reportFilters.selectedProject) {
          return;
        }
        
        const projectKey = entry.projectName;
        if (!report[projectKey]) {
          report[projectKey] = { total: 0, subtypes: {}, users: {}, dates: {} };
        }
        
        entry.subtypes.forEach((subtype: string, idx: number) => {
          const hours = entry.hours[idx];
          report[projectKey].total += hours;
          report[projectKey].subtypes[subtype] = (report[projectKey].subtypes[subtype] || 0) + hours;
          
          if (!report[projectKey].users[user.name]) {
            report[projectKey].users[user.name] = 0;
          }
          report[projectKey].users[user.name] += hours;
          
          if (!report[projectKey].dates[date]) {
            report[projectKey].dates[date] = 0;
          }
          report[projectKey].dates[date] += hours;
        });
      });
    });
    
    return report;
  };

  const getChartData = () => {
    const report = generateReport();
    
    // Bar Chart Data - Hours by Project
    const barChartData = Object.entries(report).map(([project, data]: [string, any]) => ({
      name: project,
      hours: data.total
    }));
    
    // Pie Chart Data - Hours by Task Type (all projects combined)
    const pieData: any = {};
    Object.values(report).forEach((data: any) => {
      Object.entries(data.subtypes).forEach(([subtype, hours]: [string, any]) => {
        pieData[subtype] = (pieData[subtype] || 0) + hours;
      });
    });
    const pieChartData = Object.entries(pieData).map(([name, value]) => ({
      name,
      value
    }));
    
    // Line Chart Data - Hours over time
    const lineData: any = {};
    Object.values(report).forEach((data: any) => {
      Object.entries(data.dates).forEach(([date, hours]: [string, any]) => {
        if (!lineData[date]) {
          lineData[date] = { date, hours: 0 };
        }
        lineData[date].hours += hours;
      });
    });
    const lineChartData = Object.keys(lineData)
      .sort()
      .map(date => lineData[date]);
    
    return { barChartData, pieChartData, lineChartData };
  };

  const exportToExcel = () => {
    const report = generateReport();
    let csvContent = "data:text/csv;charset=utf-8,";
    
    // Header
    csvContent += "Project,Task Type,Hours,User,Total Hours by Project\n";
    
    // Data rows
    Object.entries(report).forEach(([projectName, data]: [string, any]) => {
      Object.entries(data.subtypes).forEach(([subtype, hours]: [string, any]) => {
        Object.entries(data.users).forEach(([userName, userHours]: [string, any]) => {
          csvContent += `${projectName},${subtype},${hours},${userName},${data.total}\n`;
        });
      });
    });
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `timesheet_report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const { barChartData, pieChartData, lineChartData } = getChartData();
  const report = generateReport();

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-7xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b flex justify-between items-center sticky top-0 bg-white z-10">
          <h2 className="text-xl font-bold text-gray-800">Timesheet Reports & Analytics</h2>
          <div className="flex gap-3">
            <button
              onClick={exportToExcel}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
            >
              <Download className="w-4 h-4" />
              Export to Excel
            </button>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="p-6 bg-gray-50 border-b">
          <div className="flex items-center gap-2 mb-3">
            <Filter className="w-5 h-5 text-blue-600" />
            <h3 className="font-semibold text-gray-800">Filters</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">User</label>
              <select
                value={reportFilters.selectedUser}
                onChange={(e) => setReportFilters({ ...reportFilters, selectedUser: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg"
              >
                <option value="all">All Users</option>
                {users.filter(u => u.role === 'user').map(u => (
                  <option key={u.id} value={u.id}>{u.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Project</label>
              <select
                value={reportFilters.selectedProject}
                onChange={(e) => setReportFilters({ ...reportFilters, selectedProject: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg"
              >
                <option value="all">All Projects</option>
                {projects.map(p => (
                  <option key={p.id} value={p.name}>{p.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
              <input
                type="date"
                value={reportFilters.startDate}
                onChange={(e) => setReportFilters({ ...reportFilters, startDate: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
              <input
                type="date"
                value={reportFilters.endDate}
                onChange={(e) => setReportFilters({ ...reportFilters, endDate: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>
          </div>
        </div>
        
        <div className="p-6 space-y-6">
          {/* Chart 1: Bar Chart - Hours by Project */}
          <div className="border rounded-lg p-6 bg-white">
            <h3 className="text-lg font-bold text-gray-800 mb-4">Total Hours by Project</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={barChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="hours" fill="#3B82F6" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Chart 2: Pie Chart - Hours by Task Type */}
          <div className="border rounded-lg p-6 bg-white">
            <h3 className="text-lg font-bold text-gray-800 mb-4">Hours Distribution by Task Type</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieChartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {pieChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Chart 3: Line Chart - Hours Over Time */}
          <div className="border rounded-lg p-6 bg-white">
            <h3 className="text-lg font-bold text-gray-800 mb-4">Hours Trend Over Time</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={lineChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="hours" stroke="#10B981" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Detailed Report Table */}
          <div className="border rounded-lg p-6 bg-white">
            <h3 className="text-lg font-bold text-gray-800 mb-4">Detailed Report</h3>
            {Object.entries(report).map(([projectName, data]: [string, any]) => (
              <div key={projectName} className="mb-6 last:mb-0">
                <h4 className="font-semibold text-gray-800 mb-3 flex items-center justify-between bg-gray-50 p-3 rounded">
                  {projectName}
                  <span className="text-blue-600">{data.total}h total</span>
                </h4>
                
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <h5 className="font-medium text-gray-700 mb-2">By Task Type</h5>
                    <div className="space-y-1">
                      {Object.entries(data.subtypes).map(([subtype, hours]: [string, any]) => (
                        <div key={subtype} className="flex justify-between text-sm bg-gray-50 p-2 rounded">
                          <span className="text-gray-600">{subtype}</span>
                          <span className="font-medium">{hours}h</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <h5 className="font-medium text-gray-700 mb-2">By User</h5>
                    <div className="space-y-1">
                      {Object.entries(data.users).map(([userName, hours]: [string, any]) => (
                        <div key={userName} className="flex justify-between text-sm bg-gray-50 p-2 rounded">
                          <span className="text-gray-600">{userName}</span>
                          <span className="font-medium">{hours}h</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
            
            {Object.keys(report).length === 0 && (
              <div className="text-center text-gray-500 py-8">
                No timesheet data available for selected filters
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
