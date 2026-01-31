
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
      const prompt = `Actúa como educador financiero de 'Finanzas en pareja'. Explica de forma EXTREMADAMENTE BREVE (máximo 80 palabras) por qué el interés compuesto es superior al simple y cómo vence a la inflación en este escenario de ${inputs.years} años con ${inputs.annualInterestRate}% de rendimiento.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
          // Limitamos el uso de tokens para mayor eficiencia
          maxOutputTokens: 200,
          thinkingConfig: { thinkingBudget: 100 }
        }
      });

      setAiAnalysis(response.text || 'El interés compuesto es tu mejor aliado a largo plazo.');
    } catch (error) {
      console.error("AI Error:", error);
      setAiAnalysis("Los números son claros: el interés compuesto multiplica tu futuro. ¡Empieza hoy!");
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
        {/* Top Branding Bar */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 px-2 space-y-4 md:space-y-0">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            </div>
            <span className="text-xl font-black tracking-tight text-slate-800">Finanzas en pareja</span>
          </div>
          <div className="flex flex-wrap justify-center gap-4 md:gap-8 text-sm font-medium text-slate-600">
            <a href="mailto:contacto@parejafinanciera.com" className="flex items-center gap-2 hover:text-indigo-600 transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              contacto@parejafinanciera.com
            </a>
            <a href="https://wa.me/525569680253" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-emerald-600 transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
              5569680253
            </a>
          </div>
        </div>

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
                  <h3 className="text-2xl font-black tracking-tight">Análisis Rápido: Finanzas en pareja</h3>
                </div>
                
                {loadingAi ? (
                  <div className="space-y-4">
                    <div className="h-4 bg-slate-800 rounded animate-pulse w-full"></div>
                    <div className="h-4 bg-slate-800 rounded animate-pulse w-11/12"></div>
                  </div>
                ) : (
                  <div className="prose prose-invert max-w-none">
                    <p className="text-slate-300 text-base md:text-lg leading-relaxed font-medium">
                      {aiAnalysis}
                    </p>
                  </div>
                )}
                
                <div className="mt-8 pt-8 border-t border-slate-800 flex flex-wrap gap-6 text-xs text-slate-400">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-indigo-500 shadow-sm shadow-indigo-500/50"></span>
                    Educación Financiera Eficiente.
                  </div>
                </div>
              </div>
            </div>
          </main>
        </div>

        {/* Improved Footer with Branding & Contact */}
        <footer className="mt-16 py-12 border-t border-slate-200">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="bg-slate-900 p-1.5 rounded-lg">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                </div>
                <span className="text-lg font-bold text-slate-900">Finanzas en pareja</span>
              </div>
              <p className="text-sm text-slate-500 leading-relaxed">
                Nuestra misión es ayudar a las parejas a construir un patrimonio sólido a través de la educación financiera y la planificación estratégica.
              </p>
            </div>
            
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-slate-900 uppercase tracking-widest">Contacto Directo</h4>
              <ul className="space-y-3 text-sm text-slate-600">
                <li>
                  <a href="mailto:contacto@parejafinanciera.com" className="flex items-center gap-3 hover:text-indigo-600 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    contacto@parejafinanciera.com
                  </a>
                </li>
                <li>
                  <a href="https://wa.me/525569680253" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 hover:text-emerald-600 transition-colors font-semibold">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-emerald-500" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                    </svg>
                    WhatsApp: 5569680253
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-4">
              <h4 className="text-sm font-bold text-slate-900 uppercase tracking-widest">¿Necesitas asesoría personal?</h4>
              <p className="text-sm text-slate-500">Agenda una sesión personalizada con nosotros para optimizar tus finanzas y planear tu futuro en pareja.</p>
              <a 
                href="https://wa.me/525569680253?text=Hola,%20vi%20su%20simulador%20de%20interés%20compuesto%20y%20me%20gustaría%20una%20asesoría." 
                target="_blank" 
                rel="noopener noreferrer"
                className="inline-block bg-slate-900 text-white text-xs font-bold py-2 px-6 rounded-lg hover:bg-black transition-all shadow-md active:scale-95"
              >
                Agendar Sesión vía WhatsApp
              </a>
            </div>
          </div>
          
          <div className="mt-12 pt-8 text-center border-t border-slate-100">
            <p className="text-slate-400 text-[10px] uppercase font-bold tracking-[0.2em] mb-2">Finanzas en pareja &copy; {new Date().getFullYear()}</p>
            <p className="text-slate-400 text-xs italic">Simulador educativo. Los rendimientos pasados no garantizan resultados futuros.</p>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default App;
