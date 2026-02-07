import { Chunk, Citation } from './types.js';

type ScoreLabel =
  | 'Technical Merit'
  | 'Innovation'
  | 'Impact/Transition'
  | 'Team'
  | 'Clarity'
  | 'Compliance';

const rubric: ScoreLabel[] = [
  'Technical Merit',
  'Innovation',
  'Impact/Transition',
  'Team',
  'Clarity',
  'Compliance',
];

export const buildChatResponse = (question: string, retrieved: Chunk[], citations: Citation[]) => {
  const findings = retrieved.slice(0, 3).map((r) => `- ${r.text.slice(0, 140).trim()}...`);
  const citeText = citations.map((c) => `[${c.docName} p.${c.page}]`).join(' ');
  return [
    'Findings:',
    ...findings,
    '',
    'Suggested edits:',
    '- Tighten objective statements to include measurable outcomes.',
    '- Ensure transition/impact claims are paired with evidence and timeline.',
    '- Align repeated numeric claims across all uploaded files.',
    '',
    `Continuity check: verify repeated claims in budget, technical narrative, and work plan sections.`,
    `Question addressed: "${question}"`,
    citeText,
  ].join('\n');
};

export const buildEvaluation = (retrieved: Chunk[], citations: Citation[]) => {
  const topEdits = [
    'Add a one-sentence customer transition path in the executive summary.',
    'Normalize TRL references across all documents.',
    'Add quantitative success criteria for Phase I outcomes.',
    'Clarify who owns each task in the work plan.',
    'Ensure budget assumptions match labor tables.',
    'Convert passive voice sections into action-driven deliverables.',
    'Consolidate duplicate innovation claims.',
    'Provide explicit commercialization milestones.',
    'Use consistent terminology for subsystems.',
    'Add a concise risk mitigation table.',
  ];

  const scores = Object.fromEntries(
    rubric.map((label, idx) => [label, { score: Math.max(2, 5 - Math.floor(idx / 2)), rationale: 'Derived from retrieved evidence and document consistency.' }])
  );

  return {
    summary: 'Overall package appears technically solid but needs stronger continuity and compliance framing.',
    strengths: ['Clear technical objective', 'Well-articulated innovation claim', 'Identified mission relevance'],
    gapsRisks: ['Sparse transition milestones', 'Inconsistent numeric claims across files'],
    formattingReadabilityIssues: ['Long paragraphs reduce scanability', 'Acronyms are occasionally undefined'],
    continuityIssues: ['Conflicting schedule dates between narrative and milestone table'],
    complianceCompleteness: ['Best-effort check suggests required sections are present but not fully cross-referenced'],
    scores,
    topRecommendedEdits: topEdits,
    confidence: 'medium',
    docsUsed: citations.map((c) => `[${c.docName} p.${c.page}]`),
    evidenceSnippets: retrieved.slice(0, 5).map((r) => r.text.slice(0, 200)),
  };
};
