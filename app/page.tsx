"use client";

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  XAxis, YAxis, CartesianGrid, ResponsiveContainer, Line, LineChart, ReferenceArea, Tooltip
} from 'recharts';

// --- Configuration for ThingsBoard ---
const TB_CONFIG = {
  BASE_URL: 'https://thingsboard.weaverbase.com',
  ENTITY_TYPE: 'DEVICE',
  ENTITY_ID: 'bb0a92c1-49fa-11f1-881d-7d307bd4d58b',
  TOKEN: 'eyJhbGciOiJIUzUxMiJ9.eyJzdWIiOiJqaXJhQHdlYXZlcmJhc3NlLmNvbSIsInVzZXJJZCI6ImUwNDQyY2MwLWNlODItMTFmMC05NzI5LWFmMDc5OGEwZjRlNiIsInNjb3BlcyI6WyJURU5BTlRfQURNSU4iXSwic2Vzc2lvbklkIjoiNDZkMmVmZWYtMWQ5ZS00ZmM0LThlOWQtZjc1YmE5NGY5ODFhIiwiaXNzIjoidGhpbmdzYm9hcmQuaW8iLCJpYXQiOjE3Nzg4MTY5NTEsImV4cCI6MTc3OTQyMTc1MSwiZmlyc3ROYW1lIjoiSmlyYXBhdCIsImVuYWJsZWQiOnRydWUsImlzUHVibGljIjpmYWxzZSwidGVuYW50SWQiOiI0NTczMTQ3MC1iZGM5LTExZWUtODBhNC1mMzI4YmYwN2Q2NzUiLCJjdXN0b21lcklkIjoiMTM4MTQwMDAtMWRkMi0xMWIyLTgwODAtODA4MDgwODA4MDgwIn0.a0Kpy19GwEtmV5LmFiYXBwz3shJY2P9GHfuGJrPDhSI8SEHrPXRSSWYXqcVPb96ovtJitlbnrV4hh3rr_NRgTg',
  KEY: 'data_value'
};

interface TelemetryData {
  date: string;
  timestamp: number;
  data_value: number;
}

interface DashboardWidgetProps {
  title: string;
  dataKey: string;
  color: string;
  labelUnit: string;
  data: TelemetryData[];
  customData?: TelemetryData[];
  isLoading: boolean;
  isMounted: boolean;
  zoomDomain?: [number, number];
  onZoom?: (startTime: number, endTime: number) => void;
  onResetZoom?: () => void;
  isZoomed?: boolean;
}

