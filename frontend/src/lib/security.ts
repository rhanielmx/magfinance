export function sanitize(input: string): string {
  const map: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#x27;",
  }
  return input.replace(/[&<>"']/g, (char) => map[char])
}
