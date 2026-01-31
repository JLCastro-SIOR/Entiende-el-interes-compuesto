
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { GoogleGenAI } from "@google/genai";
import { SimulationInputs } from './types';
import { calculateGrowth, formatCurrency } from './utils/calculations';
import InputSection from './components/InputSection';
import NominalGrowthChart from './components/NominalGrowthChart';
import RealPowerChart from './components/RealPowerChart';

const App: React.FC = () => {
  const [inputs, setInputs] = useState<SimulationInputs>({
    initialCapital: 10000,
    monthlySavings: 1000,
    annualInterestRate: 8,
    annualInflationRate: 4,
    years: 25,
    months: 0
  });

  const [aiAnalysis, setAiAnalysis] = useState<string>('');
  const [loadingAi, setLoadingAi] = useState<boolean>(false);

  const results = useMemo(() => calculateGrowth(inputs), [inputs]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setInputs(prev => ({
      ...prev,
      [name]: parseFloat(value) || 0
    }));
  };

  const getAiAnalysis = useCallback(async () => {
    if (loadingAi) return;
    setLoadingAi(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `Actúa como un educador financiero experto. Analiza estos resultados proyectados a ${inputs.years} años:
      - Capital inicial: ${formatCurrency(inputs.initialCapital)}
      - Ahorro mensual: ${formatCurrency(inputs.monthlySavings)}
      - Tasa rendimiento: ${inputs.annualInterestRate}%
      - Inflación: ${inputs.annualInflationRate}%

      Resultados Finales:
      - Interés Compuesto: ${formatCurrency(results.finalNominalInvestment)} (Poder Real: ${formatCurrency(results.finalRealInvestment)})
      - Interés Simple: ${formatCurrency(results.finalSimpleInterestNominal)} (Poder Real: ${formatCurrency(results.finalSimpleInterestReal)})
      - Solo Ahorro: ${formatCurrency(results.finalNominalSavings)} (Poder Real: ${formatCurrency(results.finalRealSavings)})

      Explica en lenguaje muy sencillo la diferencia abismal entre el interés simple y el compuesto a largo plazo, y cómo solo el compuesto logra realmente vencer a la inflación.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });

      setAiAnalysis(response.text || 'No se pudo generar el análisis en este momento.');
    } catch (error) {
      console.error("AI Error:", error);
      setAiAnalysis("Los números son claros: el interés compuesto es la herramienta más poderosa para tu futuro. ¡Empieza hoy!");
    } finally {
      setLoadingAi(false);
    }
  }, [inputs, results, loadingAi]);

  useEffect(() => {
    const timer = setTimeout(() => getAiAnalysis(), 500);
    return () => clearTimeout(timer);
  }, [inputs.years, inputs.initialCapital]);

  const getTrendIcon = (realValue: number, totalAportado: number) => {
    if (realValue > totalAportado * 1.05) {
      return (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-emerald-500" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M12 7a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0V8.414l-4.293 4.293a1 1 0 01-1.414 0L8 10.414l-4.293 4.293a1 1 0 01-1.414-1.414l5-5a1 1 0 011.414 0L11 10.586 14.586 7H12z" clipRule="evenodd" />
        </svg>
      );
    } else if (realValue < totalAportado * 0.95) {
      return (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-red-500" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M12 13a1 1 0 100 2h5a1 1 0 001-1v-5a1 1 0 10-2 0v2.586l-4.293-4.293a1 1 0 00-1.414 0L8 9.586 3.707 5.293a1 1 0 00-1.414 1.414l5 5a1 1 0 001.414 0L11 9.414 14.586 13H12z" clipRule="evenodd" />
        </svg>
      );
    }
    return (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-amber-500" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
      </svg>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 text-slate-900">
      <div className="max-w-7xl mx-auto">
        <header className="mb-10 text-center">
          <h1 className="text-3xl md:text-5xl font-extrabold text-slate-900 leading-tight">
            Entiende el <span className="text-indigo-600">Interés Compuesto</span> y como la <span className="text-purple-600">Inflación</span> afecta tu Dinero
          </h1>
          <p className="mt-4 text-slate-500 text-lg max-w-3xl mx-auto">
            Visualiza cómo el tiempo transforma pequeños ahorros en fortunas y cómo la inflación erosiona el valor de tu dinero si no lo pones a trabajar.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Inputs Section */}
          <aside className="lg:col-span-3 bg-white p-6 rounded-2xl shadow-sm border border-slate-100 space-y-6 h-fit">
            <h2 className="text-lg font-bold text-slate-800 border-b pb-2 mb-4 tracking-tight">Tu Plan Maestro</h2>
            <InputSection label="Tu capital inicial" name="initialCapital" value={inputs.initialCapital} onChange={handleInputChange} suffix="$" />
            <InputSection label="Ahorro cada mes" name="monthlySavings" value={inputs.monthlySavings} onChange={handleInputChange} suffix="$" />
            
            <div className="space-y-4 pt-2">
              <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100">
                <InputSection label="Rendimiento Anual (%)" name="annualInterestRate" value={inputs.annualInterestRate} onChange={handleInputChange} suffix="%" step={0.1} />
                <p className="text-[10px] text-indigo-500 mt-2 font-medium">Velocidad a la que crece tu dinero.</p>
              </div>
              <div className="bg-purple-50 p-4 rounded-xl border border-purple-100">
                <InputSection label="Inflación Estimada (%)" name="annualInflationRate" value={inputs.annualInflationRate} onChange={handleInputChange} suffix="%" step={0.1} />
                <p className="text-[10px] text-purple-500 mt-2 font-medium">Velocidad a la que suben los precios.</p>
              </div>
            </div>

            <div className="pt-2">
              <InputSection label="Plazo en Años" name="years" value={inputs.years} onChange={handleInputChange} min={1} />
            </div>

            <button 
              onClick={getAiAnalysis}
              disabled={loadingAi}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-2xl transition-all shadow-xl shadow-indigo-100 flex items-center justify-center gap-2"
            >
              {loadingAi ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : "Obtener Análisis Estratégico"}
            </button>
          </aside>

          {/* Results Main Content */}
          <main className="lg:col-span-9 space-y-8">
            
            {/* Summary Grid: Nominal Values */}
            <div>
              <div className="flex justify-between items-end mb-4 ml-1">
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest">Capital Final Acumulado (Dinero en cuenta)</h3>
                <div className="text-right">
                  <p className="text-[10px] text-slate-400 uppercase font-bold tracking-tighter">Total Aportado por ti</p>
                  <p className="text-sm font-bold text-slate-700">{formatCurrency(results.finalNominalSavings)}</p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-2xl border-l-4 border-slate-300 shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow">
                  <div className="absolute top-2 right-2 opacity-10 group-hover:scale-110 transition-transform">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                    </svg>
                  </div>
                  <p className="text-xs font-bold text-slate-400 mb-1">BAJO EL COLCHÓN</p>
                  <p className="text-2xl font-black text-slate-600">{formatCurrency(results.finalNominalSavings)}</p>
                  <p className="text-[10px] text-slate-400 mt-2 italic">Solo tus aportaciones acumuladas.</p>
                </div>
                
                <div className="bg-white p-6 rounded-2xl border-l-4 border-emerald-400 shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow">
                   <div className="absolute top-2 right-2 opacity-10 group-hover:scale-110 transition-transform">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                    </svg>
                  </div>
                  <p className="text-xs font-bold text-emerald-600 mb-1">INTERÉS SIMPLE</p>
                  <p className="text-2xl font-black text-emerald-700">{formatCurrency(results.finalSimpleInterestNominal)}</p>
                  <p className="text-[10px] text-emerald-500 mt-2 italic">Intereses solo sobre tu capital principal.</p>
                </div>

                <div className="bg-indigo-600 p-6 rounded-2xl shadow-lg ring-4 ring-indigo-50 relative overflow-hidden group hover:bg-indigo-700 transition-colors">
                  <div className="absolute top-2 right-2 opacity-20 group-hover:scale-110 transition-transform">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  <p className="text-xs font-bold text-indigo-100 mb-1">INTERÉS COMPUESTO</p>
                  <p className="text-2xl font-black text-white">{formatCurrency(results.finalNominalInvestment)}</p>
                  <p className="text-[10px] text-indigo-200 mt-2 font-bold uppercase tracking-wider">¡Efecto Multiplicador!</p>
                </div>
              </div>
            </div>

            {/* Summary Grid: Real Purchasing Power */}
            <div>
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4 ml-1">Poder Adquisitivo Real (Lo que realmente podrías comprar)</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="bg-red-50 p-5 rounded-2xl border border-red-100 shadow-sm transition-all hover:-translate-y-1">
                  <div className="flex justify-between items-start mb-2">
                    <p className="text-xs font-bold text-red-500 uppercase italic">PODER REAL AHORRO</p>
                    {getTrendIcon(results.finalRealSavings, results.finalNominalSavings)}
                  </div>
                  <p className="text-xl font-bold text-red-700">{formatCurrency(results.finalRealSavings)}</p>
                  <p className="text-[10px] text-red-400 mt-1">Pierdes <span className="font-bold">{((1 - results.finalRealSavings/results.finalNominalSavings)*100).toFixed(0)}%</span> de valor.</p>
                </div>
                
                <div className="bg-amber-50 p-5 rounded-2xl border border-amber-100 shadow-sm transition-all hover:-translate-y-1">
                  <div className="flex justify-between items-start mb-2">
                    <p className="text-xs font-bold text-amber-600 uppercase italic">PODER REAL SIMPLE</p>
                    {getTrendIcon(results.finalSimpleInterestReal, results.finalNominalSavings)}
                  </div>
                  <p className="text-xl font-bold text-amber-800">{formatCurrency(results.finalSimpleInterestReal)}</p>
                  <p className="text-[10px] text-amber-500 mt-1">Logras mantener el valor original.</p>
                </div>

                <div className="bg-emerald-50 p-5 rounded-2xl border border-emerald-100 shadow-sm transition-all hover:-translate-y-1">
                  <div className="flex justify-between items-start mb-2">
                    <p className="text-xs font-bold text-emerald-600 uppercase italic">PODER REAL COMPUESTO</p>
                    {getTrendIcon(results.finalRealInvestment, results.finalNominalSavings)}
                  </div>
                  <p className="text-xl font-bold text-emerald-900">{formatCurrency(results.finalRealInvestment)}</p>
                  <p className="text-[10px] text-emerald-500 mt-1">Tu dinero <span className="font-bold">multiplica</span> su valor real.</p>
                </div>
              </div>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
              <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-100 shadow-sm">
                <div className="mb-6">
                  <h3 className="text-xl font-bold text-slate-800">Crecimiento en el Tiempo</h3>
                  <p className="text-sm text-slate-400">¿Cuánto dinero acumulado verás en tu cuenta?</p>
                </div>
                <NominalGrowthChart data={results.timeline} />
              </div>

              <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-100 shadow-sm">
                <div className="mb-6">
                  <h3 className="text-xl font-bold text-slate-800">Poder de Compra Real</h3>
                  <p className="text-sm text-slate-400">¿Qué tanto valdrá ese dinero a precios de hoy?</p>
                </div>
                <RealPowerChart data={results.timeline} />
              </div>
            </div>

            {/* AI Expert Insight */}
            <div className="bg-slate-900 text-white p-8 md:p-12 rounded-3xl shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full -mr-32 -mt-32 blur-3xl"></div>
              <div className="relative z-10">
                <div className="flex items-center gap-4 mb-6">
                  <div className="bg-indigo-500 p-3 rounded-2xl shadow-lg shadow-indigo-500/20">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                    </svg>
                  </div>
                  <h3 className="text-2xl font-black tracking-tight">Análisis de la Inteligencia Artificial</h3>
                </div>
                
                {loadingAi ? (
                  <div className="space-y-4">
                    <div className="h-4 bg-slate-800 rounded animate-pulse w-full"></div>
                    <div className="h-4 bg-slate-800 rounded animate-pulse w-11/12"></div>
                    <div className="h-4 bg-slate-800 rounded animate-pulse w-4/5"></div>
                  </div>
                ) : (
                  <div className="prose prose-invert max-w-none">
                    <p className="text-slate-300 text-lg md:text-xl leading-relaxed font-medium italic">
                      "{aiAnalysis}"
                    </p>
                  </div>
                )}
                
                <div className="mt-8 pt-8 border-t border-slate-800 flex flex-wrap gap-6 text-xs text-slate-400">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-indigo-500 shadow-sm shadow-indigo-500/50"></span>
                    Interés Compuesto: Gana sobre tus propias ganancias.
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-purple-500 shadow-sm shadow-purple-500/50"></span>
                    Inflación: Protégete de la pérdida de valor.
                  </div>
                </div>
              </div>
            </div>
          </main>
        </div>
        <footer className="mt-12 py-8 text-center border-t border-slate-200">
          <p className="text-slate-400 text-xs">Simulador educativo con fines informativos. Resultados basados en proyecciones matemáticas.</p>
        </footer>
      </div>
    </div>
  );
};

export default App;
