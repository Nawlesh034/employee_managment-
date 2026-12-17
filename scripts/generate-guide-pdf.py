# Builds docs/Crystal_People_Guide.pdf. Needs: pip install reportlab. Uses Windows fonts (Segoe UI, Consolas).
# Run: python scripts/generate-guide-pdf.py docs/Crystal_People_Guide.pdf
import sys
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.units import mm
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_LEFT, TA_CENTER
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (BaseDocTemplate, PageTemplate, Frame, Paragraph, Spacer, Table, TableStyle,
                                PageBreak, KeepTogether, NextPageTemplate, Flowable, CondPageBreak)
from reportlab.graphics.shapes import Drawing, Rect, String, Line, Polygon, Circle
from reportlab.platypus.tableofcontents import TableOfContents

OUT = sys.argv[1]

pdfmetrics.registerFont(TTFont('UI', 'C:/Windows/Fonts/segoeui.ttf'))
pdfmetrics.registerFont(TTFont('UIB', 'C:/Windows/Fonts/segoeuib.ttf'))
pdfmetrics.registerFont(TTFont('Mono', 'C:/Windows/Fonts/consola.ttf'))
from reportlab.pdfbase.pdfmetrics import registerFontFamily
registerFontFamily('UI', normal='UI', bold='UIB', italic='UI', boldItalic='UIB')

INK = colors.HexColor('#10131a')
SOFT = colors.HexColor('#4a5160')
LINE = colors.HexColor('#d9dde4')
PANEL = colors.HexColor('#f4f6f9')
INDIGO = colors.HexColor('#4f46e5')
INDIGO_BG = colors.HexColor('#eef0fd')
RED = colors.HexColor('#c1121f')
RED_BG = colors.HexColor('#fbe9ea')
GREEN = colors.HexColor('#047857')

W, PH = A4
M = 18 * mm

st = {
    'title': ParagraphStyle('title', fontName='UIB', fontSize=34, leading=38, textColor=INK),
    'sub': ParagraphStyle('sub', fontName='UI', fontSize=14, leading=20, textColor=SOFT),
    'part': ParagraphStyle('part', fontName='UIB', fontSize=26, keepWithNext=1, leading=30, textColor=INDIGO, spaceAfter=6),
    'h1': ParagraphStyle('h1', fontName='UIB', fontSize=17, keepWithNext=1, leading=22, textColor=INK, spaceBefore=14, spaceAfter=6),
    'h2': ParagraphStyle('h2', fontName='UIB', fontSize=12.5, keepWithNext=1, leading=17, textColor=INK, spaceBefore=10, spaceAfter=4),
    'body': ParagraphStyle('body', fontName='UI', fontSize=10.2, leading=15, textColor=INK, spaceAfter=6),
    'soft': ParagraphStyle('soft', fontName='UI', fontSize=9.5, leading=13.5, textColor=SOFT, spaceAfter=6),
    'bullet': ParagraphStyle('bullet', fontName='UI', fontSize=10.2, leading=15, textColor=INK, leftIndent=14, bulletIndent=3, spaceAfter=3),
    'cell': ParagraphStyle('cell', fontName='UI', fontSize=9.3, leading=12.8, textColor=INK),
    'cellb': ParagraphStyle('cellb', fontName='UIB', fontSize=9.3, leading=12.8, textColor=INK),
    'head': ParagraphStyle('head', fontName='UIB', fontSize=9, leading=12, textColor=SOFT),
    'code': ParagraphStyle('code', fontName='Mono', fontSize=8.8, leading=12.5, textColor=INK, leftIndent=8, rightIndent=8,
                           backColor=PANEL, borderPadding=(6, 8, 6, 8), spaceBefore=6, spaceAfter=10),
    'callout': ParagraphStyle('callout', fontName='UI', fontSize=10, leading=14.5, textColor=INK, backColor=INDIGO_BG,
                              borderPadding=(8, 10, 8, 10), spaceBefore=6, spaceAfter=12, leftIndent=10, rightIndent=10),
    'toc1': ParagraphStyle('toc1', fontName='UIB', fontSize=11.5, leading=20, textColor=INK),
    'toc2': ParagraphStyle('toc2', fontName='UI', fontSize=10.2, leading=16, textColor=SOFT, leftIndent=16),
}


def c(text):
    """Inline code"""
    return f'<font name="Mono" size="8.8" backColor="#f4f6f9">{text}</font>'


def P(t, s='body'):
    return Paragraph(t, st[s])


def bullets(items):
    return [Paragraph(i, st['bullet'], bulletText='•') for i in items]


