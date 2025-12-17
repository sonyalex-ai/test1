import React from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

interface StatusBadgeProps {
  quantity: number;
  threshold: number;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ quantity, threshold }) => {
  const isLow = quantity <= threshold;
  const isCritical = quantity === 0;

  if (isCritical) {
    return (
      <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 border border-red-200">
        <AlertCircle className="w-3 h-3" />
        <span>缺貨中</span>
      </span>
    );
  }

  if (isLow) {
    return (
      <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 border border-yellow-200">
        <AlertCircle className="w-3 h-3" />
        <span>低庫存</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 border border-green-200">
      <CheckCircle2 className="w-3 h-3" />
      <span>充足</span>
    </span>
  );
};