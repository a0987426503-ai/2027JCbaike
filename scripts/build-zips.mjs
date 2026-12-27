import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execSync } from 'node:child_process';

const root = process.cwd();
const outDir = path.join(root, 'qa-output');
const zipsDir = path.join(root, 'zips');
fs.mkdirSync(zipsDir, { recursive: true });

const fullSha = execSync('git rev-parse HEAD', { cwd: root, encoding: 'utf8' }).trim();
const shortSha = fullSha.slice(0, 8);
const stamp = new Date().toISOString();

function sha256File(fp) {
  return crypto.createHash('sha256').update(fs.readFileSync(fp)).digest('hex').toUpperCase();
}

function makeZipViaPowerShell(srcDir, destZip) {
  if (fs.existsSync(destZip)) fs.unlinkSync(destZip);
  const cmd = `powershell -NoProfile -Command "Add-Type -AssemblyName System.IO.Compression.FileSystem; [System.IO.Compression.ZipFile]::CreateFromDirectory('${srcDir.replace(/'/g, "''")}', '${destZip.replace(/'/g, "''")}', [System.IO.Compression.CompressionLevel]::Optimal, $false)"`;
  execSync(cmd, { stdio: 'inherit' });
}

function verifyZip(zipPath) {
  const cmd = `powershell -NoProfile -Command "Add-Type -AssemblyName System.IO.Compression.FileSystem; $z=[System.IO.Compression.ZipFile]::OpenRead('${zipPath.replace(/'/g, "''")}'); $count=$z.Entries.Count; $uncomp=0; foreach($e in $z.Entries){ $uncomp += $e.Length; if($e.Length -gt 0){ $s=$e.Open(); $b=New-Object byte[] 4096; while($s.Read($b,0,$b.Length) -gt 0){}; $s.Close() } }; $z.Dispose(); Write-Output ($count.ToString() + '|' + $uncomp.ToString())"`;
  const res = execSync(cmd, { encoding: 'utf8' }).trim();
  const [entries, uncompressedBytes] = res.split('|').map(Number);
  return { entries, uncompressedBytes, sha256: sha256File(zipPath), sizeBytes: fs.statSync(zipPath).size };
}

function writeManifestAndSums(stageDir, meta) {
  const entries = [];
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const f = path.join(d, e.name);
      if (e.isDirectory()) walk(f);
      else if (e.isFile()) {
        const rel = path.relative(stageDir, f).replace(/\\/g, '/');
        entries.push({ path: rel, bytes: fs.statSync(f).size, sha256: sha256File(f) });
      }
    }
  };
  walk(stageDir);
  entries.sort((a, b) => a.path.localeCompare(b.path));
  fs.writeFileSync(path.join(stageDir, 'README.md'), `# ${meta.title}\n\n- 项目：2027机场百科 (https://2027jichangbaike.ink/)\n- 阶段：TASK 01\n- Git Commit SHA：\`${fullSha}\`\n- 生成时间：${stamp}\n- 类型：${meta.type}\n- 文件总数（含本清单）：${entries.length + 2}\n`, 'utf8');
  fs.writeFileSync(path.join(stageDir, 'MANIFEST.json'), JSON.stringify({ ...meta, commitSha: fullSha, generatedAt: stamp, files: entries }, null, 2) + '\n', 'utf8');
  fs.writeFileSync(path.join(stageDir, 'SHA256SUMS.txt'), entries.map((x) => `${x.sha256}  ${x.path}`).join('\n') + '\n', 'utf8');
}

// 1. Source ZIP directly from git archive
const sourceZip = path.join(zipsDir, `2027jichangbaike.ink-TASK01-R1-source-${shortSha}.zip`);
if (fs.existsSync(sourceZip)) fs.unlinkSync(sourceZip);
execSync(`git archive --format=zip --output="${sourceZip}" ${fullSha}`, { cwd: root, stdio: 'inherit' });
const sourceCheck = verifyZip(sourceZip);

