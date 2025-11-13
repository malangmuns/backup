import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Lock, User, Eye, EyeOff, Shield } from 'lucide-react';
import { testConnection, supabase } from '../lib/supabase';

const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [connectionStatus, setConnectionStatus] = useState<'checking' | 'connected' | 'failed'>('checking');
  const [isSettingUpData, setIsSettingUpData] = useState(false);

  // Test connection on component mount
  React.useEffect(() => {
    const checkConnection = async () => {
      const isConnected = await testConnection();
      setConnectionStatus(isConnected ? 'connected' : 'failed');
    };
    checkConnection();
  }, []);

  const setupSampleData = async () => {
    setIsSettingUpData(true);
    setError('');
    
    try {
      // Check if users already exist
      const { data: existingUsers, error: checkError } = await supabase
        .from('users')
        .select('count')
        .limit(1);
      
      if (checkError) {
        console.error('Error checking existing users:', checkError);
        setError('Failed to check existing data. Please ensure your database tables are created.');
        return;
      }
      
      // If no users exist, create sample data
      if (!existingUsers || existingUsers.length === 0) {
        console.log('No users found, creating sample data...');
        
        // Insert sample users
        const { error: usersError } = await supabase
          .from('users')
          .insert([
            {
              username: 'admin',
              password: 'admin',
              email: 'admin@company.com',
              full_name: 'System Administrator',
              role: 'admin',
              is_active: true,
              created_by: 'system'
            },
            {
              username: 'editor1',
              password: 'demo123',
              email: 'editor@company.com',
              full_name: 'Backup Editor',
              role: 'editor',
              is_active: true,
              created_by: 'system'
            },
            {
              username: 'viewer1',
              password: 'demo123',
              email: 'viewer@company.com',
              full_name: 'Report Viewer',
              role: 'viewer',
              is_active: true,
              created_by: 'system'
            }
          ]);
        
        if (usersError) {
          console.error('Error creating users:', usersError);
          setError('Failed to create sample users: ' + usersError.message);
          return;
        }
        
        console.log('Sample users created successfully!');
        setError('');
        alert('Sample data created successfully! You can now login with the demo accounts.');
      } else {
        console.log('Users already exist, no need to create sample data');
        setError('');
        alert('Sample data already exists. You can login with the demo accounts.');
      }
    } catch (err) {
      console.error('Error setting up sample data:', err);
      setError('Failed to setup sample data: ' + (err as Error).message);
    } finally {
      setIsSettingUpData(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (connectionStatus === 'failed') {
      setError('Database connection failed. Please check your Supabase configuration.');
      return;
    }
    
    setIsLoading(true);
    setError('');

    try {
      console.log('Submitting login form...');
      const success = await login(formData.username, formData.password);
      if (!success) {
        setError('Invalid username or password');
      }
    } catch (err) {
      console.error('Login error:', err);
      setError('Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const testLogin = (username: string, password: string) => {
    setFormData({ username, password });
  };
  const demoAccounts = [
    { username: 'admin', password: 'admin', role: 'Administrator', description: 'Full system access' },
    { username: 'editor1', password: 'demo123', role: 'Editor', description: 'Can edit servers and backup status' },
    { username: 'viewer1', password: 'demo123', role: 'Viewer', description: 'Read-only access' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        {/* Login Form */}
        <div className="bg-white rounded-lg shadow-xl p-8">
          <div className="text-center mb-8">
            <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
              <Shield className="w-8 h-8 text-blue-600" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Server Backup System</h1>
            <p className="text-gray-600 mt-2">Sign in to your account</p>
          </div>

          {/* Connection Status */}
          <div className={`mb-4 p-3 rounded-md ${
            connectionStatus === 'checking' ? 'bg-blue-100 text-blue-700' :
            connectionStatus === 'connected' ? 'bg-green-100 text-green-700' :
            'bg-red-100 text-red-700'
          }`}>
            {connectionStatus === 'checking' && 'Checking database connection...'}
            {connectionStatus === 'connected' && '✅ Database connected successfully'}
            {connectionStatus === 'failed' && '❌ Database connection failed'}
          </div>
          {error && (
            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-md">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Username
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter your username"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter your password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading || connectionStatus !== 'connected'}
              className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isLoading ? 'Signing in...' : 
               connectionStatus !== 'connected' ? 'Database Disconnected' : 
               'Sign In'}
            </button>
          </form>
        </div>

      </div>
    </div>
  );
};

export default LoginPage;