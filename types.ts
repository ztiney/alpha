
export interface DailyRecord {
  date: string; // ISO Date string YYYY-MM-DD (作为唯一ID)
  
  // Points System
  totalPoints: number;      // 总积分
  balancePoints: number;    // 余额积分
  transactionPoints: number;// 交易量积分
  consumedPoints: number;   // 消耗积分
  itemCount: number;        // 项目数量
  
  // Monetary
  incomeUsdt: number;       // 收入 (USDT)
  expenseUsdt: number;      // 支出 (USDT)
  
  note: string;             // 备注
  updatedAt: number;
}

export interface AIParsedRecord {
  date?: string | null;
  balancePoints?: number;
  transactionPoints?: number;
  consumedPoints?: number;
  itemCount?: number;
  incomeUsdt?: number;
  expenseUsdt?: number;
  note?: string;
}
