import { NextResponse } from 'next/server';
import { getSettings } from '@/lib/data';

export const revalidate = 60;

export async function GET() {
  try {
    const settings = await getSettings();
    return NextResponse.json({ success: true, data: settings });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to fetch settings' }, { status: 500 });
  }
}
