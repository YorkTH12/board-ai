import { DatasetItem, TelemetryData } from './types';

export const TB_CONFIG = {
  BASE_URL: 'https://thingsboard.weaverbase.com',
  ENTITY_TYPE: 'DEVICE',
  ENTITY_ID: 'bb0a92c1-49fa-11f1-881d-7d307bd4d58b',
  TOKEN: 'eyJhbGciOiJIUzUxMiJ9.eyJzdWIiOiJqaXJhQHdlYXZlcmJhc3NlLmNvbSIsInVzZXJJZCI6ImUwNDQyY2MwLWNlODItMTFmMC05NzI5LWFmMDc5OGEwZjRlNiIsInNjb3BlcyI6WyJURU5BTlRfQURNSU4iXSwic2Vzc2lvbklkIjoiNDZkMmVmZWYtMWQ5ZS00ZmM0LThlOWQtZjc1YmE5NGY5ODFhIiwiaXNzIjoidGhpbmdzYm9hcmQuaW8iLCJpYXQiOjE3Nzg4MTY5NTEsImV4cCI6MTc3OTQyMTc1MSwiZmlyc3ROYW1lIjoiSmlyYXBhdCIsImVuYWJsZWQiOnRydWUsImlzUHVibGljIjpmYWxzZSwidGVuYW50SWQiOiI0NTczMTQ3MC1iZGM5LTExZWUtODBhNC1mMzI4YmYwN2Q2NzUiLCJjdXN0b21lcklkIjoiMTM4MTQwMDAtMWRkMi0xMWIyLTgwODAtODA4MDgwODA4MDgwIn0.a0Kpy19GwEtmV5LmFiYXBwz3shJY2P9GHfuGJrPDhSI8SEHrPXRSSWYXqcVPb96ovtJitlbnrV4hh3rr_NRgTg',
  KEY: 'data_value'
};

export const formatDateTime = (ts: number) => {
  return new Date(ts).toLocaleString('th-TH', {
    day: '2-digit',
    month: 'short',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};
