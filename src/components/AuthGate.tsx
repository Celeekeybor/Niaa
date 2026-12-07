import React, { useEffect, useRef, useState } from 'react';
import { User } from 'firebase/auth';
import {
  Accessibility,
  AlertCircle,
  ArrowDown,
  ArrowRight,
  Building2,
  ChevronDown,
  ChevronUp,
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
import { NiaLogo } from './NiaLogo';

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
    label: 'Rider',
    description: 'Save mobility needs & book accessible trips across Nairobi.',
    icon: Accessibility,
  },
  {
    id: 'caregiver',
    label: 'Caregiver',
    description: 'Book trips for a loved one & track kerbside arrival alerts.',
    icon: HeartHandshake,
  },
  {
    id: 'driver',
    label: 'Driver',
    description: 'View rider accessibility specs & manage verified fleet dispatch.',
    icon: ShieldCheck,
  },
  {
    id: 'employer',
    label: 'Employer',
    description: 'Manage staff commute passes & Persons with Disabilities Act 2025 reports.',
    icon: Building2,
  },
  {
    id: 'hospital',
    label: 'Clinic',
    description: 'Refer patients & schedule recurring physiotherapy transport.',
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
    namePlaceholder: 'e.g. Esther Njeri',
    areaLabel: 'Nairobi Pickup Area',
    focusLabel: 'Mobility or Communication Focus',
    phoneLabel: 'Phone Number (Ride & M-Pesa Alerts)',
    phoneHint: '+254 7XX XXX XXX',
    emergencyLabel: 'Emergency Contact',
    emergencyPlaceholder: 'e.g. Grace +254 722 391 045',
  },
  caregiver: {
    nameLabel: 'Your Name',
    namePlaceholder: 'e.g. Grace Wanjiku',
    areaLabel: 'Primary Nairobi Area',
    focusLabel: 'Loved One’s Accessibility Focus',
    phoneLabel: 'Caregiver Phone (Arrival Alerts)',
    phoneHint: '+254 7XX XXX XXX',
    emergencyLabel: 'Secondary Contact',
    emergencyPlaceholder: 'Name & phone',
  },
  driver: {
    nameLabel: 'Driver or Partner Name',
    namePlaceholder: 'e.g. David Ochieng',
    areaLabel: 'Operating Zone',
    focusLabel: 'Vehicle & Support Specialty',
    phoneLabel: 'Dispatch Phone',
    phoneHint: '+254 7XX XXX XXX',
    emergencyLabel: 'Fleet Desk Contact',
    emergencyPlaceholder: 'Partner desk or phone',
  },
  employer: {
    nameLabel: 'Coordinator & Organisation',
    namePlaceholder: 'e.g. Wanjiru Kamau — Nairobi Tech Hub',
    areaLabel: 'Workplace Area',
    focusLabel: 'Workforce Accessibility Focus',
    phoneLabel: 'Coordinator Phone',
    phoneHint: '+254 7XX XXX XXX',
    emergencyLabel: 'HR / Safety Contact',
    emergencyPlaceholder: 'Department contact',
  },
  hospital: {
    nameLabel: 'Clinician & Clinic Unit',
    namePlaceholder: 'e.g. Dr. Catherine Omondi — Physio',
    areaLabel: 'Hospital / Clinic Area',
    focusLabel: 'Patient Transport Focus',
    phoneLabel: 'Clinic Desk Phone',
    phoneHint: '+254 7XX XXX XXX',
    emergencyLabel: 'On-Call Rehab Contact',
    emergencyPlaceholder: 'Ward desk or extension',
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
  const [showOptionalContact, setShowOptionalContact] = useState(false);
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
      return 'Please enter at least 2 characters for your name, or leave it blank to use your Google name.';
    }
    if (isPhoneInvalid) {
      setShowOptionalContact(true);
      return 'Please enter a valid Kenyan phone number (e.g. +254 712 345 678) or leave it blank.';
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
  const selectedRoleMeta =
    ROLE_OPTIONS.find((opt) => opt.id === role) ?? ROLE_OPTIONS[0];

  const renderSetupFields = (
    idPrefix: 'complete' | 'signup',
    roleRefs: React.MutableRefObject<Array<HTMLButtonElement | null>>
  ) => (
    <div className="space-y-4">
      <fieldset>
        <legend className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
          How will you use Nia?
        </legend>
        <div
          role="radiogroup"
          aria-label="Primary Nia Role"
          className="grid grid-cols-2 sm:grid-cols-3 gap-2"
        >
          {ROLE_OPTIONS.map((opt, idx) => {
            const Icon = opt.icon;
            const active = role === opt.id;
            return (
              <button
                key={opt.id}
                ref={(el) => {
                  roleRefs.current[idx] = el;
                }}
                type="button"
                role="radio"
                aria-checked={active}
                tabIndex={active ? 0 : -1}
                onClick={() => setRole(opt.id)}
                onKeyDown={(e) => handleRoleKeyDown(e, idx, roleRefs)}
                className={`px-3 py-2.5 min-h-[44px] rounded-xl border text-left transition-colors flex items-center gap-2 ${
                  active
                    ? 'border-[#0B4F4A] dark:border-teal-400 bg-[#0B4F4A] dark:bg-teal-700 text-white shadow-xs'
                    : 'border-stone-300 dark:border-slate-600 bg-white dark:bg-slate-800 hover:bg-stone-50 dark:hover:bg-slate-700/70 text-slate-800 dark:text-slate-100'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    active
                      ? 'text-teal-100'
                      : 'text-[#0B4F4A] dark:text-teal-300'
                  }`}
                  aria-hidden="true"
                />
                <span className="text-xs sm:text-sm font-bold whitespace-nowrap truncate">
                  {opt.label}
                </span>
              </button>
            );
          })}
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-300 nia-muted mt-2 leading-relaxed">
          <strong className="text-slate-800 dark:text-slate-100">
            {selectedRoleMeta.label}:
          </strong>{' '}
          {selectedRoleMeta.description}
        </p>
      </fieldset>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label
            htmlFor={`${idPrefix}-fullname`}
            className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1"
          >
            {roleCtx.nameLabel}
            {idPrefix === 'complete' ? ' (required)' : ' (optional)'}
          </label>
          <input
            id={`${idPrefix}-fullname`}
            type="text"
            required={idPrefix === 'complete'}
            maxLength={80}
            autoComplete="name"
            aria-invalid={Boolean(displayedError && isFullNameInvalid)}
            aria-describedby={
              displayedError
                ? idPrefix === 'complete'
                  ? 'complete-auth-error'
                  : 'auth-error-alert'
                : undefined
            }
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder={roleCtx.namePlaceholder}
            className="w-full min-h-[44px] rounded-xl border border-stone-300 dark:border-slate-600 px-3.5 py-2 text-base sm:text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
          />
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-neighborhood`}
            className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1"
          >
            {roleCtx.areaLabel}
          </label>
          <select
            id={`${idPrefix}-neighborhood`}
            value={neighborhood}
            onChange={(e) => setNeighborhood(e.target.value)}
            className="w-full min-h-[44px] rounded-xl border border-stone-300 dark:border-slate-600 px-3 py-2 text-base sm:text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
          >
            {NAIROBI_NEIGHBORHOODS.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label
          htmlFor={`${idPrefix}-focus`}
          className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1"
        >
          {roleCtx.focusLabel}
        </label>
        <select
          id={`${idPrefix}-focus`}
          value={mobilityFocus}
          onChange={(e) => setMobilityFocus(e.target.value as MobilityFocus)}
          className="w-full min-h-[44px] rounded-xl border border-stone-300 dark:border-slate-600 px-3 py-2 text-base sm:text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
        >
          {MOBILITY_FOCUS_OPTIONS.map((f) => (
            <option key={f.id} value={f.id}>
              {f.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <button
          type="button"
          aria-expanded={showOptionalContact}
          onClick={() => setShowOptionalContact((v) => !v)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B4F4A] dark:text-teal-300 hover:underline py-1 min-h-[40px]"
        >
          {showOptionalContact ? (
            <ChevronUp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          )}
          <span>
            {showOptionalContact
              ? 'Hide optional phone & emergency contact'
              : 'Add phone & emergency contact (optional)'}
          </span>
        </button>

        {showOptionalContact && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div>
              <label
                htmlFor={`${idPrefix}-phone`}
                className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1"
              >
                {roleCtx.phoneLabel}
              </label>
              <input
                id={`${idPrefix}-phone`}
                type="tel"
                maxLength={24}
                autoComplete="tel"
                aria-invalid={Boolean(displayedError && isPhoneInvalid)}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={roleCtx.phoneHint}
                className="w-full min-h-[44px] rounded-xl border border-stone-300 dark:border-slate-600 px-3 py-2 text-base sm:text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-mono tabular-nums"
              />
            </div>
            <div>
              <label
                htmlFor={`${idPrefix}-emergency`}
                className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1"
              >
                {roleCtx.emergencyLabel}
              </label>
              <input
                id={`${idPrefix}-emergency`}
                type="text"
                maxLength={100}
                value={emergencyContact}
                onChange={(e) => setEmergencyContact(e.target.value)}
                placeholder={roleCtx.emergencyPlaceholder}
                className="w-full min-h-[44px] rounded-xl border border-stone-300 dark:border-slate-600 px-3 py-2 text-base sm:text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F6F5F0] dark:bg-[#0B1117] text-slate-900 dark:text-slate-100 flex flex-col">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <a href="#auth-card" className="skip-link">
        Skip directly to Sign In or Create Account
      </a>

      {/* Clean Single-Row Header */}
      <header className="px-4 sm:px-8 pt-5 pb-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <a
            href="#main-content"
            className="whitespace-nowrap shrink-0 focus-visible:rounded-xl"
            aria-label="Nia home"
          >
            <NiaLogo size="md" />
          </a>

          <button
            type="button"
            onClick={() => setShowQuickA11y((v) => !v)}
            aria-expanded={showQuickA11y}
            aria-controls="auth-a11y-drawer"
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[44px] rounded-xl border border-stone-300/90 dark:border-slate-700 bg-white/90 dark:bg-slate-800/90 text-slate-900 dark:text-slate-100 text-xs font-semibold hover:bg-white dark:hover:bg-slate-800 whitespace-nowrap shrink-0 transition-colors"
          >
            <SlidersHorizontal
              className="w-3.5 h-3.5 text-[#0B4F4A] dark:text-teal-300 shrink-0"
              aria-hidden="true"
            />
            <span>Display &amp; Accessibility</span>
          </button>
        </div>

        {showQuickA11y && (
          <section
            id="auth-a11y-drawer"
            aria-label="Reading and visual comfort settings"
            className="max-w-6xl mx-auto mt-3 p-3.5 rounded-2xl nia-card nia-surface flex flex-wrap items-center gap-2"
          >
            <button
              type="button"
              onClick={cycleTextScale}
              aria-label={`Change text size, currently ${a11ySettings.textScale}`}
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl border border-stone-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs font-semibold hover:bg-stone-50 dark:hover:bg-slate-700 whitespace-nowrap shrink-0 transition-colors"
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
                  ? 'bg-[#0B4F4A] text-white border-[#0B4F4A] dark:bg-teal-700 dark:border-teal-400'
                  : 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 border-stone-300 dark:border-slate-600 hover:bg-stone-50 dark:hover:bg-slate-700'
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
                  ? 'bg-[#0B4F4A] text-white border-teal-400'
                  : 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 border-stone-300 dark:border-slate-600 hover:bg-stone-50 dark:hover:bg-slate-700'
              }`}
            >
              {a11ySettings.darkMode ? (
                <Sun className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <Moon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              )}
              <span>{a11ySettings.darkMode ? 'Light Mode' : 'Dark Mode'}</span>
            </button>

            {[
              { key: 'dyslexiaFont' as const, label: 'Dyslexia Font' },
              { key: 'largeButtons' as const, label: 'Larger Buttons' },
              { key: 'reducedMotion' as const, label: 'Reduced Motion' },
              { key: 'increasedSpacing' as const, label: 'Extra Spacing' },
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
                      ? 'bg-[#0B4F4A] text-white border-[#0B4F4A] dark:bg-teal-700 dark:border-teal-400'
                      : 'bg-stone-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-stone-300 dark:border-slate-600 hover:bg-stone-100 dark:hover:bg-slate-700'
                  }`}
                >
                  {item.label}: {active ? 'On' : 'Off'}
                </button>
              );
            })}
          </section>
        )}
      </header>

      {/* Main Split Gate */}
      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 flex flex-col justify-center py-4 sm:py-6 px-4 sm:px-8"
      >
        <div className="max-w-6xl w-full mx-auto space-y-4">
          <div className="lg:hidden flex items-center justify-between gap-3 px-1">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Nairobi · Accessible Mobility
            </span>
            <a
              href="#auth-card"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-xl bg-[#C84B14] text-white text-xs font-bold hover:bg-[#A53B0C] transition-colors whitespace-nowrap shrink-0"
            >
              <span>{pendingProfileUser ? 'Finish Setup' : 'Sign In'}</span>
              <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
            {/* Left Column: Clean Uncluttered Nairobi Editorial Photography */}
            <section
              aria-labelledby="auth-hero-heading"
              className="lg:col-span-6 flex flex-col justify-between gap-3"
            >
              <div className="relative flex-1 rounded-3xl overflow-hidden bg-[#083D39] min-h-[300px] sm:min-h-[380px] lg:min-h-[480px] flex flex-col justify-end border border-black/5 dark:border-white/10 shadow-md">
                {!imageFailed ? (
                  <img
                    src={ASSETS.heroVan}
                    alt="Smiling Kenyan Nia driver assisting a wheelchair passenger along a lowered side ramp beside a clean white minivan under blooming Nairobi jacarandas"
                    referrerPolicy="no-referrer"
                    onError={() => setImageFailed(true)}
                    className="absolute inset-0 w-full h-full object-cover object-center"
                  />
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-6 bg-[#083D39] text-white">
                    <Accessibility
                      className="w-12 h-12 text-teal-200 mb-2"
                      aria-hidden="true"
                    />
                    <div className="font-display text-sm font-semibold">
                      Nia Accessible Fleet · Nairobi
                    </div>
                  </div>
                )}

                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#062422]/90 via-[#062422]/25 to-transparent"
                />

                <div className="relative z-10 p-6 sm:p-8 max-w-lg space-y-2">
                  <div className="text-xs font-semibold text-teal-200">
                    Nairobi · Verified Accessible Mobility
                  </div>
                  <h1
                    id="auth-hero-heading"
                    className="font-display text-2xl sm:text-3xl font-extrabold text-white leading-[1.14] tracking-tight"
                    style={{ textWrap: 'balance' }}
                  >
                    Dignified travel built around your mobility needs.
                  </h1>
                  <p className="text-sm text-teal-50/90 leading-relaxed">
                    Drivers receive your ramp, lift, boarding window, and communication setup before pickup.
                  </p>
                </div>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300 px-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                <span>Wheelchair lifts &amp; ramps</span>
                <span aria-hidden="true">·</span>
                <span>Text-only Deaf support</span>
                <span aria-hidden="true">·</span>
                <span>Caregiver, employer &amp; clinic portals</span>
              </p>
            </section>

            {/* Right Column: Focused, Calm Authentication Card */}
            <section
              id="auth-card"
              tabIndex={-1}
              aria-label="Sign in or create Nia account"
              className="lg:col-span-6 nia-card rounded-3xl p-6 sm:p-8 nia-surface flex flex-col justify-between focus:outline-none"
            >
              {pendingProfileUser ? (
                <form
                  onSubmit={handleSignupSubmit}
                  className="space-y-5"
                  noValidate
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-stone-200/80 dark:border-slate-800">
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#0B4F4A] dark:text-teal-300">
                        One quick step to enter Nia
                      </div>
                      <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5 [text-wrap:balance]">
                        Confirm your Nia profile
                      </h2>
                      <p className="text-xs text-slate-600 dark:text-slate-300 nia-muted mt-1 break-all">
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
                      className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl border border-stone-300 dark:border-slate-600 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-[#FAF9F6] dark:hover:bg-slate-800 whitespace-nowrap shrink-0 transition-colors"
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
                      className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-300 dark:border-red-700 text-xs sm:text-sm text-red-900 dark:text-red-100 flex items-start gap-2.5 focus:outline-3 focus:outline-[#c84b14] focus:outline-offset-2 dark:focus:outline-[#fb923c]"
                    >
                      <AlertCircle
                        className="w-4 h-4 text-red-700 dark:text-red-300 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{displayedError}</span>
                    </div>
                  )}

                  {renderSetupFields('complete', completeRoleRefs)}

                  <button
                    type="submit"
                    disabled={isBusy}
                    className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#C84B14] text-white text-sm font-bold hover:bg-[#A53B0C] shadow-xs disabled:opacity-60 transition-colors"
                  >
                    <span>
                      {isBusy ? 'Saving account...' : 'Save & Enter Nia'}
                    </span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </form>
              ) : (
                <div className="space-y-6 my-auto">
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
                    className="grid grid-cols-2 gap-1.5 p-1 bg-stone-100 dark:bg-slate-800 border border-stone-200/80 dark:border-slate-700 rounded-xl"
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
                          ? 'bg-[#0B4F4A] dark:bg-teal-700 text-white shadow-xs'
                          : 'text-slate-700 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white'
                      }`}
                    >
                      Sign In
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
                          ? 'bg-[#0B4F4A] dark:bg-teal-700 text-white shadow-xs'
                          : 'text-slate-700 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white'
                      }`}
                    >
                      Create Account
                    </button>
                  </div>

                  {displayedError && (
                    <div
                      ref={errorAlertRef}
                      id="auth-error-alert"
                      role="alert"
                      tabIndex={-1}
                      className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-300 dark:border-red-700 text-xs sm:text-sm text-red-900 dark:text-red-100 flex items-start gap-2.5 focus:outline-3 focus:outline-[#c84b14] focus:outline-offset-2 dark:focus:outline-[#fb923c]"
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
                      className="space-y-6 pt-2"
                    >
                      <div className="space-y-2">
                        <h2 className="font-display text-2xl sm:text-[1.75rem] font-extrabold text-slate-900 dark:text-white tracking-tight">
                          Welcome back to Nia
                        </h2>
                        <p className="text-sm text-slate-600 dark:text-slate-300 nia-muted leading-relaxed">
                          Sign in with Google to access your mobility profiles, booked rides, and Nairobi portals.
                        </p>
                      </div>

                      <div className="space-y-3">
                        <button
                          type="button"
                          onClick={() => {
                            setLocalError(null);
                            void onLoginWithGoogle();
                          }}
                          disabled={isBusy}
                          className="w-full min-h-[52px] inline-flex items-center justify-center gap-3 px-5 py-3 rounded-xl bg-[#0B4F4A] dark:bg-teal-700 text-white text-sm font-bold hover:bg-[#083D39] dark:hover:bg-teal-600 shadow-sm disabled:opacity-60 transition-colors"
                        >
                          <span className="w-6 h-6 rounded-md bg-white flex items-center justify-center shrink-0">
                            <GoogleMark />
                          </span>
                          <span>
                            {isBusy
                              ? 'Signing in with Google...'
                              : 'Continue with Google'}
                          </span>
                        </button>
                      </div>

                      <div className="pt-5 border-t border-stone-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                        <span>First time using Nia?</span>
                        <button
                          type="button"
                          onClick={() => {
                            setMode('signup');
                            setLocalError(null);
                          }}
                          className="min-h-[44px] px-3 py-2 rounded-xl font-bold text-[#C84B14] dark:text-orange-300 hover:underline whitespace-nowrap shrink-0"
                        >
                          Create an account →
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
                        <h2 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                          Create your Nia account
                        </h2>
                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 nia-muted mt-1">
                          Pick your role and area, then verify with Google.
                        </p>
                      </div>

                      {renderSetupFields('signup', signupRoleRefs)}

                      <button
                        type="submit"
                        disabled={isBusy}
                        className="w-full min-h-[50px] inline-flex items-center justify-center gap-3 px-5 py-3 rounded-xl bg-[#C84B14] text-white text-sm font-bold hover:bg-[#A53B0C] shadow-sm disabled:opacity-60 transition-colors"
                      >
                        <span className="w-6 h-6 rounded-md bg-white flex items-center justify-center shrink-0">
                          <GoogleMark />
                        </span>
                        <span>
                          {isBusy
                            ? 'Creating Nia account...'
                            : 'Sign Up with Google'}
                        </span>
                      </button>
                    </form>
                  )}
                </div>
              )}

              <div className="pt-4 mt-6 border-t border-stone-200/80 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 nia-muted flex flex-wrap items-center justify-between gap-2">
                <span>Nairobi, Kenya · PWD Act 2025 ready</span>
                <span>Google-verified account access</span>
              </div>
            </section>
          </div>
        </div>
      </main>

      <footer className="px-4 sm:px-8 py-4 text-xs text-slate-500 dark:text-slate-400 text-center">
        Nia · Accessible Mobility &amp; Verified Places in Nairobi
      </footer>
    </div>
  );
};
