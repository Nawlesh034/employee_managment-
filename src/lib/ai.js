import { supabase } from './supabase'

// Calls our Supabase Edge Function "ai" and returns the data.
// Throws an Error with a readable message if something goes wrong.
async function callAiFunction(body) {
  const { data, error } = await supabase.functions.invoke('ai', { body: body })

  if (error) {
    // The function sends back { error: "message" }. Try to read it.
    let message = 'AI request failed.'
    try {
      const errorBody = await error.context.json()
      if (errorBody.error) {
        message = errorBody.error
      }
    } catch {
      message = 'Could not reach the AI service.'
    }
    throw new Error(message)
  }

  return data
}

// Ask the AI to check a draft review
export async function coachReview(employeeId, month, scores, notes) {
  return await callAiFunction({
    type: 'coach',
    employee_id: employeeId,
    month: month,
    scores: scores,
    notes: notes,
  })
}

// Get AI insights for an employee. force = true skips the cache.
export async function getInsights(employeeId, force = false) {
  return await callAiFunction({
    type: 'insights',
    employee_id: employeeId,
    force: force,
  })
}

// Get an AI performance summary of one employee (for the manager)
export async function summarizeEmployee(employeeId) {
  return await callAiFunction({
    type: 'employee_summary',
    employee_id: employeeId,
  })
}
