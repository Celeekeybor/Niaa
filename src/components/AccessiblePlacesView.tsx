import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  HelpCircle,
  MapPin,
  PlusCircle,
  Search,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import {
  AccessiblePlace,
  PlaceAttributes,
  PlaceVerificationState,
} from '../types/nia';
import { AccessibleModal } from './AccessibleModal';

interface AccessiblePlacesViewProps {
  places: AccessiblePlace[];
  onBookRideToPlace: (place: AccessiblePlace) => void;
  onSubmitCommunityReport: (
    placeId: string,
    attributes: PlaceAttributes,
    dropOffNote: string,
    notes: string
  ) => void;
}

const STATE_LABELS: Record<PlaceVerificationState, string> = {
  confirmed: 'Confirmed accessible',
  reported: 'Reported by users',
  not_confirmed: 'Not confirmed',
};

function renderAttrValue(val: boolean | null, label: string) {
  if (val === true) {
    return (
      <li className="flex items-center gap-1.5 text-xs text-teal-800 dark:text-teal-300 font-semibold">
        <CheckCircle2
          className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400 shrink-0"
          aria-hidden="true"
        />
        <span>{label}: Yes</span>
      </li>
    );
  }
  if (val === false) {
    return (
      <li className="flex items-center gap-1.5 text-xs text-red-800 dark:text-red-300 font-semibold">
        <AlertCircle
          className="w-3.5 h-3.5 text-red-700 dark:text-red-400 shrink-0"
          aria-hidden="true"
        />
        <span>{label}: Limited / No</span>
      </li>
    );
  }
  return (
    <li className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300 font-medium">
      <HelpCircle
        className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300 shrink-0"
        aria-hidden="true"
      />
      <span>{label}: Unknown</span>
    </li>
  );
}

