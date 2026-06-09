// app/api/transactions/totals/route.ts
import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

export async function GET() {
  try {
    const { isAuthenticated } = await auth();
    if (!isAuthenticated) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Pull rows directly populated from your client financial dataset CSV
    const { data: transactions, error } = await supabase
      .from('transactions')
      .select('date, merchant, amount, category')
      .order('date', { ascending: false });

    if (error) {
      console.error("Supabase dynamic ingestion error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    let totalExpenses = 0;
    let entertainmentSpend = 0;
    const uniqueCategories = new Set<string>();

    if (transactions && transactions.length > 0) {
      transactions.forEach((t) => {
        const amt = Number(t.amount);
        if (isNaN(amt)) return;

        // Strip whitespaces and handle safe category mapping
        if (t.category) {
          uniqueCategories.add(t.category.trim());
        }
        
        // Sum expenses up by identifying values below 0 (matching your CSV dashes)
        if (amt < 0) {
          const absoluteValue = Math.abs(amt);
          totalExpenses += absoluteValue;
          
          if (t.category && t.category.toLowerCase().trim() === 'entertainment') {
            entertainmentSpend += absoluteValue;
          }
        }
      });
    }

    const diversityScore = uniqueCategories.size * 10;

    return NextResponse.json({
      totalExpenses: `$${totalExpenses.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      entertainmentSpend: `$${entertainmentSpend.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      diversityScore: `${Math.min(diversityScore, 100)}%`,
      rows: transactions || []
    });

  } catch (error: any) {
    console.error("Aggregation Pipeline Error:", error);
    return NextResponse.json({ error: "Internal processing failure." }, { status: 500 });
  }
}