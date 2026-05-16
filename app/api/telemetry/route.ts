import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  
  // ดึงพารามิเตอร์ที่จำเป็นจาก client
  const baseUrl = searchParams.get('baseUrl');
  const entityType = searchParams.get('entityType');
  const entityId = searchParams.get('entityId');
  const keys = searchParams.get('keys');
  const startTs = searchParams.get('startTs');
  const endTs = searchParams.get('endTs');
  const limit = searchParams.get('limit') || '1000';
  const agg = searchParams.get('agg') || 'NONE';
  const interval = searchParams.get('interval');
  const token = searchParams.get('token');

  if (!baseUrl || !entityId || !token) {
    return NextResponse.json({ error: 'Missing required parameters' }, { status: 400 });
  }

  // สร้าง URL พื้นฐาน
  let tbUrl = `${baseUrl}/api/plugins/telemetry/${entityType}/${entityId}/values/timeseries?keys=${keys}&startTs=${startTs}&endTs=${endTs}&limit=${limit}&agg=${agg}`;
  
  // เพิ่ม interval เฉพาะเมื่อมีการส่งค่ามาและไม่ใช่ 0 เท่านั้น (ป้องกัน Error 400 เมื่อ agg=NONE)
  if (interval && interval !== '0') {
    tbUrl += `&interval=${interval}`;
  }

  try {
    const response = await fetch(tbUrl, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'X-Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return NextResponse.json(errorData, { status: response.status });
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Proxy error:', error);
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
