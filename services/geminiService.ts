import { GoogleGenAI } from "@google/genai";
import { InventoryItem } from "../types";

// Note: In a real app, ensure process.env.API_KEY is defined.
// If not, this service should handle it gracefully.
const apiKey = process.env.API_KEY || '';

export const generateRestockAnalysis = async (items: InventoryItem[]): Promise<string> => {
  if (!apiKey) {
    console.warn("Gemini API Key is missing.");
    return "API Key 未設定，無法使用 AI 分析功能。請確認環境變數 API_KEY 已設定。";
  }

  const ai = new GoogleGenAI({ apiKey });
  
  const lowStockItems = items.filter(i => i.quantity <= i.threshold);
  const healthyItems = items.filter(i => i.quantity > i.threshold);

  const prompt = `
    你是一位專業的行政總務專家。請根據目前的文具庫存清單，生成一份簡短的「庫存分析與補貨建議報告」。

    **目前庫存狀況:**
    總品項數: ${items.length}
    低於安全水位品項數: ${lowStockItems.length}

    **低於水位清單 (急需補貨):**
    ${lowStockItems.map(i => `- ${i.name} (目前: ${i.quantity} ${i.unit}, 安全水位: ${i.threshold} ${i.unit})`).join('\n')}

    **庫存充足範例:**
    ${healthyItems.slice(0, 3).map(i => `- ${i.name} (${i.quantity} ${i.unit})`).join('\n')}

    **請提供:**
    1. 一個簡短的總結。
    2. 針對低庫存項目的具體補貨建議（例如建議購買數量，假設通常補貨量為安全水位的 3 倍）。
    3. 一封給採購部門的專業且禮貌的 Email 草稿，包含上述補貨清單。

    請用繁體中文回答，格式要是 Markdown。
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "無法生成分析報告，請稍後再試。";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "AI 分析服務暫時無法使用，請檢查網路連線或 API Key 設定。";
  }
};