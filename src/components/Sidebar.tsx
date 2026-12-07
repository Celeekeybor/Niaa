import React, { useEffect, useRef, useState } from 'react';
import {
  Building2,
  CalendarClock,
  Compass,
  LayoutDashboard,
  LogOut,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Stethoscope,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { NiaUserAccount, UserRole, WorkspaceView } from '../types/nia';

interface SidebarProps {
  activeView: WorkspaceView;
  onSelectView: (view: WorkspaceView) => void;
  pendingDriverCount: number;
  activeRideCount: number;
  driverVerified: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onOpenEmergencyModal: () => void;
  voiceAnnouncementsEnabled: boolean;
  onToggleVoiceAnnouncements: () => void;
  userAccount: NiaUserAccount | null;
  onSignOut: () => void;
}

const ROLE_LABELS: Record<UserRole, string> = {
  rider: 'Rider',
  caregiver: 'Caregiver',
  driver: 'Driver Partner',
  employer: 'Employer',
  hospital: 'Hospital / Clinic',
};

const NAV_ITEMS: Array<{
  id: WorkspaceView;
  label: string;
  roleHint: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'overview',
    label: 'Overview & How It Works',
    roleHint: 'Home & Nairobi context',
    icon: LayoutDashboard,
  },
  {
    id: 'book',
    label: 'Book & Profiles',
    roleHint: 'Rider & Caregiver',
    icon: CalendarClock,
  },
  {
    id: 'tracking',
    label: 'Live Tracking & My Rides',
    roleHint: 'Alerts, messages & ratings',
    icon: Compass,
  },
  {
    id: 'places',
    label: 'Accessible Places',
    roleHint: 'Audited Nairobi directory',
    icon: MapPin,
  },
  {
    id: 'driver',
    label: 'Driver & Partner Desk',
    roleHint: 'Dispatch & Training',
    icon: ShieldCheck,
  },
  {
    id: 'employer',
    label: 'Employer Quota Portal',
    roleHint: 'PWD Act 2025 (5%)',
    icon: Building2,
  },
  {
    id: 'hospital',
    label: 'Hospital Referrals',
    roleHint: 'Physio schedules',
    icon: Stethoscope,
  },
  {
    id: 'accessibility',
    label: 'Accessibility Settings',
    roleHint: 'Text, contrast, spacing',
    icon: SlidersHorizontal,
  },
];

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  onSelectView,
  pendingDriverCount,
  activeRideCount,
  driverVerified,
  mobileOpen,
  onCloseMobile,
  onOpenEmergencyModal,
  voiceAnnouncementsEnabled,
  onToggleVoiceAnnouncements,
  userAccount,
  onSignOut,
}) => {
  const [avatarError, setAvatarError] = useState(false);
  const closeMobileBtnRef = useRef<HTMLButtonElement | null>(null);
  const mobileDrawerRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const suppressRestoreOnCloseRef = useRef(false);
  const onCloseMobileRef = useRef(onCloseMobile);

  onCloseMobileRef.current = onCloseMobile;

  useEffect(() => {
    if (!mobileOpen) return;

    suppressRestoreOnCloseRef.current = false;
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const frameId = window.requestAnimationFrame(() => {
      closeMobileBtnRef.current?.focus();
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseMobileRef.current();
        return;
      }

      if (e.key === 'Tab') {
        const container = mobileDrawerRef.current;
        if (!container) return;
        const focusable = Array.from(
          container.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusable.length === 0) {
          e.preventDefault();
          return;
        }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey) {
          if (
            document.activeElement === first ||
            !container.contains(document.activeElement)
          ) {
            e.preventDefault();
            last.focus();
          }
        } else if (
          document.activeElement === last ||
          !container.contains(document.activeElement)
        ) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
      const shouldSuppress = suppressRestoreOnCloseRef.current;
      suppressRestoreOnCloseRef.current = false;
      if (
        !shouldSuppress &&
        previousFocusRef.current &&
        document.contains(previousFocusRef.current)
      ) {
        previousFocusRef.current.focus();
      }
    };
  }, [mobileOpen]);

  const handleSelect = (id: WorkspaceView) => {
    suppressRestoreOnCloseRef.current = true;
    onSelectView(id);
    onCloseMobile();
  };

  const displayName = userAccount?.displayName ?? 'Nia Member';
  const initials = getInitials(displayName) || 'NM';

  const coreNavItems = NAV_ITEMS.slice(0, 4);
  const partnerNavItems = NAV_ITEMS.slice(4, 7);
  const prefNavItems = NAV_ITEMS.slice(7);

  const renderNavItem = (item: (typeof NAV_ITEMS)[number]) => {
    const Icon = item.icon;
    const isActive = activeView === item.id;
    const countText =
      item.id === 'driver' && pendingDriverCount > 0
        ? `${pendingDriverCount}`
        : item.id === 'tracking' && activeRideCount > 0
        ? `${activeRideCount}`
        : null;

    return (
      <button
        key={item.id}
        type="button"
        aria-current={isActive ? 'page' : undefined}
        onClick={() => handleSelect(item.id)}
        className={`w-full min-h-[44px] flex items-center justify-between px-3 py-2 rounded-xl text-left transition-colors ${
          isActive
            ? 'bg-[#0F2942] dark:bg-teal-800/90 text-white shadow-xs'
            : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100/90 dark:hover:bg-slate-800/70'
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
              isActive
                ? 'bg-teal-600/90 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-[#0F2942] dark:text-teal-300'
            }`}
          >
            <Icon className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div
              className={`text-sm leading-tight truncate ${
                isActive ? 'font-bold text-white' : 'font-semibold text-slate-900 dark:text-slate-100'
              }`}
            >
              {item.label}
            </div>
            <div
              className={`text-xs leading-snug truncate ${
                isActive
                  ? 'text-slate-200'
                  : 'text-slate-500 dark:text-slate-400 nia-muted'
              }`}
            >
              {item.roleHint}
            </div>
          </div>
        </div>
        {countText && (
          <span
            aria-label={
              item.id === 'driver'
                ? `${countText} pending requests`
                : `${countText} active rides`
            }
            className={`font-mono text-xs font-bold tabular-nums px-2 py-0.5 rounded-md shrink-0 ${
              isActive
                ? 'bg-white/15 text-teal-200'
                : 'bg-slate-100 dark:bg-slate-800 text-[#0F2942] dark:text-teal-300'
            }`}
          >
            {countText}
          </span>
        )}
      </button>
    );
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white dark:bg-slate-900 border-r border-slate-200/90 dark:border-slate-800 w-[min(276px,88vw)] nia-surface">
      <div className="flex-1 overflow-y-auto">
        <header className="flex items-center justify-between px-5 py-4 border-b border-slate-200/80 dark:border-slate-800">
          <button
            type="button"
            onClick={() => handleSelect('overview')}
            className="text-left focus-visible:rounded-md group min-h-[44px] flex flex-col justify-center"
          >
            <span className="font-display text-2xl font-extrabold tracking-tight text-[#0F2942] dark:text-white block leading-none group-hover:text-teal-700 dark:group-hover:text-teal-300 transition-colors">
              Nia
            </span>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 nia-muted block mt-1">
              Accessible Nairobi Mobility
            </span>
          </button>
          <button
            ref={closeMobileBtnRef}
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-2 min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
            aria-label="Close navigation menu"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </header>

        <nav aria-label="Primary workspace navigation" className="p-3.5 space-y-4">
          <div className="space-y-1">
            <div className="px-3 pb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Mobility & Places
            </div>
            {coreNavItems.map(renderNavItem)}
          </div>

          <div className="space-y-1 pt-2 border-t border-slate-200/70 dark:border-slate-800">
            <div className="px-3 pb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Partners & Clinics
            </div>
            {partnerNavItems.map(renderNavItem)}
          </div>

          <div className="space-y-1 pt-2 border-t border-slate-200/70 dark:border-slate-800">
            {prefNavItems.map(renderNavItem)}
          </div>
        </nav>
      </div>

      <section
        aria-label="Voice announcements, emergency assistance, and account controls"
        className="p-3.5 border-t border-slate-200/90 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/90 space-y-2 nia-surface"
      >
        <button
          type="button"
          role="switch"
          aria-checked={voiceAnnouncementsEnabled}
          onClick={onToggleVoiceAnnouncements}
          className="w-full min-h-[44px] flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 transition-colors"
        >
          <span className="inline-flex items-center gap-2 min-w-0">
            {voiceAnnouncementsEnabled ? (
              <Volume2 className="w-4 h-4 text-teal-700 dark:text-teal-300 shrink-0" aria-hidden="true" />
            ) : (
              <VolumeX className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" aria-hidden="true" />
            )}
            <span className="text-left">Voice Alerts</span>
          </span>
          <span
            className={`font-mono text-xs font-bold shrink-0 px-2 py-0.5 rounded-md ${
              voiceAnnouncementsEnabled
                ? 'bg-teal-50 dark:bg-teal-950/70 text-teal-800 dark:text-teal-300'
                : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
            }`}
          >
            {voiceAnnouncementsEnabled ? 'ON' : 'OFF'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            suppressRestoreOnCloseRef.current = true;
            onCloseMobile();
            onOpenEmergencyModal();
          }}
          className="w-full min-h-[44px] flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-red-700 text-white text-xs font-bold hover:bg-red-800 transition-colors text-center shadow-xs"
        >
          <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Emergency Assistance (SOS)</span>
        </button>

        <footer className="pt-2.5 border-t border-slate-200/80 dark:border-slate-800 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              {userAccount?.photoURL && !avatarError ? (
                <img
                  src={userAccount.photoURL}
                  alt={`${displayName} profile avatar`}
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarError(true)}
                  className="w-9 h-9 rounded-xl object-cover shrink-0 bg-slate-200 border border-slate-200 dark:border-slate-700"
                />
              ) : (
                <div
                  aria-hidden="true"
                  className="w-9 h-9 rounded-xl bg-[#0F2942] text-white flex items-center justify-center font-display text-xs font-bold shrink-0"
                >
                  {initials}
                </div>
              )}
              <div className="min-w-0">
                <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                  {displayName}
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-300 nia-muted truncate">
                  {userAccount
                    ? `${ROLE_LABELS[userAccount.role]} · ${userAccount.neighborhood}`
                    : 'Nairobi'}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onCloseMobile();
                onSignOut();
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-2 min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 shrink-0 whitespace-nowrap transition-colors"
              aria-label="Sign out of Nia"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>

          {userAccount?.role === 'driver' && (
            <div className="pt-1.5 border-t border-slate-200/70 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 nia-muted">
              Driver Status:{' '}
              <span
                className={
                  driverVerified
                    ? 'text-teal-800 dark:text-teal-300 font-semibold'
                    : 'text-amber-800 dark:text-amber-300 font-semibold'
                }
              >
                {driverVerified ? 'Verified Partner Driver' : 'Training Pending'}
              </span>
            </div>
          )}
        </footer>
      </section>
    </div>
  );

  return (
    <>
      <aside aria-label="Workspace sidebar and quick controls" className="hidden lg:block shrink-0 lg:sticky lg:top-0 lg:h-screen">
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation drawer"
        >
          <div
            className="fixed inset-0 bg-slate-950/55 backdrop-blur-[2px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div ref={mobileDrawerRef} className="relative z-10 h-full">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};
