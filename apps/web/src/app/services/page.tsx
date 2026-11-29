import type { Metadata } from 'next';
import Link from 'next/link';
import { PageBanner } from '@/components/site/page-banner';
import { ServicesSection } from '@/features/services';
import { getServices } from '@/lib/data';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = { title: 'Our Services' };

export default async function ServicesPage() {
  const services = await getServices();

  return (
    <>
      <PageBanner
        title="Our Services"
        subtitle="Comprehensive visa and travel services tailored to your needs"
        breadcrumb={[{ label: 'Services' }]}
      />
      <div className="py-16">
        <div className="container mx-auto px-4">
          {services.length ? (
            <ServicesSection services={services} />
          ) : (
            <p className="text-center text-slate-500">No services available yet.</p>
          )}
        </div>
      </div>

    </>
  );
}
