import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, ActivityLog, AuthState } from '../types';
import { supabase, testConnection } from '../lib/supabase';

interface AuthContextType extends AuthState {
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  users: User[];
  activityLogs: ActivityLog[];
  loading: boolean;
  addUser: (user: Omit<User, 'id' | 'createdAt'>) => Promise<void>;
  updateUser: (userId: string, updates: Partial<User>) => Promise<void>;
  deleteUser: (userId: string) => Promise<void>;
  logActivity: (action: string, target: string, details: string) => Promise<void>;
  hasPermission: (action: 'read' | 'write' | 'admin') => boolean;
  refreshUsers: () => Promise<void>;
  refreshActivityLogs: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [authState, setAuthState] = useState<AuthState>({
    isAuthenticated: false,
    currentUser: null,
    token: null
  });
  const [users, setUsers] = useState<User[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);

  // Load users from Supabase
  const loadUsers = async () => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .order('created_at', { ascending: true });
      
      if (error) throw error;
      
      const mappedUsers: User[] = data.map(user => ({
        id: user.id,
        username: user.username || '',
        password: user.password || '', // In a real app, do not expose or store plain passwords
        email: user.email || '',
        fullName: user.full_name || '',
        role: user.role as 'admin' | 'editor' | 'viewer',
        isActive: user.is_active ?? true,
        lastLogin: user.last_login || undefined,
        createdAt: user.created_at || new Date().toISOString(),
        createdBy: user.created_by || 'system'
      }));
      
