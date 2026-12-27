// The settings that a backup and an account may bring to another device. `keys` (keypad or keyboard) and the pen button belong to the device.
import { SIZES } from './eraser.js';
import { countOf, MINUTES } from './sets.js';
export const cleanSettings = s => { const o = { theme: ['auto', 'light', 'dark'].includes(s?.theme) ? s.theme : 'auto' }, p = s?.practice; if (Object.hasOwn(SIZES, s?.eraser ?? '')) o.eraser = s.eraser; if (p && typeof p === 'object') o.practice = { by: p.by === 'time' ? 'time' : 'count', count: countOf(p.count), minutes: MINUTES.includes(p.minutes) ? p.minutes : 20 }; return o; };
