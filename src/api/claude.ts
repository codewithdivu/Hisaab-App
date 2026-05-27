// ========== CLAUDE CODE ==========

// import { Expense } from '../types/expense';
// import { Budget, AIInsight } from '../types/budget';
// import { formatINR } from '../utils/currency';
// import { formatMonthYear, getPreviousMonths, parseMonthKey } from '../utils/date';
// import { CATEGORY_CONFIG } from '../utils/categories';

// const CLAUDE_API_URL = 'https://api.anthropic.com/v1/messages';
// const MODEL = 'claude-sonnet-4-20250514';
// const API_KEY = process.env.EXPO_PUBLIC_CLAUDE_API_KEY || '';

// interface Message {
//   role: 'user' | 'assistant';
//   content: string;
// }

// const SYSTEM_PROMPT = `You are Hisaab AI, a friendly personal finance assistant for Indian families.
// You have access to the user's expense data provided below.
// Always respond in a warm, conversational tone.
// Use Indian financial context (rupees, UPI, Indian banks, Indian spending patterns).
// Keep responses concise and actionable.
// When giving numbers, always format in Indian number system (lakhs, thousands).
// Never share or reference any other user's data.
// Always end with one practical, specific tip.

// User's expense data:
// {expenseContext}`;

// function buildExpenseContext(expenses: Expense[], budgets: Budget[]): string {
//   if (expenses.length === 0) return 'No expense data available yet.';

//   // Group by month
//   const byMonth: Record<string, Expense[]> = {};
//   expenses.forEach(e => {
//     const key = `${e.date.getFullYear()}-${String(e.date.getMonth() + 1).padStart(2, '0')}`;
//     if (!byMonth[key]) byMonth[key] = [];
//     byMonth[key].push(e);
//   });

//   let context = '';

//   // Last 3 months summary
//   const months = getPreviousMonths(3);
//   months.forEach(month => {
//     const monthExpenses = byMonth[month] || [];
//     if (monthExpenses.length === 0) return;

//     const total = monthExpenses.reduce((sum, e) => sum + e.amount, 0);
//     const budget = budgets.find(b => b.month === month);
//     const monthDate = parseMonthKey(month);

//     context += `\n## ${formatMonthYear(monthDate)}\n`;
//     context += `Total Spent: ${formatINR(total)}\n`;
//     if (budget?.totalBudget) {
//       context += `Budget: ${formatINR(budget.totalBudget)} (${Math.round((total / budget.totalBudget) * 100)}% used)\n`;
//     }

//     // Category breakdown
//     const byCategory: Record<string, number> = {};
//     monthExpenses.forEach(e => {
//       byCategory[e.category] = (byCategory[e.category] || 0) + e.amount;
//     });

//     const sortedCategories = Object.entries(byCategory)
//       .sort(([, a], [, b]) => b - a)
//       .slice(0, 8);

//     context += 'Category Breakdown:\n';
//     sortedCategories.forEach(([cat, amt]) => {
//       const config = CATEGORY_CONFIG[cat as keyof typeof CATEGORY_CONFIG];
//       context += `  - ${config?.label || cat}: ${formatINR(amt)}\n`;
//     });

//     // Payment methods
//     const byMethod: Record<string, number> = {};
//     monthExpenses.forEach(e => {
//       byMethod[e.paymentMethod] = (byMethod[e.paymentMethod] || 0) + e.amount;
//     });
//     context += `Payment methods: ${Object.entries(byMethod).map(([m, a]) => `${m}: ${formatINR(a)}`).join(', ')}\n`;

//     // Weekend vs weekday
//     const weekend = monthExpenses.filter(e => [0, 6].includes(e.date.getDay())).reduce((s, e) => s + e.amount, 0);
//     const weekday = total - weekend;
//     context += `Weekend spending: ${formatINR(weekend)}, Weekday spending: ${formatINR(weekday)}\n`;
//   });