def code(text):
    t = text.strip('\n').replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;').replace(' ', '&nbsp;').replace('\n', '<br/>')
    return Paragraph(t, st['code'])


def table(rows, widths, first_bold=False):
    data = [[Paragraph(h, st['head']) for h in rows[0]]]
    for r in rows[1:]:
        data.append([Paragraph(v, st['cellb'] if (first_bold and i == 0) else st['cell']) for i, v in enumerate(r)])
    total = W - 2 * M
    t = Table(data, colWidths=[w * total for w in widths], repeatRows=1, hAlign='LEFT')
    t.setStyle(TableStyle([
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('LINEBELOW', (0, 0), (-1, 0), 1, INK),
        ('LINEBELOW', (0, 1), (-1, -1), 0.5, LINE),
        ('TOPPADDING', (0, 0), (-1, -1), 5),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 5),
        ('LEFTPADDING', (0, 0), (-1, -1), 4),
        ('RIGHTPADDING', (0, 0), (-1, -1), 6),
    ]))
    return t


class H(Paragraph):
    """Heading that registers itself in the table of contents."""
    def __init__(self, text, style, level):
        super().__init__(text, st[style])
        self.level = level
        self.plain = text


# ---------- architecture diagram ----------
def arch_diagram():
    dw = W - 2 * M
    d = Drawing(dw, 250)
    s = dw / 520.0  # design at 520 wide

    def box(x, y, w, h, stroke, fill=colors.white, r=6):
        d.add(Rect(x * s, y, w * s, h, rx=r, ry=r, strokeColor=stroke, fillColor=fill, strokeWidth=1.4))

    def text(x, y, t, size=8.5, font='UI', color=INK, anchor='middle'):
        d.add(String(x * s, y, t, fontName=font, fontSize=size, fillColor=color, textAnchor=anchor))

    def arrow(x1, y1, x2, y2, color=INK, both=False):
        d.add(Line(x1 * s, y1, x2 * s, y2, strokeColor=color, strokeWidth=1.3))
        import math
        def head(xa, ya, xb, yb):
            ang = math.atan2(yb - ya, (xb - xa) * s)
            L = 6
            p1 = (xb * s - L * math.cos(ang - 0.45), yb - L * math.sin(ang - 0.45))
            p2 = (xb * s - L * math.cos(ang + 0.45), yb - L * math.sin(ang + 0.45))
            d.add(Polygon([xb * s, yb, p1[0], p1[1], p2[0], p2[1]], fillColor=color, strokeColor=color, strokeWidth=0.5))
        head(x1, y1, x2, y2)
        if both:
            head(x2, y2, x1, y1)

    # zones
    d.add(Rect(88 * s, 8, 150 * s, 236, rx=8, ry=8, strokeColor=LINE, fillColor=None, strokeDashArray=[4, 3], strokeWidth=1))
    text(96, 232, 'Browser (public)', 7.5, color=SOFT, anchor='start')
    d.add(Rect(262 * s, 8, 252 * s, 236, rx=8, ry=8, strokeColor=LINE, fillColor=None, strokeDashArray=[4, 3], strokeWidth=1))
    text(270, 232, 'Servers (secrets live here)', 7.5, color=SOFT, anchor='start')

    # people
    for y, label, sub in [(160, 'Manager', 'scores team'), (60, 'Employee', 'reads feedback')]:
        d.add(Circle(40 * s, y + 22, 9, fillColor=INDIGO_BG, strokeColor=INDIGO, strokeWidth=1.2))
        text(40, y, label, 8.5, 'UIB')
        text(40, y - 11, sub, 7.2, color=SOFT)

    # react app
    box(100, 40, 126, 170, INDIGO)
    text(163, 192, 'React app', 10, 'UIB')
    text(163, 180, 'Vite + JSX + Tailwind', 7.2, color=SOFT)
    for i, lbl in enumerate(['Login', 'Manager dashboard', 'Employee timeline']):
        y = 150 - i * 30
        d.add(Rect(110 * s, y, 106 * s, 22, rx=4, ry=4, fillColor=PANEL, strokeColor=None))
        text(163, y + 7.5, lbl, 8)
    text(163, 52, 'only the publishable key', 7.2, color=SOFT)

    # db
    box(290, 140, 130, 90, INDIGO)
    text(355, 214, 'Supabase database', 9.5, 'UIB')
    for i, (a, b) in enumerate([('users', '21 rows'), ('reviews', '1 per person/month'), ('credentials', 'hidden'), ('insights', 'AI cache')]):
        y = 196 - i * 15
        text(298, y, a, 7.8, 'UIB' if a == 'reviews' else 'UI', anchor='start')
        text(412, y, b, 7.2, color=SOFT, anchor='end')

    # edge fn
    box(290, 26, 130, 84, RED)
    text(355, 94, 'Edge Function "ai"', 9.5, 'UIB')
    text(355, 82, 'index.js (Deno)', 7.2, color=SOFT)
    d.add(Rect(296 * s, 56, 38 * s, 18, rx=4, ry=4, fillColor=RED_BG, strokeColor=None)); text(315, 61.5, 'coach', 7.5)
    d.add(Rect(337 * s, 56, 42 * s, 18, rx=4, ry=4, fillColor=RED_BG, strokeColor=None)); text(358, 61.5, 'insights', 7.5)
    d.add(Rect(382 * s, 56, 34 * s, 18, rx=4, ry=4, fillColor=RED_BG, strokeColor=None)); text(399, 61.5, 'summary', 7.5)
    text(355, 40, 'GEMINI_API_KEY (secret)', 7.4, 'UIB', RED)

    # gemini
    d.add(Rect(452 * s, 34, 56 * s, 68, rx=22, ry=22, fillColor=RED_BG, strokeColor=RED, strokeWidth=1.4))
    text(480, 72, 'Gemini', 9.5, 'UIB')
    text(480, 60, 'Flash (free)', 7.2, color=SOFT)
    text(480, 48, '+ lite backup', 7.2, color=SOFT)

    # arrows
    arrow(56, 180, 98, 165)
    arrow(56, 82, 98, 95)
    arrow(228, 170, 288, 185, INK, True)
    text(258, 186, 'read / save', 7.2)
    arrow(228, 80, 288, 70, RED, True)
    text(258, 90, 'AI requests', 7.2, color=RED)
    arrow(355, 112, 355, 138, INK)
    text(359, 122, 'loads history, saves cache', 7, anchor='start')
    arrow(422, 68, 450, 68, RED, True)
    text(436, 74, 'prompt', 6.8, color=RED)
    text(436, 57, 'JSON', 6.8, color=RED)
    return d


