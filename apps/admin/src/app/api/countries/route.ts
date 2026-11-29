import { NextResponse } from 'next/server';
import { authorizeApi } from '@/lib/api-auth';
import { connectDB } from '@/lib/db';
import { Country } from '@apon-air/database';

export async function GET(request: Request) {
  const authError = await authorizeApi(request, {});
  if (authError) return authError;
  await connectDB();
  const countries = await Country.find().sort({ order: 1 });
  return NextResponse.json(countries);
}

export async function POST(request: Request) {
  const authError = await authorizeApi(request, {});
  if (authError) return authError;
  await connectDB();
  const data = await request.json();
  const country = await Country.create(data);
  return NextResponse.json(country, { status: 201 });
}
