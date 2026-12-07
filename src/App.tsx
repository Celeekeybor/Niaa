import { useCallback, useEffect, useRef, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import { Ear, X } from 'lucide-react';
import {
  AccessibilitySettings,
  AccessiblePlace,
  CaregiverAlert,
  DisabilityCategory,
  EmployeeCommutePass,
  HospitalReferral,
  MobilityProfile,
  NeedsRating,
  NiaUserAccount,
  PlaceAttributes,
  RideRequest,
  RideStatus,
  TrainingModule,
  TripRating,
  UserRole,
  WorkspaceView,
} from './types/nia';
import {
  INITIAL_EMPLOYER_PASSES,
  INITIAL_HOSPITAL_REFERRALS,
  INITIAL_MOBILITY_PROFILES,
  INITIAL_PLACES,
  INITIAL_RIDES,
  INITIAL_TRAINING_MODULES,
  NAIROBI_CORRIDORS,
  TRANSPORT_PARTNERS,
} from './data/mockNairobiData';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { DemoWalkthroughBanner } from './components/DemoWalkthroughBanner';
import { OverviewView } from './components/OverviewView';
import {
  BookAndProfileView,
  BookAndProfileViewHandle,
} from './components/BookAndProfileView';
import { TrackingAndRidesView } from './components/TrackingAndRidesView';
import { AccessiblePlacesView } from './components/AccessiblePlacesView';
import { DriverPartnerView } from './components/DriverPartnerView';
import { EmployerView } from './components/EmployerView';
import { HospitalReferralView } from './components/HospitalReferralView';
import { AccessibilitySettingsView } from './components/AccessibilitySettingsView';
import { EmergencyModal } from './components/EmergencyModal';
import { SharedTripPublicView } from './components/SharedTripPublicView';
import { VoiceGuideBar } from './components/VoiceGuideBar';
import { MicPermissionExplainModal } from './components/VoiceCommandModals';
import { AuthGate } from './components/AuthGate';
import { NiaLogo } from './components/NiaLogo';
import { auth, googleProvider } from './firebase';
import {
  AccountRegistrationInput,
  fetchNiaUserAccount,
  saveNiaUserAccount,
} from './services/userAccountService';
import {
  isCurrentlySpeaking,
  isSpeechSupported,
  isTextInputFocused,
  speakWithBrowserVoice,
  stopBrowserSpeech,
  subscribeSpeechState,
} from './utils/voiceSpeech';
import {
  analyzeVoiceTranscript,
  BookingProfileFocusMode,
  BrowserSpeechRecognition,
  DictationTargetField,
  getSpeechRecognitionConstructor,
  getVoiceGuidePrompt,
  inspectFocusedField,
  VOICE_GUIDE_HELP_TEXT,
  VoiceCommandOption,
  VoiceGuideCommand,
  VoiceGuidePrompt,
  VoiceSessionState,
} from './utils/voiceGuide';

const RIDES_STORAGE_KEY = 'nia_shared_rides_v1';
const A11Y_STORAGE_KEY = 'nia_a11y_settings_v1';
const VOICE_STORAGE_KEY = 'nia_voice_enabled_v1';

const SAFE_VOICE_VIEW_ORDER: WorkspaceView[] = [
  'overview',
  'book',
  'tracking',
  'places',
  'driver',
  'employer',
  'hospital',
  'accessibility',
];

const DEFAULT_A11Y_SETTINGS: AccessibilitySettings = {
  textScale: 'standard',
  highContrast: false,
  darkMode: false,
  reducedMotion: false,
  largeButtons: false,
  dyslexiaFont: false,
  simplifiedReading: false,
  increasedSpacing: false,
  visualCaptionsAndTextPref: false,
  voiceGuideEnabled: false,
};

const VIEW_PAGE_TITLES: Record<WorkspaceView, string> = {
  overview: 'Overview & How Nia Works — Nia Accessible Mobility',
  book: 'Book a Ride & Mobility Profiles — Nia Accessible Mobility',
  tracking: 'Live Tracking, Text Messages & My Rides — Nia Accessible Mobility',
  places: 'Accessible Places Directory (Nairobi) — Nia Accessible Mobility',
  driver: 'Driver, Accessible Routes & Training — Nia Accessible Mobility',
  employer: 'Employer Quota & Commute Passes — Nia Accessible Mobility',
  hospital: 'Hospital & Physio Referrals — Nia Accessible Mobility',
  accessibility: 'Accessibility & Reading Settings — Nia Accessible Mobility',
};

function loadInitialRides(): RideRequest[] {
  try {
    const raw = window.localStorage.getItem(RIDES_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as RideRequest[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return INITIAL_RIDES;
}

function loadInitialA11ySettings(): AccessibilitySettings {
  try {
    const raw = window.localStorage.getItem(A11Y_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AccessibilitySettings>;
      return {
        ...DEFAULT_A11Y_SETTINGS,
        ...parsed,
      };
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_A11Y_SETTINGS;
}

function loadInitialVoiceEnabled(): boolean {
  try {
    const raw = window.localStorage.getItem(VOICE_STORAGE_KEY);
    if (raw === 'true') return true;
    if (raw === 'false') return false;
  } catch {
    // ignore storage errors
  }
  return true;
}

export interface ManagedFocusEntry {
  key: string;
  trigger: HTMLElement | null;
  fallback: HTMLElement | null;
}

export function isManagedFocusElementUsable(
  element: HTMLElement | null | undefined
): element is HTMLElement {
  if (!element || typeof document === 'undefined') return false;
  if (!element.isConnected) return false;
  if ('disabled' in element && Boolean((element as HTMLButtonElement).disabled)) {
    return false;
  }
  if (element.closest('[hidden], [aria-hidden="true"]')) {
    return false;
  }
  if (
    typeof window !== 'undefined' &&
    typeof window.getComputedStyle === 'function'
  ) {
    let current: HTMLElement | null = element;
    while (current && current !== document.documentElement) {
      const style = window.getComputedStyle(current);
      if (style.display === 'none' || style.visibility === 'hidden') {
        return false;
      }
      current = current.parentElement;
    }
  }
  return true;
}

export function resolveManagedFocusTarget(
  entry: Pick<ManagedFocusEntry, 'trigger' | 'fallback'> | null | undefined,
  explicitFallback?: HTMLElement | null
): HTMLElement | null {
  if (entry?.trigger && isManagedFocusElementUsable(entry.trigger)) {
    return entry.trigger;
  }
  if (entry?.fallback && isManagedFocusElementUsable(entry.fallback)) {
    return entry.fallback;
  }
  if (explicitFallback && isManagedFocusElementUsable(explicitFallback)) {
    return explicitFallback;
  }
  if (typeof document !== 'undefined') {
    const main = document.getElementById('main-content');
    if (main instanceof HTMLElement && isManagedFocusElementUsable(main)) {
      return main;
    }
  }
  return null;
}

export function useManagedFocus(
  defaultFallbackRef: React.RefObject<HTMLElement | null>
) {
  const lastFocusedElementRef = useRef<HTMLElement | null>(null);
  const lastOutsideDialogFocusRef = useRef<HTMLElement | null>(null);
  const focusStackRef = useRef<ManagedFocusEntry[]>([]);
  const pendingFrameRef = useRef<number | null>(null);

  useEffect(() => {
    const handleFocusIn = (event: FocusEvent) => {
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;
      if (target === document.body || target === document.documentElement) return;
      if (target.id === 'main-content') return;
      if (target.closest('[role="dialog"]')) return;
      lastOutsideDialogFocusRef.current = target;
    };

    document.addEventListener('focusin', handleFocusIn, true);
    return () => {
      document.removeEventListener('focusin', handleFocusIn, true);
      if (pendingFrameRef.current !== null) {
        window.cancelAnimationFrame(pendingFrameRef.current);
      }
    };
  }, []);

  const cancelPendingFocus = useCallback(() => {
    if (pendingFrameRef.current !== null) {
      window.cancelAnimationFrame(pendingFrameRef.current);
      pendingFrameRef.current = null;
    }
  }, []);

  const scheduleFocus = useCallback(
    (resolveTarget: () => HTMLElement | null, sync = false) => {
      cancelPendingFocus();
      const applyFocus = () => {
        pendingFrameRef.current = null;
        const target = resolveTarget();
        if (target && isManagedFocusElementUsable(target)) {
          target.focus();
        }
      };

      if (sync) {
        applyFocus();
      } else {
        pendingFrameRef.current = window.requestAnimationFrame(applyFocus);
      }
    },
    [cancelPendingFocus]
  );

  const captureFocus = useCallback(
    (
      key: string,
      options?: {
        trigger?: HTMLElement | null;
        fallback?: HTMLElement | null;
      }
    ) => {
      const active =
        options?.trigger ??
        (typeof document !== 'undefined' &&
        document.activeElement instanceof HTMLElement &&
        document.activeElement !== document.body &&
        document.activeElement !== document.documentElement
          ? document.activeElement
          : null);

      const resolvedTrigger =
        active && active.closest('[aria-label="Mobile navigation drawer"]')
          ? lastOutsideDialogFocusRef.current ?? active
          : active ?? lastOutsideDialogFocusRef.current;

      const fallback = options?.fallback ?? defaultFallbackRef.current;

      if (resolvedTrigger) {
        lastFocusedElementRef.current = resolvedTrigger;
      }

      const nextEntry: ManagedFocusEntry = {
        key,
        trigger: resolvedTrigger ?? null,
        fallback: fallback ?? null,
      };

      focusStackRef.current = [
        ...focusStackRef.current.filter((entry) => entry.key !== key),
        nextEntry,
      ];

      return nextEntry;
    },
    [defaultFallbackRef]
  );

  const restoreFocus = useCallback(
    (
      key: string,
      options?: {
        fallback?: HTMLElement | null;
        sync?: boolean;
      }
    ): HTMLElement | null => {
      const idx = focusStackRef.current.findIndex((entry) => entry.key === key);
      const entry =
        idx >= 0
          ? focusStackRef.current.splice(idx, 1)[0]
          : {
              key,
              trigger: lastFocusedElementRef.current,
              fallback: defaultFallbackRef.current,
            };

      const explicitFallback = options?.fallback ?? defaultFallbackRef.current;
      const previewTarget = resolveManagedFocusTarget(entry, explicitFallback);

      scheduleFocus(
        () => resolveManagedFocusTarget(entry, explicitFallback),
        Boolean(options?.sync)
      );

      return previewTarget;
    },
    [defaultFallbackRef, scheduleFocus]
  );

  const transitionFocusTo = useCallback(
    (
      resolveTarget: HTMLElement | (() => HTMLElement | null) | null,
      captureKey?: string
    ) => {
      if (captureKey) {
        captureFocus(captureKey);
      }
      scheduleFocus(() =>
        typeof resolveTarget === 'function' ? resolveTarget() : resolveTarget
      );
    },
    [captureFocus, scheduleFocus]
  );

  const getLastFocusedElement = useCallback(() => {
    const top = focusStackRef.current[focusStackRef.current.length - 1];
    return top?.trigger ?? lastFocusedElementRef.current;
  }, []);

  return {
    lastFocusedElementRef,
    captureFocus,
    restoreFocus,
    transitionFocusTo,
    getLastFocusedElement,
  };
}

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [userAccount, setUserAccount] = useState<NiaUserAccount | null>(null);
  const [authActionBusy, setAuthActionBusy] = useState(false);
  const [authActionError, setAuthActionError] = useState<string | null>(null);
  const pendingSignupInputRef = useRef<AccountRegistrationInput | null>(null);
  const authSyncLockRef = useRef(false);
  const syncedUidRef = useRef<string | null>(null);

  const [activeView, setActiveView] = useState<WorkspaceView>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [a11ySettings, setA11ySettings] = useState<AccessibilitySettings>(
    loadInitialA11ySettings
  );
  const [emergencyModalOpen, setEmergencyModalOpen] = useState(false);
  const [voiceAnnouncementsEnabled, setVoiceAnnouncementsEnabled] = useState<boolean>(
    loadInitialVoiceEnabled
  );
  const voiceEnabledRef = useRef<boolean>(voiceAnnouncementsEnabled);
  voiceEnabledRef.current = voiceAnnouncementsEnabled;
  const [liveAnnouncement, setLiveAnnouncement] = useState<string>('');
  const [bookingStep, setBookingStep] = useState<number>(1);
  const [profileFocusMode, setProfileFocusMode] =
    useState<BookingProfileFocusMode>(null);
  const [voiceSessionState, setVoiceSessionState] =
    useState<VoiceSessionState>('idle');
  const [voiceCommandStatus, setVoiceCommandStatus] = useState<string | null>(
    null
  );
  const [lastTranscript, setLastTranscript] = useState<string | null>(null);
  const [ambiguousChoice, setAmbiguousChoice] = useState<{
    transcript: string;
    candidates: VoiceCommandOption[];
  } | null>(null);
  const [micExplainModalOpen, setMicExplainModalOpen] = useState(false);
  const [dictationTarget, setDictationTarget] = useState<{
    field: DictationTargetField;
    label: string;
  } | null>(null);
  const [trackingCancelRequestSeq, setTrackingCancelRequestSeq] = useState(0);
  const [trackingCancelDismissSeq, setTrackingCancelDismissSeq] = useState(0);
  const [hasPendingBookAction, setHasPendingBookAction] = useState(false);
  const [bookUnconfirmedVoiceModalOpen, setBookUnconfirmedVoiceModalOpen] =
    useState(false);
  const [trackingVoiceCancelPending, setTrackingVoiceCancelPending] =
    useState(false);
  const dictationTargetRef = useRef<{
    field: DictationTargetField;
    label: string;
  } | null>(null);
  dictationTargetRef.current = dictationTarget;
  const pendingDictationFieldAfterPermissionRef = useRef<{
    field: DictationTargetField;
    label: string;
  } | null>(null);
  const bookViewRef = useRef<BookAndProfileViewHandle | null>(null);
  const pendingBookActionRef = useRef<(() => void) | null>(null);
  const commandGenerationRef = useRef<number>(0);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const inactivityTimerRef = useRef<number | null>(null);
  const stopReasonSetRef = useRef<boolean>(false);
  const lastTtsEndedAtRef = useRef<number>(0);
  const lastSpokenVoiceGuideIdRef = useRef<string | null>(null);
  const voiceGuidePromptRef = useRef<VoiceGuidePrompt>({
    id: 'view-overview',
    sectionLabel: 'Dashboard Overview',
    instruction: '',
  });
  const handleExecuteVoiceCommandRef = useRef<
    (command: VoiceGuideCommand) => void
  >(() => {});
  const handleDictationCaptureRef = useRef<
    (targetField: DictationTargetField, spokenText: string) => void
  >(() => {});
  const mainContentRef = useRef<HTMLElement | null>(null);
  const lastFocusedViewRef = useRef<WorkspaceView | null>(null);
  const lastShareTokenRef = useRef<string | null>(null);
  const managedFocus = useManagedFocus(mainContentRef);

  const navigateToView = useCallback(
    (nextView: WorkspaceView) => {
      managedFocus.captureFocus('view-transition', {
        fallback: mainContentRef.current,
      });
      if (nextView !== 'book') {
        setProfileFocusMode(null);
      } else if (activeView !== 'book') {
        setBookingStep(1);
      }
      setActiveView(nextView);
    },
    [activeView, managedFocus]
  );

  const handleOpenEmergencyModal = useCallback(() => {
    managedFocus.captureFocus('emergency-modal', {
      fallback: mainContentRef.current,
    });
    setEmergencyModalOpen(true);
  }, [managedFocus]);

  const handleCloseEmergencyModal = useCallback(() => {
    setEmergencyModalOpen(false);
  }, []);

  const handleRestoreEmergencyModalFocus = useCallback(() => {
    managedFocus.restoreFocus('emergency-modal', {
      fallback: mainContentRef.current,
    });
  }, [managedFocus]);

  const handleOpenMobileMenu = useCallback(() => {
    managedFocus.captureFocus('mobile-menu', {
      fallback: mainContentRef.current,
    });
    setMobileMenuOpen(true);
  }, [managedFocus]);

  const handleCloseMobileMenu = useCallback(() => {
    setMobileMenuOpen(false);
  }, []);

  const announceUpdate = useCallback(
    (message: string, options?: { skipVoice?: boolean }) => {
      setLiveAnnouncement(message);
      if (voiceEnabledRef.current && !options?.skipVoice) {
        speakWithBrowserVoice(message);
      }
    },
    []
  );

  const handleUpdateA11ySettings = useCallback(
    (patch: Partial<AccessibilitySettings>) => {
      setA11ySettings((prev) => ({ ...prev, ...patch }));

      const announcements: string[] = [];
      if (patch.textScale !== undefined) {
        const label =
          patch.textScale === 'standard'
            ? 'standard 100 percent'
            : patch.textScale === 'large'
            ? 'large 115 percent'
            : 'extra large 130 percent';
        announcements.push(`Text size set to ${label}.`);
      }
      if (patch.highContrast !== undefined) {
        announcements.push(
          `High-contrast mode ${patch.highContrast ? 'enabled' : 'disabled'}.`
        );
      }
      if (patch.darkMode !== undefined) {
        announcements.push(
          patch.darkMode ? 'Dark mode enabled.' : 'Light mode enabled.'
        );
      }
      if (patch.reducedMotion !== undefined) {
        announcements.push(
          `Reduced motion ${patch.reducedMotion ? 'enabled' : 'disabled'}.`
        );
      }
      if (patch.largeButtons !== undefined) {
        announcements.push(
          `Larger buttons ${patch.largeButtons ? 'enabled' : 'disabled'}.`
        );
      }
      if (patch.dyslexiaFont !== undefined) {
        announcements.push(
          `Dyslexia-friendly font ${patch.dyslexiaFont ? 'enabled' : 'disabled'}.`
        );
      }
      if (patch.simplifiedReading !== undefined) {
        announcements.push(
          `Simplified reading mode ${patch.simplifiedReading ? 'enabled' : 'disabled'}.`
        );
      }
      if (patch.increasedSpacing !== undefined) {
        announcements.push(
          `Increased line and letter spacing ${patch.increasedSpacing ? 'enabled' : 'disabled'}.`
        );
      }
      if (patch.visualCaptionsAndTextPref !== undefined) {
        announcements.push(
          `Visual captions and text-only priority ${
            patch.visualCaptionsAndTextPref ? 'enabled' : 'disabled'
          }.`
        );
      }
      if (patch.voiceGuideEnabled !== undefined) {
        if (patch.voiceGuideEnabled) {
          lastSpokenVoiceGuideIdRef.current = voiceGuidePromptRef.current.id;
          if (isSpeechSupported()) {
            speakWithBrowserVoice(voiceGuidePromptRef.current.instruction);
          }
        } else {
          lastSpokenVoiceGuideIdRef.current = null;
          stopBrowserSpeech();
        }
        if (announcements.length === 0) {
          setLiveAnnouncement(
            patch.voiceGuideEnabled
              ? 'Nia Voice Guide enabled. Short spoken instructions will play for sections and booking steps.'
              : 'Nia Voice Guide disabled. Written step instructions remain visible.'
          );
          return;
        }
      }

      if (announcements.length > 0) {
        announceUpdate(announcements.join(' '));
      }
    },
    [announceUpdate]
  );

  const handleResetA11ySettings = useCallback(() => {
    commandGenerationRef.current += 1;
    lastSpokenVoiceGuideIdRef.current = null;
    stopBrowserSpeech();
    if (inactivityTimerRef.current !== null) {
      window.clearTimeout(inactivityTimerRef.current);
      inactivityTimerRef.current = null;
    }
    if (recognitionRef.current) {
      stopReasonSetRef.current = true;
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore cleanup error
      }
      recognitionRef.current = null;
    }
    pendingDictationFieldAfterPermissionRef.current = null;
    pendingBookActionRef.current = null;
    setHasPendingBookAction(false);
    setMicExplainModalOpen(false);
    setVoiceSessionState('idle');
    setDictationTarget(null);
    setAmbiguousChoice(null);
    bookViewRef.current?.dismissUnconfirmedVoiceModals();
    setBookUnconfirmedVoiceModalOpen(false);
    if (trackingVoiceCancelPending) {
      setTrackingCancelDismissSeq((s) => s + 1);
      setTrackingVoiceCancelPending(false);
    }
    setA11ySettings(DEFAULT_A11Y_SETTINGS);
    announceUpdate('Accessibility settings reset to standard defaults.');
  }, [announceUpdate, trackingVoiceCancelPending]);

  const handleToggleVoiceAnnouncements = () => {
    const next = !voiceEnabledRef.current;
    voiceEnabledRef.current = next;
    setVoiceAnnouncementsEnabled(next);
    try {
      window.localStorage.setItem(VOICE_STORAGE_KEY, String(next));
    } catch {
      // ignore storage errors
    }

    if (next) {
      const msg =
        'Voice announcements enabled. Ride updates and setting changes will be spoken aloud.';
      setLiveAnnouncement(msg);
      speakWithBrowserVoice(msg);
    } else {
      stopBrowserSpeech();
      setLiveAnnouncement(
        'Voice announcements disabled. Written captions remain visible.'
      );
    }
  };

  // Demo flow guide state (opt-in so workspace opens clean)
  const [showDemoBanner, setShowDemoBanner] = useState(false);
  const [showVoiceBar, setShowVoiceBar] = useState(false);
  const [demoStep, setDemoStep] = useState(1);

  // Core shared application state
  const [profiles, setProfiles] = useState<MobilityProfile[]>(
    INITIAL_MOBILITY_PROFILES
  );
  const [selectedProfileId, setSelectedProfileId] =
    useState<string>('prof-esther');
  const selectedProfile = profiles.find((p) => p.id === selectedProfileId);
  const voiceGuidePrompt = getVoiceGuidePrompt({
    activeView,
    bookingStep,
    profileFocusMode: activeView === 'book' ? profileFocusMode : null,
    emergencyOpen: emergencyModalOpen,
    riderName: selectedProfile?.name,
  });
  voiceGuidePromptRef.current = voiceGuidePrompt;

  const handleToggleVoiceGuide = useCallback(() => {
    handleUpdateA11ySettings({
      voiceGuideEnabled: !a11ySettings.voiceGuideEnabled,
    });
  }, [a11ySettings.voiceGuideEnabled, handleUpdateA11ySettings]);

  const handleRepeatVoiceGuide = useCallback(() => {
    const currentPrompt = voiceGuidePromptRef.current;
    if (!isSpeechSupported()) {
      setLiveAnnouncement(currentPrompt.instruction);
      return;
    }
    speakWithBrowserVoice(currentPrompt.instruction);
  }, []);

  const handleStopVoiceGuide = useCallback(() => {
    stopBrowserSpeech();
  }, []);

  const handleShowVoiceGuideHelp = useCallback(() => {
    if (a11ySettings.voiceGuideEnabled && isSpeechSupported()) {
      speakWithBrowserVoice(VOICE_GUIDE_HELP_TEXT);
    }
  }, [a11ySettings.voiceGuideEnabled]);

  const clearInactivityTimer = useCallback(() => {
    if (inactivityTimerRef.current !== null) {
      window.clearTimeout(inactivityTimerRef.current);
      inactivityTimerRef.current = null;
    }
  }, []);

  const stopVoiceCommandSession = useCallback(
    (
      statusMessage?: string,
      nextState: VoiceSessionState = 'idle'
    ) => {
      clearInactivityTimer();
      stopReasonSetRef.current = true;
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore stop error
        }
        recognitionRef.current = null;
      }
      dictationTargetRef.current = null;
      setDictationTarget(null);
      setVoiceSessionState(nextState);
      if (statusMessage) {
        setVoiceCommandStatus(statusMessage);
      }
    },
    [clearInactivityTimer]
  );

  const scheduleInactivityTimeout = useCallback(() => {
    clearInactivityTimer();
    inactivityTimerRef.current = window.setTimeout(() => {
      stopVoiceCommandSession(
        'Voice commands stopped automatically after 90 seconds of inactivity to keep the microphone private.',
        'idle'
      );
    }, 90000);
  }, [clearInactivityTimer, stopVoiceCommandSession]);

  const hasPendingVoiceCommand = Boolean(
    ambiguousChoice ||
      micExplainModalOpen ||
      dictationTarget ||
      voiceSessionState === 'requesting_permission' ||
      voiceSessionState === 'processing' ||
      voiceSessionState === 'needs_confirmation' ||
      hasPendingBookAction ||
      bookUnconfirmedVoiceModalOpen ||
      trackingVoiceCancelPending
  );

  const clearPendingVoiceCommand = useCallback(
    (fromVoicePhrase: boolean): boolean => {
      commandGenerationRef.current += 1;

      const hadPending = Boolean(
        ambiguousChoice ||
          micExplainModalOpen ||
          dictationTargetRef.current ||
          pendingDictationFieldAfterPermissionRef.current ||
          pendingBookActionRef.current ||
          hasPendingBookAction ||
          bookUnconfirmedVoiceModalOpen ||
          trackingVoiceCancelPending ||
          voiceSessionState === 'requesting_permission' ||
          voiceSessionState === 'processing' ||
          voiceSessionState === 'needs_confirmation'
      );

      pendingDictationFieldAfterPermissionRef.current = null;
      pendingBookActionRef.current = null;
      dictationTargetRef.current = null;
      setHasPendingBookAction(false);
      setMicExplainModalOpen(false);
      setDictationTarget(null);
      setAmbiguousChoice(null);

      if (bookViewRef.current?.dismissUnconfirmedVoiceModals()) {
        setBookUnconfirmedVoiceModalOpen(false);
      }
      if (trackingVoiceCancelPending) {
        setTrackingCancelDismissSeq((s) => s + 1);
        setTrackingVoiceCancelPending(false);
      }

      if (!hadPending) {
        if (fromVoicePhrase) {
          setVoiceSessionState(recognitionRef.current ? 'listening' : 'idle');
          setVoiceCommandStatus(
            'Heard "Cancel command", but no pending voice command is waiting right now.'
          );
        }
        return false;
      }

      setLastTranscript(null);
      setVoiceSessionState(recognitionRef.current ? 'listening' : 'idle');
      setVoiceCommandStatus(
        fromVoicePhrase
          ? 'Heard "Cancel command". Pending voice command cancelled; no booking or form changes were made.'
          : recognitionRef.current
          ? 'Pending voice command cancelled. No booking or form changes were made. Microphone is still listening.'
          : 'Pending voice command cancelled. No booking or form changes were made.'
      );
      return true;
    },
    [
      ambiguousChoice,
      bookUnconfirmedVoiceModalOpen,
      hasPendingBookAction,
      micExplainModalOpen,
      trackingVoiceCancelPending,
      voiceSessionState,
    ]
  );

  const handleCancelPendingCommand = useCallback(() => {
    clearPendingVoiceCommand(false);
  }, [clearPendingVoiceCommand]);

  useEffect(() => {
    if (
      voiceSessionState === 'needs_confirmation' &&
      !ambiguousChoice &&
      !bookUnconfirmedVoiceModalOpen &&
      !trackingVoiceCancelPending &&
      !hasPendingBookAction
    ) {
      setVoiceSessionState(recognitionRef.current ? 'listening' : 'idle');
    }
  }, [
    ambiguousChoice,
    bookUnconfirmedVoiceModalOpen,
    hasPendingBookAction,
    trackingVoiceCancelPending,
    voiceSessionState,
  ]);

  const runOnBookView = useCallback(
    (action: () => void) => {
      if (activeView === 'book' && bookViewRef.current) {
        action();
      } else {
        const scheduledGeneration = commandGenerationRef.current;
        setHasPendingBookAction(true);
        pendingBookActionRef.current = () => {
          if (commandGenerationRef.current !== scheduledGeneration) return;
          action();
        };
        navigateToView('book');
      }
    },
    [activeView, navigateToView]
  );

  useEffect(() => {
    if (
      activeView === 'book' &&
      pendingBookActionRef.current &&
      bookViewRef.current
    ) {
      const action = pendingBookActionRef.current;
      pendingBookActionRef.current = null;
      setHasPendingBookAction(false);
      action();
    }
  }, [activeView]);

  const handleDictationCapture = useCallback(
    (targetField: DictationTargetField, spokenText: string) => {
      setDictationTarget(null);
      setVoiceSessionState('needs_confirmation');
      setVoiceCommandStatus(
        'Dictated text captured. Review and edit it in the dialog before applying.'
      );
      runOnBookView(() => {
        bookViewRef.current?.presentDictationReview(targetField, spokenText);
      });
    },
    [runOnBookView]
  );

  handleDictationCaptureRef.current = handleDictationCapture;

  const handleExecuteVoiceCommand = useCallback(
    (command: VoiceGuideCommand) => {
      if (command === 'cancel_command') {
        clearPendingVoiceCommand(true);
        return;
      }

      setAmbiguousChoice(null);
      const returnToListeningIfActive = (msg: string, state: VoiceSessionState = 'success') => {
        setVoiceCommandStatus(msg);
        setVoiceSessionState(recognitionRef.current ? 'listening' : state);
      };

      switch (command) {
        case 'stop_speaking':
          stopBrowserSpeech();
          returnToListeningIfActive('Heard "Stop speaking". Spoken output stopped.');
          return;
        case 'stop_listening':
          stopVoiceCommandSession('Microphone listening stopped.', 'idle');
          return;
        case 'repeat':
          if (isSpeechSupported()) {
            speakWithBrowserVoice(voiceGuidePromptRef.current.instruction);
          }
          returnToListeningIfActive(
            `Repeated instructions for ${voiceGuidePromptRef.current.sectionLabel}.`
          );
          return;
        case 'help':
          if (!isCurrentlySpeaking() && isSpeechSupported() && a11ySettings.voiceGuideEnabled) {
            speakWithBrowserVoice(VOICE_GUIDE_HELP_TEXT);
          }
          returnToListeningIfActive(
            'Available commands: Go to dashboard, Open my profile, Open ride booking, Open my rides, Open accessible places, Open accessibility settings, Next step, Go back, Go to pickup, Go to destination, Go to scheduling, Go to vehicle selection, Review my booking, Read this field, Clear this field, Confirm my booking, Cancel booking, Cancel command, Stop speaking, Stop listening.'
          );
          return;
        case 'read_field': {
          const info = inspectFocusedField();
          if (!info) {
            returnToListeningIfActive(
              'No form field is focused right now. Move keyboard focus to a field and say "Read this field".'
            );
            return;
          }
          const summary = `Field "${info.label}": ${info.value}.`;
          if (
            !isCurrentlySpeaking() &&
            isSpeechSupported() &&
            (a11ySettings.voiceGuideEnabled || voiceAnnouncementsEnabled)
          ) {
            speakWithBrowserVoice(`${info.label}. Current value: ${info.value}`);
          }
          returnToListeningIfActive(summary);
          return;
        }
        case 'clear_field': {
          const activeEl =
            typeof document !== 'undefined' ? document.activeElement : null;
          const fieldId = activeEl instanceof HTMLElement ? activeEl.id || null : null;
          if (activeView === 'book' && bookViewRef.current) {
            const res = bookViewRef.current.clearEditableField(fieldId);
            returnToListeningIfActive(res.message);
          } else {
            returnToListeningIfActive(
              'Open ride booking and focus Destination, Driver Instructions, or Assistance Notes to clear a field safely.'
            );
          }
          return;
        }
        case 'nav_dashboard':
          navigateToView('overview');
          returnToListeningIfActive('Navigated to Dashboard Overview.');
          return;
        case 'nav_profile':
          runOnBookView(() => {
            bookViewRef.current?.openProfileSection();
          });
          returnToListeningIfActive('Opened Mobility Profile section.');
          return;
        case 'nav_places':
          navigateToView('places');
          returnToListeningIfActive('Opened Accessible Places directory.');
          return;
        case 'nav_rides':
          navigateToView('tracking');
          returnToListeningIfActive('Opened Live Tracking & My Rides.');
          return;
        case 'nav_booking':
          runOnBookView(() => {
            bookViewRef.current?.focusBookingStep(1, 'booking-pickup-select');
          });
          returnToListeningIfActive('Opened Ride Booking at Step 1 (Pickup).');
          return;
        case 'nav_accessibility':
          navigateToView('accessibility');
          returnToListeningIfActive('Opened Accessibility Settings.');
          return;
        case 'goto_pickup':
          runOnBookView(() => {
            bookViewRef.current?.focusBookingStep(1, 'booking-pickup-select');
          });
          returnToListeningIfActive('Moved to Step 1: Pickup Location.');
          return;
        case 'goto_destination':
          runOnBookView(() => {
            bookViewRef.current?.focusBookingStep(2, 'booking-custom-dest');
          });
          returnToListeningIfActive('Moved to Step 2: Destination.');
          return;
        case 'goto_scheduling':
          runOnBookView(() => {
            bookViewRef.current?.focusBookingStep(3, 'booking-timeslot');
          });
          returnToListeningIfActive('Moved to Step 3: Scheduling.');
          return;
        case 'goto_mobility':
          runOnBookView(() => {
            bookViewRef.current?.focusBookingStep(4);
          });
          returnToListeningIfActive('Moved to Step 4: Mobility Requirements.');
          return;
        case 'goto_vehicle':
          runOnBookView(() => {
            bookViewRef.current?.focusBookingStep(5);
          });
          returnToListeningIfActive('Moved to Step 5: Vehicle & Partner Selection.');
          return;
        case 'review_booking':
          runOnBookView(() => {
            bookViewRef.current?.focusBookingStep(6);
          });
          returnToListeningIfActive('Moved to Step 6: Review Fare & Payment.');
          return;
        case 'confirm_booking':
          setVoiceSessionState('needs_confirmation');
          setVoiceCommandStatus(
            'Confirmation required: review trip details in the dialog before submitting.'
          );
          runOnBookView(() => {
            bookViewRef.current?.openConfirmBookingModal();
          });
          return;
        case 'cancel_booking':
          if (activeView === 'tracking') {
            setVoiceSessionState('needs_confirmation');
            setVoiceCommandStatus(
              'Confirmation required: verify ride cancellation in the dialog.'
            );
            setTrackingCancelRequestSeq((s) => s + 1);
          } else {
            setVoiceSessionState('needs_confirmation');
            setVoiceCommandStatus(
              'Confirmation required: confirm before clearing your booking draft.'
            );
            runOnBookView(() => {
              bookViewRef.current?.openCancelBookingModal();
            });
          }
          return;
        case 'next_step': {
          if (emergencyModalOpen) {
            returnToListeningIfActive(
              'Emergency Assistance is open. Tap a Call, SMS, or Close button on screen.'
            );
            return;
          }
          if (activeView === 'book' && profileFocusMode === null) {
            if (bookingStep < 7) {
              const nextStep = bookingStep + 1;
              runOnBookView(() => {
                bookViewRef.current?.focusBookingStep(nextStep);
              });
              returnToListeningIfActive(`Moved to Booking Step ${nextStep} of 7.`);
            } else {
              returnToListeningIfActive(
                'Already on Step 7 of 7. Say "Confirm my booking" or tap Confirm on screen.'
              );
            }
            return;
          }
          const idx = SAFE_VOICE_VIEW_ORDER.indexOf(activeView);
          if (idx >= 0 && idx < SAFE_VOICE_VIEW_ORDER.length - 1) {
            const nextView = SAFE_VOICE_VIEW_ORDER[idx + 1];
            navigateToView(nextView);
            returnToListeningIfActive(`Moved to ${nextView}.`);
          } else {
            returnToListeningIfActive('Already on the final section.');
          }
          return;
        }
        case 'go_back': {
          if (emergencyModalOpen) {
            returnToListeningIfActive(
              'Tap Close on screen to exit Emergency Assistance safely.'
            );
            return;
          }
          if (activeView === 'book' && profileFocusMode === null && bookingStep > 1) {
            const prevStep = bookingStep - 1;
            runOnBookView(() => {
              bookViewRef.current?.focusBookingStep(prevStep);
            });
            returnToListeningIfActive(`Moved back to Booking Step ${prevStep} of 7.`);
            return;
          }
          const idx = SAFE_VOICE_VIEW_ORDER.indexOf(activeView);
          if (idx > 0) {
            const prevView = SAFE_VOICE_VIEW_ORDER[idx - 1];
            navigateToView(prevView);
            returnToListeningIfActive(`Moved back to ${prevView}.`);
          } else {
            returnToListeningIfActive('Already on the Dashboard Overview.');
          }
          return;
        }
      }
    },
    [
      a11ySettings.voiceGuideEnabled,
      activeView,
      bookingStep,
      clearPendingVoiceCommand,
      emergencyModalOpen,
      navigateToView,
      profileFocusMode,
      runOnBookView,
      stopVoiceCommandSession,
      voiceAnnouncementsEnabled,
    ]
  );

  handleExecuteVoiceCommandRef.current = handleExecuteVoiceCommand;

  const startVoiceCommandRecognition = useCallback(
    (initialDictation?: { field: DictationTargetField; label: string } | null) => {
      const SpeechRecognitionCtor = getSpeechRecognitionConstructor();
      if (!SpeechRecognitionCtor) {
        setVoiceSessionState('error');
        setVoiceCommandStatus(
          'Speech recognition is not supported in this browser (try Chrome or Edge over HTTPS with internet). Use the visible buttons instead.'
        );
        return;
      }

      if (recognitionRef.current) {
        if (initialDictation) {
          dictationTargetRef.current = initialDictation;
          setDictationTarget(initialDictation);
          setVoiceSessionState('listening');
          setVoiceCommandStatus(
            `Listening for dictation into ${initialDictation.label}…`
          );
          scheduleInactivityTimeout();
        }
        return;
      }

      setAmbiguousChoice(null);
      setVoiceSessionState('requesting_permission');
      setVoiceCommandStatus('Requesting browser microphone permission…');
      if (initialDictation) {
        setDictationTarget(initialDictation);
        dictationTargetRef.current = initialDictation;
      }

      try {
        const recognition = new SpeechRecognitionCtor();
        recognition.continuous = true;
        recognition.interimResults = false;
        recognition.maxAlternatives = 3;
        recognition.lang = 'en-US';
        stopReasonSetRef.current = false;

        recognition.onresult = (event) => {
          // Echo Guard: ignore anything picked up while Nia's TTS voice is speaking or immediately after
          if (
            isCurrentlySpeaking() ||
            Date.now() - lastTtsEndedAtRef.current < 450
          ) {
            return;
          }

          const lastIdx = event.results.length - 1;
          if (lastIdx < 0) return;
          const resultList = event.results[lastIdx];
          if (!resultList || resultList.length === 0) return;

          const alternatives: Array<{ transcript: string; confidence?: number }> =
            [];
          for (let i = 0; i < resultList.length; i += 1) {
            const alt = resultList[i];
            if (alt?.transcript) {
              alternatives.push({
                transcript: alt.transcript,
                confidence: alt.confidence,
              });
            }
          }

          if (alternatives.length === 0) return;
          scheduleInactivityTimeout();
          setVoiceSessionState('processing');
          setLastTranscript(alternatives[0].transcript.trim());

          const analysis = analyzeVoiceTranscript(
            alternatives,
            dictationTargetRef.current?.field ?? null
          );

          if (analysis.kind === 'ignored_noise') {
            setVoiceSessionState(recognitionRef.current ? 'listening' : 'idle');
            setVoiceCommandStatus(
              'Ignored background conversation or unclear audio. Waiting for a supported command.'
            );
            return;
          }

          if (analysis.kind === 'dictation') {
            handleDictationCaptureRef.current(
              analysis.targetField,
              analysis.spokenText
            );
            return;
          }

          if (analysis.kind === 'ambiguous') {
            setAmbiguousChoice({
              transcript: analysis.transcript,
              candidates: analysis.candidates,
            });
            setVoiceSessionState('needs_confirmation');
            setVoiceCommandStatus(
              'Multiple actions matched. Please select which action you meant below.'
            );
            return;
          }

          if (analysis.kind === 'unrecognized') {
            setVoiceSessionState(recognitionRef.current ? 'listening' : 'idle');
            setVoiceCommandStatus(
              `Command not recognized (“${analysis.transcript}”). Please repeat clearly, say “Help me”, or tap a button.`
            );
            return;
          }

          handleExecuteVoiceCommandRef.current(analysis.command);
        };

        recognition.onerror = (event) => {
          clearInactivityTimer();
          stopReasonSetRef.current = true;
          setDictationTarget(null);

          if (
            event.error === 'not-allowed' ||
            event.error === 'service-not-allowed'
          ) {
            recognitionRef.current = null;
            setVoiceSessionState('error');
            setVoiceCommandStatus(
              'Microphone permission was denied or blocked by browser settings. All Nia features remain fully accessible via keyboard and touch.'
            );
          } else if (event.error === 'audio-capture') {
            recognitionRef.current = null;
            setVoiceSessionState('error');
            setVoiceCommandStatus(
              'No working microphone was detected. Connect a microphone or use keyboard/touch controls.'
            );
          } else if (event.error === 'network') {
            recognitionRef.current = null;
            setVoiceSessionState('error');
            setVoiceCommandStatus(
              'Speech recognition network error. Speech recognition requires an active internet connection in supported browsers.'
            );
          } else if (event.error === 'no-speech') {
            stopReasonSetRef.current = false;
            setVoiceSessionState(recognitionRef.current ? 'listening' : 'idle');
            setVoiceCommandStatus(
              'No speech detected yet. Speak clearly or click Stop Listening.'
            );
          } else {
            recognitionRef.current = null;
            setVoiceSessionState('error');
            setVoiceCommandStatus(
              'Voice command listening stopped unexpectedly. You can re-enable Voice Commands or use visible buttons.'
            );
          }
        };

        recognition.onend = () => {
          clearInactivityTimer();
          recognitionRef.current = null;
          setDictationTarget(null);
          if (!stopReasonSetRef.current) {
            setVoiceSessionState('idle');
            setVoiceCommandStatus(
              'Voice commands stopped. Click Enable Voice Commands anytime to start again.'
            );
          }
          stopReasonSetRef.current = false;
        };

        recognition.start();
        recognitionRef.current = recognition;
        setVoiceSessionState('listening');
        setVoiceCommandStatus(
          initialDictation
            ? `Listening for dictation into ${initialDictation.label}. Speak clearly, then review your text.`
            : 'Listening for Nia Voice Commands. Say "Help me" for supported phrases or click Stop Listening anytime.'
        );
        scheduleInactivityTimeout();
      } catch {
        clearInactivityTimer();
        recognitionRef.current = null;
        setDictationTarget(null);
        setVoiceSessionState('error');
        setVoiceCommandStatus(
          'Could not start microphone recognition. Use the visible keyboard and touch controls instead.'
        );
      }
    },
    [clearInactivityTimer, scheduleInactivityTimeout]
  );

  const handleRequestEnableVoiceCommands = useCallback(() => {
    if (!getSpeechRecognitionConstructor()) {
      setVoiceSessionState('error');
      setVoiceCommandStatus(
        'Speech recognition is not supported in this browser (supported in Chrome and Edge over HTTPS with internet).'
      );
      return;
    }
    pendingDictationFieldAfterPermissionRef.current = null;
    setMicExplainModalOpen(true);
  }, []);

  const handleRequestFieldDictation = useCallback(
    (targetField: DictationTargetField, fieldLabel: string) => {
      if (!getSpeechRecognitionConstructor()) {
        setVoiceSessionState('error');
        setVoiceCommandStatus(
          'Speech recognition is not supported in this browser. Type directly into the field instead.'
        );
        return;
      }
      if (recognitionRef.current) {
        startVoiceCommandRecognition({ field: targetField, label: fieldLabel });
      } else {
        pendingDictationFieldAfterPermissionRef.current = {
          field: targetField,
          label: fieldLabel,
        };
        setMicExplainModalOpen(true);
      }
    },
    [startVoiceCommandRecognition]
  );

  useEffect(() => {
    let prevSpeaking = isCurrentlySpeaking();
    const unsub = subscribeSpeechState((speaking) => {
      if (prevSpeaking && !speaking) {
        lastTtsEndedAtRef.current = Date.now();
      }
      prevSpeaking = speaking;
    });
    return () => {
      unsub();
    };
  }, []);

  useEffect(() => {
    return () => {
      clearInactivityTimer();
      if (recognitionRef.current) {
        stopReasonSetRef.current = true;
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore unmount cleanup errors
        }
        recognitionRef.current = null;
      }
    };
  }, [clearInactivityTimer]);

  const [places, setPlaces] = useState<AccessiblePlace[]>(INITIAL_PLACES);
  const [rides, setRides] = useState<RideRequest[]>(loadInitialRides);
  const [selectedRideId, setSelectedRideId] = useState<string>(
    () => loadInitialRides()[0]?.id ?? INITIAL_RIDES[0].id
  );
  const [publicShareToken, setPublicShareToken] = useState<string | null>(
    () => {
      const params = new URLSearchParams(window.location.search);
      return params.get('share');
    }
  );

  useEffect(() => {
    const canSpeakSession =
      authReady && Boolean(firebaseUser) && Boolean(userAccount) && !publicShareToken;
    if (!canSpeakSession || !a11ySettings.voiceGuideEnabled) {
      lastSpokenVoiceGuideIdRef.current = null;
      return;
    }

    if (lastSpokenVoiceGuideIdRef.current === voiceGuidePrompt.id) {
      return;
    }

    lastSpokenVoiceGuideIdRef.current = voiceGuidePrompt.id;
    if (!isTextInputFocused() && isSpeechSupported()) {
      speakWithBrowserVoice(voiceGuidePrompt.instruction);
    }
  }, [
    a11ySettings.voiceGuideEnabled,
    authReady,
    firebaseUser,
    publicShareToken,
    userAccount,
    voiceGuidePrompt.id,
    voiceGuidePrompt.instruction,
  ]);

  // Driver training & verification
  const [modules, setModules] = useState<TrainingModule[]>(
    INITIAL_TRAINING_MODULES
  );
  const [driverVerified, setDriverVerified] = useState<boolean>(true);

  // Employer & Hospital state
  const [employerPasses, setEmployerPasses] = useState<EmployeeCommutePass[]>(
    INITIAL_EMPLOYER_PASSES
  );
  const [referrals, setReferrals] = useState<HospitalReferral[]>(
    INITIAL_HOSPITAL_REFERRALS
  );

  // Place-to-booking handoff
  const [preselectedDestination, setPreselectedDestination] = useState<
    string | null
  >(null);
  const [preselectedDropOffNote, setPreselectedDropOffNote] = useState<
    string | null
  >(null);
  const [demoSchedulePreset, setDemoSchedulePreset] = useState<{
    scheduleType: 'recurring';
    recurringDays: string[];
    timeSlot: string;
    destination: string;
    dropOffNote: string;
    pickup: string;
  } | null>(null);

  // Sync Accessibility Settings classes to <html> & localStorage
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', a11ySettings.darkMode);
    root.classList.toggle('nia-high-contrast', a11ySettings.highContrast);
    root.classList.toggle('nia-reduced-motion', a11ySettings.reducedMotion);
    root.classList.toggle('nia-large-buttons', a11ySettings.largeButtons);
    root.classList.toggle('nia-dyslexic-font', a11ySettings.dyslexiaFont);
    root.classList.toggle(
      'nia-increased-spacing',
      a11ySettings.increasedSpacing
    );
    root.classList.toggle(
      'nia-simplified-reading',
      a11ySettings.simplifiedReading
    );
    root.classList.toggle(
      'nia-text-large',
      a11ySettings.textScale === 'large'
    );
    root.classList.toggle(
      'nia-text-xlarge',
      a11ySettings.textScale === 'xlarge'
    );

    try {
      window.localStorage.setItem(
        A11Y_STORAGE_KEY,
        JSON.stringify(a11ySettings)
      );
    } catch {
      // ignore storage errors
    }
  }, [a11ySettings]);

  // Dynamic descriptive document title
  useEffect(() => {
    if (publicShareToken) {
      document.title = 'Shared Live Trip — Nia Accessible Mobility';
    } else if (!authReady) {
      document.title = 'Loading — Nia Accessible Mobility';
    } else if (!firebaseUser || !userAccount) {
      document.title = 'Sign In or Create Account — Nia Accessible Mobility';
    } else {
      document.title = VIEW_PAGE_TITLES[activeView];
    }
  }, [activeView, authReady, firebaseUser, userAccount, publicShareToken]);

  // Move keyboard & NVDA focus to main content on dynamic view transitions
  useEffect(() => {
    const shareChanged = lastShareTokenRef.current !== publicShareToken;
    lastShareTokenRef.current = publicShareToken;

    if (publicShareToken) {
      if (shareChanged) {
        managedFocus.transitionFocusTo(
          () => document.getElementById('main-content') as HTMLElement | null
        );
      }
      lastFocusedViewRef.current = null;
      return;
    }

    if (!authReady || !firebaseUser || !userAccount) {
      lastFocusedViewRef.current = null;
      return;
    }

    if (shareChanged) {
      lastFocusedViewRef.current = activeView;
      managedFocus.transitionFocusTo(() => mainContentRef.current);
      return;
    }

    if (lastFocusedViewRef.current === null) {
      lastFocusedViewRef.current = activeView;
      return;
    }

    if (lastFocusedViewRef.current !== activeView) {
      lastFocusedViewRef.current = activeView;
      managedFocus.transitionFocusTo(() => mainContentRef.current);
    }
  }, [
    activeView,
    authReady,
    firebaseUser,
    userAccount,
    publicShareToken,
    managedFocus,
  ]);

  const routeToRoleDefault = useCallback((role: UserRole) => {
    if (role === 'driver') setActiveView('driver');
    else if (role === 'employer') setActiveView('employer');
    else if (role === 'hospital') setActiveView('hospital');
    else setActiveView('overview');
  }, []);

  const getFriendlyAuthError = useCallback((err: unknown): string => {
    if (err && typeof err === 'object' && 'code' in err) {
      const code = String((err as { code?: string }).code);
      if (code === 'auth/popup-closed-by-user') {
        return 'Sign-in window was closed before completing Google authentication. Click the button again to continue.';
      }
      if (code === 'auth/popup-blocked') {
        return 'Your browser blocked the Google sign-in popup. Please allow popups for this site and try again.';
      }
      if (code === 'auth/cancelled-popup-request') {
        return 'Another sign-in popup is already open. Complete or close it first.';
      }
      if (code === 'auth/unauthorized-domain') {
        const host =
          typeof window !== 'undefined' ? window.location.hostname : 'this domain';
        return `This domain (${host}) is not authorized in Firebase Authentication. Add it under Firebase Console → Authentication → Settings → Authorized domains.`;
      }
      if (code === 'auth/operation-not-allowed') {
        return 'Google sign-in is not currently enabled for this Firebase project. Enable Google in Firebase Console → Authentication → Sign-in method.';
      }
      if (code === 'auth/internal-error' || code === 'auth/web-storage-unsupported') {
        return 'Browser cookie or popup settings prevented Google Sign-In. Please allow cookies/popups for this site and try again.';
      }
      if (code === 'auth/account-exists-with-different-credential') {
        return 'An account already exists with this email using a different sign-in provider.';
      }
      if (code === 'auth/user-disabled') {
        return 'This Firebase account has been disabled by an administrator.';
      }
      if (code === 'auth/network-request-failed') {
        return 'Network connection interrupted during sign-in. Check your connection and retry.';
      }
    }

    if (err instanceof Error && err.message) {
      try {
        const parsed = JSON.parse(err.message) as {
          error?: string;
          operationType?: string;
        };
        if (parsed && typeof parsed.error === 'string') {
          const lower = parsed.error.toLowerCase();
          if (lower.includes('quota exceeded') && lower.includes('free daily')) {
            return 'Daily Firestore free-tier quota has been reached and resets at midnight Pacific. Please try again later or upgrade the Firebase plan.';
          }
          if (lower.includes('permission') || lower.includes('insufficient')) {
            return 'Account database permissions rejected this write. Make sure you are signed in with a verified Google account and click Retry.';
          }
          if (lower.includes('offline')) {
            return 'Cannot reach Firestore database right now (client appears offline). Check your internet connection and retry.';
          }
          return parsed.error;
        }
      } catch {
        // Not structured JSON error
      }
      return err.message;
    }

    return 'Could not complete authentication. Please try again.';
  }, []);

  const syncSignedInUser = useCallback(
    async (user: User | null) => {
      if (authSyncLockRef.current) return;
      authSyncLockRef.current = true;
      setFirebaseUser(user);

      if (!user) {
        syncedUidRef.current = null;
        setUserAccount(null);
        setAuthActionBusy(false);
        setAuthReady(true);
        authSyncLockRef.current = false;
        return;
      }

      setAuthActionBusy(true);
      try {
        const draft = pendingSignupInputRef.current;
        if (draft) {
          pendingSignupInputRef.current = null;
          const saved = await saveNiaUserAccount(user, draft);
          syncedUidRef.current = user.uid;
          setUserAccount(saved);
          setAuthActionError(null);
          routeToRoleDefault(saved.role);
        } else {
          const account = await fetchNiaUserAccount(user);
          syncedUidRef.current = user.uid;
          setUserAccount(account);
          setAuthActionError(null);
        }
      } catch (err) {
        pendingSignupInputRef.current = null;
        syncedUidRef.current = null;
        setUserAccount(null);
        setAuthActionError(getFriendlyAuthError(err));
      } finally {
        setAuthActionBusy(false);
        setAuthReady(true);
        authSyncLockRef.current = false;
      }
    },
    [getFriendlyAuthError, routeToRoleDefault]
  );

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      void syncSignedInUser(user);
    });
    return () => unsubscribe();
  }, [syncSignedInUser]);

  const handleLoginWithGoogle = async () => {
    setAuthActionError(null);
    pendingSignupInputRef.current = null;
    setAuthActionBusy(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      if (cred.user && syncedUidRef.current !== cred.user.uid) {
        await syncSignedInUser(cred.user);
      }
    } catch (err) {
      setAuthActionError(getFriendlyAuthError(err));
    } finally {
      if (!authSyncLockRef.current) {
        setAuthActionBusy(false);
      }
    }
  };

  const handleSignupWithGoogle = async (input: AccountRegistrationInput) => {
    setAuthActionError(null);
    pendingSignupInputRef.current = input;
    setAuthActionBusy(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      if (cred.user && pendingSignupInputRef.current) {
        await syncSignedInUser(cred.user);
      }
    } catch (err) {
      pendingSignupInputRef.current = null;
      setAuthActionError(getFriendlyAuthError(err));
    } finally {
      if (!authSyncLockRef.current) {
        setAuthActionBusy(false);
      }
    }
  };

  const handleCompleteSignupProfile = async (
    input: AccountRegistrationInput
  ) => {
    if (!firebaseUser) return;
    setAuthActionError(null);
    setAuthActionBusy(true);
    try {
      const saved = await saveNiaUserAccount(firebaseUser, input);
      setUserAccount(saved);
      routeToRoleDefault(saved.role);
    } catch (err) {
      setAuthActionError(getFriendlyAuthError(err));
    } finally {
      setAuthActionBusy(false);
    }
  };

  const handleSignOut = async () => {
    setAuthActionError(null);
    pendingSignupInputRef.current = null;
    syncedUidRef.current = null;
    try {
      window.localStorage.removeItem(RIDES_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
    await signOut(auth);
    setUserAccount(null);
    setActiveView('overview');
  };

  useEffect(() => {
    try {
      window.localStorage.setItem(RIDES_STORAGE_KEY, JSON.stringify(rides));
    } catch {
      // ignore storage errors
    }
  }, [rides]);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === RIDES_STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue) as RideRequest[];
          if (Array.isArray(parsed)) setRides(parsed);
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const handleGenerateShareToken = (rideId: string): string => {
    const existing = rides.find((r) => r.id === rideId)?.shareToken;
    if (existing) return existing;

    const suffix = Math.random().toString(36).slice(2, 8);
    const token = `${rideId.toLowerCase()}-${suffix}`;
    const nowTime = new Date().toLocaleTimeString('en-KE', {
      hour: '2-digit',
      minute: '2-digit',
    });

    setRides((prev) =>
      prev.map((r) =>
        r.id === rideId ? { ...r, shareToken: token, sharedAt: nowTime } : r
      )
    );
    announceUpdate(`Public share link generated for trip ${rideId}.`);
    return token;
  };

  const handlePreviewSharedTrip = (token: string) => {
    managedFocus.captureFocus('shared-trip-preview', {
      fallback: mainContentRef.current,
    });
    const url = new URL(window.location.href);
    url.searchParams.set('share', token);
    window.history.pushState({}, '', url.toString());
    setPublicShareToken(token);
  };

  const handleExitPublicShareView = () => {
    const url = new URL(window.location.href);
    url.searchParams.delete('share');
    window.history.pushState({}, '', url.toString());
    setPublicShareToken(null);
  };

  const handleUpdateProfile = (
    updated: MobilityProfile,
    options?: { silent?: boolean }
  ) => {
    setProfiles((prev) =>
      prev.map((p) => (p.id === updated.id ? updated : p))
    );
    if (!options?.silent) {
      announceUpdate(`Saved mobility profile updates for ${updated.name}.`);
    }
  };

  const handleAddProfile = (newProfile: MobilityProfile) => {
    setProfiles((prev) => [...prev, newProfile]);
    setSelectedProfileId(newProfile.id);
    announceUpdate(
      `Created and selected new mobility profile for ${newProfile.name}.`
    );
  };

  const handleCreateRide = (newRide: RideRequest) => {
    setRides((prev) => [newRide, ...prev]);
    setSelectedRideId(newRide.id);
    setPreselectedDestination(null);
    setPreselectedDropOffNote(null);
    setDemoSchedulePreset(null);
    navigateToView('tracking');
    announceUpdate(
      `Booking confirmed: ${newRide.id} for ${newRide.riderName} to ${newRide.destination}.`
    );
    if (newRide.riderProfileId === 'prof-esther') {
      setDemoStep(3);
    }
  };

  const handleCancelRide = (rideId: string) => {
    setRides((prev) => {
      const remaining = prev.filter((r) => r.id !== rideId);
      if (selectedRideId === rideId && remaining.length > 0) {
        setSelectedRideId(remaining[0].id);
      }
      return remaining.length > 0 ? remaining : prev;
    });
    announceUpdate(`Cancelled pending booking ${rideId}.`);
  };

  const handleSendRideMessage = (
    rideId: string,
    senderName: string,
    senderRole: 'Rider' | 'Caregiver' | 'Driver',
    text: string
  ) => {
    const nowTime = new Date().toLocaleTimeString('en-KE', {
      hour: '2-digit',
      minute: '2-digit',
    });
    setRides((prev) =>
      prev.map((r) =>
        r.id === rideId
          ? {
              ...r,
              messages: [
                ...(r.messages ?? []),
                {
                  id: `msg-${Date.now()}`,
                  senderName,
                  senderRole,
                  text,
                  timestamp: nowTime,
                },
              ],
            }
          : r
      )
    );
    announceUpdate(
      `New message on trip ${rideId} from ${senderName}: ${text}`
    );
  };

  const handleAcceptRideAsDriver = (rideId: string) => {
    const nowTime = new Date().toLocaleTimeString('en-KE', {
      hour: '2-digit',
      minute: '2-digit',
    });
    setRides((prev) =>
      prev.map((r) => {
        if (r.id !== rideId) return r;
        const channel: CaregiverAlert['channel'] =
          r.needsSnapshot.communicationMode === 'text_only_no_calls'
            ? 'Text Only'
            : r.needsSnapshot.communicationMode === 'audio_announcements'
            ? 'Audio & App'
            : 'SMS & App';
        return {
          ...r,
          status: 'driver_assigned',
          driverName: 'David Ochieng',
          driverPhone: '+254 712 448 920',
          vehiclePlate: 'KDM 482Q',
          vehicleModel: 'White Toyota Alphard Hydraulic Lift Van',
          caregiverAlerts: [
            {
              id: `al-${Date.now()}`,
              timestamp: nowTime,
              title: 'Verified Driver David Ochieng confirmed',
              detail: `Confirmed ${
                r.needsSnapshot.rampOrLift === 'hydraulic_lift'
                  ? 'hydraulic lift'
                  : 'accessible ramp'
              } and +${r.needsSnapshot.extraBoardingMinutes}m boarding buffer for ${r.riderName}.`,
              channel,
            },
            ...r.caregiverAlerts,
          ],
        };
      })
    );
    setSelectedRideId(rideId);
    announceUpdate(
      `Driver David Ochieng in White Toyota Alphard KDM 482Q accepted trip ${rideId}.`
    );
  };

  const handleAdvanceRideStatus = (rideId: string, nextStatus: RideStatus) => {
    const nowTime = new Date().toLocaleTimeString('en-KE', {
      hour: '2-digit',
      minute: '2-digit',
    });
    setRides((prev) =>
      prev.map((r) => {
        if (r.id !== rideId) return r;
        const channel: CaregiverAlert['channel'] =
          r.needsSnapshot.communicationMode === 'text_only_no_calls'
            ? 'Text Only'
            : r.needsSnapshot.communicationMode === 'audio_announcements'
            ? 'Audio & App'
            : 'SMS & App';

        let alertTitle = '';
        let alertDetail = '';
        if (nextStatus === 'en_route') {
          alertTitle = 'Driver is on the way to pickup';
          alertDetail = `David Ochieng (${r.vehiclePlate}) departed toward ${r.pickup}.`;
        } else if (nextStatus === 'arrived_kerb') {
          alertTitle = 'Driver arrived at kerb — ramp / lift ready';
          alertDetail = `Parked safely at ${r.pickup}. Allowing +${r.needsSnapshot.extraBoardingMinutes} mins unhurried boarding.`;
        } else if (nextStatus === 'boarding') {
          alertTitle = 'Boarding & 4-point securement in progress';
          alertDetail = `Caregiver & ${r.riderName} boarding now; straps being locked.`;
        } else if (nextStatus === 'in_transit') {
          alertTitle = 'Trip started — en route to destination';
          alertDetail = `Heading to ${r.destination} (${r.dropOffNote}).`;
        } else if (nextStatus === 'completed') {
          alertTitle = `Safely dropped off at ${r.destination}`;
          alertDetail = `${r.riderName} escorted safely to the step-free entrance.`;
        }

        const newAlerts = alertTitle
          ? [
              {
                id: `al-${Date.now()}`,
                timestamp: nowTime,
                title: alertTitle,
                detail: alertDetail,
                channel,
              },
              ...r.caregiverAlerts,
            ]
          : r.caregiverAlerts;

        return {
          ...r,
          status: nextStatus,
          caregiverAlerts: newAlerts,
        };
      })
    );

    const ride = rides.find((r) => r.id === rideId);
    if (ride) {
      const spokenSummary =
        nextStatus === 'arrived_kerb'
          ? `Driver arrived at the kerb for ${ride.riderName}.`
          : nextStatus === 'completed'
          ? `Trip ${ride.id} safely dropped off at ${ride.destination}.`
          : `Trip ${ride.id} status updated to ${nextStatus.replace(/_/g, ' ')}.`;
      announceUpdate(spokenSummary, { skipVoice: activeView === 'tracking' });
    }
  };

  const handleSubmitNeedsRating = (rideId: string, rating: NeedsRating) => {
    setRides((prev) =>
      prev.map((r) => (r.id === rideId ? { ...r, needsRating: rating } : r))
    );
    announceUpdate(`Saved accessibility needs rating for trip ${rideId}.`);
  };

  const handleSubmitTripRating = (rideId: string, rating: TripRating) => {
    setRides((prev) =>
      prev.map((r) => (r.id === rideId ? { ...r, tripRating: rating } : r))
    );
    announceUpdate(`Saved ${rating.averageRating.toFixed(1)} star rating for trip ${rideId}.`);
  };

  const handleBookRideToPlace = (place: AccessiblePlace) => {
    setPreselectedDestination(place.name);
    setPreselectedDropOffNote(place.dropOffPoint);
    navigateToView('book');
    announceUpdate(`Destination pre-filled with ${place.name}.`);
  };

  const handleSubmitCommunityReport = (
    placeId: string,
    attributes: PlaceAttributes,
    dropOffNote: string,
    notes: string
  ) => {
    setPlaces((prev) =>
      prev.map((p) => {
        if (p.id !== placeId) return p;
        return {
          ...p,
          verificationState:
            p.verificationState === 'confirmed' ? 'confirmed' : 'reported',
          verifiedBy:
            p.verificationState === 'confirmed'
              ? p.verifiedBy
              : 'Community rider reports',
          lastVerifiedDate: 'Dec 2026',
          reportCount: p.reportCount + 1,
          attributes,
          dropOffPoint: dropOffNote,
          notes,
        };
      })
    );
    announceUpdate('Submitted community accessibility report.');
  };

  const handleToggleModuleComplete = (moduleId: string) => {
    setModules((prev) =>
      prev.map((m) =>
        m.id === moduleId ? { ...m, completed: !m.completed } : m
      )
    );
  };

  const handleAddCommutePass = (pass: EmployeeCommutePass) => {
    setEmployerPasses((prev) => [pass, ...prev]);
    announceUpdate(`Issued commute pass for ${pass.employeeName}.`);
  };

  const handleCreateReferral = (
    referral: HospitalReferral,
    profileId: string,
    timeSlot: string,
    days: string[]
  ) => {
    setReferrals((prev) => [referral, ...prev]);
    const prof = profiles.find((p) => p.id === profileId) ?? profiles[0];
    const partner =
      TRANSPORT_PARTNERS.find((pt) => pt.name === referral.partnerName) ??
      TRANSPORT_PARTNERS[0];
    const corridor = NAIROBI_CORRIDORS[0];
    const baseFareKes = corridor.baseFareKes;
    const accessibilityPremiumKes = Math.round(
      baseFareKes * partner.accessibilityPremiumRate
    );
    const gross = baseFareKes + accessibilityPremiumKes;
    const scheduleDiscountKes = Math.round(gross * partner.scheduledDiscountRate);

    const referralRide: RideRequest = {
      id: `NIA-${Math.floor(2700 + Math.random() * 250)}`,
      riderProfileId: prof.id,
      riderName: prof.name,
      bookedByName: referral.clinicianName,
      bookedByRole: 'Hospital',
      pickup: corridor.label,
      destination: referral.destination,
      dropOffNote: 'Physio Block Canopy Bay (step-free entrance)',
      distanceKm: corridor.distanceKm,
      scheduleType: 'recurring',
      recurringDays: days,
      timeSlot,
      scheduledDateLabel: `${days.join(' & ')} · ${timeSlot} (Hospital Referral)`,
      partnerId: partner.id,
      partnerName: partner.name,
      driverName: null,
      driverPhone: null,
      vehiclePlate: null,
      vehicleModel: null,
      status: 'pending_partner',
      needsSnapshot: {
        category: prof.category,
        wheelchairType: prof.wheelchairType,
        rampOrLift: prof.rampOrLift,
        securingStraps: prof.securingStraps,
        transferHelp: prof.transferHelp,
        escortCount: prof.escortCount,
        serviceAnimal: prof.serviceAnimal,
        communicationMode: prof.communicationMode,
        extraBoardingMinutes: prof.extraBoardingMinutes,
        notes: prof.notes,
      },
      fareBreakdown: {
        baseFareKes,
        accessibilityPremiumKes,
        scheduleDiscountKes,
        totalKes: gross - scheduleDiscountKes,
        standardRideHailBenchmarkKes: baseFareKes + 30,
      },
      caregiverAlerts: [],
      messages: [],
      createdAt: 'Just now',
    };
    setRides((prev) => [referralRide, ...prev]);
    setSelectedRideId(referralRide.id);
    announceUpdate(`Created hospital referral ride ${referralRide.id} for ${prof.name}.`);
  };

  // Ensure a Mama Esther recurring physio ride exists when jumping into steps 3 or 4 of demo
  const ensureEstherDemoRide = (): string => {
    const existing = rides.find((r) => r.riderProfileId === 'prof-esther');
    if (existing) return existing.id;

    const esther = profiles.find((p) => p.id === 'prof-esther') ?? profiles[0];
    const demoRideId = 'NIA-2690';
    const estherRide: RideRequest = {
      id: demoRideId,
      riderProfileId: esther.id,
      riderName: esther.name,
      bookedByName: 'Grace Wanjiku',
      bookedByRole: 'Caregiver',
      pickup: 'Kilimani (Argwings Kodhek Rd)',
      destination: 'The Nairobi Hospital — Rehabilitation & Physio Wing',
      dropOffNote:
        'Physio Block Canopy Bay (step-free kerb, security ramp right at entrance)',
      distanceKm: 6.4,
      scheduleType: 'recurring',
      recurringDays: ['Tue', 'Thu'],
      timeSlot: '09:00 AM',
      scheduledDateLabel: 'Tue & Thu · 09:00 AM (Recurring Physio)',
      partnerId: 'partner-savanna',
      partnerName: 'Savanna Access Fleet',
      driverName: null,
      driverPhone: null,
      vehiclePlate: null,
      vehicleModel: null,
      status: 'pending_partner',
      needsSnapshot: {
        category: esther.category,
        wheelchairType: esther.wheelchairType,
        rampOrLift: esther.rampOrLift,
        securingStraps: esther.securingStraps,
        transferHelp: esther.transferHelp,
        escortCount: esther.escortCount,
        serviceAnimal: esther.serviceAnimal,
        communicationMode: esther.communicationMode,
        extraBoardingMinutes: esther.extraBoardingMinutes,
        notes: esther.notes,
      },
      fareBreakdown: {
        baseFareKes: 420,
        accessibilityPremiumKes: 118,
        scheduleDiscountKes: 97,
        totalKes: 441,
        standardRideHailBenchmarkKes: 450,
      },
      caregiverAlerts: [],
      messages: [],
      createdAt: 'Just now',
    };
    setRides((prev) => [estherRide, ...prev]);
    return demoRideId;
  };

  const handleDemoStep = (step: number) => {
    setShowDemoBanner(true);
    setDemoStep(step);
    if (step === 1) {
      setSelectedProfileId('prof-esther');
      setDemoSchedulePreset(null);
      navigateToView('book');
    } else if (step === 2) {
      setSelectedProfileId('prof-esther');
      setDemoSchedulePreset({
        scheduleType: 'recurring',
        recurringDays: ['Tue', 'Thu'],
        timeSlot: '09:00 AM',
        pickup: 'Kilimani (Argwings Kodhek Rd)',
        destination: 'The Nairobi Hospital — Rehabilitation & Physio Wing',
        dropOffNote:
          'Physio Block Canopy Bay (step-free kerb, security ramp right at entrance)',
      });
      navigateToView('book');
    } else if (step === 3) {
      const estherRideId = ensureEstherDemoRide();
      setSelectedRideId(estherRideId);
      navigateToView('driver');
    } else if (step === 4) {
      const estherRideId = ensureEstherDemoRide();
      const target = rides.find((r) => r.id === estherRideId);
      if (!target || target.status === 'pending_partner') {
        handleAcceptRideAsDriver(estherRideId);
        handleAdvanceRideStatus(estherRideId, 'arrived_kerb');
      }
      setSelectedRideId(estherRideId);
      navigateToView('tracking');
    } else if (step === 5) {
      navigateToView('employer');
    }
  };

  const handleSelectProfileAndBook = (category: DisabilityCategory) => {
    const match = profiles.find((p) => p.category === category);
    if (match) setSelectedProfileId(match.id);
    navigateToView('book');
  };

  const pendingDriverCount = rides.filter(
    (r) => r.status === 'pending_partner'
  ).length;
  const activeRideCount = rides.filter((r) => r.status !== 'completed').length;
  const activeRideForSos =
    rides.find((r) => r.id === selectedRideId) ??
    rides.find((r) => r.status !== 'completed') ??
    rides[0] ??
    null;

  if (publicShareToken) {
    const sharedRide =
      rides.find(
        (r) => r.shareToken === publicShareToken || r.id === publicShareToken
      ) ?? null;
    return (
      <SharedTripPublicView
        ride={sharedRide}
        shareToken={publicShareToken}
        reducedMotion={a11ySettings.reducedMotion}
        onExitPublicView={handleExitPublicShareView}
      />
    );
  }

  if (!authReady) {
    return (
      <main
        aria-label="Loading Nia account session"
        className="min-h-screen bg-[#F6F5F0] dark:bg-[#0B1117] flex items-center justify-center p-6"
      >
        <div
          role="status"
          aria-live="polite"
          className="max-w-sm w-full nia-card rounded-3xl p-7 space-y-4 nia-surface"
        >
          <NiaLogo size="md" />
          <div className="h-3 w-48 bg-stone-200 dark:bg-slate-700 rounded animate-pulse" />
          <div className="h-3 w-36 bg-stone-100 dark:bg-slate-800 rounded animate-pulse" />
          <p className="text-xs text-slate-600 dark:text-slate-300 pt-1">
            Checking account session...
          </p>
        </div>
      </main>
    );
  }

  if (!firebaseUser || !userAccount) {
    return (
      <AuthGate
        a11ySettings={a11ySettings}
        onUpdateA11ySettings={handleUpdateA11ySettings}
        pendingProfileUser={firebaseUser}
        isBusy={authActionBusy}
        externalError={authActionError}
        onLoginWithGoogle={handleLoginWithGoogle}
        onSignupWithGoogle={handleSignupWithGoogle}
        onCompleteSignupProfile={handleCompleteSignupProfile}
        onSwitchAccount={handleSignOut}
      />
    );
  }

  const voiceBarActive = Boolean(
    a11ySettings.voiceGuideEnabled ||
      voiceSessionState !== 'idle' ||
      voiceCommandStatus ||
      ambiguousChoice ||
      hasPendingVoiceCommand
  );
  const voiceBarVisible = showVoiceBar || voiceBarActive;

  return (
    <div className="min-h-screen flex bg-[#F6F5F0] dark:bg-[#0B1117] text-slate-900 dark:text-slate-100">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Global screen-reader live announcement region */}
      <div role="status" aria-live="polite" className="sr-only">
        {liveAnnouncement}
      </div>

      <Sidebar
        activeView={activeView}
        onSelectView={navigateToView}
        pendingDriverCount={pendingDriverCount}
        activeRideCount={activeRideCount}
        driverVerified={driverVerified}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={handleCloseMobileMenu}
        onOpenEmergencyModal={handleOpenEmergencyModal}
        voiceAnnouncementsEnabled={voiceAnnouncementsEnabled}
        onToggleVoiceAnnouncements={handleToggleVoiceAnnouncements}
        userAccount={userAccount}
        onSignOut={handleSignOut}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {showDemoBanner && !a11ySettings.simplifiedReading && (
          <DemoWalkthroughBanner
            currentStep={demoStep}
            onSelectStep={handleDemoStep}
            onDismiss={() => setShowDemoBanner(false)}
          />
        )}

        <TopBar
          activeView={activeView}
          onOpenAccessibilitySettings={() => navigateToView('accessibility')}
          onQuickBook={() => navigateToView('book')}
          onOpenMobileMenu={handleOpenMobileMenu}
          voiceBarVisible={voiceBarVisible}
          voiceActive={voiceBarActive}
          onToggleVoiceBar={() => setShowVoiceBar((v) => !v)}
        />

        {liveAnnouncement && (
          <aside
            aria-label="Visual status notification"
            className="mx-4 sm:mx-6 lg:mx-8 mt-4 bg-[#0B4F4A] text-white border border-teal-400/30 shadow-sm rounded-2xl px-4 py-2.5 flex items-center justify-between gap-3 text-xs"
          >
            <div className="flex items-center gap-2 min-w-0">
              <Ear className="w-4 h-4 text-teal-200 shrink-0" aria-hidden="true" />
              <span className="break-words">
                <strong className="text-teal-100">
                  {a11ySettings.visualCaptionsAndTextPref
                    ? 'Live Visual Caption (Text-Only Mode): '
                    : 'Visual Status Update: '}
                </strong>
                {liveAnnouncement}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setLiveAnnouncement('')}
              aria-label="Dismiss visual status notification"
              className="min-h-[44px] min-w-[44px] shrink-0 inline-flex items-center justify-center rounded-xl text-teal-100 hover:bg-black/20"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </aside>
        )}

        <main
          ref={mainContentRef}
          id="main-content"
          tabIndex={-1}
          className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto focus:outline-3 focus:outline-[#c2410c] focus:outline-offset-2 dark:focus:outline-[#fb923c]"
        >
          {voiceBarVisible && (
            <VoiceGuideBar
              voiceGuideEnabled={a11ySettings.voiceGuideEnabled}
              onToggleVoiceGuide={handleToggleVoiceGuide}
              prompt={voiceGuidePrompt}
              onRepeatInstruction={handleRepeatVoiceGuide}
              onStopSpeaking={handleStopVoiceGuide}
              voiceSessionState={voiceSessionState}
              voiceCommandStatus={voiceCommandStatus}
              lastTranscript={lastTranscript}
              dictationTargetLabel={dictationTarget?.label ?? null}
              ambiguousChoice={ambiguousChoice}
              onRequestEnableVoiceCommands={handleRequestEnableVoiceCommands}
              onStopListening={() =>
                stopVoiceCommandSession('Stopped microphone listening.', 'idle')
              }
              hasPendingCommand={hasPendingVoiceCommand}
              onCancelCommand={handleCancelPendingCommand}
              onSelectCommandAlternative={(cmd) =>
                handleExecuteVoiceCommand(cmd)
              }
              onDismissAmbiguous={handleCancelPendingCommand}
              onShowHelpInstruction={handleShowVoiceGuideHelp}
              reducedMotion={a11ySettings.reducedMotion}
            />
          )}

          {activeView === 'overview' && (
            <OverviewView
              onNavigate={navigateToView}
              onStartDemo={() => handleDemoStep(1)}
              onSelectProfileAndBook={handleSelectProfileAndBook}
              onOpenEmergencyModal={handleOpenEmergencyModal}
            />
          )}

          {activeView === 'book' && (
            <BookAndProfileView
              ref={bookViewRef}
              profiles={profiles}
              selectedProfileId={selectedProfileId}
              onSelectProfile={setSelectedProfileId}
              onUpdateProfile={handleUpdateProfile}
              onAddProfile={handleAddProfile}
              places={places}
              preselectedDestination={preselectedDestination}
              preselectedDropOffNote={preselectedDropOffNote}
              onClearPreselectedPlace={() => {
                setPreselectedDestination(null);
                setPreselectedDropOffNote(null);
              }}
              onCreateRide={handleCreateRide}
              defaultSchedulePreset={demoSchedulePreset}
              bookingStep={bookingStep}
              onBookingStepChange={setBookingStep}
              onProfileFocusChange={setProfileFocusMode}
              onRequestFieldDictation={handleRequestFieldDictation}
              onNotifyVoiceAction={(msg) => {
                setVoiceCommandStatus(msg);
                setVoiceSessionState(
                  recognitionRef.current ? 'listening' : 'success'
                );
              }}
              onVoiceUnconfirmedModalChange={setBookUnconfirmedVoiceModalOpen}
            />
          )}

          {activeView === 'tracking' && (
            <TrackingAndRidesView
              rides={rides}
              selectedRideId={selectedRideId}
              onSelectRide={setSelectedRideId}
              onAdvanceRideStatus={handleAdvanceRideStatus}
              onCancelRide={handleCancelRide}
              voiceCancelRequestSeq={trackingCancelRequestSeq}
              voiceCancelDismissSeq={trackingCancelDismissSeq}
              onVoiceCancelPendingChange={setTrackingVoiceCancelPending}
              onSubmitNeedsRating={handleSubmitNeedsRating}
              onSubmitTripRating={handleSubmitTripRating}
              onSendRideMessage={handleSendRideMessage}
              onOpenDriverDesk={() => navigateToView('driver')}
              voiceAnnouncementsEnabled={voiceAnnouncementsEnabled}
              onToggleVoiceAnnouncements={handleToggleVoiceAnnouncements}
              onGenerateShareToken={handleGenerateShareToken}
              onPreviewSharedTrip={handlePreviewSharedTrip}
            />
          )}

          {activeView === 'places' && (
            <AccessiblePlacesView
              places={places}
              onBookRideToPlace={handleBookRideToPlace}
              onSubmitCommunityReport={handleSubmitCommunityReport}
            />
          )}

          {activeView === 'driver' && (
            <DriverPartnerView
              rides={rides}
              driverVerified={driverVerified}
              modules={modules}
              onToggleModuleComplete={handleToggleModuleComplete}
              onSetDriverVerified={setDriverVerified}
              onAcceptRideAsDriver={handleAcceptRideAsDriver}
              onAdvanceRideStatus={handleAdvanceRideStatus}
              onSendRideMessage={handleSendRideMessage}
              onSwitchToCaregiverTracking={(rideId) => {
                setSelectedRideId(rideId);
                navigateToView('tracking');
                setDemoStep(4);
              }}
            />
          )}

          {activeView === 'employer' && (
            <EmployerView
              passes={employerPasses}
              onAddCommutePass={handleAddCommutePass}
            />
          )}

          {activeView === 'hospital' && (
            <HospitalReferralView
              profiles={profiles}
              referrals={referrals}
              onCreateReferral={handleCreateReferral}
            />
          )}

          {activeView === 'accessibility' && (
            <AccessibilitySettingsView
              settings={a11ySettings}
              onUpdateSettings={handleUpdateA11ySettings}
              onResetSettings={handleResetA11ySettings}
              voiceAnnouncementsEnabled={voiceAnnouncementsEnabled}
              onToggleVoiceAnnouncements={handleToggleVoiceAnnouncements}
              voiceGuidePrompt={voiceGuidePrompt}
              onRepeatVoiceGuide={handleRepeatVoiceGuide}
              onStopVoiceGuide={handleStopVoiceGuide}
              voiceSessionState={voiceSessionState}
              voiceCommandStatus={voiceCommandStatus}
              onRequestEnableVoiceCommands={handleRequestEnableVoiceCommands}
              onStopListening={() =>
                stopVoiceCommandSession('Stopped microphone listening.', 'idle')
              }
              hasPendingVoiceCommand={hasPendingVoiceCommand}
              onCancelVoiceCommand={handleCancelPendingCommand}
            />
          )}
        </main>

        <footer className="border-t border-stone-200/80 dark:border-slate-800 bg-[#F6F5F0] dark:bg-[#0B1117] px-4 sm:px-8 py-4 text-xs text-slate-500 dark:text-slate-400 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            Nia · Accessible Mobility &amp; Places in Nairobi · KNBS 2019 &amp; PWD Act 2025
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <nav aria-label="Footer shortcuts" className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => navigateToView('accessibility')}
                className="min-h-[44px] px-2 text-[#0B4F4A] dark:text-teal-300 font-semibold hover:underline"
              >
                Accessibility Settings
              </button>
              {!showDemoBanner && (
                <button
                  type="button"
                  onClick={() => handleDemoStep(1)}
                  className="min-h-[44px] px-2 text-[#C84B14] dark:text-orange-300 font-semibold hover:underline"
                >
                  Open Guided Demo
                </button>
              )}
            </nav>
          </div>
        </footer>
      </div>

      <MicPermissionExplainModal
        isOpen={micExplainModalOpen}
        onClose={() => {
          pendingDictationFieldAfterPermissionRef.current = null;
          setMicExplainModalOpen(false);
        }}
        onConfirmAllowMic={() => {
          const pendingDict = pendingDictationFieldAfterPermissionRef.current;
          pendingDictationFieldAfterPermissionRef.current = null;
          setMicExplainModalOpen(false);
          startVoiceCommandRecognition(pendingDict);
        }}
      />

      <EmergencyModal
        isOpen={emergencyModalOpen}
        onClose={handleCloseEmergencyModal}
        onRestoreFocus={handleRestoreEmergencyModalFocus}
        activeRide={activeRideForSos}
        voiceGuideEnabled={a11ySettings.voiceGuideEnabled}
        voiceGuideInstruction={voiceGuidePrompt.instruction}
        onRepeatVoiceGuide={handleRepeatVoiceGuide}
        onStopVoiceGuide={handleStopVoiceGuide}
      />
    </div>
  );
}
