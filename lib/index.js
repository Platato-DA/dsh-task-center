// Stable Host entry. The implementation is imported once, with a content
// revision in the query so a rebuild is picked up on the next load without
// restarting DSH (Node's ESM registry caches modules by URL). If you change the
// exports here, keep name, inject and apply — the loader reads exactly those
// three.
export const name = 'dsh-task-center'

const impl = await import(new URL(`./impl.js?v=569ee8dc958f`, import.meta.url).href)

export const inject = impl.inject
export const apply = impl.apply
