// Mistakes come back after 1, 3, 7 and 21 days.
export const GAPS = [1, 3, 7, 21];
export const DAY = 86400000;
export const dayStart = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
export const addDays = (t, n) => { const d = new Date(dayStart(t)); d.setDate(d.getDate() + n); return d.getTime(); };
export const reviewKey = q => `${q.typeId}|${q.variantId}`;

/** Update the review list after an attempt. Mutates and returns reviews. */
export function updateReviews(reviews, q, lostMarks, now) {
  const key = reviewKey(q), r = reviews[key];
  if (lostMarks) {
    reviews[key] = { typeId: q.typeId, variantId: q.variantId, contextId: q.contextId, seed: q.seed, stage: 0, due: addDays(now, GAPS[0]), first: r ? r.first : now };
  } else if (r && now >= r.due) {
    if (r.stage + 1 >= GAPS.length) delete reviews[key];
    else { r.stage += 1; r.due = addDays(now, GAPS[r.stage]); }
  }
  return reviews;
}
/** The same for a question from a "Practise more like this" set, which came from the question `from`. A right answer never moves or removes a mistake. A wrong one is added, but it does not replace the original mistake. */
export function reviewsAfterMore(reviews, q, lostMarks, now, from) {
  const key = reviewKey(q);
  return !lostMarks || (from.lost && key === reviewKey(from) && reviews[key]) ? reviews : updateReviews(reviews, q, true, now);
}
export const dueReviews = (reviews, now = Date.now()) => Object.values(reviews).filter(r => r.due <= now).sort((a, b) => a.due - b.due);
