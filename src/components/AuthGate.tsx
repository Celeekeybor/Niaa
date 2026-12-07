import React, { useEffect, useRef, useState } from 'react';
import { User } from 'firebase/auth';
import {
  Accessibility,
  AlertCircle,
  ArrowDown,
  ArrowRight,
  Building2,
  Contrast,
  HeartHandshake,
  LogOut,
  Moon,
  ShieldCheck,
  SlidersHorizontal,
  Stethoscope,
  Sun,
  Type,
} from 'lucide-react';
import { ASSETS } from '../data/mockNairobiData';
import { AccessibilitySettings, MobilityFocus, UserRole } from '../types/nia';
import { AccountRegistrationInput } from '../services/userAccountService';

interface AuthGateProps {
  a11ySettings: AccessibilitySettings;
  onUpdateA11ySettings: (patch: Partial<AccessibilitySettings>) => void;
  pendingProfileUser: User | null;
  isBusy: boolean;
  externalError: string | null;
  onLoginWithGoogle: () => Promise<void>;
  onSignupWithGoogle: (input: AccountRegistrationInput) => Promise<void>;
  onCompleteSignupProfile: (input: AccountRegistrationInput) => Promise<void>;
  onSwitchAccount: () => Promise<void>;
}

const ROLE_OPTIONS: Array<{
  id: UserRole;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'rider',
    label: 'Rider (PWD)',
    description: 'Save mobility needs & book accessible trips',
    icon: Accessibility,
  },
  {
    id: 'caregiver',
    label: 'Caregiver / Family',
    description: 'Book for loved ones & receive kerb alerts',
    icon: HeartHandshake,
  },
  {
    id: 'driver',
    label: 'Driver / Partner',
    description: 'Manage accessible dispatch & training',
    icon: ShieldCheck,
  },
  {
    id: 'employer',
    label: 'Employer (5% Quota)',
    description: 'Employee commute passes & compliance',
    icon: Building2,
  },
  {
    id: 'hospital',
    label: 'Hospital / Clinic',
    description: 'Physio referrals & recurring patient rides',
    icon: Stethoscope,
  },
];

const ROLE_FIELD_CONTEXT: Record<
  UserRole,
  {
    nameLabel: string;
    namePlaceholder: string;
    areaLabel: string;
    focusLabel: string;
    phoneLabel: string;
    phoneHint: string;
    emergencyLabel: string;
    emergencyPlaceholder: string;
  }
> = {
  rider: {
    nameLabel: 'Full Name',
    namePlaceholder: 'e.g., Esther Njeri',
    areaLabel: 'Nairobi Pickup Area',
    focusLabel: 'Primary Mobility & Access Focus',
    phoneLabel: 'Phone Number (Optional, Ride & M-Pesa Alerts)',
    phoneHint: 'Format: +254 7XX XXX XXX (used for kerb arrival SMS)',
    emergencyLabel: 'Trusted Emergency Contact (Optional)',
    emergencyPlaceholder: 'Name & phone (e.g., Grace +254 722 391 045)',
  },
  caregiver: {
    nameLabel: 'Caregiver Full Name',
    namePlaceholder: 'e.g., Grace Wanjiku',
    areaLabel: 'Primary Nairobi Area',
    focusLabel: 'Loved One’s Accessibility Focus',
    phoneLabel: 'Caregiver Phone (Optional, Arrival Alerts)',
    phoneHint: 'Format: +254 7XX XXX XXX (receives boarding & drop-off updates)',
    emergencyLabel: 'Rider / Secondary Contact (Optional)',
    emergencyPlaceholder: 'Name & phone',
  },
  driver: {
    nameLabel: 'Driver or Partner Name',
    namePlaceholder: 'e.g., David Ochieng',
    areaLabel: 'Primary Nairobi Operating Zone',
    focusLabel: 'Vehicle & Support Specialty',
    phoneLabel: 'Dispatch Phone (Optional)',
    phoneHint: 'Format: +254 7XX XXX XXX (fleet coordination only)',
    emergencyLabel: 'Fleet / Partner Desk Contact (Optional)',
    emergencyPlaceholder: 'Partner desk or alternate contact',
  },
  employer: {
    nameLabel: 'Coordinator & Organisation Name',
    namePlaceholder: 'e.g., Wanjiru Kamau — Nairobi Tech Hub',
    areaLabel: 'Workplace Corridor / Area',
    focusLabel: 'Workforce Accessibility Focus',
    phoneLabel: 'Coordinator Phone (Optional)',
    phoneHint: 'Format: +254 7XX XXX XXX (commute pass billing)',
    emergencyLabel: 'HR / Safety Desk Contact (Optional)',
    emergencyPlaceholder: 'Department contact & extension',
  },
  hospital: {
    nameLabel: 'Clinician & Clinic Unit',
    namePlaceholder: 'e.g., Dr. Catherine Omondi — Physio Wing',
    areaLabel: 'Hospital / Clinic Location',
    focusLabel: 'Primary Patient Transport Focus',
    phoneLabel: 'Clinic Desk Phone (Optional)',
    phoneHint: 'Format: +254 7XX XXX XXX (discharge pickup coordination)',
    emergencyLabel: 'On-Call Rehab Contact (Optional)',
    emergencyPlaceholder: 'Ward desk or nurse extension',
  },
};

