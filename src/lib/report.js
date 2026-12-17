import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import * as XLSX from 'xlsx'
import { avg, fmt1, monthLabel } from './format'

// Download an employee report in the chosen format: 'pdf', 'excel' or 'csv'
export function downloadReport(employee, reviews, format) {
  if (format === 'pdf') downloadPdf(employee, reviews)
  if (format === 'excel') downloadExcel(employee, reviews)
  if (format === 'csv') downloadCsv(employee, reviews)
}

// ---------------- Shared helpers ----------------

// File name like "Report_Aarav_Sharma"
function fileName(employee) {
  return 'Report_' + employee.name.replace(/ /g, '_')
}

// Average of one score field (like "teamwork") across all reviews
function averageOf(reviews, field) {
  let total = 0
  for (const review of reviews) {
    total += review[field]
  }
  return total / reviews.length
}

// Reviews sorted newest month first, same as the timeline
function sortNewestFirst(reviews) {
  return [...reviews].sort((a, b) => b.month.localeCompare(a.month))
}

// One row per month. Used by all three formats so the numbers always match.
function buildRows(reviews) {
  const sorted = sortNewestFirst(reviews)
  const rows = []

  for (let i = 0; i < sorted.length; i++) {
    const review = sorted[i]
    const previous = sorted[i + 1] // the month before (list is newest first)

    let change = '-'
    if (previous) {
      const diff = avg(review) - avg(previous)
      change = (diff > 0 ? '+' : '') + fmt1(diff)
    }

    rows.push({
      month: monthLabel(review.month),
      quality: review.output_quality,
      attendance: review.attendance,
      teamwork: review.teamwork,
      overall: Number(fmt1(avg(review))),
      change: change,
      comment: review.comment,
    })
  }
  return rows
}

// Summary lines as [label, value] pairs
function buildSummary(employee, reviews) {
  const sorted = sortNewestFirst(reviews)
  const latest = sorted[0]
  const oldest = sorted[sorted.length - 1]

  return [
    ['Employee', employee.name],
    ['Job title', employee.title || ''],
    ['Reviews', sorted.length],
    ['Period', monthLabel(oldest.month) + ' to ' + monthLabel(latest.month)],
    ['Latest overall score', fmt1(avg(latest)) + ' / 5 (' + monthLabel(latest.month) + ')'],
    ['Average Output Quality', fmt1(averageOf(sorted, 'output_quality')) + ' / 5'],
    ['Average Attendance', fmt1(averageOf(sorted, 'attendance')) + ' / 5'],
    ['Average Teamwork', fmt1(averageOf(sorted, 'teamwork')) + ' / 5'],
    ['Generated', new Date().toLocaleDateString()],
  ]
}

const HEADERS = ['Month', 'Output Quality', 'Attendance', 'Teamwork', 'Overall', 'Change', 'Comment']

// ---------------- CSV ----------------

// Put quotes around a value if it has a comma, quote or new line
function csvValue(value) {
  const text = String(value)
  if (text.includes(',') || text.includes('"') || text.includes('\n')) {
    return '"' + text.replace(/"/g, '""') + '"'
  }
  return text
}

function downloadCsv(employee, reviews) {
  const lines = []
  lines.push(HEADERS.join(','))

  for (const row of buildRows(reviews)) {
    const values = [row.month, row.quality, row.attendance, row.teamwork, row.overall, row.change, row.comment]
    lines.push(values.map(csvValue).join(','))
  }

  // "﻿" at the start tells Excel the file is UTF-8, so symbols like — show correctly
  const csv = '﻿' + lines.join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })

  // Create a hidden link and click it to start the download
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = fileName(employee) + '.csv'
  link.click()
  URL.revokeObjectURL(link.href)
}

// ---------------- Excel ----------------

