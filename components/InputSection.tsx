
import React from 'react';

interface InputSectionProps {
  label: string;
  name: string;
  value: number;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  type?: string;
  suffix?: string;
  min?: number;
  step?: number;
}

const InputSection: React.FC<InputSectionProps> = ({ 
  label, name, value, onChange, type = "number", suffix, min = 0, step = 1 
}) => {
  return (
    <div className="flex flex-col space-y-1">
      <label htmlFor={name} className="text-sm font-medium text-slate-700">
        {label}
      </label>
      <div className="relative">
        <input
          type={type}
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          min={min}
          step={step}
          className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none"
        />
        {suffix && (
          <span className="absolute right-3 top-2.5 text-slate-400 text-sm font-medium">
            {suffix}
          </span>
        )}
      </div>
    </div>
  );
};

export default InputSection;