const NAIROBI_NEIGHBORHOODS = [
  'Kilimani',
  'Westlands',
  'Upper Hill',
  'Kileleshwa',
  'Nairobi CBD',
  'Karen',
  'Parklands',
  'Lavington',
];

const MOBILITY_FOCUS_OPTIONS: Array<{ id: MobilityFocus; label: string }> = [
  { id: 'wheelchair', label: 'Wheelchair / Lift & Ramp Access' },
  { id: 'blind_low_vision', label: 'Blind or Low Vision (Audio & Guide Dog)' },
  { id: 'deaf_hard_of_hearing', label: 'Deaf or Hard of Hearing (Text-Only)' },
  { id: 'neurological_cp', label: 'Cerebral Palsy / Extra Boarding Time' },
  { id: 'elderly_temporary', label: 'Elderly or Temporary Mobility Support' },
  { id: 'general_support', label: 'Caregiver, Employer, or Fleet Coordination' },
];

const HERO_CAPABILITIES = [
  {
    index: '01.',
    title: 'Saved Mobility & Communication Profiles',
    detail:
      'Wheelchair ramps, hydraulic lifts, text-only Deaf flags with no phone calls, audio announcements, and guide dogs.',
    icon: Accessibility,
  },
  {
    index: '02.',
    title: 'Verified Nairobi Fleet & Smooth Corridors',
    detail:
      'Drivers trained in disability etiquette and 4-point tie-downs, routed along audited step-free corridors.',
    icon: ShieldCheck,
  },
  {
    index: '03.',
    title: 'Caregiver, Employer (5% Quota) & Clinic Portals',
    detail:
      'Visual arrival alerts, recurring hospital physiotherapy schedules, and Persons with Disabilities Act 2025 reporting.',
    icon: Building2,
  },
];

const GoogleMark: React.FC = () => (
  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.46c-.29 1.48-1.14 2.74-2.4 3.58v3h3.88c2.27-2.09 3.55-5.17 3.55-8.82z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.94-2.91l-3.88-3c-1.08.72-2.45 1.16-4.06 1.16-3.13 0-5.78-2.11-6.73-4.96H1.27v3.09C3.25 21.3 7.31 24 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.27 14.29c-.24-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.27A11.98 11.98 0 0 0 0 12c0 1.94.46 3.77 1.27 5.38l4-3.09z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.25 2.7 1.27 6.62l4 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
    />
  </svg>
);

