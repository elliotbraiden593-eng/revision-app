// Works out when the button on the pen was pressed, from what the browser reports.
// Chrome on Android tells a page nothing about the button while the pen touches the screen (it always says "buttons: 1"). It does tell:
//  - while the pen hovers: `buttons` goes from 0 to something else on a pointermove (the S Pen button comes as 1);
//  - after a tap with the button held: a contextmenu event without a pointer type, and no other event.
// So a press while hovering switches the tool. Pens on a laptop do report the button on contact, and then holding it works.
const APART = 400, AWAY = 1500;
/** True if this event says that the pen touches with its button held, or with its eraser end. */
export const sideHeld = e => e.pointerType === 'pen' && (e.button === 2 || e.button === 5 || !!(e.buttons & 34));
/** Returns a function that takes each event as { type, pointerType, buttons, t } with t in milliseconds. It answers 'press', 'release' or null. One press gives one answer, even if the tablet reports it twice. */
export function penButton() {
  let touching = false, held = false, seen = -1e9, other = -1e9, up = -1e9, last = -1e9;
  const press = t => { if (t - last < APART) return null; last = t; return 'press'; };
  return ({ type, pointerType: p, buttons = 0, t }) => {
    if (type === 'contextmenu') {
      if (touching || held || (p && p !== 'pen') || t - seen > AWAY || other > seen || (p === 'pen' && t - up < 700)) return null; // a finger, a mouse, a key, a pen held still, or a press that was already counted
      return press(t);
    }
    if (p !== 'pen') { if (p && type !== 'pointermove') other = t; return null; }
    const before = seen; seen = t;
    if (type === 'pointerdown') touching = true;
    else if (type === 'pointerup' || type === 'pointercancel') { touching = false; up = t; }
    else if (type === 'pointermove' && !touching) {
      if (buttons) { const fresh = !held || t - before > AWAY; held = true; return fresh ? press(t) : null; }
      if (held) { held = false; return 'release'; }
    }
    return null;
  };
}
