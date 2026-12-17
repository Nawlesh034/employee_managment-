// Generates supabase/seed.sql: 1 manager, 20 employees, 4 months of history.
// Run: node scripts/generate-seed.mjs
// Each employee has a profile so their history tells a story the AI can read.
import { writeFileSync } from 'node:fs'

const MONTHS = ['2026-08-01', '2026-09-01', '2026-10-01', '2026-11-01']

// scores per month: [output_quality, attendance, teamwork]
const employees = [
  { u: 'aarav', name: 'Aarav Sharma', title: 'Frontend Developer', s: [[3,4,3],[4,4,3],[4,5,4],[5,5,4]], c: [
    'Shipped the settings page but needed two rounds of QA fixes. Pair more with QA before handoff.',
    'Fewer QA bounce-backs this month; the checkout refactor landed cleanly. Speak up more in sprint planning.',
    'Led the design-system migration for buttons and forms. Started reviewing juniors\' PRs, which helped the team.',
    'Excellent month: the dashboard rewrite cut load time by 40%. Next step: document the component patterns you set up.' ] },
  { u: 'priya', name: 'Priya Patel', title: 'Backend Developer', s: [[5,5,4],[5,4,4],[4,3,4],[3,3,3]], c: [
    'Delivered the payments API ahead of schedule with strong test coverage.',
    'Solid API work. Missed two stand-ups without notice; please flag absences in the channel.',
    'Output dipped: the reporting endpoint slipped a week. Late starts on several days. Let\'s talk about workload.',
    'Two deadlines missed and less engagement in reviews. Let\'s set up weekly 1:1s to unblock and re-plan priorities.' ] },
  { u: 'rohan', name: 'Rohan Verma', title: 'QA Engineer', s: [[4,5,5],[4,5,5],[4,5,5],[4,5,5]], c: [
    'Reliable as always. Caught the currency rounding bug before release.',
    'Great collaboration with developers; your bug reports are clear and reproducible.',
    'Consistent quality. Consider automating the regression suite to scale your impact.',
    'Started the Playwright suite — 30 tests automated. Keep going and share a demo with the team.' ] },
  { u: 'ananya', name: 'Ananya Iyer', title: 'Product Designer', s: [[4,4,5],[5,4,5],[5,4,5],[5,5,5]], c: [
    'Onboarding flow designs were well received. Run a usability test before final handoff.',
    'Usability test on onboarding found 3 major issues early — great initiative.',
    'Strong craft and you mentor the new designer generously. Keep design specs updated in Figma.',
    'Outstanding month. The new mobile navigation tested at 92% task success. Consider presenting at the all-hands.' ] },
  { u: 'vikram', name: 'Vikram Singh', title: 'DevOps Engineer', s: [[3,3,2],[3,4,2],[4,4,3],[4,4,3]], c: [
    'Pipelines work but changes are made without telling the team. Announce infra changes in advance.',
    'Better uptime this month. Still some friction: the staging reset surprised two teams. Communicate earlier.',
    'Started posting change notices — teams noticed. CI time down from 14 to 9 minutes.',
    'Good progress on communication. Next step: write runbooks so others can handle on-call.' ] },
  { u: 'sneha', name: 'Sneha Reddy', title: 'Data Analyst', s: [[4,5,4],[4,5,4],[3,5,4],[4,5,4]], c: [
    'Sales dashboard is used daily by leadership. Nice work.',
    'Accurate analysis on churn. Explain assumptions more clearly in reports.',
    'The Q3 forecast had a data-join error that went to leadership. Add a peer check step before sharing numbers.',
    'Added validation checks to your queries; reports are clean again. Good recovery.' ] },
  { u: 'arjun', name: 'Arjun Mehta', title: 'Mobile Developer', s: [[2,3,3],[3,3,3],[3,4,3],[3,4,4]], c: [
    'App crashes on Android 12 shipped to production. Test on more devices before release.',
    'Crash rate down after the fix. Estimates are still optimistic; break tasks into smaller pieces.',
    'Better estimation this sprint. Attendance improved. Keep asking for help early when blocked.',
    'Steady improvement. You helped Kavya debug the push-notification issue — good teamwork.' ] },
  { u: 'kavya', name: 'Kavya Nair', title: 'Junior Developer', s: [[2,5,4],[3,5,4],[3,5,5],[4,5,5]], c: [
    'First month: learning quickly. Ask questions earlier instead of staying stuck for a day.',
    'Shipped your first feature (profile edit) independently. Write more unit tests.',
    'Very positive attitude and great at pairing. Code quality improving steadily.',
    'Delivered the notification settings screen with tests. Ready for a slightly larger feature next month.' ] },
  { u: 'aditya', name: 'Aditya Kumar', title: 'Tech Lead', s: [[5,4,3],[5,4,3],[5,4,3],[5,4,2]], c: [
    'Architecture for the new billing service is excellent.',
    'Strong technical output. Code reviews can come across as harsh; frame feedback constructively.',
    'Delivered the migration on time. Two team members mentioned feeling dismissed in design reviews.',
    'Technically outstanding, but team friction is growing. Focus on listening in design reviews and delegating more.' ] },
  { u: 'isha', name: 'Isha Gupta', title: 'Content Strategist', s: [[4,4,4],[4,4,4],[4,4,4],[4,4,4]], c: [
    'Help center rewrite is clear and on brand.',
    'Good output. Coordinate with product earlier on release notes.',
    'Release notes now ready on launch day — nice improvement.',
    'Consistent, dependable work. Consider owning the content style guide.' ] },
  { u: 'rahul', name: 'Rahul Joshi', title: 'Sales Engineer', s: [[4,2,4],[4,2,4],[4,3,4],[4,3,4]], c: [
    'Strong client demos. Missed several team syncs; let\'s find a schedule that works.',
    'Clients love your demos. Attendance at internal meetings is still low.',
    'Better attendance this month. Your demo script is now used by the whole team.',
    'Good month. Keep the CRM updated after each call so the team has context.' ] },
  { u: 'meera', name: 'Meera Krishnan', title: 'HR Generalist', s: [[4,5,5],[4,5,5],[5,5,5],[5,5,5]], c: [
    'Smooth onboarding for 3 new hires.',
    'Organized the team offsite well. Feedback forms were very positive.',
    'Rolled out the new leave policy with clear communication.',
    'Excellent. The new onboarding checklist cut setup time in half.' ] },
  { u: 'karan', name: 'Karan Malhotra', title: 'Backend Developer', s: [[3,4,4],[3,4,4],[2,4,4],[3,4,4]], c: [
    'Search endpoint works but has N+1 queries. Profile before submitting PRs.',
    'Performance improved after review feedback. Aim to catch these yourself.',
    'The cache bug caused a 2-hour outage. Write a post-mortem and add tests for cache invalidation.',
    'Post-mortem was thorough. Tests added. Keep up the ownership.' ] },
  { u: 'divya', name: 'Divya Menon', title: 'Customer Success', s: [[5,5,4],[5,5,4],[5,4,4],[5,5,5]], c: [
    'Highest CSAT on the team this month.',
    'Renewed two at-risk accounts. Share your playbook with the team.',
    'Great customer outcomes. Took two unplanned days — all good, just flag earlier.',
    'Ran a playbook session for the team — very useful. Outstanding month.' ] },
  { u: 'nikhil', name: 'Nikhil Rao', title: 'Frontend Developer', s: [[3,3,3],[3,3,3],[3,3,3],[3,2,3]], c: [
    'Okay month.',
    'Fine work on the forms.',
    'Average.',
    'Attendance slipped. Need to discuss.' ] },
  { u: 'pooja', name: 'Pooja Desai', title: 'Marketing Manager', s: [[4,4,4],[5,4,4],[5,4,5],[5,4,5]], c: [
    'Campaign launched on time. Track conversion metrics more closely.',
    'Webinar series drove 300 signups — strong result.',
    'Collaborated well with sales on the lead handoff process.',
    'Excellent quarter. Next step: build the 2027 content calendar with product.' ] },
  { u: 'siddharth', name: 'Siddharth Bose', title: 'Security Engineer', s: [[5,4,3],[5,4,4],[5,4,4],[5,4,4]], c: [
    'Pen-test findings were thorough. Explain risks in plain language for non-security folks.',
    'Your security brown-bag was well attended and easy to follow.',
    'Fixed the SSO misconfiguration fast. Good partnership with DevOps.',
    'Strong month. Consider writing a secure-coding checklist for PR reviews.' ] },
  { u: 'tanvi', name: 'Tanvi Kulkarni', title: 'Project Manager', s: [[4,5,3],[4,5,3],[3,5,3],[3,5,2]], c: [
    'Plans are detailed. Status updates could be shorter and more frequent.',
    'Good tracking. Stakeholders asked for earlier risk warnings.',
    'The mobile release slipped without early warning. Escalate risks sooner.',
    'Team reports micromanagement and tension in stand-ups. Let\'s work on a lighter check-in format.' ] },
  { u: 'manish', name: 'Manish Agarwal', title: 'Support Engineer', s: [[3,4,4],[4,4,4],[4,4,4],[4,5,4]], c: [
    'Ticket resolution time is above target. Use the knowledge base more.',
    'Resolution time now on target. Good effort.',
    'Wrote 6 new knowledge-base articles. Helpful for the whole team.',
    'Perfect attendance and steady quality. Ready to take on L2 tickets.' ] },
  { u: 'zoya', name: 'Zoya Khan', title: 'ML Engineer', s: [[4,4,4],[4,4,4],[5,4,4],[5,4,4]], c: [
    'Recommendation model prototype looks promising.',
    'Improved offline metrics by 8%. Document experiments so others can reproduce them.',
    'Shipped the model to production behind a flag. Clean rollout.',
    'A/B test shows +5% click-through. Great work. Present results to product leadership.' ] },
]

