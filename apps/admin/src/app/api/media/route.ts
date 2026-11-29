import { NextResponse } from 'next/server';
import { authorizeApi } from '@/lib/api-auth';
import { connectDB } from '@/lib/db';
import { Media } from '@apon-air/database';

export async function GET(request: Request) {
  const authError = await authorizeApi(request, {});
  if (authError) return authError;
  await connectDB();
  const media = await Media.find().sort({ createdAt: -1 });
  return NextResponse.json(media);
}
