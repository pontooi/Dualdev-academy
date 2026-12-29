// Small builders keep the 13 track files consistent and let scripts/check-content.mjs validate everything.

export function track(data) {
  return {
    ...data,
    practice: Array.isArray(data.practice) ? data.practice : [],
  };
}

export function lesson(id, title, minutes, goal, sections, code, tip, videos, extra = {}) {
  return {
    id,
    title,
    minutes,
    goal,
    sections: sections.map(([heading, text]) => ({ heading, text })),
    code,
    tip,
    videos,
    objectives: extra.objectives ?? [],
    walkthrough: extra.walkthrough ?? [],
    tryIt: extra.tryIt ?? null,
    mistakes: extra.mistakes ?? [],
    summary: extra.summary ?? [],
  };
}

/**
 * Code exercises receive three progressive hints. The third one is shown together with
 * the reference answer, so the student can compare and continue from there.
 */
export function code(id, title, prompt, starter, checks, solution, explanation, hints) {
  const list = Array.isArray(hints) ? hints.map((item) => String(item ?? '').trim()).filter(Boolean) : hints ? [String(hints).trim()] : [];
  while (list.length < 3) {
    list.push(
      list.length === 0
        ? 'Leia o enunciado com calma, teste seu código com Executar e compare a saída com o que foi pedido.'
        : 'Releia os critérios avaliados e teste seu código antes de verificar.',
    );
  }
  const three = list.slice(0, 3);
  return {
    id,
    title,
    type: 'code',
    prompt,
    starter,
    checks,
    solution,
    explanation,
    hint: three[0],
    hints: three,
    xp: 20,
  };
}

export function choice(id, title, prompt, options, answer, explanation, hint) {
  return { id, title, type: 'choice', prompt, options, answer, explanation, hint, xp: 20 };
}

export const has = (label, re) => ({ label, re });
export const lacks = (label, re) => ({ label, re, mustNotMatch: true });
