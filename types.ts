
export interface SimulationInputs {
  initialCapital: number;
  monthlySavings: number;
  annualInterestRate: number;
  annualInflationRate: number;
  years: number;
  months: number;
}

export interface MonthData {
  month: number;
  label: string;
  simpleSavingsNominal: number;
  simpleSavingsReal: number;
  simpleInterestNominal: number;
  simpleInterestReal: number;
  investmentNominal: number;
  investmentReal: number;
}

export interface SimulationResults {
  timeline: MonthData[];
  finalNominalSavings: number;
  finalRealSavings: number;
  finalSimpleInterestNominal: number;
  finalSimpleInterestReal: number;
  finalNominalInvestment: number;
  finalRealInvestment: number;
  totalInterestEarned: number;
  purchasingPowerLossSavings: number;
}