const DashboardWidget: React.FC<DashboardWidgetProps> = ({ 
  title, dataKey, color, labelUnit, data, customData, isLoading, isMounted, zoomDomain, onZoom, onResetZoom, isZoomed 
}) => {
  const [refAreaLeft, setRefAreaLeft] = useState<number | null>(null);
  const [refAreaRight, setRefAreaRight] = useState<number | null>(null);
  const [yDomain, setYDomain] = useState<[number | string, number | string]>(['auto', 'auto']);

  const renderData = customData || data;
  
  const averageValue = React.useMemo(() => {
    if (renderData.length === 0) return 0;
    const sum = renderData.reduce((acc, curr) => acc + curr.data_value, 0);
    return (sum / renderData.length).toFixed(1);
  }, [renderData]);

  const handleZoom = () => {
    if (refAreaLeft == null || refAreaRight == null || refAreaLeft === refAreaRight) {
      setRefAreaLeft(null);
      setRefAreaRight(null);
      return;
    }

    let left = refAreaLeft;
    let right = refAreaRight;
    if (left > right) [left, right] = [right, left];

    if (onZoom) {
      onZoom(left, right);
    }

    setRefAreaLeft(null);
    setRefAreaRight(null);
  };

  return (
    <div className="bg-white rounded-lg shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1),0_2px_4px_-1px_rgba(0,0,0,0.06)] overflow-hidden flex flex-col h-[350px] select-none">
      {/* Header */}
      <div className="flex justify-between items-start px-4 pt-4">
        <div>
          <h2 className="text-[16px] font-normal text-[rgba(0,0,0,0.87)]">{title}</h2>
          <span className="text-xs text-[rgb(84,84,84)] mt-1 block">
            {isZoomed ? '🔍 Zoomed View (High Resolution)' : 'Realtime - last 20 days'}
          </span>
        </div>
        {isZoomed && onResetZoom && (
          <button 
            onClick={onResetZoom} 
            className="px-3 py-1 bg-blue-50 text-blue-600 text-xs font-bold rounded-md hover:bg-blue-100 transition-colors border border-blue-100"
          >
            🔄 Reset Zoom
          </button>
        )}
      </div>

      {/* Chart Area */}
      <div className="flex-1 w-full mt-2 relative">
        {isLoading ? (
           <div className="absolute inset-0 flex items-center justify-center bg-white/60 backdrop-blur-[1px] z-20 transition-all">
             <div className="flex flex-col items-center gap-2">
                <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                <span className="text-[10px] font-bold text-blue-500 uppercase tracking-widest">Updating...</span>
             </div>
           </div>
        ) : null}

        {!isMounted ? null : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart 
              data={renderData} 
              margin={{ top: 10, right: 30, left: 10, bottom: 5 }}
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
              {/* ตารางพื้นหลังเพื่อความน่าเชื่อถือ */}
              <CartesianGrid strokeDasharray="3 3" vertical={true} stroke="#f0f0f0" />
              
              <XAxis 
                dataKey="timestamp" 
                type="number"
                domain={zoomDomain ? [zoomDomain[0], zoomDomain[1]] : ['auto', 'auto']}
                tickFormatter={(value) => new Date(Number(value)).toLocaleString('en-US', {
                  month: 'short',
                  day: '2-digit',
                  hour: '2-digit',
                  minute: '2-digit',
                  hour12: false,
                })}
                tick={{ fontSize: 10, fill: 'rgb(84, 84, 84)' }} 
                axisLine={{ stroke: '#e0e0e0' }}
                tickLine={false}
                tickMargin={10}
                interval="preserveStartEnd"
                minTickGap={50}
                allowDataOverflow={true}
              />
              <YAxis 
                domain={['auto', 'auto']} 
                tick={{ fontSize: 10, fill: 'rgb(84, 84, 84)' }} 
                axisLine={{ stroke: '#e0e0e0' }}
                tickLine={false}
                tickMargin={5}
                tickFormatter={(val) => `${Number(val).toFixed(1)}`}
              />
              
              {/* Tooltip แสดงเลขจริงเมื่อชี้ */}
              <Tooltip 
                contentStyle={{ 
                  borderRadius: '8px', 
                  border: 'none', 
                  boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                  fontSize: '12px',
                  fontWeight: 'bold'
                }}
                labelStyle={{ color: '#666', marginBottom: '4px' }}
                formatter={(value: any) => value != null ? [`${Number(value).toFixed(2)} ${labelUnit}`, 'Value'] : ['N/A', 'Value']}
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

              <Line 
                type="monotone" 
                dataKey={dataKey} 
                stroke={color} 
                strokeWidth={2.5} 
                dot={isZoomed ? { r: 3, fill: color, strokeWidth: 1, stroke: '#fff' } : false}
                activeDot={{ r: 5, strokeWidth: 0 }}
                animationDuration={500}
              />

              {refAreaLeft && refAreaRight ? (
                <ReferenceArea x1={refAreaLeft} x2={refAreaRight} strokeOpacity={0.3} fill={color} fillOpacity={0.1} />
              ) : null}
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Legend Area */}
      <div className="px-4 pb-4 pt-2 mt-auto border-t border-gray-50 bg-gray-50/30">
        <div className="flex justify-end mb-1">
          <span className="text-[10px] font-black uppercase tracking-tighter text-gray-400">average</span>
        </div>
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-sm shadow-sm" style={{ backgroundColor: color }}></div>
            <span className="text-[12px] font-bold text-slate-700">{dataKey}</span>
          </div>
          <span className="text-[14px] font-black text-blue-600">{customData ? '---' : `${averageValue} ${labelUnit}`}</span>
        </div>
      </div>
    </div>
  );
};

