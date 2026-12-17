// AI function for Crystal People.
// The frontend sends { type: "coach" }, { type: "insights" } or { type: "employee_summary" }.
// We call Gemini here so the API key is never visible in the browser.

import { createClient } from 'npm:@supabase/supabase-js@2'

const GEMINI_API_KEY = Deno.env.get('GEMINI_API_KEY')
// We try the main model first. If it is busy or slow, we try the lighter one.
const MODELS = ['gemini-flash-latest', 'gemini-flash-lite-latest']
const TIMEOUT_MS = 25000 // give each model at most 25 seconds

const supabase = createClient(Deno.env.get('SUPABASE_URL'), Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'))

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

function sendJson(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status: status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

// Turn a review into one line of text, for example:
// "2026-11-01: Quality 4, Attendance 5, Teamwork 4. Comment: Great month"
function reviewToText(review) {
  return `${review.month}: Quality ${review.output_quality}, Attendance ${review.attendance}, Teamwork ${review.teamwork}. Comment: ${review.comment}`
}

// Send a prompt to Gemini and get back a JSON object.
// Tries each model in MODELS until one works.
async function askGemini(prompt) {
  for (const model of MODELS) {
    try {
      const url = 'https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent'

      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': GEMINI_API_KEY },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json' }, // reply with JSON only
        }),
        signal: AbortSignal.timeout(TIMEOUT_MS), // stop waiting if it takes too long
      })

      if (!response.ok) {
        // 503 = model busy, 429 = limit reached. Log it and try the next model.
        console.log(model + ' failed with status ' + response.status)
        continue
      }

      const result = await response.json()
      const text = result.candidates[0].content.parts[0].text
      return JSON.parse(text)
    } catch (error) {
      // Timeout or bad JSON: try the next model
      console.log(model + ' failed: ' + error.message)
    }
  }

  // Every model failed
  throw new Error('The AI is busy right now. Please try again in a minute. You can still submit the review.')
}

// ---------------- REVIEW COACH ----------------
// Checks the manager's draft comment and suggests a better one.

async function coach(body) {
  const scores = body.scores

  if (!body.notes || body.notes.trim() === '') {
    return sendJson({ error: 'Write some notes first.' }, 400)
  }

  // Get the employee
  const { data: employee } = await supabase.from('users').select('name, title').eq('id', body.employee_id).single()
  if (!employee) {
    return sendJson({ error: 'Employee not found.' }, 404)
  }

  // Get the last 3 reviews so the AI can compare
  const { data: pastReviews } = await supabase
    .from('reviews')
    .select('*')
    .eq('employee_id', body.employee_id)
    .lt('month', body.month)
    .order('month', { ascending: false })
    .limit(3)

  let historyText = 'No previous reviews.'
  if (pastReviews.length > 0) {
    historyText = pastReviews.map(reviewToText).join('\n')
  }

  // Work out score changes ourselves (AI is not good at maths)
  let changesText = 'No previous review to compare.'
  if (pastReviews.length > 0) {
    const last = pastReviews[0]
    changesText =
      `Quality ${scores.output_quality - last.output_quality}, ` +
      `Attendance ${scores.attendance - last.attendance}, ` +
      `Teamwork ${scores.teamwork - last.teamwork}`
  }

  const prompt = `You are helping a manager write a fair and useful monthly performance review.

Employee: ${employee.name} (${employee.title})

Past reviews (newest first):
${historyText}

This month's scores (1-5): Quality ${scores.output_quality}, Attendance ${scores.attendance}, Teamwork ${scores.teamwork}
Change since last review: ${changesText}

Manager's draft comment:
"${body.notes}"

Check the draft for these problems (only if they are really there):
- "vague": no specific example, like "good job" or "average"
- "score_mismatch": the comment does not match a score, or a very low/high score is not explained
- "unexplained_change": a score changed a lot but the comment does not mention it
- "not_actionable": no clear next step for next month
- "bias": talks about personality or personal life instead of work
- "tone": rude or harsh words

Then write a better comment (2-5 sentences, talk to the employee as "you", end with one next step).
Do NOT make up facts. If a detail is missing, write a placeholder in [square brackets].

Reply with JSON like this:
{
  "verdict": "needs_work" or "ready",
  "issues": [
    { "type": "vague", "severity": "high" or "medium" or "low", "quote": "words from the draft", "explanation": "why it is a problem", "fix": "how to fix it" }
  ],
  "suggested_comment": "the improved comment"
}`

  const result = await askGemini(prompt)
  return sendJson(result)
}

