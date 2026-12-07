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
  title: string;
  sampleRider: string;
  summary: string;
  avatar?: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    category: 'wheelchair',
    title: 'Wheelchair Users',
    sampleRider: 'Mama Esther Njeri · Power Chair',
    summary: 'Hydraulic lift or ramp, 4-point tie-down straps, and transfer help confirmed before dispatch.',
    avatar: ASSETS.riderEsther,
    icon: Accessibility,
  },
  {
    category: 'blind_low_vision',
    title: 'Blind or Low Vision',
    sampleRider: 'Brian Kiprop · Guide Dog',
    summary: 'Spoken driver and plate alerts, guide dog cabin space, and kerb-to-door guidance.',
    icon: Eye,
  },
  {
    category: 'deaf_hard_of_hearing',
    title: 'Deaf or Hard of Hearing',
    sampleRider: 'Amina Hassan · Text-Only',
    summary: 'Written driver chat and arrival notes attached upfront—zero voice phone calls.',
    icon: EarOff,
  },
  {
    category: 'neurological_cp',
    title: 'Cerebral Palsy & Neurological',
    sampleRider: 'Faith Muthoni · +15m Boarding',
    summary: 'Built-in 10–15 minute boarding window without penalty timers plus escort seating.',
    icon: HeartHandshake,
  },
  {
    category: 'elderly_temporary',
    title: 'Elderly & Temporary Mobility',
    sampleRider: 'Simplified Booking Flow',
    summary: 'Streamlined interface, steady arm support at the kerb, and family arrival alerts.',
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
      {/* Unified Editorial Hero */}
      <section
        aria-labelledby="overview-hero-heading"
        className="rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 shadow-md border border-black/5 dark:border-white/10"
      >
        <article className="lg:col-span-7 bg-gradient-to-br from-[#083D39] via-[#0B4F4A] to-[#115E59] p-7 sm:p-10 flex flex-col justify-between text-white relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-teal-300/10 blur-3xl"
          />

          <div className="relative z-10 space-y-4 nia-reading-constrain">
            <div className="text-xs font-semibold uppercase tracking-widest text-teal-200/95">
              Nairobi · Accessible Mobility &amp; Verified Places
            </div>
            <h1
              id="overview-hero-heading"
              className="font-display text-2xl sm:text-3xl lg:text-[2.4rem] font-extrabold tracking-tight text-white leading-[1.12]"
              style={{ textWrap: 'balance' }}
            >
              Every ride carries the rider’s needs upfront, so nobody is stranded at the kerb.
            </h1>
            <p className="text-sm sm:text-base text-teal-50/90 leading-relaxed max-w-xl">
              Match persons with disabilities and older adults in Nairobi with trained drivers,
              accessible vehicles, and step-free drop-off entrances.
            </p>
          </div>

          <div className="relative z-10 mt-8 pt-6 border-t border-white/15 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('book')}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[48px] rounded-xl bg-[#C84B14] text-white text-sm font-bold hover:bg-[#A53B0C] transition-colors whitespace-nowrap shrink-0 shadow-sm"
            >
              <CalendarClock className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Book a Ride</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('places')}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[48px] rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-sm border border-white/20 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Find Accessible Places</span>
            </button>

            <button
              type="button"
              onClick={onStartDemo}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-3 min-h-[48px] rounded-xl text-teal-100 hover:text-white hover:bg-white/10 text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <span>Guided Demo</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </article>

        <figure className="lg:col-span-5 bg-[#062422] relative min-h-[280px] lg:min-h-[360px]">
          {!imgFailed ? (
            <img
              src={ASSETS.heroVan}
              alt="Smiling Kenyan Nia driver assisting a wheelchair passenger along a lowered side ramp beside a clean white minivan under blooming Nairobi jacarandas"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover object-center"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 bg-[#083D39] text-white">
              <Accessibility className="w-10 h-10 text-teal-200 mb-2" aria-hidden="true" />
              <div className="font-display font-semibold text-sm">
                Savanna Access Fleet · Nairobi
              </div>
            </div>
          )}
          <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#062422]/90 via-[#062422]/50 to-transparent p-6 text-white">
            <div className="text-xs text-teal-200 font-semibold tracking-wide">
              Savanna Access Fleet · Kilimani &amp; Upper Hill
            </div>
            <div className="text-sm font-semibold mt-1 leading-snug">
              Trained drivers, lowered side ramps, and 4-point wheelchair tie-downs
            </div>
          </figcaption>
        </figure>
      </section>

      {/* Support for Five Disability Groups */}
      <section aria-labelledby="accessibility-groups-heading" className="nia-card rounded-3xl p-6 sm:p-8 nia-surface">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-stone-200/80 dark:border-slate-800">
          <div className="nia-reading-constrain">
            <h2
              id="accessibility-groups-heading"
              className="font-display text-xl font-bold text-slate-900 dark:text-white tracking-tight"
            >
              Start from a Mobility Profile
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 nia-muted mt-1">
              Select a rider profile to pre-load vehicle equipment, boarding buffer, and communication preferences.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('book')}
            className="text-sm font-bold text-[#0B4F4A] dark:text-teal-300 hover:underline shrink-0 min-h-[44px] px-2 text-left"
          >
            Open all profiles →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mt-6">
          {DISABILITY_PILLARS.map((item) => {
            const Icon = item.icon;
            const headingId = `pillar-${item.category}`;
            return (
              <button
                key={item.title}
                type="button"
                aria-labelledby={headingId}
                onClick={() => onSelectProfileAndBook(item.category)}
                className="group p-5 rounded-2xl border border-stone-200/90 dark:border-slate-700/80 bg-[#FAF9F6] dark:bg-slate-900/50 text-left flex flex-col justify-between gap-3 hover:border-[#0B4F4A]/50 dark:hover:border-teal-400 hover:bg-white dark:hover:bg-slate-800/70 hover:-translate-y-0.5 hover:shadow-md transition-all"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-3 text-slate-900 dark:text-white">
                      {item.avatar ? (
                        <img
                          src={item.avatar}
                          alt=""
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 rounded-xl object-cover shrink-0 border border-stone-200 dark:border-slate-700"
                        />
                      ) : (
                        <span className="w-10 h-10 rounded-xl bg-[#0B4F4A]/10 dark:bg-teal-900/50 text-[#0B4F4A] dark:text-teal-200 flex items-center justify-center shrink-0">
                          <Icon className="w-5 h-5" aria-hidden="true" />
                        </span>
                      )}
                      <div>
                        <h3 id={headingId} className="font-display font-bold text-sm leading-tight">
                          {item.title}
                        </h3>
                        <div className="text-xs font-semibold text-[#0B4F4A] dark:text-teal-300 mt-0.5">
                          {item.sampleRider}
                        </div>
                      </div>
                    </span>
                    <ArrowRight
                      className="w-4 h-4 text-slate-400 group-hover:text-[#0B4F4A] dark:group-hover:text-teal-300 group-hover:translate-x-0.5 transition-all shrink-0"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 nia-muted leading-relaxed">
                    {item.summary}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* How Nia Works — minimalist horizontal flow */}
      <article aria-labelledby="how-nia-works-heading" className="nia-card rounded-3xl p-6 sm:p-8 nia-surface">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-stone-200/80 dark:border-slate-800">
          <div className="nia-reading-constrain">
            <h2
              id="how-nia-works-heading"
              className="font-display text-xl font-bold text-slate-900 dark:text-white tracking-tight"
            >
              How Nia Works
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 nia-muted mt-0.5">
              Three steps ensure the right vehicle, equipment, and communication arrive every trip.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('accessibility')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-xl border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-stone-50 dark:hover:bg-slate-700 transition-colors whitespace-nowrap"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#0B4F4A] dark:text-teal-300 shrink-0" aria-hidden="true" />
              <span>Accessibility Settings</span>
            </button>
            <button
              type="button"
              onClick={onOpenEmergencyModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-xl border border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-950/40 text-xs font-bold text-red-900 dark:text-red-200 hover:bg-red-100 dark:hover:bg-red-900/50 transition-colors whitespace-nowrap"
            >
              <ShieldAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Safety &amp; SOS Help</span>
            </button>
          </div>
        </div>

        <ol className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-stone-200 dark:divide-slate-800 pt-6">
          <li className="py-4 md:py-0 md:pr-6 space-y-2">
            <div className="font-mono text-xs font-bold text-[#0B4F4A] dark:text-teal-300">
              01 · SAVE NEEDS ONCE
            </div>
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Build a Mobility Profile
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 nia-muted leading-relaxed">
              Record wheelchair type, ramp or lift needs, boarding buffer minutes, and “Text Only” preferences.
            </p>
          </li>

          <li className="py-4 md:py-0 md:px-6 space-y-2">
            <div className="font-mono text-xs font-bold text-[#0B4F4A] dark:text-teal-300">
              02 · VERIFIED MATCH
            </div>
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Matched Vehicle &amp; Smooth Route
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 nia-muted leading-relaxed">
              Schedule single or recurring rides with trained drivers who review your needs before accepting.
            </p>
          </li>

          <li className="py-4 md:py-0 md:pl-6 space-y-2">
            <div className="font-mono text-xs font-bold text-[#0B4F4A] dark:text-teal-300">
              03 · ARRIVAL &amp; DROP-OFF SAFETY
            </div>
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Caregiver Alerts &amp; In-App Chat
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 nia-muted leading-relaxed">
              Track kerb arrival, unhurried boarding, and exact step-free entrance drop-off with 24/7 SOS access.
            </p>
          </li>
        </ol>
      </article>

      {/* Pricing & Partner Portals */}
      <section
        aria-labelledby="overview-pricing-heading"
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
      >
        <div className="lg:col-span-7 nia-card rounded-3xl p-6 sm:p-8 nia-surface">
          <h2
            id="overview-pricing-heading"
            className="font-display text-lg font-bold text-slate-900 dark:text-white"
          >
            Transparent Nairobi Fares
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 nia-muted mt-0.5">
            Sample Upper Hill ↔ Kilimani (7.1 km) fare structure.
          </p>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-stone-300 dark:border-slate-600 text-xs text-slate-600 dark:text-slate-300">
                  <th scope="col" className="py-2.5 pr-4 font-semibold">
                    Product Tier
                  </th>
                  <th scope="col" className="py-2.5 px-4 font-semibold">
                    Pricing Mechanics
                  </th>
                  <th scope="col" className="py-2.5 pl-4 font-semibold text-right">
                    Sample (<abbr title="Kenyan Shillings">KES</abbr>)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200 dark:divide-slate-700">
                <tr>
                  <th scope="row" className="py-3.5 pr-4 font-semibold text-slate-900 dark:text-white">
                    On-Demand Accessible
                  </th>
                  <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 nia-muted">
                    Base fare + hydraulic/ramp vehicle premium
                  </td>
                  <td className="py-3.5 pl-4 font-mono font-semibold tabular-nums text-right text-slate-900 dark:text-white whitespace-nowrap">
                    {formatKes(615)}
                  </td>
                </tr>
                <tr className="bg-[#0B4F4A]/[0.06] dark:bg-teal-950/40">
                  <th scope="row" className="py-3.5 pr-4 font-bold text-[#0B4F4A] dark:text-teal-200">
                    Scheduled &amp; Commute Pass
                  </th>
                  <td className="py-3.5 px-4 text-slate-700 dark:text-slate-200 nia-muted">
                    Lower predictable rate for work, school, and physio trips
                  </td>
                  <td className="py-3.5 pl-4 font-mono font-bold tabular-nums text-right text-[#0B4F4A] dark:text-teal-200 whitespace-nowrap">
                    {formatKes(504)}
                  </td>
                </tr>
                <tr>
                  <th scope="row" className="py-3.5 pr-4 font-medium text-slate-700 dark:text-slate-200">
                    Standard Ride-Hail Benchmark
                  </th>
                  <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                    Standard sedan (no ramp or needs attached)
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
          className="lg:col-span-5 nia-card rounded-3xl p-6 sm:p-8 nia-surface flex flex-col justify-between"
        >
          <div className="nia-reading-constrain space-y-3">
            <h2
              id="overview-partners-heading"
              className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white"
            >
              <Building2 className="w-4 h-4 text-[#0B4F4A] dark:text-teal-300 shrink-0" aria-hidden="true" />
              <span>Employer &amp; Hospital Portals</span>
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 nia-muted leading-relaxed">
              Coordinate verified Nairobi fleets, 5% <abbr title="Persons with Disabilities">PWD</abbr> Act 2025 commute passes,
              and recurring hospital outpatient physiotherapy referrals.
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 nia-muted">
              Grounded in KNBS 2019 Census (918,270 persons with disabilities) and Kenya’s 3-state accessible place verification.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('employer')}
              className="px-4 py-2.5 min-h-[44px] rounded-xl bg-[#0B4F4A] dark:bg-teal-700 text-white text-xs font-bold hover:bg-[#083D39] dark:hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
            >
              View Employer Portal
            </button>
            <button
              type="button"
              onClick={() => onNavigate('hospital')}
              className="px-4 py-2.5 min-h-[44px] rounded-xl border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs font-semibold hover:bg-stone-50 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
            >
              Hospital Referral Desk
            </button>
          </div>
        </aside>
      </section>
    </div>
  );
};