export default function SmartFarmAIDashboard() {
  const [data, setData] = useState<TelemetryData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);
  const [deviceName, setDeviceName] = useState('Loading...');
  const [selectedRange, setSelectedRange] = useState<{ start_timestamp: number; end_timestamp: number } | null>(null);
  const [mlPayload, setMlPayload] = useState<Record<string, unknown> | null>(null);
  
  // เก็บช่วงเวลาที่กำลังซูม
  const [zoomRange, setZoomRange] = useState<{start: number, end: number} | null>(null);

  useEffect(() => {
    const timeout = setTimeout(() => setIsMounted(true), 0);
    return () => clearTimeout(timeout);
  }, []);

  // Fetch device name
  useEffect(() => {
    const fetchDeviceName = async () => {
      try {
        const response = await fetch(`${TB_CONFIG.BASE_URL}/api/device/${TB_CONFIG.ENTITY_ID}`, {
          headers: {
            'X-Authorization': `Bearer ${TB_CONFIG.TOKEN}`,
          },
        });
        if (response.ok) {
          const device = await response.json();
          setDeviceName(device.name || 'Unknown Device');
        } else {
          setDeviceName('Device Name Unavailable');
        }
      } catch (error) {
        console.error('Error fetching device name:', error);
        setDeviceName('Error Loading Device Name');
      }
    };
    fetchDeviceName();
  }, []);

  const fetchTelemetryData = useCallback(async (startTs: number, endTs: number, isZoomCall = false) => {
    setIsLoading(true);
    
    try {
      const params = new URLSearchParams({
        baseUrl: TB_CONFIG.BASE_URL,
        entityType: TB_CONFIG.ENTITY_TYPE,
        entityId: TB_CONFIG.ENTITY_ID,
        keys: TB_CONFIG.KEY,
        startTs: startTs.toString(),
        endTs: endTs.toString(),
        limit: '1000',
        agg: 'AVG',
        interval: '3600000',
        token: TB_CONFIG.TOKEN
      });

      const response = await fetch(`/api/telemetry?${params.toString()}`);
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

      const result = await response.json();
      const rawData = result[TB_CONFIG.KEY] || [];
      const formattedData: TelemetryData[] = rawData.map((item: { ts: number; value: string }) => {
        const dateObj = new Date(item.ts);
        // ถ้าซูม ให้โชว์ วินาที/นาที ด้วย
        const dateStr = dateObj.toLocaleString('en-US', { 
          month: 'short', 
          day: '2-digit', 
          hour: '2-digit', 
          minute: '2-digit',
          hour12: false 
        });
        
        return {
          date: dateStr,
          timestamp: item.ts,
          data_value: parseFloat(item.value)
        };
      });

      formattedData.sort((a, b) => a.timestamp - b.timestamp);
      setData(formattedData);
      if (isZoomCall) setIsZoomed(true);

    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initial Load
  useEffect(() => {
    const end = Date.now();
    const start = end - (20 * 24 * 60 * 60 * 1000); // 20 วัน
    fetchTelemetryData(start, end);
  }, [fetchTelemetryData]);

  const handleZoomRequest = (start: number, end: number) => {
    setZoomRange({ start, end });
    setSelectedRange({ start_timestamp: start, end_timestamp: end });
    setIsZoomed(true);
  };

  const handleResetZoom = () => {
    setIsZoomed(false);
    setZoomRange(null);
    setSelectedRange(null);
  };

  const mockData2 = useMemo(() => {
    const dates = ['Apr 27', 'Apr 29', 'May 01', 'May 03', 'May 05', 'May 07', 'May 09', 'May 11', 'May 13', 'May 15'];
    const values = [35, 28, 32, 25, 30, 22, 28, 24, 26, 26];
    return dates.map((date, i) => ({ date, timestamp: i, data_value: values[i] }));
  }, []);

  const prepareMlPayload = (label: 'Good' | 'Bad') => {
    if (!selectedRange) {
      console.warn('No zoomed time range available for ML payload');
      return;
    }

    const payload = {
      deviceId: TB_CONFIG.ENTITY_ID,
      start_timestamp: selectedRange.start_timestamp,
      end_timestamp: selectedRange.end_timestamp,
      label,
      created_at: Date.now(),
    };

    setMlPayload(payload);
    console.log('ML payload prepared:', payload);
  };

  return (
    <div className="w-full min-h-screen bg-[#e0e0e0] font-roboto p-2 md:p-4 flex flex-col items-center">
      <div className="w-full max-w-[920px] flex flex-col gap-[10px]">
        <DashboardWidget 
          title={deviceName} 
          dataKey="data_value" 
          color="rgb(33, 150, 243)" 
          labelUnit="moist"
          data={data}
          isLoading={isLoading}
          isMounted={isMounted}
          zoomDomain={zoomRange ? [zoomRange.start, zoomRange.end] : undefined}
          onZoom={handleZoomRequest}
          onResetZoom={handleResetZoom}
          isZoomed={isZoomed}
        />

        <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm text-slate-500">Selected Time Range</p>
              <p className="mt-1 text-base font-semibold text-slate-800">
                {selectedRange ?
                  `${new Date(selectedRange.start_timestamp).toLocaleString('en-US', { month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false })} - ${new Date(selectedRange.end_timestamp).toLocaleString('en-US', { month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false })}` :
                  'No range selected. Click and drag on the chart to zoom.'
                }
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => prepareMlPayload('Good')}
                disabled={!selectedRange}
                className="rounded-full bg-emerald-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                👍 ผลผลิตดี (Good)
              </button>
              <button
                type="button"
                onClick={() => prepareMlPayload('Bad')}
                disabled={!selectedRange}
                className="rounded-full bg-rose-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-600 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                👎 ผลผลิตไม่ดี (Bad)
              </button>
              {isZoomed && (
                <button
                  type="button"
                  onClick={handleResetZoom}
                  className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-slate-400 hover:bg-slate-50"
                >
                  🔄 Reset Zoom
                </button>
              )}
            </div>
          </div>

          {mlPayload && (
            <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
              <div className="mb-2 text-xs uppercase tracking-[0.18em] text-slate-400">ML Payload</div>
              <pre className="max-w-full overflow-x-auto text-[13px] leading-5 text-slate-900">
{JSON.stringify(mlPayload, null, 2)}
              </pre>
            </div>
          )}
        </div>

        {/* <DashboardWidget 
          title="SLXA1250007_Ultra_Level_alarm_RCWL-01" 
          dataKey="data_value" 
          color="rgb(33, 150, 243)" 
          labelUnit="°C"
          data={[]}
          customData={mockData2}
          isLoading={false}
          isMounted={isMounted}
        /> */}
      </div>
    </div>
  );
}
