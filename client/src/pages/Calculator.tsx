import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  generateComparison,
  generateSchedule,
  formatCurrency,
  monthsToText,
  calcMonthlyPayment,
  type LoanInputs,
  type LoanResult,
} from "@/lib/loanCalc";
import {
  TrendingDown,
  Clock,
  DollarSign,
  ChevronDown,
  ChevronUp,
  Info,
  Calculator as CalcIcon,
} from "lucide-react";

// ─── Valores por defecto (préstamo típico CarMax) ─────────────────────────────
const DEFAULTS = {
  loanAmount: 25000,
  apr: 6.5,
  termMonths: 60,
  currentPayment: 0,
};

const EXTRA_OPTIONS = [
  { value: 0,   label: "Sin extra",  color: "bg-muted text-muted-foreground" },
  { value: 50,  label: "+$50/mes",   color: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200" },
  { value: 100, label: "+$100/mes",  color: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200" },
  { value: 150, label: "+$150/mes",  color: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200" },
];

// ─── Tipos ────────────────────────────────────────────────────────────────────
interface FormValues {
  loanAmount: string;
  apr: string;
  termMonths: string;
  currentPayment: string;
}

// ─── Componente principal ─────────────────────────────────────────────────────
export default function Calculator() {
  const [form, setForm] = useState<FormValues>({
    loanAmount: String(DEFAULTS.loanAmount),
    apr: String(DEFAULTS.apr),
    termMonths: String(DEFAULTS.termMonths),
    currentPayment: "",
  });
  const [selectedExtra, setSelectedExtra] = useState<number>(100);
  const [showFullSchedule, setShowFullSchedule] = useState(false);
  const [calculated, setCalculated] = useState(false);

  // Parse form values
  const inputs: LoanInputs = useMemo(() => {
    const loanAmount = parseFloat(form.loanAmount) || 0;
    const apr = parseFloat(form.apr) || 0;
    const termMonths = parseInt(form.termMonths) || 0;
    const stdPayment = calcMonthlyPayment(loanAmount, apr, termMonths);
    const currentPayment = parseFloat(form.currentPayment) || stdPayment;
    return { loanAmount, apr, termMonths, currentPayment, extraPayment: selectedExtra };
  }, [form, selectedExtra]);

  const comparison = useMemo(() => {
    if (!calculated) return null;
    return generateComparison(inputs);
  }, [inputs, calculated]);

  const activeResult: LoanResult | null = useMemo(() => {
    if (!comparison) return null;
    if (selectedExtra === 0)   return comparison.original;
    if (selectedExtra === 50)  return comparison.extra50;
    if (selectedExtra === 100) return comparison.extra100;
    return comparison.extra150;
  }, [comparison, selectedExtra]);

  const handleChange = (field: keyof FormValues) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm(prev => ({ ...prev, [field]: e.target.value }));
    setCalculated(false);
  };

  const handleCalculate = () => {
    setCalculated(true);
    setShowFullSchedule(false);
  };

  const isValid = inputs.loanAmount > 0 && inputs.apr >= 0 && inputs.termMonths > 0;
  const suggestedPayment = inputs.loanAmount > 0 ? calcMonthlyPayment(inputs.loanAmount, inputs.apr, inputs.termMonths) : 0;

  return (
    <div className="min-h-screen bg-background">
      {/* ── Header ─────────────────────────────────────────────────────── */}
      <header className="hero-gradient text-white py-8 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center gap-3 mb-2">
            {/* Logo CarMax SVG */}
            <svg viewBox="0 0 40 40" width="36" height="36" fill="none" aria-label="CarMax Auto Finance">
              <rect width="40" height="40" rx="8" fill="white" fillOpacity="0.15"/>
              <path d="M8 28L14 12h4l3 8 3-8h4l6 16h-4l-1.5-4h-7l-1.5 4H8z" fill="white"/>
              <circle cx="20" cy="26" r="1.5" fill="#f59e0b"/>
            </svg>
            <div>
              <h1 className="text-xl font-bold tracking-tight" style={{fontFamily:"'Cabinet Grotesk','Satoshi',sans-serif"}}>
                CarMax Auto Finance
              </h1>
              <p className="text-white/70 text-sm">Calculadora de Pagos Extra al Principal</p>
            </div>
          </div>
          <p className="text-white/60 text-sm mt-3 max-w-2xl">
            Simula cuánto tiempo y dinero ahorras al aplicar pagos mensuales adicionales directamente al principal de tu préstamo.
          </p>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8 space-y-8">

        {/* ── Formulario de entrada ───────────────────────────────────── */}
        <Card className="shadow-md border-border">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-lg">
              <CalcIcon size={20} className="text-primary" />
              Datos de tu préstamo
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Monto */}
              <div className="space-y-1.5">
                <Label htmlFor="loanAmount" className="text-sm font-medium">
                  Monto del préstamo
                </Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">$</span>
                  <Input
                    id="loanAmount"
                    data-testid="input-loan-amount"
                    type="number"
                    min="0"
                    step="100"
                    className="pl-7"
                    value={form.loanAmount}
                    onChange={handleChange("loanAmount")}
                    placeholder="25000"
                  />
                </div>
              </div>

              {/* APR */}
              <div className="space-y-1.5">
                <Label htmlFor="apr" className="text-sm font-medium">
                  APR (Tasa de interés anual)
                </Label>
                <div className="relative">
                  <Input
                    id="apr"
                    data-testid="input-apr"
                    type="number"
                    min="0"
                    max="30"
                    step="0.01"
                    className="pr-8"
                    value={form.apr}
                    onChange={handleChange("apr")}
                    placeholder="6.50"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">%</span>
                </div>
              </div>

              {/* Plazo */}
              <div className="space-y-1.5">
                <Label htmlFor="termMonths" className="text-sm font-medium">
                  Plazo del préstamo
                </Label>
                <div className="relative">
                  <Input
                    id="termMonths"
                    data-testid="input-term"
                    type="number"
                    min="1"
                    max="120"
                    className="pr-14"
                    value={form.termMonths}
                    onChange={handleChange("termMonths")}
                    placeholder="60"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">meses</span>
                </div>
                {inputs.termMonths > 0 && (
                  <p className="text-xs text-muted-foreground">= {monthsToText(inputs.termMonths)}</p>
                )}
              </div>

              {/* Pago actual */}
              <div className="space-y-1.5">
                <Label htmlFor="currentPayment" className="text-sm font-medium flex items-center gap-1.5">
                  Pago mensual actual
                  <span className="text-muted-foreground font-normal">(opcional)</span>
                </Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">$</span>
                  <Input
                    id="currentPayment"
                    data-testid="input-current-payment"
                    type="number"
                    min="0"
                    step="1"
                    className="pl-7"
                    value={form.currentPayment}
                    onChange={handleChange("currentPayment")}
                    placeholder={suggestedPayment > 0 ? suggestedPayment.toFixed(2) : "0.00"}
                  />
                </div>
                {suggestedPayment > 0 && (
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <Info size={11} />
                    Pago calculado: {formatCurrency(suggestedPayment)}/mes
                  </p>
                )}
              </div>
            </div>

            {/* Nota sobre pagos al principal */}
            <div className="mt-5 p-3 rounded-lg bg-primary/8 border border-primary/20 text-sm text-primary dark:text-primary flex gap-2">
              <Info size={16} className="shrink-0 mt-0.5" />
              <span>
                Los pagos extra se aplican <strong>directamente al principal</strong>, reduciendo el balance adeudado y el interés futuro. Asegúrate de indicarle a CarMax Auto Finance que el pago adicional va al principal.
              </span>
            </div>

            <Button
              data-testid="button-calculate"
              className="mt-5 w-full sm:w-auto"
              size="lg"
              disabled={!isValid}
              onClick={handleCalculate}
            >
              Calcular ahorros
            </Button>
          </CardContent>
        </Card>

        {/* ── Resultados ─────────────────────────────────────────────── */}
        {comparison && (
          <div className="animate-slide-up space-y-6">

            {/* Selector de escenario */}
            <div>
              <h2 className="text-lg font-semibold mb-3">Selecciona el escenario de pago extra</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {EXTRA_OPTIONS.map(opt => {
                  const result = opt.value === 0 ? comparison.original
                    : opt.value === 50 ? comparison.extra50
                    : opt.value === 100 ? comparison.extra100
                    : comparison.extra150;
                  const savings = comparison.original.totalInterest - result.totalInterest;
                  const monthsSaved = comparison.original.totalPayments - result.totalPayments;

                  return (
                    <button
                      key={opt.value}
                      data-testid={`scenario-${opt.value}`}
                      onClick={() => setSelectedExtra(opt.value)}
                      className={`p-4 rounded-xl border-2 text-left transition-all ${
                        selectedExtra === opt.value
                          ? "border-primary bg-primary/5 shadow-md"
                          : "border-border bg-card hover:border-primary/40"
                      }`}
                    >
                      <div className="font-semibold text-sm mb-1">{opt.label}</div>
                      <div className="text-xs text-muted-foreground">
                        {monthsToText(result.totalPayments)}
                      </div>
                      {savings > 0 && (
                        <div className="mt-2 text-xs font-medium text-green-600 dark:text-green-400">
                          Ahorra {formatCurrency(savings)}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* KPIs del escenario seleccionado */}
            {activeResult && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <SavingsKPI
                    icon={<Clock size={20} />}
                    label="Tiempo de liquidación"
                    value={monthsToText(activeResult.totalPayments)}
                    sub={`Pagoff: ${activeResult.payoffDate}`}
                    saved={
                      selectedExtra > 0
                        ? `${monthsToText(comparison.original.totalPayments - activeResult.totalPayments)} antes`
                        : undefined
                    }
                    data-testid="kpi-payoff"
                  />
                  <SavingsKPI
                    icon={<DollarSign size={20} />}
                    label="Interés total pagado"
                    value={formatCurrency(activeResult.totalInterest)}
                    sub="Costo del financiamiento"
                    saved={
                      selectedExtra > 0
                        ? `Ahorras ${formatCurrency(comparison.original.totalInterest - activeResult.totalInterest)}`
                        : undefined
                    }
                    highlight={selectedExtra > 0}
                    data-testid="kpi-interest"
                  />
                  <SavingsKPI
                    icon={<TrendingDown size={20} />}
                    label="Total pagado"
                    value={formatCurrency(activeResult.totalPaid)}
                    sub={`${activeResult.totalPayments} pagos en total`}
                    saved={
                      selectedExtra > 0
                        ? `vs ${formatCurrency(comparison.original.totalPaid)} original`
                        : undefined
                    }
                    data-testid="kpi-total"
                  />
                </div>

                {/* Comparativa de escenarios — tabla resumen */}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">Comparativa completa de escenarios</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b text-muted-foreground">
                            <th className="text-left py-2 pr-4 font-medium">Escenario</th>
                            <th className="text-right py-2 px-3 font-medium">Pago/mes</th>
                            <th className="text-right py-2 px-3 font-medium">Duración</th>
                            <th className="text-right py-2 px-3 font-medium">Interés total</th>
                            <th className="text-right py-2 pl-3 font-medium">Ahorro interés</th>
                          </tr>
                        </thead>
                        <tbody>
                          {[
                            { result: comparison.original, extra: 0,   label: "Sin pago extra" },
                            { result: comparison.extra50,  extra: 50,  label: "+$50 al principal" },
                            { result: comparison.extra100, extra: 100, label: "+$100 al principal" },
                            { result: comparison.extra150, extra: 150, label: "+$150 al principal" },
                          ].map(({ result, extra, label }) => {
                            const saved = comparison.original.totalInterest - result.totalInterest;
                            const isSelected = selectedExtra === extra;
                            return (
                              <tr
                                key={extra}
                                className={`border-b last:border-0 cursor-pointer transition-colors ${
                                  isSelected ? "bg-primary/5 font-medium" : "hover:bg-muted/40"
                                }`}
                                onClick={() => setSelectedExtra(extra)}
                                data-testid={`table-row-${extra}`}
                              >
                                <td className="py-3 pr-4">
                                  <span className="flex items-center gap-2">
                                    {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-primary inline-block" />}
                                    {label}
                                  </span>
                                </td>
                                <td className="text-right py-3 px-3">
                                  {formatCurrency(result.monthlyPayment + extra)}
                                </td>
                                <td className="text-right py-3 px-3">
                                  {monthsToText(result.totalPayments)}
                                </td>
                                <td className="text-right py-3 px-3">
                                  {formatCurrency(result.totalInterest)}
                                </td>
                                <td className="text-right py-3 pl-3">
                                  {saved > 0 ? (
                                    <span className="text-green-600 dark:text-green-400 font-medium">
                                      {formatCurrency(saved)}
                                    </span>
                                  ) : (
                                    <span className="text-muted-foreground">—</span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>

                {/* Cronograma de pagos */}
                <Card>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base">
                        Cronograma de pagos
                        {selectedExtra > 0 && (
                          <Badge variant="secondary" className="ml-2 text-xs">
                            Incluye +${selectedExtra}/mes al principal
                          </Badge>
                        )}
                      </CardTitle>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowFullSchedule(!showFullSchedule)}
                        data-testid="toggle-schedule"
                        className="gap-1.5"
                      >
                        {showFullSchedule ? (
                          <><ChevronUp size={14} /> Ver menos</>
                        ) : (
                          <><ChevronDown size={14} /> Ver todo ({activeResult.schedule.length} pagos)</>
                        )}
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="p-0">
                    <ScrollArea className={showFullSchedule ? "h-[520px]" : "h-[320px]"}>
                      <table className="w-full text-sm amortization-table">
                        <thead className="sticky top-0 bg-card border-b z-10">
                          <tr className="text-muted-foreground">
                            <th className="text-right py-2.5 px-3 font-medium w-14">#</th>
                            <th className="text-right py-2.5 px-3 font-medium">Pago total</th>
                            <th className="text-right py-2.5 px-3 font-medium">Principal</th>
                            <th className="text-right py-2.5 px-3 font-medium">Interés</th>
                            {selectedExtra > 0 && (
                              <th className="text-right py-2.5 px-3 font-medium text-green-600 dark:text-green-400">
                                Extra principal
                              </th>
                            )}
                            <th className="text-right py-2.5 px-3 font-medium">Balance</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(showFullSchedule ? activeResult.schedule : activeResult.schedule.slice(0, 12)).map(row => (
                            <tr
                              key={row.month}
                              className="border-b last:border-0 text-right"
                              data-testid={`schedule-row-${row.month}`}
                            >
                              <td className="py-2.5 px-3 text-muted-foreground font-mono">{row.month}</td>
                              <td className="py-2.5 px-3 font-mono">{formatCurrency(row.payment)}</td>
                              <td className="py-2.5 px-3 font-mono">{formatCurrency(row.principal)}</td>
                              <td className="py-2.5 px-3 font-mono text-muted-foreground">{formatCurrency(row.interest)}</td>
                              {selectedExtra > 0 && (
                                <td className="py-2.5 px-3 font-mono text-green-600 dark:text-green-400">
                                  {row.extraPrincipal > 0 ? formatCurrency(row.extraPrincipal) : "—"}
                                </td>
                              )}
                              <td className={`py-2.5 px-3 font-mono font-medium ${
                                row.balance < inputs.loanAmount * 0.2
                                  ? "text-green-600 dark:text-green-400"
                                  : ""
                              }`}>
                                {formatCurrency(row.balance)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </ScrollArea>
                    {!showFullSchedule && activeResult.schedule.length > 12 && (
                      <div className="px-4 py-3 text-center border-t">
                        <button
                          onClick={() => setShowFullSchedule(true)}
                          className="text-sm text-primary hover:underline"
                        >
                          Mostrar los {activeResult.schedule.length - 12} meses restantes
                        </button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </>
            )}
          </div>
        )}

        {/* ── Footer ─────────────────────────────────────────────────── */}
        <footer className="text-center text-xs text-muted-foreground pb-8 pt-2">
          <Separator className="mb-4" />
          Esta calculadora es solo para fines ilustrativos. Las cifras exactas pueden variar según los términos de tu contrato con CarMax Auto Finance. Siempre verifica con tu prestamista antes de realizar pagos adicionales.
        </footer>
      </main>
    </div>
  );
}

// ─── Sub-componente KPI ───────────────────────────────────────────────────────
interface KPIProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub?: string;
  saved?: string;
  highlight?: boolean;
  "data-testid"?: string;
}

function SavingsKPI({ icon, label, value, sub, saved, highlight, "data-testid": testId }: KPIProps) {
  return (
    <Card className={`${highlight ? "border-green-300 dark:border-green-700" : ""}`} data-testid={testId}>
      <CardContent className="pt-5 pb-4">
        <div className="flex items-start gap-3">
          <div className={`p-2 rounded-lg ${highlight ? "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300" : "bg-primary/10 text-primary"}`}>
            {icon}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-muted-foreground mb-0.5">{label}</p>
            <p className="text-xl font-bold tracking-tight truncate">{value}</p>
            {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
            {saved && (
              <p className="text-xs font-medium text-green-600 dark:text-green-400 mt-1">
                {saved}
              </p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
