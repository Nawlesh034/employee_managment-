# Why I used AI this way

The hard part of monthly reviews isn't entering numbers. It's writing feedback that is **specific, consistent with the scores, fair, and actionable**. Busy managers write "good month" or "average", give a 2 without saying why, or let personal impressions slip in. Employees then get scores they can't act on. So I put AI at the two points where text quality matters most:

1. **Review Coach (before submit).** It works like a reviewer for the review. It compares the manager's draft with the scores and the last three months and points out concrete problems: vague phrases, a low Teamwork score with a comment that praises collaboration, a 2-point drop nobody explains, no next step, wording about personality rather than behaviour. Each issue quotes the exact phrase it refers to. The suggested rewrite may only use facts the manager gave. Where a detail is missing, it leaves a `[placeholder]` instead of making something up, and the form won't submit until those are filled in. The manager keeps control: they can accept, edit or ignore the suggestion. The seeded data includes real cases to try it on: Nikhil's reviews ("Okay month.", "Average."), Aditya's growing team friction, Priya's decline.

2. **Growth Insights (employee view).** A timeline shows months one at a time, but patterns run across months: advice that was given and then acted on, or a slow slide. The insights card names the trend and gives 1–3 focus areas with a concrete next step. Each one quotes the manager's own words, so the employee can check it against the timeline instead of trusting the AI blindly.

I didn't use AI for things code does better. Averages, deltas, "who is due" and "dropped by 0.5 or more" are computed in code. Score changes are also worked out in code and passed to the model, because LLMs are unreliable at arithmetic.

# What I'd improve with more time
- **Real auth and RLS**: Supabase Auth, employees can only read their own reviews, the Edge Function requires a JWT, per-user rate limits.
- **Evaluation**: a small labelled set of good and bad review drafts, to measure how well the coach catches problems (precision/recall per issue type) and catch regressions when prompts change.
- **Team view for managers**: AI-generated summary of team themes, and calibration hints ("you score Attendance 0.8 higher than other dimensions on average").
- **Two-way feedback**: employees respond to a review, or set a goal from a focus area that the next review checks.
- **Streaming responses and a retry with a fallback model** for free-tier rate limits. Code-split the chart library to reduce bundle size.