const esc = (s) => s.replace(/'/g, "''")
const lines = []
lines.push('-- Generated by scripts/generate-seed.mjs. Safe to re-run (wipes demo data).')
lines.push('truncate public.insights, public.reviews, public.credentials, public.users cascade;')
lines.push('')
lines.push(`insert into public.users (username, name, role, title) values ('manager', 'Neha Kapoor', 'manager', 'Engineering Manager');`)
lines.push(`insert into public.credentials (user_id, password) select id, 'manager123' from public.users where username = 'manager';`)
for (const e of employees) {
  lines.push(`insert into public.users (username, name, role, title) values ('${e.u}', '${esc(e.name)}', 'employee', '${esc(e.title)}');`)
}
lines.push(`insert into public.credentials (user_id, password) select id, 'pass123' from public.users where role = 'employee';`)
lines.push('')
for (const e of employees) {
  MONTHS.forEach((m, i) => {
    const [q, a, t] = e.s[i]
    const created = new Date(m)
    created.setUTCMonth(created.getUTCMonth() + 1)
    created.setUTCDate(2)
    const ts = created.toISOString()
    lines.push(
      `insert into public.reviews (employee_id, manager_id, month, output_quality, attendance, teamwork, comment, created_at, updated_at) ` +
        `select e.id, m.id, '${m}', ${q}, ${a}, ${t}, '${esc(e.c[i])}', '${ts}', '${ts}' ` +
        `from public.users e, public.users m where e.username = '${e.u}' and m.username = 'manager';`,
    )
  })
}
writeFileSync(new URL('../supabase/seed.sql', import.meta.url), lines.join('\n') + '\n')
console.log(`Wrote seed for ${employees.length} employees x ${MONTHS.length} months`)
