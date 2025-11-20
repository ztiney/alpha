
import React, { useMemo } from 'react';
import { DailyRecord } from '../types';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Wallet, TrendingUp, TrendingDown, Coins, AlertCircle } from 'lucide-react';

interface StatsViewProps {
  records: DailyRecord[];
  currentDate: Date;
}

const StatsView: React.FC<StatsViewProps> = ({ records, currentDate }) => {
  const currentMonthStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}`;
  
  const monthRecords = useMemo(() => 
    records
      .filter(r => r.date.startsWith(currentMonthStr))
      .sort((a, b) => a.date.localeCompare(b.date)),
  [records, currentMonthStr]);

  const totals = useMemo(() => {
    const income = monthRecords.reduce((acc, r) => acc + r.incomeUsdt, 0);
    const expense = monthRecords.reduce((acc, r) => acc + r.expenseUsdt, 0);
    // Points delta
    const latestRecord = monthRecords[monthRecords.length - 1];
    const currentPoints = latestRecord ? latestRecord.totalPoints : 0;
    
    return { income, expense, balance: income - expense, points: currentPoints };
  }, [monthRecords]);

  // Prepare Chart Data
  const chartData = useMemo(() => {
    const days = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
    const data = [];
    for (let i = 1; i <= days; i++) {
      const dayStr = `${currentMonthStr}-${String(i).padStart(2, '0')}`;
      const record = monthRecords.find(r => r.date === dayStr);
      if (record) {
        data.push({
          day: String(i),
          totalPoints: record.totalPoints,
          income: record.incomeUsdt,
          expense: record.expenseUsdt,
          volume: record.transactionPoints
        });
      }
    }
    return data;
  }, [monthRecords, currentDate, currentMonthStr]);

  if (monthRecords.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 text-center text-slate-500 dark:text-slate-400 shadow-lg border border-slate-100 dark:border-slate-700 transition-colors">
        <AlertCircle className="mx-auto mb-3 text-slate-300" size={48} />
        <p>本月暂无记录。</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-indigo-50 dark:bg-indigo-900/20 p-4 rounded-2xl border border-indigo-100 dark:border-indigo-900/30 transition-colors">
          <div className="flex items-center gap-2 text-indigo-600 mb-1">
            <Coins size={18} /> <span className="text-xs font-semibold uppercase">当前总积分</span>
          </div>
          <p className="text-xl font-bold text-indigo-700 dark:text-indigo-400">{totals.points.toLocaleString()}</p>
        </div>
        <div className="bg-emerald-50 dark:bg-emerald-900/20 p-4 rounded-2xl border border-emerald-100 dark:border-emerald-900/30 transition-colors">
          <div className="flex items-center gap-2 text-emerald-600 mb-1">
            <TrendingUp size={18} /> <span className="text-xs font-semibold uppercase">总收入 (U)</span>
          </div>
          <p className="text-xl font-bold text-emerald-700 dark:text-emerald-400">{totals.income.toLocaleString()}</p>
        </div>
        <div className="bg-rose-50 dark:bg-rose-900/20 p-4 rounded-2xl border border-rose-100 dark:border-rose-900/30 transition-colors">
          <div className="flex items-center gap-2 text-rose-600 mb-1">
            <TrendingDown size={18} /> <span className="text-xs font-semibold uppercase">总支出 (U)</span>
          </div>
          <p className="text-xl font-bold text-rose-700 dark:text-rose-400">{totals.expense.toLocaleString()}</p>
        </div>
        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-2xl border border-blue-100 dark:border-blue-900/30 transition-colors">
          <div className="flex items-center gap-2 text-blue-600 mb-1">
            <Wallet size={18} /> <span className="text-xs font-semibold uppercase">净收入 (U)</span>
          </div>
          <p className={`text-xl font-bold ${totals.balance >= 0 ? 'text-blue-700 dark:text-blue-400' : 'text-rose-600'}`}>
            {totals.balance.toLocaleString()}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        
        {/* Points Trend */}
        <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 h-80 transition-colors">
          <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-4">积分增长趋势</h3>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 30, bottom: 10 }}>
              <defs>
                <linearGradient id="colorPoints" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.1} />
              <XAxis dataKey="day" tick={{fontSize: 12}} axisLine={false} tickLine={false} interval={2} />
              <YAxis tick={{fontSize: 12}} axisLine={false} tickLine={false} width={40} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#f8fafc' }}
              />
              <Area type="monotone" dataKey="totalPoints" stroke="#6366f1" fillOpacity={1} fill="url(#colorPoints)" name="总积分" />
              <Area type="monotone" dataKey="volume" stroke="#8b5cf6" strokeDasharray="5 5" fill="transparent" name="交易量" />
              <Legend verticalAlign="top" height={36} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* USDT Income vs Expense */}
        <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 h-80 transition-colors">
           <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-4">USDT 收支统计</h3>
           <ResponsiveContainer width="100%" height="100%">
             <BarChart data={chartData} margin={{ top: 10, right: 30, left: 30, bottom: 10 }}>
               <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.1} />
               <XAxis dataKey="day" tick={{fontSize: 12}} axisLine={false} tickLine={false} interval={2} />
               <YAxis tick={{fontSize: 12}} axisLine={false} tickLine={false} width={40} />
               <Tooltip 
                 contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#f8fafc' }}
                 cursor={{fill: 'transparent'}}
               />
               <Bar dataKey="income" fill="#10b981" radius={[4, 4, 0, 0]} name="收入" />
               <Bar dataKey="expense" fill="#ef4444" radius={[4, 4, 0, 0]} name="支出" />
               <Legend verticalAlign="top" height={36} />
             </BarChart>
           </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default StatsView;
