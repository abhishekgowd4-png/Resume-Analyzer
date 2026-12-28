import { jsPDF } from 'jspdf';
export function savePdf(name, text) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  doc.setFontSize(11);
  let y = 50;
  for (const line of doc.splitTextToSize(text.replace(/[•●]/g, '-'), 495)) {
    if (y > 790) { doc.addPage(); y = 50; }
    doc.text(line, 50, y); y += 15;
  }
  doc.save(name);
}
export const report = r => [
  'RESUME ANALYSIS REPORT', 'AI-generated estimate. Not a guarantee of shortlisting.', '',
  `Overall match: ${r.overall}/100`, `Shortlisting potential: ${r.potential}`,
  ...Object.entries(r.scores).map(([k, v]) => `${k}: ${v}/100 (weight ${r.weights[k]}%)`),
  '', 'Resume overview', r.overview, '', 'Job overview', r.jobOverview,
  '', `Matching skills: ${r.matched.join(', ')}`, `Missing: ${r.missing.join(', ')}`,
  `Needs work: ${r.weak.join(', ')}`, `Gaps: ${r.gaps.join('; ')}`,
  '', 'Recommendations', ...r.suggestions.map(s => `- ${s.area}: ${s.advice}`),
  '', 'Improved summary', r.improvedSummary, '', 'Final advice', r.finalAdvice,
].join('\n');
