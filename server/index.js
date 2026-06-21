import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Load & Validate configuration
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('CRITICAL: Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in backend environment.');
} else {
  console.log('Startup Configuration Loaded:');
  console.log('  URL:', supabaseUrl);
  console.log('  Key Length:', supabaseServiceKey.length);
  console.log('  Key Starts With:', supabaseServiceKey.substring(0, 15));
}

// Create Supabase Admin client (bypasses RLS to write records and update profile credits)
const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  }
});

app.use(cors());
app.use(express.json());

// Auth middleware to verify Supabase JWT
const authenticateJWT = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing or invalid Authorization header.' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const { data: { user }, error } = await supabase.auth.getUser(token);
    if (error || !user) {
      console.error('JWT Verification Failed. Error object:', error);
      console.error('Token value received:', token);
      return res.status(401).json({ error: 'Unauthorized: Invalid token.' });
    }
    req.user = user;
    next();
  } catch (err) {
    console.error('Authentication Middleware error:', err);
    return res.status(500).json({ error: 'Internal server error validating token.' });
  }
};

// Healthcheck Route
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// AI Financial Audit Route
app.post('/api/audit', authenticateJWT, async (req, res) => {
  const { raw_transaction_text } = req.body;
  
  if (!raw_transaction_text || !raw_transaction_text.trim()) {
    return res.status(400).json({ error: 'Field raw_transaction_text is required.' });
  }

  const userId = req.user.id;

  try {
    // 1. Fetch user profile
    const { data: profile, error: profileErr } = await supabase
      .from('freelancer_profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (profileErr || !profile) {
      console.error('Profile fetch failed:', profileErr);
      return res.status(404).json({ error: 'User profile not found.' });
    }

    const isPremium = profile.is_premium_subscriber === true;
    const creditsLeft = profile.trial_credits_left ?? 0;

    // Check credits
    if (!isPremium && creditsLeft <= 0) {
      return res.status(403).json({ error: '🔒 Upgrade to Premium: You have 0 AI credits left.' });
    }

    // Check API Key Configuration (checks both GEMINI_API_KEY and OPENAI_API_KEY)
    const apiKey = process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY;
    if (!apiKey || apiKey.startsWith('YOUR_')) {
      return res.status(500).json({ 
        error: 'Gemini API key is not configured on the backend server. Please supply GEMINI_API_KEY or OPENAI_API_KEY in server/.env.' 
      });
    }

    // 2. Call Google Gemini API
    const systemInstruction = `You are a financial AI and Indian Tax consultant.
Analyze the user's unstructured transaction text and extract details in JSON format.
You must categorize expenses under Section 37(1) (general business expenses) and income under Section 44ADA (presumptive taxation for professionals in India).

Output ONLY a raw JSON object with the following fields:
{
  "transaction_type": "INCOME" or "EXPENSE",
  "clean_amount": number (positive amount),
  "tax_category": "string (appropriate Indian tax ledger category like 'Freelance consulting fee', 'Office rent', 'Software subscription', 'Professional client fee', etc.)",
  "estimated_tax_saved": number (For EXPENSE, calculate estimated tax saved as 30% of amount if eligible under Section 37(1). For INCOME, calculate estimated tax saved under Section 44ADA as 15% of the income amount. If not applicable, use 0)
}
Do not write markdown wrapping, backticks, or any explanations outside the JSON object.`;

    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
    
    const response = await fetch(geminiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: raw_transaction_text }] }],
        systemInstruction: { parts: [{ text: systemInstruction }] },
        generationConfig: { responseMimeType: "application/json" }
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Gemini API error: ${response.status} - ${errText}`);
    }

    const result = await response.json();
    const textResponse = result.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!textResponse) {
      throw new Error('Gemini API returned an empty response.');
    }

    const parsedData = JSON.parse(textResponse);
    
    // Fallbacks
    const cleanAmount = parseFloat(parsedData.clean_amount) || 0;
    const transactionType = (parsedData.transaction_type || 'INCOME').toUpperCase();
    const taxCategory = parsedData.tax_category || 'General';
    const estimatedTaxSaved = parseFloat(parsedData.estimated_tax_saved) || 0;

    // 3. Write records into Supabase DB
    const { data: record, error: insertErr } = await supabase
      .from('financial_records')
      .insert({
        user_id: userId,
        raw_transaction_text,
        transaction_type: transactionType,
        clean_amount: cleanAmount,
        tax_category: taxCategory,
        estimated_tax_saved: estimatedTaxSaved
      })
      .select()
      .single();

    if (insertErr) {
      console.error('Failed to insert record into database:', insertErr);
      return res.status(500).json({ error: 'Database write error: ' + insertErr.message });
    }

    // 4. Deduct credit if not premium
    if (!isPremium) {
      const { error: deductErr } = await supabase
        .from('freelancer_profiles')
        .update({ trial_credits_left: creditsLeft - 1 })
        .eq('id', userId);

      if (deductErr) {
        console.error('Failed to deduct credit from profile:', deductErr);
      }
    }

    return res.json({ success: true, record });

  } catch (err) {
    console.error('Error in /api/audit:', err);
    return res.status(500).json({ error: 'AI processing failed: ' + err.message });
  }
});

// Reset Dashboard Route (wipes financial records and resets credits to 25)
app.post('/api/reset', authenticateJWT, async (req, res) => {
  const userId = req.user.id;

  try {
    // 1. Delete user's financial records
    const { error: deleteErr } = await supabase
      .from('financial_records')
      .delete()
      .eq('user_id', userId);

    if (deleteErr) {
      console.error('Failed to delete records on reset:', deleteErr);
      return res.status(500).json({ error: 'Failed to delete financial records: ' + deleteErr.message });
    }

    // 2. Reset user's credits to 25
    const { error: resetErr } = await supabase
      .from('freelancer_profiles')
      .update({ trial_credits_left: 25 })
      .eq('id', userId);

    if (resetErr) {
      console.error('Failed to reset credits on reset:', resetErr);
      return res.status(500).json({ error: 'Failed to reset credits balance: ' + resetErr.message });
    }

    return res.json({ success: true, message: 'Dashboard and credits successfully reset to 25.' });

  } catch (err) {
    console.error('Error in /api/reset:', err);
    return res.status(500).json({ error: 'Reset failed: ' + err.message });
  }
});

app.listen(PORT, () => {
  console.log(`VISHNU FinTech backend listening on http://localhost:${PORT}`);
});
