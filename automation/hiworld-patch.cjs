const { isDeepStrictEqual: same } = require('node:util')

const manifests = new Map([
  ['package.json', '.'],
  ['apps/client/package.json', 'apps/client'],
  ['apps/server/package.json', 'apps/server'],
])
const pattern = /^Bump ((?:@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*) from (\d+\.\d+\.\d+) to (\d+\.\d+\.\d+)$/
const omitted = (value, ...keys) => Object.fromEntries(Object.entries(value).filter(([key]) => !keys.includes(key)))
const sections = ['dependencies', 'devDependencies']
const isRecord = (x) => x !== null && typeof x === 'object' && !Array.isArray(x)
const integrity = /^sha512-[A-Za-z0-9+/]{86}==$/
const isBot = (x) => x?.id === 49699333 && x.login === 'dependabot[bot]' && x.type === 'Bot'

function patchTitle(title) {
  const match = pattern.exec(title)
  if (!match) return null
  const [, name, from, to] = match
  const [a, b] = [from, to].map((v) => v.split('.').map(Number))
  if ([...a, ...b].some((v) => !Number.isSafeInteger(v)) || a.join('.') !== from || b.join('.') !== to ||
    a[0] !== b[0] || a[1] !== b[1] || b[2] <= a[2]) return null
  return { name, from, to }
}

function declaration(before, after, update) {
  if (typeof before !== 'string' || typeof after !== 'string') return false
  const expected = /^([~^]?)(\d+\.\d+\.\d+)$/
  const a = expected.exec(before)
  const b = expected.exec(after)
  if (!a || !b || a[1] !== b[1]) return false
  if (before !== after) return a[2] === update.from && b[2] === update.to
  if (!a[1]) return false
  const [major, minor, patch] = a[2].split('.').map(Number)
  const [umajor, uminor, upatch] = update.from.split('.').map(Number)
  if (major !== umajor || minor !== uminor || patch > upatch) return false
  return !(a[1] === '^' && major === 0 && minor === 0)
}

function provePatch(manifestPath, before, after, oldLock, newLock, update) {
  const workspace = manifests.get(manifestPath)
  if (!workspace || oldLock?.lockfileVersion !== '9.0' || newLock?.lockfileVersion !== '9.0') return false
  const { name, from, to } = update
  const matches = sections.filter((key) => Object.hasOwn(before[key] ?? {}, name))
  if (matches.length !== 1) return false
  const section = matches[0]
  const a = before[section]
  const b = after[section]
  if (!isRecord(a) || !isRecord(b) || !same(omitted(before, section), omitted(after, section)) ||
      !same(omitted(a, name), omitted(b, name)) || !declaration(a[name], b[name], update)) return false

  const lr = ['importers', 'packages', 'snapshots']
  if (!lr.every((key) => isRecord(oldLock[key]) && isRecord(newLock[key])) ||
      !same(omitted(oldLock, ...lr), omitted(newLock, ...lr))) return false
  const oi = oldLock.importers, ni = newLock.importers
  if (!isRecord(oi[workspace]) || !isRecord(ni[workspace]) || !same(omitted(oi, workspace), omitted(ni, workspace))) return false
  const x = oi[workspace], y = ni[workspace]
  if (!isRecord(x[section]) || !isRecord(y[section]) || !same(omitted(x, section), omitted(y, section)) ||
      !same(omitted(x[section], name), omitted(y[section], name)) ||
      !same(x[section][name], { specifier: a[name], version: from }) ||
      !same(y[section][name], { specifier: b[name], version: to })) return false

  const oldKey = `${name}@${from}`, newKey = `${name}@${to}`
  for (const group of ['packages', 'snapshots']) {
    const oldGraph = oldLock[group], newGraph = newLock[group]
    if (!Object.hasOwn(oldGraph, oldKey) || !Object.hasOwn(newGraph, newKey) ||
      Object.hasOwn(oldGraph, newKey) || Object.hasOwn(newGraph, oldKey) ||
      !same(omitted(oldGraph, oldKey), omitted(newGraph, newKey))) return false
  }
  const op = oldLock.packages[oldKey], np = newLock.packages[newKey]
  if (!isRecord(op) || !isRecord(np) || !isRecord(op.resolution) || !isRecord(np.resolution)) return false
  // Only the default npm registry, integrity-pinned resolutions. No URLs, Git, links or local paths.
  const validResolution = (resolution) => Object.keys(resolution).length === 1 &&
    typeof resolution.integrity === 'string' && integrity.test(resolution.integrity)
  return validResolution(op.resolution) && validResolution(np.resolution) &&
    op.resolution.integrity !== np.resolution.integrity &&
    same(omitted(op, 'resolution'), omitted(np, 'resolution')) &&
    same(oldLock.snapshots[oldKey], newLock.snapshots[newKey])
}

module.exports = { manifests, patchTitle, provePatch, isBot }
