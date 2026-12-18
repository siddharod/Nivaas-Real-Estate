import { useMemo, useState } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { Calculator, Info } from 'lucide-react';
import { formatExactINR } from '../../utils/currency';

export function calculateHomeLoanEmi(params: {
  principal: number;
  annualRatePercent: number;
  tenureYears: number;
}) {
  const P = Math.max(0, params.principal);
  const months = Math.max(1, Math.round(params.tenureYears * 12));
  const monthlyRate = Math.max(0, params.annualRatePercent) / 12 / 100;

  if (P === 0) {
    return { emi: 0, totalRepayment: 0, totalInterest: 0 };
  }
  if (monthlyRate === 0) {
    const emi = Math.round(P / months);
    return { emi, totalRepayment: P, totalInterest: 0 };
  }

  const factor = Math.pow(1 + monthlyRate, months);
  const emiExact = (P * monthlyRate * factor) / (factor - 1);
  const emi = Math.round(emiExact);
  const totalRepayment = Math.round(emiExact * months);
  const totalInterest = Math.max(0, totalRepayment - P);

  return { emi, totalRepayment, totalInterest };
}

export function EmiCalculator({
  initialPropertyPrice = 10_000_000,
}: {
  initialPropertyPrice?: number;
}) {
  const [propertyPrice, setPropertyPrice] = useState<number>(
    Math.max(100_000, initialPropertyPrice)
  );
  const [downPaymentPercent, setDownPaymentPercent] = useState<number>(20);
  const [interestRate, setInterestRate] = useState<number>(8.65);
  const [tenureYears, setTenureYears] = useState<number>(20);

  const downPaymentAmount = Math.round((propertyPrice * downPaymentPercent) / 100);
  const loanAmount = Math.max(0, propertyPrice - downPaymentAmount);

  const { emi, totalInterest, totalRepayment } = useMemo(
    () =>
      calculateHomeLoanEmi({
        principal: loanAmount,
        annualRatePercent: interestRate,
        tenureYears,
      }),
    [loanAmount, interestRate, tenureYears]
  );

  const chartData = [
    { name: 'Principal Loan', value: loanAmount, color: '#35483D' },
    { name: 'Total Interest', value: totalInterest, color: '#A66A45' },
  ];

  return (
    <section className="rounded-2xl border border-sand bg-surface p-6 shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sand pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-terracotta">
            <Calculator className="h-4 w-4" />
            Financial Planning
          </span>
          <h2 className="mt-1 font-serif text-2xl font-semibold text-ink">
            Home Loan EMI Calculator
          </h2>
        </div>
        <span className="rounded-full border border-sand bg-canvas px-3 py-1 text-[11px] font-medium text-muted">
          Indicative Estimate Only
        </span>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-12">
        {/* Controls */}
        <div className="space-y-5 lg:col-span-7">
          <div>
            <div className="mb-1.5 flex justify-between text-xs font-semibold uppercase tracking-wider text-muted">
              <label htmlFor="emi-price">Property Price (₹)</label>
              <span className="font-mono text-ink">{formatExactINR(propertyPrice)}</span>
            </div>
            <input
              id="emi-price"
              type="number"
              min={100000}
              step={100000}
              value={propertyPrice}
              onChange={(e) =>
                setPropertyPrice(Math.max(0, Number(e.target.value) || 0))
              }
              className="w-full rounded-lg border border-sand bg-canvas px-3.5 py-2 text-sm text-ink focus:border-terracotta focus:outline-none"
            />
          </div>

          <div>
            <div className="mb-1.5 flex justify-between text-xs font-semibold uppercase tracking-wider text-muted">
              <label htmlFor="emi-down">Down Payment ({downPaymentPercent}%)</label>
              <span className="font-mono text-ink">{formatExactINR(downPaymentAmount)}</span>
            </div>
            <input
              id="emi-down"
              type="range"
              min={10}
              max={80}
              step={5}
              value={downPaymentPercent}
              onChange={(e) => setDownPaymentPercent(Number(e.target.value))}
              className="w-full accent-terracotta"
            />
            <p className="mt-1 text-xs text-muted">
              Estimated Loan Amount:{' '}
              <strong className="text-ink">{formatExactINR(loanAmount)}</strong>
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <div className="mb-1.5 flex justify-between text-xs font-semibold uppercase tracking-wider text-muted">
                <label htmlFor="emi-rate">Annual Interest (%)</label>
                <span className="font-mono text-ink">{interestRate}%</span>
              </div>
              <input
                id="emi-rate"
                type="number"
                min={1}
                max={24}
                step={0.05}
                value={interestRate}
                onChange={(e) =>
                  setInterestRate(Math.min(24, Math.max(0, Number(e.target.value) || 0)))
                }
                className="w-full rounded-lg border border-sand bg-canvas px-3.5 py-2 text-sm text-ink focus:border-terracotta focus:outline-none"
              />
            </div>

            <div>
              <div className="mb-1.5 flex justify-between text-xs font-semibold uppercase tracking-wider text-muted">
                <label htmlFor="emi-tenure">Loan Tenure (Years)</label>
                <span className="font-mono text-ink">{tenureYears} yrs</span>
              </div>
              <input
                id="emi-tenure"
                type="range"
                min={1}
                max={30}
                step={1}
                value={tenureYears}
                onChange={(e) => setTenureYears(Number(e.target.value))}
                className="w-full accent-forest"
              />
            </div>
          </div>
        </div>

        {/* Summary & Chart */}
        <div className="flex flex-col justify-between rounded-xl border border-sand bg-canvas p-5 lg:col-span-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              Estimated Monthly EMI
            </p>
            <p className="mt-1 font-serif text-3xl font-semibold text-terracotta">
              {formatExactINR(emi)}
              <span className="font-sans text-xs font-normal text-muted"> /month</span>
            </p>

            <div className="mt-4 space-y-2 border-t border-sand pt-3 text-xs">
              <div className="flex justify-between">
                <span className="text-muted">Principal Amount</span>
                <span className="font-mono font-semibold text-ink">
                  {formatExactINR(loanAmount)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Total Interest Payable</span>
                <span className="font-mono font-semibold text-terracotta">
                  {formatExactINR(totalInterest)}
                </span>
              </div>
              <div className="flex justify-between border-t border-sand pt-2">
                <span className="font-semibold text-ink">Total Repayment</span>
                <span className="font-mono font-semibold text-ink">
                  {formatExactINR(totalRepayment)}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 h-36 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={34}
                  outerRadius={54}
                  paddingAngle={2}
                >
                  {chartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => formatExactINR(Number(value ?? 0))}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <p className="mt-4 flex items-start gap-2 text-[11px] leading-relaxed text-muted">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-terracotta" />
        <span>
          This EMI calculator provides an illustrative financial estimate for planning purposes only and does not constitute a loan offer, sanction, or commitment from any bank or NBFC.
        </span>
      </p>
    </section>
  );
}