//   // Current month top transactions
//   const currentMonth = months[months.length - 1];
//   const currentExpenses = byMonth[currentMonth] || [];
//   if (currentExpenses.length > 0) {
//     const top5 = [...currentExpenses].sort((a, b) => b.amount - a.amount).slice(0, 5);
//     context += '\nTop 5 transactions this month:\n';
//     top5.forEach(e => {
//       context += `  - ${e.description}: ${formatINR(e.amount)} (${CATEGORY_CONFIG[e.category]?.label})\n`;
//     });
//   }

//   return context;
// }

// async function callClaude(
//   messages: Message[],
//   systemPrompt: string,
//   maxTokens = 1000
// ): Promise<string> {
//   const response = await fetch(CLAUDE_API_URL, {
//     method: 'POST',
//     headers: {
//       'Content-Type': 'application/json',
//       'x-api-key': API_KEY,
//       'anthropic-version': '2023-06-01',
//       'anthropic-dangerous-direct-browser-access': 'true',
//     },
//     body: JSON.stringify({
//       model: MODEL,
//       max_tokens: maxTokens,
//       system: systemPrompt,
//       messages,
//     }),
//   });

//   if (!response.ok) {
//     const error = await response.json().catch(() => ({}));
//     throw new Error(`Claude API error: ${response.status} - ${JSON.stringify(error)}`);
//   }

//   const data = await response.json();
//   const content = data.content?.[0];
//   if (content?.type === 'text') return content.text;
//   throw new Error('Unexpected response format from Claude API');
// }

// export async function generateInsights(
//   expenses: Expense[],
//   budgets: Budget[]
// ): Promise<AIInsight[]> {
//   if (expenses.length === 0) {
//     return [{
//       id: '1',
//       type: 'pattern',
//       title: 'Start Tracking!',
//       description: 'Add your first expense to get personalized AI insights.',
//       actionableTip: 'Start by adding your daily chai or grocery expense to build your spending history.',
//       generatedAt: new Date(),
//     }];
//   }

//   const expenseContext = buildExpenseContext(expenses, budgets);
//   const systemPrompt = SYSTEM_PROMPT.replace('{expenseContext}', expenseContext);

//   const prompt = `Analyze the expense data and generate exactly 5 financial insights in JSON format.
// Each insight should be an object with these fields:
// - id: unique string
// - type: one of "saving" | "warning" | "pattern" | "comparison" | "achievement"
// - title: short catchy title (max 8 words)
// - description: detailed insight (2-3 sentences, use actual numbers from the data)
// - actionableTip: one specific actionable recommendation
// - category: expense category if relevant (optional)
// - amount: relevant amount in paise if applicable (optional)

// Respond ONLY with a JSON array. No other text.`;

//   try {
//     const response = await callClaude([{ role: 'user', content: prompt }], systemPrompt, 2000);
//     const clean = response.replace(/```json|```/g, '').trim();
//     const insights: AIInsight[] = JSON.parse(clean);
//     return insights.map(i => ({ ...i, generatedAt: new Date() }));
//   } catch (err) {
//     console.error('Failed to generate insights:', err);
//     return getFallbackInsights(expenses, budgets);
//   }
// }

// export async function chatWithAI(
//   userMessage: string,
//   conversationHistory: Message[],
//   expenses: Expense[],
//   budgets: Budget[]
// ): Promise<string> {
//   const expenseContext = buildExpenseContext(expenses, budgets);
//   const systemPrompt = SYSTEM_PROMPT.replace('{expenseContext}', expenseContext);

//   const messages: Message[] = [
//     ...conversationHistory,
//     { role: 'user', content: userMessage },
//   ];

//   return callClaude(messages, systemPrompt, 800);
// }

// function getFallbackInsights(expenses: Expense[], budgets: Budget[]): AIInsight[] {
//   const total = expenses.reduce((s, e) => s + e.amount, 0);
//   const byCategory: Record<string, number> = {};
//   expenses.forEach(e => {
//     byCategory[e.category] = (byCategory[e.category] || 0) + e.amount;
//   });
//   const topCategory = Object.entries(byCategory).sort(([, a], [, b]) => b - a)[0];

