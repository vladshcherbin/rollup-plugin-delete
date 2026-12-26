import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { mkdir, rm, writeFile } from 'node:fs/promises'
import { after, afterEach, before, beforeEach, describe, mock, test } from 'node:test'
import { setTimeout } from 'node:timers/promises'
import { replaceInFile } from 'replace-in-file'
import { rollup, watch } from 'rollup'
import del, { type Options } from '../src/index.ts'

async function build(options?: Options) {
  await rollup({
    input: 'src/index.js',
    plugins: [
      del(options)
    ]
  })
}

before(() => {
  process.chdir(`${import.meta.dirname}/sample`)
})

beforeEach(async () => {
  await mkdir('dist', { recursive: true })
  await writeFile('dist/app.js', '')
  await writeFile('dist/app.css', '')
})

afterEach(async () => {
  await rm('dist', { force: true, recursive: true })
})

await describe('Targets', async () => {
  await test('Empty', async () => {
    await build()

    assert.strictEqual(existsSync('dist/app.js'), true)
    assert.strictEqual(existsSync('dist/app.css'), true)
  })

  await test('Files', async () => {
    await build({
      targets: 'dist/*.{js,css}'
    })

    assert.strictEqual(existsSync('dist'), true)
    assert.strictEqual(existsSync('dist/app.js'), false)
    assert.strictEqual(existsSync('dist/app.css'), false)
  })

  await test('Folders', async () => {
    await build({
      targets: 'dist'
    })

    assert.strictEqual(existsSync('dist'), false)
  })
})

await describe('Options', async () => {
  const log = mock.method(console, 'log', () => null)

  afterEach(() => {
    log.mock.resetCalls()
  })

  after(() => {
    mock.reset()
  })

  await test('Verbose', async () => {
    await build({
      targets: 'dist',
      verbose: true
    })

    assert.strictEqual(existsSync('dist'), false)
    assert.strictEqual(log.mock.callCount(), 2)
    assert.strictEqual(log.mock.calls[0]?.arguments[0], 'Deleted: 1')
    assert.strictEqual(log.mock.calls[1]?.arguments[0], `${import.meta.dirname}/sample/dist`)
  })

  await test('Verbose, no targets', async () => {
    await build({
      targets: 'build',
      verbose: true
    })

    assert.strictEqual(existsSync('dist'), true)
    assert.strictEqual(log.mock.callCount(), 1)
    assert.strictEqual(log.mock.calls[0]?.arguments[0], 'Deleted: 0')
  })

  await test('DryRun', async () => {
    await build({
      dryRun: true,
      targets: 'dist'
    })

    assert.strictEqual(existsSync('dist'), true)
    assert.strictEqual(log.mock.callCount(), 2)
    assert.strictEqual(log.mock.calls[0]?.arguments[0], 'Expected to be deleted: 1')
    assert.strictEqual(log.mock.calls[1]?.arguments[0], `${import.meta.dirname}/sample/dist`)
  })

  await test('Run once', async () => {
    assert.strictEqual(existsSync('dist/app.js'), true)

    const watcher = watch({
      input: 'src/index.js',
      output: {
        dir: 'dist',
        format: 'es'
      },
      plugins: [
        del({
          runOnce: true,
          targets: 'dist'
        })
      ]
    })

    await setTimeout(100)

    assert.strictEqual(existsSync('dist/app.js'), false)
    assert.strictEqual(existsSync('dist/index.js'), true)

    await writeFile('dist/app.js', '')

    assert.strictEqual(existsSync('dist/app.js'), true)

    await replaceInFile({
      files: 'src/index.js',
      from: /hey/gv,
      to: 'ho'
    })

    await setTimeout(100)

    assert.strictEqual(existsSync('dist/app.js'), true)
    assert.strictEqual(existsSync('dist/index.js'), true)

    await watcher.close()

    await replaceInFile({
      files: 'src/index.js',
      from: /ho/gv,
      to: 'hey'
    })
  })
})
