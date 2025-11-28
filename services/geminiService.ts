import { GoogleGenAI } from "@google/genai";
import { BacktestResult, StrategyConfig } from "../types";

const apiKey = process.env.API_KEY || ''; // Ensure this is available in your build environment
const ai = new GoogleGenAI({ apiKey });

export const analyzeStrategy = async (
  config: StrategyConfig, 
  result: BacktestResult
): Promise<string> => {
  try {
    const prompt = `
      作为一名资深量化分析师，请用中文分析以下均线交叉策略（Moving Average Crossover）的回测结果。
      
      配置参数:
      - 标的: ${config.symbol}
      - 快线周期: ${config.fastWindow}
      - 慢线周期: ${config.slowWindow}
      - 初始资金: $${config.initialCapital}

      回测数据:
      - 总收益率: ${result.metrics.totalReturn.toFixed(2)}%
      - 夏普比率 (Sharpe Ratio): ${result.metrics.sharpeRatio.toFixed(2)}
      - 最大回撤 (Max Drawdown): ${result.metrics.maxDrawdown.toFixed(2)}%
      - 交易次数: ${result.metrics.trades}

      请提供一份简明的分析报告（中文，不超过3段），包含：
      1. 整体表现评估。
      2. 基于回撤和夏普比率的风险评估。
      3. 优化建议（例如调整窗口大小）。
      请使用 Markdown 格式化标题。
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: "你是一位专业的金融量化专家。请用专业、客观的数据驱动方式回答，并始终使用中文。",
        temperature: 0.7
      }
    });

    return response.text || "无法生成分析报告。";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "分析策略时出错，请检查您的 API Key 并重试。";
  }
};

export const chatWithQuant = async (
  message: string, 
  history: { role: 'user' | 'model', text: string }[]
): Promise<string> => {
  try {
    const chat = ai.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction: "你是一位专业的量化开发人员和交易员。你可以解释金融概念，编写用于交易的 Python 代码（使用 pandas, numpy, backtrader），并讨论市场理论。请保持回答的技术性，但通俗易懂，并始终使用中文回答。"
      },
      history: history.map(h => ({
        role: h.role,
        parts: [{ text: h.text }]
      }))
    });

    const response = await chat.sendMessage({ message });
    return response.text || "未收到回复。";
  } catch (error) {
    console.error("Gemini Chat Error:", error);
    return "处理您的请求时遇到错误。";
  }
};

export const generatePythonCode = async (config: StrategyConfig): Promise<string> => {
  try {
     const prompt = `
      请生成一段生产级的 Python 脚本，使用 'backtrader' 或 'pandas' 来回测以下策略：
      策略: 简单移动平均线交叉 (Simple Moving Average Crossover)
      标的: ${config.symbol}
      快线窗口: ${config.fastWindow}
      慢线窗口: ${config.slowWindow}
      
      请在代码中包含中文注释解释逻辑。
     `;
     
     const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt
    });
    
    return response.text || "# 生成代码错误";
  } catch (e) {
    return "# 生成代码时出错。请检查 API Key。";
  }
}