import type { Metadata } from 'next';
import { Mail, MapPin, Phone } from 'lucide-react';
import { PageBanner } from '@/components/site/page-banner';

export const metadata: Metadata = {
  title: 'Refund & Cancellation Policy',
  description:
    'Read the refund and cancellation policy for air tickets, hotel bookings, tour packages, and visa services provided by Apon Air Travels.',
};

type PolicySection = {
  title: string;
  paragraphs?: string[];
  items?: string[];
  list?: string[];
  outro?: string[];
};

const sections: PolicySection[] = [
  {
    title: '1. Air Ticket Refund & Cancellation',
    items: [
      "All flight ticket cancellations and refunds are subject to the respective airline's fare rules, terms, and conditions.",
      'Refundable tickets may be refunded after deducting applicable airline cancellation penalties, taxes, and agency service charges.',
      'Non-refundable tickets are not eligible for fare refunds. However, refundable taxes, if applicable, may be claimed according to airline rules.',
      'Promotional, discounted, special-fare, and certain corporate tickets may have restricted or non-refundable conditions.',
      'No-show cases (failure to board a scheduled flight without prior cancellation) are subject to airline rules and may result in the loss of the ticket value.',
      'Date changes, reissues, and rerouting are subject to airline approval, seat availability, applicable penalties, fare differences, and service charges.',
    ],
  },
  {
    title: '2. Hotel Booking Refund & Cancellation',
    items: [
      "Hotel cancellations and refunds are governed by the individual hotel's or accommodation provider's cancellation policy.",
      'Free-cancellation bookings are eligible for refunds if cancelled within the specified cancellation period.',
      'Non-refundable hotel bookings cannot be cancelled for a refund.',
      'Late cancellations and no-show bookings may result in full booking charges.',
      'Any refund approved by the hotel or booking supplier will be processed after applicable deductions.',
    ],
  },
  {
    title: '3. Tour Packages & Holiday Packages',
    items: [
      'Cancellation requests for tour packages are subject to the terms and conditions of the respective airlines, hotels, transport operators, and local tour operators.',
      'Advance payments made to third-party suppliers may be non-refundable.',
      'Cancellation charges may vary depending on the cancellation date and departure schedule.',
      'Visa fees, hotel deposits, flight charges, transportation costs, and other non-refundable supplier payments will be deducted where applicable.',
      'Customized, group, promotional, and special holiday packages may have separate cancellation and refund conditions.',
      'Customers are advised to review the package-specific cancellation policy before confirming their booking.',
    ],
  },
  {
    title: '4. Visa Processing Fee & Refund',
    items: [
      'Visa approval or rejection is solely determined by the respective embassy, consulate, immigration authority, or government department.',
      'Apon Air Travels does not guarantee visa approval.',
      'Embassy fees, visa application fees, appointment fees, and visa centre charges are generally non-refundable once paid or submitted.',
      'Agency service and processing charges are non-refundable once the visa processing work has commenced.',
      'Visa rejection does not automatically qualify the customer for a refund of embassy fees or service charges.',
      'Any refundable amount will be determined by the relevant embassy, visa centre, or service provider.',
    ],
  },
  {
    title: '5. Refund Processing Time',
    items: [
      'All refund requests must be submitted through our official communication channels.',
      'Refunds will be processed only after receiving approval and the refundable amount from the respective airline, hotel, embassy, or service provider.',
      'The refund processing time depends on the relevant supplier, bank, and payment service provider.',
      'Airline refunds may take several weeks or longer, depending on airline procedures.',
      'Apon Air Travels will make reasonable efforts to process approved refunds as quickly as possible.',
      'Applicable service charges, cancellation penalties, and transaction fees will be deducted before issuing the refund.',
    ],
  },
  {
    title: '6. Refund Payment Method',
    paragraphs: [
      'Approved refunds will generally be returned through the original payment method or another mutually agreed payment method, subject to applicable banking and regulatory requirements.',
      'Refunds may be made through:',
    ],
    list: ['Bank Transfer', 'bKash', 'Nagad', 'Other mutually agreed payment methods'],
    outro: ['Refunds will normally be issued to the original payer or authorized booking holder.'],
  },
  {
    title: '7. Airline-Initiated Flight Cancellation',
    paragraphs: [
      "If an airline cancels a flight or makes a significant schedule change, customers may be eligible for a refund, rebooking, or alternative arrangements according to the airline's applicable policy.",
      "Apon Air Travels will assist customers with the refund or rebooking process. The final decision and refundable amount will depend on the airline's rules and approval.",
    ],
  },
  {
    title: '8. Important Conditions',
    items: [
      'All cancellation and refund requests must be submitted before the scheduled departure, check-in, or service commencement time, wherever applicable.',
      'Customers are responsible for providing accurate booking details and supporting documents.',
      'Apon Air Travels is not responsible for non-refundable charges imposed by airlines, hotels, embassies, or other third-party suppliers.',
      'Refunds cannot be guaranteed until formally approved by the relevant service provider.',
      'All refunds and cancellations will be handled in accordance with applicable laws and regulations of Bangladesh.',
      'Any special refund conditions communicated at the time of booking will take precedence for that particular service, where legally permissible.',
    ],
  },
];

