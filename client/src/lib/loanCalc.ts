/**
 * Lógica de amortización para préstamos de auto
 * Con simulación de pagos extra al principal
 */

export interface LoanInputs {
  loanAmount: number;       // Monto del préstamo ($)
  apr: number;              // APR en porcentaje (ej: 6.5)
  termMonths: number;       // Plazo en meses
  currentPayment: number;   // Pago mensual actual ingresado
  extraPayment: number;     // Pago extra al principal (0, 50, 100, 150)
}

export interface AmortizationRow {
  month: number;
  payment: number;
  principal: number;
  interest: number;
  extraPrincipal: number;
  balance: number;
  totalInterestPaid: number;
}

export interface LoanResult {
  monthlyPayment: number;       // Pago calculado por fórmula
  totalPayments: number;        // Total de meses reales
  totalPaid: number;            // Total pagado (principal + intereses)
  totalInterest: number;        // Total de intereses pagados
  schedule: AmortizationRow[];  // Cronograma completo
  payoffDate: string;           // Fecha estimada de liquidación
}

export interface ComparisonResult {
  original: LoanResult;
  extra50: LoanResult;
  extra100: LoanResult;
  extra150: LoanResult;
}

/**
 * Calcula el pago mensual estándar (fórmula de amortización)
 */
export function calcMonthlyPayment(principal: number, aprPercent: number, months: number): number {
  if (aprPercent === 0) return principal / months;
  const r = aprPercent / 100 / 12;
  return (principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
}

/**
 * Genera el cronograma de amortización completo
 */
export function generateSchedule(inputs: LoanInputs): LoanResult {
  const { loanAmount, apr, termMonths, extraPayment } = inputs;

  if (loanAmount <= 0 || apr < 0 || termMonths <= 0) {
    return emptyResult();
  }

  const monthlyRate = apr / 100 / 12;
  const basePayment = calcMonthlyPayment(loanAmount, apr, termMonths);
  const actualPayment = Math.max(basePayment, inputs.currentPayment || basePayment);

  const schedule: AmortizationRow[] = [];
  let balance = loanAmount;
  let totalInterestPaid = 0;
  let month = 0;

  const today = new Date();

  while (balance > 0.005 && month < 600) {
    month++;
    const interestCharge = apr === 0 ? 0 : balance * monthlyRate;
    const principalPayment = Math.min(actualPayment - interestCharge, balance);
    const extra = balance - principalPayment > 0 ? Math.min(extraPayment, balance - principalPayment) : 0;

    totalInterestPaid += interestCharge;
    balance = Math.max(0, balance - principalPayment - extra);

    schedule.push({
      month,
      payment: principalPayment + interestCharge + extra,
      principal: principalPayment,
      interest: interestCharge,
      extraPrincipal: extra,
      balance,
      totalInterestPaid,
    });

    if (balance < 0.005) break;
  }

  const totalPaid = schedule.reduce((sum, r) => sum + r.payment, 0);

  // Calcular fecha de payoff
  const payoffDate = new Date(today);
  payoffDate.setMonth(payoffDate.getMonth() + schedule.length);
  const payoffStr = payoffDate.toLocaleDateString('es-US', { month: 'long', year: 'numeric' });

  return {
    monthlyPayment: basePayment,
    totalPayments: schedule.length,
    totalPaid,
    totalInterest: totalInterestPaid,
    schedule,
    payoffDate: payoffStr,
  };
}

function emptyResult(): LoanResult {
  return {
    monthlyPayment: 0,
    totalPayments: 0,
    totalPaid: 0,
    totalInterest: 0,
    schedule: [],
    payoffDate: '--',
  };
}

/**
 * Genera comparativa para los 4 escenarios
 */
export function generateComparison(inputs: LoanInputs): ComparisonResult {
  return {
    original: generateSchedule({ ...inputs, extraPayment: 0 }),
    extra50:  generateSchedule({ ...inputs, extraPayment: 50 }),
    extra100: generateSchedule({ ...inputs, extraPayment: 100 }),
    extra150: generateSchedule({ ...inputs, extraPayment: 150 }),
  };
}

/**
 * Formatea número como moneda
 */
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

/**
 * Convierte meses a texto legible (ej: "2 años, 3 meses")
 */
export function monthsToText(months: number): string {
  const years = Math.floor(months / 12);
  const remainingMonths = months % 12;
  const parts = [];
  if (years > 0) parts.push(`${years} año${years !== 1 ? 's' : ''}`);
  if (remainingMonths > 0) parts.push(`${remainingMonths} mes${remainingMonths !== 1 ? 'es' : ''}`);
  return parts.join(', ') || '0 meses';
}
