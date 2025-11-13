import React from 'react';

interface StatusIndicatorProps {
  status: 'success' | 'warning' | 'failed' | 'no-data';
  size?: 'sm' | 'md' | 'lg';
  shape?: 'circle' | 'square';
  onClick?: () => void;
}

const StatusIndicator: React.FC<StatusIndicatorProps> = ({ 
  status, 
  size = 'md', 
  shape = 'circle',
  onClick 
}) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8'
  };

  const getStatusColor = () => {
    switch (status) {
      case 'success':
        return 'bg-green-500';
      case 'warning':
        return 'bg-yellow-500';
      case 'failed':
        return 'bg-red-500';
      default:
        return 'bg-gray-300';
    }
  };

  const shapeClass = shape === 'circle' ? 'rounded-full' : 'rounded-sm';

  return (
    <div
      className={`${sizeClasses[size]} ${getStatusColor()} ${shapeClass} ${
        onClick ? 'cursor-pointer hover:opacity-80 hover:scale-110' : ''
      } transition-all duration-200`}
      onClick={onClick}
      title={`${status} - ${shape === 'square' ? 'Full Backup' : 'Daily Backup'}`}
    />
  );
};

export default StatusIndicator;