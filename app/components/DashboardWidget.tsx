"use client";

import React, { useState } from 'react';
import {
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Area,
  AreaChart,
  ReferenceArea,
  Tooltip,
} from 'recharts';
import { TelemetryData } from '../lib/types';

interface DashboardWidgetProps {
  title: string;
  dataKey: string;
  color: string;
  labelUnit: string;
  data: TelemetryData[];
  isLoading: boolean;
  isMounted: boolean;
  zoomDomain?: [number, number];
  onZoom?: (startTime: number, endTime: number) => void;
  onResetZoom?: () => void;
  isZoomed?: boolean;
  canReset?: boolean;
}

export const DashboardWidget: React.FC<DashboardWidgetProps> = ({
  title,
  dataKey,
  color,
  labelUnit,
  data,
  isLoading,
  isMounted,
  zoomDomain,
  onZoom,
  onResetZoom,
  isZoomed,
  canReset,
}) => {
  const [refAreaLeft, setRefAreaLeft] = useState<number | null>(null);
  const [refAreaRight, setRefAreaRight] = useState<number | null>(null);

  const averageValue = React.useMemo(() => {
    if (data.length === 0) return 0;
    const sum = data.reduce((acc, curr) => acc + curr.data_value, 0);
    return Number(sum / data.length).toFixed(1);
  }, [data]);

  const handleZoom = () => {
    if (refAreaLeft == null || refAreaRight == null || refAreaLeft === refAreaRight) {
      setRefAreaLeft(null);
      setRefAreaRight(null);
      return;
    }

    let left = refAreaLeft;
    let right = refAreaRight;
    if (left > right) [left, right] = [right, left];

    if (onZoom) onZoom(left, right);

    setRefAreaLeft(null);
    setRefAreaRight(null);
  };

  const gradientId = `colorGradient-${dataKey.replace(/\s+/g, '')}`;

  return (
    <div className="bg-white rounded-2xl shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] border border-slate-100 overflow-hidden flex flex-col h-[380px] select-none transition-all duration-300">
      <div className="flex justify-between items-start px-5 pt-5 pb-2">
        <div>
          <h2 className="text-[17px] font-bold text-slate-800 tracking-tight">{title}</h2>
          <div className="flex items-center gap-2 mt-1">
            <span className="relative flex h-2 w-2">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isLoading ? 'bg-amber-400' : 'bg-emerald-400'}`}></span>
              <span className={`relative inline-flex rounded-full h-2 w-2 ${isLoading ? 'bg-amber-500' : 'bg-emerald-500'}`}></span>
            </span>
            <span className="text-xs font-medium text-slate-500">
              {isZoomed ? 'Zoomed View (High Resolution)' : 'Realtime Overview'}
            </span>
          </div>
        </div>
        {canReset && onResetZoom && (
          <button
            onClick={onResetZoom}
            className="px-3 py-1.5 bg-slate-50 text-slate-600 text-xs font-bold rounded-lg hover:bg-slate-100 hover:text-slate-900 transition-colors border border-slate-200 shadow-sm flex items-center gap-1.5"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
            คืนค่าเริ่มต้น
          </button>
        )}
      </div>

      <div className="flex-1 w-full mt-2 relative">
        {isLoading ? (
          <div className="absolute inset-0 flex items-center justify-center bg-white/70 backdrop-blur-[2px] z-20 transition-all rounded-b-2xl">
            <div className="flex flex-col items-center gap-3">
              <div className="w-8 h-8 border-3 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
              <span className="text-[11px] font-bold text-blue-600 uppercase tracking-widest">Fetching Data...</span>
            </div>
          </div>
        ) : null}

        {!isMounted ? null : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={data}
              margin={{ top: 10, right: 0, left: -20, bottom: 0 }}
              onMouseDown={(e: unknown) => {
                const event = e as { activeLabel?: number };
                if (event?.activeLabel != null) setRefAreaLeft(event.activeLabel);
              }}
              onMouseMove={(e: unknown) => {
                const event = e as { activeLabel?: number };
                if (event?.activeLabel != null && refAreaLeft != null) setRefAreaRight(event.activeLabel);
              }}
              onMouseUp={handleZoom}
            >
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={color} stopOpacity={0.35}/>
                  <stop offset="95%" stopColor={color} stopOpacity={0.01}/>
                </linearGradient>
              </defs>

              <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#f1f5f9" />
              <XAxis
                dataKey="timestamp"
                type="number"
                domain={zoomDomain ? [zoomDomain[0], zoomDomain[1]] : ['auto', 'auto']}
                tickFormatter={(value) =>
                  new Date(Number(value)).toLocaleString('en-US', {
                    month: 'short',
                    day: '2-digit',
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: false,
                  })
                }
                tick={{ fontSize: 11, fill: '#94a3b8', fontWeight: 500 }}
                axisLine={false}
                tickLine={false}
                tickMargin={12}
                interval="preserveStartEnd"
                minTickGap={60}
                allowDataOverflow={true}
              />
              <YAxis
                domain={['auto', 'auto']}
                tick={{ fontSize: 11, fill: '#94a3b8', fontWeight: 500 }}
                axisLine={false}
                tickLine={false}
                tickMargin={10}
                tickFormatter={(val) => `${Number(val).toFixed(1)}`}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: '12px',
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -4px rgba(0,0,0,0.05)',
                  fontSize: '13px',
                  fontWeight: '600',
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  backdropFilter: 'blur(4px)',
                }}
                labelStyle={{ color: '#64748b', marginBottom: '6px', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em' }}
                formatter={(value: any) =>
                  value != null ? [`${Number(value).toFixed(2)} ${labelUnit}`, 'Value'] : ['N/A', 'Value']
                }
                labelFormatter={(value: any) => {
                  const timestamp = Number(value);
                  if (Number.isFinite(timestamp)) {
                    return new Date(timestamp).toLocaleString('en-US', {
                      month: 'short',
                      day: '2-digit',
                      hour: '2-digit',
                      minute: '2-digit',
                      hour12: false,
                    });
                  }
                  return String(value);
                }}
              />
              <Area
                type="monotone"
                dataKey={dataKey}
                stroke={color}
                strokeWidth={3}
                fillOpacity={1}
                fill={`url(#${gradientId})`}
                activeDot={{ r: 6, strokeWidth: 0, fill: color, stroke: '#fff' }}
                animationDuration={700}
              />
              {refAreaLeft && refAreaRight ? (
                <ReferenceArea x1={refAreaLeft} x2={refAreaRight} strokeOpacity={0} fill={color} fillOpacity={0.15} />
              ) : null}
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="px-5 pb-4 pt-3 mt-auto bg-slate-50/50 border-t border-slate-100 flex justify-between items-center z-10 relative">
        <div className="flex items-center gap-2.5">
          <div className="flex h-6 w-6 items-center justify-center rounded-md bg-white shadow-sm border border-slate-100">
            <div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: color }}></div>
          </div>
          <span className="text-[13px] font-bold text-slate-700 capitalize">{dataKey.replace('_', ' ')}</span>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-[9px] font-bold uppercase tracking-widest text-slate-400 mb-0.5">Average</span>
          <span className="text-[15px] font-black" style={{ color }}>{`${averageValue} ${labelUnit}`}</span>
        </div>
      </div>
    </div>
  );
};
