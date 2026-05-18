import React from 'react';
import { DatasetItem } from '../lib/types';
import { formatDateTime } from '../lib/telemetry';

interface DatasetQueueTableProps {
  datasetList: DatasetItem[];
  onDeleteDataset: (id: string) => void;
  onSubmitAll: () => void;
}

export const DatasetQueueTable: React.FC<DatasetQueueTableProps> = ({
  datasetList,
  onDeleteDataset,
  onSubmitAll,
}) => {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden mt-1">
      <div className="flex justify-between items-center p-5 border-b border-slate-100 bg-slate-50/50">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-blue-100 text-blue-600 rounded-lg">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
          </div>
          <h3 className="text-[16px] font-bold text-slate-800">รายการ Dataset ที่เตรียมส่งเทรน AI</h3>
        </div>
        <span className="bg-blue-600 text-white text-[11px] font-bold px-3 py-1 rounded-full shadow-sm">
          {datasetList.length} รายการ
        </span>
      </div>

      {datasetList.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-3">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-400"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>
          </div>
          <p className="font-bold text-slate-700 text-base">ยังไม่มีข้อมูลในคิว</p>
          <p className="text-sm mt-1 text-slate-500 max-w-sm">ปาดกราฟด้านบนแล้วกดปุ่ม "ดี/ไม่ดี" เพื่อสะสมชุดข้อมูลสำหรับการเทรนโมเดล AI ที่นี่</p>
        </div>
      ) : (
        <div className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 font-bold border-b border-slate-100">
                <tr>
                  <th className="px-5 py-4 w-16 text-center">#</th>
                  <th className="px-5 py-4">ช่วงเวลาเริ่มต้น</th>
                  <th className="px-5 py-4">ช่วงเวลาสิ้นสุด</th>
                  <th className="px-5 py-4 text-center">ป้ายกำกับ (Label)</th>
                  <th className="px-5 py-4 text-right">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {datasetList.map((item, index) => (
                  <tr key={item.id} className="hover:bg-blue-50/50 transition-colors group">
                    <td className="px-5 py-4 font-bold text-slate-400 text-center">{index + 1}</td>
                    <td className="px-5 py-4 font-medium text-slate-700">{formatDateTime(item.start_timestamp)}</td>
                    <td className="px-5 py-4 font-medium text-slate-700">{formatDateTime(item.end_timestamp)}</td>
                    <td className="px-5 py-4 text-center">
                      <span className={`inline-flex items-center justify-center px-3 py-1.5 rounded-lg text-xs font-bold border shadow-sm ${
                        item.label === 'Good'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200 shadow-emerald-500/10'
                          : 'bg-rose-50 text-rose-700 border-rose-200 shadow-rose-500/10'
                      }`}>
                        {item.label === 'Good' ? '👍 ผลผลิตดี' : '👎 ผลผลิตไม่ดี'}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        onClick={() => onDeleteDataset(item.id)}
                        className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-100 rounded-lg transition-all opacity-0 group-hover:opacity-100 focus:opacity-100"
                        title="ลบรายการนี้"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="p-5 border-t border-slate-100 bg-slate-50 flex justify-end">
            <button
              className="flex items-center gap-2 bg-slate-800 hover:bg-slate-900 text-white font-bold py-3 px-6 rounded-xl shadow-lg shadow-slate-900/20 transition-all active:scale-95"
              onClick={onSubmitAll}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="22" x2="11" y1="2" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
              ส่ง Dataset ทั้งหมดเข้า AI
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