# ---------- document with TOC + footer ----------
class Doc(BaseDocTemplate):
    def __init__(self, fn):
        super().__init__(fn, pagesize=A4, leftMargin=M, rightMargin=M, topMargin=M, bottomMargin=M + 4,
                         title='Crystal People: Technical & User Guide', author='Crystal People team',
                         subject='Technical guide and user guide for the Crystal People (Lite) prototype')
        frame = Frame(M, M + 4, W - 2 * M, PH - 2 * M - 4, id='f', leftPadding=0, rightPadding=0, topPadding=0, bottomPadding=0)
        self.addPageTemplates([
            PageTemplate('cover', [frame], onPage=self.cover_bg),
            PageTemplate('normal', [frame], onPage=self.footer),
        ])

    def cover_bg(self, canv, doc):
        canv.saveState()
        canv.setFillColor(INDIGO)
        canv.rect(0, PH - 95 * mm, W, 95 * mm, stroke=0, fill=1)
        canv.restoreState()

    def footer(self, canv, doc):
        canv.saveState()
        canv.setFont('UI', 8)
        canv.setFillColor(SOFT)
        canv.drawString(M, 10 * mm, 'Crystal People (Lite): Technical & User Guide')
        canv.drawRightString(W - M, 10 * mm, f'Page {doc.page}')
        canv.setStrokeColor(LINE)
        canv.line(M, 13.5 * mm, W - M, 13.5 * mm)
        canv.restoreState()

    def afterFlowable(self, f):
        if isinstance(f, H):
            key = 'h%d' % id(f)
            self.canv.bookmarkPage(key)
            self.canv.addOutlineEntry(f.plain, key, level=f.level)
            self.notify('TOCEntry', (f.level, f.plain, self.page, key))


class CoverText(Flowable):
    def wrap(self, aw, ah):
        return aw, 85 * mm

    def draw(self):
        cv = self.canv
        cv.setFillColor(colors.white)
        cv.setFont('UI', 12)
        cv.drawString(0, 70 * mm, 'Crystal Group  ·  Hiring assignment')
        cv.setFont('UIB', 36)
        cv.drawString(0, 50 * mm, 'Crystal People (Lite)')
        cv.setFont('UI', 17)
        cv.drawString(0, 38 * mm, 'Technical guide & user guide')
        cv.setFont('UI', 10.5)
        cv.drawString(0, 26 * mm, 'Monthly performance check-ins  ·  React + Supabase + Google Gemini')


story = []
story.append(Spacer(1, 2 * mm))
story.append(CoverText())
story.append(Spacer(1, 22 * mm))
story.append(P('<b>What this document contains</b>', 'h2'))
story.append(table([
    ['Part', 'For', 'What you will find'],
    ['Part 1: Technical guide', 'Developers and reviewers', 'Problem statement, architecture, data model, how the AI works, setup and deployment, security and limitations.'],
    ['Part 2: User guide', 'Managers and employees', 'How to sign in, write a review with the AI coach, and read your feedback and insights. No technical knowledge needed.'],
], [0.27, 0.23, 0.50], True))
story.append(Spacer(1, 10 * mm))
story.append(P('<b>At a glance</b>', 'h2'))
story.append(table([
    ['', ''],
    ['Users', '1 manager and 20 employees (hardcoded demo accounts)'],
    ['Scores', 'Output Quality, Attendance and Teamwork, each 1 to 5, plus a written comment, once a month'],
    ['Frontend', 'React (JavaScript, JSX) with Vite and Tailwind CSS'],
    ['Backend', 'Supabase: Postgres database and one Edge Function'],
    ['Reports', 'Per-employee report download in PDF, Excel or CSV'],
    ['AI', 'Google Gemini (free tier): Review Coach and Employee Summary for managers, Growth Insights for employees'],
], [0.22, 0.78], True))
story.append(NextPageTemplate('normal'))
story.append(PageBreak())

story.append(P('Contents', 'h1'))
toc = TableOfContents()
toc.levelStyles = [st['toc1'], st['toc2']]
toc.dotsMinLevel = 0
story.append(toc)
story.append(PageBreak())

# =================== PART 1 ===================
story.append(H('Part 1: Technical guide', 'part', 0))
story.append(P('How Crystal People is built, why it is built that way, and how to run it.', 'soft'))

story.append(H('1. The problem', 'h1', 1))
story.append(P('Crystal Group needs a simple internal tool to manage monthly performance check-ins for a team of 20 employees. The brief asks for:'))
story += bullets([
    '<b>Two roles.</b> A manager scores each person monthly (1 to 5) on Output Quality, Attendance and Teamwork, with a written comment. An employee sees their own score history and feedback as a timeline.',
    '<b>Simple login.</b> Hardcoded users are fine.',
    '<b>Supabase as the database.</b> One row per monthly review: scores, comment, employee and timestamp.',
    '<b>AI that adds genuine value, not decoration</b>, using a free AI API, built in whatever way best helps managers or employees.',
])
story.append(P('<b>The real problem behind it.</b> Typing a score is easy. Writing feedback that is specific, fair and useful is hard. Busy managers write "good month" or "average", give a low score without saying why, or let personal opinions slip in. Employees then get feedback they cannot act on. The AI in this tool is aimed at exactly that.', 'callout'))

story.append(H('2. Brief to solution map', 'h1', 1))
story.append(table([
    ['The brief asks for', 'What was built', 'Where in the code'],
    ['Simple login, hardcoded users', '21 demo users. The password is checked inside the database by a login() function, so passwords never reach the browser.', f'{c("pages/Login.jsx")}<br/>{c("lib/auth.jsx")}'],
    ['Manager scores 1 to 5 on 3 areas', 'Three rows of 1 to 5 buttons with plain labels ("Meets expectations"), and a month picker.', c('components/ReviewForm.jsx')],
    ['Written comment per review', 'Comment box that accepts rough notes, plus the AI coach to improve them.', c('components/ReviewForm.jsx')],
    ['Manager dashboard', 'Searchable team list with done or due for this month, latest score and trend, plus team totals.', c('pages/ManagerDashboard.jsx')],
    ['Employee timeline', 'Month-by-month cards with score bars, change since last month and the manager comment, plus a trend chart.', f'{c("pages/EmployeeDashboard.jsx")}<br/>{c("components/Timeline.jsx")}'],
    ['(Extra) Downloadable reports', 'Report per employee in PDF, Excel or CSV. Managers can download one for anyone, employees can download their own.', c('lib/report.js')],
    ['Supabase, one row per review', 'reviews table with a database rule allowing one review per employee per month.', c('supabase/migrations/001_init.sql')],
    ['Meaningful AI', 'Review Coach and Employee Summary (managers), Growth Insights (employees), all running on the server.', f'{c("supabase/functions/ai/index.js")}<br/>{c("components/EmployeeSummary.jsx")}'],
], [0.21, 0.42, 0.37]))

story.append(CondPageBreak(120 * mm))
story.append(H('3. Architecture', 'h1', 1))
story.append(KeepTogether([P('The app has four parts, and each one has one job. Plain data goes straight from the browser to the database. Anything involving AI goes through the Edge Function, the only place that holds the Gemini key.'), arch_diagram()]))
story.append(Spacer(1, 4))
story.append(table([
    ['Part', 'Job', 'Holds secrets?'],
    ['React app (browser)', 'Screens and input. Reads and saves reviews through the Supabase API.', 'No. Only the publishable key, which is meant to be public.'],
    ['Supabase database', 'Stores users, reviews and saved AI insights. Enforces the rules.', 'Yes: the passwords table, which the browser cannot read.'],
    ['Edge Function "ai"', 'Small server program on Deno. Loads history, builds prompts, calls Gemini, saves insights.', 'Yes: GEMINI_API_KEY, stored as a Supabase secret.'],
    ['Google Gemini', 'Reads a prompt and replies with JSON. Stores nothing.', 'No'],
], [0.22, 0.48, 0.30], True))

story.append(P('Tech stack', 'h2'))
story.append(table([
    ['Layer', 'Technology', 'Why'],
    ['Frontend', 'React 19 (JSX), Vite, Tailwind CSS, Recharts, jsPDF, SheetJS', 'Fast to build, simple to host as static files'],
    ['Routing', 'react-router-dom', 'Separate manager and employee pages with role checks'],
    ['Database', 'Supabase (Postgres)', 'Required by the brief. Rules and row-level security built in'],
    ['Server code', 'Supabase Edge Function (Deno, JavaScript)', 'Keeps the AI key secret, with no extra server to run'],
    ['AI', 'Gemini Flash, with Flash Lite as backup', 'Free tier, fast, can reply in JSON'],
    ['Hosting', 'Vercel (frontend), Supabase (backend)', 'Free, deploys from GitHub'],
], [0.17, 0.42, 0.41], True))

story.append(P('Project structure', 'h2'))
story.append(code('''
src/
  pages/        Login.jsx, ManagerDashboard.jsx, EmployeeDashboard.jsx
  components/   ReviewForm, CoachPanel, InsightsCard, EmployeeSummary, DownloadMenu,
                Timeline, ScoreChart, ScoreBars, Layout
  lib/          supabase.js (client), auth.jsx (login), ai.js (calls the function),
                report.js (PDF / Excel / CSV), format.js (helpers), constants.js
supabase/
  migrations/001_init.sql   tables, rules, login function, permissions
  seed.sql                  demo data: 20 people x 4 months
  setup.sql                 both of the above in one file
  functions/ai/index.js     the Edge Function
  config.toml               tells Supabase to run index.js
docs/                       technical doc, AI note, user guide
'''))

story.append(H('4. Data model', 'h1', 1))
story.append(table([
    ['Table', 'What it holds', 'Who can use it'],
    ['users', 'Name, role (manager or employee), job title', 'Browser can read'],
    ['credentials', 'Demo passwords', 'Only the login() database function'],
    ['reviews', 'One row per employee per month: output_quality, attendance, teamwork (1 to 5), comment, ai_assisted, created_at, updated_at', 'Browser can read, add and update'],
    ['insights', 'Saved AI insights for each employee (JSON)', 'Only the Edge Function'],
], [0.16, 0.56, 0.28], True))
story.append(P('Rules the database enforces', 'h2'))
story.append(P('Frontend checks can be bypassed. Database rules cannot.'))
story += bullets([
    f'{c("CHECK")}: every score must be between 1 and 5, and the comment cannot be empty.',
    f'{c("UNIQUE(employee_id, month)")}: one review per person per month. Submitting the same month again updates the existing review (an upsert).',
    'Passwords sit in their own table with no access for the browser. Login goes through a SECURITY DEFINER function that returns the user only when the password matches.',
    f'Row-level security is on for every table, and {c("GRANT")} statements give the browser key only the access it needs.',
])

