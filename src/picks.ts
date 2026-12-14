/** A row's picks are the pieces kept with the add button, then the centred piece if it is not kept already. */
export function rowPicks<T>(kept: readonly T[], centred: T | null | undefined, key: (item: T) => string): T[] {
 const picks = [...kept];
 if (centred && !picks.some(item => key(item) === key(centred))) picks.push(centred);
 return picks;
}

/** Keep a piece in its row, or let it go if it is already kept. Never mutates the input. */
export function toggleKept<T>(kept: readonly T[], item: T, key: (item: T) => string): T[] {
 return kept.some(entry => key(entry) === key(item)) ? kept.filter(entry => key(entry) !== key(item)) : [...kept, item];
}
