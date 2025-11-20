
import { GoogleGenAI, Type } from "@google/genai";
import { DailyRecord, AIParsedRecord } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Parses natural language into daily record updates.
 */
export const parseRecordFromText = async (text: string): Promise<AIParsedRecord | null> => {
  if (!process.env.API_KEY) {
    console.warn("Gemini API Key is missing.");
    return null;
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `从这段文本中提取财务和积分记录: "${text}"。
      如果提到了日期 (如 "昨天", "2023-11-01"), 转换为 YYYY-MM-DD 格式。如果没有提到，date 返回 null。
      提取以下字段:
      - balancePoints (余额积分)
      - transactionPoints (交易量积分)
      - consumedPoints (消耗积分)
      - itemCount (项目数量)
      - incomeUsdt (收入 USDT/钱)
      - expenseUsdt (支出 USDT/钱)
      - note (备注)
      
      只提取提到的字段。`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            balancePoints: { type: Type.NUMBER },
            transactionPoints: { type: Type.NUMBER },
            consumedPoints: { type: Type.NUMBER },
            itemCount: { type: Type.NUMBER },
            incomeUsdt: { type: Type.NUMBER },
            expenseUsdt: { type: Type.NUMBER },
            note: { type: Type.STRING },
            date: { type: Type.STRING, nullable: true },
          },
        },
      },
    });

    const result = JSON.parse(response.text || '{}');
    return result;

  } catch (error) {
    console.error("Error parsing with Gemini:", error);
    return null;
  }
};

/**
 * Analyzes monthly records.
 */
export const analyzeFinancials = async (records: DailyRecord[], monthName: string): Promise<string> => {
  if (!process.env.API_KEY || records.length === 0) return "快添加一些记录，让我帮你分析！";

  // Simplify data
  const simpleData = records.map(r => 
    `${r.date}: 总分${r.totalPoints}, 余额${r.balancePoints}, 交易量${r.transactionPoints}, 收入${r.incomeUsdt}, 支出${r.expenseUsdt}`
  ).join('\n');

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `分析这份 ${monthName} 的积分和USDT账单。
      请给出3个简短的中文分析点，关注积分增长趋势和收支情况。
      保持语气友好，100字以内。
      数据:
      ${simpleData}`,
    });

    return response.text || "无法生成分析报告。";
  } catch (error) {
    console.error("Error generating insights:", error);
    return "抱歉，目前无法分析数据。";
  }
};