// ---------------- GROWTH INSIGHTS ----------------
// Reads all of an employee's reviews and finds patterns.
// The result is saved in the "insights" table so we only call the AI again after a new review.

async function insights(body) {
  const { data: employee } = await supabase.from('users').select('name, title').eq('id', body.employee_id).single()
  if (!employee) {
    return sendJson({ error: 'Employee not found.' }, 404)
  }

  const { data: reviews } = await supabase
    .from('reviews')
    .select('*')
    .eq('employee_id', body.employee_id)
    .order('month', { ascending: true })

  if (reviews.length === 0) {
    return sendJson({ empty: true })
  }

  // Find the last time any review was saved
  let lastSaved = reviews[0].updated_at
  for (const review of reviews) {
    if (review.updated_at > lastSaved) {
      lastSaved = review.updated_at
    }
  }

  // If we already have insights made after that time, return them (no AI call needed)
  if (!body.force) {
    const { data: saved } = await supabase.from('insights').select('*').eq('employee_id', body.employee_id).maybeSingle()

    if (saved && saved.created_at > lastSaved) {
      return sendJson({ ...saved.payload, cached: true, generated_at: saved.created_at })
    }
  }

  const prompt = `You are helping an employee understand their monthly performance reviews.
Scores are 1-5 for Quality, Attendance and Teamwork.

Employee: ${employee.name} (${employee.title})

Reviews (oldest first):
${reviews.map(reviewToText).join('\n')}

Look for patterns over the months, not only the last month.
Talk to the employee as "you". Be kind but honest. Only use facts from the reviews.
Give 1 to 3 focus areas. Each one must quote the manager's exact words.

Reply with JSON like this:
{
  "headline": "one short sentence",
  "trend": "improving" or "stable" or "declining" or "mixed",
  "summary": "2-3 sentences about how things are going",
  "strength": { "dimension": "Quality or Attendance or Teamwork", "evidence": "why" },
  "focus_areas": [
    { "title": "short title", "why": "why it matters", "evidence_quote": "exact words from a comment", "evidence_month": "month of that comment, like November 2026", "next_step": "one thing to try next month" }
  ]
}`

  const result = await askGemini(prompt)

  // Save it for next time
  const now = new Date().toISOString()
  await supabase.from('insights').upsert({
    employee_id: body.employee_id,
    based_on_review_id: reviews[reviews.length - 1].id,
    based_on_updated_at: lastSaved,
    payload: result,
    created_at: now,
  })

  return sendJson({ ...result, cached: false, generated_at: now })
}

// ---------------- EMPLOYEE SUMMARY (for managers) ----------------
// A short performance summary of one employee, written for the manager.

async function employeeSummary(body) {
  const { data: employee } = await supabase.from('users').select('name, title').eq('id', body.employee_id).single()
  if (!employee) {
    return sendJson({ error: 'Employee not found.' }, 404)
  }

  const { data: reviews } = await supabase
    .from('reviews')
    .select('*')
    .eq('employee_id', body.employee_id)
    .order('month', { ascending: true })

  if (reviews.length === 0) {
    return sendJson({ error: 'This employee has no reviews yet.' }, 400)
  }

  const prompt = `You are helping a manager quickly understand one team member's performance.

Employee: ${employee.name} (${employee.title})
Scores are 1-5 for Quality, Attendance and Teamwork.

Reviews (oldest first):
${reviews.map(reviewToText).join('\n')}

Write a short summary for the manager. Look at patterns across all months, not only the last one.
Rules:
- Only use the data given here. Never invent projects, numbers or events.
- Refer to the employee by first name, not "he" or "she".
- Plain text only, no markdown like ** or #.

Reply with JSON like this:
{
  "headline": "one short sentence",
  "trend": "improving" or "stable" or "declining" or "mixed",
  "summary": "3-4 sentences about overall performance",
  "strengths": ["strength with evidence", "..."],
  "concerns": ["concern with evidence", "..."],
  "suggested_actions": ["one thing the manager could do", "..."]
}`

  const result = await askGemini(prompt)
  return sendJson(result)
}

// ---------------- MAIN ----------------

Deno.serve(async (req) => {
  // The browser sends OPTIONS first to check CORS
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const body = await req.json()

    if (body.type === 'coach') {
      return await coach(body)
    }
    if (body.type === 'insights') {
      return await insights(body)
    }
    if (body.type === 'employee_summary') {
      return await employeeSummary(body)
    }
    return sendJson({ error: 'Unknown type' }, 400)
  } catch (error) {
    console.log(error)
    return sendJson({ error: error.message }, 500)
  }
})
