// Grade boundaries of the real past papers: the lowest mark for A*, A, B, C, D and E in each paper.
// From the exam boards' own documents: Pearson, "Notional Component Grade Boundaries" (June 2018 to June 2025), and AQA, "Grade boundaries" (November 2020 to June 2025).
// Real grades are given for all papers of a subject together, so the boards call the ones for a single paper "notional". Pearson set no A* for single papers in 2019 and 2020 ("-").
// Specimen papers have none. A new paper is one more line. tests/papers.test.mjs checks that every other paper in the list has a line.
export const GRADES = ['A*', 'A', 'B', 'C', 'D', 'E'];
const LINES = `
  7517-1-jun22 72 56 44 33 22 11
  7517-1-jun23 76 58 46 34 22 11
  7517-1-jun24 79 63 50 37 25 13
  7517-1-jun25 79 63 51 39 27 16
  7517-1-nov20 76 63 51 39 27 15
  7517-1-nov21 75 62 50 38 26 15
  7517-2-jun22 72 56 45 34 24 14
  7517-2-jun23 76 58 46 34 23 12
  7517-2-jun24 74 54 43 33 23 13
  7517-2-jun25 76 58 47 36 26 16
  7517-2-nov20 73 59 48 37 26 16
  7517-2-nov21 71 56 46 36 26 17
  9fm0-01-2019 - 49 40 31 23 15
  9fm0-01-2020 - 43 33 24 15 6
  9fm0-01-2021 51 42 33 24 15 6
  9fm0-01-2022 61 51 41 31 21 12
  9fm0-01-2023 51 43 35 28 21 14
  9fm0-01-2024 67 60 51 42 33 25
  9fm0-01-2025 62 53 45 37 29 21
  9fm0-02-2019 - 45 37 29 21 14
  9fm0-02-2020 - 40 31 22 14 6
  9fm0-02-2021 49 39 30 22 14 6
  9fm0-02-2022 60 50 40 30 21 12
  9fm0-02-2023 56 46 38 31 24 17
  9fm0-02-2024 63 56 48 40 32 25
  9fm0-02-2025 70 61 52 43 34 26
  9fm0-3c-2019 - 53 44 36 28 20
  9fm0-3c-2020 - 47 37 27 18 9
  9fm0-3c-2021 57 44 35 26 17 9
  9fm0-3c-2022 58 48 38 28 19 10
  9fm0-3c-2023 58 48 40 32 24 17
  9fm0-3c-2024 68 61 51 41 31 22
  9fm0-3c-2025 72 68 57 46 35 25
  9fm0-3d-2019 - 49 41 33 26 19
  9fm0-3d-2020 - 42 33 24 16 8
  9fm0-3d-2021 49 40 32 24 16 8
  9fm0-3d-2022 55 46 38 30 22 14
  9fm0-3d-2023 60 46 38 30 23 16
  9fm0-3d-2024 51 41 33 25 17 10
  9fm0-3d-2025 52 46 38 30 22 14
  9ma0-01-2018 87 70 59 48 37 26
  9ma0-01-2019 - 56 45 35 25 15
  9ma0-01-2020 - 53 42 32 22 12
  9ma0-01-2021 71 54 44 34 24 14
  9ma0-01-2022 70 53 42 31 20 10
  9ma0-01-2023 82 67 54 41 28 16
  9ma0-01-2024 81 66 53 40 28 16
  9ma0-01-2025 88 74 61 48 36 24
  9ma0-02-2018 77 62 52 42 33 24
  9ma0-02-2019 - 52 42 32 22 13
  9ma0-02-2020 - 53 42 31 21 11
  9ma0-02-2021 71 54 44 34 24 14
  9ma0-02-2022 73 55 43 31 20 9
  9ma0-02-2023 80 63 51 39 27 16
  9ma0-02-2024 81 65 53 42 31 20
  9ma0-02-2025 83 67 55 44 33 22
  9ma0-03-2018 65 52 44 36 28 20
  9ma0-03-2019 - 57 46 35 25 15
  9ma0-03-2020 - 56 45 34 24 14
  9ma0-03-2021 65 49 40 31 22 14
  9ma0-03-2022 74 56 44 32 20 9
  9ma0-03-2023 82 66 53 40 27 15
  9ma0-03-2024 89 74 60 46 33 20
  9ma0-03-2025 87 73 61 49 37 25
`;
const BY = new Map(LINES.trim().split('\n').map(l => { const [id, ...b] = l.trim().split(' '); return [id, b.map(x => (x === '-' ? null : +x))]; }));
/** [A*, A, B, C, D, E] of a paper from the list of real papers, or null. */
export const boundariesOf = from => BY.get(from) || null;
/** The grade for a mark out of the full paper, and the marks that are missing for the next one: { grade, next, need }. Below an E the grade is U. `top` says that the best grade cannot be told apart from an A*. */
export function gradeFor(from, got) {
  const b = boundariesOf(from); if (!b) return null; const i = b.findIndex(x => x !== null && got >= x), at = i < 0 ? b.length : i;
  let up = at - 1; while (up >= 0 && b[up] === null) up--;
  return { grade: GRADES[i] || 'U', next: up >= 0 ? GRADES[up] : '', need: up >= 0 ? b[up] - got : 0, top: b[0] === null && GRADES[i] === 'A' };
}
