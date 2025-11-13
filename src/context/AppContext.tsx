import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Server, BackupStatus, Problem, Settings, RestoreRecord } from '../types';
import { supabase } from '../lib/supabase';

interface AppContextType {
  servers: Server[];
  backupStatuses: BackupStatus[];
  problems: Problem[];
  restoreRecords: RestoreRecord[];
  settings: Settings;
  loading: boolean;
  setServers: (servers: Server[]) => void;
  setBackupStatuses: (statuses: BackupStatus[]) => void;
  setProblems: (problems: Problem[]) => void;
  setRestoreRecords: (records: RestoreRecord[]) => void;
  setSettings: (settings: Settings) => void;
  addServer: (server: Omit<Server, 'id' | 'createdAt'>) => Promise<void>;
  removeServer: (serverId: string) => Promise<void>;
  addBackupStatus: (status: Omit<BackupStatus, 'id' | 'createdAt'>) => Promise<void>;
  updateBackupStatus: (statusId: string, status: Partial<BackupStatus>) => Promise<void>;
  addProblem: (problem: Omit<Problem, 'id' | 'createdAt'>) => Promise<void>;
  updateProblem: (problemId: string, problem: Partial<Problem>) => Promise<void>;
  deleteProblem: (problemId: string) => Promise<void>;
  addRestoreRecord: (record: Omit<RestoreRecord, 'id' | 'createdAt'>) => Promise<void>;
  updateRestoreRecord: (recordId: string, record: Partial<RestoreRecord>) => Promise<void>;
  deleteRestoreRecord: (recordId: string) => Promise<void>;
  refreshData: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

const defaultSettings: Settings = {
  companyName: 'THAI TAKAGI SEIKO CO., LTD.',
  logoUrl: 'https://lh3.googleusercontent.com/d/1rmqu0p9x2juZP8UY_YZmLychzvFzpQbQ',
  backupReport: {
    footerLeft: 'Effective 10/07/2025',
    footerRight: 'FM-AD-15-00',
    reportFooter: 'Server Backup Status Check Sheet'
  },
  problemReport: {
    footerLeft: 'Effective 10/07/2025',
    footerRight: 'FM-AD-14-00',
    reportFooter: 'Problem Tracking Report'
  },
  restoreReport: {
    footerLeft: 'Effective 10/07/2025',
    footerRight: 'FM-AD-16-00',
    reportFooter: 'Server Restore Status Report'
  },
  restoreProblemReport: {
    footerLeft: 'Effective 10/07/2025',
    footerRight: 'FM-AD-17-00',
    reportFooter: 'Restore Problem Tracking Report'
  }
};

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [servers, setServers] = useState<Server[]>([]);
  const [backupStatuses, setBackupStatuses] = useState<BackupStatus[]>([]);
  const [problems, setProblems] = useState<Problem[]>([]);
  const [restoreRecords, setRestoreRecords] = useState<RestoreRecord[]>([]);
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [loading, setLoading] = useState(true);

  // Load data from Supabase
  const loadServers = async () => {
    try {
      const { data, error } = await supabase
        .from('servers')
        .select('*')
        .order('created_at', { ascending: true });
      
      if (error) throw error;
      
      const mappedServers: Server[] = data.map(server => ({
        id: server.id,
        name: server.name,
        description: server.description || '',
        environment: server.environment || 'Production',
        url: server.url || '',
        dailyBackupEnabled: server.daily_backup_enabled ?? true,
        monthlyBackupEnabled: server.monthly_backup_enabled ?? true,
        createdAt: server.created_at || new Date().toISOString()
      }));
      
      setServers(mappedServers);
    } catch (error) {
      console.error('Error loading servers:', error);
    }
  };

  const loadBackupStatuses = async () => {
    try {
      const { data, error } = await supabase
        .from('backup_statuses')
        .select('*')
        .order('date', { ascending: false });
      
      if (error) throw error;
      
      const mappedStatuses: BackupStatus[] = data.map(status => ({
        id: status.id,
        serverId: status.server_id,
        date: status.date,
        status: status.status as 'success' | 'warning' | 'failed',
        type: status.type as 'daily' | 'monthly',
        notes: status.notes || undefined,
        createdAt: status.created_at || new Date().toISOString()
      }));
      
      setBackupStatuses(mappedStatuses);
    } catch (error) {
      console.error('Error loading backup statuses:', error);
    }
  };

