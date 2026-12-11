export const $ = <T extends Element = Element>(sel: string, ctx: ParentNode = document): T | null =>
  ctx.querySelector<T>(sel);

export const $$ = <T extends Element = Element>(sel: string, ctx: ParentNode = document): T[] =>
  Array.from(ctx.querySelectorAll<T>(sel));

export const prefersReducedMotion = (): boolean =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;
