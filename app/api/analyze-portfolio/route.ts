// app/api/analyze-portfolio/route.ts
import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server'; 
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

// --- GET INSIGHTS CHAT ENDPOINT ---
export async function POST(request: Request) {
  try {
    const { isAuthenticated, userId } = await auth();

    if (!isAuthenticated || !userId) {
      return NextResponse.json({ error: "Access Denied: Unauthenticated user." }, { status: 401 });
    }

    // Parse data from frontend request
    const body = await request.json().catch(() => ({}));
    const targetModel = body.model || "openrouter/auto"; // Kept exactly as required
    const userQuestion = body.question || "Analyze these recent transactions for savings recommendations.";

    // Fetch transactions from your beautiful table layout safely
    const { data: transactions, error: dbError } = await supabase
      .from('transactions')
      .select('*')
      .limit(25); 

    if (dbError) {
      console.error("Supabase Scan Failure:", dbError);
      return NextResponse.json({ error: "Database retrieval failed." }, { status: 500 });
    }

    // Format using your exact column names: merchant, category, amount, date
    const financialHistory = transactions && transactions.length > 0
      ? transactions.map((t: any) => `- ${t.date}: ${t.merchant} [Category: ${t.category}] ($${t.amount})`).join('\n')
      : "No recent transactions found.";

    const systemPrompt = `You are an expert financial consultant. A user has provided their transaction ledger and asked a specific question.
    
User Question: "${userQuestion}"

Transaction History:
${financialHistory}

Please directly answer the user's question or provide optimization insights using the exact ledger data provided above. Use Markdown tables if summarizing values.

CRITICAL INSTRUCTIONS:
1. Do NOT invent, assume, or mention a user's total income or budget surplus unless it is explicitly logged as a positive credit row inside the Transaction History above. If income data is missing from the history, analyze expenses strictly without calculating a surplus.
2. Format all money metrics strictly as normal plain text (e.g., -$1,200.00 or -$56.45). Never wrap dollar signs or numbers in LaTeX math blocks like "$...$".`;

    // Connect to OpenRouter dynamically
    const openRouterResponse = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: targetModel, 
        messages: [{ role: "user", content: systemPrompt }]
      })
    });

    if (!openRouterResponse.ok) {
      return NextResponse.json({ error: "OpenRouter API failed to respond." }, { status: 502 });
    }

    const aiData = await openRouterResponse.json();
    let cleanAnalysis = aiData.choices[0].message.content;

    // --- SAFETY FILTERS ---
    // 1. Double check and remove any rogue LaTeX blocks if the model fails to obey instructions
    cleanAnalysis = cleanAnalysis.replace(/\$(-\d+\.\d+|\d+\.\d+)\$/g, '$1');

    return NextResponse.json({ analysis: cleanAnalysis });

  } catch (error) {
    console.error("Server Pipeline Error:", error);
    return NextResponse.json({ error: "An unexpected processing error occurred." }, { status: 500 });
  }
}

// --- NEW METHOD: ADD TRANSACTION ENDPOINT ---
export async function PUT(request: Request) {
  try {
    const { isAuthenticated, userId } = await auth();
    if (!isAuthenticated || !userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { date, merchant, category, amount } = await request.json();

    const { data, error } = await supabase
      .from('transactions')
      .insert([
        { 
          date: date || new Date().toISOString().split('T')[0], 
          merchant, 
          category, 
          amount: parseFloat(amount),
          pending: false 
        }
      ])
      .select();

    if (error) throw error;
    return NextResponse.json({ success: true, data });

  } catch (error: any) {
    console.error("Manual Entry Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}