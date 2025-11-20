
import React from 'react';
import { DailyRecord } from '../types';
import { X, Edit2, Coins, DollarSign, List, Activity, Wallet } from 'lucide-react';

interface DayDetailModalProps {
  date: string | null;
  record: DailyRecord | undefined;
  onClose: () => void;
  onEdit: () => void;
}

const DetailRow = ({ icon, label, value, colorClass = "text-slate-800 dark:text-slate-200" }: any) => (
  <div className="flex justify-between items-center py-3 border-b border-slate-50 dark:border-slate-800/50 last:border-0">
    <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400">
      {icon}
      <span className="text-sm">{label}</span>
    </div>
    <span className={`font-medium ${colorClass}`}>{value}</span>
  </div>
);

const DayDetailModal: React.FC<DayDetailModalProps> = ({ date, record, onClose, onEdit }) => {
  if (!date) return null;

  const formattedDate = new Date(date).toLocaleDateString('zh-CN', { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <div className="fixed inset-0 z-40 flex justify-end pointer-events-none">
       <div className="absolute inset-0 bg-black/20 backdrop-blur-[2px] pointer-events-auto transition-opacity" onClick={onClose}></div>
       
       <div className="w-full max-w-md bg-white dark:bg-slate-900 h-full shadow-2xl pointer-events-auto flex flex-col transform transition-transform animate-in slide-in-from-right duration-300">
          
          <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-800/50">
            <div>
              <h2 className="text-xl font-bold text-slate-800 dark:text-white">{formattedDate}</h2>
              <p className="text-slate-500 text-sm dark:text-slate-400">
                {record ? '已记录' : '无记录'}
              </p>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-full transition-colors text-slate-500">
              <X size={24} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6">
            {!record ? (
              <div className="flex flex-col items-center justify-center h-64 text-slate-400">
                <List size={48} className="mb-4 opacity-20" />
                <p>今日暂无财务数据</p>
                <button onClick={onEdit} className="mt-4 text-blue-600 hover:underline">立即创建</button>
              </div>
            ) : (
              <div className="space-y-6">
                
                {/* Points Section */}
                <div className="bg-indigo-50 dark:bg-indigo-900/10 rounded-xl p-4 border border-indigo-100 dark:border-indigo-900/20">
                  <h3 className="text-xs font-bold text-indigo-500 uppercase tracking-wider mb-2">积分概览</h3>
                  <DetailRow icon={<Coins size={16} />} label="总积分" value={record.totalPoints} colorClass="text-indigo-600 text-lg font-bold" />
                  <DetailRow icon={<Activity size={16} />} label="余额积分" value={record.balancePoints} />
                  <DetailRow icon={<Activity size={16} />} label="交易量积分" value={record.transactionPoints} />
                  <DetailRow icon={<Activity size={16} />} label="消耗积分" value={record.consumedPoints} />
                  <DetailRow icon={<List size={16} />} label="项目数量" value={record.itemCount} />
                </div>

                {/* USDT Section */}
                <div className="bg-emerald-50 dark:bg-emerald-900/10 rounded-xl p-4 border border-emerald-100 dark:border-emerald-900/20">
                  <h3 className="text-xs font-bold text-emerald-500 uppercase tracking-wider mb-2">资金 (USDT)</h3>
                  <DetailRow icon={<DollarSign size={16} />} label="收入" value={`+${record.incomeUsdt}`} colorClass="text-emerald-600" />
                  <DetailRow icon={<DollarSign size={16} />} label="支出" value={`-${record.expenseUsdt}`} colorClass="text-rose-500" />
                  <DetailRow icon={<Wallet size={16} />} label="净收益" value={record.incomeUsdt - record.expenseUsdt} />
                </div>

                {/* Note */}
                {record.note && (
                  <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-4 border border-slate-100 dark:border-slate-700">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">备注</h3>
                    <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">{record.note}</p>
                  </div>
                )}

              </div>
            )}
          </div>

          <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900">
            <button 
              onClick={onEdit}
              className="w-full py-3 bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-700 text-white rounded-xl font-medium flex items-center justify-center gap-2 shadow-lg shadow-slate-900/20 transition-colors"
            >
              <Edit2 size={18} /> {record ? '编辑记录' : '创建记录'}
            </button>
          </div>

       </div>
    </div>
  );
};

export default DayDetailModal;