  const loadProblems = async () => {
    try {
      const { data, error } = await supabase
        .from('problems')
        .select('*')
        .order('date', { ascending: false });
      
      if (error) throw error;
      
      const mappedProblems: Problem[] = data.map(problem => ({
        id: problem.id,
        serverId: problem.server_id,
        date: problem.date,
        description: problem.description || '',
        solution: problem.solution || undefined,
        notes: problem.notes || undefined,
        resolvedDate: problem.resolved_date || undefined,
        status: problem.status as 'open' | 'resolved',
        createdAt: problem.created_at || new Date().toISOString()
      }));
      
      setProblems(mappedProblems);
    } catch (error) {
      console.error('Error loading problems:', error);
    }
  };

  const loadRestoreRecords = async () => {
    try {
      const { data, error } = await supabase
        .from('restore_records')
        .select('*')
        .order('date', { ascending: false });
      
      if (error) throw error;
      
      const mappedRecords: RestoreRecord[] = data.map(record => ({
        id: record.id,
        serverId: record.server_id,
        date: record.date,
        status: record.status as 'success' | 'warning' | 'failed',
        type: record.type as 'quarterly',
        notes: record.notes || undefined,
        restoredBy: record.restored_by || '',
        createdAt: record.created_at || new Date().toISOString()
      }));
      
      setRestoreRecords(mappedRecords);
    } catch (error) {
      console.error('Error loading restore records:', error);
    }
  };

  const refreshData = async () => {
    setLoading(true);
    await Promise.all([
      loadServers(),
      loadBackupStatuses(),
      loadProblems(),
      loadRestoreRecords()
    ]);
    setLoading(false);
  };

  useEffect(() => {
    refreshData();
  }, []);

  const addServer = async (serverData: Omit<Server, 'id' | 'createdAt'>) => {
    try {
      const { data, error } = await supabase
        .from('servers')
        .insert({
          name: serverData.name,
          description: serverData.description,
          environment: serverData.environment,
          url: serverData.url,
          daily_backup_enabled: serverData.dailyBackupEnabled,
          monthly_backup_enabled: serverData.monthlyBackupEnabled
        })
        .select()
        .single();

      if (error) throw error;

      const newServer: Server = {
        id: data.id,
        name: data.name,
        description: data.description || '',
        environment: data.environment || 'Production',
        url: data.url || '',
        dailyBackupEnabled: data.daily_backup_enabled ?? true,
        monthlyBackupEnabled: data.monthly_backup_enabled ?? true,
        createdAt: data.created_at || new Date().toISOString()
      };

      setServers(prev => [...prev, newServer]);
    } catch (error) {
      console.error('Error adding server:', error);
      throw error;
    }
  };

  const removeServer = async (serverId: string) => {
    try {
      const { error } = await supabase
        .from('servers')
        .delete()
        .eq('id', serverId);

      if (error) throw error;

      setServers(prev => prev.filter(s => s.id !== serverId));
      setBackupStatuses(prev => prev.filter(s => s.serverId !== serverId));
      setProblems(prev => prev.filter(p => p.serverId !== serverId));
    } catch (error) {
      console.error('Error removing server:', error);
      throw error;
    }
  };

  const addBackupStatus = async (statusData: Omit<BackupStatus, 'id' | 'createdAt'>) => {
    try {
      const { data, error } = await supabase
        .from('backup_statuses')
        .insert({
          server_id: statusData.serverId,
          date: statusData.date,
          status: statusData.status,
          type: statusData.type,
          notes: statusData.notes
        })
        .select()
        .single();

      if (error) throw error;

      const newStatus: BackupStatus = {
        id: data.id,
        serverId: data.server_id,
        date: data.date,
        status: data.status,
        type: data.type,
        notes: data.notes || undefined,
        createdAt: data.created_at || new Date().toISOString()
      };

      setBackupStatuses(prev => [...prev, newStatus]);
    } catch (error) {
      console.error('Error adding backup status:', error);
      throw error;
    }
  };

  const updateBackupStatus = async (statusId: string, updates: Partial<BackupStatus>) => {
    try {
      if (updates.status === 'no-data') {
        // Remove the status entry
        const { error } = await supabase
          .from('backup_statuses')
          .delete()
          .eq('id', statusId);

        if (error) throw error;
        setBackupStatuses(prev => prev.filter(s => s.id !== statusId));
      } else {
        const { data, error } = await supabase
          .from('backup_statuses')
          .update({
            status: updates.status,
            notes: updates.notes
          })
          .eq('id', statusId)
          .select()
          .single();

        if (error) throw error;

        setBackupStatuses(prev => 
          prev.map(s => s.id === statusId ? {
            ...s,
            status: data.status,
            notes: data.notes || undefined
          } : s)
        );
      }
    } catch (error) {
      console.error('Error updating backup status:', error);
      throw error;
    }
  };