export default function RefundPolicyPage() {
  return (
    <>
      <PageBanner
        title="Refund & Cancellation Policy"
        subtitle="Transparent terms for cancellations, refunds, reissues, and booking changes."
        breadcrumb={[{ label: 'Refund & Cancellation Policy' }]}
      />

      <section className="bg-white py-16">
        <div className="mx-auto max-w-4xl px-4">
          <div className="mb-8 flex flex-wrap items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-slate-700">
            <span className="font-semibold text-slate-900">Effective Date:</span>
            <span>29 November 2026</span>
          </div>

          <p className="leading-relaxed text-slate-600">
            At Apon Air Travels, we value our customers and are committed to providing transparent and
            reliable travel services. This Refund &amp; Cancellation Policy outlines the terms and
            conditions applicable to cancellations, refunds, reissues, and changes to bookings made
            through Apon Air Travels.
          </p>
          <p className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4 leading-relaxed text-slate-600">
            By booking any service with us, customers agree to the following terms and conditions.
          </p>

          <div className="mt-10 space-y-10">
            {sections.map((section) => (
              <div key={section.title}>
                <h2 className="mb-4 text-2xl font-bold text-slate-900">{section.title}</h2>

                {section.paragraphs?.map((paragraph) => (
                  <p key={paragraph} className="mb-4 leading-relaxed text-slate-600">
                    {paragraph}
                  </p>
                ))}

                {section.items && (
                  <ol className="list-decimal space-y-3 pl-5 marker:font-semibold marker:text-blue-700">
                    {section.items.map((item) => (
                      <li key={item} className="pl-1 leading-relaxed text-slate-600">
                        {item}
                      </li>
                    ))}
                  </ol>
                )}

                {section.list && (
                  <ul className="mb-4 list-disc space-y-1 pl-8 marker:text-blue-700">
                    {section.list.map((item) => (
                      <li key={item} className="leading-relaxed text-slate-600">
                        {item}
                      </li>
                    ))}
                  </ul>
                )}

                {section.outro?.map((paragraph) => (
                  <p key={paragraph} className="leading-relaxed text-slate-600">
                    {paragraph}
                  </p>
                ))}
              </div>
            ))}
          </div>

          <div className="mt-12 rounded-2xl brand-gradient p-8 text-white">
            <h2 className="text-2xl font-bold">9. Contact Us</h2>
            <p className="mt-2 text-blue-100">
              For refund, cancellation, or reissue assistance, please contact us:
            </p>
            <p className="mt-5 text-lg font-bold">APON AIR TRAVELS</p>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-yellow-400" />
                <span>
                  50, Habib Super Market, Lift-5, Gulshan 1 Circle, Dhaka-1212, Bangladesh.
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 shrink-0 text-yellow-400" />
                <a href="tel:+8801612996135" className="hover:text-white hover:underline">
                  +8801612996135
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 shrink-0 text-yellow-400" />
                <a href="mailto:aponairtravels20@gmail.com" className="hover:text-white hover:underline">
                  aponairtravels20@gmail.com
                </a>
              </li>
            </ul>
          </div>

          <p className="mt-10 leading-relaxed text-slate-600">
            We appreciate your trust in Apon Air Travels and look forward to serving you.
          </p>
          <p className="mt-2 font-semibold text-slate-900">
            Thank you for choosing Apon Air Travels.
          </p>
        </div>
      </section>
    </>
  );
}
