import { NextResponse } from 'next/server';
import { authorizeApi } from '@/lib/api-auth';
import { connectDB } from '@/lib/db';
import { Media } from '@apon-air/database';
import { uploadImage } from '@apon-air/lib';

export async function POST(request: Request) {
  const authError = await authorizeApi(request, {});
  if (authError) return authError;
  try {
    const contentLength = Number(request.headers.get('content-length') || 0);
    if (contentLength > 10 * 1024 * 1024 + 64 * 1024) {
      return NextResponse.json({ error: 'Image must be 10 MB or smaller' }, { status: 413 });
    }
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    if (!file) return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    const allowedTypes = ['image/avif', 'image/gif', 'image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({ error: 'Unsupported image type' }, { status: 415 });
    }
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: 'Image must be 10 MB or smaller' }, { status: 413 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const base64 = buffer.toString('base64');
    const dataUri = `data:${file.type};base64,${base64}`;

    const result = await uploadImage(dataUri, 'media');

    await connectDB();
    const media = await Media.create({
      url: result.url,
      publicId: result.publicId,
      filename: file.name,
      mimeType: file.type,
      size: file.size,
      alt: file.name.replace(/\.[^/.]+$/, ''),
    });

    return NextResponse.json(media, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
  }
}
