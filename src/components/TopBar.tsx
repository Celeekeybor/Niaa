import React from 'react';
import { AudioLines, Menu, Plus, SlidersHorizontal } from 'lucide-react';
import { WorkspaceView } from '../types/nia';

interface TopBarProps {
  activeView: WorkspaceView;
  onOpenAccessibilitySettings: () => void;
  onQuickBook: () => void;
  onOpenMobileMenu: () => void;
  voiceBarVisible: boolean;
  voiceActive: boolean;
  onToggleVoiceBar: () => void;
}

const VIEW_TITLES: Record<WorkspaceView, string> = {
  overview: 'Overview',
  book: 'Book Ride & Mobility Profile',
  tracking: 'Live Tracking & My Rides',
  places: 'Accessible Places',
  driver: 'Driver & Partner Desk',
  employer: 'Employer Quota Portal',
  hospital: 'Hospital Referrals',
  accessibility: 'Accessibility Settings',
};

export const TopBar: React.FC<TopBarProps> = ({
  activeView,
  onOpenAccessibilitySettings,
  onQuickBook,
  onOpenMobileMenu,
  voiceBarVisible,
  voiceActive,
  onToggleVoiceBar,
}) => {
  const pageTitle = VIEW_TITLES[activeView];
  const onA11yPage = activeView === 'accessibility';

  return (
    <header className="sticky top-0 z-30 bg-[#F6F5F0]/88 dark:bg-[#0B1117]/88 backdrop-blur-md border-b border-stone-200/90 dark:border-slate-800/90 px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5 min-w-0 flex-1">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 -ml-1 min-w-[44px] min-h-[44px] shrink-0 flex items-center justify-center text-[#111827] dark:text-slate-100 hover:bg-stone-200/70 dark:hover:bg-slate-800 rounded-xl transition-colors"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" aria-hidden="true" />
        </button>
        <div
          aria-current="page"
          className="font-display font-bold text-base sm:text-lg text-[#111827] dark:text-white tracking-tight truncate"
        >
          {pageTitle}
        </div>
      </div>

      <nav
        aria-label="Quick workspace actions"
        className="flex items-center gap-2 shrink-0"
      >
        <button
          type="button"
          onClick={onToggleVoiceBar}
          aria-expanded={voiceBarVisible}
          aria-label={voiceBarVisible ? 'Hide Voice Guide and Voice Commands bar' : 'Show Voice Guide and Voice Commands bar'}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
            voiceActive || voiceBarVisible
              ? 'bg-[#0B4F4A] text-white border-[#0B4F4A] dark:bg-teal-700 dark:border-teal-500 shadow-xs'
              : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border-stone-300/90 dark:border-slate-700 hover:bg-stone-50 dark:hover:bg-slate-700'
          }`}
        >
          <AudioLines className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline">Voice</span>
        </button>

        <button
          type="button"
          onClick={onOpenAccessibilitySettings}
          aria-current={onA11yPage ? 'page' : undefined}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
            onA11yPage
              ? 'bg-[#0B4F4A] text-white border-[#0B4F4A] dark:bg-teal-700 dark:border-teal-600 shadow-xs'
              : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border-stone-300/90 dark:border-slate-700 hover:bg-stone-50 dark:hover:bg-slate-700'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="hidden md:inline">Accessibility</span>
        </button>

        <button
          type="button"
          onClick={onQuickBook}
          className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-xl text-xs font-bold bg-[#C84B14] text-white hover:bg-[#A53B0C] transition-colors whitespace-nowrap shrink-0 shadow-xs"
        >
          <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Book Ride</span>
        </button>
      </nav>
    </header>
  );
};


