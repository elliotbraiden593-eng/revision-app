// Some specification points hold two or three separate skills, for example 8.5 "Integration by substitution" and "Integration by parts".
// They are separate topics in the app. The questions themselves are not touched: this file only says which of the older questions belong to which part.
// A part has the key of its specification point with a letter after it. New questions name their part directly.
const MOVES = {
  'pure:1.1b': 'pu1_1-w-root2 pu1_1-w-primes pu1_1-w-evensq sa1_1-diophantine',
  'pure:2.6b': 'pu2_6-rational po2_6-cancel',
  'pure:2.7b': 'pu2_7-modeq ap-twosides py2_7-false sa2_7-v-area',
  'pure:4.1b': 'pu4_1-rational pu4_1-factorout lp-integral aq-quotient sb4_1-validity',
  'pure:5.1b': 'pu5_1-sector pu5_1-perimeter aq-overlap py5_1-polygon py5_1-belt sb5_1-fence sp5_1-sweep',
  'pure:5.6b': 'pu5_6-rform aq-biggest sb5_6-waves',
  'pure:7.1b': 'pu7_1-convex av-shape po7_1-signs pu7_3-inflect',
  'pure:7.3b': 'pu7_3-stationary pu7_3-optimise lp-optimise av-fastest pz7_3-cone sc7_3-increasing sc7_3-profit sp7_3-under',
  'pure:7.4b': 'pu7_4-product pu7_4-quotient av-expquad pz7_4-rules',
  'pure:7.4c': 'pu7_4-rates av-ladder sp7_4-angle',
  'pure:7.5b': 'pu7_5-param pu7_5-paramtrig lp-param po7_5-again sc7_5-vertical',
  'pure:8.2b': 'av-square av-sec pn8_2-double',
  'pure:8.5b': 'pu8_5-parts pu8_5-twice lp-lnarea po8_5-logs sc8_5-comes-back',
  'stats:3.2c': 'stats-venn stats-twoway ls-venn qa3_2-three qa3_2-both',
  'stats:4.1b': 'stats-bin-eq stats-bin-between stats-bin-nested stats-w-conditions sj4_1-none',
  'stats:4.2b': 'stats-approx stats-w-approxok as-error rf4_3-conditions',
  'maths:9.1b': 'maths-ladder rg9_1-hinge',
  'further:1.1b': 'cp-ind-div cp-ind-divn xa1_1-fk',
  'further:1.1c': 'cp-ind-matrix lc-induct',
  'further:2.8b': 'cp-series ra2_9-series',
  'further:3.3b': 'cp-three-d ac-threed',
  'further:3.6b': 'cp-inv3 ac-param3',
  'further:6.5b': 'cq-pointplane cq-pointline cq-skewdist ra6_5-slab sf6_5-tetrahedron',
  'further:7.3b': 'cq-tangent',
  'fm1:2.1b': 'fm1-power fm1-hill fm1-variable fm1-worktime lf-vehicle',
  'd1:1.2b': 'd1-bubble d1-quick ah-swaps',
  'd1:2.2b': 'd1-floyd re2_2-tables ah-centre'
};
/** Question type -> the part that it belongs to. */
export const PART = Object.fromEntries(Object.entries(MOVES).flatMap(([k, ids]) => ids.split(' ').map(id => [id, k])));
/** The specification point that a part comes from: 'pure:8.5b' -> 'pure:8.5'. A part starts switched on or off like its specification point. */
export const parentOf = k => (Object.hasOwn(MOVES, k) ? k.slice(0, -1) : '');

/** Gives results, mistakes and saved questions from before the split the topic that their question has now. Changes only the topic, and does nothing the second time. Returns true if something changed. */
export function retopic(state) {
  let n = 0; const fix = (x, id) => { const k = Object.hasOwn(PART, id) ? PART[id] : ''; if (k && x.topic !== k) { x.topic = k; n++; } };
  for (const l of [state.attempts, state.mistakes, state.saved]) for (const x of l || []) fix(x, x.typeId);
  for (const x of state.methods?.log || []) fix(x, String(x.key).split('|')[0]);
  return n > 0;
}
