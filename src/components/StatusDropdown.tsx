import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';
import StatusIndicator from './StatusIndicator';

interface StatusDropdownProps {
  status: 'success' | 'warning' | 'failed' | 'no-data';
  shape?: 'circle' | 'square';
  onStatusChange: (status: 'success' | 'warning' | 'failed' | 'no-data') => void;
}

const StatusDropdown: React.FC<StatusDropdownProps> = ({ 
  status, 
  shape = 'circle', 
  onStatusChange 
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const statusOptions = [
    { value: 'no-data', label: 'No Data', color: 'bg-gray-300' },
    { value: 'success', label: 'Success', color: 'bg-green-500' },
    { value: 'warning', label: 'Warning', color: 'bg-yellow-500' },
    { value: 'failed', label: 'Failed', color: 'bg-red-500' }
  ] as const;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleStatusSelect = (newStatus: 'success' | 'warning' | 'failed' | 'no-data') => {
    onStatusChange(newStatus);
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1 hover:bg-gray-100 rounded-md p-1 transition-colors group"
      >
        <StatusIndicator status={status} size="sm" shape={shape} />
        <ChevronDown className="w-3 h-3 text-gray-400 group-hover:text-gray-600 transition-colors" />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded-md shadow-lg z-50 min-w-[120px]">
          {statusOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => handleStatusSelect(option.value)}
              className={`w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-gray-50 transition-colors ${
                status === option.value ? 'bg-blue-50 text-blue-700' : 'text-gray-700'
              }`}
            >
              <StatusIndicator status={option.value} size="sm" shape={shape} />
              <span>{option.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default StatusDropdown;