// 문서(*.md)에 적힌 저장소 경로가 실제로 있는지 검사한다. `npm run check`에 들어 있어 CI와 Stop 훅에서 돈다.
// - 상대 링크 `[글](경로)`: 문서가 있는 폴더 기준.
// - 인라인 코드 `a/b.ts`: 폴더가 하나 이상 든 경로만, 문서 폴더 기준 또는 저장소 루트 기준.
// URL, '/'로 시작하는 URL 경로, 코드 블록 안, git이 무시하는 경로(chats/, node_modules/ 등)는 보지 않는다.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, normalize } from "node:path";

const docs = execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard", "*.md"], {
  encoding: "utf8",
})
  .split("\n")
  .filter(Boolean);

const PATH_LIKE = /^[\w.-]+(\/[\w.-]+)*\/?$/;
const refs = []; // { doc, line, text, candidates }

for (const doc of docs) {
  const dir = dirname(doc);
  let inFence = false;
  readFileSync(doc, "utf8")
    .split("\n")
    .forEach((line, i) => {
      if (/^\s*(```|~~~)/.test(line)) inFence = !inFence;
      if (inFence) return;

      for (const [, target] of line.matchAll(/\]\(([^)\s]+)\)/g)) {
        const path = target.split("#")[0];
        if (!path || /^[a-z]+:/i.test(path)) continue; // URL, mailto: 등
        refs.push({ doc, line: i + 1, text: target, candidates: [join(dir, path)] });
      }
      for (const [, code] of line.matchAll(/`([^`]+)`/g)) {
        if (!code.includes("/") || !PATH_LIKE.test(code)) continue;
        refs.push({ doc, line: i + 1, text: code, candidates: [join(dir, code), normalize(code)] });
      }
    });
}

const missing = refs.filter((r) => !r.candidates.some((p) => existsSync(p)));
const ignored = new Set(
  spawnSync("git", ["check-ignore", "--stdin"], {
    input: missing.flatMap((r) => r.candidates).join("\n"),
    encoding: "utf8",
  })
    .stdout.split("\n")
    .filter(Boolean),
);
const broken = missing.filter((r) => !r.candidates.some((p) => ignored.has(p)));

if (broken.length > 0) {
  for (const r of broken) console.error(`${r.doc}:${r.line}: 없는 경로 \`${r.text}\``);
  console.error(`문서 경로 ${refs.length}개 중 ${broken.length}개가 없습니다. 경로를 고치거나 문서를 갱신하세요.`);
  process.exit(1);
}
console.log(`문서 ${docs.length}개의 경로 ${refs.length}개 확인: 모두 있음`);
