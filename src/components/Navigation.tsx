import React from 'react';
import { Monitor, Server, AlertTriangle, Settings, Users, Activity, RotateCcw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface NavigationProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const Navigation: React.FC<NavigationProps> = ({ activeTab, onTabChange }) => {
  const { hasPermission } = useAuth();

  const tabs = [
    { id: 'status', label: 'Backup Management', icon: Monitor },
    { id: 'restore', label: 'Restore Management', icon: RotateCcw },
    { id: 'servers', label: 'Server Management', icon: Server },
    ...(hasPermission('admin') ? [
      { id: 'users', label: 'User Management', icon: Users },
      { id: 'logs', label: 'Activity Logs', icon: Activity }
    ] : []),
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  return (
    <nav className="bg-white rounded-lg shadow-sm border mb-6">
      <div className="flex space-x-1 p-1">
        {tabs.map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`flex items-center px-4 py-3 rounded-md text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? 'bg-blue-100 text-blue-700'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <Icon className="w-5 h-5 mr-2" />
              {tab.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default Navigation;