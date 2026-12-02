export function slugify(text = '') {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/['"`]/g, '')
    .replace(/[^a-z0-9®™]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function cleanSlug(text = '') {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/['"`]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}
