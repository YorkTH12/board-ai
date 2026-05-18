export interface TelemetryData {
  date: string;
  timestamp: number;
  data_value: number;
}

export interface DatasetItem {
  id: string;
  deviceId: string;
  start_timestamp: number;
  end_timestamp: number;
  label: 'Good' | 'Bad';
  created_at: number;
}