story.append(H('5. How the AI works', 'h1', 1))
story.append(P('There are three AI features, all in the one Edge Function: the Review Coach and Employee Summary for managers, and Growth Insights for employees.'))
story.append(P('Review Coach (for managers)', 'h2'))
story.append(P('Before submitting, the manager clicks <b>Check with AI coach</b>. The server loads the employee\'s last three reviews and works out how much each score changed, because AI is unreliable at arithmetic. It then sends Gemini one prompt containing the history, the new scores, the changes and the draft comment, and asks it to check for six problems:'))
story.append(table([
    ['Issue type', 'Meaning'],
    ['vague', 'No specific example ("good job", "average")'],
    ['score_mismatch', 'The comment contradicts a score, or a very low or high score is not explained'],
    ['unexplained_change', 'A score moved a lot and the comment does not mention it'],
    ['not_actionable', 'No clear next step for next month'],
    ['bias', 'Comments on personality or personal life instead of work'],
    ['tone', 'Harsh or demeaning wording'],
], [0.25, 0.75], True))
story.append(P('Gemini replies in JSON: a verdict, a list of issues (each with the quoted words, why it is a problem and how to fix it) and a suggested comment. The prompt forbids invented facts. Where details are missing, the suggestion uses [square brackets], and the form will not submit until they are replaced. The manager can use, edit or ignore the suggestion, and the review records whether AI help was used (ai_assisted).'))
story.append(P('<b>Real example from the live app.</b> Scores all 1, comment "good in everything". The coach flagged a <b>score mismatch</b>, <b>vague</b> wording, an <b>unexplained change</b> (Quality down 2 and Teamwork down 2 since last month) and <b>no next step</b>. It suggested: "Your scores this month dropped significantly across Quality, Attendance, and Teamwork compared to previous months... Let\'s schedule a one-on-one meeting [insert date] to discuss what support you need."', 'callout'))

story.append(P('Growth Insights (for employees)', 'h2'))
story.append(P('A timeline shows one month at a time, but patterns run across months. The server sends Gemini all of an employee\'s reviews and gets back a headline, a trend (improving, stable, declining or mixed), a summary, one strength, and 1 to 3 focus areas. Each focus area <b>quotes the manager\'s own words</b> and gives one next step, so the employee can check every claim against the timeline.'))
story.append(P('<b>Caching.</b> The answer is saved in the insights table. Next time, if the saved copy is newer than the latest saved review, it is returned without calling the AI. A new or edited review makes it out of date. That is about one AI call per employee per month, which keeps the tool inside the free tier.'))

story.append(P('Employee Summary (for managers)', 'h2'))
story.append(P('On the manager dashboard, <b>Summarize with AI</b> sends all of one employee\'s reviews to Gemini and gets back a headline, a trend, a short summary, strengths, concerns and suggested actions, written for the manager. Each point must come from the reviews. It is generated only when the manager clicks the button, and is not cached.'))
story.append(P('Reliability', 'h2'))
story += bullets([
    'Each Gemini call has a <b>25-second timeout</b>, so the app never spins forever.',
    'If the main model (gemini-flash-latest) is busy (503), rate-limited (429) or slow, the function <b>retries with gemini-flash-lite-latest</b>.',
    'If both fail, the user sees "The AI is busy right now... You can still submit the review." Writing, saving and reading reviews never depend on the AI.',
])
story.append(P('What the AI deliberately does not do', 'h2'))
story.append(P('Averages, score changes, "who is due this month" and "dropped by 0.5 or more" are calculated in plain JavaScript. AI is used only where it is good at something code is not: judging and rewriting text.'))

story.append(H('6. A request, step by step', 'h1', 1))
story.append(table([
    ['Step', 'What happens'],
    ['1', 'The manager clicks Check with AI coach. The React app calls supabase.functions.invoke(\'ai\') with the scores, notes, month and employee id.'],
    ['2', 'The Edge Function loads the employee and their last three reviews from the database using the service-role key.'],
    ['3', 'JavaScript works out the score changes since last month.'],
    ['4', 'The function builds one text prompt and sends it to Gemini, asking for JSON only.'],
    ['5', 'Gemini replies with JSON. The function sends it back to the browser.'],
    ['6', 'The app shows each issue and the suggested comment. The manager decides what to do.'],
], [0.08, 0.92], True))

story.append(H('7. Setup and deployment', 'h1', 1))
story.append(P('<b>1. Database.</b> Create a Supabase project. In <b>SQL Editor</b>, paste and run ' + c('supabase/setup.sql') + '. This creates the tables, rules, login function and demo data.'))
story.append(P('<b>2. Gemini key.</b> Create a free key at aistudio.google.com/apikey.'))
story.append(P('<b>3. Edge Function.</b> In a terminal in the project folder:'))
story.append(code('''
npx supabase login
npx supabase link --project-ref <your-project-ref>
npx supabase secrets set GEMINI_API_KEY=<your-key>
npm run fn:deploy
'''))
story.append(P('<b>4. Frontend.</b> Create ' + c('.env') + ' with your project URL and publishable key, then run the app:'))
story.append(code('''
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...

npm install
npm run dev        # open http://localhost:5173
'''))
story.append(P('<b>5. Hosting.</b> Push to GitHub, import the repository in Vercel (framework: Vite), and add the same two VITE_ variables. ' + c('vercel.json') + ' sends every page to index.html so links work.'))
story.append(P('The Gemini key never goes in .env with a VITE_ prefix. Anything starting with VITE_ is bundled into the browser code, where anyone can read it.', 'callout'))

