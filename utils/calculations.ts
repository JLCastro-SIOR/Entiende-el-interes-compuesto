
import { MonthData, SimulationInputs, SimulationResults } from '../types';

export const calculateGrowth = (inputs: SimulationInputs): SimulationResults => {
  const totalMonths = (inputs.years * 12) + inputs.months;
  // Use simple division for monthly rate in "simple interest" logic as per convention, 
  // but for compound we use the geometric mean for accuracy.
  const monthlyInterestRate = (inputs.annualInterestRate / 100) / 12;
  const monthlyInflationRate = (inputs.annualInflationRate / 100) / 12;

  const timeline: MonthData[] = [];
  
  let currentPrincipal = inputs.initialCapital;
  let currentInvestmentNominal = inputs.initialCapital;
  let accumulatedSimpleInterest = 0;

  for (let m = 0; m <= totalMonths; m++) {
    const inflationFactor = 1 / Math.pow(1 + monthlyInflationRate, m);
    
    const simpleInterestNominal = currentPrincipal + accumulatedSimpleInterest;

    timeline.push({
      month: m,
      label: m % 12 === 0 ? `Año ${m / 12}` : `Mes ${m}`,
      simpleSavingsNominal: currentPrincipal,
      simpleSavingsReal: currentPrincipal * inflationFactor,
      simpleInterestNominal: simpleInterestNominal,
      simpleInterestReal: simpleInterestNominal * inflationFactor,
      investmentNominal: currentInvestmentNominal,
      investmentReal: currentInvestmentNominal * inflationFactor,
    });

    if (m < totalMonths) {
      // Simple Interest strategy: Interest is calculated ONLY on the current principal
      accumulatedSimpleInterest += (currentPrincipal * monthlyInterestRate);
      
      // Update principal for next month
      currentPrincipal += inputs.monthlySavings;
      
      // Compound Interest strategy: Interest is calculated on the total balance
      currentInvestmentNominal = (currentInvestmentNominal * (1 + monthlyInterestRate)) + inputs.monthlySavings;
    }
  }

  const last = timeline[timeline.length - 1];

  return {
    timeline,
    finalNominalSavings: last.simpleSavingsNominal,
    finalRealSavings: last.simpleSavingsReal,
    finalSimpleInterestNominal: last.simpleInterestNominal,
    finalSimpleInterestReal: last.simpleInterestReal,
    finalNominalInvestment: last.investmentNominal,
    finalRealInvestment: last.investmentReal,
    totalInterestEarned: last.investmentNominal - last.simpleSavingsNominal,
    purchasingPowerLossSavings: last.simpleSavingsNominal - last.simpleSavingsReal
  };
};

export const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    maximumFractionDigits: 0
  }).format(value);
};
