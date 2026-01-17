
import React, { useState, useEffect, useCallback } from 'react';
import { WorkRecord, Summary } from './types';
import { getAllRecords, saveRecord, deleteRecord, cleanupOldPhotos } from './db';
import { formatDate, getCurrentDateISO } from './utils';
import RecordForm from './components/RecordForm';
import StatsCard from './components/StatsCard';
import ChartModal from './components/ChartModal';

const App: React.FC = () => {
  const [records, setRecords] = useState<WorkRecord[]>([]);
  const [summary, setSummary] = useState<Summary>({ daily: 0, weekly: 0, monthly: 0, yearly: 0 });
  const [loading, setLoading] = useState(true);
  const [selectedImg, setSelectedImg] = useState<string | null>(null);
  const [editingRecord, setEditingRecord] = useState<WorkRecord | null>(null);
  const [chartType, setChartType] = useState<'today' | 'weekly' | 'month' | 'year' | null>(null);

  const calculateSummaries = useCallback((data: WorkRecord[]) => {
    const now = new Date();
    const todayStr = getCurrentDateISO();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    // Weekly logic (Monday start)
    const dayOfWeek = now.getDay();
    const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(now);
    monday.setDate(now.getDate() + mondayOffset);
    monday.setHours(0, 0, 0, 0);
    const nextMonday = new Date(monday);
    nextMonday.setDate(monday.getDate() + 7);

    let daily = 0;
    let weekly = 0;
    let monthly = 0;
    let yearly = 0;

    data.forEach(r => {
      const rDate = new Date(r.date);
      if (r.date === todayStr) daily += r.totalHours;
      if (rDate >= monday && rDate < nextMonday) weekly += r.totalHours;
      if (rDate.getMonth() === currentMonth && rDate.getFullYear() === currentYear) monthly += r.totalHours;
      if (rDate.getFullYear() === currentYear) yearly += r.totalHours;
    });

    setSummary({ daily, weekly, monthly, yearly });
  }, []);

  const fetchRecords = useCallback(async () => {
    try {
      const data = await getAllRecords();
      // Sort by date descending
      const sorted = data.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      
      setRecords(sorted);
      calculateSummaries(sorted);
    } catch (err) {
      console.error("Failed to load records", err);
    } finally {
      setLoading(false);
    }
  }, [calculateSummaries]);

  useEffect(() => {
    const init = async () => {
      await cleanupOldPhotos();
      await fetchRecords();
    };
    init();
  }, [fetchRecords]);

  const handleSaveRecord = async (newRecord: WorkRecord) => {
    await saveRecord(newRecord);
    await fetchRecords();
    setEditingRecord(null);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Delete this work record?")) {
      await deleteRecord(id);
      await fetchRecords();
      if (editingRecord?.id === id) setEditingRecord(null);
    }
  };

  const handleEdit = (record: WorkRecord) => {
    setEditingRecord(record);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const existingDates = records.map(r => r.date);

  return (
    <div className="min-h-screen pb-12">
      {/* Header */}
      <header className="gradient-bg text-white pt-10 pb-20 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight">ShiftTracker Pro</h1>
            <p className="text-indigo-100 mt-2 text-lg">Modern hours tracking with automated analytics</p>
          </div>
          <div className="bg-white/20 backdrop-blur-md px-4 py-2 rounded-2xl flex items-center space-x-3 border border-white/30">
            <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
            <span className="font-semibold">{formatDate(getCurrentDateISO())}</span>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 -mt-12 space-y-8">
        {/* Statistics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard 
            label="Today" 
            value={summary.daily} 
            colorClass="bg-blue-500"
            onClick={() => setChartType('today')}
            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
          />
          <StatsCard 
            label="This Week" 
            value={summary.weekly} 
            colorClass="bg-cyan-500"
            onClick={() => setChartType('weekly')}
            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>}
          />
          <StatsCard 
            label="This Month" 
            value={summary.monthly} 
            colorClass="bg-purple-500"
            onClick={() => setChartType('month')}
            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>}
          />
          <StatsCard 
            label="This Year" 
            value={summary.yearly} 
            colorClass="bg-indigo-500"
            onClick={() => setChartType('year')}
            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>}
          />
        </div>

        {/* Input Section */}
        <RecordForm 
          onAdd={handleSaveRecord} 
          editingRecord={editingRecord}
          onCancelEdit={() => setEditingRecord(null)}
          existingDates={existingDates}
        />

        {/* History Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="px-8 py-6 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
            <h3 className="text-xl font-bold text-slate-800">Attendance History</h3>
            <span className="text-sm text-slate-400 font-medium uppercase tracking-wide">
              {records.length} {records.length === 1 ? 'Record' : 'Records'} logged
            </span>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-wider">
                <tr>
                  <th className="px-8 py-4">Date</th>
                  <th className="px-8 py-4">Hours</th>
                  <th className="px-8 py-4">In/Out</th>
                  <th className="px-8 py-4">Notes</th>
                  <th className="px-8 py-4">Proof</th>
                  <th className="px-8 py-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {records.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-8 py-16 text-center text-slate-400">
                      <div className="flex flex-col items-center space-y-2">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-slate-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                        <p className="font-medium">No work records yet.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  records.map((record) => (
                    <tr key={record.id} className={`hover:bg-indigo-50/30 transition-colors group ${editingRecord?.id === record.id ? 'bg-amber-50/50' : ''}`}>
                      <td className="px-8 py-5 font-semibold text-slate-700 whitespace-nowrap">
                        {formatDate(record.date)}
                        {record.date === getCurrentDateISO() && (
                          <span className="ml-2 text-[10px] bg-green-100 text-green-600 px-1.5 py-0.5 rounded-md uppercase font-bold tracking-tighter">Today</span>
                        )}
                      </td>
                      <td className="px-8 py-5">
                        <span className="bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full text-sm font-bold border border-indigo-100 shadow-sm">
                          {record.totalHours} hrs
                        </span>
                      </td>
                      <td className="px-8 py-5 text-slate-500 font-medium whitespace-nowrap">
                        {record.timeIn} – {record.timeOut}
                      </td>
                      <td className="px-8 py-5 text-slate-600 max-w-xs truncate text-sm" title={record.notes}>
                        {record.notes || <span className="text-slate-300 italic">—</span>}
                      </td>
                      <td className="px-8 py-5">
                        {record.imageData ? (
                          <div 
                            className="h-10 w-10 rounded-lg overflow-hidden border border-slate-200 cursor-pointer ring-offset-2 hover:ring-2 hover:ring-indigo-400 transition-all shadow-sm group-hover:shadow-md"
                            onClick={() => setSelectedImg(record.imageData || null)}
                          >
                            <img src={record.imageData} alt="Attendance Proof" className="h-full w-full object-cover" />
                          </div>
                        ) : (
                          <span className="text-slate-300 italic text-sm">No photo</span>
                        )}
                      </td>
                      <td className="px-8 py-5 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center space-x-2">
                          <button 
                            onClick={() => handleEdit(record)}
                            className="text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 p-2 rounded-lg transition-all"
                            title="Edit Record"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>
                          <button 
                            onClick={() => handleDelete(record.id)}
                            className="text-slate-400 hover:text-red-500 hover:bg-red-50 p-2 rounded-lg transition-all"
                            title="Delete Record"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Analytics Modal */}
      {chartType && (
        <ChartModal 
          type={chartType}
          records={records}
          onClose={() => setChartType(null)}
        />
      )}

      {/* Image Modal Preview */}
      {selectedImg && (
        <div 
          className="fixed inset-0 bg-slate-900/90 backdrop-blur-sm z-50 flex items-center justify-center p-6 cursor-zoom-out"
          onClick={() => setSelectedImg(null)}
        >
          <div className="relative max-w-2xl w-full bg-white rounded-3xl overflow-hidden shadow-2xl animate-in zoom-in duration-200">
            <button 
              className="absolute top-4 right-4 bg-white/50 hover:bg-white p-2 rounded-full transition-all shadow-md z-10"
              onClick={() => setSelectedImg(null)}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-slate-800" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <img src={selectedImg} alt="Proof Large" className="w-full h-auto max-h-[80vh] object-contain" />
            <div className="p-6 text-center border-t border-slate-100">
              <p className="text-slate-500 font-bold uppercase tracking-wider text-xs">Work Attendance Evidence</p>
            </div>
          </div>
        </div>
      )}

      {/* Loading Overlay */}
      {loading && (
        <div className="fixed inset-0 bg-slate-50/80 flex items-center justify-center z-40">
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="mt-4 text-slate-500 font-semibold">Preparing your shift tracker...</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
