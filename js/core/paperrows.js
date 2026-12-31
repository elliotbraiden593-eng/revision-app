// The part of the past paper log that choosing questions needs. It is apart from papers.js, so that plan.js can use it.
/** A row counts when it has a topic and sensible marks. */
export const rowDone = q => !!q.topic && Number.isInteger(q.marks) && q.marks > 0 && Number.isInteger(q.got) && q.got >= 0 && q.got <= q.marks;
const noon = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12).getTime(); };
/** Finished rows as results. Real exam questions count as Exam-style, the third level. */
export const paperResults = papers => (papers || []).flatMap(p => p.qs.filter(rowDone).map(q => ({ at: noon(p.date), topic: q.topic, level: 3, marks: q.marks, score: q.got, hints: 0, mode: 'paper' })));
