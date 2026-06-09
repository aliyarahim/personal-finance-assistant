import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: Request) {
  try {
    const { message } = await request.json()
    const supabase = await createClient()

    if (!message) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 })
    }

    // Fetch live financial data context directly from your Supabase table
    const { data: transactions } = await supabase
      .from('transactions')
      .select('date, merchant, category, amount')
      .order('date', { ascending: false })
      .limit(30)

    const dataContext = transactions && transactions.length > 0
      ? transactions.map(tx => `Date: ${tx.date} | Merchant: ${tx.merchant} | Category: ${tx.category || 'Uncategorized'} | Amount: $${tx.amount}`).join('\n')
      : "No transactions recorded in the database currently."

    // Client specified models: "google/gemini-2.5-flash", "openai/gpt-4.1-mini", "deepseek/deepseek-chat"
    const ACTIVE_MODEL = "google/gemini-2.5-flash"

    const openRouterResponse = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "http://localhost:3000",
        "X-Title": "Personal Finance Assistant"
      },
      body: JSON.stringify({
        model: ACTIVE_MODEL,
        messages: [
          {
            role: "system",
            content: `You are a professional, elite AI Financial Assistant. You have absolute visibility over the user's real-time bank statements provided below. 
            Analyze this live data accurately to answer questions, detect trends, or point out anomalies. Never fabricate figures.

            === LIVE USER TRANSACTION STATEMENT ===
            ${dataContext}
            =======================================`
          },
          {
            role: "user",
            content: message
          }
        ],
        temperature: 0.3
      })
    })

    if (!openRouterResponse.ok) {
      const errorText = await openRouterResponse.text()
      return NextResponse.json({ error: "Failed to communicate with OpenRouter upstream." }, { status: openRouterResponse.status })
    }

    const aiResult = await openRouterResponse.json()
    const finalReply = aiResult.choices?.[0]?.message?.content || "No response received."

    return NextResponse.json({ reply: finalReply }, { status: 200 })

  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 })
  }
}