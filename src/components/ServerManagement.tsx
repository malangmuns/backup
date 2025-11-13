import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { Plus, Edit, Trash2, Server, Save, X } from 'lucide-react';

interface EditingServer {
  id: string;
  name: string;
  description: string;
  environment: 'Production' | 'Staging' | 'Development';
  url: string;
  dailyBackupEnabled: boolean;
  monthlyBackupEnabled: boolean;
}

const ServerManagement: React.FC = () => {
  const { servers, addServer, removeServer, setServers } = useApp();
  const { hasPermission, logActivity } = useAuth();
  const [isAddingServer, setIsAddingServer] = useState(false);
  const [editingServer, setEditingServer] = useState<string | null>(null);
  const [editingData, setEditingData] = useState<EditingServer | null>(null);
  const [newServer, setNewServer] = useState({
    name: '',
    description: '',
    environment: 'Production' as 'Production' | 'Staging' | 'Development',
    url: '',
    dailyBackupEnabled: true,
    monthlyBackupEnabled: true
  });

  const handleAddServer = () => {
    if (newServer.name && newServer.description && newServer.url) {
      addServer({
        id: Date.now().toString(),
        ...newServer,
        createdAt: new Date().toISOString()
      });
      logActivity('CREATE_SERVER', 'Server Management', `Created server: ${newServer.name}`);
      setNewServer({
        name: '',
        description: '',
        environment: 'Production',
        url: '',
        dailyBackupEnabled: true,
        monthlyBackupEnabled: true
      });
      setIsAddingServer(false);
    }
  };

  const handleEditServer = (server: any) => {
    setEditingServer(server.id);
    setEditingData({
      id: server.id,
      name: server.name,
      description: server.description,
      environment: server.environment,
      url: server.url,
      dailyBackupEnabled: server.dailyBackupEnabled,
      monthlyBackupEnabled: server.monthlyBackupEnabled
    });
  };

  const handleSaveEdit = () => {
    if (editingData) {
      const updatedServers = servers.map(server => 
        server.id === editingData.id 
          ? { ...server, ...editingData }
          : server
      );
      setServers(updatedServers);
      logActivity('UPDATE_SERVER', 'Server Management', `Updated server: ${editingData.name}`);
      setEditingServer(null);
      setEditingData(null);
    }
  };

  const handleCancelEdit = () => {
    setEditingServer(null);
    setEditingData(null);
  };

  const handleRemoveServer = (serverId: string) => {
    if (window.confirm('Are you sure you want to remove this server? This will also remove all backup history.')) {
      const server = servers.find(s => s.id === serverId);
      removeServer(serverId);
      if (server) {
        logActivity('DELETE_SERVER', 'Server Management', `Deleted server: ${server.name}`);
      }
    }
  };

  if (!hasPermission('write')) {
    return (
      <div className="bg-white rounded-lg shadow-sm border p-8 text-center">
        <Server className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Access Denied</h3>
        <p className="text-gray-600">You don't have permission to manage servers.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Server Management</h2>
        <button
          onClick={() => setIsAddingServer(true)}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
        >
          <Plus className="w-4 h-4" />
          Add Server
        </button>
      </div>

      {isAddingServer && (
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="text-lg font-semibold mb-4">Add New Server</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Server Name
              </label>
              <input
                type="text"
                value={newServer.name}
                onChange={(e) => setNewServer({...newServer, name: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2"
                placeholder="e.g., Web Server 01"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <input
                type="text"
                value={newServer.description}
                onChange={(e) => setNewServer({...newServer, description: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2"
                placeholder="e.g., Primary web server"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Environment
              </label>
              <select
                value={newServer.environment}
                onChange={(e) => setNewServer({...newServer, environment: e.target.value as any})}
                className="w-full border border-gray-300 rounded-md px-3 py-2"
              >
                <option value="Production">Production</option>
                <option value="Staging">Staging</option>
                <option value="Development">Development</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                URL/Address
              </label>
              <input
                type="text"
                value={newServer.url}
                onChange={(e) => setNewServer({...newServer, url: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2"
                placeholder="e.g., web01.company.com"
              />
            </div>
            <div className="flex gap-4">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={newServer.dailyBackupEnabled}
                  onChange={(e) => setNewServer({...newServer, dailyBackupEnabled: e.target.checked})}
                  className="mr-2"
                />
                Daily Backup Enabled
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={newServer.monthlyBackupEnabled}
                  onChange={(e) => setNewServer({...newServer, monthlyBackupEnabled: e.target.checked})}
                  className="mr-2"
                />
                Monthly Backup Enabled
              </label>
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <button
              onClick={handleAddServer}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
            >
              Add Server
            </button>
            <button
              onClick={() => setIsAddingServer(false)}
              className="bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="grid gap-4">
        {servers.map(server => (
          <div key={server.id} className="bg-white p-6 rounded-lg shadow-sm border">
            {editingServer === server.id ? (
              // Edit Mode
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Server Name
                    </label>
                    <input
                      type="text"
                      value={editingData?.name || ''}
                      onChange={(e) => setEditingData(prev => prev ? {...prev, name: e.target.value} : null)}
                      className="w-full border border-gray-300 rounded-md px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Description
                    </label>
                    <input
                      type="text"
                      value={editingData?.description || ''}
                      onChange={(e) => setEditingData(prev => prev ? {...prev, description: e.target.value} : null)}
                      className="w-full border border-gray-300 rounded-md px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Environment
                    </label>
                    <select
                      value={editingData?.environment || 'Production'}
                      onChange={(e) => setEditingData(prev => prev ? {...prev, environment: e.target.value as any} : null)}
                      className="w-full border border-gray-300 rounded-md px-3 py-2"
                    >
                      <option value="Production">Production</option>
                      <option value="Staging">Staging</option>
                      <option value="Development">Development</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      URL/Address
                    </label>
                    <input
                      type="text"
                      value={editingData?.url || ''}
                      onChange={(e) => setEditingData(prev => prev ? {...prev, url: e.target.value} : null)}
                      className="w-full border border-gray-300 rounded-md px-3 py-2"
                    />
                  </div>
                  <div className="flex gap-4">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={editingData?.dailyBackupEnabled || false}
                        onChange={(e) => setEditingData(prev => prev ? {...prev, dailyBackupEnabled: e.target.checked} : null)}
                        className="mr-2"
                      />
                      Daily Backup Enabled
                    </label>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={editingData?.monthlyBackupEnabled || false}
                        onChange={(e) => setEditingData(prev => prev ? {...prev, monthlyBackupEnabled: e.target.checked} : null)}
                        className="mr-2"
                      />
                      Monthly Backup Enabled
                    </label>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={handleSaveEdit}
                    className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700"
                  >
                    <Save className="w-4 h-4" />
                    Save
                  </button>
                  <button
                    onClick={handleCancelEdit}
                    className="flex items-center gap-2 bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400"
                  >
                    <X className="w-4 h-4" />
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              // View Mode
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="p-3 bg-blue-100 rounded-lg mr-4">
                    <Server className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{server.name}</h3>
                    <p className="text-gray-600">{server.description}</p>
                    <p className="text-sm text-gray-500">{server.url}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    server.environment === 'Production' ? 'bg-red-100 text-red-800' :
                    server.environment === 'Staging' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-blue-100 text-blue-800'
                  }`}>
                    {server.environment}
                  </span>
                  <div className="flex gap-2">
                    {server.dailyBackupEnabled && (
                      <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                        Daily Backup
                      </span>
                    )}
                    {server.monthlyBackupEnabled && (
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                        Monthly Backup
                      </span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEditServer(server)}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleRemoveServer(server.id)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ServerManagement;