import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  MessageSquare,
  Send,
  ShieldCheck,
  Truck,
  X,
} from 'lucide-react';
import {
  QuizQuestion,
  RideRequest,
  RideStatus,
  TrainingModule,
} from '../types/nia';
import {
  ASSETS,
  DRIVER_QUIZ_QUESTIONS,
  formatKes,
  getCategoryLabel,
  getCommunicationLabel,
  getRampLabel,
  getRideStatusLabel,
  getWheelchairLabel,
  TRANSPORT_PARTNERS,
} from '../data/mockNairobiData';
import { AccessibleRoutePanel } from './AccessibleRoutePanel';
import { AccessibleModal } from './AccessibleModal';

interface DriverPartnerViewProps {
  rides: RideRequest[];
  driverVerified: boolean;
  modules: TrainingModule[];
  onToggleModuleComplete: (moduleId: string) => void;
  onSetDriverVerified: (verified: boolean) => void;
  onAcceptRideAsDriver: (rideId: string) => void;
  onAdvanceRideStatus: (rideId: string, nextStatus: RideStatus) => void;
  onSendRideMessage: (
    rideId: string,
    senderName: string,
    senderRole: 'Rider' | 'Caregiver' | 'Driver',
    text: string
  ) => void;
  onSwitchToCaregiverTracking: (rideId: string) => void;
}

type DriverSubTab = 'driver_view' | 'partner_desk' | 'training';

const DRIVER_QUICK_REPLIES = [
  'I am 4 minutes away in Toyota Alphard KDM 482Q.',
  'Parked at the step-free gate with the ramp ready.',
];

