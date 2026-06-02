import { getChapterKnowledge, type ChapterKnowledge } from '@/data/chapterKnowledge';

interface LocalAnswerInput {
  userClass: 'SEE' | 'Plus2';
  stream?: string | null;
  subject: string;
  chapter: string;
  userText: string;
}

interface LocalAnswerResult {
  canAnswer: boolean;
  answer: string;
  confidence: 'high' | 'medium' | 'low';
  tokensUsed: 0;
  source: 'local_rag';
}

export function tryLocalAnswer(input: LocalAnswerInput): LocalAnswerResult {
  const knowledge = getChapterKnowledge({
    userClass: input.userClass,
    stream: input.stream ?? null,
    subject: input.subject,
    chapter: input.chapter
  });

  const normalized = input.userText.toLowerCase().trim();

  const definitionMatch = tryDefinitionAnswer(normalized, knowledge);
  if (definitionMatch) {
    return { canAnswer: true, answer: definitionMatch, confidence: 'high', tokensUsed: 0, source: 'local_rag' };
  }

  const formulaMatch = tryFormulaAnswer(normalized, knowledge);
  if (formulaMatch) {
    return { canAnswer: true, answer: formulaMatch, confidence: 'high', tokensUsed: 0, source: 'local_rag' };
  }

  const exampleMatch = tryExampleAnswer(normalized, knowledge);
  if (exampleMatch) {
    return { canAnswer: true, answer: exampleMatch, confidence: 'medium', tokensUsed: 0, source: 'local_rag' };
  }

  const pastQuestionMatch = tryPastQuestionAnswer(normalized, knowledge);
  if (pastQuestionMatch) {
    return { canAnswer: true, answer: pastQuestionMatch, confidence: 'high', tokensUsed: 0, source: 'local_rag' };
  }

  return { canAnswer: false, answer: '', confidence: 'low', tokensUsed: 0, source: 'local_rag' };
}

function tryDefinitionAnswer(query: string, knowledge: ChapterKnowledge): string | null {
  const defPatterns = [
    /^(?:what is|what are|define|definition of|meaning of|explain)\s+(.+?)[\s?.!]*$/i,
    /^(.+?)\s+(?:ko meaning|ko definition|bhaneko ke ho|vaneko ke ho|k ho)[\s?.!]*$/i
  ];

  for (const pattern of defPatterns) {
    const match = query.match(pattern);
    if (!match) continue;

    const term = match[1].toLowerCase().trim();

    for (const definition of knowledge.definitions) {
      const defLower = definition.toLowerCase();
      if (defLower.includes(term) || term.includes(defLower.split(':')[0].trim())) {
        return `**${knowledge.subject} · ${knowledge.chapter}**\n\n${definition}\n\n${knowledge.shortConceptNotes}`;
      }
    }

    for (const pq of knowledge.pastQuestions) {
      if (pq.question.toLowerCase().includes(term)) {
        return `**${knowledge.subject} · ${knowledge.chapter}**\n\n${pq.answer}\n\n*Explanation:* ${pq.explanation}`;
      }
    }
  }

  return null;
}

function tryFormulaAnswer(query: string, knowledge: ChapterKnowledge): string | null {
  if (knowledge.formulas.length === 0) return null;

  const formulaPatterns = [
    /(?:formula|equation|relation|sutra)\s*(?:of|for|ko)?\s*(.+?)[\s?.!]*$/i,
    /^(.+?)\s*(?:ko formula|ko sutra|ko equation)/i
  ];

  for (const pattern of formulaPatterns) {
    const match = query.match(pattern);
    if (!match) continue;

    const term = match[1].toLowerCase().trim();

    for (const formula of knowledge.formulas) {
      if (formula.toLowerCase().includes(term) || term.split(' ').some(w => formula.toLowerCase().includes(w))) {
        const allFormulas = knowledge.formulas.join('\n');
        return `**${knowledge.subject} · ${knowledge.chapter} — Formulas**\n\n${allFormulas}\n\n*Note:* ${knowledge.shortConceptNotes}`;
      }
    }
  }

  if (/\b(formula|formulas|all formulas|list formulas)\b/i.test(query)) {
    return `**${knowledge.subject} · ${knowledge.chapter} — All Formulas**\n\n${knowledge.formulas.map((f, i) => `${i + 1}. ${f}`).join('\n')}`;
  }

  return null;
}

function tryExampleAnswer(query: string, knowledge: ChapterKnowledge): string | null {
  if (!/\b(example|udaharan|show me|give me)\b/i.test(query)) return null;

  if (knowledge.examples.length > 0) {
    return `**${knowledge.subject} · ${knowledge.chapter} — Examples**\n\n${knowledge.examples.map((e, i) => `${i + 1}. ${e}`).join('\n')}\n\n${knowledge.shortConceptNotes}`;
  }

  return null;
}

function tryPastQuestionAnswer(query: string, knowledge: ChapterKnowledge): string | null {
  const queryTokens = new Set(query.replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(w => w.length > 2));

  let bestMatch: typeof knowledge.pastQuestions[0] | null = null;
  let bestScore = 0;

  for (const pq of knowledge.pastQuestions) {
    const pqTokens = new Set(
      `${pq.question} ${pq.answer}`.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(w => w.length > 2)
    );

    let score = 0;
    for (const token of queryTokens) {
      if (pqTokens.has(token)) score++;
    }

    const overlap = queryTokens.size > 0 ? score / queryTokens.size : 0;
    if (overlap > 0.5 && score > bestScore) {
      bestScore = score;
      bestMatch = pq;
    }
  }

  if (bestMatch) {
    return `**${knowledge.subject} · ${knowledge.chapter}**\n\n**Q:** ${bestMatch.question}\n\n**A:** ${bestMatch.answer}\n\n*Explanation:* ${bestMatch.explanation}`;
  }

  return null;
}

export function shouldUseLocalAnswer(query: string): boolean {
  if (process.env.NVIDIA_NIM_API_KEY) return false;

  const simplePatterns = [
    /^(?:what is|what are|define|definition|meaning|formula|formulas|example|list|name|state|write)\b/i,
    /\b(?:ko meaning|bhaneko|vaneko|k ho|ke ho)\b/i,
    /^(?:give|state|write|list)\s+(?:the|one|two|three|all)\s+(?:formula|definition|example|type|property|law)/i
  ];

  return simplePatterns.some(p => p.test(query.trim()));
}
