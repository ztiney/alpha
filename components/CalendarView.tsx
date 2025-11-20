
import React from 'react';
import { DailyRecord } from '../types';

interface CalendarViewProps {
  currentDate: Date;
  records: DailyRecord[];
  onDayClick: (date: string) => void;
}

const CalendarView: React.FC<CalendarViewProps> = ({ currentDate, records, onDayClick }) => {
  
  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (year: number, month: number) => {
    return new Date(year, month, 1).getDay(); // 0 = Sunday
  };

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = getDaysInMonth(year, month);
  const startDay = getFirstDayOfMonth(year, month);

  const days = [];
  
  // Padding
  for (let i = 0; i < startDay; i++) {
    days.push(<div key={`empty-${i}`} className="bg-slate-50/50 dark:bg-slate-800/30 min-h-[100px] border-b border-r border-slate-100 dark:border-slate-700"></div>);
  }

  // Days
  for (let i = 1; i <= daysInMonth; i++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
    const record = records.find(r => r.date === dateStr);
    const isToday = new Date().toISOString().split('T')[0] === dateStr;

    const hasData = !!record;
    
    // Calculate "Daily Gained Points" = Balance + Transaction
    const dailyGainedPoints = record ? (record.balancePoints + record.transactionPoints) : 0;

    days.push(
      <div 
        key={dateStr}
        onClick={() => onDayClick(dateStr)}
        className={`
          group relative min-h-[110px] border-b border-r border-slate-100 dark:border-slate-700 p-2 cursor-pointer transition-all hover:bg-blue-50/50 dark:hover:bg-slate-700/50
          ${isToday ? 'bg-blue-50/30 dark:bg-blue-900/10' : 'bg-white dark:bg-slate-800'}
        `}
      >
        <div className="flex justify-between items-start mb-1.5">
          {/* Update 1: Distinct color/bg for Day Number */}
          <span className={`text-xs font-bold h-6 w-6 flex items-center justify-center rounded-full ${isToday ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300'}`}>
            {i}
          </span>
          {hasData && (
             <span className="text-[10px] text-slate-400 font-mono">总:{record.totalPoints}</span>
          )}
        </div>

        {hasData ? (
          <div className="flex flex-col gap-1 mt-1">
            {/* USDT Summary & Item Count */}
            <div className="grid grid-cols-2 gap-x-1 gap-y-0.5 text-[10px] leading-tight">
               <span className="text-slate-400">收:</span>
               <span className="text-emerald-600 text-right font-medium">{record.incomeUsdt > 0 ? record.incomeUsdt : '-'}</span>
               
               <span className="text-slate-400">支:</span>
               <span className="text-rose-500 text-right font-medium">{record.expenseUsdt > 0 ? record.expenseUsdt : '-'}</span>

               {/* Update 2: "Net" changed to "Item Count" (项) */}
               <span className="text-slate-400 font-medium">项:</span>
               <span className="text-right font-medium text-blue-600 dark:text-blue-400">
                 {record.itemCount}
               </span>
            </div>
            
            {/* Update 3: Bottom bar is now Sum of Balance + Transaction */}
            {dailyGainedPoints > 0 && (
              <div className="mt-1.5 bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-800/30 text-amber-700 dark:text-amber-400 text-[10px] px-1 py-0.5 rounded text-center truncate font-medium">
                获 {dailyGainedPoints}
              </div>
            )}
          </div>
        ) : (
          <div className="h-full flex items-center justify-center opacity-0 group-hover:opacity-50 pointer-events-none">
            <span className="text-xl text-slate-200 dark:text-slate-600">+</span>
          </div>
        )}
      </div>
    );
  }

  // Fill remaining
  const totalSlots = days.length;
  const remaining = 7 - (totalSlots % 7);
  if (remaining < 7) {
    for (let i = 0; i < remaining; i++) {
        days.push(<div key={`end-empty-${i}`} className="bg-slate-50/50 dark:bg-slate-800/30 min-h-[100px] border-b border-r border-slate-100 dark:border-slate-700"></div>);
    }
  }

  const weekDays = ['日', '一', '二', '三', '四', '五', '六'];

  return (
    <div className="w-full shadow-lg ring-1 ring-slate-900/5 rounded-2xl overflow-hidden bg-white dark:bg-slate-800">
      <div className="grid grid-cols-7 border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
        {weekDays.map(day => (
          <div key={day} className="py-3 text-center text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            {day}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {days}
      </div>
    </div>
  );
};

export default CalendarView;
