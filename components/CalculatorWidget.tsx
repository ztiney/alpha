
import React, { useState } from 'react';
import { Calculator, ArrowRight, Save } from 'lucide-react';

interface CalculatorWidgetProps {
  onSaveExpense: (amount: number) => void;
}

const CalculatorWidget: React.FC<CalculatorWidgetProps> = ({ onSaveExpense }) => {
  const [beforeAmount, setBeforeAmount] = useState<string>('');
  const [afterAmount, setAfterAmount] = useState<string>('');

  const before = parseFloat(beforeAmount) || 0;
  const after = parseFloat(afterAmount) || 0;
  // Assuming "Before" - "After" = Cost (Expense)
  const diff = Math.max(0, parseFloat((before - after).toFixed(2)));

  const handleSave = () => {
    if (diff > 0) {
      onSaveExpense(diff);
      setBeforeAmount('');
      setAfterAmount('');
    }
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-200 dark:border-slate-700 shadow-sm">
      <div className="flex items-center gap-2 mb-4 text-blue-600 dark:text-blue-400">
        <Calculator size={20} />
        <h3 className="font-semibold">刷分计算器</h3>
      </div>
      
      <div className="space-y-3">
        <div className="relative">
          <label className="text-xs text-slate-400 absolute top-2 left-3">刷分前 (USDT)</label>
          <input
            type="number"
            value={beforeAmount}
            onChange={(e) => setBeforeAmount(e.target.value)}
            className="w-full pt-6 pb-2 px-3 bg-slate-50 dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-blue-500 outline-none text-slate-800 dark:text-white font-medium"
            placeholder="0"
          />
        </div>
        
        <div className="relative">
          <label className="text-xs text-slate-400 absolute top-2 left-3">刷分后 (USDT)</label>
          <input
            type="number"
            value={afterAmount}
            onChange={(e) => setAfterAmount(e.target.value)}
            className="w-full pt-6 pb-2 px-3 bg-slate-50 dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-blue-500 outline-none text-slate-800 dark:text-white font-medium"
            placeholder="0"
          />
        </div>

        <div className="flex items-center justify-between pt-2 pb-2">
          <span className="text-sm text-slate-500">差额 (支出)</span>
          <span className="text-xl font-bold text-rose-500">{diff}</span>
        </div>

        <button
          onClick={handleSave}
          disabled={diff <= 0}
          className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Save size={16} />
          记入今日支出
        </button>
      </div>
    </div>
  );
};

export default CalculatorWidget;