export const AuthGate: React.FC<AuthGateProps> = ({
  a11ySettings,
  onUpdateA11ySettings,
  pendingProfileUser,
  isBusy,
  externalError,
  onLoginWithGoogle,
  onSignupWithGoogle,
  onCompleteSignupProfile,
  onSwitchAccount,
}) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [localError, setLocalError] = useState<string | null>(null);
  const [imageFailed, setImageFailed] = useState(false);
  const [showQuickA11y, setShowQuickA11y] = useState(false);
  const loginTabRef = useRef<HTMLButtonElement | null>(null);
  const signupTabRef = useRef<HTMLButtonElement | null>(null);
  const errorAlertRef = useRef<HTMLDivElement | null>(null);
  const completeRoleRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const signupRoleRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const lastSyncedUidRef = useRef<string | null>(null);

  const [fullName, setFullName] = useState(
    pendingProfileUser?.displayName ?? ''
  );
  const [role, setRole] = useState<UserRole>('caregiver');
  const [neighborhood, setNeighborhood] = useState('Kilimani');
  const [mobilityFocus, setMobilityFocus] =
    useState<MobilityFocus>('wheelchair');
  const [phone, setPhone] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');

  useEffect(() => {
    const uid = pendingProfileUser?.uid ?? null;
    if (uid && lastSyncedUidRef.current !== uid) {
      lastSyncedUidRef.current = uid;
      if (pendingProfileUser?.displayName) {
        setFullName(pendingProfileUser.displayName);
      }
    } else if (!uid) {
      lastSyncedUidRef.current = null;
    }
  }, [pendingProfileUser]);

  const displayedError = localError ?? externalError;
  const isPhoneInvalid = Boolean(
    phone.trim() && !/^\+?[0-9\s\-]{7,20}$/.test(phone.trim())
  );
  const isFullNameInvalid = Boolean(
    pendingProfileUser
      ? fullName.trim().length < 2
      : fullName.trim().length === 1
  );

  useEffect(() => {
    if (externalError) {
      window.requestAnimationFrame(() => {
        errorAlertRef.current?.focus();
      });
    }
  }, [externalError]);

  const handleRoleKeyDown = (
    e: React.KeyboardEvent,
    currentIndex: number,
    refsArray: React.MutableRefObject<Array<HTMLButtonElement | null>>
  ) => {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      nextIdx = (currentIndex + 1) % ROLE_OPTIONS.length;
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      nextIdx = (currentIndex - 1 + ROLE_OPTIONS.length) % ROLE_OPTIONS.length;
    } else if (e.key === 'Home') {
      nextIdx = 0;
    } else if (e.key === 'End') {
      nextIdx = ROLE_OPTIONS.length - 1;
    }
    if (nextIdx !== null) {
      e.preventDefault();
      setRole(ROLE_OPTIONS[nextIdx].id);
      refsArray.current[nextIdx]?.focus();
    }
  };

  const validateSignupFields = (): string | null => {
    if (pendingProfileUser && fullName.trim().length < 2) {
      return 'Please enter your full name (at least 2 characters).';
    }
    if (!pendingProfileUser && fullName.trim().length === 1) {
      return 'Please enter at least 2 characters for your full name, or leave it blank to use your Google account name.';
    }
    if (isPhoneInvalid) {
      return 'Please enter a valid Kenyan phone number (e.g., +254 712 345 678) or leave it blank.';
    }
    return null;
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    const validationError = validateSignupFields();
    if (validationError) {
      setLocalError(validationError);
      window.requestAnimationFrame(() => {
        errorAlertRef.current?.focus();
      });
      return;
    }

    const payload: AccountRegistrationInput = {
      displayName: fullName.trim(),
      role,
      neighborhood,
      mobilityFocus,
      phone: phone.trim(),
      emergencyContact: emergencyContact.trim(),
    };

    if (pendingProfileUser) {
      await onCompleteSignupProfile(payload);
    } else {
      await onSignupWithGoogle(payload);
    }
  };

  const cycleTextScale = () => {
    const next =
      a11ySettings.textScale === 'standard'
        ? 'large'
        : a11ySettings.textScale === 'large'
        ? 'xlarge'
        : 'standard';
    onUpdateA11ySettings({ textScale: next });
  };

  const roleCtx = ROLE_FIELD_CONTEXT[role];

  return (
    <div className="min-h-screen bg-[#f4f6f8] dark:bg-[#08101c] text-slate-900 dark:text-slate-100 flex flex-col">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <a href="#auth-card" className="skip-link">
        Skip directly to Sign In or Create Account
      </a>

      {/* Clean Top Bar (stays in normal flow on narrow/zoomed screens to protect viewport height) */}
      <header className="lg:sticky lg:top-0 z-20 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 sm:px-8 py-3 nia-surface">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <a
            href="#main-content"
            className="font-display text-2xl font-extrabold tracking-tight text-[#0F2942] dark:text-white whitespace-nowrap shrink-0 focus-visible:rounded-md"
          >
            Nia
          </a>

          <div
            role="group"
            aria-label="Reading and visual comfort settings"
            className="flex flex-wrap items-center gap-2"
          >
            <button
              type="button"
              onClick={cycleTextScale}
              aria-label={`Change text size, currently ${a11ySettings.textScale}`}
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap shrink-0 transition-colors"
            >
              <Type className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>
                Text:{' '}
                {a11ySettings.textScale === 'standard'
                  ? '100%'
                  : a11ySettings.textScale === 'large'
                  ? '115%'
                  : '130%'}
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                onUpdateA11ySettings({ highContrast: !a11ySettings.highContrast })
              }
              aria-pressed={a11ySettings.highContrast}
              className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                a11ySettings.highContrast
                  ? 'bg-[#0F2942] text-white border-[#0F2942] dark:bg-teal-700 dark:border-teal-400 shadow-xs'
                  : 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700'
              }`}
            >
              <Contrast className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>High Contrast</span>
            </button>

            <button
              type="button"
              onClick={() =>
                onUpdateA11ySettings({ darkMode: !a11ySettings.darkMode })
              }
              aria-pressed={a11ySettings.darkMode}
              className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                a11ySettings.darkMode
                  ? 'bg-[#0F2942] text-white border-teal-400 shadow-xs'
                  : 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700'
              }`}
            >
              {a11ySettings.darkMode ? (
                <Sun className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <Moon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              )}
              <span>{a11ySettings.darkMode ? 'Light' : 'Dark'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowQuickA11y((v) => !v)}
              aria-expanded={showQuickA11y}
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap shrink-0 transition-colors"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>More Options</span>
            </button>
          </div>
        </div>

        {showQuickA11y && (
          <section
            aria-label="Quick accessibility preferences"
            className="max-w-6xl mx-auto mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-2.5"
          >
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 mr-1">
              Quick Access Preferences:
            </span>
            {[
              { key: 'dyslexiaFont' as const, label: 'Dyslexia-Friendly Font' },
              { key: 'largeButtons' as const, label: 'Larger Buttons' },
              { key: 'reducedMotion' as const, label: 'Reduced Motion' },
              { key: 'increasedSpacing' as const, label: 'Increased Spacing' },
              {
                key: 'visualCaptionsAndTextPref' as const,
                label: 'Visual Captions',
              },
            ].map((item) => {
              const active = a11ySettings[item.key];
              return (
                <button
                  key={item.key}
                  type="button"
                  role="switch"
                  aria-checked={active}
                  onClick={() => onUpdateA11ySettings({ [item.key]: !active })}
                  className={`px-3 py-1.5 min-h-[44px] rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-teal-700 text-white border-teal-800 dark:border-teal-400 shadow-xs'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700'
                  }`}
                >
                  {item.label}: {active ? 'On' : 'Off'}
                </button>
              );
            })}
          </section>
        )}
      </header>

      {/* Main Split Workspace Gate */}
      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 flex flex-col justify-center py-6 sm:py-10 px-4 sm:px-8"
      >
        <div className="max-w-6xl w-full mx-auto space-y-5">
          {/* Mobile / Zoom Quick Jump to Sign-In */}
          <div className="lg:hidden flex items-center justify-between gap-3 px-1">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Nairobi · Accessible Mobility & Places
            </span>
            <a
              href="#auth-card"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-xl bg-[#C2410C] text-white text-xs font-bold hover:bg-[#9A3412] shadow-xs transition-colors whitespace-nowrap shrink-0"
            >
              <span>{pendingProfileUser ? 'Finish Setup' : 'Sign In'}</span>
              <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
            {/* Left Column: Nairobi Accessibility Context & Hero Photo */}
            <section
              aria-labelledby="auth-hero-heading"
              className="lg:col-span-6 flex flex-col justify-between nia-card rounded-2xl overflow-hidden nia-surface"
            >
              <div className="relative h-60 sm:h-72 bg-[#0F2942]">
                {!imageFailed ? (
                  <img
                    src={ASSETS.heroVan}
                    alt="Accessible Nia vehicle with a deployed rear hydraulic wheelchair ramp on a Nairobi street"
                    referrerPolicy="no-referrer"
                    onError={() => setImageFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-6 bg-slate-800 text-white">
                    <Accessibility
                      className="w-10 h-10 text-teal-300 mb-2"
                      aria-hidden="true"
                    />
                    <div className="font-display text-sm font-semibold">
                      Nia Accessible Fleet · Nairobi
                    </div>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/55 to-transparent flex flex-col justify-end p-6 sm:p-7">
                  <div className="text-xs font-semibold text-teal-200">
                    Nairobi · Accessible Mobility & Verified Places
                  </div>
                  <h1
                    id="auth-hero-heading"
                    className="font-display text-2xl sm:text-3xl font-bold text-white mt-1.5 leading-tight [text-wrap:balance]"
                  >
                    Dignified, reliable travel built around your mobility needs.
                  </h1>
                </div>
              </div>

              <div className="p-6 sm:p-7 space-y-5 flex-1 flex flex-col justify-between">
                <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 nia-muted leading-relaxed nia-reading-constrain">
                  Every Nia trip carries the passenger’s wheelchair, boarding time,
                  escort, and communication preferences upfront so no rider is ever
                  left stranded at the kerb. Works with keyboard navigation and
                  screen readers without changing settings first.
                </p>

                <ol className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-slate-200 dark:border-slate-800">
                  {HERO_CAPABILITIES.map((cap) => {
                    const Icon = cap.icon;
                    return (
                      <li
                        key={cap.index}
                        className="py-3.5 first:pt-4 last:pb-1 flex items-start gap-3.5"
                      >
                        <div className="w-9 h-9 rounded-lg bg-teal-50 dark:bg-teal-900/50 text-teal-800 dark:text-teal-200 flex items-center justify-center shrink-0 mt-0.5">
                          <Icon className="w-4 h-4" aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-slate-900 dark:text-white">
                            <span className="font-mono text-xs text-teal-800 dark:text-teal-300 mr-1.5">
                              {cap.index}
                            </span>
                            {cap.title}
                          </div>
                          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 nia-muted mt-0.5 leading-relaxed">
                            {cap.detail}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </section>

            {/* Right Column: Login & Sign Up Card */}
            <section
              id="auth-card"
              tabIndex={-1}
              aria-label="Sign in or create Nia account"
              className="lg:col-span-6 nia-card rounded-2xl p-6 sm:p-8 nia-surface flex flex-col justify-between focus:outline-none"
            >
              {pendingProfileUser ? (
                <form onSubmit={handleSignupSubmit} className="space-y-5" noValidate>
                  <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-teal-800 dark:text-teal-300">
                        Step 2 of 2 · Complete Your Profile
                      </div>
                      <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-0.5 [text-wrap:balance]">
                        Finish setting up your Nia account
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 nia-muted mt-1 break-all">
                        Signed in as <strong>{pendingProfileUser.email}</strong>
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => {
                        setLocalError(null);
                        void onSwitchAccount();
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-600 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 transition-colors"
                    >
                      <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Switch account</span>
                    </button>
                  </div>

                  {displayedError && (
                    <div
                      ref={errorAlertRef}
                      id="complete-auth-error"
                      role="alert"
                      tabIndex={-1}
                      className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-300 dark:border-red-700 text-xs sm:text-sm text-red-900 dark:text-red-100 flex items-start gap-2.5 focus:outline-3 focus:outline-[#c2410c] focus:outline-offset-2 dark:focus:outline-[#fb923c]"
                    >
                      <AlertCircle
                        className="w-4 h-4 text-red-700 dark:text-red-300 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{displayedError}</span>
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="complete-fullname"
                      className="block text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
                    >
                      {roleCtx.nameLabel} (required)
                    </label>
                    <input
                      id="complete-fullname"
                      type="text"
                      required
                      maxLength={80}
                      autoComplete="name"
                      aria-invalid={Boolean(displayedError && fullName.trim().length < 2)}
                      aria-describedby={displayedError ? 'complete-auth-error' : undefined}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={roleCtx.namePlaceholder}
                      className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-600 px-3.5 py-2 text-base sm:text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                    />
                  </div>

                  <fieldset>
                    <legend className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2">
                      Select Your Primary Nia Role
                    </legend>
                    <div
                      role="radiogroup"
                      aria-label="Primary Nia Role"
                      className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
                    >
                      {ROLE_OPTIONS.map((opt, idx) => {
                        const Icon = opt.icon;
                        const active = role === opt.id;
                        return (
                          <button
                            key={opt.id}
                            ref={(el) => {
                              completeRoleRefs.current[idx] = el;
                            }}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            tabIndex={active ? 0 : -1}
                            onClick={() => setRole(opt.id)}
                            onKeyDown={(e) =>
                              handleRoleKeyDown(e, idx, completeRoleRefs)
                            }
                            className={`p-3 min-h-[52px] rounded-xl border text-left transition-colors flex items-start gap-2.5 ${
                              active
                                ? 'border-[#0F2942] dark:border-teal-400 bg-teal-50/80 dark:bg-teal-950/50 text-slate-900 dark:text-white shadow-xs'
                                : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/70 text-slate-800 dark:text-slate-100'
                            }`}
                          >
                            <Icon
                              className={`w-4 h-4 shrink-0 mt-0.5 ${
                                active
                                  ? 'text-teal-700 dark:text-teal-300'
                                  : 'text-slate-600 dark:text-slate-300'
                              }`}
                              aria-hidden="true"
                            />
                            <div className="min-w-0">
                              <div className="text-xs sm:text-sm font-bold leading-tight">
                                {opt.label}
                              </div>
                              <div className="text-xs text-slate-600 dark:text-slate-300 leading-snug mt-0.5">
                                {opt.description}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label
                        htmlFor="complete-neighborhood"
                        className="block text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
                      >
                        {roleCtx.areaLabel}
                      </label>
                      <select
                        id="complete-neighborhood"
                        value={neighborhood}
                        onChange={(e) => setNeighborhood(e.target.value)}
                        className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-600 px-3 py-2 text-base sm:text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                      >
                        {NAIROBI_NEIGHBORHOODS.map((n) => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="complete-focus"
                        className="block text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
                      >
                        {roleCtx.focusLabel}
                      </label>
                      <select
                        id="complete-focus"
                        value={mobilityFocus}
                        onChange={(e) =>
                          setMobilityFocus(e.target.value as MobilityFocus)
                        }
                        className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-600 px-3 py-2 text-base sm:text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                      >
                        {MOBILITY_FOCUS_OPTIONS.map((f) => (
                          <option key={f.id} value={f.id}>
                            {f.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label
                        htmlFor="complete-phone"
                        className="block text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
                      >
                        {roleCtx.phoneLabel}
                      </label>
                      <input
                        id="complete-phone"
                        type="tel"
                        maxLength={24}
                        autoComplete="tel"
                        aria-invalid={Boolean(displayedError && isPhoneInvalid)}
                        aria-describedby={
                          displayedError && isPhoneInvalid
                            ? 'complete-phone-hint complete-auth-error'
                            : 'complete-phone-hint'
                        }
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+254 712 345 678"
                        className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-600 px-3 py-2 text-base sm:text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-mono tabular-nums"
                      />
                      <p
                        id="complete-phone-hint"
                        className="text-xs text-slate-600 dark:text-slate-300 mt-1"
                      >
                        {roleCtx.phoneHint}
                      </p>
                    </div>
                    <div>
                      <label
                        htmlFor="complete-emergency"
                        className="block text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
                      >
                        {roleCtx.emergencyLabel}
                      </label>
                      <input
                        id="complete-emergency"
                        type="text"
                        maxLength={100}
                        value={emergencyContact}
                        onChange={(e) => setEmergencyContact(e.target.value)}
                        placeholder={roleCtx.emergencyPlaceholder}
                        className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-600 px-3 py-2 text-base sm:text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isBusy}
                    className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#C2410C] text-white text-sm font-bold hover:bg-[#9A3412] shadow-xs disabled:opacity-60 transition-colors"
                  >
                    <span>
                      {isBusy ? 'Saving account...' : 'Save Account & Enter Nia'}
                    </span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </form>
              ) : (
                <div className="space-y-6">
                  <div
                    role="tablist"
                    aria-label="Account access mode"
                    onKeyDown={(e) => {
                      if (
                        e.key === 'ArrowRight' ||
                        e.key === 'ArrowLeft' ||
                        e.key === 'Home' ||
                        e.key === 'End'
                      ) {
                        e.preventDefault();
                        const nextMode =
                          e.key === 'Home'
                            ? 'login'
                            : e.key === 'End'
                            ? 'signup'
                            : mode === 'login'
                            ? 'signup'
                            : 'login';
                        setMode(nextMode);
                        setLocalError(null);
                        if (nextMode === 'login') loginTabRef.current?.focus();
                        else signupTabRef.current?.focus();
                      }
                    }}
                    className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100/90 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                  >
                    <button
                      ref={loginTabRef}
                      type="button"
                      role="tab"
                      id="tab-login"
                      tabIndex={mode === 'login' ? 0 : -1}
                      aria-selected={mode === 'login'}
                      aria-controls="panel-login"
                      onClick={() => {
                        setMode('login');
                        setLocalError(null);
                      }}
                      className={`py-2.5 px-3 min-h-[44px] rounded-lg text-sm font-bold transition-colors whitespace-nowrap ${
                        mode === 'login'
                          ? 'bg-[#0F2942] dark:bg-teal-700 text-white shadow-xs'
                          : 'text-slate-700 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white'
                      }`}
                    >
                      Log In
                    </button>
                    <button
                      ref={signupTabRef}
                      type="button"
                      role="tab"
                      id="tab-signup"
                      tabIndex={mode === 'signup' ? 0 : -1}
                      aria-selected={mode === 'signup'}
                      aria-controls="panel-signup"
                      onClick={() => {
                        setMode('signup');
                        setLocalError(null);
                      }}
                      className={`py-2.5 px-3 min-h-[44px] rounded-lg text-sm font-bold transition-colors whitespace-nowrap ${
                        mode === 'signup'
                          ? 'bg-[#0F2942] dark:bg-teal-700 text-white shadow-xs'
                          : 'text-slate-700 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white'
                      }`}
                    >
                      Sign Up
                    </button>
                  </div>

                  {displayedError && (
                    <div
                      ref={errorAlertRef}
                      id="auth-error-alert"
                      role="alert"
                      tabIndex={-1}
                      className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-300 dark:border-red-700 text-xs sm:text-sm text-red-900 dark:text-red-100 flex items-start gap-2.5 focus:outline-3 focus:outline-[#c2410c] focus:outline-offset-2 dark:focus:outline-[#fb923c]"
                    >
                      <AlertCircle
                        className="w-4 h-4 text-red-700 dark:text-red-300 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{displayedError}</span>
                    </div>
                  )}

                  {mode === 'login' ? (
                    <div
                      id="panel-login"
                      role="tabpanel"
                      aria-labelledby="tab-login"
                      className="space-y-6"
                    >
                      <div className="space-y-1.5">
                        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                          Sign in to Nia
                        </h2>
                        <p className="text-sm text-slate-600 dark:text-slate-300 nia-muted leading-relaxed">
                          Access your saved mobility profiles, scheduled Nairobi
                          rides, live caregiver alerts, and partner portals.
                        </p>
                      </div>

                      <div className="space-y-3 py-2">
                        <button
                          type="button"
                          onClick={() => {
                            setLocalError(null);
                            void onLoginWithGoogle();
                          }}
                          disabled={isBusy}
                          className="w-full min-h-[48px] inline-flex items-center justify-center gap-3 px-5 py-3 rounded-xl bg-[#0F2942] dark:bg-teal-700 text-white text-sm font-bold hover:bg-slate-800 dark:hover:bg-teal-600 shadow-xs disabled:opacity-60 transition-colors"
                        >
                          <GoogleMark />
                          <span>
                            {isBusy
                              ? 'Signing in with Google...'
                              : 'Continue with Google'}
                          </span>
                        </button>
                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 nia-muted text-center leading-relaxed">
                          Protected by Firebase Authentication. First-time users
                          complete a quick 1-step role setup.{' '}
                          {typeof window !== 'undefined' && (
                            <a
                              href={window.location.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-semibold text-[#0F2942] dark:text-teal-300 underline"
                            >
                              Open in full browser tab
                              <span className="sr-only"> (opens in new tab)</span>
                            </a>
                          )}
                        </p>
                      </div>

                      <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                        <span>
                          New to Nia as a rider, caregiver, driver, employer, or clinic?
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setMode('signup');
                            setLocalError(null);
                          }}
                          className="min-h-[44px] px-3 py-2 rounded-xl font-bold text-[#C2410C] dark:text-orange-300 hover:underline whitespace-nowrap shrink-0"
                        >
                          Create account →
                        </button>
                      </div>
                    </div>
                  ) : (
                    <form
                      id="panel-signup"
                      role="tabpanel"
                      aria-labelledby="tab-signup"
                      onSubmit={handleSignupSubmit}
                      noValidate
                      className="space-y-4"
                    >
                      <div>
                        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                          Create your Nia account
                        </h2>
                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 nia-muted mt-1">
                          Choose your role and accessibility focus, then verify
                          with Google to start.
                        </p>
                      </div>

                      <div>
                        <label
                          htmlFor="signup-fullname"
                          className="block text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
                        >
                          {roleCtx.nameLabel} (Optional — defaults to Google name)
                        </label>
                        <input
                          id="signup-fullname"
                          type="text"
                          maxLength={80}
                          autoComplete="name"
                          aria-invalid={Boolean(displayedError && isFullNameInvalid)}
                          aria-describedby={displayedError ? 'auth-error-alert' : undefined}
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder={roleCtx.namePlaceholder}
                          className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-600 px-3.5 py-2 text-base sm:text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                        />
                      </div>

                      <fieldset>
                        <legend className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2">
                          Account Role
                        </legend>
                        <div
                          role="radiogroup"
                          aria-label="Account Role"
                          className="grid grid-cols-1 sm:grid-cols-2 gap-2"
                        >
                          {ROLE_OPTIONS.map((opt, idx) => {
                            const Icon = opt.icon;
                            const active = role === opt.id;
                            return (
                              <button
                                key={opt.id}
                                ref={(el) => {
                                  signupRoleRefs.current[idx] = el;
                                }}
                                type="button"
                                role="radio"
                                aria-checked={active}
                                tabIndex={active ? 0 : -1}
                                onClick={() => setRole(opt.id)}
                                onKeyDown={(e) =>
                                  handleRoleKeyDown(e, idx, signupRoleRefs)
                                }
                                className={`p-3 min-h-[52px] rounded-xl border text-left transition-colors flex items-start gap-2.5 ${
                                  active
                                    ? 'border-[#0F2942] dark:border-teal-400 bg-teal-50/80 dark:bg-teal-950/50 text-slate-900 dark:text-white shadow-xs'
                                    : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/70 text-slate-800 dark:text-slate-100'
                                }`}
                              >
                                <Icon
                                  className={`w-4 h-4 shrink-0 mt-0.5 ${
                                    active
                                      ? 'text-teal-700 dark:text-teal-300'
                                      : 'text-slate-600 dark:text-slate-300'
                                  }`}
                                  aria-hidden="true"
                                />
                                <div className="min-w-0">
                                  <div className="text-xs sm:text-sm font-bold leading-tight">
                                    {opt.label}
                                  </div>
                                  <div className="text-xs text-slate-600 dark:text-slate-300 leading-snug mt-0.5">
                                    {opt.description}
                                  </div>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </fieldset>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div>
                          <label
                            htmlFor="signup-neighborhood"
                            className="block text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
                          >
                            {roleCtx.areaLabel}
                          </label>
                          <select
                            id="signup-neighborhood"
                            value={neighborhood}
                            onChange={(e) => setNeighborhood(e.target.value)}
                            className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-600 px-3 py-2 text-base sm:text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                          >
                            {NAIROBI_NEIGHBORHOODS.map((n) => (
                              <option key={n} value={n}>
                                {n}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label
                            htmlFor="signup-focus"
                            className="block text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
                          >
                            {roleCtx.focusLabel}
                          </label>
                          <select
                            id="signup-focus"
                            value={mobilityFocus}
                            onChange={(e) =>
                              setMobilityFocus(e.target.value as MobilityFocus)
                            }
                            className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-600 px-3 py-2 text-base sm:text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                          >
                            {MOBILITY_FOCUS_OPTIONS.map((f) => (
                              <option key={f.id} value={f.id}>
                                {f.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div>
                          <label
                            htmlFor="signup-phone"
                            className="block text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
                          >
                            {roleCtx.phoneLabel}
                          </label>
                          <input
                            id="signup-phone"
                            type="tel"
                            maxLength={24}
                            autoComplete="tel"
                            aria-invalid={Boolean(displayedError && isPhoneInvalid)}
                            aria-describedby={
                              displayedError && isPhoneInvalid
                                ? 'signup-phone-hint auth-error-alert'
                                : 'signup-phone-hint'
                            }
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="+254 712 345 678"
                            className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-600 px-3 py-2 text-base sm:text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-mono tabular-nums"
                          />
                          <p
                            id="signup-phone-hint"
                            className="text-xs text-slate-600 dark:text-slate-300 mt-1"
                          >
                            {roleCtx.phoneHint}
                          </p>
                        </div>
                        <div>
                          <label
                            htmlFor="signup-emergency"
                            className="block text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
                          >
                            {roleCtx.emergencyLabel}
                          </label>
                          <input
                            id="signup-emergency"
                            type="text"
                            maxLength={100}
                            value={emergencyContact}
                            onChange={(e) => setEmergencyContact(e.target.value)}
                            placeholder={roleCtx.emergencyPlaceholder}
                            className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-600 px-3 py-2 text-base sm:text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={isBusy}
                        className="w-full min-h-[48px] inline-flex items-center justify-center gap-3 px-5 py-3 rounded-xl bg-[#C2410C] text-white text-sm font-bold hover:bg-[#9A3412] shadow-xs disabled:opacity-60 transition-colors"
                      >
                        <GoogleMark />
                        <span>
                          {isBusy ? 'Creating Nia account...' : 'Sign Up with Google'}
                        </span>
                      </button>
                      {typeof window !== 'undefined' && (
                        <p className="text-xs text-slate-600 dark:text-slate-300 nia-muted text-center">
                          If Google popup is blocked inside an embedded preview,{' '}
                          <a
                            href={window.location.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-[#0F2942] dark:text-teal-300 underline"
                          >
                            open Nia in a full browser tab
                            <span className="sr-only"> (opens in new tab)</span>
                          </a>
                          .
                        </p>
                      )}
                    </form>
                  )}
                </div>
              )}

              <div className="pt-4 mt-6 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 nia-muted flex flex-wrap items-center justify-between gap-2">
                <span>Nairobi, Kenya · Persons with Disabilities Act 2025 ready</span>
                <span>Private contact details are owner-restricted</span>
              </div>
            </section>
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-200/80 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 px-4 sm:px-8 py-3.5 text-xs text-slate-600 dark:text-slate-300 text-center nia-surface">
        Nia · Accessible Mobility & Verified Places in Nairobi
      </footer>
    </div>
  );
};
