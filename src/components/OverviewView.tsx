import React, { useState } from 'react';
import {
  Accessibility,
  ArrowRight,
  Building2,
  CalendarClock,
  EarOff,
  Eye,
  HeartHandshake,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import { ASSETS, formatKes } from '../data/mockNairobiData';
import { DisabilityCategory, WorkspaceView } from '../types/nia';

interface OverviewViewProps {
  onNavigate: (view: WorkspaceView) => void;
  onStartDemo: () => void;
  onSelectProfileAndBook: (category: DisabilityCategory) => void;
  onOpenEmergencyModal: () => void;
}

const DISABILITY_PILLARS: Array<{
  category: DisabilityCategory;
  profileId: string;
  title: string;
  sampleRider: string;
  summary: string;
  protocols: string[];
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    category: 'wheelchair',
    profileId: 'prof-esther',
    title: 'Wheelchair Users',
    sampleRider: 'Mama Esther Njeri · Power Chair',
    summary:
      'Vehicle height, hydraulic lift or folding ramp, 4-point tie-down straps, and transfer help confirmed before dispatch.',
    protocols: [
      'Hydraulic lift or folding ramp',
      '4-point frame straps',
      'Door-to-door transfer support',
    ],
    icon: Accessibility,
  },
  {
    category: 'blind_low_vision',
    profileId: 'prof-brian',
    title: 'Blind or Low Vision',
    sampleRider: 'Brian Kiprop · Guide Dog',
    summary:
      'Audio driver & plate announcements, high-contrast display controls, cabin space for guide dogs, and kerb-to-door guidance.',
    protocols: [
      'Spoken driver & plate alert',
      'Guide dog cabin space',
      'Sighted-guide kerb-to-door help',
    ],
    icon: Eye,
  },
  {
    category: 'deaf_hard_of_hearing',
    profileId: 'prof-amina',
    title: 'Deaf or Hard of Hearing',
    sampleRider: 'Amina Hassan · Westlands',
    summary:
      'Strict text-only communication flag attached to the trip so drivers never attempt voice calls or rely on horn signals.',
    protocols: [
      'Text-only — zero phone calls',
      'In-app written driver chat',
      'Written arrival instructions',
    ],
    icon: EarOff,
  },
  {
    category: 'neurological_cp',
    profileId: 'prof-faith',
    title: 'Cerebral Palsy & Neurological',
    sampleRider: 'Faith Muthoni · +15m Boarding',
    summary:
      'Built-in 10–15 minute boarding window without penalty timers, patient pacing, and space for a caregiver escort.',
    protocols: [
      '+15 min unhurried boarding',
      'Patient driver pacing',
      'Caregiver escort seat reserved',
    ],
    icon: HeartHandshake,
  },
  {
    category: 'elderly_temporary',
    profileId: 'prof-esther',
    title: 'Elderly & Temporary Mobility',
    sampleRider: 'Simplified Booking Flow',
    summary:
      'Optional streamlined interface with fewer fields, steady arm support at the kerb, and family arrival notifications.',
    protocols: [
      'Simplified 3-field view',
      'Kerbside steady support',
      'Caregiver SMS arrival alerts',
    ],
    icon: ShieldCheck,
  },
];

