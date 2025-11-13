import React, { useState, useEffect } from 'react';
import { X, Save } from 'lucide-react';
import { Problem } from '../types';

interface ProblemEditModalProps {
  problem: Problem;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updates: Partial<Problem>) => void;
}

const ProblemEditModal: React.FC<ProblemEditModalProps> = ({
  problem,
  isOpen,
  onClose,
  onSave
}) => {
  const [formData, setFormData] = useState({
    description: problem.description || '',
    solution: problem.solution || '',
    notes: problem.notes || '',
    status: problem.status
  });

  useEffect(() => {
    if (isOpen) {
      setFormData({
        description: problem.description || '',
        solution: problem.solution || '',
        notes: problem.notes || '',
        status: problem.status
      });
    }
  }, [problem, isOpen]);

  const handleSave = () => {
    const updates: Partial<Problem> = {
      description: formData.description,
      solution: formData.solution,
      notes: formData.notes,
      status: formData.status
    };

    if (formData.status === 'resolved' && problem.status !== 'resolved') {
      updates.resolvedDate = new Date().toISOString().split('T')[0];
    }

    onSave(updates);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-900">Problem Details</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Problem Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full border border-gray-300 rounded-md px-3 py-2 h-24 resize-none"
              placeholder="Describe the problem that occurred..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Solution
            </label>
            <textarea
              value={formData.solution}
              onChange={(e) => setFormData({ ...formData, solution: e.target.value })}
              className="w-full border border-gray-300 rounded-md px-3 py-2 h-24 resize-none"
              placeholder="Describe how to solve the problem..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Notes
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full border border-gray-300 rounded-md px-3 py-2 h-20 resize-none"
              placeholder="Additional notes..."
            />
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              id="resolved"
              checked={formData.status === 'resolved'}
              onChange={(e) => setFormData({ 
                ...formData, 
                status: e.target.checked ? 'resolved' : 'open' 
              })}
              className="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <label htmlFor="resolved" className="text-sm font-medium text-gray-700">
              Problem Resolved
            </label>
          </div>
        </div>

        <div className="flex justify-end gap-3 p-6 border-t bg-gray-50">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            <Save className="w-4 h-4" />
            Save
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProblemEditModal;