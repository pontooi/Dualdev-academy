import { TRACKS, TRACK_BY_ID } from '../src/data/tracks/index.js';
import { gradeChecks, gradeExercise } from '../src/lib/grade.js';
import { SNIPPETS } from '../src/data/snippets.js';
import { ACHIEVEMENTS, MISSIONS } from '../src/data/gamification.js';

const errors = [];
const assert = (condition, message) => {
  if (!condition) errors.push(message);
};

const trackFlag = process.argv.indexOf('--track');
const onlyTrack = trackFlag >= 0 ? process.argv[trackFlag + 1] : null;
if (trackFlag >= 0 && !onlyTrack) {
  console.error('Uso: node scripts/check-content.mjs [--track <id>]');
  process.exit(1);
}
if (onlyTrack && !TRACK_BY_ID[onlyTrack]) {
  console.error(`Trilha desconhecida: ${onlyTrack}`);
  process.exit(1);
}

const expectedIds = ['java', 'python', 'javascript', 'html', 'css', 'github', 'sql', 'node', 'react', 'php', 'c', 'cpp', 'csharp'];
assert(TRACKS.length === 13, `Esperadas 13 trilhas, encontradas ${TRACKS.length}`);
assert(JSON.stringify(TRACKS.map((t) => t.id)) === JSON.stringify(expectedIds), 'A ordem/ids das trilhas mudou');

function validateChecks(checks, label) {
  assert(Array.isArray(checks) && checks.length >= 1, `${label}: sem critérios`);
  for (const check of checks ?? []) {
    assert(check.re instanceof RegExp, `${label}: critério sem regex`);
    assert(!check.re.global && !check.re.sticky, `${label}: regex com estado (g/y) não é permitida`);
    assert(check.label, `${label}: critério sem rótulo`);
  }
}

const tracksToCheck = onlyTrack ? TRACKS.filter((t) => t.id === onlyTrack) : TRACKS;

let lessonCount = 0;
let exerciseCount = 0;
for (const track of tracksToCheck) {
  assert(track.name && track.monogram && track.description && track.starter, `${track.id}: metadados incompletos`);
  assert(Array.isArray(track.practice) && track.practice.length >= 3 && track.practice.every((item) => typeof item === 'string' && item.trim().length >= 12), `${track.id}: esperadas ao menos 3 ideias de prática`);
  assert(track.lessons.length === 3, `${track.id}: esperadas 3 aulas, encontradas ${track.lessons.length}`);
  assert(track.exercises.length === 20, `${track.id}: esperados 20 exercícios, encontrados ${track.exercises.length}`);

  const localIds = new Set();
  for (const lesson of track.lessons) {
    lessonCount += 1;
    assert(!localIds.has(lesson.id), `${track.id}: id repetido ${lesson.id}`);
    localIds.add(lesson.id);
    assert(lesson.videos?.length >= 1, `${track.id}/${lesson.id}: sem vídeo`);
    for (const video of lesson.videos ?? []) {
      assert(/^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/.test(video.url), `${track.id}/${lesson.id}: URL de vídeo inválida (${video.url})`);
      assert(video.title && video.channel, `${track.id}/${lesson.id}: vídeo sem título/canal`);
    }
    assert(lesson.sections.length >= 4, `${track.id}/${lesson.id}: esperadas ao menos 4 seções explicativas`);
    assert(lesson.sections.every((section) => section.heading.trim().length >= 3 && section.text.trim().length >= 30), `${track.id}/${lesson.id}: seção vazia ou curta demais`);
    assert(lesson.code && lesson.tip && lesson.goal, `${track.id}/${lesson.id}: conteúdo da aula incompleto`);
    assert(lesson.objectives.length >= 2 && lesson.objectives.every((item) => item.trim().length >= 10), `${track.id}/${lesson.id}: esperados ao menos 2 objetivos`);
    assert(lesson.mistakes.length >= 2 && lesson.mistakes.every((item) => item.trim().length >= 12), `${track.id}/${lesson.id}: esperados ao menos 2 erros comuns`);
    assert(lesson.summary.length >= 2 && lesson.summary.every((item) => item.trim().length >= 10), `${track.id}/${lesson.id}: esperado resumo com ao menos 2 itens`);
    assert(Array.isArray(lesson.walkthrough) && lesson.walkthrough.length >= 2, `${track.id}/${lesson.id}: esperado walkthrough com ao menos 2 trechos`);
    for (const step of lesson.walkthrough ?? []) {
      assert(Array.isArray(step) && step.length === 2 && String(step[0]).trim() && String(step[1]).trim().length >= 12, `${track.id}/${lesson.id}: trecho do walkthrough incompleto`);
    }
    const tryIt = lesson.tryIt;
    assert(tryIt && tryIt.prompt && typeof tryIt.starter === 'string' && tryIt.solution, `${track.id}/${lesson.id}: bloco "Tente você mesmo" incompleto`);
    if (tryIt) {
      validateChecks(tryIt.checks, `${track.id}/${lesson.id}/tente-voce-mesmo`);
      const solutionResult = gradeChecks(tryIt.checks, tryIt.solution);
      assert(solutionResult.correct, `${track.id}/${lesson.id}/tente-voce-mesmo: a resposta de referência falha nos critérios`);
      const starterResult = gradeChecks(tryIt.checks, tryIt.starter);
      assert(!starterResult.correct, `${track.id}/${lesson.id}/tente-voce-mesmo: o código inicial já passa sem alterações`);
    }
  }

  let choiceCount = 0;
  let codeCount = 0;
  for (const exercise of track.exercises) {
    exerciseCount += 1;
    assert(!localIds.has(exercise.id), `${track.id}: id repetido ${exercise.id}`);
    localIds.add(exercise.id);
    assert(exercise.title && exercise.prompt && exercise.explanation, `${track.id}/${exercise.id}: enunciado incompleto`);

    if (exercise.type === 'choice') {
      choiceCount += 1;
      assert(exercise.hint && exercise.hint.trim().length >= 10, `${track.id}/${exercise.id}: dica ausente`);
      assert(Array.isArray(exercise.options) && exercise.options.length >= 3 && exercise.options.length <= 5, `${track.id}/${exercise.id}: opções insuficientes`);
      assert(Array.isArray(exercise.options) && new Set(exercise.options).size === exercise.options.length, `${track.id}/${exercise.id}: opções repetidas`);
      assert(Number.isInteger(exercise.answer) && exercise.answer >= 0 && exercise.answer < exercise.options.length, `${track.id}/${exercise.id}: resposta inválida`);
      const graded = gradeExercise(exercise, { choice: exercise.answer });
      assert(graded.correct, `${track.id}/${exercise.id}: gabarito não passa na correção`);
      const wrong = gradeExercise(exercise, { choice: (exercise.answer + 1) % exercise.options.length });
      assert(!wrong.correct, `${track.id}/${exercise.id}: alternativa errada foi aceita`);
    } else {
      codeCount += 1;
      assert(exercise.type === 'code', `${track.id}/${exercise.id}: tipo desconhecido`);
      assert(exercise.starter !== undefined && exercise.solution, `${track.id}/${exercise.id}: starter/solution ausente`);
      assert(Array.isArray(exercise.hints) && exercise.hints.length === 3, `${track.id}/${exercise.id}: esperadas 3 dicas progressivas`);
      assert(Array.isArray(exercise.hints) && exercise.hints.every((item) => typeof item === 'string' && item.trim().length >= 12), `${track.id}/${exercise.id}: dica vazia ou curta demais`);
      assert(exercise.hint === exercise.hints?.[0], `${track.id}/${exercise.id}: hint deve espelhar a primeira dica`);
      validateChecks(exercise.checks, `${track.id}/${exercise.id}`);
      const solutionResult = gradeExercise(exercise, { code: exercise.solution });
      assert(solutionResult.correct, `${track.id}/${exercise.id}: a solução de referência falha (${solutionResult.checks.filter((c) => !c.passed).map((c) => c.label).join('; ')})`);
      const starterResult = gradeExercise(exercise, { code: exercise.starter });
      assert(!starterResult.correct, `${track.id}/${exercise.id}: o código inicial já passa sem Alterações`);
    }
  }
  assert(choiceCount === 10, `${track.id}: esperados 10 exercícios de múltipla escolha, encontrados ${choiceCount}`);
  assert(codeCount === 10, `${track.id}: esperados 10 desafios de código, encontrados ${codeCount}`);
}

