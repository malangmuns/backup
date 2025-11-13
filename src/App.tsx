import React, { useState } from 'react';
import { AppProvider } from './context/AppContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginPage from './components/LoginPage';
import Layout from './components/Layout';
import Navigation from './components/Navigation';
import StatusDashboard from './components/StatusDashboard';
import ServerManagement from './components/ServerManagement';
import ProblemTracking from './components/ProblemTracking';
import RestoreManagement from './components/RestoreManagement';
import UserManagement from './components/UserManagement';
import ActivityLogs from './components/ActivityLogs';
import Settings from './components/Settings';

const AppContent: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState('status');

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'status':
        return <StatusDashboard />;
      case 'servers':
        return <ServerManagement />;
      case 'restore':
        return <RestoreManagement />;
      case 'users':
        return <UserManagement />;
      case 'logs':
        return <ActivityLogs />;
      case 'settings':
        return <Settings />;
      default:
        return <StatusDashboard />;
    }
  };

  return (
    <Layout>
      <Navigation activeTab={activeTab} onTabChange={setActiveTab} />
      {renderContent()}
    </Layout>
  );
};

function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <AppContent />
      </AppProvider>
    </AuthProvider>
  );
}

export default App;