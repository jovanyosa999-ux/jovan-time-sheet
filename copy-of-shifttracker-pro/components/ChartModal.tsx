
import React from 'react';
import { WorkRecord } from '../types';

interface ChartModalProps {
  type: 'today' | 'weekly' | 'month' | 'year';
  records: WorkRecord[];
  onClose: () => void;
}

const ChartModal: React.FC<ChartModalProps> = ({ type, records, onClose }) => {
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  let chartData: { label: string; value: number; active?: boolean }[] = [];
  let title = "";

  if (type === 'today') {
    title = "Today's Progress";
    const todayStr = new Date().toISOString().split('T')[0];
    const todayRecord = records.find(r => r.date === todayStr);
    const hours = todayRecord?.totalHours || 0;
    const goal = 8;
    chartData = [
      { label: 'Worked', value: hours, active: true },
      { label: 'Goal', value: goal }
    ];
  } else if (type === 'weekly') {
    title = "Weekly Performance";
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const today = new Date();
    const dayOfWeek = today.getDay(); // 0 (Sun) to 6 (Sat)
    // Adjust to Monday start: Mon=0, Tue=1 ... Sat=5, Sun=6
    const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    
    for (let i = 0; i < 7; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + mondayOffset + i);
      const dateStr = d.toISOString().split('T')[0];
      const record = records.find(r => r.date === dateStr);
      chartData.push({
        label: days[i],
        value: record?.totalHours || 0,
        active: dateStr === today.toISOString().split('T')[0]
      });
    }
  } else if (type === 'month') {
    title = `Monthly Breakdown (${now.toLocaleString('default', { month: 'long' })})`;
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    for (let i = 1; i <= daysInMonth; i++) {
      const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
      const record = records.find(r => r.date === dateStr);
      chartData.push({
        label: i.toString(),
        value: record?.totalHours || 0,
        active: dateStr === new Date().toISOString().split('T')[0]
      });
    }
  } else {
    title = `Yearly Summary (${currentYear})`;
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    months.forEach((m, idx) => {
      const monthlyTotal = records
        .filter(r => {
          const d = new Date(r.date);
          return d.getFullYear() === currentYear && d.getMonth() === idx;
        })
        .reduce((sum, r) => sum + r.totalHours, 0);
      chartData.push({
        label: m,
        value: monthlyTotal,
        active: idx === currentMonth
      });
    });
  }

  const actualMax = Math.max(...chartData.map(d => d.value), 1);
  const maxValue = Math.max(actualMax * 1.2, 8);

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[60] flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200" onClick={onClose}>
      <div 
        className="bg-white w-full max-w-5xl rounded-3xl overflow-hidden shadow-2xl flex flex-col animate-in zoom-in-95 duration-300"
        onClick={e => e.stopPropagation()}
      >
        <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <h2 className="text-2xl font-black text-slate-800">{title}</h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-8 overflow-x-auto">
          <div className="flex items-end justify-between h-72 gap-1.5 min-w-[600px] border-b border-slate-100 pb-2">
            {chartData.map((data, idx) => {
              const heightPercent = (data.value / maxValue) * 100;
              let barClass = "bg-slate-100";
              if (data.active) {
                barClass = "bg-gradient-to-t from-indigo-600 to-indigo-400 shadow-indigo-200";
              } else if (data.value > 0) {
                barClass = "bg-gradient-to-t from-blue-500 to-cyan-400 shadow-blue-100";
              }

              return (
                <div key={idx} className="flex-1 flex flex-col items-center group relative h-full justify-end">
                  <div className="absolute -top-12 opacity-0 group-hover:opacity-100 transition-all bg-slate-800 text-white text-[10px] py-1.5 px-3 rounded-lg pointer-events-none whitespace-nowrap z-10 shadow-xl -translate-y-2 group-hover:translate-y-0">
                    <div className="font-bold">{data.value.toFixed(1)} hrs</div>
                    <div className="text-[8px] opacity-70">{data.label}</div>
                  </div>
                  <div 
                    className={`w-full min-w-[4px] rounded-t-md transition-all duration-700 ease-out shadow-sm ${barClass}`}
                    style={{ 
                      height: `${Math.max(heightPercent, 2)}%`,
                      opacity: data.value === 0 && !data.active ? 0.3 : 1
                    }}
                  ></div>
                  <div className="absolute top-full mt-2 flex flex-col items-center">
                    <span className={`text-[9px] font-black uppercase tracking-tighter whitespace-nowrap ${data.active ? 'text-indigo-600' : 'text-slate-400'}`}>
                      {data.label}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="h-8"></div>
        </div>

        <div className="px-8 py-5 bg-slate-50 border-t border-slate-100 flex flex-wrap gap-4 justify-between items-center">
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-sm bg-gradient-to-t from-indigo-600 to-indigo-400"></div>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Selected / Today</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-sm bg-gradient-to-t from-blue-500 to-cyan-400"></div>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Logged Hours</span>
            </div>
          </div>
          <div className="flex items-center space-x-4 text-slate-600">
            <span className="text-xs font-semibold">Total: <span className="text-indigo-600 font-black">{chartData.reduce((s, d) => s + d.value, 0).toFixed(1)} hrs</span></span>
            <span className="text-xs font-semibold">Peak: <span className="text-indigo-600 font-black">{actualMax.toFixed(1)} hrs</span></span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChartModal;
