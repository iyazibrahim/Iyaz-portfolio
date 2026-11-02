/** JSON.stringify does not escape `<`, which can close a surrounding script tag. */
export function jsonLdScript(data: unknown) {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}
