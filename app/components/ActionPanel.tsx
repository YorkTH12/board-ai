import React from 'react';
import { formatDateTime } from '../lib/telemetry';

interface SelectedRange {
  start_timestamp: number;
  end_timestamp: number;
}

interface ActionPanelProps {
  selectedRange: SelectedRange | null;
  onAddDataset: (label: 'Good' | 'Bad') => void;
  onReset: () => void;
  canResetToDefault: boolean;
}

export const ActionPanel: React.FC<ActionPanelProps> = ({
  selectedRange,
  onAddDataset,
  onReset,
  canResetToDefault,
}) => {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1 flex items-center gap-1.5">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10z"/></svg>
            ช่วงเวลาที่เลือกบนกราฟ
          </p>
          <p className="text-base font-bold text-slate-800">
            {selectedRange ? (
              <span className="flex items-center gap-2 text-indigo-700 bg-indigo-50 px-3 py-1 rounded-md border border-indigo-100">
                {formatDateTime(selectedRange.start_timestamp)} <span className="text-indigo-300">→</span> {formatDateTime(selectedRange.end_timestamp)}
              </span>
            ) : (
              <span className="text-slate-400 font-medium">กรุณาคลิกค้างแล้วลาก (Drag) บนกราฟเพื่อซูมเลือกช่วงเวลา</span>
            )}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => onAddDataset('Good')}
            disabled={!selectedRange}
            className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-bold text-white shadow-sm shadow-emerald-500/20 transition-all hover:bg-emerald-600 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
          >
            👍 บันทึกว่า "ดี"
          </button>
          <button
            type="button"
            onClick={() => onAddDataset('Bad')}
            disabled={!selectedRange}
            className="flex items-center justify-center gap-1.5 rounded-xl bg-rose-500 px-5 py-2.5 text-sm font-bold text-white shadow-sm shadow-rose-500/20 transition-all hover:bg-rose-600 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
          >
            👎 บันทึกว่า "ไม่ดี"
          </button>
          {canResetToDefault && (
            <button
              type="button"
              onClick={onReset}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-600 shadow-sm transition-all hover:bg-slate-50 hover:text-slate-900"
            >
              คืนค่าเริ่มต้น
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
