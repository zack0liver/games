// Username rules. A name must pass these before it even reaches the
// approval queue; the queue (a grown-up's OK) is the real check.

const NAME_RE = /^[A-Za-z][A-Za-z0-9]{2,11}$/;   // 3-12 letters/numbers, starts with a letter

// Look-alike folding: "R0cketF0x", "RocketFox" and "ROCKETFOX" all fold to
// the same key, so they can't coexist and can't sneak a blocked word past
// the filter with number-for-letter swaps.
const FOLD = { '0': 'o', '1': 'i', 'l': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '8': 'b', '9': 'g', '2': 'z', '6': 'g' };
export function nameKey(name) {
    let s = name.toLowerCase().replace(/[0-9l]/g, c => FOLD[c]);
    s = s.replace(/(.)\1+/g, '$1');   // "fooox" -> "fox": stretched letters fold too
    return s;
}

const RESERVED = ['admin', 'administrator', 'moderator', 'mod', 'owner', 'root', 'system', 'arcade',
    'guest', 'you', 'anonymous', 'nobody', 'null', 'undefined', 'official', 'support', 'staff', 'dad', 'mom'];

// Matched anywhere inside the folded name. Kept to words that rarely occur
// inside innocent names (no "ass" — it's in "class" and "bass").
const BLOCKED_PARTS = ['fuck', 'fuk', 'fck', 'shit', 'cunt', 'bitch', 'bastard', 'dick', 'penis',
    'vagina', 'tits', 'porn', 'sexy', 'sex', 'nude', 'naked', 'horny', 'slut', 'whore',
    'nigg', 'fag', 'retard', 'nazi', 'hitler', 'rapist', 'molest',
    'asshole', 'dumbass', 'jackass', 'badass', 'damn', 'stupid', 'stoopid', 'idiot', 'fart',
    'suicide', 'killyou', 'butthole', 'wtf', 'stfu', 'milf',
    'dildo', 'testicle', 'scrotum', 'jizz', 'semen', 'cocaine', 'drunk'];
// Deliberately left out because they hide inside nice names once look-alikes
// are folded: pee (Pepper), poop (Poppy), rape (GrapeApe), cock (Peacock),
// pedo (Torpedo), anal (Canal), crap (Scrappy), boob (Bobcat), kkk, weed.
// Your approval catches anything this list misses.
const BLOCKED_FOLDED = BLOCKED_PARTS.map(nameKey);
const RESERVED_FOLDED = RESERVED.map(nameKey);

// Returns null if the name is fine, otherwise a kid-friendly reason.
export function checkName(name) {
    if (typeof name !== 'string') return 'Pick a name.';
    if (!NAME_RE.test(name)) return 'Use 3 to 12 letters or numbers, starting with a letter. No spaces.';
    const key = nameKey(name);
    if (RESERVED_FOLDED.includes(key)) return 'That name is saved for the arcade. Try another!';
    if (BLOCKED_FOLDED.some(w => key.includes(w))) return 'Please pick a different name.';
    return null;
}