export const AccessiblePlacesView: React.FC<AccessiblePlacesViewProps> = ({
  places,
  onBookRideToPlace,
  onSubmitCommunityReport,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [stateFilter, setStateFilter] = useState<
    'all' | PlaceVerificationState
  >('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [featureFilters, setFeatureFilters] = useState<{
    stepFreeEntrance: boolean;
    accessibleToilet: boolean;
    dropOffBay: boolean;
    liftAvailable: boolean;
  }>({
    stepFreeEntrance: false,
    accessibleToilet: false,
    dropOffBay: false,
    liftAvailable: false,
  });
  const [checkingPlace, setCheckingPlace] = useState<AccessiblePlace | null>(
    null
  );
  const [reportConfirmation, setReportConfirmation] = useState<string | null>(
    null
  );

  // Community check form (preserves null = Unknown)
  const [stepFree, setStepFree] = useState<boolean | null>(true);
  const [toilet, setToilet] = useState<boolean | null>(null);
  const [dropBay, setDropBay] = useState<boolean | null>(true);
  const [lift, setLift] = useState<boolean | null>(null);
  const [staffHelp, setStaffHelp] = useState<boolean | null>(true);
  const [dropOffInput, setDropOffInput] = useState('');
  const [notesInput, setNotesInput] = useState('');
  const [modalError, setModalError] = useState<string | null>(null);
  const modalErrorRef = useRef<HTMLDivElement | null>(null);

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    stateFilter !== 'all' ||
    categoryFilter !== 'all' ||
    featureFilters.stepFreeEntrance ||
    featureFilters.accessibleToilet ||
    featureFilters.dropOffBay ||
    featureFilters.liftAvailable;

  const clearAllFilters = () => {
    setSearchQuery('');
    setStateFilter('all');
    setCategoryFilter('all');
    setFeatureFilters({
      stepFreeEntrance: false,
      accessibleToilet: false,
      dropOffBay: false,
      liftAvailable: false,
    });
  };

  const filteredPlaces = useMemo(() => {
    return places.filter((p) => {
      const matchesState =
        stateFilter === 'all' || p.verificationState === stateFilter;
      const matchesCat =
        categoryFilter === 'all' || p.category === categoryFilter;
      const matchesFeatures =
        (!featureFilters.stepFreeEntrance ||
          p.attributes.stepFreeEntrance === true) &&
        (!featureFilters.accessibleToilet ||
          p.attributes.accessibleToilet === true) &&
        (!featureFilters.dropOffBay || p.attributes.dropOffBay === true) &&
        (!featureFilters.liftAvailable || p.attributes.liftAvailable === true);
      const q = searchQuery.trim().toLowerCase();
      const matchesQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.neighborhood.toLowerCase().includes(q) ||
        p.address.toLowerCase().includes(q);
      return matchesState && matchesCat && matchesFeatures && matchesQ;
    });
  }, [places, searchQuery, stateFilter, categoryFilter, featureFilters]);

  const openCheckModal = (place: AccessiblePlace) => {
    setCheckingPlace(place);
    setStepFree(place.attributes.stepFreeEntrance);
    setToilet(place.attributes.accessibleToilet);
    setDropBay(place.attributes.dropOffBay);
    setLift(place.attributes.liftAvailable);
    setStaffHelp(place.attributes.staffAssistance);
    setDropOffInput(place.dropOffPoint);
    setNotesInput(place.notes);
    setModalError(null);
  };

  const handleSaveReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkingPlace) return;
    if (!dropOffInput.trim()) {
      setModalError(
        'Please provide the best accessible drop-off point for drivers.'
      );
      window.requestAnimationFrame(() => {
        modalErrorRef.current?.focus();
      });
      return;
    }
    setModalError(null);
    const venueName = checkingPlace.name;
    onSubmitCommunityReport(
      checkingPlace.id,
      {
        stepFreeEntrance: stepFree,
        accessibleToilet: toilet,
        dropOffBay: dropBay,
        liftAvailable: lift,
        staffAssistance: staffHelp,
      },
      dropOffInput.trim(),
      notesInput.trim()
    );
    setCheckingPlace(null);
    setReportConfirmation(
      `Saved community accessibility report for ${venueName}. Status updated to Reported by users.`
    );
  };

  return (
    <div className="space-y-6">
      <section
        aria-labelledby="places-directory-heading"
        className="nia-card rounded-3xl p-6 sm:p-8 nia-surface"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-stone-200/80 dark:border-slate-800">
          <div className="nia-reading-constrain">
            <h1
              id="places-directory-heading"
              className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight"
            >
              Accessible Places Directory (Nairobi)
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 nia-muted mt-1 leading-relaxed">
              Every venue clearly separates{' '}
              <strong>Confirmed accessible</strong>,{' '}
              <strong>Reported by users</strong>, and{' '}
              <strong>Not confirmed</strong> status, with step-free entrances,
              accessible toilets, parking bays, lifts, and last verification
              dates.
            </p>
          </div>
          <div
            role="status"
            aria-live="polite"
            className="text-xs text-slate-700 dark:text-slate-300 font-mono tabular-nums shrink-0"
          >
            Showing {filteredPlaces.length} of {places.length} Nairobi venues
          </div>
        </div>

        {reportConfirmation && (
          <div
            role="status"
            aria-live="polite"
            className="mt-4 p-3 rounded-xl bg-teal-50 dark:bg-teal-950/60 border border-teal-400 dark:border-teal-600 text-xs font-semibold text-teal-950 dark:text-teal-100 flex items-center gap-2"
          >
            <CheckCircle2
              className="w-4 h-4 text-teal-700 dark:text-teal-300 shrink-0"
              aria-hidden="true"
            />
            <span>{reportConfirmation}</span>
          </div>
        )}

        {/* Search & Filter Controls */}
        <div
          role="search"
          aria-label="Search and filter accessible Nairobi places"
          className="mt-5 space-y-3"
        >
          <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <label htmlFor="places-search-input" className="sr-only">
                Search accessible hospitals, restaurants, offices, or areas in
                Nairobi
              </label>
              <Search
                className="w-4 h-4 text-slate-500 dark:text-slate-300 absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                id="places-search-input"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search hospital, restaurant, office, Westlands..."
                className="w-full min-h-[44px] pl-10 pr-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div
                role="group"
                aria-label="Filter by verification status"
                className="flex flex-wrap items-center gap-1 p-1 bg-[#FAF9F6] dark:bg-slate-800 border border-stone-200 dark:border-slate-700 rounded-xl"
              >
                {(
                  [
                    { id: 'all', label: 'All Statuses' },
                    { id: 'confirmed', label: 'Confirmed' },
                    { id: 'reported', label: 'Reported' },
                    { id: 'not_confirmed', label: 'Not Confirmed' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={stateFilter === tab.id}
                    onClick={() => setStateFilter(tab.id)}
                    className={`px-3 py-2 min-h-[44px] rounded-lg text-xs font-semibold transition-all ${
                      stateFilter === tab.id
                        ? 'bg-[#0B4F4A] dark:bg-teal-700 text-white shadow-xs'
                        : 'text-slate-700 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div>
                <label htmlFor="places-category-select" className="sr-only">
                  Filter by venue category
                </label>
                <select
                  id="places-category-select"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100"
                >
                  <option value="all">All Venue Types</option>
                  <option value="Hospital & Clinic">Hospitals & Clinics</option>
                  <option value="Office & Bank">Offices & Banks</option>
                  <option value="Shopping & Dining">
                    Restaurants & Shopping
                  </option>
                  <option value="Public Space">Public Spaces</option>
                </select>
              </div>
            </div>
          </div>

          {/* Physical Feature Filters */}
          <fieldset className="pt-3 border-t border-slate-200/80 dark:border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <legend className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Filter by Confirmed Accessibility Features:
              </legend>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="min-h-[44px] px-2.5 text-xs font-semibold text-[#C84B14] dark:text-orange-300 hover:underline"
                >
                  Clear filters
                </button>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { key: 'stepFreeEntrance', label: 'Step-free entrance' },
                  { key: 'accessibleToilet', label: 'Accessible toilet' },
                  { key: 'dropOffBay', label: 'Kerb drop-off bay' },
                  { key: 'liftAvailable', label: 'Lift / elevator' },
                ] as const
              ).map((feat) => {
                const active = featureFilters[feat.key];
                return (
                  <button
                    key={feat.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      setFeatureFilters((prev) => ({
                        ...prev,
                        [feat.key]: !prev[feat.key],
                      }))
                    }
                    className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-[#0B4F4A] dark:bg-teal-700 border-[#0B4F4A] dark:border-teal-500 text-white'
                        : 'bg-white dark:bg-slate-800 border-stone-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-stone-50 dark:hover:bg-slate-700'
                    }`}
                  >
                    {feat.label}
                  </button>
                );
              })}
            </div>
          </fieldset>
        </div>
      </section>

      {/* Places Grid */}
      {filteredPlaces.length === 0 ? (
        <section
          role="status"
          aria-live="polite"
          aria-labelledby="places-empty-heading"
          className="nia-card rounded-3xl p-10 text-center nia-surface space-y-4"
        >
          <div>
            <h2
              id="places-empty-heading"
              className="font-display text-lg font-bold text-slate-900 dark:text-white"
            >
              No matching Nairobi venues
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              Clear your filters to inspect all hospitals, clinics, restaurants,
              offices, and public spaces.
            </p>
          </div>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="min-h-[44px] inline-flex items-center justify-center px-4 py-2 rounded-xl bg-[#0B4F4A] dark:bg-teal-700 text-white text-xs font-semibold hover:bg-[#083D39] dark:hover:bg-teal-600 transition-colors"
            >
              Reset All Filters
            </button>
          )}
        </section>
      ) : (
        <section
          aria-label="Nairobi accessible places directory results"
          className="grid grid-cols-1 lg:grid-cols-2 gap-5"
        >
          {filteredPlaces.map((place) => {
            const StateIcon =
              place.verificationState === 'confirmed'
                ? ShieldCheck
                : place.verificationState === 'reported'
                ? ShieldAlert
                : HelpCircle;

            const stateTone =
              place.verificationState === 'confirmed'
                ? 'bg-teal-50 dark:bg-teal-950/60 border-teal-200 dark:border-teal-800 text-teal-900 dark:text-teal-200'
                : place.verificationState === 'reported'
                ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200'
                : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200';

            return (
              <article
                key={place.id}
                aria-labelledby={`place-heading-${place.id}`}
                className="nia-card rounded-3xl p-6 sm:p-7 flex flex-col justify-between gap-4 nia-surface hover:border-stone-300 dark:hover:border-slate-600 transition-colors"
              >
                <div className="space-y-3.5">
                  {/* Metadata + Icon & Text 3-State Verification Status (never color alone) */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="text-slate-600 dark:text-slate-300 nia-muted font-medium">
                      <span>{place.category}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{place.neighborhood}</span>
                    </div>
                    <div
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border font-semibold ${stateTone}`}
                    >
                      <StateIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{STATE_LABELS[place.verificationState]}</span>
                    </div>
                  </div>

                  <div>
                    <h2
                      id={`place-heading-${place.id}`}
                      className="font-display text-lg font-bold text-slate-900 dark:text-white leading-snug"
                    >
                      {place.name}
                    </h2>
                    <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                      {place.address}
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#FAF9F6] dark:bg-slate-800/65 border border-stone-200/90 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200">
                    <span className="font-semibold text-slate-900 dark:text-white">
                      Parking & Drop-Off Bay:{' '}
                    </span>
                    {place.dropOffPoint}
                  </div>

                  {/* 5 Explicit Physical Attributes */}
                  <ul
                    aria-label={`Accessibility features for ${place.name}`}
                    className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-0.5"
                  >
                    {renderAttrValue(
                      place.attributes.stepFreeEntrance,
                      'Step-free entry'
                    )}
                    {renderAttrValue(
                      place.attributes.accessibleToilet,
                      'Accessible toilet'
                    )}
                    {renderAttrValue(place.attributes.dropOffBay, 'Drop-off bay')}
                    {renderAttrValue(place.attributes.liftAvailable, 'Lift')}
                    {renderAttrValue(
                      place.attributes.staffAssistance,
                      'Staff assistance'
                    )}
                  </ul>

                  <p className="text-xs text-slate-700 dark:text-slate-300 nia-muted leading-relaxed">
                    {place.notes}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-slate-600 dark:text-slate-300 font-mono tabular-nums">
                    {place.verifiedBy} · Last checked {place.lastVerifiedDate}
                    {place.reportCount > 0
                      ? ` · ${place.reportCount} reports`
                      : ''}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => openCheckModal(place)}
                      className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                    >
                      <PlusCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        {place.verificationState === 'not_confirmed'
                          ? 'Help Us Check'
                          : 'Update Report'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onBookRideToPlace(place)}
                      className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#C84B14] text-white text-xs font-semibold hover:bg-[#A53B0C] transition-colors shadow-xs"
                    >
                      <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Book Ride Here</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Community Verification Modal (Focus-Trapped) */}
      <AccessibleModal
        isOpen={Boolean(checkingPlace)}
        onClose={() => setCheckingPlace(null)}
        labelledBy="check-place-title"
        describedBy="check-place-desc"
      >
        {checkingPlace && (
          <form
            onSubmit={handleSaveReport}
            noValidate
            className="p-6 sm:p-7 space-y-4"
          >
            <div>
              <div className="text-xs font-semibold text-teal-800 dark:text-teal-300">
                Community Accessibility Report
              </div>
              <h2
                id="check-place-title"
                className="font-display text-lg font-bold text-slate-900 dark:text-white mt-0.5"
              >
                {checkingPlace.name}
              </h2>
              <p
                id="check-place-desc"
                className="text-xs text-slate-600 dark:text-slate-300 mt-1"
              >
                Community submissions update status to “Reported by users” until
                partner verification confirms them. Leave any uninspected feature
                as Unknown.
              </p>
            </div>

            {modalError && (
              <div
                ref={modalErrorRef}
                id="check-place-error"
                role="alert"
                tabIndex={-1}
                className="p-3 rounded-lg bg-red-50 dark:bg-red-950/60 border border-red-400 dark:border-red-600 text-xs font-semibold text-red-900 dark:text-red-100 focus:outline-3 focus:outline-[#c2410c] focus:outline-offset-2 dark:focus:outline-[#fb923c]"
              >
                {modalError}
              </div>
            )}

            <fieldset>
              <legend className="text-xs font-semibold text-slate-800 dark:text-slate-200 mb-2">
                Observed Accessibility Features
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                {[
                  {
                    id: 'check-stepfree',
                    label: 'Step-free entrance',
                    state: stepFree,
                    set: setStepFree,
                  },
                  {
                    id: 'check-toilet',
                    label: 'Accessible toilet',
                    state: toilet,
                    set: setToilet,
                  },
                  {
                    id: 'check-dropbay',
                    label: 'Clear kerb drop-off bay',
                    state: dropBay,
                    set: setDropBay,
                  },
                  {
                    id: 'check-lift',
                    label: 'Working lift / elevator',
                    state: lift,
                    set: setLift,
                  },
                  {
                    id: 'check-staff',
                    label: 'Trained staff assistance',
                    state: staffHelp,
                    set: setStaffHelp,
                  },
                ].map((item) => (
                  <div
                    key={item.id}
                    className="p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 space-y-1"
                  >
                    <label
                      htmlFor={item.id}
                      className="block text-xs font-semibold text-slate-800 dark:text-slate-100"
                    >
                      {item.label}
                    </label>
                    <select
                      id={item.id}
                      value={
                        item.state === null
                          ? 'unknown'
                          : item.state
                          ? 'yes'
                          : 'no'
                      }
                      onChange={(e) => {
                        const v = e.target.value;
                        item.set(
                          v === 'unknown' ? null : v === 'yes' ? true : false
                        );
                      }}
                      className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100"
                    >
                      <option value="yes">Yes — Confirmed available</option>
                      <option value="no">No / Limited</option>
                      <option value="unknown">Unknown / Not checked</option>
                    </select>
                  </div>
                ))}
              </div>
            </fieldset>

            <div>
              <label
                htmlFor="check-dropoff-input"
                className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1"
              >
                Best Accessible Drop-Off Point for Drivers (required)
              </label>
              <input
                id="check-dropoff-input"
                type="text"
                required
                aria-required="true"
                aria-invalid={Boolean(modalError)}
                aria-describedby={modalError ? 'check-place-error' : undefined}
                value={dropOffInput}
                onChange={(e) => {
                  setDropOffInput(e.target.value);
                  if (modalError) setModalError(null);
                }}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="check-notes-input"
                className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1"
              >
                Field Notes (ramps, doorway widths, guard support)
              </label>
              <textarea
                id="check-notes-input"
                rows={2}
                value={notesInput}
                onChange={(e) => setNotesInput(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              />
            </div>

            <div className="flex flex-wrap justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCheckingPlace(null)}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#C84B14] text-white text-xs font-semibold hover:bg-[#A53B0C] transition-colors"
              >
                Submit Accessibility Report
              </button>
            </div>
          </form>
        )}
      </AccessibleModal>
    </div>
  );
};