export const OverviewView: React.FC<OverviewViewProps> = ({
  onNavigate,
  onStartDemo,
  onSelectProfileAndBook,
  onOpenEmergencyModal,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="space-y-8">
      {/* Hero Split: Clear Nia Identity, Simple Explanation & Primary CTAs */}
      <section
        aria-labelledby="overview-hero-heading"
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
      >
        <article className="lg:col-span-7 nia-card rounded-2xl p-6 sm:p-8 flex flex-col justify-between nia-surface">
          <div className="space-y-4 nia-reading-constrain">
            <div className="inline-flex items-center gap-2 text-xs font-bold tracking-wide text-teal-800 dark:text-teal-300">
              <span className="w-2 h-2 rounded-full bg-teal-600 dark:bg-teal-400" aria-hidden="true" />
              <span>Nia · Accessible Mobility & Verified Places in Nairobi</span>
            </div>
            <h1
              id="overview-hero-heading"
              className="font-display text-2xl sm:text-3xl lg:text-[2.35rem] font-bold tracking-tight text-[#0F2942] dark:text-white leading-[1.15]"
              style={{ textWrap: 'balance' }}
            >
              Every ride carries the rider’s needs upfront, so nobody is stranded at the kerb.
            </h1>
            <p className="text-base text-slate-600 dark:text-slate-300 nia-muted leading-relaxed">
              Nia matches persons with disabilities and older adults across Nairobi with verified,
              trained drivers and accessible vehicles—and links directly to audited places with known
              step-free drop-off points.
            </p>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('book')}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[48px] rounded-xl bg-[#C2410C] text-white text-sm font-bold hover:bg-[#9A3412] transition-colors shrink-0 shadow-xs"
            >
              <CalendarClock className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Book a Ride</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('places')}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[48px] rounded-xl bg-[#0F2942] dark:bg-teal-700 text-white text-sm font-bold hover:bg-slate-900 dark:hover:bg-teal-800 transition-colors shrink-0 shadow-xs"
            >
              <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Find Accessible Places</span>
            </button>

            <button
              type="button"
              onClick={onStartDemo}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[48px] rounded-xl bg-white dark:bg-slate-800 text-[#0F2942] dark:text-slate-100 border border-slate-300 dark:border-slate-700 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors shrink-0"
            >
              <span>Run 3-Minute Demo</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </article>

        <figure className="lg:col-span-5 rounded-2xl overflow-hidden border border-slate-200/90 dark:border-slate-800 bg-[#0F2942] relative min-h-[300px] shadow-xs">
          {!imgFailed ? (
            <img
              src={ASSETS.heroVan}
              alt="Trained Nairobi driver assisting a wheelchair passenger with a side-entry hydraulic ramp into a white accessible minivan"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100">
              <Accessibility className="w-10 h-10 text-teal-700 dark:text-teal-300 mb-2" aria-hidden="true" />
              <div className="font-display font-semibold text-sm">
                Savanna Access Fleet · Nairobi
              </div>
            </div>
          )}
          <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/95 via-slate-950/70 to-transparent p-6 text-white">
            <div className="text-xs text-teal-300 font-semibold tracking-wide">
              Savanna Access Fleet · Kilimani & Upper Hill
            </div>
            <div className="text-sm font-semibold mt-1 leading-snug">
              Hydraulic lift & 4-point tie-down vans with trained Kenyan drivers
            </div>
          </figcaption>
        </figure>
      </section>

      {/* How Nia Works (3 Simple Steps) + Safety & Accessibility Bar */}
      <article aria-labelledby="how-nia-works-heading" className="nia-card rounded-2xl p-6 sm:p-7 nia-surface space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-slate-800">
          <div className="nia-reading-constrain">
            <h2
              id="how-nia-works-heading"
              className="font-display text-xl font-bold text-[#0F2942] dark:text-white"
            >
              How Nia Works
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 nia-muted mt-1">
              Three clear steps ensure the right vehicle, equipment, and communication protocol arrive
              every time.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('accessibility')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-[#0F2942] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Accessibility Settings</span>
            </button>
            <button
              type="button"
              onClick={onOpenEmergencyModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-xl border border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-950/40 text-xs font-bold text-red-900 dark:text-red-200 hover:bg-red-100 dark:hover:bg-red-900/50 transition-colors"
            >
              <ShieldAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Safety & SOS Help</span>
            </button>
          </div>
        </div>

        <ol className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <li className="p-5 rounded-xl border border-slate-200/90 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-800/45 space-y-2.5">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-lg bg-[#0F2942] dark:bg-teal-700 text-white font-mono text-xs font-bold inline-flex items-center justify-center shrink-0">
                01
              </span>
              <span className="font-mono text-xs font-bold text-teal-800 dark:text-teal-300">
                Save Needs Once
              </span>
            </div>
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Build a Mobility Profile
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 nia-muted leading-relaxed">
              Record wheelchair type, ramp or lift needs, boarding buffer minutes, guide dogs,
              escorts, and “Text Only — No Calls” preferences.
            </p>
          </li>

          <li className="p-5 rounded-xl border border-slate-200/90 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-800/45 space-y-2.5">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-lg bg-[#0F2942] dark:bg-teal-700 text-white font-mono text-xs font-bold inline-flex items-center justify-center shrink-0">
                02
              </span>
              <span className="font-mono text-xs font-bold text-teal-800 dark:text-teal-300">
                Verified Match
              </span>
            </div>
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Matched Vehicle & Smooth Route
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 nia-muted leading-relaxed">
              Choose on-demand or recurring physio/work rides. Only compatible fleets and trained
              drivers accept your attached requirements.
            </p>
          </li>

          <li className="p-5 rounded-xl border border-slate-200/90 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-800/45 space-y-2.5">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-lg bg-[#0F2942] dark:bg-teal-700 text-white font-mono text-xs font-bold inline-flex items-center justify-center shrink-0">
                03
              </span>
              <span className="font-mono text-xs font-bold text-teal-800 dark:text-teal-300">
                Arrival & Drop-Off Safety
              </span>
            </div>
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Caregiver Alerts & In-App Text
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 nia-muted leading-relaxed">
              Follow kerb arrival, unhurried boarding, and exact accessible entrance drop-off with
              written driver chat and 24/7 Nairobi SOS contacts.
            </p>
          </li>
        </ol>
      </article>

      {/* 4-column Kenya Context & Safety Highlights (hidden in Simplified Reading mode) */}
      <section aria-label="Nairobi accessibility and safety facts" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 nia-hide-in-simplified">
        <div className="nia-card rounded-2xl p-5 nia-surface">
          <div className="font-mono text-2xl font-bold tabular-nums text-[#0F2942] dark:text-white">
            918,270
          </div>
          <div className="text-sm font-bold text-slate-900 dark:text-white mt-1.5">
            Persons with disabilities
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-300 nia-muted mt-1 leading-relaxed">
            <abbr title="Kenya National Bureau of Statistics">KNBS</abbr> 2019 Census conservative floor (179,492 urban; ~3.5% broader prevalence)
          </div>
        </div>
        <div className="nia-card rounded-2xl p-5 nia-surface">
          <div className="font-mono text-2xl font-bold tabular-nums text-[#0F2942] dark:text-white">
            4-Point Safety
          </div>
          <div className="text-sm font-bold text-slate-900 dark:text-white mt-1.5">
            Trained Driver Securement
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-300 nia-muted mt-1 leading-relaxed">
            Every driver passes disability etiquette, lift locking, and Deaf or Blind communication checks
          </div>
        </div>
        <div className="nia-card rounded-2xl p-5 nia-surface">
          <div className="font-mono text-2xl font-bold tabular-nums text-teal-800 dark:text-teal-300">
            5% Quota
          </div>
          <div className="text-sm font-bold text-slate-900 dark:text-white mt-1.5">
            <abbr title="Persons with Disabilities">PWD</abbr> Act 2025 Mandate
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-300 nia-muted mt-1 leading-relaxed">
            Employers with 20 or more staff must reserve 5% of roles; reliable commute passes unlock hiring
          </div>
        </div>
        <div className="nia-card rounded-2xl p-5 nia-surface">
          <div className="font-mono text-2xl font-bold tabular-nums text-[#0F2942] dark:text-white">
            3 States
          </div>
          <div className="text-sm font-bold text-slate-900 dark:text-white mt-1.5">
            Place verification rigor
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-300 nia-muted mt-1 leading-relaxed">
            Confirmed accessible, Reported by users, or Not confirmed—never vague labels
          </div>
        </div>
      </section>

      {/* Support for Different Disabilities */}
      <section aria-labelledby="accessibility-groups-heading" className="nia-card rounded-2xl p-6 sm:p-7 nia-surface">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
          <div className="nia-reading-constrain">
            <h2
              id="accessibility-groups-heading"
              className="font-display text-xl font-bold text-[#0F2942] dark:text-white"
            >
              Built beyond wheelchairs: support for five disability groups
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 nia-muted mt-1">
              Select any rider group below to load their saved Mobility Profile into the booking
              flow.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('book')}
            className="text-sm font-bold text-[#0F2942] dark:text-teal-300 hover:underline shrink-0 min-h-[44px] px-2 text-left"
          >
            Open Mobility Profiles →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mt-5">
          {DISABILITY_PILLARS.map((item) => {
            const Icon = item.icon;
            const headingId = `pillar-${item.category}`;
            return (
              <article
                key={item.title}
                aria-labelledby={headingId}
                className="p-5 rounded-xl border border-slate-200/90 dark:border-slate-700/80 bg-slate-50/60 dark:bg-slate-800/45 flex flex-col justify-between gap-4 nia-reading-constrain hover:border-slate-300 dark:hover:border-slate-600 transition-colors"
              >
                <div>
                  <div className="flex items-center gap-3 text-[#0F2942] dark:text-white">
                    <span className="w-9 h-9 rounded-xl bg-teal-50 dark:bg-teal-900/60 border border-teal-200/70 dark:border-teal-700/60 text-teal-800 dark:text-teal-200 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <h3 id={headingId} className="font-display font-bold text-sm">
                      {item.title}
                    </h3>
                  </div>
                  <div className="text-xs text-teal-800 dark:text-teal-300 font-semibold mt-3">
                    {item.sampleRider}
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300 nia-muted mt-1.5 leading-relaxed">
                    {item.summary}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-200/80 dark:border-slate-700 space-y-3">
                  <ul className="text-xs text-slate-700 dark:text-slate-200 nia-muted space-y-1 list-disc list-inside">
                    {item.protocols.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    onClick={() => onSelectProfileAndBook(item.category)}
                    className="w-full min-h-[44px] inline-flex items-center justify-between px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold text-[#0F2942] dark:text-teal-200 hover:bg-teal-50 dark:hover:bg-teal-950/60 hover:border-teal-700/40 dark:hover:border-teal-500 transition-colors"
                  >
                    <span>Load {item.title} Profile</span>
                    <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Pricing, Market Positioning & Partner Links */}
      <section
        aria-labelledby="overview-pricing-heading"
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
      >
        <div className="lg:col-span-7 nia-card rounded-2xl p-6 sm:p-7 nia-surface">
          <h2
            id="overview-pricing-heading"
            className="font-display text-lg font-bold text-[#0F2942] dark:text-white"
          >
            Transparent pricing: On-demand vs. Scheduled & Commute Pass
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 nia-muted mt-1">
            Sample Upper Hill ↔ Kilimani (7.1 km) fare structure benchmarked against standard
            Nairobi ride-hailing.
          </p>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-300 dark:border-slate-600 text-xs text-slate-700 dark:text-slate-200">
                  <th scope="col" className="py-3 pr-4 font-semibold">
                    Product Tier
                  </th>
                  <th scope="col" className="py-3 px-4 font-semibold">
                    Pricing Mechanics
                  </th>
                  <th scope="col" className="py-3 pl-4 font-semibold text-right">
                    Sample Fare (<abbr title="Kenyan Shillings">KES</abbr>)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                <tr className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition-colors">
                  <th scope="row" className="py-3.5 pr-4 font-semibold text-slate-900 dark:text-white">
                    On-Demand Accessible
                  </th>
                  <td className="py-3.5 px-4 text-slate-700 dark:text-slate-200 nia-muted">
                    Base fare + accessibility premium (reflects hydraulic or ramp vehicle scarcity)
                  </td>
                  <td className="py-3.5 pl-4 font-mono font-semibold tabular-nums text-right text-slate-900 dark:text-white whitespace-nowrap">
                    {formatKes(615)}
                  </td>
                </tr>
                <tr className="bg-teal-50/60 dark:bg-teal-950/40 hover:bg-teal-50 dark:hover:bg-teal-950/60 transition-colors">
                  <th scope="row" className="py-3.5 pr-4 font-bold text-teal-900 dark:text-teal-200">
                    Scheduled & Commute Pass
                  </th>
                  <td className="py-3.5 px-4 text-slate-700 dark:text-slate-200 nia-muted">
                    Predictable lower rate for recurring work, school, and Tue/Thu physiotherapy
                  </td>
                  <td className="py-3.5 pl-4 font-mono font-bold tabular-nums text-right text-teal-800 dark:text-teal-200 whitespace-nowrap">
                    {formatKes(504)}
                  </td>
                </tr>
                <tr className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition-colors">
                  <th scope="row" className="py-3.5 pr-4 font-medium text-slate-700 dark:text-slate-200">
                    Standard Ride-Hail Benchmark
                  </th>
                  <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                    Standard sedan (no ramp, no disability training, no needs attached)
                  </td>
                  <td className="py-3.5 pl-4 font-mono tabular-nums text-right text-slate-700 dark:text-slate-200 whitespace-nowrap">
                    {formatKes(480)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <aside
          aria-labelledby="overview-partners-heading"
          className="lg:col-span-5 nia-card rounded-2xl p-6 sm:p-7 nia-surface flex flex-col justify-between"
        >
          <div className="nia-reading-constrain">
            <h2
              id="overview-partners-heading"
              className="flex items-center gap-2 text-sm font-bold text-[#0F2942] dark:text-white"
            >
              <Building2 className="w-4 h-4 text-teal-700 dark:text-teal-300" aria-hidden="true" />
              <span>Safety, Partner Network & Institutions</span>
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 nia-muted mt-2.5 leading-relaxed">
              Nia coordinates verified Nairobi fleets, employer <abbr title="Persons with Disabilities">PWD</abbr> commute passes under the Persons
              with Disabilities Act 2025, and hospital outpatient physiotherapy referrals.
            </p>
            <ul className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700 space-y-1.5 text-xs text-slate-700 dark:text-slate-200 nia-muted">
              <li>· Live caregiver kerbside arrival & drop-off alerts</li>
              <li>· Simulated M-Pesa phone payment (<abbr title="SIM Tool Kit">STK</abbr> Push) & corporate monthly invoicing</li>
              <li>· Text-only communication flags & 24/7 Nairobi <abbr title="Emergency">SOS</abbr> contacts</li>
            </ul>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('employer')}
              className="px-4 py-2.5 min-h-[44px] rounded-xl bg-[#0F2942] dark:bg-teal-700 text-white text-xs font-bold hover:bg-slate-900 dark:hover:bg-teal-800 transition-colors shrink-0 shadow-xs"
            >
              View Employer Portal
            </button>
            <button
              type="button"
              onClick={() => onNavigate('hospital')}
              className="px-4 py-2.5 min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors shrink-0"
            >
              Hospital Referral Desk
            </button>
          </div>
        </aside>
      </section>
    </div>
  );
};
