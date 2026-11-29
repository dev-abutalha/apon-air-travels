import type { Metadata } from 'next';
import Link from 'next/link';
import { PageBanner } from '@/components/site/page-banner';
import { CountriesSection } from '@/features/countries';
import { getCountries } from '@/lib/data';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = { title: 'Countries' };

export default async function CountriesPage() {
  const countries = await getCountries();

  return (
    <>
      <PageBanner
        title="Destinations"
        subtitle="Explore the countries we provide visa consultancy for"
        breadcrumb={[{ label: 'Countries' }]}
      />
      <div className="py-16">
        <div className="container mx-auto px-4">
          {countries.length ? (
            <CountriesSection countries={countries} />
          ) : (
            <p className="text-center text-slate-500">No countries available yet.</p>
          )}
        </div>
      </div>

    </>
  );
}
