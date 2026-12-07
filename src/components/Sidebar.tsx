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
import { NiaLogo } from './NiaLogo';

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
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'overview',
    label: 'Overview',
    icon: LayoutDashboard,
  },
  {
    id: 'book',
    label: 'Book & Profiles',
    icon: CalendarClock,
  },
  {
    id: 'tracking',
    label: 'Live Tracking & Rides',
    icon: Compass,
  },
  {
    id: 'places',
    label: 'Accessible Places',
    icon: MapPin,
  },
  {
    id: 'driver',
    label: 'Driver & Partner Desk',
    icon: ShieldCheck,
  },
  {
    id: 'employer',
    label: 'Employer Quota',
    icon: Building2,
  },
  {
    id: 'hospital',
    label: 'Hospital Referrals',
    icon: Stethoscope,
  },
  {
    id: 'accessibility',
    label: 'Accessibility Settings',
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
        className={`relative w-full min-h-[44px] flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left transition-all ${
          isActive
            ? 'bg-[#0B4F4A]/10 dark:bg-teal-400/15 text-[#0B4F4A] dark:text-teal-200 font-semibold'
            : 'text-slate-700 dark:text-slate-300 hover:bg-stone-100/90 dark:hover:bg-slate-800/70'
        }`}
      >
        {isActive && (
          <span
            aria-hidden="true"
            className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#0B4F4A] dark:bg-teal-400"
          />
        )}
        <span className="flex items-center gap-3 min-w-0">
          <Icon
            className={`w-4 h-4 shrink-0 ${
              isActive
                ? 'text-[#0B4F4A] dark:text-teal-300'
                : 'text-slate-500 dark:text-slate-400'
            }`}
            aria-hidden="true"
          />
          <span className="text-sm truncate">
            {item.label}
          </span>
        </span>
        {countText && (
          <span
            aria-label={
              item.id === 'driver'
                ? `${countText} pending requests`
                : `${countText} active rides`
            }
            className={`font-mono text-xs font-bold tabular-nums px-2 py-0.5 rounded-md shrink-0 ${
              isActive
                ? 'bg-[#0B4F4A] text-white dark:bg-teal-500 dark:text-slate-950'
                : 'bg-stone-100 dark:bg-slate-800 text-slate-700 dark:text-teal-300'
            }`}
          >
            {countText}
          </span>
        )}
      </button>
    );
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#FCFCFA] dark:bg-[#0F1720] border-r border-stone-200/90 dark:border-slate-800 w-[min(264px,88vw)] nia-surface">
      <div className="flex-1 overflow-y-auto">
        <header className="flex items-center justify-between px-5 py-4 border-b border-stone-200/70 dark:border-slate-800">
          <button
            type="button"
            onClick={() => handleSelect('overview')}
            className="text-left focus-visible:rounded-xl min-h-[44px] flex items-center"
            aria-label="Nia overview"
          >
            <NiaLogo size="sm" showTagline />
          </button>
          <button
            ref={closeMobileBtnRef}
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-2 min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-stone-100 dark:hover:bg-slate-800 rounded-xl"
            aria-label="Close navigation menu"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </header>

        <nav aria-label="Primary workspace navigation" className="p-3.5 space-y-5">
          <div className="space-y-0.5">
            <div className="px-3 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Mobility &amp; Places
            </div>
            {coreNavItems.map(renderNavItem)}
          </div>

          <div className="space-y-0.5 pt-3 border-t border-stone-200/70 dark:border-slate-800">
            <div className="px-3 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Partners &amp; Clinics
            </div>
            {partnerNavItems.map(renderNavItem)}
          </div>

          <div className="space-y-0.5 pt-3 border-t border-stone-200/70 dark:border-slate-800">
            {prefNavItems.map(renderNavItem)}
          </div>
        </nav>
      </div>

      <section
        aria-label="Voice announcements, emergency assistance, and account controls"
        className="p-3.5 border-t border-stone-200/80 dark:border-slate-800 bg-stone-50/70 dark:bg-slate-900/70 space-y-2 nia-surface"
      >
        <button
          type="button"
          role="switch"
          aria-checked={voiceAnnouncementsEnabled}
          onClick={onToggleVoiceAnnouncements}
          className="w-full min-h-[44px] flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-stone-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-stone-50 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 transition-colors"
        >
          <span className="inline-flex items-center gap-2 min-w-0">
            {voiceAnnouncementsEnabled ? (
              <Volume2 className="w-4 h-4 text-[#0B4F4A] dark:text-teal-300 shrink-0" aria-hidden="true" />
            ) : (
              <VolumeX className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" aria-hidden="true" />
            )}
            <span className="text-left">Voice Alerts</span>
          </span>
          <span
            className={`font-mono text-[11px] font-bold shrink-0 px-2 py-0.5 rounded-md ${
              voiceAnnouncementsEnabled
                ? 'bg-[#0B4F4A]/10 dark:bg-teal-950/70 text-[#0B4F4A] dark:text-teal-300'
                : 'bg-stone-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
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
          className="w-full min-h-[44px] flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-red-600/10 dark:bg-red-950/60 border border-red-300 dark:border-red-700 text-red-800 dark:text-red-200 text-xs font-bold hover:bg-red-700 hover:text-white dark:hover:bg-red-700 transition-colors text-center"
        >
          <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Emergency Assistance (SOS)</span>
        </button>

        <footer className="pt-2.5 border-t border-stone-200/80 dark:border-slate-800 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              {userAccount?.photoURL && !avatarError ? (
                <img
                  src={userAccount.photoURL}
                  alt={`${displayName} profile avatar`}
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarError(true)}
                  className="w-9 h-9 rounded-xl object-cover shrink-0 bg-stone-200 border border-stone-200 dark:border-slate-700"
                />
              ) : (
                <div
                  aria-hidden="true"
                  className="w-9 h-9 rounded-xl bg-[#0B4F4A] text-white flex items-center justify-center font-display text-xs font-bold shrink-0"
                >
                  {initials}
                </div>
              )}
              <div className="min-w-0">
                <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                  {displayName}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 nia-muted truncate">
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
              className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-xl border border-stone-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-stone-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-100 shrink-0 transition-colors"
              aria-label="Sign out of Nia"
              title="Sign out"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {userAccount?.role === 'driver' && (
            <div className="pt-1.5 border-t border-stone-200/70 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 nia-muted">
              Driver Status:{' '}
              <span
                className={
                  driverVerified
                    ? 'text-[#0B4F4A] dark:text-teal-300 font-semibold'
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