//   return [
//     {
//       id: '1',
//       type: 'pattern',
//       title: 'Monthly Overview',
//       description: `You've spent ${formatINR(total)} so far this month across ${expenses.length} transactions.`,
//       actionableTip: 'Review your top spending category to find saving opportunities.',
//       generatedAt: new Date(),
//     },
//     {
//       id: '2',
//       type: 'warning',
//       title: 'Top Spending Category',
//       description: topCategory
//         ? `${CATEGORY_CONFIG[topCategory[0] as keyof typeof CATEGORY_CONFIG]?.label} is your biggest expense at ${formatINR(topCategory[1])}.`
//         : 'Track more expenses to see category breakdown.',
//       actionableTip: 'Set a budget for this category to control spending.',
//       category: topCategory?.[0] as Expense['category'],
//       generatedAt: new Date(),
//     },
//   ];
// }

// export { buildExpenseContext };
// export type { Message };

// ========== GEMINI CODE ==========

import { Expense } from "../types/expense";
import { Budget, AIInsight } from "../types/budget";
import { formatINR } from "../utils/currency";
import { CATEGORY_CONFIG } from "../utils/categories";
import {
  getPreviousMonths,
  parseMonthKey,
  formatMonthYear,
} from "../utils/date";

export interface Message {
  role: "user" | "assistant";
  content: string;
}

function buildExpenseContext(expenses: Expense[], budgets: Budget[]): string {
  if (expenses.length === 0) return "No expense data yet.";
  const byMonth: Record<string, Expense[]> = {};
  expenses.forEach((e) => {
    const key =
      e.date.getFullYear() +
      "-" +
      String(e.date.getMonth() + 1).padStart(2, "0");
    if (!byMonth[key]) byMonth[key] = [];
    byMonth[key].push(e);
  });
  let context = "";
  getPreviousMonths(3).forEach((month) => {
    const list = byMonth[month] || [];
    if (!list.length) return;
    const total = list.reduce((s, e) => s + e.amount, 0);
    const budget = budgets.find((b) => b.month === month);
    context += "\n## " + formatMonthYear(parseMonthKey(month)) + "\n";
    context += "Total Spent: " + formatINR(total) + "\n";
    if (budget && budget.totalBudget) {
      context +=
        "Budget: " +
        formatINR(budget.totalBudget) +
        " (" +
        Math.round((total / budget.totalBudget) * 100) +
        "% used)\n";
    }
    const byCat: Record<string, number> = {};
    list.forEach((e) => {
      byCat[e.category] = (byCat[e.category] || 0) + e.amount;
    });
    context += "Categories:\n";
    Object.entries(byCat)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 8)
      .forEach(([cat, amt]) => {
        const label =
          CATEGORY_CONFIG[cat as keyof typeof CATEGORY_CONFIG]?.label || cat;
        context += "  - " + label + ": " + formatINR(amt) + "\n";
      });
  });
  return context;
}

// async function callGemini(prompt: string): Promise<string> {
//   const key = (process.env.EXPO_PUBLIC_GEMINI_API_KEY || "").trim();

//   console.log("[Gemini] Key length:", key.length);

//   if (!key || key.includes("XXXX")) {
//     return "Please add EXPO_PUBLIC_GEMINI_API_KEY to .env and restart with: npx expo start --clear";
//   }

//   // const url =
//   //   "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=" +
//   //   key;

//   const url =
//     "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=" +
//     key;

//   try {
//     const res = await fetch(url, {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({
//         contents: [{ parts: [{ text: prompt }] }],
//         generationConfig: { temperature: 0.7, maxOutputTokens: 600 },
//       }),
//     });

//     console.log("[Gemini] Status:", res.status);
//     const data = await res.json();
//     console.log("[Gemini] Raw:", JSON.stringify(data).slice(0, 300));

