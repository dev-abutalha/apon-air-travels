import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { getSession } from '@apon-air/auth';
import { User } from '@apon-air/database';
import { connectDB } from '@/lib/db';
import { redirect } from 'next/navigation';

export default async function DashboardLayoutWrapper({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect('/login');

  await connectDB();
  const activeUser = await User.exists({ _id: session.userId, active: true });
  if (!activeUser) redirect('/login');

  return <DashboardLayout>{children}</DashboardLayout>;
}
