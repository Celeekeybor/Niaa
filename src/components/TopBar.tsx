import React from 'react';
import { Menu, Plus, SlidersHorizontal } from 'lucide-react';
import { WorkspaceView } from '../types/nia';

interface TopBarProps {
  activeView: WorkspaceView;
  onOpenAccessibilitySettings: () => void;
  onQuickBook: () => void;
  onOpenMobileMenu: () => void;
}

const VIEW_BREADCRUMBS: Record<WorkspaceView, { section: string; page: string }> = {
  overview: { section: 'Nairobi Accessible Mobility', page: 'Overview & How Nia Works' },
  book: { section: 'Rider & Caregiver', page: 'Book Ride & Mobility Profile' },
  tracking: { section: 'Caregiver & Rider', page: 'Live Tracking, Messages & My Rides' },
  places: { section: 'Nairobi Directory', page: 'Accessible Places' },
  driver: { section: 'Operations', page: 'Driver Desk, Routes & Training' },
  employer: { section: 'B2B Compliance', page: 'Employer Quota & Commute Passes' },
  hospital: { section: 'Clinical Partnerships', page: 'Hospital Physio Referrals' },
  accessibility: { section: 'Preferences', page: 'Accessibility & Reading Settings' },
};

export const TopBar: React.FC<TopBarProps> = ({
  activeView,
  onOpenAccessibilitySettings,
  onQuickBook,
  onOpenMobileMenu,
}) => {
  const crumb = VIEW_BREADCRUMBS[activeView];
  const onA11yPage = activeView === 'accessibility';

  return (
    <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200/90 dark:border-slate-800 px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3 nia-surface">
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 -ml-1 min-w-[44px] min-h-[44px] shrink-0 flex items-center justify-center text-[#0F2942] dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" aria-hidden="true" />
        </button>
        <nav aria-label="Breadcrumb" className="min-w-0">
          <ol className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm min-w-0">
            <li className="text-xs font-medium text-slate-600 dark:text-slate-300 nia-muted hidden sm:inline">
              {crumb.section}
            </li>
            <li className="text-slate-400 dark:text-slate-500 hidden sm:inline" aria-hidden="true">
              /
            </li>
            <li
              aria-current="page"
              className="font-display font-bold text-base sm:text-sm text-[#0F2942] dark:text-white break-words"
            >
              {crumb.page}
            </li>
          </ol>
        </nav>
      </div>

      <nav
        aria-label="Quick workspace actions"
        className="flex flex-wrap items-center gap-2 shrink-0"
      >
        <button
          type="button"
          onClick={onOpenAccessibilitySettings}
          aria-current={onA11yPage ? 'page' : undefined}
          className={`inline-flex items-center gap-2 px-3.5 py-2 min-h-[44px] rounded-xl text-xs font-semibold border transition-colors shrink-0 ${
            onA11yPage
              ? 'bg-[#0F2942] text-white border-[#0F2942] dark:bg-teal-700 dark:border-teal-600'
              : 'bg-slate-50 dark:bg-slate-800/80 text-[#0F2942] dark:text-slate-100 border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Accessibility</span>
        </button>

        <button
          type="button"
          onClick={onQuickBook}
          className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-xl text-xs font-bold bg-[#C2410C] text-white hover:bg-[#9A3412] transition-colors shrink-0 shadow-xs"
        >
          <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Book Ride</span>
        </button>
      </nav>
    </header>
  );
};
