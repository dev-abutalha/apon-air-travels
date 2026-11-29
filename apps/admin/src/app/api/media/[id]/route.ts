import { NextResponse } from 'next/server';
import { unlink } from 'fs/promises';
import path from 'path';
import { authorizeApi } from '@/lib/api-auth';
import { connectDB } from '@/lib/db';
import { Media } from '@apon-air/database';
import { deleteAsset } from '@apon-air/lib';

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const authError = await authorizeApi(request, {});
  if (authError) return authError;
  const { id } = await params;
  await connectDB();
  const media = await Media.findByIdAndDelete(id);
  if (!media) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  if (media.publicId?.startsWith('local:')) {
    const filename = media.publicId.slice('local:'.length);
    const directories = [
      path.join(process.cwd(), 'public', 'uploads'),
      path.join(process.cwd(), '..', 'web', 'public', 'uploads'),
    ];
    await Promise.all(
      directories.map((directory) => unlink(path.join(directory, filename)).catch(() => undefined)),
    );
  } else if (media.publicId) {
    try {
      await deleteAsset(media.publicId);
    } catch {
      // ignore Cloudinary delete errors; DB record already removed
    }
  }
  return NextResponse.json({ ok: true });
}
