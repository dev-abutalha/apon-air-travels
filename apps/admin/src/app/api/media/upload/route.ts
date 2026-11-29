import { NextResponse } from 'next/server';
import { mkdir, writeFile } from 'fs/promises';
import path from 'path';
import { authorizeApi } from '@/lib/api-auth';
import { connectDB } from '@/lib/db';
import { Media } from '@apon-air/database';
import { uploadImage } from '@apon-air/lib';

const ALLOWED_TYPES = ['image/avif', 'image/gif', 'image/jpeg', 'image/png', 'image/webp'];
const EXTENSIONS: Record<string, string> = {
  'image/avif': 'avif',
  'image/gif': 'gif',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

const hasCloudinary = Boolean(
  process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET,
);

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
    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json({ error: 'Unsupported image type' }, { status: 415 });
    }
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: 'Image must be 10 MB or smaller' }, { status: 413 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    let url: string;
    let publicId: string;

    if (hasCloudinary) {
      const dataUri = `data:${file.type};base64,${buffer.toString('base64')}`;
      const result = await uploadImage(dataUri, 'media');
      url = result.url;
      publicId = result.publicId;
    } else if (process.env.NODE_ENV !== 'production') {
      // Local development fallback when Cloudinary is not configured.
      // Save into both apps' public folders so the admin preview and the public
      // website (running on a different port) can both serve the image.
      const extension = EXTENSIONS[file.type] || 'png';
      const filename = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${extension}`;
      const directories = [
        path.join(process.cwd(), 'public', 'uploads'),
        path.join(process.cwd(), '..', 'web', 'public', 'uploads'),
      ];
      await Promise.all(
        directories.map(async (directory) => {
          await mkdir(directory, { recursive: true });
          await writeFile(path.join(directory, filename), buffer);
        }),
      );
      url = `/uploads/${filename}`;
      publicId = `local:${filename}`;
    } else {
      return NextResponse.json({ error: 'Image storage is not configured' }, { status: 500 });
    }

    await connectDB();
    const media = await Media.create({
      url,
      publicId,
      filename: file.name,
      mimeType: file.type,
      size: file.size,
      alt: file.name.replace(/\.[^/.]+$/, ''),
    });

    return NextResponse.json(media, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
  }
}
