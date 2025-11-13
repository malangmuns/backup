import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import ProblemTracking from './ProblemTracking';
import StatusIndicator from './StatusIndicator';
import StatusDropdown from './StatusDropdown';
import { format, getDaysInMonth, startOfMonth, getDay, lastDayOfMonth } from 'date-fns';
import { Download, Filter, Server, Calendar, AlertTriangle } from 'lucide-react';

const StatusDashboard: React.FC = () => {
  const { servers, backupStatuses, settings, addBackupStatus, updateBackupStatus, loading } = useApp();
  const { hasPermission, logActivity } = useAuth();
  const [activeView, setActiveView] = useState<'calendar' | 'problems'>('calendar');
  const [selectedMonth, setSelectedMonth] = useState(new Date());
  const [selectedServer, setSelectedServer] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<'all' | 'success' | 'warning' | 'failed'>('all');

  const daysInMonth = getDaysInMonth(selectedMonth);
  const firstDayOfMonth = startOfMonth(selectedMonth);
  const startDayOfWeek = getDay(firstDayOfMonth);
  const lastDay = lastDayOfMonth(selectedMonth).getDate();

  const getStatusForDate = (serverId: string, date: number) => {
    const dateStr = format(new Date(selectedMonth.getFullYear(), selectedMonth.getMonth(), date), 'yyyy-MM-dd');
    const status = backupStatuses.find(s => s.serverId === serverId && s.date === dateStr);
    return status ? status.status : 'no-data';
  };

  const handleStatusChange = (serverId: string, date: number, newStatus: 'success' | 'warning' | 'failed' | 'no-data') => {
    if (!hasPermission('write')) {
      alert('You don\'t have permission to modify backup status');
      return;
    }

    const dateStr = format(new Date(selectedMonth.getFullYear(), selectedMonth.getMonth(), date), 'yyyy-MM-dd');
    const existingStatus = backupStatuses.find(s => s.serverId === serverId && s.date === dateStr);
    const server = servers.find(s => s.id === serverId);

    if (existingStatus) {
      if (newStatus === 'no-data') {
        // Remove the status if cycling back to no-data
        updateBackupStatus(existingStatus.id, { status: newStatus });
        logActivity('UPDATE_BACKUP_STATUS', 'Backup Status', `Removed backup status for ${server?.name} on ${dateStr}`);
      } else {
        updateBackupStatus(existingStatus.id, { status: newStatus });
        logActivity('UPDATE_BACKUP_STATUS', 'Backup Status', `Updated backup status for ${server?.name} on ${dateStr} to ${newStatus}`);
      }
    } else if (newStatus !== 'no-data') {
      // Create new status
      const isLastDay = date === lastDay;
      addBackupStatus({
        id: `${serverId}-${dateStr}-${isLastDay ? 'monthly' : 'daily'}`,
        serverId,
        date: dateStr,
        status: newStatus,
        type: isLastDay ? 'monthly' : 'daily',
        createdAt: new Date().toISOString()
      });
      logActivity('CREATE_BACKUP_STATUS', 'Backup Status', `Created backup status for ${server?.name} on ${dateStr}: ${newStatus}`);
    }
  };

  const filteredServers = selectedServer === 'all' ? servers : servers.filter(s => s.id === selectedServer);

  const generatePDF = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('กรุณาอนุญาตให้เปิด popup window เพื่อสร้าง PDF');
      return;
    }

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Server Backup Status Report</title>
        <style>
          @media print {
            body { margin: 0; }
            .no-print { display: none; }
          }
          body { 
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
            margin: 20px; 
            font-size: 12px;
            line-height: 1.4;
          }
          .header { 
            display: flex; 
            align-items: center; 
            margin-bottom: 20px; 
            border-bottom: 2px solid #e5e7eb;
            padding-bottom: 15px;
          }
          .logo { 
            height: 60px; 
            max-width: 200px;
            margin-right: 20px; 
            object-fit: contain;
            border-radius: 8px;
          }
          .company-info h1 { 
            margin: 0; 
            font-size: 24px; 
            color: #1f2937;
            font-weight: bold;
          }
          .company-info p { 
            margin: 5px 0; 
            color: #6b7280; 
            font-size: 14px;
          }
          .report-title {
            text-align: center;
            margin-bottom: 20px;
            padding-bottom: 15px;
            border-bottom: 2px solid #e5e7eb;
          }
          .report-title h1 {
            margin: 0 0 10px 0;
            font-size: 24px;
            color: #1f2937;
            font-weight: bold;
          }
          .report-title p {
            margin: 0;
            color: #6b7280;
            font-size: 16px;
          }
          .report-info { 
            margin-bottom: 20px; 
            background: #f9fafb;
            padding: 15px;
            border-radius: 8px;
          }
          .report-info p {
            margin: 5px 0;
            font-weight: 500;
          }
          .legend { 
            display: flex; 
            gap: 20px; 
            margin-bottom: 20px; 
            flex-wrap: wrap;
          }
          .legend-item { 
            display: flex; 
            align-items: center; 
            gap: 8px; 
            font-size: 11px;
            font-weight: 500;
          }
          .status-indicator { 
            width: 16px; 
            height: 16px; 
            border: 1px solid #d1d5db;
          }
          .status-circle { border-radius: 50%; }
          .status-square { border-radius: 2px; }
          .success { background-color: #22c55e; }
          .warning { background-color: #eab308; }
          .failed { background-color: #ef4444; }
          .no-data { background-color: #d1d5db; }
          
          table { 
            width: 100%; 
            border-collapse: collapse; 
            margin-bottom: 20px; 
            font-size: 10px;
          }
          th, td { 
            border: 1px solid #d1d5db; 
            padding: 6px 4px; 
            text-align: center; 
            vertical-align: middle;
          }
          th { 
            background-color: #f3f4f6; 
            font-weight: 600;
            color: #374151;
          }
          .server-name { 
            text-align: left; 
            font-weight: 500;
            max-width: 120px;
            word-wrap: break-word;
          }
          .server-desc {
            text-align: left;
            font-size: 9px;
            color: #6b7280;
            max-width: 100px;
          }
          .env-badge {
            font-size: 8px;
            padding: 2px 6px;
            border-radius: 12px;
            font-weight: 500;
          }
          .env-production { background: #fee2e2; color: #dc2626; }
          .env-staging { background: #fef3c7; color: #d97706; }
          .env-development { background: #dbeafe; color: #2563eb; }
          
          .status-cell {
            padding: 2px;
            width: 20px;
          }
          .status-cell .status-indicator {
            margin: 0 auto;
            width: 12px;
            height: 12px;
          }
          
          .footer-section { 
            margin-top: 30px; 
            display: flex; 
            justify-content: space-between; 
            gap: 20px;
          }
          .signature-box { 
            border: 1px solid #d1d5db; 
            padding: 10px; 
            width: 180px; 
            height: 80px; 
            text-align: center;
            background: #fafafa;
          }
          .signature-title {
            font-weight: 600;
            margin-bottom: 10px;
            font-size: 11px;
          }
          .signature-line {
            border-top: 1px solid #9ca3af;
            margin-top: 50px;
            padding-top: 5px;
            font-size: 9px;
            color: #6b7280;
          }
          
          .page-footer { 
            margin-top: 20px; 
            display: flex; 
            justify-content: space-between; 
            font-size: 10px;
            color: #6b7280;
            border-top: 1px solid #e5e7eb;
            padding-top: 10px;
          }
          
          .stats-section {
            margin-bottom: 20px;
            background: #f8fafc;
            padding: 15px;
            border-radius: 8px;
            border: 1px solid #e2e8f0;
          }
          .stats-grid {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 15px;
            margin-bottom: 10px;
          }
          .stat-item {
            text-align: center;
          }
          .stat-value {
            font-size: 18px;
            font-weight: bold;
            color: #1e40af;
          }
          .stat-label {
            font-size: 10px;
            color: #64748b;
            margin-top: 2px;
          }
        </style>
      </head>
      <body>
        <div class="header">
          ${settings.logoUrl ? `<img src="${settings.logoUrl}" alt="Logo" class="logo" onerror="this.style.display='none'" />` : ''}
        </div>
        
        <div class="report-title">
          <h1>Server Backup Status Report</h1>
          <p>${settings.companyName}</p>
        </div>
        
        <div class="report-info">
          <p><strong>Monthly Report:</strong> ${format(selectedMonth, 'MMMM yyyy')}</p>
          <p><strong>Report Generated:</strong> ${format(new Date(), 'dd/MM/yyyy HH:mm')}</p>
          <p><strong>Number of Servers:</strong> ${filteredServers.length} servers</p>
        </div>
        
        <div class="stats-section">
          <div class="stats-grid">
            <div class="stat-item">
              <div class="stat-value">${stats.totalServers}</div>
              <div class="stat-label">Total Servers</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">${stats.totalBackups}</div>
              <div class="stat-label">Total Backups</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">${stats.successRate}%</div>
              <div class="stat-label">Success Rate</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">${stats.failedBackups}</div>
              <div class="stat-label">Failed Backups</div>
            </div>
          </div>
        </div>
        
        <div class="legend">
          <div class="legend-item">
            <div class="status-indicator status-circle success"></div>
            <span>Success</span>
          </div>
          <div class="legend-item">
            <div class="status-indicator status-circle warning"></div>
            <span>Warning</span>
          </div>
          <div class="legend-item">
            <div class="status-indicator status-circle failed"></div>
            <span>Failed</span>
          </div>
          <div class="legend-item">
            <div class="status-indicator status-circle no-data"></div>
            <span>No Data</span>
          </div>
          <div class="legend-item">
            <div class="status-indicator status-square success"></div>
            <span>Full Backup</span>
          </div>
        </div>
        
        <table>
          <thead>
            <tr>
              <th rowspan="2">Server</th>
              <th rowspan="2">Description</th>
              <th rowspan="2">Environment</th>
              <th colspan="${daysInMonth}">Days of Month</th>
            </tr>
            <tr>
              ${Array.from({ length: daysInMonth }, (_, i) => `<th>${i + 1}</th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${filteredServers.map(server => `
              <tr>
                <td class="server-name">${server.name}</td>
                <td class="server-desc">${server.description}</td>
                <td>
                  <span class="env-badge env-${server.environment.toLowerCase()}">
                    ${server.environment}
                  </span>
                </td>
                ${Array.from({ length: daysInMonth }, (_, i) => {
                  const status = getStatusForDate(server.id, i + 1);
                  const isLastDay = (i + 1) === lastDay;
                  const shape = isLastDay ? 'status-square' : 'status-circle';
                  return `<td class="status-cell">
                    <div class="status-indicator ${shape} ${status}"></div>
                  </td>`;
                }).join('')}
              </tr>
            `).join('')}
          </tbody>
        </table>
        
        <div class="footer-section">
          <div class="signature-box">
            <div class="signature-title">Prepared by</div>
            <div class="signature-line">Signature / Date</div>
          </div>
          <div class="signature-box">
            <div class="signature-title">Checked by</div>
            <div class="signature-line">Signature / Date</div>
          </div>
          <div class="signature-box">
            <div class="signature-title">Approved by</div>
            <div class="signature-line">Signature / Date</div>
          </div>
        </div>
        
        <div class="page-footer">
          <span>${settings.backupReport.footerLeft}</span>
          <span>Page 1 of 1 | Generated ${format(new Date(), 'dd/MM/yyyy HH:mm')}</span>
          <span>${settings.backupReport.footerRight}</span>
        </div>
        
        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
            }, 1000);
          }
        </script>
      </body>
      </html>
    `;

    printWindow.document.write(html);
    printWindow.document.close();
  };

  const getStats = () => {
    const totalServers = servers.length;
    const totalBackups = backupStatuses.filter(s => 
      s.date.startsWith(format(selectedMonth, 'yyyy-MM'))
    ).length;
    const successfulBackups = backupStatuses.filter(s => 
      s.date.startsWith(format(selectedMonth, 'yyyy-MM')) && s.status === 'success'
    ).length;
    const failedBackups = backupStatuses.filter(s => 
      s.date.startsWith(format(selectedMonth, 'yyyy-MM')) && s.status === 'failed'
    ).length;
    const successRate = totalBackups > 0 ? (successfulBackups / totalBackups * 100).toFixed(1) : '0.0';

    return { totalServers, totalBackups, successRate, failedBackups };
  };

  const stats = getStats();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading data from database...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Backup Management</h2>
        <div className="flex gap-2">
          <button
            onClick={() => setActiveView('calendar')}
            className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors ${
              activeView === 'calendar' 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            <Calendar className="w-4 h-4" />
            Calendar View
          </button>
          <button
            onClick={() => setActiveView('problems')}
            className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors ${
              activeView === 'problems' 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            <AlertTriangle className="w-4 h-4" />
            Problem Tracking
          </button>
        </div>
      </div>

      {activeView === 'calendar' ? (
        <>
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Servers</p>
              <p className="text-2xl font-bold text-blue-600">{stats.totalServers}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <Server className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Backups</p>
              <p className="text-2xl font-bold text-green-600">{stats.totalBackups}</p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <div className="w-6 h-6 bg-green-500 rounded-full"></div>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Success Rate</p>
              <p className="text-2xl font-bold text-green-600">{stats.successRate}%</p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <div className="w-6 h-6 bg-green-500 rounded-full"></div>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Failed Backups</p>
              <p className="text-2xl font-bold text-red-600">{stats.failedBackups}</p>
            </div>
            <div className="p-3 bg-red-100 rounded-full">
              <div className="w-6 h-6 bg-red-500 rounded-full"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <div className="flex flex-wrap gap-4 items-center justify-between">
          <div className="flex gap-4">
            <select
              value={selectedServer}
              onChange={(e) => setSelectedServer(e.target.value)}
              className="border border-gray-300 rounded-md px-3 py-2"
            >
              <option value="all">All Servers</option>
              {servers.map(server => (
                <option key={server.id} value={server.id}>{server.name}</option>
              ))}
            </select>
            
            <input
              type="month"
              value={format(selectedMonth, 'yyyy-MM')}
              onChange={(e) => setSelectedMonth(new Date(e.target.value))}
              className="border border-gray-300 rounded-md px-3 py-2"
            />
          </div>
          
          <button
            onClick={generatePDF}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
          >
            <Download className="w-4 h-4" />
            Export PDF
          </button>
        </div>
      </div>

      {/* Calendar View */}
      <div className="bg-white rounded-lg shadow-sm border">
        <div className="p-6">
          <h2 className="text-lg font-semibold mb-4">
            Backup Status Calendar - {format(selectedMonth, 'MMMM yyyy')}
          </h2>
          
          <div className="mb-4 flex gap-4 text-sm flex-wrap">
            <div className="flex items-center gap-2">
              <StatusIndicator status="success" size="sm" shape="circle" />
              <span>Success</span>
            </div>
            <div className="flex items-center gap-2">
              <StatusIndicator status="warning" size="sm" shape="circle" />
              <span>Warning</span>
            </div>
            <div className="flex items-center gap-2">
              <StatusIndicator status="failed" size="sm" shape="circle" />
              <span>Failed</span>
            </div>
            <div className="flex items-center gap-2">
              <StatusIndicator status="no-data" size="sm" shape="circle" />
              <span>No Data</span>
            </div>
            <div className="flex items-center gap-2">
              <StatusIndicator status="success" size="sm" shape="square" />
              <span>Full Backup</span>
            </div>
          </div>
          
          <div className="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
            <p className="text-sm text-blue-800">
              💡 <strong>How to use:</strong> Click the arrow next to the circle or square to select status from dropdown
            </p>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-3">Server</th>
                  <th className="text-left p-3">Description</th>
                  <th className="text-left p-3">Environment</th>
                  {Array.from({ length: daysInMonth }, (_, i) => (
                    <th key={i} className="text-center p-1 text-sm w-8">
                      {i + 1}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredServers.map(server => (
                  <tr key={server.id} className="border-b hover:bg-gray-50">
                    <td className="p-3 font-medium">{server.name}</td>
                    <td className="p-3 text-gray-600">{server.description}</td>
                    <td className="p-3">
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        server.environment === 'Production' ? 'bg-red-100 text-red-800' :
                        server.environment === 'Staging' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-blue-100 text-blue-800'
                      }`}>
                        {server.environment}
                      </span>
                    </td>
                    {Array.from({ length: daysInMonth }, (_, i) => {
                      const day = i + 1;
                      const isLastDay = day === lastDay;
                      return (
                        <td key={i} className="text-center p-1">
                          <div className="flex justify-center">
                            <StatusDropdown
                              status={getStatusForDate(server.id, day)}
                              shape={isLastDay ? 'square' : 'circle'}
                              onStatusChange={(newStatus) => handleStatusChange(server.id, day, newStatus)}
                            />
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
        </>
      ) : (
        <ProblemTracking />
      )}
    </div>
  );
};

export default StatusDashboard;