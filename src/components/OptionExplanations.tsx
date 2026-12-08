import React from 'react';
import { Question } from '../types';
import { getOptionExplanation } from '../utils/optionExplanations';
import { MathText } from './MathText';

interface OptionExplanationsProps {
  question: Question;
  selectedKey?: string;
}

export const OptionExplanations: React.FC<OptionExplanationsProps> = ({ question, selectedKey }) => (
  <ul className="space-y-1.5">
    {question.options.map((option) => {
      const isCorrect = option.key === question.correctAnswer;
      const isSelected = selectedKey === option.key;
      return (
        <li
          key={option.key}
          className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-xs leading-relaxed ${
            isCorrect
              ? 'border-emerald-200 bg-emerald-50/70 text-emerald-950'
              : isSelected
              ? 'border-rose-200 bg-rose-50/70 text-rose-950'
              : 'border-slate-200 bg-white text-slate-700'
          }`}
        >
          <span
            className={`material-symbols-outlined shrink-0 text-[16px] ${
              isCorrect ? 'text-emerald-600' : 'text-rose-500'
            }`}
          >
            {isCorrect ? 'check_circle' : 'cancel'}
          </span>
          <div className="min-w-0">
            <span className="font-bold">
              {option.key}. {isCorrect ? 'Vì sao đúng' : 'Vì sao sai'}
              {isSelected ? ' (bạn đã chọn)' : ''}:
            </span>{' '}
            <MathText text={getOptionExplanation(question, option)} />
          </div>
        </li>
      );
    })}
  </ul>
);
