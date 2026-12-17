/* 主应用基础检查，--full 追加全部 verify-*.ts，--build 追加构建。 */
import { spawnSync, type SpawnSyncReturns } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, isAbsolute, relative, resolve, sep } from 'node:path';
import process from 'node:process';

const APP_ROOT = process.cwd();
const isWindows = process.platform === 'win32';
const NPM_CMD = isWindows ? 'npm.cmd' : 'npm';
const NPX_CMD = isWindows ? 'npx.cmd' : 'npx';
const TSX_CLI_PATH = resolve(APP_ROOT, 'node_modules/tsx/dist/cli.mjs');

const BASE_COVERED_VERIFY_SCRIPTS = new Set([
  'verify-ssot.ts',
  'verify-knowledge-map.ts',
  'verify-external-content.ts',
]);

interface CheckResult {
  name: string;
  passed: boolean;
  durationMs: number;
  detail: string;
  failureTail?: string;
}

function tailOutput(res: SpawnSyncReturns<string>, maxLines = 25): string {
  const combined = [res.stdout, res.stderr].filter(Boolean).join('\n').trim();
  if (!combined) {
    return res.error ? res.error.message : `退出码 ${res.status ?? 'null'}`;
  }
  const lines = combined.split(/\r?\n/);
  return lines.slice(-maxLines).join('\n');
}

// Keep the handbook navigable without prescribing wording, headings or workflow.
function checkDocument(file: string, name: string): CheckResult {
  const start = Date.now();
  const errors: string[] = [];
  let links = 0;
  try {
    const buf = readFileSync(file);
    if (buf.subarray(0, 3).equals(Buffer.from([0xef, 0xbb, 0xbf]))) {
      errors.push('请使用 UTF-8 无 BOM');
    }
    const text = new TextDecoder('utf-8', { fatal: true }).decode(buf);
    if (!text.trim()) errors.push('文档为空');
    // Only local, inline Markdown file links. Ignore examples and remote URLs.
    const prose = text.replace(/```[\s\S]*?```|`[^`\n]*`/g, '');
    for (const match of prose.matchAll(/\]\(([^\s()?#]+\.md)(?:[?#][^)]*)?\)/gi)) {
      const href = decodeURIComponent(match[1]);
      if (/^(?:[a-z][\w+.-]*:|[\\/])/i.test(href)) continue;
      const target = resolve(dirname(file), href);
      const rel = relative(resolve(APP_ROOT, '..'), target);
      if (rel === '..' || rel.startsWith('..' + sep) || isAbsolute(rel)) continue;
      links++;
      if (!statSync(target, { throwIfNoEntry: false })?.isFile()) {
        errors.push(`引用文件不存在：${href}`);
      }
    }
  } catch (error) {
    errors.push(String(error));
  }
  return {
    name,
    passed: !errors.length,
    durationMs: Date.now() - start,
    detail: errors.length ? errors.join('；') : `UTF-8 无 BOM，已核对 ${links} 个本地文档链接`,
  };
}

function runNpmScript(scriptName: string): CheckResult {
  const start = Date.now();
  const res = isWindows
    ? spawnSync('cmd.exe', ['/d', '/s', '/c', `${NPM_CMD} run ${scriptName}`], {
        cwd: APP_ROOT,
        encoding: 'utf8',
      })
    : spawnSync(NPM_CMD, ['run', scriptName], {
        cwd: APP_ROOT,
        encoding: 'utf8',
      });
  const passed = res.status === 0 && !res.error;
  return {
    name: `npm run ${scriptName}`,
    passed,
    durationMs: Date.now() - start,
    detail: passed ? 'exit 0' : `exit ${res.status ?? 'err'}`,
    failureTail: passed ? undefined : tailOutput(res),
  };
}

function runVerifyScript(fileName: string): CheckResult {
  const start = Date.now();
  const scriptRelPath = `scripts/${fileName}`;
  const scriptAbsPath = resolve(APP_ROOT, scriptRelPath);

  const res = existsSync(TSX_CLI_PATH)
    ? spawnSync(process.execPath, [TSX_CLI_PATH, scriptAbsPath], {
        cwd: APP_ROOT,
        encoding: 'utf8',
      })
    : isWindows
      ? spawnSync('cmd.exe', ['/d', '/s', '/c', `${NPX_CMD} tsx ${scriptRelPath}`], {
          cwd: APP_ROOT,
          encoding: 'utf8',
        })
      : spawnSync(NPX_CMD, ['tsx', scriptRelPath], {
          cwd: APP_ROOT,
          encoding: 'utf8',
        });

  const passed = res.status === 0 && !res.error;
  return {
    name: scriptRelPath,
    passed,
    durationMs: Date.now() - start,
    detail: passed ? 'exit 0' : `exit ${res.status ?? 'err'}`,
    failureTail: passed ? undefined : tailOutput(res),
  };
}

function main(): void {
  const args = new Set(process.argv.slice(2));
  const fullMode = args.has('--full');
  const buildMode = args.has('--build');

  const results: CheckResult[] = [];

  const rootHandbook = resolve(APP_ROOT, '..', 'AGENTS.md');
  const handbook = existsSync(rootHandbook) ? rootHandbook : resolve(APP_ROOT, 'AGENTS.md');
  results.push(checkDocument(handbook, '项目工作约定'));
  const board = resolve(APP_ROOT, 'docs/agent-harness/TEAM_HQ.md');
  if (existsSync(board)) results.push(checkDocument(board, '跨会话任务板'));
  results.push(runNpmScript('lint'));
  results.push(runNpmScript('verify:content'));

  if (fullMode) {
    const scriptsDir = resolve(APP_ROOT, 'scripts');
    const allVerifyFiles = readdirSync(scriptsDir)
      .filter((f) => /^verify-.*\.ts$/i.test(f))
      .sort((a, b) => a.localeCompare(b));

    const remainingVerifyFiles = allVerifyFiles.filter(
      (f) => !BASE_COVERED_VERIFY_SCRIPTS.has(f),
    );
    console.log(
      `[harness-check] --full 模式：共发现 ${allVerifyFiles.length} 个 verify-*.ts，跳过基础阶段已执行的 3 个（verify-ssot.ts、verify-knowledge-map.ts、verify-external-content.ts），继续执行其余 ${remainingVerifyFiles.length} 个...`,
    );

    for (const fileName of remainingVerifyFiles) {
      results.push(runVerifyScript(fileName));
    }
  }

  if (buildMode) {
    results.push(runNpmScript('build'));
  }

  console.log('\n=== Shuyang Agent Harness Check Summary ===');
  for (const r of results) {
    const tag = r.passed ? '[PASS]' : '[FAIL]';
    console.log(`${tag} ${r.name.padEnd(42)} (${r.durationMs}ms) -> ${r.detail}`);
  }

  const failed = results.filter((r) => !r.passed);
  if (failed.length > 0) {
    console.log('\n=== Failure Details ===');
    for (const f of failed) {
      console.error(`\n--- ${f.name} ---`);
      if (f.failureTail) {
        console.error(f.failureTail);
      } else {
        console.error(f.detail);
      }
    }
    process.exit(1);
  }

  console.log(`\n全部 ${results.length} 项校验通过。`);
}

main();