//     if (!res.ok) {
//       return "AI Error: " + (data?.error?.message || "Status " + res.status);
//     }

//     return (
//       data?.candidates?.[0]?.content?.parts?.[0]?.text ||
//       "No response received."
//     );
//   } catch (err: unknown) {
//     console.error("[Gemini] Error:", err);
//     return "Network error: " + (err as Error).message;
//   }
// }

async function callGemini(prompt: string): Promise<string> {
  const key = (process.env.EXPO_PUBLIC_GROQ_API_KEY || "").trim();

  console.log("[Groq] Key length:", key.length);

  if (!key || key.includes("XXXX")) {
    return "Please add EXPO_PUBLIC_GROQ_API_KEY to .env and restart with --clear";
  }

  try {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + key,
      },
      body: JSON.stringify({
        // model: "llama3-8b-8192",
        model: "llama-3.1-8b-instant",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 600,
        temperature: 0.7,
      }),
    });

    console.log("[Groq] Status:", res.status);
    const data = await res.json();
    console.log("[Groq] Raw:", JSON.stringify(data).slice(0, 200));

    if (!res.ok) {
      return "AI Error: " + (data?.error?.message || "Status " + res.status);
    }

    return data?.choices?.[0]?.message?.content || "No response received.";
  } catch (err: unknown) {
    console.error("[Groq] Error:", err);
    return "Network error: " + (err as Error).message;
  }
}

export async function generateInsights(
  expenses: Expense[],
  budgets: Budget[]
): Promise<AIInsight[]> {
  if (expenses.length === 0) {
    return [
      {
        id: "1",
        type: "pattern",
        title: "Start Tracking!",
        description: "Add your first expense to get personalized AI insights.",
        actionableTip: "Start by adding your daily chai or grocery expense.",
        generatedAt: new Date(),
      },
    ];
  }

  const context = buildExpenseContext(expenses, budgets);
  const prompt =
    "You are Hisaab AI for Indian families.\n\nExpense data:\n" +
    context +
    "\n\nGenerate 5 insights as a JSON array. Each item: id, type (saving|warning|pattern|comparison|achievement), title (max 7 words), description (2 sentences with numbers), actionableTip.\n\nReturn ONLY the raw JSON array, no backticks, no markdown.";

  try {
    const response = await callGemini(prompt);
    const match = response.match(/\[[\s\S]*\]/);
    if (!match) throw new Error("No JSON");
    const insights: AIInsight[] = JSON.parse(match[0]);
    return insights.map((i) => ({ ...i, generatedAt: new Date() }));
  } catch {
    return getFallbackInsights(expenses);
  }
}

export async function chatWithAI(
  userMessage: string,
  conversationHistory: Message[],
  expenses: Expense[],
  budgets: Budget[]
): Promise<string> {
  const context = buildExpenseContext(expenses, budgets);
  const history = conversationHistory
    .slice(-4)
    .map((m) => (m.role === "user" ? "User: " : "AI: ") + m.content)
    .join("\n");

  const prompt =
    "You are Hisaab AI, a friendly finance assistant for Indian families. Be concise.\n\nExpense data:\n" +
    context +
    "\n\n" +
    (history ? "Recent chat:\n" + history + "\n\n" : "") +
    "User: " +
    userMessage +
    "\n\nAnswer in 3-4 sentences. End with one practical tip.";

  return callGemini(prompt);
}

function getFallbackInsights(expenses: Expense[]): AIInsight[] {
  const total = expenses.reduce((s, e) => s + e.amount, 0);
  return [
    {
      id: "1",
      type: "pattern",
      title: "Monthly Overview",
      description:
        "You spent " +
        formatINR(total) +
        " across " +
        expenses.length +
        " transactions.",
      actionableTip:
        "Review your top spending category to find saving opportunities.",
      generatedAt: new Date(),
    },
  ];
}

export { buildExpenseContext };

// ========== GROK CODE ==========
