
import React, { useState, useEffect, useMemo } from 'react';
import { ChevronLeft, ChevronRight, BarChart3, Calendar as CalendarIcon, TrendingUp, Layers, Activity, Download, Upload, FileJson, Moon, Sun } from 'lucide-react';
import CalendarView from './components/CalendarView';
import TransactionModal from './components/TransactionModal';
import StatsView from './components/StatsView';
import CalculatorWidget from './components/CalculatorWidget';
import { DailyRecord } from './types';

const App: React.FC = () => {
  // --- State ---
  const [currentDate, setCurrentDate] = useState(new Date());
  const [records, setRecords] = useState<DailyRecord[]>(() => {
    const saved = localStorage.getItem('gemini_daily_records');
    return saved ? JSON.parse(saved) : [];
  });
  const [view, setView] = useState<'calendar' | 'stats'>('calendar');
  
  // Theme State
  const [darkMode, setDarkMode] = useState(() => {
    // Check local storage or system preference
    if (typeof window !== 'undefined') {
       const savedTheme = localStorage.getItem('theme');
       if (savedTheme) {
         return savedTheme === 'dark';
       }
       return document.documentElement.classList.contains('dark');
    }
    return true; // Default to dark
  });
  
  // Modals
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  // --- Effects ---
  useEffect(() => {
    localStorage.setItem('gemini_daily_records', JSON.stringify(records));
  }, [records]);

  // Apply Theme Effect
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  // --- Computed Stats (Global) ---
  const globalStats = useMemo(() => {
    const totalIncome = records.reduce((sum, r) => sum + r.incomeUsdt, 0);
    const totalExpense = records.reduce((sum, r) => sum + r.expenseUsdt, 0);
    const totalProjects = records.reduce((sum, r) => sum + r.itemCount, 0);
    const totalDays = records.length;
    
    const netIncome = totalIncome - totalExpense;
    const avgIncomePerProject = totalProjects > 0 ? (totalIncome / totalProjects) : 0;
    const avgDailyExpense = totalDays > 0 ? (totalExpense / totalDays) : 0;

    return {
      totalIncome,
      totalExpense,
      netIncome,
      totalProjects,
      avgIncomePerProject,
      avgDailyExpense
    };
  }, [records]);

  // --- Handlers ---

  const changeMonth = (offset: number) => {
    const newDate = new Date(currentDate.setMonth(currentDate.getMonth() + offset));
    setCurrentDate(new Date(newDate));
  };

  const handleSaveRecord = (record: DailyRecord) => {
    setRecords(prev => {
      // Remove existing for that date if any
      const filtered = prev.filter(r => r.date !== record.date);
      return [...filtered, record];
    });
  };

  const handleDayClick = (dateStr: string) => {
    setSelectedDate(dateStr);
    setIsEditorOpen(true); // Direct Edit
  };

  const getRecordByOffset = (baseDateStr: string, daysOffset: number) => {
    const date = new Date(baseDateStr);
    // Adjust for timezone issues if necessary, but keeping consistent YYYY-MM-DD manipulation is key.
    // Standard JS Date setDate handles day overflow/underflow correctly.
    date.setDate(date.getDate() + daysOffset);
    const targetDateStr = date.toISOString().split('T')[0];
    return records.find(r => r.date === targetDateStr);
  };

  // Calculator: Save expense to TODAY's record
  const handleSaveCalculatorExpense = (amount: number) => {
    const todayStr = new Date().toISOString().split('T')[0];
    const existing = records.find(r => r.date === todayStr);

    // We need previous record logic just in case we are creating a new record for today
    let prevRecord: DailyRecord | undefined;
    if (!existing) {
        const dateObj = new Date(todayStr);
        dateObj.setDate(dateObj.getDate() - 1);
        const prevDateStr = dateObj.toISOString().split('T')[0];
        prevRecord = records.find(r => r.date === prevDateStr);
    }

    const baseTotal = prevRecord 
        ? (prevRecord.totalPoints + prevRecord.balancePoints + prevRecord.transactionPoints) 
        : (existing ? existing.totalPoints : 0);

    const newRecord: DailyRecord = {
      date: todayStr,
      totalPoints: existing ? existing.totalPoints : baseTotal,
      balancePoints: existing?.balancePoints || 0,
      transactionPoints: existing?.transactionPoints || 0,
      consumedPoints: existing?.consumedPoints || 0,
      itemCount: existing?.itemCount || 0,
      incomeUsdt: existing?.incomeUsdt || 0,
      expenseUsdt: amount, 
      note: existing?.note || '刷分支出',
      updatedAt: Date.now()
    };

    handleSaveRecord(newRecord);
    alert(`已记录今日支出: ${amount} USDT`);
  };

  // --- Data Backup Handlers ---
  const handleExport = () => {
    const dataStr = JSON.stringify(records, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `finance_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImportTrigger = () => {
    document.getElementById('import-file')?.click();
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (Array.isArray(json)) {
           // Simple validation: check if items generally look like records
           const valid = json.every(r => r.date && typeof r.totalPoints === 'number');
           if (!valid) {
             if(!window.confirm('导入的数据格式似乎不完全匹配，是否强制导入？')) return;
           }
           
           setRecords(json);
           alert(`成功导入 ${json.length} 条记录！`);
        } else {
          alert('导入失败：文件必须是记录数组 (JSON Array)。');
        }
      } catch (err) {
        alert('导入失败：无法解析 JSON 文件。');
      }
      // Reset input
      e.target.value = '';
    };
    reader.readAsText(file);
  };

  const selectedRecord = selectedDate ? records.find(r => r.date === selectedDate) : undefined;
  const previousRecordForEditor = selectedDate ? getRecordByOffset(selectedDate, -1) : undefined;
  const record15DaysAgo = selectedDate ? getRecordByOffset(selectedDate, -15) : undefined;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans selection:bg-blue-100 dark:selection:bg-blue-900 transition-colors duration-200">
      
      {/* --- Header --- */}
      <header className="sticky top-0 z-30 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-gradient-to-tr from-blue-600 to-purple-600 w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold shadow-lg shadow-blue-500/30">
              A
            </div>
            <h1 className="text-xl font-bold tracking-tight hidden sm:block text-slate-800 dark:text-white">Alpha 积分账本</h1>
          </div>

          <div className="flex items-center gap-3">
            {/* Theme Toggle */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 dark:text-slate-400 transition-all"
              title={darkMode ? "切换到亮色模式" : "切换到深色模式"}
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
              <button 
                onClick={() => setView('calendar')}
                className={`p-2 rounded-lg transition-all ${view === 'calendar' ? 'bg-white dark:bg-slate-700 text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'}`}
                title="日历视图"
              >
                <CalendarIcon size={20} />
              </button>
              <button 
                onClick={() => setView('stats')}
                className={`p-2 rounded-lg transition-all ${view === 'stats' ? 'bg-white dark:bg-slate-700 text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'}`}
                title="统计视图"
              >
                <BarChart3 size={20} />
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">

        {/* --- Top Stats Banner (Ledger Overview) --- */}
        <div className="bg-slate-900 dark:bg-slate-800 text-white p-6 rounded-2xl shadow-xl border border-slate-700 mb-8 relative overflow-hidden">
          {/* Subtle background pattern */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none"></div>

          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 relative z-10">
            
            {/* Net Income Hero */}
            <div className="flex-1 min-w-[200px]">
               <div className="flex items-center gap-2 mb-1">
                 <h3 className="text-slate-400 text-sm font-medium uppercase tracking-wider">历史总净收益</h3>
                 <TrendingUp className="text-emerald-400" size={16} />
               </div>
               <div className="flex items-baseline gap-2">
                  <p className={`text-4xl font-bold ${globalStats.netIncome >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {globalStats.netIncome >= 0 ? '+' : ''}{globalStats.netIncome.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                  </p>
                  <span className="text-slate-500 font-medium">USDT</span>
               </div>
            </div>

            <div className="hidden md:block w-px h-16 bg-slate-700/50"></div>

            {/* Totals */}
            <div className="flex gap-8 md:gap-12">
              <div>
                 <p className="text-slate-500 text-[10px] uppercase tracking-wider mb-1">总收入</p>
                 <p className="text-xl font-semibold text-emerald-400">+{globalStats.totalIncome.toLocaleString()}</p>
              </div>
              <div>
                 <p className="text-slate-500 text-[10px] uppercase tracking-wider mb-1">总支出</p>
                 <p className="text-xl font-semibold text-rose-400">-{globalStats.totalExpense.toLocaleString()}</p>
              </div>
            </div>

            <div className="hidden md:block w-px h-16 bg-slate-700/50"></div>

            {/* Averages */}
            <div className="flex flex-wrap gap-x-8 gap-y-4 text-sm">
              <div className="flex flex-col">
                 <div className="flex items-center gap-1 text-slate-400 text-xs mb-1">
                    <Layers size={12} className="text-blue-400" />
                    <span>项目总数</span>
                 </div>
                 <span className="font-mono font-medium text-lg">{globalStats.totalProjects}</span>
              </div>
              <div className="flex flex-col">
                 <div className="flex items-center gap-1 text-slate-400 text-xs mb-1">
                    <Activity size={12} className="text-purple-400" />
                    <span>均项收益</span>
                 </div>
                 <span className="font-mono font-medium text-lg text-emerald-400">{globalStats.avgIncomePerProject.toFixed(0)}</span>
              </div>
              <div className="flex flex-col">
                 <div className="flex items-center gap-1 text-slate-400 text-xs mb-1">
                    <Activity size={12} className="text-rose-400" />
                    <span>日均支出</span>
                 </div>
                 <span className="font-mono font-medium text-lg text-rose-400">{globalStats.avgDailyExpense.toFixed(0)}</span>
              </div>
            </div>

          </div>
        </div>
        
        {/* --- Month Navigation --- */}
        <div className="flex items-center justify-between mb-8">
          <button onClick={() => changeMonth(-1)} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-full transition-colors border border-transparent hover:border-slate-300 dark:hover:border-slate-700 text-slate-600 dark:text-slate-300">
            <ChevronLeft />
          </button>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 dark:text-white transition-colors">
            {currentDate.toLocaleString('zh-CN', { month: 'long', year: 'numeric' })}
          </h2>
          <button onClick={() => changeMonth(1)} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-full transition-colors border border-transparent hover:border-slate-300 dark:hover:border-slate-700 text-slate-600 dark:text-slate-300">
            <ChevronRight />
          </button>
        </div>

        {/* --- Main Content Grid --- */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left/Main Panel */}
          <div className="lg:col-span-2 space-y-8">
            {view === 'calendar' ? (
              <CalendarView 
                currentDate={currentDate} 
                records={records}
                onDayClick={handleDayClick}
              />
            ) : (
              <StatsView records={records} currentDate={currentDate} />
            )}
          </div>

          {/* Right Panel / Sidebar Info */}
          <div className="space-y-6">
             
             {/* Calculator Widget */}
             <CalculatorWidget onSaveExpense={handleSaveCalculatorExpense} />

             {/* Data Backup Widget */}
             <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm transition-colors">
                <div className="flex items-center gap-2 mb-4 text-slate-700 dark:text-slate-300">
                  <FileJson size={20} />
                  <h3 className="font-semibold">数据备份</h3>
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
                  将您的账本数据导出为文件，或从备份中恢复。
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <button 
                    onClick={handleExport}
                    className="flex items-center justify-center gap-2 py-2 rounded-lg border border-slate-200 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-sm font-medium transition-colors"
                  >
                    <Download size={16} /> 导出
                  </button>
                  <button 
                    onClick={handleImportTrigger}
                    className="flex items-center justify-center gap-2 py-2 rounded-lg border border-slate-200 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-sm font-medium transition-colors"
                  >
                    <Upload size={16} /> 导入
                  </button>
                </div>
                <input 
                  type="file" 
                  id="import-file" 
                  className="hidden" 
                  accept=".json" 
                  onChange={handleImportFile} 
                />
             </div>
          </div>

        </div>
      </main>

      {selectedDate && (
        <TransactionModal 
          isOpen={isEditorOpen}
          onClose={() => setIsEditorOpen(false)}
          onSave={handleSaveRecord}
          date={selectedDate}
          existingRecord={selectedRecord}
          previousRecord={previousRecordForEditor}
          record15DaysAgo={record15DaysAgo}
        />
      )}

    </div>
  );
};

export default App;
