// Derived statistics for the dashboard.
export function completedExams(progress) {
  return progress.attemptOrder.map((id) => progress.attempts[id])
    .filter((a) => a && a.status === 'submitted' && a.result && (a.mode === 'exam' || a.mode === 'subject'));
}

export function dashboardStats(progress, questionsById) {
  const exams = completedExams(progress);
  const percents = exams.map((a) => a.result.percent);
  const subj = {};
  for (const [qid, st] of Object.entries(progress.qstats)) {
    const q = questionsById.get(qid);
    if (!q) continue;
    const s = (subj[q.subject] ||= { subject: q.subject, seen: 0, correct: 0 });
    s.seen += st.seen; s.correct += st.correct;
  }
  const subjects = Object.values(subj).filter((s) => s.seen > 0)
    .map((s) => ({ ...s, accuracy: Math.round((s.correct / s.seen) * 100) }))
    .sort((a, b) => b.accuracy - a.accuracy);
  return {
    examsCompleted: exams.length,
    average: percents.length ? Math.round((percents.reduce((a, b) => a + b, 0) / percents.length) * 10) / 10 : null,
    highest: percents.length ? Math.max(...percents) : null,
    trend: exams.slice().reverse().map((a) => ({ id: a.id, at: a.submittedAt, percent: a.result.percent, title: a.title })),
    subjects,
    answered: Object.keys(progress.qstats).length,
  };
}

export function fmtDate(ts) {
  return new Date(ts).toLocaleString(undefined, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}
