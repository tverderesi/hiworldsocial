const test = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { join } = require('node:path')
const { createRequire } = require('node:module')
const { parse } = require('yaml')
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

const workflowRequire = createRequire(join(__dirname, '../package.json'))
const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor
const observer = parse(readFileSync(join(__dirname, '../.github/workflows/dependabot-patch-observer.yml'), 'utf8'))
const job = observer.jobs.check
const script = job.steps.find((step) => step.name === 'Dry-run the exact Dependabot head').with.script

async function observeFixture(ciStep = 'success') {
  const base = 'a'.repeat(40)
  const head = 'b'.repeat(40)
  const repo = { id: 1 }
  const bot = { login: 'dependabot[bot]', id: 49699333, type: 'Bot' }
  const baseRef = { ref: 'main', sha: base, repo }
  const headRef = { ref: 'dependabot/npm_and_yarn/example-1.2.4', sha: head, repo }
  const pr = { state: 'open', base: baseRef, head: headRef, number: 1, user: bot,
    title: 'Bump example from 1.2.3 to 1.2.4', draft: false, mergeable: true, commits: 1 }
  const context = { repo: { owner: 'tverderesi', repo: 'hiworldsocial' }, payload: {
    repository: repo, workflow_run: { path: '.github/workflows/ci.yml', head_repository: repo,
      head_sha: head, head_branch: headRef.ref, display_title: 'CI ' + base, id: 1, run_attempt: 1 }
  } }
  const files = ['apps/client/package.json', 'pnpm-lock.yaml']
  const data = (value) => ({ data: value })
  const github = { paginate: (read) => read(), rest: {
    repos: {
      getBranch: () => data({ protected: true, commit: { sha: base } }),
      listPullRequestsAssociatedWithCommit: () => [pr],
      getCommit: () => data({ author: bot, parents: [{ sha: base }], commit: { verification: { verified: true } } }),
      getContent: ({ path, ref }) => {
        assert.ok(files.includes(path))
        const value = path === 'pnpm-lock.yaml' ? (ref === base ? old : current) : (ref === base ? before : after)
        const body = Buffer.from(JSON.stringify(value))
        return data({ type: 'file', encoding: 'base64', size: body.length, content: body.toString('base64') })
      },
    },
    pulls: {
      get: () => data(pr),
      listFiles: () => files.map((filename) => ({ filename, status: 'modified' })),
    },
    actions: {
      listJobsForWorkflowRunAttempt: () => data({ jobs: [{
        name: 'test', head_sha: head, conclusion: 'success',
        steps: ['Install dependencies', 'Lint workspace', 'Typecheck workspace', 'Check exported schema',
          'Verify Dependabot patch policy', 'Run workspace tests', 'Build workspace']
          .map((name) => ({ name, conclusion: name === 'Build workspace' ? ciStep : 'success' })),
      }] }),
    },
  } }
  const notices = []
  await new AsyncFunction('require', 'github', 'context', 'core', script)(workflowRequire, github, context,
    { notice: (message) => { notices.push(message) } })
  return notices
}

test('read-only observer accepts a proven patch without any preview status', async () => {
  assert.deepEqual(await observeFixture(), [
    'Dry run: an authentic direct npm patch met every merge requirement. No merge requested.',
  ])
  assert.deepEqual(observer.permissions, {})
  assert.deepEqual(job.permissions, { actions: 'read', contents: 'read', 'pull-requests': 'read' })
})

test('removing the preview gate does not permit a failed build', async () => {
  assert.deepEqual(await observeFixture('failure'), ['Skipped: the expected CI steps did not all pass'])
})
