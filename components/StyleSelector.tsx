import React from 'react';
import type { StyleOption } from '../types';

interface StyleSelectorProps {
  label: string;
  options: StyleOption[];
  selectedValue: StyleOption;
  onChange: (option: StyleOption) => void;
  disabled: boolean;
}

const StyleSelector: React.FC<StyleSelectorProps> = ({
  label,
  options,
  selectedValue,
  onChange,
  disabled,
}) => {
  return (
    <div>
      <label className="block text-lg font-semibold mb-3 text-gray-300">{label}</label>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option.value}
            onClick={() => onChange(option)}
            disabled={disabled}
            className={`px-4 py-2 text-sm font-medium rounded-full transition-all duration-200 ${
              selectedValue.value === option.value
                ? 'bg-yellow-500 text-black shadow-md'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default StyleSelector;