import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Plus, Edit, Trash2, User, Shield, Eye, EyeOff, Save, X } from 'lucide-react';
import { format, parseISO } from 'date-fns';

const UserManagement: React.FC = () => {
  const { users, addUser, updateUser, deleteUser, currentUser, hasPermission } = useAuth();
  const [isAddingUser, setIsAddingUser] = useState(false);
  const [editingUser, setEditingUser] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showEditPassword, setShowEditPassword] = useState(false);
  const [newUser, setNewUser] = useState({
    username: '',
    password: '',
    email: '',
    fullName: '',
    role: 'viewer' as 'admin' | 'editor' | 'viewer',
    isActive: true,
    createdBy: currentUser?.id || ''
  });
  const [editingUserData, setEditingUserData] = useState({
    username: '',
    password: '',
    email: '',
    fullName: '',
    role: 'viewer' as 'admin' | 'editor' | 'viewer',
    isActive: true
  });

  const handleAddUser = () => {
    if (newUser.username && newUser.password && newUser.email && newUser.fullName) {
      // Check if username already exists
      if (users.some(u => u.username === newUser.username)) {
        alert('Username already exists. Please choose a different username.');
        return;
      }
      
      addUser(newUser);
      setNewUser({
        username: '',
        password: '',
        email: '',
        fullName: '',
        role: 'viewer',
        isActive: true,
        createdBy: currentUser?.id || ''
      });
      setIsAddingUser(false);
      setShowPassword(false);
    } else {
      alert('Please fill in all required fields.');
    }
  };

  const handleEditUser = (user: any) => {
    setEditingUser(user.id);
    setEditingUserData({
      username: user.username,
      password: user.password,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      isActive: user.isActive
    });
    setShowEditPassword(false);
  };

  const handleSaveEdit = () => {
    if (editingUserData.username && editingUserData.password && editingUserData.email && editingUserData.fullName) {
      // Check if username already exists (excluding current user)
      if (users.some(u => u.username === editingUserData.username && u.id !== editingUser)) {
        alert('Username already exists. Please choose a different username.');
        return;
      }
      
      updateUser(editingUser!, editingUserData);
      setEditingUser(null);
      setEditingUserData({
        username: '',
        password: '',
        email: '',
        fullName: '',
        role: 'viewer',
        isActive: true
      });
      setShowEditPassword(false);
    } else {
      alert('Please fill in all required fields.');
    }
  };

  const handleCancelEdit = () => {
    setEditingUser(null);
    setEditingUserData({
      username: '',
      password: '',
      email: '',
      fullName: '',
      role: 'viewer',
      isActive: true
    });
    setShowEditPassword(false);
  };

  const handleDeleteUser = (userId: string) => {
    if (userId === currentUser?.id) {
      alert('You cannot delete your own account');
      return;
    }
    
    if (window.confirm('Are you sure you want to delete this user?')) {
      deleteUser(userId);
    }
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'admin':
        return 'bg-red-100 text-red-800';
      case 'editor':
        return 'bg-blue-100 text-blue-800';
      case 'viewer':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getRolePermissions = (role: string) => {
    switch (role) {
      case 'admin':
        return 'Full system access, user management';
      case 'editor':
        return 'Edit servers, backup status, problems';
      case 'viewer':
        return 'Read-only access to reports';
      default:
        return 'No permissions';
    }
  };

  if (!hasPermission('admin')) {
    return (
      <div className="bg-white rounded-lg shadow-sm border p-8 text-center">
        <Shield className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Access Denied</h3>
        <p className="text-gray-600">You don't have permission to access user management.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">User Management</h2>
        <button
          onClick={() => setIsAddingUser(true)}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
        >
          <Plus className="w-4 h-4" />
          Add User
        </button>
      </div>

      {/* Add User Form */}
      {isAddingUser && (
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="text-lg font-semibold mb-4">Add New User</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Username <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={newUser.username}
                onChange={(e) => setNewUser({...newUser, username: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2"
                placeholder="e.g., john.doe"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Password <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={newUser.password}
                  onChange={(e) => setNewUser({...newUser, password: e.target.value})}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 pr-10"
                  placeholder="Enter password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                value={newUser.email}
                onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2"
                placeholder="e.g., john.doe@company.com"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={newUser.fullName}
                onChange={(e) => setNewUser({...newUser, fullName: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2"
                placeholder="e.g., John Doe"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Role
              </label>
              <select
                value={newUser.role}
                onChange={(e) => setNewUser({...newUser, role: e.target.value as any})}
                className="w-full border border-gray-300 rounded-md px-3 py-2"
              >
                <option value="viewer">Viewer</option>
                <option value="editor">Editor</option>
                <option value="admin">Administrator</option>
              </select>
            </div>
            <div className="flex items-center">
              <input
                type="checkbox"
                id="isActive"
                checked={newUser.isActive}
                onChange={(e) => setNewUser({...newUser, isActive: e.target.checked})}
                className="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="isActive" className="text-sm font-medium text-gray-700">
                Active User
              </label>
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <button
              onClick={handleAddUser}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
            >
              Add User
            </button>
            <button
              onClick={() => {
                setIsAddingUser(false);
                setShowPassword(false);
                setNewUser({
                  username: '',
                  password: '',
                  email: '',
                  fullName: '',
                  role: 'viewer',
                  isActive: true,
                  createdBy: currentUser?.id || ''
                });
              }}
              className="bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Edit User Form */}
      {editingUser && (
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="text-lg font-semibold mb-4">Edit User</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Username <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={editingUserData.username}
                onChange={(e) => setEditingUserData({...editingUserData, username: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2"
                placeholder="e.g., john.doe"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Password <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type={showEditPassword ? 'text' : 'password'}
                  value={editingUserData.password}
                  onChange={(e) => setEditingUserData({...editingUserData, password: e.target.value})}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 pr-10"
                  placeholder="Enter password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowEditPassword(!showEditPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showEditPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                value={editingUserData.email}
                onChange={(e) => setEditingUserData({...editingUserData, email: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2"
                placeholder="e.g., john.doe@company.com"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={editingUserData.fullName}
                onChange={(e) => setEditingUserData({...editingUserData, fullName: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2"
                placeholder="e.g., John Doe"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Role
              </label>
              <select
                value={editingUserData.role}
                onChange={(e) => setEditingUserData({...editingUserData, role: e.target.value as any})}
                className="w-full border border-gray-300 rounded-md px-3 py-2"
              >
                <option value="viewer">Viewer</option>
                <option value="editor">Editor</option>
                <option value="admin">Administrator</option>
              </select>
            </div>
            <div className="flex items-center">
              <input
                type="checkbox"
                id="editIsActive"
                checked={editingUserData.isActive}
                onChange={(e) => setEditingUserData({...editingUserData, isActive: e.target.checked})}
                className="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="editIsActive" className="text-sm font-medium text-gray-700">
                Active User
              </label>
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <button
              onClick={handleSaveEdit}
              className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700"
            >
              <Save className="w-4 h-4" />
              Save Changes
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
      )}

      {/* Users List */}
      <div className="bg-white rounded-lg shadow-sm border">
        <div className="p-6">
          <h3 className="text-lg font-semibold mb-4">System Users ({users.length})</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-3">User</th>
                  <th className="text-left p-3">Role</th>
                  <th className="text-left p-3">Status</th>
                  <th className="text-left p-3">Last Login</th>
                  <th className="text-left p-3">Created</th>
                  <th className="text-center p-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(user => (
                  <tr key={user.id} className="border-b hover:bg-gray-50">
                    <td className="p-3">
                      <div className="flex items-center">
                        <div className="p-2 bg-blue-100 rounded-full mr-3">
                          <User className="w-4 h-4 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{user.fullName}</p>
                          <p className="text-sm text-gray-600">{user.username}</p>
                          <p className="text-sm text-gray-500">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-3">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${getRoleBadgeColor(user.role)}`}>
                        {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                      </span>
                      <p className="text-xs text-gray-500 mt-1">
                        {getRolePermissions(user.role)}
                      </p>
                    </td>
                    <td className="p-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        user.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {user.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="p-3">
                      <p className="text-sm text-gray-900">
                        {user.lastLogin ? format(parseISO(user.lastLogin), 'dd/MM/yyyy') : 'Never'}
                      </p>
                      <p className="text-xs text-gray-500">
                        {user.lastLogin ? format(parseISO(user.lastLogin), 'HH:mm') : ''}
                      </p>
                    </td>
                    <td className="p-3">
                      <p className="text-sm text-gray-900">
                        {format(parseISO(user.createdAt), 'dd/MM/yyyy')}
                      </p>
                    </td>
                    <td className="p-3 text-center">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => handleEditUser(user)}
                          className="text-blue-600 hover:text-blue-800"
                          title="Edit User"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        {user.id !== currentUser?.id && (
                          <button
                            onClick={() => handleDeleteUser(user.id)}
                            className="text-red-600 hover:text-red-800"
                            title="Delete User"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Role Permissions Info */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h3 className="text-lg font-semibold mb-4">Role Permissions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="border border-red-200 rounded-lg p-4 bg-red-50">
            <h4 className="font-semibold text-red-800 mb-2">Administrator</h4>
            <ul className="text-sm text-red-700 space-y-1">
              <li>• Full system access</li>
              <li>• User management</li>
              <li>• System settings</li>
              <li>• All reports and exports</li>
              <li>• Server management</li>
            </ul>
          </div>
          <div className="border border-blue-200 rounded-lg p-4 bg-blue-50">
            <h4 className="font-semibold text-blue-800 mb-2">Editor</h4>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• Edit backup status</li>
              <li>• Manage servers</li>
              <li>• Problem tracking</li>
              <li>• Generate reports</li>
              <li>• View all data</li>
            </ul>
          </div>
          <div className="border border-green-200 rounded-lg p-4 bg-green-50">
            <h4 className="font-semibold text-green-800 mb-2">Viewer</h4>
            <ul className="text-sm text-green-700 space-y-1">
              <li>• View dashboard</li>
              <li>• View reports</li>
              <li>• Export reports</li>
              <li>• Read-only access</li>
              <li>• No editing permissions</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserManagement;