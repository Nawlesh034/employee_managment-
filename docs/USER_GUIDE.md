# Crystal People: User Guide

Crystal People is where managers record monthly check-ins and employees see their feedback. This guide shows you how to use it. You don't need any technical knowledge.

- [Signing in](#signing-in)
- [For managers](#for-managers)
- [For employees](#for-employees)
- [About the AI](#about-the-ai)
- [Common questions](#common-questions)

---

## Signing in

1. Open the app and enter your **username** and **password**.
2. Click **Sign in**. You'll go straight to your own dashboard: managers see their team, and employees see their own reviews.
3. When you're done, click **Log out** in the top right corner.

**Demo accounts:**

| Who | Username | Password |
|---|---|---|
| Manager | `manager` | `manager123` |
| Employee | first name in lowercase, for example `aarav`, `priya`, `nikhil` | `pass123` |

You can also click any account under **Demo accounts** on the sign-in page to sign in with one click.

---

## For managers

### Your team at a glance

At the top of the page:

- **Reviewed this month:** how many people you've reviewed so far, for example 3/20.
- **Team avg (latest):** the team's average score from each person's most recent review.
- **Dropped ≥0.5:** how many people's average went down by half a point or more since their previous review. These people may need a conversation.

On the left is your team list. Each person shows:
- their latest average score, with ▲ if it went up or ▼ if it went down,
- **✓ done** if you've reviewed them this month, or **due** if you haven't.

Use **Search team...** to find someone by name or job title.

### AI performance summary

When you pick a person, a **Performance summary** card appears under their name. Click **Summarize with AI** to get a quick overview of all their reviews:
- a one-line headline and the trend (Improving, Stable, Declining or Mixed),
- a short summary,
- **Strengths** and **Concerns**, each backed by what's in the reviews,
- **Suggested actions** you could take, for example for your next one-on-one.

It only uses that person's saved reviews. Click **Refresh** after adding a new review.

### Writing a review

1. Click a person in the team list.
2. Check the month in the top right of the form. It starts on the current month. Months marked **(reviewed)** already have a review.
3. Score each area from **1 to 5**:

   | Score | Meaning |
   |---|---|
   | 1 | Poor |
   | 2 | Below expectations |
   | 3 | Meets expectations |
   | 4 | Exceeds expectations |
   | 5 | Outstanding |

   - **Output Quality:** how good the work is.
   - **Attendance:** being present, on time, and letting people know about absences.
   - **Teamwork:** how well they work with others.

4. Write a **Comment**. Rough notes are fine, for example *"missed 2 deadlines, great with juniors, should own the release checklist"*.
5. Optional but recommended: click **Check with AI coach** (see below).
6. Click **Submit review**. A green message confirms it was saved, and the person changes to **✓ done**.

### Using the AI coach

The AI coach reads your scores, your comment and the person's last three reviews, then tells you what could be clearer or fairer. It takes a few seconds.

It can point out:

| Label | What it means | Example |
|---|---|---|
| **Vague** | No specific example | "Good job", "Average" |
| **Score mismatch** | The comment doesn't match a score | Teamwork is 2, but the comment praises their collaboration |
| **Unexplained change** | A score moved a lot and the comment doesn't say why | Quality went from 5 to 2 with no explanation |
| **No next step** | Nothing tells the person what to do next month | |
| **Possible bias** | Comments about personality or personal life instead of work | "He is a bit lazy" |
| **Tone** | Harsh or unkind wording | |

Each point shows the exact words it's about, why they're a problem, and how to fix them.

Below that is a **Suggested comment**. You can:
- click **Use this comment** to put it in the comment box, then edit it however you like,
- or ignore it and keep your own text.

The AI never invents facts. If it needs a detail it doesn't have, it writes something in **[square brackets]**, such as *[name the project]*. Replace these with real details. The review can't be submitted while brackets are still in the comment.

If you change the scores or the comment after a check, a yellow note reminds you to run the coach again.

### Changing a review

Pick the person, choose the month from the month list, change the scores or comment, and click **Update review**. There is only ever one review per person per month, so updating replaces the old one.

### Looking back

Click the **History** tab next to a person's name to see all their past reviews. The chart above shows how their three scores have changed over time.

### Downloading a report

Click **Download report ▾** next to a person's name and choose a format:

| Format | Best for |
|---|---|
| **PDF** | Printing or sharing. A summary, a table of scores for every month with the change since the month before, and all your comments. |
| **Excel** | Working with the numbers. An `.xlsx` file with a **Summary** sheet and a **Reviews** sheet (one row per month). |
| **CSV** | Importing into any other spreadsheet or HR tool. The same rows as the Excel **Reviews** sheet. |

Files are named like `Report_Aarav_Sharma.pdf`. The button is greyed out for someone with no reviews yet.

---

## For employees

Your dashboard has three parts.

**1. Summary boxes**
- **Latest overall:** the average of your three scores in your most recent review.
- **vs last month:** how much that average went up or down.
- **Reviews:** how many monthly reviews you have.

**2. Your growth insights.** The AI reads all your reviews and gives you:
- **The trend:** Improving, Stable, Declining or Mixed, with a short summary.
- **Strength:** the area you do best in, and why.
- **Focus for next month:** 1 to 3 things to work on. Each one shows the exact words from your manager's feedback that it's based on, and a **Try:** suggestion for next month.

These update automatically after each new review. To get a fresh version, click **Regenerate**.

**3. Review timeline and score trend**
- The **Review timeline** lists every monthly review, newest first. Each one shows your three scores, a ▲ or ▼ for each score compared with the month before, and your manager's comment.
- The **Score trend** chart shows your three scores over time. Hover over a point to see the exact numbers.

**Downloading your report:** click **Download my report ▾** at the top of the page and choose **PDF**, **Excel** or **CSV**. Each contains your scores for every month and all your manager's feedback.

---

## About the AI

- **It suggests, people decide.** The AI never submits or changes a review by itself. The manager always has the final say.
- **It only uses what's already written.** It reads scores and comments from past reviews. It doesn't make up projects, numbers or events.
- **It can make mistakes.** Your manager's comments are always the source of truth. Every insight quotes them so you can check.
- **Reviews never depend on it.** If the AI is busy or unavailable, you'll see a short message, and you can still write, submit and read reviews as normal.

---

## Common questions

**The AI coach says "The AI is busy right now."**
The free AI service is sometimes overloaded. Wait a minute and try again, or just submit your review without it.

**I can't submit my review.**
Make sure all three scores are picked and the comment isn't empty. If the comment still has text in **[square brackets]**, replace it with real details.

**I reviewed someone in the wrong month.**
Pick the correct month, enter the review, and submit. Reviews can't be deleted in this version, so the wrong month will keep its review. You can open it and edit it with **Update review**.

**My insights look out of date.**
Click **Regenerate** on the insights card.

**It says "Wrong username or password."**
Usernames are not case-sensitive, but passwords are. Check the demo accounts table above.
