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
      className="bg-[#0F2942] text-white border-b border-slate-800/80 px-4 sm:px-6 lg:px-8 py-2"
    >
      <div className="max-w-7xl mx-auto flex flex-col xl:flex-row xl:items-center justify-between gap-2">
        <div className="flex items-start sm:items-center gap-2.5 min-w-0">
          <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-teal-500/20 text-teal-300 shrink-0">
            <Play className="w-3 h-3" aria-hidden="true" />
          </span>
          <div className="text-xs min-w-0 leading-snug">
            <span className="font-semibold text-teal-300">Guided Tour:</span>{' '}
            <span className="text-slate-100">{active.description}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <nav aria-label="Guided tour steps">
            <ol className="flex flex-wrap items-center gap-1 bg-slate-950/35 p-0.5 rounded-lg border border-slate-700/60">
              {DEMO_STEPS.map((item) => {
                const isCurrent = item.step === currentStep;
                return (
                  <li key={item.step}>
                    <button
                      type="button"
                      aria-current={isCurrent ? 'step' : undefined}
                      onClick={() => onSelectStep(item.step)}
                      className={`min-h-[44px] px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                        isCurrent
                          ? 'bg-teal-700 text-white shadow-xs'
                          : 'text-slate-200 hover:bg-slate-800/80 hover:text-white'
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
              className="min-h-[44px] inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-bold bg-white text-[#0F2942] hover:bg-slate-100 shrink-0 transition-colors"
            >
              <span>Next</span>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={onDismiss}
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center p-1.5 text-slate-300 hover:text-white hover:bg-slate-800/70 rounded-lg shrink-0 transition-colors"
            aria-label="Hide guided tour bar"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </aside>
  );
};
