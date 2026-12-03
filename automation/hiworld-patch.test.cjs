const test = require('node:test')
const assert = require('node:assert/strict')
const { patchTitle, provePatch, isBot } = require('./hiworld-patch.cjs')

const patch = patchTitle('Bump example from 1.2.3 to 1.2.4')
const before = { scripts: { test: 'node --test' }, dependencies: { example: '^1.2.3' } }
const after = { ...before, dependencies: { example: '^1.2.4' } }
const hash = (c) => 'sha512-' + c.repeat(86) + '=='
const lock = (version, specifier, c) => ({
  lockfileVersion: '9.0',
  importers: { 'apps/client': { dependencies: { example: { specifier, version } } } },
  packages: { ['example@'+version]: { resolution: { integrity: hash(c) } } },
  snapshots: { ['example@'+version]: {} },
})
const old = lock('1.2.3', '^1.2.3', 'A')
const current = lock('1.2.4', '^1.2.4', 'B')
const prove = (a = before, b = after, x = old, y = current) => provePatch('apps/client/package.json', a, b, x, y, patch)

test('only forward stable patch titles qualify, including scoped packages', () => {
  assert.deepEqual(patch, { name: 'example', from: '1.2.3', to: '1.2.4' })
  assert.equal(patchTitle('Bump @scope/pkg from 1.2.3 to 1.2.4').name, '@scope/pkg')
  for (const title of ['Bump example from 1.2.3 to 2.0.0', 'Bump example from 1.2.3 to 1.3.0',
     'Bump example from 1.2.3 to 1.2.2', 'Bump example from 1.2.3 to 1.2.4-beta.1', 'Bump grouped dependencies']) {
    assert.equal(patchTitle(title), null)
  }
})

test('isolated direct patch and lockfile-only resolution update pass', () => {
  assert.equal(prove(), true)
  assert.equal(prove(before, before, old, lock('1.2.4', '^1.2.3', 'B')), true)
})

test('reject unrelated manifest changes, wrong versions and extra workspace changes', () => {
  assert.equal(prove(before, { ...after, scripts: { test: 'true' } }), false)
  assert.equal(prove(before, after, old, lock('1.3.0', '^1.2.4', 'B')), false)
  const extra = structuredClone(current)
  extra.importers['apps/server'] = { dependencies: {} }
  assert.equal(prove(before, after, old, extra), false)
})

test('reject nested graph changes and alternate tarball origins', () => {
  const nested = structuredClone(current)
  nested.snapshots['example@1.2.4'].dependencies = { sneaky: '3.0.0' }
  assert.equal(prove(before, after, old, nested), false)
  const tarball = structuredClone(current)
  tarball.packages['example@1.2.4'].resolution.tarball = 'https://example.test/pkg.tgz'
  assert.equal(prove(before, after, old, tarball), false)
})

test('reject bot lookalikes', () => {
  assert.equal(isBot({ login: 'dependabot[bot]', id: 49699333, type: 'Bot' }), true)
  assert.equal(isBot({ login: 'dependabot[bot]', id: 11, type: 'Bot' }), false)
})
