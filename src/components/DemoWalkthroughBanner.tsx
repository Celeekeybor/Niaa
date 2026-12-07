import React from 'react';
import { ChevronRight, Play, X } from 'lucide-react';

interface DemoWalkthroughBannerProps {
  currentStep: number;
  onSelectStep: (step: number) => void;
  onDismiss: () => void;
}

const DEMO_STEPS = [
  {
    step: 1,
    shortLabel: '1. Profile',
    description: 'Caregiver Grace selects Mama Esther Njeri’s saved power-wheelchair profile.',
  },
  {
    step: 2,
    shortLabel: '2. Schedule',
    description: 'Schedule a recurring Tue & Thu physio ride to The Nairobi Hospital.',
  },
  {
    step: 3,
    shortLabel: '3. Driver',
    description: 'Verified driver David accepts the request with all mobility needs attached.',
  },
  {
    step: 4,
    shortLabel: '4. Live Alert',
    description: 'Caregiver follows live route tracking and receives arrival & drop-off alerts.',
  },
  {
    step: 5,
    shortLabel: '5. Employer',
    description: 'View Employer Commute Passes supporting Kenya’s 5% PWD Act 2025 quota.',
  },
];

export const DemoWalkthroughBanner: React.FC<DemoWalkthroughBannerProps> = ({
  currentStep,
  onSelectStep,
  onDismiss,
}) => {
  const active = DEMO_STEPS.find((s) => s.step === currentStep) ?? DEMO_STEPS[0];

  return (
    <aside
      aria-label="Guided platform tour"
      className="bg-[#083D39] text-white border-b border-emerald-950/60 px-4 sm:px-6 lg:px-8 py-2.5"
    >
      <div className="max-w-7xl mx-auto flex flex-col xl:flex-row xl:items-center justify-between gap-2">
        <div className="flex items-start sm:items-center gap-2.5 min-w-0">
          <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-white/15 text-teal-200 shrink-0">
            <Play className="w-3 h-3" aria-hidden="true" />
          </span>
          <div className="text-xs min-w-0 leading-snug">
            <span className="font-semibold text-teal-200">Guided Tour:</span>{' '}
            <span className="text-teal-50">{active.description}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <nav aria-label="Guided tour steps">
            <ol className="flex flex-wrap items-center gap-1 bg-black/20 p-1 rounded-xl border border-white/10">
              {DEMO_STEPS.map((item) => {
                const isCurrent = item.step === currentStep;
                return (
                  <li key={item.step}>
                    <button
                      type="button"
                      aria-current={isCurrent ? 'step' : undefined}
                      onClick={() => onSelectStep(item.step)}
                      className={`min-h-[44px] px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                        isCurrent
                          ? 'bg-[#C84B14] text-white shadow-xs'
                          : 'text-teal-100 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      {item.shortLabel}
                    </button>
                  </li>
                );
              })}
            </ol>
          </nav>
          {currentStep < 5 && (
            <button
              type="button"
              onClick={() => onSelectStep(currentStep + 1)}
              className="min-h-[44px] inline-flex items-center gap-1 px-3 py-1 rounded-xl text-xs font-bold bg-white text-[#0B4F4A] hover:bg-teal-50 shrink-0 transition-colors"
            >
              <span>Next</span>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={onDismiss}
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center p-1.5 text-teal-100 hover:text-white hover:bg-white/10 rounded-xl shrink-0 transition-colors"
            aria-label="Hide guided tour bar"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </aside>
  );
};
