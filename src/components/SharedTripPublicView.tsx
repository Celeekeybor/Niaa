import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  MapPin,
  Navigation,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { RideRequest, RideStatus } from '../types/nia';
import { ASSETS, getRideStatusLabel } from '../data/mockNairobiData';

interface SharedTripPublicViewProps {
  ride: RideRequest | null;
  shareToken: string;
  reducedMotion?: boolean;
  onExitPublicView: () => void;
}

const STATUS_SEQUENCE: RideStatus[] = [
  'pending_partner',
  'driver_assigned',
  'en_route',
  'arrived_kerb',
  'boarding',
  'in_transit',
  'completed',
];

export const SharedTripPublicView: React.FC<SharedTripPublicViewProps> = ({
  ride,
  shareToken,
  reducedMotion = false,
  onExitPublicView,
}) => {
  // Gentle live coordinate micro-interpolation when driver is en route or in transit
  const [pulseOffset, setPulseOffset] = useState(0);

  useEffect(() => {
    if (!ride || reducedMotion) return;
    if (ride.status !== 'en_route' && ride.status !== 'in_transit') return;
    const timer = window.setInterval(() => {
      setPulseOffset((prev) => (prev + 1) % 6);
    }, 2500);
    return () => window.clearInterval(timer);
  }, [ride, reducedMotion]);

  if (!ride) {
    return (
      <div className="min-h-screen bg-[#f4f6f8] dark:bg-[#08101c] text-slate-900 dark:text-slate-100 flex flex-col">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <header className="sticky top-0 z-20 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-6 py-4 flex items-center justify-between nia-surface">
          <span className="font-display text-2xl font-bold tracking-tight text-[#0F2942] dark:text-white">
            Nia
          </span>
          <button
            type="button"
            onClick={onExitPublicView}
            className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Open Nia Workspace</span>
          </button>
        </header>
        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 flex items-center justify-center p-6"
        >
          <section
            aria-labelledby="shared-not-found-heading"
            className="max-w-md w-full nia-card rounded-2xl p-8 text-center space-y-4 nia-surface"
          >
            <h1
              id="shared-not-found-heading"
              className="font-display text-xl font-bold text-slate-900 dark:text-white"
            >
              Shared Trip Link Not Found
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              No active trip matched token{' '}
              <span className="font-mono">{shareToken}</span>. The trip may have
              expired or been cleared.
            </p>
            <button
              type="button"
              onClick={onExitPublicView}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#0F2942] dark:bg-teal-700 text-white text-xs font-semibold hover:bg-slate-800 dark:hover:bg-teal-600 shadow-xs transition-colors"
            >
              Return to Nia
            </button>
          </section>
        </main>
      </div>
    );
  }

  const currentIdx = STATUS_SEQUENCE.indexOf(ride.status);
  const baseProgress = Math.max(
    8,
    Math.round((currentIdx / (STATUS_SEQUENCE.length - 1)) * 100)
  );
  const liveProgressPct =
    ride.status === 'en_route' || ride.status === 'in_transit'
      ? Math.min(95, baseProgress + pulseOffset)
      : baseProgress;

  // Interpolated Nairobi GPS coordinates (Kilimani -> Upper Hill corridor)
  const lat = (-1.2921 - (liveProgressPct / 100) * 0.0085).toFixed(4);
  const lng = (36.7862 + (liveProgressPct / 100) * 0.0254).toFixed(4);

  return (
    <div className="min-h-screen bg-[#f4f6f8] dark:bg-[#08101c] text-slate-900 dark:text-slate-100 flex flex-col">
      <a href="#main-content" className="skip-link">
        Skip to live trip status
      </a>

      {/* Clean Public Header */}
      <header className="sticky top-0 z-20 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-4 nia-surface">
        <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 min-w-0">
            <span className="font-display text-2xl font-bold tracking-tight text-[#0F2942] dark:text-white">
              Nia
            </span>
            <span className="text-xs text-slate-600 dark:text-slate-300 font-medium">
              Shared Live Trip · Friends & Family View (Demo live telemetry)
            </span>
          </div>

          <button
            type="button"
            onClick={onExitPublicView}
            className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Workspace</span>
          </button>
        </div>
      </header>

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6"
      >
        {/* Live Status Summary Card */}
        <section
          aria-labelledby="shared-trip-status-heading"
          className="nia-card rounded-2xl p-6 sm:p-7 space-y-5 nia-surface"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div>
              <div className="text-xs font-mono text-slate-600 dark:text-slate-300 tabular-nums">
                Trip {ride.id} · Share ref {shareToken}
              </div>
              <h1
                id="shared-trip-status-heading"
                className="font-display text-2xl font-bold text-slate-900 dark:text-white tracking-tight mt-1"
              >
                {getRideStatusLabel(ride.status)}
              </h1>
              <p className="text-sm text-slate-700 dark:text-slate-300 mt-1">
                Following{' '}
                <strong className="text-slate-900 dark:text-white">
                  {ride.riderName}
                </strong>{' '}
                · {ride.pickup} to {ride.destination}
              </p>
            </div>

            {ride.driverName ? (
              <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shrink-0">
                <img
                  src={ASSETS.driverDavid}
                  alt={`Verified Nia driver ${ride.driverName}`}
                  referrerPolicy="no-referrer"
                  className="w-11 h-11 rounded-lg object-cover bg-slate-200"
                />
                <div>
                  <div className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-1">
                    <ShieldCheck
                      className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400"
                      aria-hidden="true"
                    />
                    <span>{ride.driverName}</span>
                  </div>
                  <div className="text-xs font-mono text-slate-700 dark:text-slate-300 tabular-nums">
                    {ride.vehiclePlate} · {ride.partnerName}
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300">
                    {ride.vehicleModel}
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-700 text-xs font-medium text-amber-950 dark:text-amber-100">
                Awaiting partner driver confirmation
              </div>
            )}
          </div>

          {/* Live Nairobi Location Map + Written Text Description */}
          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="inline-flex items-center gap-1.5 font-semibold text-teal-800 dark:text-teal-300">
                <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Driver Live Corridor Position (Demo telemetry)</span>
              </div>
              <div className="font-mono text-slate-700 dark:text-slate-200 tabular-nums inline-flex items-center gap-1.5">
                <RefreshCw
                  className="w-3 h-3 text-teal-700 dark:text-teal-400"
                  aria-hidden="true"
                />
                <span>
                  GPS {lat}, {lng} · {liveProgressPct}% complete
                </span>
              </div>
            </div>

            <svg
              viewBox="0 0 640 190"
              className="w-full h-44"
              role="img"
              aria-labelledby="public-map-title public-map-desc"
            >
              <title id="public-map-title">
                {`Live route from ${ride.pickup} to ${ride.destination}`}
              </title>
              <desc id="public-map-desc">
                {`${ride.riderName}'s trip is currently at status ${getRideStatusLabel(ride.status)}, ${liveProgressPct} percent along the Nairobi corridor at coordinates ${lat}, ${lng}.`}
              </desc>

              <line x1="20" y1="50" x2="620" y2="50" stroke="#94a3b8" strokeOpacity="0.35" strokeWidth="1" />
              <line x1="20" y1="140" x2="620" y2="140" stroke="#94a3b8" strokeOpacity="0.35" strokeWidth="1" />
              <line x1="180" y1="15" x2="180" y2="175" stroke="#94a3b8" strokeOpacity="0.35" strokeWidth="1" />
              <line x1="420" y1="15" x2="420" y2="175" stroke="#94a3b8" strokeOpacity="0.35" strokeWidth="1" />

              <path
                d="M 70 120 Q 220 45 340 95 T 560 75"
                fill="none"
                stroke="#cbd5e1"
                strokeWidth="6"
                strokeLinecap="round"
              />
              <path
                d="M 70 120 Q 220 45 340 95 T 560 75"
                fill="none"
                stroke="#0f766e"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray="540"
                strokeDashoffset={540 - (540 * liveProgressPct) / 100}
              />

              <circle cx="70" cy="120" r="9" fill="#0F2942" />
              <circle cx="70" cy="120" r="4" fill="#ffffff" />
              <text
                x="70"
                y="152"
                textAnchor="middle"
                fontSize="12"
                fontWeight="600"
                className="fill-slate-900 dark:fill-white"
              >
                Pickup
              </text>
              <text
                x="70"
                y="168"
                textAnchor="middle"
                fontSize="12"
                className="fill-slate-700 dark:fill-slate-200"
              >
                {ride.pickup.split('(')[0].trim()}
              </text>

              {(() => {
                const t = liveProgressPct / 100;
                const vx = 70 + (560 - 70) * t;
                const vy = 120 + (75 - 120) * t - Math.sin(t * Math.PI) * 24;
                return (
                  <g transform={`translate(${vx}, ${vy})`}>
                    <rect
                      x="-15"
                      y="-15"
                      width="30"
                      height="30"
                      rx="8"
                      fill="#C2410C"
                    />
                    <circle cx="0" cy="0" r="5" fill="#ffffff" />
                    <text
                      x="0"
                      y="-21"
                      textAnchor="middle"
                      fontSize="12"
                      fontWeight="700"
                      className="fill-slate-900 dark:fill-white"
                    >
                      {ride.vehiclePlate ? `${ride.vehiclePlate}` : 'Driver'}
                    </text>
                  </g>
                );
              })()}

              <circle cx="560" cy="75" r="9" fill="#0f766e" />
              <circle cx="560" cy="75" r="4" fill="#ffffff" />
              <text
                x="545"
                y="106"
                textAnchor="end"
                fontSize="12"
                fontWeight="600"
                className="fill-slate-900 dark:fill-white"
              >
                Destination
              </text>
              <text
                x="545"
                y="122"
                textAnchor="end"
                fontSize="12"
                className="fill-slate-700 dark:fill-slate-200"
              >
                {ride.destination.slice(0, 26)}
              </text>
            </svg>

            {/* Full Screen Reader & Seeing AI Text Alternative */}
            <div className="pt-2 border-t border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div>
                <strong className="text-slate-900 dark:text-white">Pickup:</strong>{' '}
                {ride.pickup}
              </div>
              <div>
                <strong className="text-slate-900 dark:text-white">Destination:</strong>{' '}
                {ride.destination}
              </div>
              <div>
                <strong className="text-slate-900 dark:text-white">Progress:</strong>{' '}
                {getRideStatusLabel(ride.status)} ({liveProgressPct}%)
              </div>
            </div>
          </div>

          {/* Read-only Milestones for Friends & Family */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {[
              { id: 'driver_assigned', label: 'Driver Assigned' },
              { id: 'arrived_kerb', label: 'Arrived at Kerb' },
              { id: 'in_transit', label: 'In Transit' },
              { id: 'completed', label: 'Safely Dropped Off' },
            ].map((stage) => {
              const stageIdx = STATUS_SEQUENCE.indexOf(stage.id as RideStatus);
              const reached = currentIdx >= stageIdx;
              return (
                <div
                  key={stage.id}
                  className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
                    reached
                      ? 'bg-teal-50 dark:bg-teal-950/60 border-teal-300 dark:border-teal-500 text-teal-950 dark:text-teal-100 font-semibold'
                      : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {reached ? (
                    <CheckCircle2
                      className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0"
                      aria-hidden="true"
                    />
                  ) : (
                    <Clock
                      className="w-4 h-4 text-slate-600 dark:text-slate-300 shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  <span>
                    {stage.label} ({reached ? 'Complete' : 'Pending'})
                  </span>
                </div>
              );
            })}
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-700 dark:text-slate-200">
            <div className="inline-flex items-center gap-1.5">
              <MapPin
                className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0"
                aria-hidden="true"
              />
              <span>
                <strong className="text-slate-900 dark:text-white">
                  Drop-off bay:
                </strong>{' '}
                {ride.dropOffNote}
              </span>
            </div>
            <div className="text-slate-600 dark:text-slate-300">
              Read-only public status link · Primary caregiver controls remain
              private
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200/80 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 px-4 sm:px-6 py-4 text-xs text-slate-600 dark:text-slate-300 text-center nia-surface">
        Nia · Shared Live Trip View (Nairobi) · Read-only link for friends & family
      </footer>
    </div>
  );
};
