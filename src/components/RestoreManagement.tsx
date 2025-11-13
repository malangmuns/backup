import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { RotateCcw, CheckCircle, AlertTriangle, XCircle, Plus, Edit, Trash2, Download, Filter, Calendar } from 'lucide-react';
import { format } from 'date-fns';
import StatusIndicator from './StatusIndicator';
import StatusDropdown from './StatusDropdown';
import RestoreProblemTracking from './RestoreProblemTracking';

const RestoreManagement: React.FC = () => {
  const { servers, restoreRecords, settings, addRestoreRecord, updateRestoreRecord, deleteRestoreRecord } = useApp();
  const { hasPermission, logActivity, currentUser } = useAuth();
  const [activeView, setActiveView] = useState<'calendar' | 'problems'>('calendar');
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedServer, setSelectedServer] = useState<string>('all');
  const [dateRange, setDateRange] = useState({
    startDate: format(new Date(new Date().getFullYear(), new Date().getMonth(), 1), 'yyyy-MM-dd'),
    endDate: format(new Date(), 'yyyy-MM-dd')
  });

  const quarters = [
    { id: 'Q1', name: 'Q1 (Jan-Mar)', months: [0, 1, 2] },
    { id: 'Q2', name: 'Q2 (Apr-Jun)', months: [3, 4, 5] },
    { id: 'Q3', name: 'Q3 (Jul-Sep)', months: [6, 7, 8] },
    { id: 'Q4', name: 'Q4 (Oct-Dec)', months: [9, 10, 11] }
  ];

  const getRestoreStatusForQuarter = (serverId: string, quarter: string) => {
    // Use the first day of the first month of the quarter as the date
    const quarterData = quarters.find(q => q.id === quarter);
    if (!quarterData) return 'no-data';
    
    const dateStr = format(new Date(selectedYear, quarterData.months[0], 1), 'yyyy-MM-dd');
    const record = restoreRecords.find(r => r.serverId === serverId && r.date === dateStr);
    return record ? record.status : 'no-data';
  };

  const handleRestoreStatusChange = async (serverId: string, quarter: string, newStatus: 'success' | 'warning' | 'failed' | 'no-data') => {
    if (!hasPermission('write')) {
      alert('You don\'t have permission to modify restore status');
      return;
    }

    const quarterData = quarters.find(q => q.id === quarter);
    if (!quarterData) return;
    
    const dateStr = format(new Date(selectedYear, quarterData.months[0], 1), 'yyyy-MM-dd');
    const existingRecord = restoreRecords.find(r => r.serverId === serverId && r.date === dateStr);
    const server = servers.find(s => s.id === serverId);

    try {
      if (existingRecord) {
        if (newStatus === 'no-data') {
          // Remove the record
          await deleteRestoreRecord(existingRecord.id);
          await logActivity('DELETE_RESTORE', 'Restore Management', `Removed restore record for ${server?.name} ${quarter} ${selectedYear}`);
        } else {
          // Update existing record
          await updateRestoreRecord(existingRecord.id, { status: newStatus });
          await logActivity('UPDATE_RESTORE', 'Restore Management', `Updated restore status for ${server?.name} ${quarter} ${selectedYear} to ${newStatus}`);
        }
      } else if (newStatus !== 'no-data') {
        // Create new record
        await addRestoreRecord({
          serverId,
          date: dateStr,
          status: newStatus,
          type: 'quarterly',
          restoredBy: currentUser?.fullName || 'System',
          notes: newStatus === 'failed' ? 'Restore failed - Problem created automatically' : undefined
        });
        await logActivity('CREATE_RESTORE', 'Restore Management', `Created restore record for ${server?.name} ${quarter} ${selectedYear}: ${newStatus}`);
      }
    } catch (error) {
      console.error('Error updating restore status:', error);
      alert('Failed to update restore status. Please try again.');
    }
  };

  const filteredServers = selectedServer === 'all' ? servers : servers.filter(s => s.id === selectedServer);

  const generateRestorePDF = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('กรุณาอนุญาตให้เปิด popup window เพื่อสร้าง PDF');
      return;
    }

    const yearlyRecords = restoreRecords.filter(record => 
      record.date.startsWith(selectedYear.toString())
    );

    const stats = {
      totalRestores: yearlyRecords.length,
      successfulRestores: yearlyRecords.filter(r => r.status === 'success').length,
      warningRestores: yearlyRecords.filter(r => r.status === 'warning').length,
      failedRestores: yearlyRecords.filter(r => r.status === 'failed').length,
      successRate: yearlyRecords.length > 0 ? (yearlyRecords.filter(r => r.status === 'success').length / yearlyRecords.length * 100).toFixed(1) : '0.0'
    };

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Server Restore Status Report</title>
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
            border-radius: 50%;
          }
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
        </style>
      </head>
      <body>
        <div class="header">
          ${settings.logoUrl ? `<img src="${settings.logoUrl}" alt="Logo" class="logo" onerror="this.style.display='none'" />` : ''}
        </div>
        
        <div class="report-title">
          <h1>Server Restore Status Report</h1>
          <p>${settings.companyName}</p>
        </div>
        
        <div class="report-info">
          <p><strong>Yearly Report:</strong> ${selectedYear}</p>
          <p><strong>Report Generated:</strong> ${format(new Date(), 'dd/MM/yyyy HH:mm')}</p>
          <p><strong>Number of Servers:</strong> ${filteredServers.length} servers</p>
        </div>
        
        <div class="stats-section">
          <div class="stats-grid">
            <div class="stat-item">
              <div class="stat-value">${stats.totalRestores}</div>
              <div class="stat-label">Total Restores</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">${stats.successfulRestores}</div>
              <div class="stat-label">Successful</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">${stats.successRate}%</div>
              <div class="stat-label">Success Rate</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">${stats.failedRestores}</div>
              <div class="stat-label">Failed</div>
            </div>
          </div>
        </div>
        
        <div class="legend">
          <div class="legend-item">
            <div class="status-indicator success"></div>
            <span>Success</span>
          </div>
          <div class="legend-item">
            <div class="status-indicator warning"></div>
            <span>Warning</span>
          </div>
          <div class="legend-item">
            <div class="status-indicator failed"></div>
            <span>Failed</span>
          </div>
          <div class="legend-item">
            <div class="status-indicator no-data"></div>
            <span>No Data</span>
          </div>
        </div>
        
        <table>
          <thead>
            <tr>
              <th rowspan="2">Server</th>
              <th rowspan="2">Description</th>
              <th rowspan="2">Environment</th>
              <th colspan="4">Quarters</th>
            </tr>
            <tr>
              <th>Q1</th>
              <th>Q2</th>
              <th>Q3</th>
              <th>Q4</th>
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
                ${quarters.map(quarter => {
                  const status = getRestoreStatusForQuarter(server.id, quarter.id);
                  return `<td class="status-cell">
                    <div class="status-indicator ${status}"></div>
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
          <span>${settings.restoreReport.footerLeft}</span>
          <span>Page 1 of 1 | Generated ${format(new Date(), 'dd/MM/yyyy HH:mm')}</span>
          <span>${settings.restoreReport.footerRight}</span>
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
    const yearlyRecords = restoreRecords.filter(r => 
      r.date.startsWith(selectedYear.toString())
    );
    const totalRestores = yearlyRecords.length;
    const successfulRestores = yearlyRecords.filter(r => r.status === 'success').length;
    const failedRestores = yearlyRecords.filter(r => r.status === 'failed').length;
    const warningRestores = yearlyRecords.filter(r => r.status === 'warning').length;
    const successRate = totalRestores > 0 ? (successfulRestores / totalRestores * 100).toFixed(1) : '0.0';

    return { totalRestores, successfulRestores, failedRestores, warningRestores, successRate };
  };

  const stats = getStats();

  if (!hasPermission('write')) {
    return (
      <div className="bg-white rounded-lg shadow-sm border p-8 text-center">
        <RotateCcw className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Access Denied</h3>
        <p className="text-gray-600">You don't have permission to manage restore records.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Restore Management</h2>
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
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Restores</p>
                  <p className="text-2xl font-bold text-blue-600">{stats.totalRestores}</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-full">
                  <RotateCcw className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Successful</p>
                  <p className="text-2xl font-bold text-green-600">{stats.successfulRestores}</p>
                </div>
                <div className="p-3 bg-green-100 rounded-full">
                  <CheckCircle className="w-6 h-6 text-green-600" />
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
                  <p className="text-sm text-gray-600">Failed</p>
                  <p className="text-2xl font-bold text-red-600">{stats.failedRestores}</p>
                </div>
                <div className="p-3 bg-red-100 rounded-full">
                  <XCircle className="w-6 h-6 text-red-600" />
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
                  type="number"
                  min="2020"
                  max="2030"
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                  className="border border-gray-300 rounded-md px-3 py-2"
                  placeholder="Year"
                />
              </div>
              
              <button
                onClick={generateRestorePDF}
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
                Restore Status Calendar - {selectedYear}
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
              </div>
              
              <div className="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-sm text-blue-800">
                  💡 <strong>How to use:</strong> Click the arrow next to the circle to select restore status for each quarter. Failed restores will automatically create problem records.
                </p>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-3">Server</th>
                      <th className="text-left p-3">Description</th>
                      <th className="text-left p-3">Environment</th>
                      {quarters.map((quarter) => (
                        <th key={quarter.id} className="text-center p-3 text-sm">
                          {quarter.name}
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
                        {quarters.map((quarter) => {
                          return (
                            <td key={quarter.id} className="text-center p-3">
                              <div className="flex justify-center">
                                <StatusDropdown
                                  status={getRestoreStatusForQuarter(server.id, quarter.id)}
                                  shape="circle"
                                  onStatusChange={(newStatus) => handleRestoreStatusChange(server.id, quarter.id, newStatus)}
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
        <RestoreProblemTracking />
      )}
    </div>
  );
};

export default RestoreManagement;