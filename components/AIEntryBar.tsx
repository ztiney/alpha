
import React, { useState } from 'react';
import { Sparkles, ArrowRight, Loader2 } from 'lucide-react';
import { parseRecordFromText } from '../services/geminiService';
import { DailyRecord, AIParsedRecord } from '../types';

interface AIEntryBarProps {
  onUpdateRecord: (updates: AIParsedRecord) => void;
}

const AIEntryBar: React.FC<AIEntryBarProps> = ({ onUpdateRecord }) => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSmartSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    setLoading(true);
    const parsed = await parseRecordFromText(input);
    setLoading(false);

    if (parsed) {
      onUpdateRecord(parsed);
      setInput('');
    } else {
      alert("抱歉，我没听懂。请尝试输入 '今日收入500 USDT' 或 '余额积分20'。");
    }
  };

  return (
    <form onSubmit={handleSmartSubmit} className="relative w-full max-w-2xl mx-auto mb-8 z-10">
      <div className="relative group">
        <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl opacity-75 blur group-hover:opacity-100 transition duration-200"></div>
        <div className="relative flex items-center bg-white dark:bg-slate-900 rounded-xl p-1">
          <div className="pl-3 text-blue-600 dark:text-blue-400">
            <Sparkles size={20} />
          </div>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="问Gemini: '今天收入50U, 交易积分10', '余额2'"
            className="w-full bg-transparent border-none focus:ring-0 text-slate-800 dark:text-slate-100 placeholder-slate-400 px-3 py-2 text-sm sm:text-base"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="p-2 bg-slate-100 dark:bg-slate-800 hover:bg-blue-100 dark:hover:bg-blue-900/30 text-slate-600 dark:text-slate-300 rounded-lg transition-colors disabled:opacity-50"
          >
            {loading ? <Loader2 size={20} className="animate-spin" /> : <ArrowRight size={20} />}
          </button>
        </div>
      </div>
    </form>
  );
};

export default AIEntryBar;
