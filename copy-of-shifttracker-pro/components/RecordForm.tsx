
import React, { useState, useRef, useEffect } from 'react';
import { getCurrentDateISO, calculateHours, compressImage } from '../utils';
import { WorkRecord } from '../types';

interface RecordFormProps {
  onAdd: (record: WorkRecord) => void;
  editingRecord: WorkRecord | null;
  onCancelEdit: () => void;
  existingDates: string[];
}

const RecordForm: React.FC<RecordFormProps> = ({ onAdd, editingRecord, onCancelEdit, existingDates }) => {
  const [date, setDate] = useState(getCurrentDateISO());
  const [timeIn, setTimeIn] = useState('09:00');
  const [timeOut, setTimeOut] = useState('17:00');
  const [notes, setNotes] = useState('');
  const [preview, setPreview] = useState<string | null>(null);
  const [isCompressing, setIsCompressing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingRecord) {
      setDate(editingRecord.date);
      setTimeIn(editingRecord.timeIn);
      setTimeOut(editingRecord.timeOut);
      setNotes(editingRecord.notes || '');
      setPreview(editingRecord.imageData || null);
    } else {
      resetForm();
    }
  }, [editingRecord]);

  const resetForm = () => {
    setDate(getCurrentDateISO());
    setTimeIn('09:00');
    setTimeOut('17:00');
    setNotes('');
    setPreview(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsCompressing(true);
      try {
        const compressed = await compressImage(file);
        setPreview(compressed);
      } catch (err) {
        console.error("Compression failed", err);
        alert("Failed to process image. Please try again.");
      } finally {
        setIsCompressing(false);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isCompressing) return;

    // Duplicate date check
    const isDuplicate = existingDates.includes(date) && (!editingRecord || editingRecord.date !== date);
    if (isDuplicate) {
      setError("A record for this date already exists. You can only have one entry per day.");
      return;
    }
    
    const hours = calculateHours(timeIn, timeOut);
    
    const newRecord: WorkRecord = {
      id: editingRecord ? editingRecord.id : crypto.randomUUID(),
      date,
      timeIn,
      timeOut,
      notes: notes.trim() || undefined,
      totalHours: hours,
      imageData: preview || undefined,
      createdAt: editingRecord ? editingRecord.createdAt : Date.now(),
    };

    onAdd(newRecord);
    resetForm();
    if (editingRecord) onCancelEdit();
  };

  return (
    <form onSubmit={handleSubmit} className={`bg-white rounded-2xl p-8 shadow-sm border transition-all ${editingRecord ? 'border-amber-200 ring-2 ring-amber-50' : 'border-slate-100'} space-y-6`}>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-bold text-slate-800">
          {editingRecord ? 'Edit Work Record' : 'Log New Shift'}
        </h3>
        {editingRecord && (
          <button 
            type="button" 
            onClick={() => { resetForm(); onCancelEdit(); }}
            className="text-sm font-semibold text-amber-600 hover:text-amber-700 bg-amber-50 px-3 py-1 rounded-lg"
          >
            Cancel Editing
          </button>
        )}
      </div>
      
      {error && (
        <div className="bg-red-50 text-red-600 px-4 py-3 rounded-xl text-sm font-medium border border-red-100 flex items-center">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-600 block">Work Date</label>
          <input 
            type="date" 
            value={date} 
            onChange={(e) => { setDate(e.target.value); setError(null); }}
            className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
            required 
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-600 block">Time In</label>
          <input 
            type="time" 
            value={timeIn} 
            onChange={(e) => setTimeIn(e.target.value)}
            className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
            required 
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-600 block">Time Out</label>
          <input 
            type="time" 
            value={timeOut} 
            onChange={(e) => setTimeOut(e.target.value)}
            className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
            required 
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-semibold text-slate-600 block">Notes (Optional)</label>
        <textarea 
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="What did you work on today?"
          rows={2}
          className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all resize-none"
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-semibold text-slate-600 block">Proof of Attendance (Photo)</label>
        <div className="flex items-center space-x-4">
          <button
            type="button"
            disabled={isCompressing}
            onClick={() => fileInputRef.current?.click()}
            className={`px-6 py-2 font-semibold rounded-xl transition-all border border-dashed flex items-center ${isCompressing ? 'bg-slate-50 text-slate-400 border-slate-200 cursor-not-allowed' : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300'}`}
          >
            {isCompressing ? (
              <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mr-2"></div>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            )}
            {isCompressing ? 'Processing...' : (preview ? 'Change Photo' : 'Upload Photo')}
          </button>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            accept="image/*" 
            className="hidden" 
          />
          {preview && (
            <div className="relative h-12 w-12 rounded-lg overflow-hidden border border-slate-200 shadow-sm">
              <img src={preview} alt="Preview" className="h-full w-full object-cover" />
              <button 
                type="button"
                onClick={() => setPreview(null)}
                className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="pt-4 border-t border-slate-50 flex justify-between items-center">
        <div className="text-slate-500">
          Total: <span className="font-bold text-indigo-600">{calculateHours(timeIn, timeOut)}</span> hours
        </div>
        <button 
          type="submit"
          disabled={isCompressing}
          className={`gradient-bg text-white px-10 py-3 rounded-xl font-bold shadow-lg shadow-indigo-200 hover:shadow-indigo-300 hover:scale-[1.02] active:scale-95 transition-all ${isCompressing ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          {editingRecord ? 'Update Record' : 'Add Record'}
        </button>
      </div>
    </form>
  );
};

export default RecordForm;