  const addProblem = async (problemData: Omit<Problem, 'id' | 'createdAt'>) => {
    try {
      const { data, error } = await supabase
        .from('problems')
        .insert({
          server_id: problemData.serverId,
          date: problemData.date,
          description: problemData.description,
          solution: problemData.solution,
          notes: problemData.notes,
          resolved_date: problemData.resolvedDate,
          status: problemData.status
        })
        .select()
        .single();

      if (error) throw error;

      const newProblem: Problem = {
        id: data.id,
        serverId: data.server_id,
        date: data.date,
        description: data.description || '',
        solution: data.solution || undefined,
        notes: data.notes || undefined,
        resolvedDate: data.resolved_date || undefined,
        status: data.status,
        createdAt: data.created_at || new Date().toISOString()
      };

      setProblems(prev => [...prev, newProblem]);
    } catch (error) {
      console.error('Error adding problem:', error);
      throw error;
    }
  };

  const updateProblem = async (problemId: string, updates: Partial<Problem>) => {
    try {
      const { data, error } = await supabase
        .from('problems')
        .update({
          description: updates.description,
          solution: updates.solution,
          notes: updates.notes,
          resolved_date: updates.resolvedDate,
          status: updates.status
        })
        .eq('id', problemId)
        .select()
        .single();

      if (error) throw error;

      setProblems(prev => 
        prev.map(p => p.id === problemId ? {
          ...p,
          description: data.description || '',
          solution: data.solution || undefined,
          notes: data.notes || undefined,
          resolvedDate: data.resolved_date || undefined,
          status: data.status
        } : p)
      );
    } catch (error) {
      console.error('Error updating problem:', error);
      throw error;
    }
  };

  const addRestoreRecord = async (recordData: Omit<RestoreRecord, 'id' | 'createdAt'>) => {
    try {
      const { data, error } = await supabase
        .from('restore_records')
        .insert({
          server_id: recordData.serverId,
          date: recordData.date,
          status: recordData.status,
          type: recordData.type,
          notes: recordData.notes,
          restored_by: recordData.restoredBy
        })
        .select()
        .single();

      if (error) throw error;

      const newRecord: RestoreRecord = {
        id: data.id,
        serverId: data.server_id,
        date: data.date,
        status: data.status,
        type: data.type,
        notes: data.notes || undefined,
        restoredBy: data.restored_by || '',
        createdAt: data.created_at || new Date().toISOString()
      };

      setRestoreRecords(prev => [...prev, newRecord]);
    } catch (error) {
      console.error('Error adding restore record:', error);
      throw error;
    }
  };

  const updateRestoreRecord = async (recordId: string, updates: Partial<RestoreRecord>) => {
    try {
      const { data, error } = await supabase
        .from('restore_records')
        .update({
          status: updates.status,
          notes: updates.notes,
          restored_by: updates.restoredBy
        })
        .eq('id', recordId)
        .select()
        .single();

      if (error) throw error;

      setRestoreRecords(prev => 
        prev.map(r => r.id === recordId ? {
          ...r,
          status: data.status,
          notes: data.notes || undefined,
          restoredBy: data.restored_by || ''
        } : r)
      );
    } catch (error) {
      console.error('Error updating restore record:', error);
      throw error;
    }
  };

  const deleteRestoreRecord = async (recordId: string) => {
    try {
      const { error } = await supabase
        .from('restore_records')
        .delete()
        .eq('id', recordId);

      if (error) throw error;

      setRestoreRecords(prev => prev.filter(r => r.id !== recordId));
    } catch (error) {
      console.error('Error deleting restore record:', error);
      throw error;
    }
  };

  return (
    <AppContext.Provider value={{
      servers,
      backupStatuses,
      problems,
      restoreRecords,
      settings,
      loading,
      setServers,
      setBackupStatuses,
      setProblems,
      setRestoreRecords,
      setSettings,
      addServer,
      removeServer,
      addBackupStatus,
      updateBackupStatus,
      addProblem,
      updateProblem,
      refreshData,
      addRestoreRecord,
      updateRestoreRecord,
      deleteRestoreRecord,
    }}>
      {children}
    </AppContext.Provider>
  );
};