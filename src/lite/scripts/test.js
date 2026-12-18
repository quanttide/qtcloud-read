const esbuild = require('esbuild')
const path = require('path')
const fs = require('fs')
const os = require('os')
const { spawnSync } = require('child_process')

const root = path.resolve(__dirname, '..')
const srcDir = path.join(root, 'src')
const entry = path.join(root, 'tests', 'logic.test.ts')
const outfile = path.join(os.tmpdir(), `qtcloud-read-lite-test-${process.pid}.cjs`)

const aliasAt = {
  name: 'alias-at',
  setup(build) {
    build.onResolve({ filter: /^@\// }, (args) => {
      const base = path.join(srcDir, args.path.slice(2))
      const candidates = [base, base + '.ts', base + '.tsx', path.join(base, 'index.ts')]
      for (const p of candidates) {
        if (fs.existsSync(p) && fs.statSync(p).isFile()) return { path: p }
      }
      return { path: base }
    })
  }
}

async function main() {
  await esbuild.build({
    entryPoints: [entry],
    bundle: true,
    platform: 'node',
    format: 'cjs',
    target: 'node20',
    outfile,
    plugins: [aliasAt],
    logLevel: 'warning'
  })
  const res = spawnSync(process.execPath, ['--test', outfile], { stdio: 'inherit' })
  try {
    fs.unlinkSync(outfile)
  } catch (e) {
    /* ignore */
  }
  process.exit(res.status == null ? 1 : res.status)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
