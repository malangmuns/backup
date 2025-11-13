import React, { useState } from 'react';
import { X, CheckCircle } from 'lucide-react';
import { Problem } from '../types';

interface ResolveModalProps {
  problem: Problem;
  isOpen: boolean;
  onClose: () => void;
  onResolve: (solution: string, notes: string) => void;
}

const ResolveModal: React.FC<ResolveModalProps> = ({
  problem,
  isOpen,
  onClose,
  onResolve
}) => {
  const [solution, setSolution] = useState(problem.solution || '');
  const [notes, setNotes] = useState(problem.notes || '');

  const handleResolve = () => {
    if (!solution.trim()) {
      alert('Please provide a solution before resolving the problem.');
      return;
    }
    onResolve(solution, notes);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
            <CheckCircle className="w-6 h-6 text-green-600" />
            Resolve Problem
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="font-medium text-gray-900 mb-2">Problem Description:</h3>
            <p className="text-gray-700">{problem.description}</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Solution <span className="text-red-500">*</span>
            </label>
            <textarea
              value={solution}
              onChange={(e) => setSolution(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 h-32 resize-none"
              placeholder="Describe how you solved this problem..."
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Additional Notes
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 h-24 resize-none"
              placeholder="Any additional notes or comments..."
            />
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
            onClick={handleResolve}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
          >
            <CheckCircle className="w-4 h-4" />
            Mark as Resolved
          </button>
        </div>
      </div>
    </div>
  );
};

export default ResolveModal;