story.append(H('8. Security trade-offs', 'h1', 1))
story.append(P('This is a prototype, and the brief allows hardcoded users. Choices made on purpose:'))
story += bullets([
    'There are no real accounts (no Supabase Auth). The logged-in user is kept in the browser\'s localStorage.',
    'Passwords cannot be read from the browser, but the publishable key can read and write all reviews, so a technical user could see other people\'s reviews through the API.',
    'The Edge Function accepts calls without a login token (verify_jwt = false).',
])
story.append(P('<b>For production:</b> Supabase Auth, row-level security so employees read only their own rows and managers write only for their team, token-checked function calls, and per-user rate limits.'))

story.append(H('9. Limitations and next steps', 'h1', 1))
story += bullets([
    'One manager, with no team hierarchy. Reviews cannot be deleted, and there is no history of edits.',
    'The AI is not yet measured against a test set. Next step: a small labelled set of good and bad comments, to measure how well the coach catches problems and to catch regressions when prompts change.',
    'Team view for managers: an AI summary of team themes, and calibration hints such as "you score Attendance higher than other areas".',
    'Two-way feedback: employees reply to a review, or turn a focus area into a goal that next month\'s review checks.',
])
story.append(P('Troubleshooting', 'h2'))
story.append(table([
    ['Symptom', 'Cause and fix'],
    ['"Supabase is not configured"', 'A value is missing in .env. Add it and restart npm run dev.'],
    ['"permission denied for table"', 'Table permissions are missing on newer Supabase projects. Run the GRANT lines from 001_init.sql.'],
    ['"The AI is busy right now"', 'Both Gemini models are overloaded or the free limit was reached. Wait a minute.'],
    ['AI returns 404 "model no longer available"', 'Google retired the model. The code uses the -latest aliases to avoid this.'],
    ['Function changes have no effect', 'Redeploy with npm run fn:deploy. The live copy is on Supabase, not your computer.'],
], [0.36, 0.64], True))

story.append(PageBreak())

# =================== PART 2 ===================
story.append(H('Part 2: User guide', 'part', 0))
story.append(P('For managers and employees. You don\'t need any technical knowledge.', 'soft'))

story.append(H('Signing in', 'h1', 1))
story += bullets([
    'Open the app, enter your <b>username</b> and <b>password</b>, and click <b>Sign in</b>.',
    'You go straight to your own dashboard: managers see their team, and employees see their own reviews.',
    'When you are done, click <b>Log out</b> in the top right corner.',
])
story.append(table([
    ['Who', 'Username', 'Password'],
    ['Manager', 'manager', 'manager123'],
    ['Employee', 'first name in lowercase, for example aarav, priya, nikhil', 'pass123'],
], [0.2, 0.55, 0.25], True))
story.append(P('You can also click any account under <b>Demo accounts</b> on the sign-in page to sign in with one click.', 'soft'))

story.append(H('For managers', 'h1', 1))
story.append(P('Your team at a glance', 'h2'))
story += bullets([
    '<b>Reviewed this month</b>: how many people you have reviewed so far, for example 3/20.',
    '<b>Team avg (latest)</b>: the team\'s average score from each person\'s most recent review.',
    '<b>Dropped ≥0.5</b>: how many people\'s average went down by half a point or more. These people may need a conversation.',
    'The team list shows each person\'s latest average with ▲ (up) or ▼ (down), and <b>done</b> or <b>due</b> for this month. Use <b>Search team...</b> to find someone.',
])
story.append(P('AI performance summary', 'h2'))
story.append(P('When you pick a person, click <b>Summarize with AI</b> on the <b>Performance summary</b> card. You get a headline, the trend, a short summary, <b>Strengths</b>, <b>Concerns</b> and <b>Suggested actions</b>, based only on that person\'s saved reviews. Click <b>Refresh</b> after adding a new review.'))
story.append(P('Writing a review', 'h2'))
story.append(table([
    ['Step', 'What to do'],
    ['1', 'Click a person in the team list.'],
    ['2', 'Check the month in the top right of the form. It starts on the current month. Months marked (reviewed) already have a review.'],
    ['3', 'Score each area from 1 to 5: Output Quality (how good the work is), Attendance (present, on time, absences flagged) and Teamwork (working well with others).'],
    ['4', 'Write a Comment. Rough notes are fine, for example "missed 2 deadlines, great with juniors, should own the release checklist".'],
    ['5', 'Optional but recommended: click Check with AI coach.'],
    ['6', 'Click Submit review. A green message confirms it was saved, and the person changes to done.'],
], [0.08, 0.92], True))
story.append(Spacer(1, 6))
story.append(table([
    ['Score', '1', '2', '3', '4', '5'],
    ['Meaning', 'Poor', 'Below expectations', 'Meets expectations', 'Exceeds expectations', 'Outstanding'],
], [0.14, 0.13, 0.19, 0.19, 0.19, 0.16], True))

