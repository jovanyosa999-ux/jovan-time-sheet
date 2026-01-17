
import React from 'react';

interface StatsCardProps {
  label: string;
  value: number;
  colorClass: string;
  icon: React.ReactNode;
  onClick?: () => void;
}

const StatsCard: React.FC<StatsCardProps> = ({ label, value, colorClass, icon, onClick }) => {
  return (
    <div 
      onClick={onClick}
      className={`bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex items-center space-x-4 transition-all hover:shadow-md hover:-translate-y-1 active:scale-95 ${onClick ? 'cursor-pointer' : ''}`}
    >
      <div className={`p-3 rounded-xl ${colorClass} text-white`}>
        {icon}
      </div>
      <div className="flex-1">
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{label}</p>
        <p className="text-2xl font-black text-slate-800">{value.toFixed(1)} <span className="text-sm font-normal text-slate-400">hrs</span></p>
      </div>
      {onClick && (
        <div className="text-slate-300">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
        </div>
      )}
    </div>
  );
};

export default StatsCard;
