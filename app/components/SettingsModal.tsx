import React from 'react';

interface SettingsModalProps {
  customDays: string | number;
  customHours: string | number;
  customAgg: string;
  customInterval: number | 'auto';
  onDaysChange: (value: string) => void;
  onHoursChange: (value: string) => void;
  onAggChange: (value: string) => void;
  onIntervalChange: (value: number | 'auto') => void;
  onClose: () => void;
  onApply: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  customDays,
  customHours,
  customAgg,
  customInterval,
  onDaysChange,
  onHoursChange,
  onAggChange,
  onIntervalChange,
  onClose,
  onApply,
}) => {
  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex justify-center items-center p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden flex flex-col">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-indigo-600"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
            กำหนดค่าการแสดงผล
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/></svg>
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">ย้อนหลัง (Last)</label>
            <div className="flex gap-4">
              <div className="flex-1">
                <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-indigo-500/20 focus-within:border-indigo-500">
                  <input
                    type="number"
                    min="0"
                    value={customDays}
                    onChange={(e) => onDaysChange(e.target.value)}
                    className="w-full px-3 py-2 outline-none text-slate-700 font-medium"
                  />
                  <span className="bg-slate-50 px-3 py-2 text-sm text-slate-500 font-medium border-l border-slate-200">วัน</span>
                </div>
              </div>
              <div className="flex-1">
                <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-indigo-500/20 focus-within:border-indigo-500">
                  <input
                    type="number"
                    min="0"
                    max="23"
                    value={customHours}
                    onChange={(e) => onHoursChange(e.target.value)}
                    className="w-full px-3 py-2 outline-none text-slate-700 font-medium"
                  />
                  <span className="bg-slate-50 px-3 py-2 text-sm text-slate-500 font-medium border-l border-slate-200">ชม.</span>
                </div>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">ฟังก์ชันรวบยอด (Aggregation)</label>
            <select
              value={customAgg}
              onChange={(e) => onAggChange(e.target.value)}
              className="w-full border border-slate-200 rounded-lg px-3 py-2.5 outline-none text-slate-700 font-medium focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 appearance-none bg-white"
            >
              <option value="AVG">Average (ค่าเฉลี่ย)</option>
              <option value="MIN">Minimum (ค่าน้อยสุด)</option>
              <option value="MAX">Maximum (ค่ามากสุด)</option>
              <option value="NONE">None (ไม่รวบยอด - ระวังเว็บค้าง)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">ความละเอียด (Interval)</label>
            <select
              value={customInterval === 'auto' ? 'auto' : customInterval.toString()}
              onChange={(e) => onIntervalChange(e.target.value === 'auto' ? 'auto' : Number(e.target.value))}
              disabled={customAgg === 'NONE'}
              className="w-full border border-slate-200 rounded-lg px-3 py-2.5 outline-none text-slate-700 font-medium focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 appearance-none bg-white disabled:bg-slate-100 disabled:text-slate-400"
            >
              <option value="auto">Auto (คำนวณอัตโนมัติตามหน้าจอ)</option>
              <option value="60000">1 นาที (1 Minute)</option>
              <option value="300000">5 นาที (5 Minutes)</option>
              <option value="3600000">1 ชั่วโมง (1 Hour)</option>
              <option value="18000000">5 ชั่วโมง (5 Hours)</option>
              <option value="86400000">1 วัน (1 Day)</option>
            </select>
            {customAgg === 'NONE' && <p className="text-[10px] text-rose-500 mt-1">*ความละเอียดจะถูกปิดการใช้งานเมื่อเลือกฟังก์ชัน None</p>}
          </div>
        </div>

        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl font-bold text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 transition-colors"
          >
            ยกเลิก
          </button>
          <button
            onClick={onApply}
            className="px-5 py-2 rounded-xl font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-600/20 transition-all active:scale-95"
          >
            อัปเดตข้อมูล
          </button>
        </div>
      </div>
    </div>
  );
};
