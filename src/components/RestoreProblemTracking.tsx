import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import ProblemEditModal from './ProblemEditModal';
import ResolveModal from './ResolveModal';
import { AlertTriangle, CheckCircle, Clock, Plus, Edit, Download, Filter, Trash2 } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { RestoreProblem } from '../types';

const RestoreProblemTracking: React.FC = () => {
  const { servers, restoreRecords, settings } = useApp();
  const { hasPermission, logActivity } = useAuth();
  const [restoreProblems, setRestoreProblems] = useState<RestoreProblem[]>([]);
  const [isAddingProblem, setIsAddingProblem] = useState(false);
  const [editingProblem, setEditingProblem] = useState<string | null>(null);
  const [resolvingProblem, setResolvingProblem] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'resolved'>('all');
  const [dateRange, setDateRange] = useState({
    startDate: format(new Date(new Date().getFullYear(), new Date().getMonth(), 1), 'yyyy-MM-dd'),
    endDate: format(new Date(), 'yyyy-MM-dd')
  });
  const [newProblem, setNewProblem] = useState({
    serverId: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    description: '',
    solution: '',
    notes: '',
    resolvedDate: '',
    status: 'open' as 'open' | 'resolved'
  });
  const [editingData, setEditingData] = useState({
    description: '',
    solution: '',
    notes: '',
    status: 'open' as 'open' | 'resolved'
  });

  // Auto-generate problems for failed restores
  useEffect(() => {
    const failedRestores = restoreRecords.filter(record => record.status === 'failed');
    const existingProblems = new Set(restoreProblems.map(p => `${p.serverId}-${p.date}`));
    
    const newProblems: RestoreProblem[] = [];
    
    failedRestores.forEach(restore => {
      const problemKey = `${restore.serverId}-${restore.date}`;
      if (!existingProblems.has(problemKey)) {
        const server = servers.find(s => s.id === restore.serverId);
        if (server) {
          const newProblem: RestoreProblem = {
            id: `restore-problem-${Date.now()}-${Math.random()}`,
            serverId: restore.serverId,
            date: restore.date,
            description: `Restore failed for ${server.name} - ${restore.notes || 'No additional details'}`,
            status: 'open',
            createdAt: new Date().toISOString()
          };
          newProblems.push(newProblem);
        }
      }
    });

    if (newProblems.length > 0) {
      setRestoreProblems(prev => [...prev, ...newProblems]);
    }
  }, [restoreRecords, restoreProblems, servers]);

  const handleAddProblem = () => {
    if (newProblem.serverId && newProblem.description) {
      const server = servers.find(s => s.id === newProblem.serverId);
      const problem: RestoreProblem = {
        id: `restore-problem-${Date.now()}-${Math.random()}`,
        ...newProblem,
        createdAt: new Date().toISOString()
      };
      setRestoreProblems(prev => [...prev, problem]);
      logActivity('CREATE_RESTORE_PROBLEM', 'Restore Problem Tracking', `Created restore problem for ${server?.name}: ${newProblem.description.substring(0, 50)}...`);
      setNewProblem({
        serverId: '',
        date: format(new Date(), 'yyyy-MM-dd'),
        description: '',
        solution: '',
        notes: '',
        resolvedDate: '',
        status: 'open'
      });
      setIsAddingProblem(false);
    }
  };

  const handleEditProblem = (problemId: string, updates: Partial<RestoreProblem>) => {
    const problem = restoreProblems.find(p => p.id === problemId);
    const server = servers.find(s => s.id === problem?.serverId);
    setRestoreProblems(prev => 
      prev.map(p => p.id === problemId ? { ...p, ...updates } : p)
    );
    logActivity('UPDATE_RESTORE_PROBLEM', 'Restore Problem Tracking', `Updated restore problem for ${server?.name}`);
    setEditingProblem(null);
  };

  const handleResolveProblem = (problemId: string, solution: string, notes: string) => {
    const problem = restoreProblems.find(p => p.id === problemId);
    const server = servers.find(s => s.id === problem?.serverId);
    setRestoreProblems(prev => 
      prev.map(p => p.id === problemId ? {
        ...p,
        status: 'resolved' as const,
        resolvedDate: format(new Date(), 'yyyy-MM-dd'),
        solution,
        notes
      } : p)
    );
    logActivity('RESOLVE_RESTORE_PROBLEM', 'Restore Problem Tracking', `Resolved restore problem for ${server?.name}`);
  };

  const handleDeleteProblem = (problemId: string) => {
    if (window.confirm('Are you sure you want to delete this restore problem?')) {
      const problem = restoreProblems.find(p => p.id === problemId);
      const server = servers.find(s => s.id === problem?.serverId);
      setRestoreProblems(prev => prev.filter(p => p.id !== problemId));
      logActivity('DELETE_RESTORE_PROBLEM', 'Restore Problem Tracking', `Deleted restore problem for ${server?.name}`);
    }
  };

  const filteredProblems = restoreProblems.filter(problem => {
    if (statusFilter !== 'all' && problem.status !== statusFilter) return false;
    if (problem.date < dateRange.startDate || problem.date > dateRange.endDate) return false;
    return true;
  });

  const openProblems = filteredProblems.filter(p => p.status === 'open');
  const resolvedProblems = filteredProblems.filter(p => p.status === 'resolved');

  const generateRestoreProblemsPDF = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('กรุณาอนุญาตให้เปิด popup window เพื่อสร้าง PDF');
      return;
    }

    const filteredByDate = restoreProblems.filter(problem => {
      const problemDate = problem.date;
      return problemDate >= dateRange.startDate && problemDate <= dateRange.endDate;
    });

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Restore Problem Tracking Report</title>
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
            grid-template-columns: repeat(3, 1fr);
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
          
          table { 
            width: 100%; 
            border-collapse: collapse; 
            margin-bottom: 20px; 
            font-size: 10px;
          }
          th, td { 
            border: 1px solid #d1d5db; 
            padding: 8px 6px; 
            text-align: left; 
            vertical-align: top;
          }
          th { 
            background-color: #f3f4f6; 
            font-weight: 600;
            color: #374151;
            text-align: center;
          }
          .server-name { 
            font-weight: 500;
            max-width: 100px;
            word-wrap: break-word;
          }
          .problem-desc {
            max-width: 150px;
            word-wrap: break-word;
          }
          .solution-text {
            max-width: 150px;
            word-wrap: break-word;
          }
          .status-resolved {
            color: #059669;
            font-weight: 600;
          }
          .status-open {
            color: #dc2626;
            font-weight: 600;
          }
          .date-cell {
            text-align: center;
            white-space: nowrap;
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
          <h1>Restore Problem Tracking Report</h1>
          <p>${settings.companyName}</p>
        </div>
        
        <div class="report-info">
          <p><strong>Date Range:</strong> ${format(parseISO(dateRange.startDate), 'dd/MM/yyyy')} - ${format(parseISO(dateRange.endDate), 'dd/MM/yyyy')}</p>
          <p><strong>Report Generated:</strong> ${format(new Date(), 'dd/MM/yyyy HH:mm')}</p>
          <p><strong>Total Problems:</strong> ${filteredByDate.length} items</p>
        </div>
        
        <div class="stats-section">
          <div class="stats-grid">
            <div class="stat-item">
              <div class="stat-value">${filteredByDate.length}</div>
              <div class="stat-label">Total Problems</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">${filteredByDate.filter(p => p.status === 'open').length}</div>
              <div class="stat-label">Open Problems</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">${filteredByDate.filter(p => p.status === 'resolved').length}</div>
              <div class="stat-label">Resolved Problems</div>
            </div>
          </div>
        </div>
        
        <table>
          <thead>
            <tr>
              <th style="width: 12%">Server</th>
              <th style="width: 10%">Problem Date</th>
              <th style="width: 25%">Problem Description</th>
              <th style="width: 25%">Solution</th>
              <th style="width: 10%">Status</th>
              <th style="width: 10%">Resolved Date</th>
              <th style="width: 8%">Notes</th>
            </tr>
          </thead>
          <tbody>
            ${filteredByDate.map(problem => {
              const server = servers.find(s => s.id === problem.serverId);
              return `
                <tr>
                  <td class="server-name">${server?.name || 'Unknown'}</td>
                  <td class="date-cell">${format(parseISO(problem.date), 'dd/MM/yyyy')}</td>
                  <td class="problem-desc">${problem.description || '-'}</td>
                  <td class="solution-text">${problem.solution || '-'}</td>
                  <td class="date-cell">
                    <span class="${problem.status === 'resolved' ? 'status-resolved' : 'status-open'}">
                      ${problem.status === 'resolved' ? 'Resolved' : 'Open'}
                    </span>
                  </td>
                  <td class="date-cell">
                    ${problem.resolvedDate ? format(parseISO(problem.resolvedDate), 'dd/MM/yyyy') : '-'}
                  </td>
                  <td>${problem.notes || '-'}</td>
                </tr>
              `;
            }).join('')}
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
          <span>${settings.restoreProblemReport?.footerLeft || 'Effective Date'}</span>
          <span>Page 1 of 1 | Generated ${format(new Date(), 'dd/MM/yyyy HH:mm')}</span>
          <span>${settings.restoreProblemReport?.footerRight || 'Document Code'}</span>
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

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-gray-900">Restore Problem Tracking</h2>
        <div className="flex gap-3">
          <button
            onClick={() => setIsAddingProblem(true)}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
          >
            <Plus className="w-4 h-4" />
            Add Problem
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Open Problems</p>
              <p className="text-2xl font-bold text-red-600">{openProblems.length}</p>
            </div>
            <div className="p-3 bg-red-100 rounded-full">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Resolved Problems</p>
              <p className="text-2xl font-bold text-green-600">{resolvedProblems.length}</p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Problems</p>
              <p className="text-2xl font-bold text-blue-600">{restoreProblems.length}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <Clock className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Filters and Export */}
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <div className="flex flex-wrap gap-4 items-center justify-between">
          <div className="flex gap-4 items-center">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-500" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="border border-gray-300 rounded-md px-3 py-2"
              >
                <option value="all">All Problems</option>
                <option value="open">Open Problems</option>
                <option value="resolved">Resolved Problems</option>
              </select>
            </div>
          </div>
          
          <div className="flex gap-3 items-center">
            <div className="flex gap-2 items-center">
              <label className="text-sm font-medium text-gray-700">From:</label>
              <input
                type="date"
                value={dateRange.startDate}
                onChange={(e) => setDateRange({...dateRange, startDate: e.target.value})}
                className="border border-gray-300 rounded-md px-3 py-2 text-sm"
              />
            </div>
            <div className="flex gap-2 items-center">
              <label className="text-sm font-medium text-gray-700">To:</label>
              <input
                type="date"
                value={dateRange.endDate}
                onChange={(e) => setDateRange({...dateRange, endDate: e.target.value})}
                className="border border-gray-300 rounded-md px-3 py-2 text-sm"
              />
            </div>
            <button
              onClick={generateRestoreProblemsPDF}
              className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors"
            >
              <Download className="w-4 h-4" />
              Export PDF
            </button>
          </div>
        </div>
      </div>

      {/* Add Problem Form */}
      {isAddingProblem && (
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="text-lg font-semibold mb-4">Add New Restore Problem</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Server
              </label>
              <select
                value={newProblem.serverId}
                onChange={(e) => setNewProblem({...newProblem, serverId: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2"
              >
                <option value="">Select a server</option>
                {servers.map(server => (
                  <option key={server.id} value={server.id}>{server.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date
              </label>
              <input
                type="date"
                value={newProblem.date}
                onChange={(e) => setNewProblem({...newProblem, date: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Problem Description
              </label>
              <textarea
                value={newProblem.description}
                onChange={(e) => setNewProblem({...newProblem, description: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2 h-24"
                placeholder="Describe the restore problem..."
              />
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <button
              onClick={handleAddProblem}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
            >
              Add Problem
            </button>
            <button
              onClick={() => setIsAddingProblem(false)}
              className="bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Problems List */}
      <div className="space-y-4">
        {(statusFilter === 'all' || statusFilter === 'open') && openProblems.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm border">
            <div className="p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-600" />
                Open Restore Problems ({openProblems.length})
              </h3>
              <div className="space-y-4">
                {openProblems.map(problem => {
                  const server = servers.find(s => s.id === problem.serverId);
                  return (
                    <div key={problem.id} className="border border-red-200 rounded-lg p-4 bg-red-50">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h4 className="font-semibold text-red-800">{server?.name}</h4>
                            <span className="text-sm text-gray-600">{format(parseISO(problem.date), 'dd/MM/yyyy')}</span>
                          </div>
                          <p className="text-gray-700 mb-3">{problem.description}</p>
                          {problem.solution && (
                            <div className="bg-white p-3 rounded border mb-2">
                              <p className="text-sm font-medium text-gray-700 mb-1">Solution:</p>
                              <p className="text-sm text-gray-600">{problem.solution}</p>
                            </div>
                          )}
                          {problem.notes && (
                            <div className="bg-white p-3 rounded border">
                              <p className="text-sm font-medium text-gray-700 mb-1">Notes:</p>
                              <p className="text-sm text-gray-600">{problem.notes}</p>
                            </div>
                          )}
                        </div>
                        <div className="ml-4 flex gap-2">
                          <button
                            onClick={() => setEditingProblem(problem.id)}
                            className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 flex items-center gap-1"
                          >
                            <Edit className="w-3 h-3" />
                            Edit
                          </button>
                          <button
                            onClick={() => setResolvingProblem(problem.id)}
                            className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700"
                          >
                            Mark Resolved
                          </button>
                          <button
                            onClick={() => handleDeleteProblem(problem.id)}
                            className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700 flex items-center gap-1"
                          >
                            <Trash2 className="w-3 h-3" />
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {(statusFilter === 'all' || statusFilter === 'resolved') && resolvedProblems.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm border">
            <div className="p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                Resolved Restore Problems ({resolvedProblems.length})
              </h3>
              <div className="space-y-4">
                {resolvedProblems.map(problem => {
                  const server = servers.find(s => s.id === problem.serverId);
                  return (
                    <div key={problem.id} className="border border-green-200 rounded-lg p-4 bg-green-50">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h4 className="font-semibold text-green-800">{server?.name}</h4>
                            <span className="text-sm text-gray-600">{format(parseISO(problem.date), 'dd/MM/yyyy')}</span>
                            {problem.resolvedDate && (
                              <span className="text-sm text-green-600">
                                (Resolved: {format(parseISO(problem.resolvedDate), 'dd/MM/yyyy')})
                              </span>
                            )}
                          </div>
                          <p className="text-gray-700 mb-3">{problem.description}</p>
                          {problem.solution && (
                            <div className="bg-white p-3 rounded border mb-2">
                              <p className="text-sm font-medium text-gray-700 mb-1">Solution:</p>
                              <p className="text-sm text-gray-600">{problem.solution}</p>
                            </div>
                          )}
                          {problem.notes && (
                            <div className="bg-white p-3 rounded border">
                              <p className="text-sm font-medium text-gray-700 mb-1">Notes:</p>
                              <p className="text-sm text-gray-600">{problem.notes}</p>
                            </div>
                          )}
                        </div>
                        <div className="ml-4 flex items-center gap-2">
                          <button
                            onClick={() => setEditingProblem(problem.id)}
                            className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 flex items-center gap-1"
                          >
                            <Edit className="w-3 h-3" />
                            Edit
                          </button>
                          <div className="flex items-center gap-2">
                            <CheckCircle className="w-5 h-5 text-green-600" />
                            <span className="text-sm text-green-600 font-medium">Resolved</span>
                          </div>
                          <button
                            onClick={() => handleDeleteProblem(problem.id)}
                            className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700 flex items-center gap-1"
                          >
                            <Trash2 className="w-3 h-3" />
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {filteredProblems.length === 0 && (
          <div className="bg-white rounded-lg shadow-sm border p-8 text-center">
            <p className="text-gray-500">No restore problems found matching the selected criteria</p>
          </div>
        )}
      </div>

      {/* Edit Problem Modal */}
      {editingProblem && (
        <ProblemEditModal
          problem={restoreProblems.find(p => p.id === editingProblem)!}
          isOpen={!!editingProblem}
          onClose={() => setEditingProblem(null)}
          onSave={(updates) => {
            handleEditProblem(editingProblem!, updates);
            setEditingProblem(null);
          }}
        />
      )}

      {/* Resolve Problem Modal */}
      {resolvingProblem && (
        <ResolveModal
          problem={restoreProblems.find(p => p.id === resolvingProblem)!}
          isOpen={!!resolvingProblem}
          onClose={() => setResolvingProblem(null)}
          onResolve={(solution, notes) => {
            handleResolveProblem(resolvingProblem, solution, notes);
            setResolvingProblem(null);
          }}
        />
      )}
    </div>
  );
};

export default RestoreProblemTracking;