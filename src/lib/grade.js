// Automatic grading for the two exercise formats and for the "Tente você mesmo" blocks.
// Code checks use visible patterns, so the feedback explains what was missing.

export function normalizeCode(value) {
  return String(value ?? '').replace(/\r\n/g, '\n').trim();
}

export function gradeChecks(checks, value) {
  const code = normalizeCode(value);
  const results = (checks ?? []).map((check) => {
    const matched = check.re.test(code);
    return {
      label: check.label,
      passed: check.mustNotMatch ? !matched : matched,
    };
  });
  return { correct: code.length > 0 && results.length > 0 && results.every((item) => item.passed), checks: results };
}

export function gradeExercise(exercise, answer) {
  if (exercise.type === 'choice') {
    const chosen = answer?.choice;
    const correct = Number.isInteger(chosen) && chosen === exercise.answer;
    return {
      correct,
      checks: [
        {
          label: correct ? 'Alternativa correta' : 'Alternativa incorreta',
          passed: correct,
        },
      ],
    };
  }

  return gradeChecks(exercise.checks, answer?.code);
}