// 2. QA Evidence ZIP
const qaStage = path.join(zipsDir, '_stage_qa');
fs.rmSync(qaStage, { recursive: true, force: true });
fs.mkdirSync(qaStage, { recursive: true });
for (const f of ['ssot-audit.json', 'pricing-audit.json', 'qa-verify.json', 'sitemap-audit.md', 'faq-audit.md', 'originality-baseline.json', 'originality-baseline.md', 'r1-hit-attribution.json', 'r1-hit-attribution.md', 'browser-qa.json', 'visual-diff.json', 'visual-diff.md', 'historical-screenshot-coverage.json', 'task01-r1-qa-all.log', 'npm-audit.json']) {
  const src = path.join(outDir, f);
  if (fs.existsSync(src)) fs.copyFileSync(src, path.join(qaStage, f));
}
// Copy key scripts for reproducibility
const qaScripts = path.join(qaStage, 'scripts');
fs.mkdirSync(qaScripts, { recursive: true });
for (const s of ['extract-ssot.mjs', 'verify-ssot.mjs', 'verify-pricing.mjs', 'qa-verify.mjs', 'diagnose-r1-hits.mjs', 'check-originality.mjs', 'check-template-diff.mjs', 'run-browser-qa.mjs', 'collect-historical-screenshots.mjs', 'build-zips.mjs']) {
  const src = path.join(root, 'scripts', s);
  if (fs.existsSync(src)) fs.copyFileSync(src, path.join(qaScripts, s));
}
// Copy git metadata snapshot
fs.writeFileSync(path.join(qaStage, 'git-tree.txt'), execSync(`git ls-tree -r --name-only ${fullSha}`, { cwd: root, encoding: 'utf8' }), 'utf8');
fs.writeFileSync(path.join(qaStage, 'git-status.txt'), execSync('git status --short', { cwd: root, encoding: 'utf8' }) || '(clean)\n', 'utf8');
fs.writeFileSync(path.join(qaStage, 'git-remote.txt'), execSync('git remote -v', { cwd: root, encoding: 'utf8' }) || '(no remote configured)\n', 'utf8');
writeManifestAndSums(qaStage, { title: '2027机场百科 TASK 01-R1 QA 与原始证据包', type: 'qa_evidence' });
const qaZip = path.join(zipsDir, `2027jichangbaike.ink-TASK01-R1-qa-evidence-${shortSha}.zip`);
makeZipViaPowerShell(qaStage, qaZip);
const qaCheck = verifyZip(qaZip);
fs.rmSync(qaStage, { recursive: true, force: true });

// 3. Visual Evidence ZIP
const visStage = path.join(zipsDir, '_stage_visual');
fs.rmSync(visStage, { recursive: true, force: true });
fs.mkdirSync(visStage, { recursive: true });
for (const f of ['visual-diff.json', 'visual-diff.md', 'top1-5-side-by-side.png', 'top6-10-side-by-side.png', 'historical-screenshot-coverage.json']) {
  const src = path.join(outDir, f);
  if (fs.existsSync(src)) fs.copyFileSync(src, path.join(visStage, f));
}
for (const d of ['screenshots', 'historical-screenshots']) {
  const src = path.join(outDir, d);
  if (fs.existsSync(src)) fs.cpSync(src, path.join(visStage, d), { recursive: true });
}
writeManifestAndSums(visStage, { title: '2027机场百科 TASK 01-R1 视觉证据包', type: 'visual_evidence' });
const visZip = path.join(zipsDir, `2027jichangbaike.ink-TASK01-R1-visual-evidence-${shortSha}.zip`);
makeZipViaPowerShell(visStage, visZip);
const visCheck = verifyZip(visZip);
fs.rmSync(visStage, { recursive: true, force: true });

const summary = {
  generatedAt: stamp,
  commitSha: fullSha,
  zips: [
    { file: path.basename(sourceZip), path: sourceZip, type: 'source', ...sourceCheck },
    { file: path.basename(qaZip), path: qaZip, type: 'qa_evidence', ...qaCheck },
    { file: path.basename(visZip), path: visZip, type: 'visual_evidence', ...visCheck },
  ],
};
fs.writeFileSync(path.join(outDir, 'zips-manifest.json'), JSON.stringify(summary, null, 2) + '\n', 'utf8');
console.log(JSON.stringify(summary, null, 2));