function downloadExcel(employee, reviews) {
  const workbook = XLSX.utils.book_new()

  // Sheet 1: Summary
  const summarySheet = XLSX.utils.aoa_to_sheet([['Performance report', ''], ...buildSummary(employee, reviews)])
  summarySheet['!cols'] = [{ wch: 24 }, { wch: 40 }] // column widths
  XLSX.utils.book_append_sheet(workbook, summarySheet, 'Summary')

  // Sheet 2: one row per month
  const data = [HEADERS]
  for (const row of buildRows(reviews)) {
    data.push([row.month, row.quality, row.attendance, row.teamwork, row.overall, row.change, row.comment])
  }
  const reviewSheet = XLSX.utils.aoa_to_sheet(data)
  reviewSheet['!cols'] = [{ wch: 16 }, { wch: 14 }, { wch: 12 }, { wch: 12 }, { wch: 9 }, { wch: 9 }, { wch: 90 }]
  XLSX.utils.book_append_sheet(workbook, reviewSheet, 'Reviews')

  XLSX.writeFile(workbook, fileName(employee) + '.xlsx')
}

// ---------------- PDF ----------------

// The built-in PDF font can't show some special characters (like — or curly quotes),
// so we swap them for simple ones.
function cleanText(text) {
  return String(text)
    .replace(/[–—]/g, '-')
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
}

function downloadPdf(employee, reviews) {
  const doc = new jsPDF()
  const pageWidth = doc.internal.pageSize.getWidth()
  const indigo = [79, 70, 229]

  // --- Header band ---
  doc.setFillColor(...indigo)
  doc.rect(0, 0, pageWidth, 34, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(18)
  doc.text('Performance report', 14, 15)
  doc.setFontSize(11)
  doc.text(employee.name + (employee.title ? ' - ' + employee.title : ''), 14, 24)
  doc.setFontSize(9)
  doc.text('Crystal People  |  Generated ' + new Date().toLocaleDateString(), 14, 30)
  doc.setTextColor(16, 19, 26)

  // --- Summary (skip name, title and date: they are in the header) ---
  doc.setFontSize(13)
  doc.text('Summary', 14, 46)
  const summary = buildSummary(employee, reviews).filter(
    (line) => line[0] !== 'Employee' && line[0] !== 'Job title' && line[0] !== 'Generated',
  )
  autoTable(doc, {
    startY: 50,
    theme: 'plain',
    styles: { fontSize: 10, cellPadding: 1.5 },
    columnStyles: { 0: { fontStyle: 'bold', cellWidth: 55 } },
    body: summary.map((line) => [line[0], String(line[1])]),
  })

  const rows = buildRows(reviews)

  // --- Scores by month ---
  let y = doc.lastAutoTable.finalY + 10
  doc.setFontSize(13)
  doc.text('Scores by month', 14, y)
  autoTable(doc, {
    startY: y + 4,
    head: [['Month', 'Output Quality', 'Attendance', 'Teamwork', 'Overall', 'Change']],
    body: rows.map((r) => [r.month, r.quality, r.attendance, r.teamwork, fmt1(r.overall), r.change]),
    headStyles: { fillColor: indigo },
    styles: { fontSize: 10, halign: 'center' },
    columnStyles: { 0: { halign: 'left' } },
  })

  // --- Manager feedback ---
  y = doc.lastAutoTable.finalY + 10
  doc.setFontSize(13)
  doc.text('Manager feedback', 14, y)
  autoTable(doc, {
    startY: y + 4,
    head: [['Month', 'Comment']],
    body: rows.map((r) => [r.month, cleanText(r.comment)]),
    headStyles: { fillColor: indigo },
    styles: { fontSize: 10, valign: 'top' },
    columnStyles: { 0: { cellWidth: 35 } },
  })

  // --- Page numbers at the bottom of every page ---
  const pageCount = doc.getNumberOfPages()
  for (let page = 1; page <= pageCount; page++) {
    doc.setPage(page)
    doc.setFontSize(8)
    doc.setTextColor(120, 120, 120)
    doc.text('Page ' + page + ' of ' + pageCount, pageWidth - 14, doc.internal.pageSize.getHeight() - 8, {
      align: 'right',
    })
  }

  doc.save(fileName(employee) + '.pdf')
}
