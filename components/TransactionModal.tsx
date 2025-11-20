
import React, { useState, useEffect } from 'react';
import { DailyRecord } from '../types';
import { X, Save, HelpCircle, RefreshCcw } from 'lucide-react';

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (record: DailyRecord) => void;
  date: string; // The date being edited
  existingRecord?: DailyRecord | null;
  previousRecord?: DailyRecord | null; // For calculating total points
  record15DaysAgo?: DailyRecord | null; // For 15-day cycle expiration logic
}

const TransactionModal: React.FC<TransactionModalProps> = ({
  isOpen,
  onClose,
  onSave,
  date,
  existingRecord,
  previousRecord,
  record15DaysAgo
}) => {
  // Form States
  const [totalPoints, setTotalPoints] = useState<string>('0');
  const [balancePoints, setBalancePoints] = useState<string>('0');
  const [transactionPoints, setTransactionPoints] = useState<string>('0');
  const [consumedPoints, setConsumedPoints] = useState<string>('0');
  const [itemCount, setItemCount] = useState<string>('0');
  const [incomeUsdt, setIncomeUsdt] = useState<string>('0');
  const [expenseUsdt, setExpenseUsdt] = useState<string>('0');
  const [note, setNote] = useState<string>('');

  // Logic Info State for UI helper
  const [calcInfo, setCalcInfo] = useState<string>('');

  // Auto-calculate Total Points logic
  // Formula: 
  // Base = Prev.Total + Prev.Balance + Prev.Transaction
  // Expired = 15DaysAgo.Balance + 15DaysAgo.Transaction + (15DaysAgo.ItemCount * 15)
  // Total = Base - Expired
  const calculateProjectedTotal = () => {
    let base = 0;
    let explanation = '';

    // Add from Yesterday
    if (previousRecord) {
      base = previousRecord.totalPoints + previousRecord.balancePoints + previousRecord.transactionPoints;
      explanation += `昨日结转: ${base} (总${previousRecord.totalPoints} + 余${previousRecord.balancePoints} + 量${previousRecord.transactionPoints})`;
    } else {
      explanation += '无昨日记录 (初始 0)';
    }

    // Subtract Expired from 15 Days Ago
    if (record15DaysAgo) {
      const expiredPoints = record15DaysAgo.balancePoints + record15DaysAgo.transactionPoints;
      const projectDeduction = record15DaysAgo.itemCount * 15;
      const totalDeduction = expiredPoints + projectDeduction;
      
      base -= totalDeduction;
      explanation += `\n- 15日前过期: ${totalDeduction} (分${expiredPoints} + 项目${record15DaysAgo.itemCount}个*15)`;
    } else {
      explanation += '\n- 15日前无记录 (无过期)';
    }

    setCalcInfo(explanation);
    return Math.max(0, base); // Points shouldn't ideally be negative, but logic allows it mathematically
  };

  useEffect(() => {
    if (isOpen) {
      if (existingRecord) {
        setTotalPoints(existingRecord.totalPoints.toString());
        setBalancePoints(existingRecord.balancePoints.toString());
        setTransactionPoints(existingRecord.transactionPoints.toString());
        setConsumedPoints(existingRecord.consumedPoints.toString());
        setItemCount(existingRecord.itemCount.toString());
        setIncomeUsdt(existingRecord.incomeUsdt.toString());
        setExpenseUsdt(existingRecord.expenseUsdt.toString());
        setNote(existingRecord.note);
        setCalcInfo('正在编辑已有记录');
      } else {
        // New Record Defaults
        const projected = calculateProjectedTotal();
        setTotalPoints(projected.toString());
        
        setBalancePoints('0');
        setTransactionPoints('0');
        setConsumedPoints('0');
        setItemCount('0');
        setIncomeUsdt('0');
        setExpenseUsdt('0');
        setNote('');
      }
    }
  }, [isOpen, existingRecord, date]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    onSave({
      date,
      totalPoints: parseFloat(totalPoints) || 0,
      balancePoints: parseFloat(balancePoints) || 0,
      transactionPoints: parseFloat(transactionPoints) || 0,
      consumedPoints: parseFloat(consumedPoints) || 0,
      itemCount: parseFloat(itemCount) || 0,
      incomeUsdt: parseFloat(incomeUsdt) || 0,
      expenseUsdt: parseFloat(expenseUsdt) || 0,
      note,
      updatedAt: Date.now()
    });
    onClose();
  };

  const handleRecalculate = () => {
    const projected = calculateProjectedTotal();
    setTotalPoints(projected.toString());
  };

  const InputGroup = ({ label, value, setValue, required = false, hint }: any) => (
    <div className="flex items-center justify-between gap-4 mb-4">
      <div className="flex items-center gap-1 min-w-[120px]">
        <label className="text-sm text-slate-600 dark:text-slate-300">{label}</label>
        {hint && (
          <div title={hint} className="cursor-help flex items-center">
            <HelpCircle size={14} className="text-slate-400" />
          </div>
        )}
        {required && <span className="text-rose-500">*</span>}
      </div>
      <input
        type="number"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className="flex-1 px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none dark:text-white text-right"
        placeholder="0"
      />
    </div>
  );

  const formattedDate = new Date(date).toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b border-slate-100 dark:border-slate-700">
          <h3 className="text-lg font-bold text-slate-800 dark:text-white">
            编辑 {formattedDate} 的记录
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
            <X size={22} />
          </button>
        </div>

        {/* Form Body */}
        <div className="overflow-y-auto p-6 custom-scrollbar">
          <form id="record-form" onSubmit={handleSubmit}>
            
            {/* Total Points with Helper */}
            <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg mb-4 border border-blue-100 dark:border-blue-800/50">
              <InputGroup 
                label="总积分" 
                value={totalPoints} 
                setValue={setTotalPoints} 
                hint="自动计算：昨日(总+余+量) - 15日前(余+量) - 15日前(项目*15)"
              />
              <div className="flex items-start gap-2 mt-2">
                 <button 
                   type="button" 
                   onClick={handleRecalculate}
                   className="p-1.5 bg-blue-100 dark:bg-blue-800 text-blue-600 dark:text-blue-300 rounded hover:bg-blue-200 dark:hover:bg-blue-700 transition-colors"
                   title="重新根据规则计算"
                 >
                   <RefreshCcw size={14} />
                 </button>
                 <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight whitespace-pre-line">
                   {calcInfo}
                 </p>
              </div>
            </div>

            <InputGroup 
              label="余额积分" 
              value={balancePoints} 
              setValue={setBalancePoints} 
              hint="今日剩余"
            />

            <InputGroup 
              label="交易量积分" 
              value={transactionPoints} 
              setValue={setTransactionPoints} 
            />

            <InputGroup 
              label="消耗积分" 
              value={consumedPoints} 
              setValue={setConsumedPoints} 
            />

            <InputGroup 
              label="项目数量" 
              value={itemCount} 
              setValue={setItemCount} 
            />

            <div className="h-px bg-slate-100 dark:bg-slate-700 my-4"></div>

            <InputGroup 
              label="收入 (USDT)" 
              value={incomeUsdt} 
              setValue={setIncomeUsdt} 
              required
            />

            <InputGroup 
              label="支出 (USDT)" 
              value={expenseUsdt} 
              setValue={setExpenseUsdt} 
              required
            />

            <div className="flex items-start justify-between gap-4 mb-4 pt-2">
              <div className="flex items-center gap-1 min-w-[120px] mt-2">
                <label className="text-sm text-slate-600 dark:text-slate-300">备注</label>
                <HelpCircle size={14} className="text-slate-400" />
              </div>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="flex-1 px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none dark:text-white resize-none h-20"
                placeholder="选填..."
              />
            </div>

          </form>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          >
            取消
          </button>
          <button
            type="submit"
            form="record-form"
            className="px-6 py-2.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-600/20 font-medium transition-colors flex items-center gap-2"
          >
            <Save size={18} />
            保存
          </button>
        </div>

      </div>
    </div>
  );
};

export default TransactionModal;
