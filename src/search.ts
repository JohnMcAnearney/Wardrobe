/** Words in a piece's name or search query: case, punctuation and separators like "-" and "_" are ignored. */
function words(value: string): string[] {
 return value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").split(/[^\p{L}\p{N}&]+/u).filter(Boolean);
}

/** A piece matches when every word of the query starts a word of its name, in any order: "navy shirt" finds "Gant-Navy-Corduroy-Oxford_Shirt". */
export function matchesSearch(name: string, query: string): boolean {
 const wanted = words(query);
 if (!wanted.length) return true;
 const have = words(name);
 return wanted.every(word => have.some(part => part.startsWith(word)));
}
