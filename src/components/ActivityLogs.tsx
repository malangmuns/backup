import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Activity, Filter, Download, User, Clock } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { supabase } from '../lib/supabase';

const ActivityLogs: React.FC = () => {
  const { activityLogs, users, hasPermission } = useAuth();
  const [filterUser, setFilterUser] = useState<string>('all');
  const [filterAction, setFilterAction] = useState<string>('all');
  const [dateRange, setDateRange] = useState({
    startDate: format(new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd'),
    endDate: format(new Date(), 'yyyy-MM-dd')
  });

  const filteredLogs = activityLogs.filter(log => {
    if (filterUser !== 'all' && log.userId !== filterUser) return false;
    if (filterAction !== 'all' && log.action !== filterAction) return false;
    
    const logDate = log.timestamp.split('T')[0];
    if (logDate < dateRange.startDate || logDate > dateRange.endDate) return false;
    
    return true;
  });

  const uniqueActions = [...new Set(activityLogs.map(log => log.action))];

  const getActionColor = (action: string) => {
    switch (action) {
      case 'LOGIN':
        return 'bg-green-100 text-green-800';
      case 'LOGOUT':
        return 'bg-gray-100 text-gray-800';
      case 'CREATE_USER':
        return 'bg-blue-100 text-blue-800';
      case 'UPDATE_USER':
        return 'bg-yellow-100 text-yellow-800';
      case 'DELETE_USER':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-purple-100 text-purple-800';
    }
  };

  const exportLogs = () => {
    const csvContent = [
      ['Timestamp', 'User', 'Action', 'Target', 'Details', 'IP Address'],
      ...filteredLogs.map(log => {
        const user = users.find(u => u.id === log.userId);
        return [
          format(parseISO(log.timestamp), 'dd/MM/yyyy HH:mm:ss'),
          user?.username || 'Unknown',
          log.action,
          log.target,
          log.details,
          log.ipAddress || 'N/A'
        ];
      })
    ].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `activity-logs-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const exportAndClearLogs = async () => {
    if (!window.confirm('Are you sure you want to export and clear all activity logs? This action cannot be undone.')) {
      return;
    }

    // Export first
    exportLogs();

    try {
      // Clear logs from database
      const { error } = await supabase
        .from('activity_logs')
        .delete()
        .neq('id', '00000000-0000-0000-0000-000000000000'); // Delete all records

      if (error) throw error;

      // Refresh activity logs
      await refreshActivityLogs();
      
      alert('Activity logs have been exported and cleared successfully!');
    } catch (error) {
      console.error('Error clearing logs:', error);
      alert('Failed to clear activity logs. Please try again.');
    }
  };
  if (!hasPermission('admin')) {
    return (
      <div className="bg-white rounded-lg shadow-sm border p-8 text-center">
        <Activity className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Access Denied</h3>
        <p className="text-gray-600">You don't have permission to view activity logs.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Activity Logs</h2>
        <div className="flex gap-2">
          <button
            onClick={exportLogs}
            className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
          <button
            onClick={exportAndClearLogs}
            className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700"
          >
            <Download className="w-4 h-4" />
            Export & Clear
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Activities</p>
              <p className="text-2xl font-bold text-blue-600">{activityLogs.length}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <Activity className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Today's Activities</p>
              <p className="text-2xl font-bold text-green-600">
                {activityLogs.filter(log => 
                  log.timestamp.startsWith(format(new Date(), 'yyyy-MM-dd'))
                ).length}
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <Clock className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Active Users</p>
              <p className="text-2xl font-bold text-purple-600">
                {users.filter(u => u.isActive).length}
              </p>
            </div>
            <div className="p-3 bg-purple-100 rounded-full">
              <User className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Filtered Results</p>
              <p className="text-2xl font-bold text-orange-600">{filteredLogs.length}</p>
            </div>
            <div className="p-3 bg-orange-100 rounded-full">
              <Filter className="w-6 h-6 text-orange-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <div className="flex flex-wrap gap-4 items-center">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-500" />
            <select
              value={filterUser}
              onChange={(e) => setFilterUser(e.target.value)}
              className="border border-gray-300 rounded-md px-3 py-2"
            >
              <option value="all">All Users</option>
              {users.map(user => (
                <option key={user.id} value={user.id}>{user.username}</option>
              ))}
            </select>
          </div>
          
          <select
            value={filterAction}
            onChange={(e) => setFilterAction(e.target.value)}
            className="border border-gray-300 rounded-md px-3 py-2"
          >
            <option value="all">All Actions</option>
            {uniqueActions.map(action => (
              <option key={action} value={action}>{action}</option>
            ))}
          </select>
          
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
        </div>
      </div>

      {/* Activity Logs */}
      <div className="bg-white rounded-lg shadow-sm border">
        <div className="p-6">
          <h3 className="text-lg font-semibold mb-4">Recent Activities ({filteredLogs.length})</h3>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {filteredLogs.map(log => {
              const user = users.find(u => u.id === log.userId);
              return (
                <div key={log.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-blue-100 rounded-full">
                        <Activity className="w-4 h-4 text-blue-600" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-gray-900">
                            {user?.fullName || 'Unknown User'}
                          </span>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getActionColor(log.action)}`}>
                            {log.action}
                          </span>
                        </div>
                        <p className="text-sm text-gray-700 mb-1">{log.details}</p>
                        <div className="flex items-center gap-4 text-xs text-gray-500">
                          <span>Target: {log.target}</span>
                          {log.ipAddress && <span>IP: {log.ipAddress}</span>}
                        </div>
                      </div>
                    </div>
                    <div className="text-right text-xs text-gray-500">
                      <p>{format(parseISO(log.timestamp), 'dd/MM/yyyy')}</p>
                      <p>{format(parseISO(log.timestamp), 'HH:mm:ss')}</p>
                    </div>
                  </div>
                </div>
              );
            })}
            
            {filteredLogs.length === 0 && (
              <div className="text-center py-8">
                <Activity className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No activity logs found matching the selected criteria</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ActivityLogs;