story.append(P('Using the AI coach', 'h2'))
story.append(P('The coach reads your scores, your comment and the person\'s last three reviews, then tells you what could be clearer or fairer. It takes a few seconds. It can point out:'))
story.append(table([
    ['Label', 'What it means', 'Example'],
    ['Vague', 'No specific example', '"Good job", "Average"'],
    ['Score mismatch', 'The comment does not match a score', 'Teamwork is 2, but the comment praises collaboration'],
    ['Unexplained change', 'A score moved a lot and the comment does not say why', 'Quality went from 5 to 2 with no explanation'],
    ['No next step', 'Nothing says what to do next month', ''],
    ['Possible bias', 'About personality or personal life instead of work', '"He is a bit lazy"'],
    ['Tone', 'Harsh or unkind wording', ''],
], [0.22, 0.40, 0.38], True))
story.append(Spacer(1, 6))
story += bullets([
    'Each point shows the exact words it is about, why they are a problem and how to fix them.',
    'Below is a <b>Suggested comment</b>. Click <b>Use this comment</b> to put it in the box and edit it, or ignore it and keep your own text.',
    'The AI never invents facts. If it needs a detail, it writes something in <b>[square brackets]</b>, such as [name the project]. Replace these with real details. The review cannot be submitted while brackets remain.',
    'If you change the scores or the comment after a check, a yellow note reminds you to run the coach again.',
])
story.append(P('Changing a review, looking back and reports', 'h2'))
story += bullets([
    'To change a review, pick the person and the month, edit it, and click <b>Update review</b>. There is only ever one review per person per month.',
    'Click the <b>History</b> tab to see all past reviews. The chart shows how the three scores changed over time.',
    'Click <b>Download report</b> and choose <b>PDF</b> (printable summary, monthly scores and comments), <b>Excel</b> (.xlsx with Summary and Reviews sheets) or <b>CSV</b> (plain table for any spreadsheet).',
])

story.append(H('For employees', 'h1', 1))
story.append(table([
    ['Part of the page', 'What it shows'],
    ['Latest overall', 'The average of your three scores in your most recent review'],
    ['vs last month', 'How much that average went up or down'],
    ['Reviews', 'How many monthly reviews you have'],
    ['Your growth insights', 'The trend (Improving, Stable, Declining or Mixed), your Strength, and 1 to 3 things under Focus for next month. Each focus area quotes your manager\'s words and ends with a Try: suggestion. It updates after each new review. Click Regenerate for a fresh version.'],
    ['Review timeline', 'Every monthly review, newest first: your three scores, ▲ or ▼ compared with the month before, and your manager\'s comment.'],
    ['Score trend', 'A chart of your three scores over time. Hover over a point to see the numbers.'],
    ['Download my report', 'Choose PDF, Excel or CSV. Each contains your scores for every month and all your manager\'s feedback.'],
], [0.26, 0.74], True))

story.append(H('About the AI', 'h1', 1))
story += bullets([
    '<b>It suggests, people decide.</b> The AI never submits or changes a review by itself.',
    '<b>It only uses what is already written.</b> It reads scores and comments, and does not make up projects, numbers or events.',
    '<b>It can make mistakes.</b> Your manager\'s comments are always the source of truth, and every insight quotes them so you can check.',
    '<b>Reviews never depend on it.</b> If the AI is busy, you will see a short message, and everything else works as normal.',
])

story.append(H('Common questions', 'h1', 1))
story.append(table([
    ['Question', 'Answer'],
    ['The AI coach says "The AI is busy right now."', 'The free AI service is sometimes overloaded. Wait a minute and try again, or submit without it.'],
    ['I can\'t submit my review.', 'Pick all three scores and write a comment. Replace any text in [square brackets] with real details.'],
    ['I reviewed someone in the wrong month.', 'Pick the correct month and submit there. Reviews cannot be deleted in this version, but you can edit the wrong month with Update review.'],
    ['My insights look out of date.', 'Click Regenerate on the insights card.'],
    ['It says "Wrong username or password."', 'Usernames are not case-sensitive, but passwords are. Check the demo accounts table.'],
], [0.38, 0.62], True))

doc = Doc(OUT)
doc.multiBuild(story)
print('wrote', OUT)
