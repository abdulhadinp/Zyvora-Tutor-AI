import {
  chapterKnowledgeKey,
  getChapterKnowledge,
  type ChapterKnowledge,
  type ChapterKnowledgeQuestion
} from '@/data/chapterKnowledge';

interface ChapterContextInput {
  userClass: 'SEE' | 'Plus2';
  stream?: string | null;
  subject: string;
  chapter: string;
  userText?: string;
}

export interface ChapterRagContext {
  knowledge: ChapterKnowledge;
  relevantQuestions: ChapterKnowledgeQuestion[];
  contextText: string;
}

export function buildChapterRagContext(input: ChapterContextInput): ChapterRagContext {
  const knowledge = getChapterKnowledge({
    userClass: input.userClass,
    stream: input.stream ?? null,
    subject: input.subject,
    chapter: input.chapter
  });
  const relevantQuestions = pickRelevantQuestions(knowledge, input.userText ?? '');

  return {
    knowledge,
    relevantQuestions,
    contextText: formatContext(knowledge, relevantQuestions)
  };
}

function pickRelevantQuestions(knowledge: ChapterKnowledge, userText: string) {
  const tokenSet = new Set(normalizeText(userText).split(' ').filter(Boolean));

  return [...knowledge.pastQuestions]
    .map((question) => ({
      question,
      score: scoreQuestion(question, tokenSet)
    }))
    .sort((left, right) => right.score - left.score)
    .slice(0, 2)
    .map((entry) => entry.question);
}

function scoreQuestion(question: ChapterKnowledgeQuestion, tokenSet: Set<string>) {
  const haystackTokens = new Set(normalizeText(`${question.question} ${question.answer} ${question.explanation}`).split(' ').filter(Boolean));
  let score = 0;

  for (const token of tokenSet) {
    if (haystackTokens.has(token)) {
      score += 1;
    }
  }

  return score;
}

function formatContext(knowledge: ChapterKnowledge, relevantQuestions: ChapterKnowledgeQuestion[]) {
  const lines: string[] = [
    `Chapter key: ${chapterKnowledgeKey(knowledge.userClass, knowledge.stream, knowledge.subject, knowledge.chapter)}`,
    `Short concept notes: ${knowledge.shortConceptNotes}`,
    `Definitions: ${knowledge.definitions.join(' | ')}`,
    `Examples: ${knowledge.examples.join(' | ')}`
  ];

  if (knowledge.formulas.length > 0) {
    lines.push(`Formulas: ${knowledge.formulas.join(' | ')}`);
  }

  lines.push(`Common questions: ${knowledge.commonQuestions.join(' | ')}`);

  const questionsToShow = relevantQuestions.length > 0 ? relevantQuestions : knowledge.pastQuestions.slice(0, 1);
  lines.push('Past questions with answer explanations:');

  for (const [index, item] of questionsToShow.entries()) {
    lines.push(`${index + 1}. Q: ${item.question}`);
    lines.push(`   A: ${item.answer}`);
    lines.push(`   Explanation: ${item.explanation}`);
  }

  lines.push(`Keywords: ${knowledge.keywords.join(', ')}`);
  return lines.join('\n');
}

function normalizeText(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').replace(/\s+/g, ' ').trim();
}
