/** Verstoß gegen eine Regel, mit einem Satz für den Menschen. */
export class Abgelehnt extends Error {}
export const halt = (m: string): never => { throw new Abgelehnt(m); };