if (!onlyTrack) {
  assert(lessonCount === 39, `Esperadas 39 aulas, encontradas ${lessonCount}`);
  assert(exerciseCount === 260, `Esperados 260 exercícios, encontrados ${exerciseCount}`);

  const snippetIds = new Set();
  for (const snippet of SNIPPETS) {
    assert(!snippetIds.has(snippet.id), `Snippet duplicado: ${snippet.id}`);
    snippetIds.add(snippet.id);
    assert(TRACK_BY_ID[snippet.trackId], `Snippet ${snippet.id} aponta para trilha inexistente`);
    assert(snippet.title && snippet.description && snippet.code, `Snippet ${snippet.id} incompleto`);
  }
  assert(SNIPPETS.length >= 20, 'Esperados ao menos 20 snippets');

  const achIds = new Set();
  for (const achievement of ACHIEVEMENTS) {
    assert(!achIds.has(achievement.id), `Conquista duplicada: ${achievement.id}`);
    achIds.add(achievement.id);
    assert(achievement.title && achievement.description && achievement.icon && achievement.xp > 0 && typeof achievement.test === 'function', `Conquista inválida: ${achievement.id}`);
  }
  assert(MISSIONS.daily.length === 3 && MISSIONS.weekly.length === 3, 'Missões diárias/semanais devem ter 3 itens cada');
  for (const period of ['daily', 'weekly']) {
    for (const mission of MISSIONS[period]) {
      assert(mission.title && mission.metric && mission.target > 0 && mission.xp > 0, `Missão inválida: ${mission.id}`);
    }
  }
}

if (errors.length) {
  console.error(`Falharam ${errors.length} verificação(ões)${onlyTrack ? ` em ${onlyTrack}` : ''}:`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(
  onlyTrack
    ? `Conteúdo validado em ${onlyTrack}: ${lessonCount} aulas, ${exerciseCount} exercícios.`
    : `Conteúdo validado: ${TRACKS.length} trilhas, ${lessonCount} aulas, ${exerciseCount} exercícios, ${SNIPPETS.length} snippets, ${ACHIEVEMENTS.length} conquistas.`,
);
