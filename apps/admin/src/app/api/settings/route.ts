import { NextResponse } from 'next/server';
import { authorizeApi } from '@/lib/api-auth';
import { connectDB } from '@/lib/db';
import { SiteSettings } from '@apon-air/database';

export async function GET(request: Request) {
  const authError = await authorizeApi(request, { roles: ['admin'] });
  if (authError) return authError;
  await connectDB();
  const settings = await SiteSettings.findOne();
  return NextResponse.json(settings || {});
}

export async function PUT(request: Request) {
  const authError = await authorizeApi(request, { roles: ['admin'] });
  if (authError) return authError;
  await connectDB();
  const data = await request.json();
  const settings = await SiteSettings.findOneAndUpdate({}, data, { upsert: true, new: true });
  return NextResponse.json(settings);
}
