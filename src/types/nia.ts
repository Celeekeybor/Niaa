export type WorkspaceView =
  | 'overview'
  | 'book'
  | 'tracking'
  | 'places'
  | 'driver'
  | 'employer'
  | 'hospital'
  | 'accessibility';

export type DisabilityCategory =
  | 'wheelchair'
  | 'blind_low_vision'
  | 'deaf_hard_of_hearing'
  | 'neurological_cp'
  | 'elderly_temporary';

export type CommunicationMode =
  | 'voice_and_text'
  | 'text_only_no_calls'
  | 'audio_announcements'
  | 'caregiver_primary';

export type TextScaleOption = 'standard' | 'large' | 'xlarge';

export interface AccessibilitySettings {
  textScale: TextScaleOption;
  highContrast: boolean;
  darkMode: boolean;
  reducedMotion: boolean;
  largeButtons: boolean;
  dyslexiaFont: boolean;
  simplifiedReading: boolean;
  increasedSpacing: boolean;
  visualCaptionsAndTextPref: boolean;
  voiceGuideEnabled: boolean;
}

export interface RideChatMessage {
  id: string;
  senderName: string;
  senderRole: 'Rider' | 'Caregiver' | 'Driver';
  text: string;
  timestamp: string;
}

export interface MobilityProfile {
  id: string;
  name: string;
  age: number;
  relationship: string; // e.g., "Self", "Mother (Caregiver linked)", "Daughter"
  avatar: string | null;
  category: DisabilityCategory;
  wheelchairType: 'none' | 'manual_folding' | 'power_wheelchair' | 'walker_cane';
  rampOrLift: 'none' | 'folding_ramp' | 'hydraulic_lift' | 'low_step_only';
  securingStraps: boolean;
  transferHelp: 'none' | 'kerbside_steady' | 'door_to_door_transfer';
  escortCount: number;
  serviceAnimal: boolean;
  communicationMode: CommunicationMode;
  extraBoardingMinutes: number;
  simplifiedFlow: boolean;
  notes: string;
}

export interface TransportPartner {
  id: string;
  name: string;
  neighborhood: string;
  fleetSummary: string;
  vehicleTypes: Array<'hydraulic_lift_van' | 'folding_ramp_mpv' | 'step_free_sedan'>;
  verifiedVehicles: number;
  verifiedDrivers: number;
  accessibilityPremiumRate: number; // e.g., 0.28 for +28%
  scheduledDiscountRate: number; // e.g., 0.18 for -18% on scheduled/commute pass
  rating: number;
  completedRides: number;
  specialty: string;
}

export type PlaceVerificationState = 'confirmed' | 'reported' | 'not_confirmed';

export interface PlaceAttributes {
  stepFreeEntrance: boolean | null;
  accessibleToilet: boolean | null;
  dropOffBay: boolean | null;
  liftAvailable: boolean | null;
  staffAssistance: boolean | null;
}

export interface AccessiblePlace {
  id: string;
  name: string;
  category: 'Hospital & Clinic' | 'Office & Bank' | 'Shopping & Dining' | 'Public Space';
  neighborhood: string;
  address: string;
  dropOffPoint: string;
  verificationState: PlaceVerificationState;
  verifiedBy: string;
  lastVerifiedDate: string;
  reportCount: number;
  attributes: PlaceAttributes;
  notes: string;
}

export type RideStatus =
  | 'pending_partner'
  | 'driver_assigned'
  | 'en_route'
  | 'arrived_kerb'
  | 'boarding'
  | 'in_transit'
  | 'completed';

export type ScheduleType = 'on_demand' | 'one_off' | 'recurring';

export interface CaregiverAlert {
  id: string;
  timestamp: string;
  title: string;
  detail: string;
  channel: 'SMS & App' | 'Text Only' | 'Audio & App';
}

export interface NeedsRating {
  boardingHandledWell: number; // 1-5
  driverPatient: number; // 1-5
  equipmentReady: boolean;
  comment: string;
}

export interface TripRating {
  driverPunctuality: number; // 1-5
  vehicleCleanliness: number; // 1-5
  qualityOfAssistance: number; // 1-5
  averageRating: number; // 1.0-5.0
  comment: string;
  ratedAt: string;
}

export interface FareBreakdown {
  baseFareKes: number;
  accessibilityPremiumKes: number;
  scheduleDiscountKes: number;
  totalKes: number;
  standardRideHailBenchmarkKes: number;
}

export interface PaymentInfo {
  method: 'mpesa' | 'corporate_invoice';
  mpesaPhone?: string;
  transactionRef?: string;
  status: 'paid' | 'pending_invoice';
  paidAmountKes: number;
  paidAt?: string;
}

export interface RideRequest {
  id: string;
  riderProfileId: string;
  riderName: string;
  bookedByName: string;
  bookedByRole: 'Rider' | 'Caregiver' | 'Employer' | 'Hospital';
  pickup: string;
  destination: string;
  dropOffNote: string;
  distanceKm: number;
  scheduleType: ScheduleType;
  recurringDays: string[]; // e.g., ['Tue', 'Thu']
  timeSlot: string;
  scheduledDateLabel: string;
  partnerId: string;
  partnerName: string;
  driverName: string | null;
  driverPhone: string | null;
  vehiclePlate: string | null;
  vehicleModel: string | null;
  status: RideStatus;
  needsSnapshot: {
    category: DisabilityCategory;
    wheelchairType: MobilityProfile['wheelchairType'];
    rampOrLift: MobilityProfile['rampOrLift'];
    securingStraps: boolean;
    transferHelp: MobilityProfile['transferHelp'];
    escortCount: number;
    serviceAnimal: boolean;
    communicationMode: CommunicationMode;
    extraBoardingMinutes: number;
    notes: string;
  };
  fareBreakdown: FareBreakdown;
  paymentInfo?: PaymentInfo;
  caregiverAlerts: CaregiverAlert[];
  messages?: RideChatMessage[];
  needsRating?: NeedsRating;
  tripRating?: TripRating;
  shareToken?: string;
  sharedAt?: string;
  createdAt: string;
}

export interface TrainingModule {
  id: string;
  number: string;
  title: string;
  durationMinutes: number;
  summary: string;
  keyTakeaways: string[];
  completed: boolean;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface EmployeeCommutePass {
  id: string;
  employeeName: string;
  department: string;
  mobilityNeedSummary: string;
  route: string;
  schedule: string;
  monthlyPassKes: number;
  tripsThisMonth: number;
  status: 'Active' | 'Paused';
}

export interface HospitalReferral {
  id: string;
  clinicName: string;
  clinicianName: string;
  patientName: string;
  mobilityCategory: string;
  partnerName: string;
  destination: string;
  recurringSchedule: string;
  sessionsRemaining: number;
  createdAt: string;
}

export type UserRole = 'rider' | 'caregiver' | 'driver' | 'employer' | 'hospital';

export type MobilityFocus =
  | 'wheelchair'
  | 'blind_low_vision'
  | 'deaf_hard_of_hearing'
  | 'neurological_cp'
  | 'elderly_temporary'
  | 'general_support';

export interface NiaUserAccount {
  uid: string;
  displayName: string;
  role: UserRole;
  neighborhood: string;
  mobilityFocus: MobilityFocus;
  onboardingComplete: boolean;
  email: string;
  phone: string;
  emergencyContact: string;
  photoURL: string | null;
}
