// utils/aiService.ts

interface AnalysisResponse {
  analysis?: string;
  error?: string;
}

/**
 * Sends a request to our Next.js backend endpoint to trigger the AI financial analysis.
 * Clerk automatically passes the user's active login session cookies behind the scenes.
 */
export async function fetchFinancialAnalysis(selectedModel: string, userQuestion: string): Promise<AnalysisResponse> {
  try {
    // Call our Next.js internal API route
    const response = await fetch('/api/analyze-portfolio', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
        // Note: No manual authorization headers are needed anymore!
        // Clerk handles the session token automatically through cookies.
      },
      body: JSON.stringify({ model: selectedModel, question: userQuestion })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Server error occurred');
    }

    return { analysis: data.analysis };

  } catch (err: any) {
    console.error("UI Fetching Error:", err.message);
    return { error: err.message };
  }
}