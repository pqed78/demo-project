@AGENTS.md

## 코드 규칙

- 결과 스키마는 `lib/schema.ts`에만 정의한다. Ollama `format`과 응답 검증이 모두 이 스키마에서 나오므로 JSON Schema나 타입을 따로 만들지 않는다.
- 모델 출력은 React 텍스트로만 렌더링한다. `dangerouslySetInnerHTML`을 쓰지 않는다.
- `fixtures/`에는 가상 데이터만 둔다. 실제 채팅 CSV는 `chats/`(gitignore)에 두고 커밋하지 않는다.

## 문서 관리

코드를 고치기 전에 `architecture.md`에서 데이터 흐름과 설계 결정을 확인한다.

- 문서는 주제별 파일로 나눠 각각 작게 유지한다. 한 파일에 내용을 몰아넣지 않는다.
- `README.md`: 무엇을 하는 앱인지와 실행 방법만 짧게 쓴다.
- `architecture.md`: 데이터 흐름, 구성 요소, 설계 결정 요약, 보안, 알려진 한계. 이 내용이 바뀌는 변경을 하면 같은 커밋에서 함께 갱신한다.
- `docs/adr/`: 설계 결정 하나에 파일 하나(배경 · 결정 · 대가). 새 결정은 다음 번호로 추가하고 `architecture.md`의 "설계 결정" 목록에 한 줄 요약과 링크를 단다.
- [app/CLAUDE.md](app/CLAUDE.md), [lib/CLAUDE.md](lib/CLAUDE.md): 그 폴더를 고칠 때 필요한 것(맡은 일, 흔한 수정, 주의, 의존)만 쓴다. 데이터 흐름과 설계 이유는 옮겨 적지 않고 링크한다.
- 문서가 200줄을 넘으면 주제별 파일로 나누고 `README.md`의 "문서" 목록에 링크를 추가한다.

## 검증

- `npm run check`(lint + 문서 경로 + 타입 체크 + 테스트, 약 2초)가 기본 검사다. 문서에 적힌 경로가 없으면 실패하므로, 파일을 옮기거나 지우면 문서도 함께 고친다. Claude가 작업을 끝낼 때 Stop 훅(`.claude/hooks/check-on-stop.sh`)이 자동으로 돌리고, 실패하면 고칠 때까지 끝내지 못한다.
- PR은 GitHub Actions CI(`.github/workflows/ci.yml`)에서 check와 빌드를 통과해야 `main`에 머지된다.
- PR을 열거나 푸시할 때마다 Claude가 리뷰 코멘트와 항목별 위험도 표(루브릭)를 단다(`.github/workflows/claude-review.yml`, 구독 토큰 secret `CLAUDE_CODE_OAUTH_TOKEN`). 드래프트·포크 PR은 건너뛴다. 종합 위험도가 높음이면 review 체크가 실패로 보이지만 머지 조건은 아니다.
- 프롬프트, 모델, `route.ts`를 바꾸면 실제 Ollama로 `npm run eval`(약 1분)을 돌리고, 새 결과 파일(`evals/results/`)을 같은 PR에 커밋한다(CI에서는 못 돌림). 기준은 [evals/README.md](evals/README.md). 화면까지 볼 때는 dev 서버를 띄운 뒤 `curl -F file=@fixtures/sample-chat.csv http://127.0.0.1:3000/api/analyze`로 확인하며, 응답까지 30~40초 걸린다.
- 푸시하기 전에 대상 PR이 아직 열려 있는지 확인한다(`gh pr view`).
