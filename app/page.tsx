"use client";

import { useState, useEffect, useCallback } from 'react';
import { DashboardWidget } from './components/DashboardWidget';
import { QuickSelectControls } from './components/QuickSelectControls';
import { ActionPanel } from './components/ActionPanel';
import { DatasetQueueTable } from './components/DatasetQueueTable';
import { SettingsModal } from './components/SettingsModal';
import { TB_CONFIG } from './lib/telemetry';
import { DatasetItem, TelemetryData } from './lib/types';

export default function SmartFarmAIDashboard() {
  const [data, setData] = useState<TelemetryData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);
  const [deviceName, setDeviceName] = useState('Loading...');

  const [baseTimeRange, setBaseTimeRange] = useState<{ start: number; end: number }>({
    start: Date.now() - 20 * 24 * 60 * 60 * 1000,
    end: Date.now(),
  });

  const [dataConfig, setDataConfig] = useState<{ agg: string; interval: number | 'auto' }>({
    agg: 'AVG',
    interval: 'auto',
  });

  const [selectedRange, setSelectedRange] = useState<{ start_timestamp: number; end_timestamp: number } | null>(null);
  const [zoomRange, setZoomRange] = useState<{ start: number; end: number } | null>(null);
  const [datasetList, setDatasetList] = useState<DatasetItem[]>([]);
  const [activePreset, setActivePreset] = useState<number | 'custom'>(20);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [customDays, setCustomDays] = useState<string | number>(20);
  const [customHours, setCustomHours] = useState<string | number>(0);
  const [customAgg, setCustomAgg] = useState('AVG');
  const [customInterval, setCustomInterval] = useState<number | 'auto'>('auto');

  useEffect(() => {
    const timeout = setTimeout(() => setIsMounted(true), 0);
    return () => clearTimeout(timeout);
  }, []);

  useEffect(() => {
    const fetchDeviceName = async () => {
      try {
        const response = await fetch(`${TB_CONFIG.BASE_URL}/api/device/${TB_CONFIG.ENTITY_ID}`, {
          headers: { 'X-Authorization': `Bearer ${TB_CONFIG.TOKEN}` },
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

  const fetchTelemetryData = useCallback(
    async (startTs: number, endTs: number, isZoomCall = false, config = dataConfig) => {
      setIsLoading(true);

      try {
        const diffMs = endTs - startTs;
        let finalInterval = 60000;

        if (config.interval === 'auto' || isZoomCall) {
          const targetPoints = 150;
          finalInterval = Math.floor(diffMs / targetPoints);
          if (finalInterval < 60000) finalInterval = 60000;
        } else {
          finalInterval = config.interval;
        }

        const params = new URLSearchParams({
          baseUrl: TB_CONFIG.BASE_URL,
          entityType: TB_CONFIG.ENTITY_TYPE,
          entityId: TB_CONFIG.ENTITY_ID,
          keys: TB_CONFIG.KEY,
          startTs: startTs.toString(),
          endTs: endTs.toString(),
          limit: '50000',
          token: TB_CONFIG.TOKEN,
        });

        if (config.agg === 'NONE') {
          params.append('agg', 'NONE');
        } else {
          params.append('agg', config.agg);
          params.append('interval', finalInterval.toString());
        }

        const response = await fetch(`/api/telemetry?${params.toString()}`);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

        const result = await response.json();
        const rawData = result[TB_CONFIG.KEY] || [];
        const formattedData: TelemetryData[] = rawData.map((item: { ts: number; value: string }) => {
          const dateObj = new Date(item.ts);
          const dateStr = dateObj.toLocaleString('en-US', {
            month: 'short',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
          });

          return {
            date: dateStr,
            timestamp: item.ts,
            data_value: parseFloat(item.value),
          };
        });

        formattedData.sort((a, b) => a.timestamp - b.timestamp);
        setData(formattedData);
        setIsZoomed(isZoomCall);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setIsLoading(false);
      }
    },
    [dataConfig]
  );

  useEffect(() => {
    fetchTelemetryData(baseTimeRange.start, baseTimeRange.end, false, dataConfig);
  }, [baseTimeRange, dataConfig, fetchTelemetryData]);

  const handleZoomRequest = (start: number, end: number) => {
    setZoomRange({ start, end });
    setSelectedRange({ start_timestamp: start, end_timestamp: end });
    fetchTelemetryData(start, end, true, dataConfig);
  };

  const handleResetZoom = () => {
    setZoomRange(null);
    setSelectedRange(null);
    setIsZoomed(false);
    setActivePreset(20);
    setCustomDays(20);
    setCustomHours(0);
    setDataConfig({ agg: 'AVG', interval: 'auto' });

    const end = Date.now();
    const start = end - 20 * 24 * 60 * 60 * 1000;
    setBaseTimeRange({ start, end });

    fetchTelemetryData(start, end, false, { agg: 'AVG', interval: 'auto' });
  };

  const handlePresetChange = (days: number) => {
    const end = Date.now();
    const start = end - days * 24 * 60 * 60 * 1000;
    setActivePreset(days);
    setDataConfig({ agg: 'AVG', interval: 'auto' });
    setBaseTimeRange({ start, end });
    setZoomRange(null);
    setSelectedRange(null);
    setCustomDays(days);
    setCustomHours(0);
    setCustomAgg('AVG');
    setCustomInterval('auto');
  };

  const applyCustomSettings = () => {
    const days = Number(customDays) || 0;
    const hours = Number(customHours) || 0;
    const totalMs = days * 24 * 60 * 60 * 1000 + hours * 60 * 60 * 1000;

    if (totalMs <= 0) {
      alert('กรุณาระบุเวลาอย่างน้อย 1 ชั่วโมง');
      return;
    }

    const end = Date.now();
    const start = end - totalMs;

    setActivePreset('custom');
    setDataConfig({ agg: customAgg, interval: customInterval });
    setBaseTimeRange({ start, end });
    setZoomRange(null);
    setSelectedRange(null);
    setIsSettingsOpen(false);
  };

  const handleAddDataset = (label: 'Good' | 'Bad') => {
    if (!selectedRange) {
      alert('กรุณาลากปาดกราฟเพื่อเลือกช่วงเวลาก่อนครับ');
      return;
    }

    const newItem: DatasetItem = {
      id: Date.now().toString(),
      deviceId: TB_CONFIG.ENTITY_ID,
      start_timestamp: selectedRange.start_timestamp,
      end_timestamp: selectedRange.end_timestamp,
      label,
      created_at: Date.now(),
    };

    setDatasetList((prevList) => [...prevList, newItem]);
    setSelectedRange(null);
  };

  const handleDeleteDataset = (id: string) => {
    setDatasetList((prevList) => prevList.filter((item) => item.id !== id));
  };

  const handleSubmitAll = () => {
    alert(`ส่ง Dataset ทั้งหมด ${datasetList.length} รายการให้ทีม ML สำเร็จ!`);
  };

  const canResetToDefault = isZoomed || activePreset !== 20;

  return (
    <div className="w-full min-h-screen bg-slate-50 font-sans p-3 md:p-6 flex flex-col items-center relative">
      <div className="w-full max-w-[960px] flex flex-col gap-4">
        <QuickSelectControls
          activePreset={activePreset}
          isZoomed={isZoomed}
          onPresetChange={handlePresetChange}
          onOpenSettings={() => setIsSettingsOpen(true)}
        />

        <DashboardWidget
          title={deviceName}
          dataKey="data_value"
          color="#3b82f6"
          labelUnit="moist"
          data={data}
          isLoading={isLoading}
          isMounted={isMounted}
          zoomDomain={zoomRange ? [zoomRange.start, zoomRange.end] : undefined}
          onZoom={handleZoomRequest}
          onResetZoom={handleResetZoom}
          isZoomed={isZoomed}
          canReset={canResetToDefault}
        />

        <ActionPanel
          selectedRange={selectedRange}
          onAddDataset={handleAddDataset}
          onReset={handleResetZoom}
          canResetToDefault={canResetToDefault}
        />

        <DatasetQueueTable
          datasetList={datasetList}
          onDeleteDataset={handleDeleteDataset}
          onSubmitAll={handleSubmitAll}
        />
      </div>

      {isSettingsOpen && (
        <SettingsModal
          customDays={customDays}
          customHours={customHours}
          customAgg={customAgg}
          customInterval={customInterval}
          onDaysChange={setCustomDays}
          onHoursChange={setCustomHours}
          onAggChange={setCustomAgg}
          onIntervalChange={setCustomInterval}
          onClose={() => setIsSettingsOpen(false)}
          onApply={applyCustomSettings}
        />
      )}
    </div>
  );
}