export const DriverPartnerView: React.FC<DriverPartnerViewProps> = ({
  rides,
  driverVerified,
  modules,
  onToggleModuleComplete,
  onSetDriverVerified,
  onAcceptRideAsDriver,
  onAdvanceRideStatus,
  onSendRideMessage,
  onSwitchToCaregiverTracking,
}) => {
  const [subTab, setSubTab] = useState<DriverSubTab>('driver_view');
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [kerbGreetingRide, setKerbGreetingRide] = useState<RideRequest | null>(
    null
  );
  const [moduleStatusMsg, setModuleStatusMsg] = useState<string>('');
  const tabRefs = useRef<Record<DriverSubTab, HTMLButtonElement | null>>({
    driver_view: null,
    partner_desk: null,
    training: null,
  });

  const pendingRides = rides.filter((r) => r.status === 'pending_partner');
  const activeDriverRides = rides.filter(
    (r) => r.status !== 'pending_partner' && r.status !== 'completed'
  );

  const completedModulesCount = modules.filter((m) => m.completed).length;

  const correctCount = DRIVER_QUIZ_QUESTIONS.reduce((acc, q) => {
    return acc + (quizAnswers[q.id] === q.correctIndex ? 1 : 0);
  }, 0);

  const handleSubmitQuiz = (e: React.FormEvent) => {
    e.preventDefault();
    setQuizSubmitted(true);
    if (correctCount >= 3) {
      onSetDriverVerified(true);
    }
  };

  const getNextMilestone = (
    status: RideStatus
  ): { next: RideStatus; label: string } | null => {
    switch (status) {
      case 'driver_assigned':
        return { next: 'en_route', label: 'Start En Route to Pickup' };
      case 'en_route':
        return {
          next: 'arrived_kerb',
          label: 'Mark Arrived at Kerb (Ramp Ready)',
        };
      case 'arrived_kerb':
        return { next: 'boarding', label: 'Begin Unhurried Boarding' };
      case 'boarding':
        return { next: 'in_transit', label: 'Straps Locked · Start Trip' };
      case 'in_transit':
        return { next: 'completed', label: 'Confirm Safe Drop-Off' };
      default:
        return null;
    }
  };

  const handleSendDriverReply = (e: React.FormEvent, rideId: string) => {
    e.preventDefault();
    const text = (replyDrafts[rideId] ?? '').trim();
    if (!text) return;
    onSendRideMessage(rideId, 'David Ochieng', 'Driver', text);
    setReplyDrafts((prev) => ({ ...prev, [rideId]: '' }));
  };

  return (
    <div className="space-y-6">
      {/* Driver Profile, Verification & Training Status */}
      <section
        aria-labelledby="driver-portal-heading"
        className="nia-card rounded-3xl p-6 sm:p-8 nia-surface"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-stone-200/80 dark:border-slate-800">
          <div className="flex items-center gap-4">
            <img
              src={ASSETS.driverDavid}
              alt="Verified driver David Ochieng"
              referrerPolicy="no-referrer"
              className="w-14 h-14 rounded-xl object-cover bg-slate-200 shrink-0 ring-1 ring-slate-200 dark:ring-slate-700"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1
                  id="driver-portal-heading"
                  className="font-display text-xl font-bold text-slate-900 dark:text-white tracking-tight"
                >
                  David Ochieng · Savanna Access Fleet
                </h1>
                <span
                  className={`inline-flex items-center gap-1 text-xs font-semibold ${
                    driverVerified
                      ? 'text-teal-800 dark:text-teal-300'
                      : 'text-amber-800 dark:text-amber-300'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {driverVerified
                      ? 'Verified Nia Driver'
                      : 'Verification Pending'}
                  </span>
                </span>
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-300 nia-muted mt-1 font-mono tabular-nums">
                Vehicle: KDM 482Q (White Toyota Alphard Hydraulic Lift &
                Folding Ramp) · Training: {completedModulesCount}/{modules.length}{' '}
                modules
              </div>
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Driver portal sections"
            onKeyDown={(e) => {
              const order: DriverSubTab[] = [
                'driver_view',
                'partner_desk',
                'training',
              ];
              const idx = order.indexOf(subTab);
              let next: DriverSubTab | null = null;
              if (e.key === 'ArrowRight') next = order[(idx + 1) % order.length];
              else if (e.key === 'ArrowLeft')
                next = order[(idx - 1 + order.length) % order.length];
              else if (e.key === 'Home') next = order[0];
              else if (e.key === 'End') next = order[order.length - 1];
              if (next) {
                e.preventDefault();
                setSubTab(next);
                tabRefs.current[next]?.focus();
              }
            }}
            className="flex flex-wrap items-center gap-1 p-1 bg-[#FAF9F6] dark:bg-slate-800 border border-stone-200 dark:border-slate-700 rounded-xl self-start"
          >
            {(
              [
                { id: 'driver_view', label: 'Driver View' },
                { id: 'partner_desk', label: 'Partner Desk' },
                { id: 'training', label: 'Training & Verification' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[tab.id] = el;
                }}
                id={`driver-tab-${tab.id}`}
                type="button"
                role="tab"
                tabIndex={subTab === tab.id ? 0 : -1}
                aria-selected={subTab === tab.id}
                aria-controls={`driver-panel-${tab.id}`}
                onClick={() => setSubTab(tab.id)}
                className={`px-3.5 py-2 min-h-[44px] rounded-lg text-xs font-semibold transition-all ${
                  subTab === tab.id
                    ? 'bg-[#0B4F4A] dark:bg-teal-700 text-white shadow-xs'
                    : 'text-slate-700 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {!driverVerified && (
          <div className="mt-4 p-4 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs text-amber-950 dark:text-amber-100">
              <strong className="font-semibold">Training gate active:</strong>{' '}
              Complete the final module and pass the 4-question verification
              quiz to receive accessible ride requests.
            </div>
            <button
              type="button"
              onClick={() => setSubTab('training')}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#C84B14] text-white text-xs font-semibold hover:bg-[#A53B0C] shadow-xs transition-colors shrink-0"
            >
              Finish Verification Quiz
            </button>
          </div>
        )}
      </section>

      {/* SUB-TAB 1: DRIVER VIEW */}
      {subTab === 'driver_view' && (
        <div
          id="driver-panel-driver_view"
          role="tabpanel"
          aria-labelledby="driver-tab-driver_view"
          className="space-y-6"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Incoming Requests with Needs & Vehicle Compatibility */}
            <section
              aria-labelledby="driver-incoming-heading"
              className="lg:col-span-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2
                  id="driver-incoming-heading"
                  className="font-display text-lg font-bold text-slate-900 dark:text-white"
                >
                  Incoming Requests with Rider Requirements
                </h2>
                <span className="font-mono text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                  {pendingRides.length} pending
                </span>
              </div>

              {pendingRides.length === 0 ? (
                <div className="nia-card rounded-3xl p-6 text-sm text-slate-600 dark:text-slate-300 nia-surface">
                  No unassigned requests right now. Book a new ride in Book &
                  Profiles or manage your active trips on the right.
                </div>
              ) : (
                pendingRides.map((ride) => (
                  <article
                    key={ride.id}
                    aria-labelledby={`incoming-ride-${ride.id}`}
                    className="nia-card rounded-3xl p-6 space-y-4 nia-surface"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-xs font-mono text-slate-600 dark:text-slate-300 tabular-nums">
                          {ride.id} · {ride.scheduledDateLabel}
                        </div>
                        <h3
                          id={`incoming-ride-${ride.id}`}
                          className="font-display text-lg font-bold text-slate-900 dark:text-white mt-0.5"
                        >
                          {ride.riderName}
                        </h3>
                        <div className="text-xs text-slate-600 dark:text-slate-300 nia-muted mt-0.5">
                          {getCategoryLabel(ride.needsSnapshot.category)} ·
                          Booked by {ride.bookedByRole} ({ride.bookedByName})
                        </div>
                      </div>
                      <div className="text-right font-mono font-bold text-base tabular-nums text-teal-800 dark:text-teal-300">
                        {formatKes(ride.fareBreakdown.totalKes)}
                      </div>
                    </div>

                    {/* Vehicle Compatibility Verification */}
                    <div className="p-3 rounded-xl bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-700 text-xs text-teal-950 dark:text-teal-100 flex items-center gap-2 font-semibold">
                      <CheckCircle2
                        className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0"
                        aria-hidden="true"
                      />
                      <span>
                        Vehicle Compatibility Match: KDM 482Q (Hydraulic Lift +
                        Folding Ramp + 4-Point Straps) fits{' '}
                        {getRampLabel(ride.needsSnapshot.rampOrLift)}.
                      </span>
                    </div>

                    {ride.needsSnapshot.communicationMode ===
                      'text_only_no_calls' && (
                      <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-700 flex items-start gap-2 text-xs text-amber-950 dark:text-amber-100 font-semibold">
                        <AlertTriangle
                          className="w-4 h-4 text-amber-700 dark:text-amber-300 shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>
                          VISUAL FLAG: TEXT ONLY — DO NOT CALL THIS RIDER. Use
                          written in-app messages below.
                        </span>
                      </div>
                    )}

                    <div className="p-4 rounded-2xl bg-gradient-to-br from-[#083D39] to-[#0B4F4A] text-white space-y-2 text-xs">
                      <div className="font-semibold text-teal-200">
                        Attached Mobility Profile Requirements
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-teal-50">
                        <div>
                          · Aid:{' '}
                          {getWheelchairLabel(ride.needsSnapshot.wheelchairType)}
                        </div>
                        <div>
                          · Access: {getRampLabel(ride.needsSnapshot.rampOrLift)}
                        </div>
                        <div>
                          · Straps:{' '}
                          {ride.needsSnapshot.securingStraps
                            ? '4-point tie-downs'
                            : 'Standard'}
                        </div>
                        <div>
                          · Boarding window: +
                          {ride.needsSnapshot.extraBoardingMinutes} mins
                        </div>
                        <div>
                          · Escort:{' '}
                          {ride.needsSnapshot.escortCount > 0
                            ? `${ride.needsSnapshot.escortCount} caregiver seat`
                            : 'Solo rider'}
                        </div>
                        <div>
                          · Service animal:{' '}
                          {ride.needsSnapshot.serviceAnimal
                            ? 'Yes (cabin)'
                            : 'No'}
                        </div>
                      </div>
                      <div className="pt-2 border-t border-white/15 text-teal-50/90">
                        Note: {ride.needsSnapshot.notes}
                      </div>
                    </div>

                    <div className="text-xs text-slate-700 dark:text-slate-300 space-y-1">
                      <div>
                        <strong className="text-slate-900 dark:text-white">
                          Pickup:
                        </strong>{' '}
                        {ride.pickup}
                      </div>
                      <div>
                        <strong className="text-slate-900 dark:text-white">
                          Destination:
                        </strong>{' '}
                        {ride.destination}
                      </div>
                      <div>
                        <strong className="text-slate-900 dark:text-white">
                          Exact Drop-Off Bay:
                        </strong>{' '}
                        {ride.dropOffNote}
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={!driverVerified}
                      onClick={() => onAcceptRideAsDriver(ride.id)}
                      className={`w-full min-h-[48px] py-2.5 px-4 rounded-xl text-sm font-semibold transition-colors flex items-center justify-center gap-2 ${
                        driverVerified
                          ? 'bg-[#C84B14] text-white hover:bg-[#A53B0C] shadow-xs'
                          : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 cursor-not-allowed'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      <span>
                        {driverVerified
                          ? 'Accept Request with Attached Needs'
                          : 'Complete Training Quiz to Accept'}
                      </span>
                    </button>
                  </article>
                ))
              )}
            </section>

            {/* Active Assigned Trips + Written Rider Chat */}
            <section
              aria-labelledby="driver-active-heading"
              className="lg:col-span-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2
                  id="driver-active-heading"
                  className="font-display text-lg font-bold text-slate-900 dark:text-white"
                >
                  Active Assigned Trips & Rider Messages
                </h2>
                <span className="font-mono text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                  {activeDriverRides.length} active
                </span>
              </div>

              {activeDriverRides.length === 0 ? (
                <div className="nia-card rounded-3xl p-6 text-sm text-slate-600 dark:text-slate-300 nia-surface">
                  Accept a pending request on the left to manage kerb arrival,
                  ramp deployment, written rider messages, and caregiver alerts.
                </div>
              ) : (
                activeDriverRides.map((ride) => {
                  const milestone = getNextMilestone(ride.status);
                  const messages = ride.messages ?? [];
                  return (
                    <article
                      key={ride.id}
                      aria-labelledby={`active-ride-${ride.id}`}
                      className="nia-card rounded-3xl p-6 space-y-4 nia-surface"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="text-xs font-semibold text-teal-800 dark:text-teal-300">
                            Progress: {getRideStatusLabel(ride.status)}
                          </div>
                          <h3
                            id={`active-ride-${ride.id}`}
                            className="font-display text-lg font-bold text-slate-900 dark:text-white mt-0.5"
                          >
                            {ride.riderName} · {ride.id}
                          </h3>
                          <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                            {ride.pickup} → {ride.destination}
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => setKerbGreetingRide(ride)}
                            className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-teal-200 dark:border-teal-700 bg-teal-50 dark:bg-teal-950/60 text-xs font-semibold text-teal-900 dark:text-teal-200 hover:bg-teal-100 dark:hover:bg-teal-900/60 transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Large-Print Kerbside Card</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onSwitchToCaregiverTracking(ride.id)}
                            className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                          >
                            View Caregiver Alert →
                          </button>
                        </div>
                      </div>

                      <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 space-y-1">
                        <div>
                          <strong>Checklist:</strong>{' '}
                          {getRampLabel(ride.needsSnapshot.rampOrLift)} ·{' '}
                          {ride.needsSnapshot.securingStraps
                            ? '4-Point Straps'
                            : 'Belt'}{' '}
                          ·{' '}
                          {getCommunicationLabel(
                            ride.needsSnapshot.communicationMode
                          )}
                        </div>
                        <div>
                          <strong>Drop-off instruction:</strong>{' '}
                          {ride.dropOffNote}
                        </div>
                      </div>

                      {/* Driver Written Communication Log */}
                      <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-900 dark:text-white">
                          <span className="inline-flex items-center gap-1.5">
                            <MessageSquare
                              className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400"
                              aria-hidden="true"
                            />
                            <span>Written Text Thread (No Voice Calls)</span>
                          </span>
                          <span className="font-mono text-slate-600 dark:text-slate-300">
                            {messages.length} msgs
                          </span>
                        </div>

                        {messages.length > 0 && (
                          <div className="space-y-1.5 max-h-36 overflow-y-auto">
                            {messages.map((m) => (
                              <div
                                key={m.id}
                                className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
                              >
                                <span className="font-semibold text-slate-900 dark:text-white">
                                  {m.senderName} ({m.senderRole}):{' '}
                                </span>
                                <span className="text-slate-700 dark:text-slate-200">
                                  {m.text}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="flex flex-wrap gap-1.5">
                          {DRIVER_QUICK_REPLIES.map((qr) => (
                            <button
                              key={qr}
                              type="button"
                              onClick={() =>
                                onSendRideMessage(
                                  ride.id,
                                  'David Ochieng',
                                  'Driver',
                                  qr
                                )
                              }
                              className="min-h-[44px] px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-left"
                            >
                              + “{qr}”
                            </button>
                          ))}
                        </div>

                        <form
                          onSubmit={(e) => handleSendDriverReply(e, ride.id)}
                          className="flex flex-col sm:flex-row gap-2"
                        >
                          <label
                            htmlFor={`driver-msg-${ride.id}`}
                            className="sr-only"
                          >
                            Send written reply to {ride.riderName}
                          </label>
                          <input
                            id={`driver-msg-${ride.id}`}
                            type="text"
                            value={replyDrafts[ride.id] ?? ''}
                            onChange={(e) =>
                              setReplyDrafts((prev) => ({
                                ...prev,
                                [ride.id]: e.target.value,
                              }))
                            }
                            placeholder="Write kerb or arrival update..."
                            className="flex-1 min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-slate-100"
                          />
                          <button
                            type="submit"
                            className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#0B4F4A] dark:bg-teal-700 text-white text-xs font-semibold hover:bg-[#083D39] dark:hover:bg-teal-600 shadow-xs transition-colors inline-flex items-center justify-center gap-1"
                          >
                            <Send className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Send</span>
                          </button>
                        </form>
                      </div>

                      {milestone && (
                        <button
                          type="button"
                          onClick={() =>
                            onAdvanceRideStatus(ride.id, milestone.next)
                          }
                          className="w-full min-h-[48px] py-2.5 px-4 rounded-xl bg-[#C84B14] text-white text-sm font-semibold hover:bg-[#A53B0C] shadow-xs transition-colors"
                        >
                          {milestone.label}
                        </button>
                      )}
                    </article>
                  );
                })
              )}
            </section>
          </div>

          <AccessibleRoutePanel rides={rides} />
        </div>
      )}

      {/* SUB-TAB 2: PARTNER DESK */}
      {subTab === 'partner_desk' && (
        <div
          id="driver-panel-partner_desk"
          role="tabpanel"
          aria-labelledby="driver-tab-partner_desk"
          className="space-y-6"
        >
          <section
            aria-label="Verified Nairobi accessible transport partners"
            className="grid grid-cols-1 md:grid-cols-3 gap-4"
          >
            {TRANSPORT_PARTNERS.map((partner) => (
              <article
                key={partner.id}
                aria-labelledby={`partner-card-${partner.id}`}
                className="nia-card rounded-3xl p-5 sm:p-6 space-y-2 nia-surface"
              >
                <div className="flex items-center justify-between">
                  <h2
                    id={`partner-card-${partner.id}`}
                    className="font-display font-bold text-slate-900 dark:text-white"
                  >
                    {partner.name}
                  </h2>
                  <Truck
                    className="w-4 h-4 text-teal-700 dark:text-teal-400"
                    aria-hidden="true"
                  />
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-300">
                  {partner.neighborhood}
                </div>
                <div className="text-xs text-slate-700 dark:text-slate-200 pt-1">
                  {partner.fleetSummary}
                </div>
                <div className="pt-2 border-t border-stone-200 dark:border-slate-800 text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300">
                  {partner.verifiedVehicles} vehicles · {partner.verifiedDrivers}{' '}
                  verified drivers · {partner.completedRides} trips
                </div>
              </article>
            ))}
          </section>

          <section
            aria-labelledby="partner-dispatch-heading"
            className="nia-card rounded-3xl p-6 sm:p-7 nia-surface"
          >
            <h2
              id="partner-dispatch-heading"
              className="font-display text-lg font-bold text-slate-900 dark:text-white"
            >
              Partner Dispatch Queue (Needs-Matched)
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 nia-muted mt-0.5">
              Every incoming request displays equipment and communication
              requirements before a partner assigns a vehicle.
            </p>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <caption className="sr-only">
                  Partner dispatch queue showing rider mobility requirements and
                  driver assignment controls
                </caption>
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700 text-xs uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    <th scope="col" className="py-3 pr-4 font-semibold">
                      Trip
                    </th>
                    <th scope="col" className="py-3 px-4 font-semibold">
                      Rider & Needs
                    </th>
                    <th scope="col" className="py-3 px-4 font-semibold">
                      Corridor
                    </th>
                    <th scope="col" className="py-3 px-4 font-semibold">
                      Matched Partner
                    </th>
                    <th
                      scope="col"
                      className="py-3 pl-4 font-semibold text-right"
                    >
                      Dispatch Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {rides.map((ride) => (
                    <tr
                      key={ride.id}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <th
                        scope="row"
                        className="py-3 pr-4 font-mono text-xs font-semibold tabular-nums whitespace-nowrap text-slate-900 dark:text-white text-left"
                      >
                        {ride.id}
                      </th>
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-900 dark:text-white">
                          {ride.riderName}
                        </div>
                        <div className="text-xs text-slate-600 dark:text-slate-300">
                          {getRampLabel(ride.needsSnapshot.rampOrLift)} · +
                          {ride.needsSnapshot.extraBoardingMinutes}m boarding
                        </div>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-300">
                        <div>{ride.pickup}</div>
                        <div className="text-slate-900 dark:text-white font-medium">
                          → {ride.destination}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-700 dark:text-slate-200 whitespace-nowrap">
                        {ride.partnerName}
                      </td>
                      <td className="py-3 pl-4 text-right whitespace-nowrap">
                        {ride.status === 'pending_partner' ? (
                          <button
                            type="button"
                            onClick={() => onAcceptRideAsDriver(ride.id)}
                            className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#C84B14] text-white text-xs font-semibold hover:bg-[#A53B0C] shadow-xs transition-colors"
                          >
                            Confirm David & KDM 482Q
                          </button>
                        ) : (
                          <span className="text-xs font-semibold text-teal-800 dark:text-teal-300">
                            {ride.driverName} · {getRideStatusLabel(ride.status)}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* SUB-TAB 3: DRIVER TRAINING & VERIFICATION */}
      {subTab === 'training' && (
        <div
          id="driver-panel-training"
          role="tabpanel"
          aria-labelledby="driver-tab-training"
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
        >
          <section
            aria-labelledby="driver-course-heading"
            className="lg:col-span-6 nia-card rounded-3xl p-6 sm:p-7 space-y-4 nia-surface"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <BookOpen
                  className="w-4 h-4 text-teal-700 dark:text-teal-400"
                  aria-hidden="true"
                />
                <h2
                  id="driver-course-heading"
                  className="font-display text-lg font-bold text-slate-900 dark:text-white"
                >
                  Driver Disability Etiquette & Safety Course
                </h2>
              </div>
              <span className="font-mono text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                {completedModulesCount}/{modules.length} done
              </span>
            </div>

            <div className="space-y-3">
              <div role="status" aria-live="polite" className="sr-only">
                {moduleStatusMsg}
              </div>
              {modules.map((mod) => (
                <article
                  key={mod.id}
                  aria-labelledby={`training-mod-${mod.id}`}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2 bg-slate-50/70 dark:bg-slate-800/50"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="text-xs font-mono text-slate-600 dark:text-slate-300">
                        Module {mod.number} · {mod.durationMinutes} min
                      </div>
                      <h3
                        id={`training-mod-${mod.id}`}
                        className="text-sm font-bold text-slate-900 dark:text-white mt-0.5"
                      >
                        {mod.title}
                      </h3>
                    </div>
                    <button
                      type="button"
                      aria-pressed={mod.completed}
                      onClick={() => {
                        onToggleModuleComplete(mod.id);
                        setModuleStatusMsg(
                          `Module ${mod.number} (${mod.title}) marked ${
                            mod.completed ? 'incomplete' : 'completed'
                          }.`
                        );
                      }}
                      className={`min-h-[44px] px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                        mod.completed
                          ? 'bg-teal-50 dark:bg-teal-950/60 border-teal-500 dark:border-teal-500 text-teal-900 dark:text-teal-200'
                          : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-600 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      {mod.completed ? 'Completed' : 'Mark Complete'}
                    </button>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 nia-muted">
                    {mod.summary}
                  </p>
                  <ul className="text-xs text-slate-700 dark:text-slate-200 space-y-1 pt-1">
                    {mod.keyTakeaways.map((t) => (
                      <li key={t}>· {t}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </section>

          <section
            aria-labelledby="driver-quiz-heading"
            className="lg:col-span-6 nia-card rounded-3xl p-6 sm:p-7 nia-surface"
          >
          <form
            onSubmit={handleSubmitQuiz}
            className="space-y-5"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <ClipboardCheck
                  className="w-4 h-4 text-teal-700 dark:text-teal-400"
                  aria-hidden="true"
                />
                <h2
                  id="driver-quiz-heading"
                  className="font-display text-lg font-bold text-slate-900 dark:text-white"
                >
                  Driver Verification Quiz
                </h2>
              </div>
              <div className="flex items-center gap-2">
                {driverVerified && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-teal-800 dark:text-teal-300">
                    <Award className="w-4 h-4" aria-hidden="true" />
                    <span>Verified</span>
                  </span>
                )}
              </div>
            </div>

            <div className="space-y-4">
              {DRIVER_QUIZ_QUESTIONS.map((q: QuizQuestion, idx: number) => (
                <fieldset
                  key={q.id}
                  aria-describedby={
                    quizSubmitted ? `quiz-feedback-${q.id}` : undefined
                  }
                  className="space-y-2"
                >
                  <legend className="text-xs font-semibold text-slate-900 dark:text-white">
                    {idx + 1}. {q.question}
                  </legend>
                  <div className="space-y-1.5">
                    {q.options.map((opt, oIdx) => {
                      const chosen = quizAnswers[q.id] === oIdx;
                      const inputId = `quiz-${q.id}-${oIdx}`;
                      return (
                        <label
                          key={opt}
                          htmlFor={inputId}
                          className={`flex items-start gap-2.5 p-3 min-h-[44px] rounded-xl border text-xs cursor-pointer transition-colors ${
                            chosen
                              ? 'border-[#0B4F4A] dark:border-teal-400 bg-[#0B4F4A]/[0.07] dark:bg-teal-950/50 text-slate-950 dark:text-white'
                              : 'border-stone-300 dark:border-slate-600 hover:bg-[#FAF9F6] dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200'
                          }`}
                        >
                          <input
                            id={inputId}
                            type="radio"
                            name={q.id}
                            checked={chosen}
                            onChange={() =>
                              setQuizAnswers((prev) => ({
                                ...prev,
                                [q.id]: oIdx,
                              }))
                            }
                            className="mt-0.5 w-4 h-4 text-teal-700"
                          />
                          <span>{opt}</span>
                        </label>
                      );
                    })}
                  </div>
                  {quizSubmitted && (
                    <div
                      id={`quiz-feedback-${q.id}`}
                      className={`text-xs font-medium ${
                        quizAnswers[q.id] === q.correctIndex
                          ? 'text-teal-800 dark:text-teal-300'
                          : 'text-red-800 dark:text-red-300'
                      }`}
                    >
                      {quizAnswers[q.id] === q.correctIndex
                        ? 'Correct: '
                        : 'Review: '}
                      {q.explanation}
                    </div>
                  )}
                </fieldset>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <button
                type="submit"
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#C84B14] text-white text-xs font-semibold hover:bg-[#A53B0C] shadow-xs transition-colors inline-flex items-center gap-2"
              >
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>Submit Quiz & Verify Driver</span>
              </button>

              {quizSubmitted && (
                <div
                  role="status"
                  aria-live="polite"
                  className="text-xs font-mono font-semibold tabular-nums text-slate-900 dark:text-white"
                >
                  Score: {correctCount}/{DRIVER_QUIZ_QUESTIONS.length}{' '}
                  {correctCount >= 3
                    ? '— Verified Credential Active'
                    : '— Need 3/4 to pass'}
                </div>
              )}
            </div>
          </form>
          </section>
        </div>
      )}

      {/* Driver's Large-Print Kerbside Greeting Card (Deaf/HOH, Low-Vision & Seeing AI Compatible) */}
      <AccessibleModal
        isOpen={Boolean(kerbGreetingRide)}
        onClose={() => setKerbGreetingRide(null)}
        labelledBy="driver-kerb-card-title"
        describedBy="driver-kerb-card-desc"
      >
        {kerbGreetingRide && (
          <div className="p-6 sm:p-8 space-y-5">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-teal-800 dark:text-teal-300">
                  Driver Large-Print Kerbside Greeting Card
                </div>
                <h2
                  id="driver-kerb-card-title"
                  className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-1"
                >
                  Hello {kerbGreetingRide.riderName} · Trip{' '}
                  {kerbGreetingRide.id}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setKerbGreetingRide(null)}
                aria-label="Close driver kerbside greeting card"
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <p
              id="driver-kerb-card-desc"
              className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed"
            >
              Show this large-print card at the kerb to confirm your vehicle
              plate, welcome the rider without relying on spoken audio, or place
              it in view of Microsoft Seeing AI / magnification apps.
            </p>

            <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/60 border-2 border-amber-500 text-amber-950 dark:text-amber-100 text-sm font-bold">
              TEXT ONLY — Reading your screen / Google Live Transcribe. Speak
              slowly facing rider only if requested, or exchange written notes
              in Nia chat.
            </div>

            <div className="p-5 rounded-2xl bg-gradient-to-br from-[#083D39] to-[#0B4F4A] text-white space-y-3">
              <div className="text-xs font-semibold text-teal-200 uppercase tracking-wider">
                Verified Nia Driver & Exterior Vehicle
              </div>
              <div className="font-mono text-2xl font-bold tracking-wide">
                {kerbGreetingRide.vehiclePlate ?? 'KDM 482Q'}
              </div>
              <div className="text-base font-semibold text-slate-100">
                David Ochieng ·{' '}
                {kerbGreetingRide.vehicleModel ??
                  'White Toyota Alphard Hydraulic Lift Van'}
              </div>
            </div>

            <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-3">
              <p className="text-lg font-bold text-slate-900 dark:text-white leading-snug">
                “Welcome aboard {kerbGreetingRide.riderName}. Your{' '}
                {getRampLabel(
                  kerbGreetingRide.needsSnapshot.rampOrLift
                ).toLowerCase()}{' '}
                is deployed and ready.”
              </p>
              <p className="text-base font-medium text-slate-800 dark:text-slate-200 leading-snug">
                “Take up to +{kerbGreetingRide.needsSnapshot.extraBoardingMinutes}{' '}
                minutes to board calmly while I secure the 4-point straps.”
              </p>
              <div className="pt-2 border-t border-slate-300 dark:border-slate-600 text-sm text-slate-700 dark:text-slate-200">
                <strong>Destination & Drop-Off Gate:</strong>{' '}
                {kerbGreetingRide.destination} — {kerbGreetingRide.dropOffNote}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setKerbGreetingRide(null)}
              className="w-full min-h-[48px] rounded-xl bg-[#0B4F4A] dark:bg-teal-700 text-white text-sm font-bold hover:bg-[#083D39]"
            >
              Close Greeting Card
            </button>
          </div>
        )}
      </AccessibleModal>
    </div>
  );
};
