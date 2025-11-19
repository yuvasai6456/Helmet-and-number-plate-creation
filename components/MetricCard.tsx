import React from 'react';
import { ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string | number;
  trend?: number; // percentage change
  trendLabel?: string;
  icon: React.ReactNode;
  colorClass: string; // e.g., 'text-red-600 bg-red-50'
}

export const MetricCard: React.FC<MetricCardProps> = ({ title, value, trend, trendLabel, icon, colorClass }) => {
  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100 flex flex-col justify-between">
      <div className="flex items-center justify-between mb-4">
        <span className="text-slate-500 text-sm font-medium">{title}</span>
        <div className={`p-2 rounded-lg ${colorClass}`}>
          {icon}
        </div>
      </div>
      
      <div>
        <h3 className="text-2xl font-bold text-slate-800">{value}</h3>
        {trend !== undefined && (
          <div className="flex items-center mt-2 text-xs font-medium">
             {trend > 0 ? (
                <span className="text-red-500 flex items-center">
                  <ArrowUpRight size={14} className="mr-1" /> {trend}%
                </span>
             ) : trend < 0 ? (
                <span className="text-green-500 flex items-center">
                  <ArrowDownRight size={14} className="mr-1" /> {Math.abs(trend)}%
                </span>
             ) : (
               <span className="text-slate-400 flex items-center">
                 <Minus size={14} className="mr-1" /> 0%
               </span>
             )}
             <span className="text-slate-400 ml-1">{trendLabel || 'vs last period'}</span>
          </div>
        )}
      </div>
    </div>
  );
};