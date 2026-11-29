import { NextResponse } from 'next/server';
import { getSession } from '@apon-air/auth';
import { User } from '@apon-air/database';
import { connectDB } from '@/lib/db';

const unauthorized = () => NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

export async function authorizeApi(
  request: Request,
  options: { roles?: readonly string[] } = {},
): Promise<NextResponse | null> {
  const session = await getSession();
  if (!session) return unauthorized();

  try {
    await connectDB();
    const user = await User.findById(session.userId).select('role active').lean();
    if (!user || !user.active) return unauthorized();
    if (options.roles && !options.roles.includes(user.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
  } catch {
    return NextResponse.json({ error: 'Authentication check failed' }, { status: 500 });
  }

  if (!['GET', 'HEAD', 'OPTIONS'].includes(request.method.toUpperCase())) {
    const origin = request.headers.get('origin');
    if (!origin || origin !== new URL(request.url).origin) {
      return NextResponse.json({ error: 'Invalid request origin' }, { status: 403 });
    }
  }

  return null;
}
