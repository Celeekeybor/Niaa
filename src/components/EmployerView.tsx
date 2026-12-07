import React, { useMemo, useRef, useState } from 'react';
import {
  Building2,
  Calculator,
  Download,
  Plus,
  ShieldCheck,
} from 'lucide-react';
import { EmployeeCommutePass } from '../types/nia';
import { formatKes } from '../data/mockNairobiData';

interface EmployerViewProps {
  passes: EmployeeCommutePass[];
  onAddCommutePass: (pass: EmployeeCommutePass) => void;
}

export const EmployerView: React.FC<EmployerViewProps> = ({
  passes,
  onAddCommutePass,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [employeeName, setEmployeeName] = useState('');
  const [department, setDepartment] = useState('Operations');
  const [needSummary, setNeedSummary] = useState(
    'Manual Wheelchair · Folding Ramp'
  );
  const [route, setRoute] = useState('Kilimani → Upper Hill HQ');
  const [schedule, setSchedule] = useState('Mon–Fri · 08:00 AM & 05:00 PM');
  const [monthlyPassKes, setMonthlyPassKes] = useState(16200);
  const [formError, setFormError] = useState<string | null>(null);
  const formErrorRef = useRef<HTMLDivElement | null>(null);
  const [exportConfirmation, setExportConfirmation] = useState<string | null>(
    null
  );

  const totalStaff = 140;
  const pwdEmployeesCount = passes.length + 4;
  const quotaPct = ((pwdEmployeesCount / totalStaff) * 100).toFixed(1);
  const totalMonthlySpendKes = passes.reduce(
    (sum, p) => sum + p.monthlyPassKes,
    0
  );
  const totalTripsMonth = passes.reduce((sum, p) => sum + p.tripsThisMonth, 0);

  // Cost Estimation Tool state
  const [estEmployees, setEstEmployees] = useState<number>(passes.length);
  const [estDaysPerWeek, setEstDaysPerWeek] = useState<number>(5);
  const [estCorridorId, setEstCorridorId] = useState<
    'inner' | 'westlands' | 'karen'
  >('inner');

  const CORRIDOR_BENCHMARKS = {
    inner: {
      label: 'Kilimani / Kileleshwa ↔ Upper Hill (~7 km)',
      niaPerTrip: 435,
      privateTaxiPerTrip: 690,
      publicTransitWithFallbackPerTrip: 500,
      matatuBaseFare: 120,
    },
    westlands: {
      label: 'Westlands / Parklands ↔ CBD (~8.5 km)',
      niaPerTrip: 485,
      privateTaxiPerTrip: 760,
      publicTransitWithFallbackPerTrip: 550,
      matatuBaseFare: 130,
    },
    karen: {
      label: 'Karen / Lavington ↔ Upper Hill (~13 km)',
      niaPerTrip: 670,
      privateTaxiPerTrip: 1050,
      publicTransitWithFallbackPerTrip: 740,
      matatuBaseFare: 170,
    },
  };

  const costProjection = useMemo(() => {
    const benchmark = CORRIDOR_BENCHMARKS[estCorridorId];
    const tripsPerEmployeePerMonth = Math.round(estDaysPerWeek * 4.33 * 2);
    const totalMonthlyTrips = estEmployees * tripsPerEmployeePerMonth;

    const niaMonthly = totalMonthlyTrips * benchmark.niaPerTrip;
    const taxiMonthly = totalMonthlyTrips * benchmark.privateTaxiPerTrip;
    const publicTransitMonthly =
      totalMonthlyTrips * benchmark.publicTransitWithFallbackPerTrip;

    return {
      benchmark,
      tripsPerEmployeePerMonth,
      totalMonthlyTrips,
      niaMonthly,
      taxiMonthly,
      publicTransitMonthly,
      savingsVsTaxiMonthly: taxiMonthly - niaMonthly,
      savingsVsPublicMonthly: publicTransitMonthly - niaMonthly,
      annualSavingsVsTaxi: (taxiMonthly - niaMonthly) * 12,
    };
  }, [estEmployees, estDaysPerWeek, estCorridorId]);

  const handleExportCsv = () => {
    const header = [
      'Employee Name',
      'Department',
      'Mobility Need',
      'Corridor Route',
      'Schedule',
      'Trips This Month',
      'Monthly Commute Pass (KES)',
      'Status',
    ];
    const rows = passes.map((p) => [
      p.employeeName,
      p.department,
      p.mobilityNeedSummary,
      p.route,
      p.schedule,
      String(p.tripsThisMonth),
      String(p.monthlyPassKes),
      p.status,
    ]);
    const summaryRow = [
      'PWD Act 2025 Quota Summary',
      `Total Staff: ${totalStaff}`,
      `PWD Staff: ${pwdEmployeesCount} (${quotaPct}%)`,
      'Statutory Minimum: 5.0%',
      'Compliance: Met',
      String(totalTripsMonth),
      String(totalMonthlySpendKes),
      'Annual Report Ready',
    ];

    const csvContent = [header, ...rows, summaryRow]
      .map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')
      )
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'nia-pwd-act-2025-quota-commute-report.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setExportConfirmation(
      'Exported nia-pwd-act-2025-quota-commute-report.csv'
    );
    window.setTimeout(() => setExportConfirmation(null), 3500);
  };

  const handleCreatePass = (e: React.FormEvent) => {
    e.preventDefault();
    if (employeeName.trim().length < 2) {
      setFormError('Please enter the employee full name before issuing a pass.');
      window.requestAnimationFrame(() => {
        formErrorRef.current?.focus();
      });
      return;
    }
    if (!Number.isFinite(Number(monthlyPassKes)) || Number(monthlyPassKes) < 1000) {
      setFormError(
        'Enter a valid monthly commute pass amount (at least KES 1,000).'
      );
      window.requestAnimationFrame(() => {
        formErrorRef.current?.focus();
      });
      return;
    }
    setFormError(null);
    onAddCommutePass({
      id: `emp-${Date.now()}`,
      employeeName: employeeName.trim(),
      department,
      mobilityNeedSummary: needSummary,
      route,
      schedule,
      monthlyPassKes: Number(monthlyPassKes) || 16000,
      tripsThisMonth: 0,
      status: 'Active',
    });
    setEmployeeName('');
    setShowAddForm(false);
    setExportConfirmation(
      `Issued corporate commute pass for ${employeeName.trim()}.`
    );
    window.setTimeout(() => setExportConfirmation(null), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Header & CSV Export */}
      <section
        aria-labelledby="employer-portal-heading"
        className="nia-card rounded-3xl p-6 sm:p-8 nia-surface flex flex-col lg:flex-row lg:items-center justify-between gap-4"
      >
        <div className="nia-reading-constrain">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#0B4F4A] dark:text-teal-300">
            <Building2 className="w-4 h-4" aria-hidden="true" />
            <span>East African Logistics Ltd · Upper Hill HQ (140 Staff)</span>
          </div>
          <h1
            id="employer-portal-heading"
            className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1"
          >
            Employer Quota & Commute Pass Portal
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 nia-muted mt-1 leading-relaxed">
            Under the Persons with Disabilities Act 2025, employers with 20+
            staff must reserve 5% of jobs for{' '}
            <abbr title="Persons with Disabilities">PWDs</abbr>. Nia corporate
            commute passes remove the Nairobi commute barrier and generate
            compliance reports.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            aria-expanded={showAddForm}
            onClick={() => {
              setShowAddForm((v) => !v);
              setFormError(null);
            }}
            className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-stone-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs font-semibold hover:bg-[#FAF9F6] dark:hover:bg-slate-700 transition-colors"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add Employee Pass</span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#C84B14] text-white text-xs font-semibold hover:bg-[#A53B0C] shadow-xs transition-colors"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Export Quota Report (CSV)</span>
          </button>
        </div>
      </section>

      {exportConfirmation && (
        <div
          role="status"
          aria-live="polite"
          className="bg-teal-50 dark:bg-teal-950/60 border border-teal-300 dark:border-teal-700 rounded-xl px-4 py-3 text-xs font-semibold text-teal-950 dark:text-teal-100 flex items-center gap-2"
        >
          <ShieldCheck
            className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0"
            aria-hidden="true"
          />
          <span>{exportConfirmation}</span>
        </div>
      )}

      {/* 4 Compliance & Revenue KPIs */}
      <section
        aria-label="Employer compliance and commute metrics"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <div className="nia-card rounded-3xl p-5 sm:p-6 nia-surface">
          <div className="font-mono text-2xl font-bold tabular-nums text-[#0B4F4A] dark:text-teal-300">
            {quotaPct}%
          </div>
          <div className="text-sm font-semibold text-slate-900 dark:text-white mt-1">
            PWD Workforce Share ({pwdEmployeesCount}/{totalStaff})
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-300 mt-1">
            Exceeds 5.0% Persons with Disabilities Act 2025 target
          </div>
        </div>

        <div className="nia-card rounded-3xl p-5 sm:p-6 nia-surface">
          <div className="font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {passes.length}
          </div>
          <div className="text-sm font-semibold text-slate-900 dark:text-white mt-1">
            Active Commute Passes
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-300 mt-1">
            Guaranteed matched accessible vehicle Mon–Fri
          </div>
        </div>

        <div className="nia-card rounded-3xl p-5 sm:p-6 nia-surface">
          <div className="font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {totalTripsMonth}
          </div>
          <div className="text-sm font-semibold text-slate-900 dark:text-white mt-1">
            Staff Rides This Month
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-300 mt-1">
            99.2% on-time arrival across Upper Hill & CBD
          </div>
        </div>

        <div className="nia-card rounded-3xl p-5 sm:p-6 nia-surface">
          <div className="font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {formatKes(totalMonthlySpendKes)}
          </div>
          <div className="text-sm font-semibold text-slate-900 dark:text-white mt-1">
            Monthly Corporate Invoice
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-300 mt-1">
            Includes corporate subscription + 18% pass savings
          </div>
        </div>
      </section>

      {/* Add Employee Commute Pass Form */}
      {showAddForm && (
        <form
          onSubmit={handleCreatePass}
          noValidate
          className="nia-card rounded-3xl p-6 sm:p-7 space-y-4 nia-surface"
        >
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Issue New Employee Commute Pass
          </h2>

          {formError && (
            <div
              ref={formErrorRef}
              id="emp-pass-error"
              role="alert"
              tabIndex={-1}
              className="p-3 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-300 dark:border-red-700 text-xs font-semibold text-red-900 dark:text-red-100 focus:outline-3 focus:outline-[#c2410c] focus:outline-offset-2 dark:focus:outline-[#fb923c]"
            >
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="emp-pass-name"
                className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1"
              >
                Employee Name (required)
              </label>
              <input
                id="emp-pass-name"
                type="text"
                required
                aria-required="true"
                aria-invalid={Boolean(formError && employeeName.trim().length < 2)}
                aria-describedby={formError ? 'emp-pass-error' : undefined}
                value={employeeName}
                onChange={(e) => {
                  setEmployeeName(e.target.value);
                  if (formError) setFormError(null);
                }}
                placeholder="e.g. Mary Wambui"
                className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label
                htmlFor="emp-pass-dept"
                className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1"
              >
                Department
              </label>
              <input
                id="emp-pass-dept"
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label
                htmlFor="emp-pass-need"
                className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1"
              >
                Mobility Profile Requirement
              </label>
              <select
                id="emp-pass-need"
                value={needSummary}
                onChange={(e) => setNeedSummary(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              >
                <option value="Manual Wheelchair · Folding Ramp">
                  Manual Wheelchair · Folding Ramp
                </option>
                <option value="Power Wheelchair · Hydraulic Lift">
                  Power Wheelchair · Hydraulic Lift
                </option>
                <option value="Deaf Rider · Text-Only Protocol">
                  Deaf Rider · Text-Only Protocol
                </option>
                <option value="Blind / Low Vision · Audio & Guide Dog">
                  Blind / Low Vision · Audio & Guide Dog
                </option>
              </select>
            </div>
            <div>
              <label
                htmlFor="emp-pass-route"
                className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1"
              >
                Commute Corridor
              </label>
              <input
                id="emp-pass-route"
                type="text"
                value={route}
                onChange={(e) => setRoute(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label
                htmlFor="emp-pass-schedule"
                className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1"
              >
                Schedule
              </label>
              <input
                id="emp-pass-schedule"
                type="text"
                value={schedule}
                onChange={(e) => setSchedule(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label
                htmlFor="emp-pass-cost"
                className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1"
              >
                Monthly Pass (<abbr title="Kenya Shillings">KES</abbr>)
              </label>
              <input
                id="emp-pass-cost"
                type="number"
                inputMode="numeric"
                min={1000}
                value={monthlyPassKes}
                aria-describedby="emp-pass-cost-hint"
                onChange={(e) => {
                  setMonthlyPassKes(Number(e.target.value));
                  if (formError) setFormError(null);
                }}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100"
              />
              <p
                id="emp-pass-cost-hint"
                className="text-xs text-slate-600 dark:text-slate-300 mt-1"
              >
                Numeric monthly budget in Kenya Shillings (minimum 1,000).
              </p>
            </div>
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-stone-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-[#FAF9F6] dark:hover:bg-slate-700 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#C84B14] text-white text-xs font-semibold hover:bg-[#A53B0C] shadow-xs transition-colors"
            >
              Issue Commute Pass
            </button>
          </div>
        </form>
      )}

      {/* Employee Commute Pass Table */}
      <section
        aria-labelledby="employer-passes-heading"
        className="nia-card rounded-3xl p-6 sm:p-7 nia-surface"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-stone-200/80 dark:border-slate-800">
          <div>
            <h2
              id="employer-passes-heading"
              className="font-display text-lg font-bold text-slate-900 dark:text-white"
            >
              Employee Commute Passes & B2B Ledger
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 nia-muted">
              Active employee accessible commute passes billed monthly.
            </p>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <caption className="sr-only">
              Employee accessible commute passes and monthly billing summary
            </caption>
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700 text-xs uppercase tracking-wider text-slate-600 dark:text-slate-300">
                <th scope="col" className="py-3 pr-4 font-semibold">
                  Employee
                </th>
                <th scope="col" className="py-3 px-4 font-semibold">
                  Department
                </th>
                <th scope="col" className="py-3 px-4 font-semibold">
                  Attached Mobility Need
                </th>
                <th scope="col" className="py-3 px-4 font-semibold">
                  Route & Schedule
                </th>
                <th scope="col" className="py-3 px-4 font-semibold text-right">
                  Trips
                </th>
                <th scope="col" className="py-3 pl-4 font-semibold text-right">
                  Monthly Pass
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {passes.map((p) => (
                <tr
                  key={p.id}
                  className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <th
                    scope="row"
                    className="py-3 pr-4 font-semibold text-slate-900 dark:text-white whitespace-nowrap text-left"
                  >
                    {p.employeeName}
                  </th>
                  <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    {p.department}
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-800 dark:text-slate-200">
                    {p.mobilityNeedSummary}
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-300">
                    <div className="font-medium text-slate-900 dark:text-white">
                      {p.route}
                    </div>
                    <div>{p.schedule}</div>
                  </td>
                  <td className="py-3 px-4 font-mono text-xs tabular-nums text-right text-slate-700 dark:text-slate-200">
                    {p.tripsThisMonth}
                  </td>
                  <td className="py-3 pl-4 font-mono text-xs font-semibold tabular-nums text-right text-slate-900 dark:text-white whitespace-nowrap">
                    {formatKes(p.monthlyPassKes)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Transit Cost Estimation & Monthly Savings Tool */}
      <section
        aria-labelledby="employer-estimator-heading"
        className="nia-card rounded-3xl p-6 sm:p-7 space-y-5 nia-surface"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-stone-200/80 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0B4F4A] dark:text-teal-300">
              <Calculator className="w-4 h-4" aria-hidden="true" />
              <span>Employer Transit Savings Estimator</span>
            </div>
            <h2
              id="employer-estimator-heading"
              className="font-display text-lg font-bold text-slate-900 dark:text-white mt-0.5"
            >
              Monthly Cost Projection: Nia vs. Public Transit & Private Taxis
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 nia-muted mt-0.5">
              Compare predictable Nia corporate commute passes against private
              on-demand taxis and standard Nairobi public transit.
            </p>
          </div>
          <div className="text-left lg:text-right">
            <div className="text-xs text-slate-600 dark:text-slate-300">
              Projected Monthly Savings vs. Private Taxis
            </div>
            <div className="font-mono text-xl font-bold tabular-nums text-[#0B4F4A] dark:text-teal-300">
              {formatKes(costProjection.savingsVsTaxiMonthly)} / mo
            </div>
          </div>
        </div>

        {/* Interactive Estimator Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-2xl bg-[#FAF9F6] dark:bg-slate-800/60 border border-stone-200 dark:border-slate-700">
          <div>
            <label
              htmlFor="est-employees-input"
              className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1"
            >
              PWD Employees on Commute Pass
            </label>
            <input
              id="est-employees-input"
              type="number"
              inputMode="numeric"
              min={1}
              max={100}
              aria-describedby="est-employees-hint"
              value={estEmployees}
              onChange={(e) =>
                setEstEmployees(Math.max(1, Number(e.target.value) || 1))
              }
              className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100"
            />
            <p
              id="est-employees-hint"
              className="text-xs text-slate-600 dark:text-slate-300 mt-1"
            >
              Enter 1 to 100 employees.
            </p>
          </div>

          <div>
            <label
              htmlFor="est-days-select"
              className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1"
            >
              In-Office Commute Days / Week
            </label>
            <select
              id="est-days-select"
              value={estDaysPerWeek}
              onChange={(e) => setEstDaysPerWeek(Number(e.target.value))}
              className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
            >
              <option value={3}>3 days / week (26 trips/mo each)</option>
              <option value={4}>4 days / week (35 trips/mo each)</option>
              <option value={5}>5 days / week (43 trips/mo each)</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="est-corridor-select"
              className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1"
            >
              Average Nairobi Commute Corridor
            </label>
            <select
              id="est-corridor-select"
              value={estCorridorId}
              onChange={(e) =>
                setEstCorridorId(
                  e.target.value as 'inner' | 'westlands' | 'karen'
                )
              }
              className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
            >
              <option value="inner">
                Kilimani / Kileleshwa ↔ Upper Hill (~7 km)
              </option>
              <option value="westlands">
                Westlands / Parklands ↔ CBD (~8.5 km)
              </option>
              <option value="karen">
                Karen / Lavington ↔ Upper Hill (~13 km)
              </option>
            </select>
          </div>
        </div>

        {/* Summary Comparison Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <caption className="sr-only">
              Monthly employer transit cost comparison across Nia, private
              taxis, and public transit
            </caption>
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700 text-xs uppercase tracking-wider text-slate-600 dark:text-slate-300">
                <th scope="col" className="py-3 pr-4 font-semibold">
                  Transit Option
                </th>
                <th scope="col" className="py-3 px-4 font-semibold text-right">
                  Per Trip
                </th>
                <th scope="col" className="py-3 px-4 font-semibold text-right">
                  Monthly Total ({costProjection.totalMonthlyTrips} trips)
                </th>
                <th scope="col" className="py-3 px-4 font-semibold text-right">
                  Monthly Savings with Nia
                </th>
                <th scope="col" className="py-3 pl-4 font-semibold">
                  Accessibility & Operational Impact
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              <tr className="bg-[#0B4F4A]/[0.06] dark:bg-teal-950/40">
                <th
                  scope="row"
                  className="py-3.5 pr-4 font-semibold text-[#0B4F4A] dark:text-teal-200 whitespace-nowrap text-left"
                >
                  Nia Corporate Commute Pass
                </th>
                <td className="py-3.5 px-4 font-mono text-xs tabular-nums text-right text-slate-900 dark:text-white whitespace-nowrap">
                  {formatKes(costProjection.benchmark.niaPerTrip)}
                </td>
                <td className="py-3.5 px-4 font-mono text-sm font-bold tabular-nums text-right text-[#0B4F4A] dark:text-teal-200 whitespace-nowrap">
                  {formatKes(costProjection.niaMonthly)}
                </td>
                <td className="py-3.5 px-4 font-mono text-xs font-semibold tabular-nums text-right text-[#0B4F4A] dark:text-teal-300 whitespace-nowrap">
                  Baseline (18% pass discount)
                </td>
                <td className="py-3.5 pl-4 text-xs text-slate-700 dark:text-slate-200">
                  Guaranteed ramp/lift vehicle, trained driver, zero surge, PWD
                  Act 2025 CSV report
                </td>
              </tr>

              <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                <th
                  scope="row"
                  className="py-3.5 pr-4 font-medium text-slate-900 dark:text-white whitespace-nowrap text-left"
                >
                  Private Taxis / On-Demand Ride-Hail
                </th>
                <td className="py-3.5 px-4 font-mono text-xs tabular-nums text-right text-slate-700 dark:text-slate-200 whitespace-nowrap">
                  {formatKes(costProjection.benchmark.privateTaxiPerTrip)}
                </td>
                <td className="py-3.5 px-4 font-mono text-sm font-semibold tabular-nums text-right text-slate-900 dark:text-white whitespace-nowrap">
                  {formatKes(costProjection.taxiMonthly)}
                </td>
                <td className="py-3.5 px-4 font-mono text-xs font-bold tabular-nums text-right text-teal-800 dark:text-teal-300 whitespace-nowrap">
                  Save {formatKes(costProjection.savingsVsTaxiMonthly)} / mo
                </td>
                <td className="py-3.5 pl-4 text-xs text-slate-600 dark:text-slate-300 nia-muted">
                  Peak-hour surge pricing, no wheelchair lifts, frequent kerb
                  cancellations
                </td>
              </tr>

              <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                <th
                  scope="row"
                  className="py-3.5 pr-4 font-medium text-slate-900 dark:text-white whitespace-nowrap text-left"
                >
                  Standard Public Transit (Matatu + Fallback)
                </th>
                <td className="py-3.5 px-4 font-mono text-xs tabular-nums text-right text-slate-700 dark:text-slate-200 whitespace-nowrap">
                  {formatKes(
                    costProjection.benchmark.publicTransitWithFallbackPerTrip
                  )}
                </td>
                <td className="py-3.5 px-4 font-mono text-sm font-semibold tabular-nums text-right text-slate-900 dark:text-white whitespace-nowrap">
                  {formatKes(costProjection.publicTransitMonthly)}
                </td>
                <td className="py-3.5 px-4 font-mono text-xs font-bold tabular-nums text-right text-teal-800 dark:text-teal-300 whitespace-nowrap">
                  Save {formatKes(costProjection.savingsVsPublicMonthly)} / mo
                </td>
                <td className="py-3.5 pl-4 text-xs text-slate-600 dark:text-slate-300 nia-muted">
                  Matatu fare (
                  {formatKes(costProjection.benchmark.matatuBaseFare)}) excludes
                  wheelchairs, forcing costly last-mile accessible transfers
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300 nia-muted">
          <span>
            Projected annual employer savings vs. private taxis:{' '}
            <strong className="font-mono text-slate-900 dark:text-white tabular-nums">
              {formatKes(costProjection.annualSavingsVsTaxi)} / year
            </strong>
          </span>
          <span className="font-mono tabular-nums">
            {estEmployees} staff · {costProjection.tripsPerEmployeePerMonth}{' '}
            trips/staff/mo
          </span>
        </div>
      </section>
    </div>
  );
};