      setUsers(mappedUsers);
      console.log('Users loaded successfully.');
    } catch (error) {
      console.error('Error loading users:', error);
    }
  };

  // Load activity logs from Supabase
  const loadActivityLogs = async () => {
    try {
      const { data, error } = await supabase
        .from('activity_logs')
        .select('*')
        .order('timestamp', { ascending: false })
        .limit(1000);
      
      if (error) throw error;
      
      const mappedLogs: ActivityLog[] = data.map(log => ({
        id: log.id,
        userId: log.user_id || '',
        action: log.action || '',
        target: log.target || '',
        details: log.details || '',
        timestamp: log.timestamp || new Date().toISOString(),
        ipAddress: log.ip_address || undefined
      }));
      
      setActivityLogs(mappedLogs);
      console.log('Activity logs loaded successfully.');
    } catch (error) {
      console.error('Error loading activity logs:', error);
    }
  };

  const refreshUsers = async () => {
    await loadUsers();
  };

  const refreshActivityLogs = async () => {
    await loadActivityLogs();
  };

  useEffect(() => {
    const initAuth = async () => {
      setLoading(true);
      
      // Test Supabase connection first
      console.log('Testing Supabase connection...');
      const connectionOk = await testConnection();
      if (!connectionOk) {
        console.error('Failed to connect to Supabase');
        setLoading(false);
        return;
      }
      
      // Check for existing session
      const savedAuth = localStorage.getItem('auth');
      if (savedAuth) {
        try {
          const parsed = JSON.parse(savedAuth);
          setAuthState(parsed);
        } catch (error) {
          console.error('Error parsing saved auth state:', error);
          localStorage.removeItem('auth');
        }
      }

      // Load users and activity logs
      await Promise.all([loadUsers(), loadActivityLogs()]);
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (username: string, password: string): Promise<boolean> => {
    try {
      console.log('Attempting login for username:', username);
      
      // *** แก้ไขตรงนี้: ใช้ .maybeSingle() แทน .single() ***
      // .maybeSingle() จะคืนค่า null ถ้าไม่พบข้อมูล หรือ object ถ้าพบ 1 แถว
      // และจะ throw error ถ้าพบมากกว่า 1 แถว (ซึ่งควรจัดการให้ username unique)
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('username', username)
        .eq('is_active', true)
        .maybeSingle(); 
      
      if (error) {
        console.error('Supabase query error during login:', error);
        return false;
      }

      console.log('Login query result:', { data, error });

      if (!data) {
        // ไม่พบผู้ใช้งานหรือผู้ใช้งานไม่ active
        console.warn(`Login failed: User '${username}' not found or inactive.`);
        return false;
      }
      
      // Simple password check (ใน Production ควรใช้การ Hashing ที่เหมาะสม เช่น bcrypt)
      if (data.password !== password) {
        console.warn(`Login failed: Incorrect password for user '${username}'.`);
        return false;
      }
      
      console.log('Login successful for user:', username);
      
      const user: User = {
        id: data.id,
        username: data.username || '',
        password: data.password || '',
        email: data.email || '',
        fullName: data.full_name || '',
        role: data.role as 'admin' | 'editor' | 'viewer',
        isActive: data.is_active ?? true,
        lastLogin: new Date().toISOString(),
        createdAt: data.created_at || new Date().toISOString(),
        createdBy: data.created_by || 'system'
      };

      const token = 'demo-token-' + Date.now(); // Token จำลอง
      const newAuthState = {
        isAuthenticated: true,
        currentUser: user,
        token
      };
      
      setAuthState(newAuthState);
      localStorage.setItem('auth', JSON.stringify(newAuthState));
      
      // Update user's last login
      const { error: updateError } = await supabase
        .from('users')
        .update({ last_login: user.lastLogin })
        .eq('id', user.id);

      if (updateError) {
        console.error('Error updating last login:', updateError);
      }
      
      // Log activity
      await logActivity('LOGIN', 'System', `User ${username} logged in`);
      
      // Refresh users to update last login
      await loadUsers();
      
      console.log(`User '${username}' logged in successfully.`);
      return true;
    } catch (error) {
      console.error('An unexpected error occurred during login:', error);
      return false;
    }
  };

  const logout = async () => {
    if (authState.currentUser) {
      await logActivity('LOGOUT', 'System', `User ${authState.currentUser.username} logged out`);
      console.log(`User '${authState.currentUser.username}' logged out.`);
    }
    
    setAuthState({
      isAuthenticated: false,
      currentUser: null,
      token: null
    });
    localStorage.removeItem('auth');
  };

  const addUser = async (userData: Omit<User, 'id' | 'createdAt'>) => {
    try {
      const { data, error } = await supabase
        .from('users')
        .insert({
          username: userData.username,
          password: userData.password,
          email: userData.email,
          full_name: userData.fullName,
          role: userData.role,
          is_active: userData.isActive,
          created_by: userData.createdBy
        })
        .select()
        .single(); // .single() ตรงนี้ถูกต้องเพราะคาดหวัง 1 แถวที่เพิ่ง insert

      if (error) throw error;

      const newUser: User = {
        id: data.id,
        username: data.username || '',
        password: data.password || '',
        email: data.email || '',
        fullName: data.full_name || '',
        role: data.role,
        isActive: data.is_active ?? true,
        lastLogin: data.last_login || undefined,
        createdAt: data.created_at || new Date().toISOString(),
        createdBy: data.created_by || 'system'
      };
      
      setUsers(prev => [...prev, newUser]);
      await logActivity('CREATE_USER', 'User Management', `Created user: ${newUser.username}`);
      console.log(`User '${newUser.username}' added successfully.`);
    } catch (error) {
      console.error('Error adding user:', error);
      throw error;
    }
  };

  const updateUser = async (userId: string, updates: Partial<User>) => {
    try {
      const { data, error } = await supabase
        .from('users')
        .update({
          username: updates.username,
          password: updates.password,
          email: updates.email,
          full_name: updates.fullName,
          role: updates.role,
          is_active: updates.isActive
        })
        .eq('id', userId)
        .select()
        .single(); // .single() ตรงนี้ถูกต้องเพราะ update โดย id

      if (error) throw error;

      setUsers(prev => prev.map(user => 
        user.id === userId ? {
          ...user,
          username: data.username || user.username,
          password: data.password || user.password,
          email: data.email || user.email,
          fullName: data.full_name || user.fullName,
          role: data.role || user.role,
          isActive: data.is_active ?? user.isActive
        } : user
      ));
      
      const user = users.find(u => u.id === userId);
      if (user) {
        await logActivity('UPDATE_USER', 'User Management', `Updated user: ${user.username}`);
        console.log(`User '${user.username}' updated successfully.`);
      }
    } catch (error) {
      console.error('Error updating user:', error);
      throw error;
    }
  };

  const deleteUser = async (userId: string) => {
    try {
      const user = users.find(u => u.id === userId);
      
      const { error } = await supabase
        .from('users')
        .delete()
        .eq('id', userId);

      if (error) throw error;

      setUsers(prev => prev.filter(user => user.id !== userId));
      
      if (user) {
        await logActivity('DELETE_USER', 'User Management', `Deleted user: ${user.username}`);
        console.log(`User '${user.username}' deleted successfully.`);
      }
    } catch (error) {
      console.error('Error deleting user:', error);
      throw error;
    }
  };

  const logActivity = async (action: string, target: string, details: string) => {
    if (!authState.currentUser) return;
    
    try {
      const { data, error } = await supabase
        .from('activity_logs')
        .insert({
          user_id: authState.currentUser.id,
          action,
          target,
          details,
          ip_address: '192.168.1.100' // Demo IP
        })
        .select()
        .single(); // .single() ตรงนี้ถูกต้องเพราะ insert 1 แถว

      if (error) throw error;

      const newLog: ActivityLog = {
        id: data.id,
        userId: data.user_id,
        action: data.action,
        target: data.target,
        details: data.details,
        timestamp: data.timestamp || new Date().toISOString(),
        ipAddress: data.ip_address || undefined
      };
      
      setActivityLogs(prev => [newLog, ...prev].slice(0, 1000)); // Keep last 1000 logs
      console.log(`Activity logged: ${action} - ${target}`);
    } catch (error) {
      console.error('Error logging activity:', error);
    }
  };

  const hasPermission = (action: 'read' | 'write' | 'admin'): boolean => {
    if (!authState.currentUser) return false;
    
    const { role } = authState.currentUser;
    
    switch (action) {
      case 'read':
        return ['admin', 'editor', 'viewer'].includes(role);
      case 'write':
        return ['admin', 'editor'].includes(role);
      case 'admin':
        return role === 'admin';
      default:
        return false;
    }
  };

  return (
    <AuthContext.Provider value={{
      ...authState,
      login,
      logout,
      users,
      activityLogs,
      loading,
      addUser,
      updateUser,
      deleteUser,
      logActivity,
      hasPermission,
      refreshUsers,
      refreshActivityLogs
    }}>
      {children}
    </AuthContext.Provider>
  );
};
