import React, { useRef, useState } from 'react';
import { CalendarCheck, CheckCircle2, Stethoscope } from 'lucide-react';
import { HospitalReferral, MobilityProfile } from '../types/nia';
import {
  getCategoryLabel,
  getRampLabel,
  TRANSPORT_PARTNERS,
} from '../data/mockNairobiData';

interface HospitalReferralViewProps {
  profiles: MobilityProfile[];
  referrals: HospitalReferral[];
  onCreateReferral: (
    referral: HospitalReferral,
    profileId: string,
    timeSlot: string,
    days: string[]
  ) => void;
}

export const HospitalReferralView: React.FC<HospitalReferralViewProps> = ({
  profiles,
  referrals,
  onCreateReferral,
}) => {
  const [clinicName, setClinicName] = useState(
    'The Nairobi Hospital — Rehabilitation & Physio Wing'
  );
  const [clinicianName, setClinicianName] = useState('Dr. Catherine Omondi');
  const [selectedProfileId, setSelectedProfileId] = useState(
    profiles[0]?.id ?? 'prof-esther'
  );
  const [partnerId, setPartnerId] = useState('partner-savanna');
  const [days, setDays] = useState<string[]>(['Tue', 'Thu']);
  const [timeSlot, setTimeSlot] = useState('09:00 AM');
  const [sessionsCount, setSessionsCount] = useState(8);
  const [createdBanner, setCreatedBanner] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const formErrorRef = useRef<HTMLDivElement | null>(null);

  const selectedProfile =
    profiles.find((p) => p.id === selectedProfileId) ?? profiles[0];
  const selectedPartner =
    TRANSPORT_PARTNERS.find((pt) => pt.id === partnerId) ??
    TRANSPORT_PARTNERS[0];

  const toggleDay = (day: string) => {
    setDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
    if (formError) setFormError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (clinicianName.trim().length < 2) {
      setFormError('Please enter the referring clinician name.');
      window.requestAnimationFrame(() => {
        formErrorRef.current?.focus();
      });
      return;
    }
    if (days.length === 0) {
      setFormError(
        'Please select at least one recurring physio day (e.g. Tue or Thu).'
      );
      window.requestAnimationFrame(() => {
        formErrorRef.current?.focus();
      });
      return;
    }
    setFormError(null);
    const activeDays = days;
    const ref: HospitalReferral = {
      id: `ref-${Math.floor(110 + Math.random() * 800)}`,
      clinicName,
      clinicianName: clinicianName.trim(),
      patientName: selectedProfile.name,
      mobilityCategory: `${getCategoryLabel(
        selectedProfile.category
      )} · ${getRampLabel(selectedProfile.rampOrLift)}`,
      partnerName: selectedPartner.name,
      destination: clinicName,
      recurringSchedule: `${activeDays.join(' & ')} · ${timeSlot}`,
      sessionsRemaining: sessionsCount,
      createdAt: 'Today',
    };
    onCreateReferral(ref, selectedProfile.id, timeSlot, activeDays);
    setCreatedBanner(
      `Referral & recurring ${activeDays.join(
        ' & '
      )} ride schedule created for ${selectedProfile.name}.`
    );
    window.setTimeout(() => setCreatedBanner(null), 4000);
  };

  return (
    <div className="space-y-6">
      <section
        aria-labelledby="hospital-portal-heading"
        className="nia-card rounded-3xl p-6 sm:p-8 nia-surface"
      >
        <div className="flex items-center gap-2 text-xs font-semibold text-[#0B4F4A] dark:text-teal-300">
          <Stethoscope className="w-4 h-4" aria-hidden="true" />
          <span>Hospital & Physiotherapy Clinic Referral Link</span>
        </div>
        <h1
          id="hospital-portal-heading"
          className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1"
        >
          Patient Physio & Appointment Ride Referrals
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 nia-muted mt-1 max-w-3xl leading-relaxed">
          Clinics refer discharged or outpatient rehab patients to a verified
          Nia transport partner and pre-configure their recurring physio
          schedule with mobility equipment attached.
        </p>
      </section>

      {createdBanner && (
        <div
          role="status"
          aria-live="polite"
          className="bg-teal-50 dark:bg-teal-950/60 border border-teal-300 dark:border-teal-700 rounded-xl p-4 text-xs font-semibold text-teal-950 dark:text-teal-100 flex items-center gap-2"
        >
          <CheckCircle2
            className="w-4 h-4 text-[#0B4F4A] dark:text-teal-400 shrink-0"
            aria-hidden="true"
          />
          <span>{createdBanner}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section
          aria-labelledby="hospital-form-heading"
          className="lg:col-span-6 nia-card rounded-3xl p-6 sm:p-7 nia-surface"
        >
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <h2
              id="hospital-form-heading"
              className="font-display text-lg font-bold text-slate-900 dark:text-white"
            >
              Create Clinic Transport Referral
            </h2>

            {formError && (
              <div
                ref={formErrorRef}
                id="hospital-form-error"
                role="alert"
                tabIndex={-1}
                className="p-3 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-300 dark:border-red-700 text-xs font-semibold text-red-900 dark:text-red-100 focus:outline-3 focus:outline-[#c2410c] focus:outline-offset-2 dark:focus:outline-[#fb923c]"
              >
                {formError}
              </div>
            )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="hosp-clinic-select"
                className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1"
              >
                Hospital / Physio Unit
              </label>
              <select
                id="hosp-clinic-select"
                value={clinicName}
                onChange={(e) => setClinicName(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              >
                <option value="The Nairobi Hospital — Rehabilitation & Physio Wing">
                  The Nairobi Hospital — Rehab & Physio
                </option>
                <option value="Aga Khan University Hospital — Doctors Plaza">
                  Aga Khan University Hospital
                </option>
                <option value="Kenyatta National Hospital — Physio Annex">
                  Kenyatta National Hospital — Physio
                </option>
              </select>
            </div>

            <div>
              <label
                htmlFor="hosp-clinician-input"
                className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1"
              >
                Referring Clinician (required)
              </label>
              <input
                id="hosp-clinician-input"
                type="text"
                required
                aria-required="true"
                aria-invalid={Boolean(
                  formError && clinicianName.trim().length < 2
                )}
                aria-describedby={formError ? 'hospital-form-error' : undefined}
                value={clinicianName}
                onChange={(e) => {
                  setClinicianName(e.target.value);
                  if (formError) setFormError(null);
                }}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="hosp-profile-select"
                className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1"
              >
                Patient Mobility Profile
              </label>
              <select
                id="hosp-profile-select"
                value={selectedProfileId}
                onChange={(e) => setSelectedProfileId(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              >
                {profiles.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({getCategoryLabel(p.category)})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="hosp-partner-select"
                className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1"
              >
                Recommended Partner Fleet
              </label>
              <select
                id="hosp-partner-select"
                value={partnerId}
                onChange={(e) => setPartnerId(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              >
                {TRANSPORT_PARTNERS.map((pt) => (
                  <option key={pt.id} value={pt.id}>
                    {pt.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <fieldset aria-describedby={formError ? 'hospital-form-error' : undefined}>
            <legend className="text-xs font-semibold text-slate-800 dark:text-slate-200 mb-2">
              Recurring Physio Days (select at least one)
            </legend>
            <div className="flex flex-wrap gap-2">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => {
                const active = days.includes(d);
                return (
                  <button
                    key={d}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleDay(d)}
                    className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                      active
                        ? 'bg-[#0B4F4A] dark:bg-teal-700 text-white border-[#0B4F4A] dark:border-teal-500 shadow-xs'
                        : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-stone-300 dark:border-slate-600 hover:bg-[#FAF9F6] dark:hover:bg-slate-700'
                    }`}
                  >
                    {d}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="hosp-time-select"
                className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1"
              >
                Appointment Time
              </label>
              <select
                id="hosp-time-select"
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm font-mono text-slate-900 dark:text-slate-100"
              >
                <option value="08:30 AM">08:30 AM</option>
                <option value="09:00 AM">09:00 AM</option>
                <option value="11:00 AM">11:00 AM</option>
                <option value="02:30 PM">02:30 PM</option>
              </select>
            </div>
            <div>
              <label
                htmlFor="hosp-sessions-input"
                className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1"
              >
                Total Sessions Prescribed
              </label>
              <input
                id="hosp-sessions-input"
                type="number"
                inputMode="numeric"
                min={1}
                max={24}
                aria-describedby="hosp-sessions-hint"
                value={sessionsCount}
                onChange={(e) => setSessionsCount(Number(e.target.value) || 4)}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100"
              />
              <p
                id="hosp-sessions-hint"
                className="text-xs text-slate-600 dark:text-slate-300 mt-1"
              >
                Number of sessions between 1 and 24.
              </p>
            </div>
          </div>

          <button
            type="submit"
            className="w-full min-h-[48px] py-2.5 px-4 rounded-xl bg-[#C84B14] text-white text-sm font-semibold hover:bg-[#A53B0C] shadow-xs transition-colors flex items-center justify-center gap-2"
          >
            <CalendarCheck className="w-4 h-4" aria-hidden="true" />
            <span>Send Referral & Schedule Recurring Rides</span>
          </button>
          </form>
        </section>

        <aside
          aria-labelledby="active-referrals-heading"
          className="lg:col-span-6 nia-card rounded-3xl p-6 sm:p-7 space-y-4 nia-surface"
        >
          <h2
            id="active-referrals-heading"
            className="font-display text-lg font-bold text-slate-900 dark:text-white"
          >
            Active Patient Transport Referrals
          </h2>

          <div className="space-y-3">
            {referrals.map((ref) => (
              <article
                key={ref.id}
                aria-labelledby={`referral-patient-${ref.id}`}
                className="p-4 rounded-2xl border border-stone-200 dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-800/50 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3
                      id={`referral-patient-${ref.id}`}
                      className="font-display font-bold text-slate-900 dark:text-white"
                    >
                      {ref.patientName}
                    </h3>
                    <div className="text-xs text-[#0B4F4A] dark:text-teal-300 font-semibold">
                      {ref.mobilityCategory}
                    </div>
                  </div>
                  <div className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
                    {ref.sessionsRemaining} sessions left
                  </div>
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-300 space-y-0.5">
                  <div>
                    <strong className="text-slate-900 dark:text-white">
                      Clinic:
                    </strong>{' '}
                    {ref.clinicName} ({ref.clinicianName})
                  </div>
                  <div>
                    <strong className="text-slate-900 dark:text-white">
                      Partner:
                    </strong>{' '}
                    {ref.partnerName} · {ref.recurringSchedule}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
};
