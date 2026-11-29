import { NextResponse } from 'next/server';
import { authorizeApi } from '@/lib/api-auth';
import { connectDB } from '@/lib/db';
import { BlogPost } from '@apon-air/database';

export async function GET(request: Request) {
  const authError = await authorizeApi(request, {});
  if (authError) return authError;
  await connectDB();
  const posts = await BlogPost.find().sort({ createdAt: -1 });
  return NextResponse.json(posts);
}

export async function POST(request: Request) {
  const authError = await authorizeApi(request, {});
  if (authError) return authError;
  await connectDB();
  const data = await request.json();
  const post = await BlogPost.create(data);
  return NextResponse.json(post, { status: 201 });
}
