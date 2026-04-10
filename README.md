# CarMax Auto Finance — Calculadora de Pagos Extra al Principal

Calculadora interactiva que simula el impacto de aplicar pagos mensuales adicionales directamente al principal de un préstamo de auto con CarMax Auto Finance.

## Funcionalidades

- **Formulario de entrada** — Monto del préstamo, APR, plazo en meses y pago mensual actual
- **4 escenarios de pago extra** — Sin extra, +$50, +$100, +$150 al principal
- **KPIs en tiempo real** — Tiempo de liquidación, interés total pagado, total pagado
- **Tabla comparativa** — Los 4 escenarios lado a lado
- **Cronograma de amortización** — Mes a mes con desglose de principal, interés y pago extra
- **Responsive** — Funciona en desktop y móvil
- **Dark mode** — Soporte automático según preferencia del sistema

## Tech Stack

- React + TypeScript
- Tailwind CSS + shadcn/ui
- Vite
- Express (backend mínimo)

## Desarrollo local

```bash
npm install
npm run dev
```

El servidor arranca en `http://localhost:5000`.

## Build

```bash
npm run build
```

## Ejemplo

Con un préstamo de $25,000 al 6.5% APR a 60 meses:

| Escenario   | Duración         | Interés total | Ahorras  |
|-------------|------------------|---------------|----------|
| Sin extra   | 5 años           | $4,349        | —        |
| +$50/mes    | 4 años, 6 meses  | $3,868        | $481     |
| +$100/mes   | 4 años, 1 mes    | $3,484        | $865     |
| +$150/mes   | 3 años, 9 meses  | $3,170        | $1,179   |

## Nota

Esta calculadora es solo para fines ilustrativos. Siempre verifica con CarMax Auto Finance que los pagos adicionales se apliquen al principal.
