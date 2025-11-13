export interface Server {
  id: string;
  name: string;
  description: string;
  environment: 'Production' | 'Staging' | 'Development';
  url: string;
  dailyBackupEnabled: boolean;
  monthlyBackupEnabled: boolean;
  createdAt: string;
}

export interface BackupStatus {
  id: string;
  serverId: string;
  date: string;
  status: 'success' | 'warning' | 'failed';
  type: 'daily' | 'monthly';
  notes?: string;
  createdAt: string;
}

export interface Problem {
  id: string;
  serverId: string;
  date: string;
  description: string;
  solution?: string;
  notes?: string;
  resolvedDate?: string;
  status: 'open' | 'resolved';
  createdAt: string;
}

export interface Settings {
  companyName: string;
  logoUrl: string;
  backupReport: {
    footerLeft: string;
    footerRight: string;
    reportFooter: string;
  };
  problemReport: {
    footerLeft: string;
    footerRight: string;
    reportFooter: string;
  };
  restoreReport: {
    footerLeft: string;
    footerRight: string;
    reportFooter: string;
  };
  restoreProblemReport: {
    footerLeft: string;
    footerRight: string;
    reportFooter: string;
  };
}

export interface BackupCalendarData {
  date: string;
  status: 'success' | 'warning' | 'failed' | 'no-data';
  type: 'daily' | 'monthly';
  serverId: string;
}

export interface User {
  id: string;
  username: string;
  password: string;
  email: string;
  fullName: string;
  role: 'admin' | 'editor' | 'viewer';
  isActive: boolean;
  lastLogin?: string;
  createdAt: string;
  createdBy: string;
}

export interface ActivityLog {
  id: string;
  userId: string;
  action: string;
  target: string;
  details: string;
  timestamp: string;
  ipAddress?: string;
}

export interface RestoreRecord {
  id: string;
  serverId: string;
  date: string;
  status: 'success' | 'warning' | 'failed';
  type: 'quarterly';
  notes?: string;
  restoredBy: string;
  createdAt: string;
}

export interface RestoreProblem {
  id: string;
  serverId: string;
  date: string;
  description: string;
  solution?: string;
  notes?: string;
  resolvedDate?: string;
  status: 'open' | 'resolved';
  createdAt: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  currentUser: User | null;
  token: string | null;
}