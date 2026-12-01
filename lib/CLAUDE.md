# lib — 결과 스키마

## 맡은 일 (Owns)

`schema.ts` 하나. 모델이 돌려줄 분석 결과의 zod 스키마(`AnalysisSchema`)와 API 응답 타입(`Analysis`, `AnalyzeResponse`)을 정의한다. 서버와 화면이 함께 쓴다.

이 스키마 하나로 Ollama 출력 형식을 지정하고 응답도 검증한다. 이유는 [0003](../docs/adr/0003-one-schema.md).

## 흔한 수정 방법 (How to)

결과에 필드를 추가하거나 바꿀 때:

1. `schema.ts`의 `AnalysisSchema`를 고친다.
2. `app/page.tsx`에서 새 필드를 렌더링한다.
3. `app/api/analyze/route.test.ts`의 `VALID` 예시를 스키마에 맞춘다.
4. 모델에 설명이 더 필요하면 `app/api/analyze/route.ts`의 `SYSTEM_PROMPT`에 적는다.

```bash
npm run check     # 타입 오류로 함께 고칠 곳이 드러난다
npm run eval      # 실제 Ollama로 결과 확인 (evals/README.md)
```

## 주의 (Gotchas)

- JSON Schema나 TypeScript 타입을 따로 만들지 않는다. 모두 이 스키마에서 나온다.
- 모델 응답이 스키마를 어기면 `route.ts`가 502("모델 응답 형식이 예상과 다릅니다")를 돌려준다. 필드를 바꾼 뒤에는 실제 모델로 확인한다.

## 의존 관계 (Dependencies)

- 외부 라이브러리는 `zod`(v4)뿐이다. `z.toJSONSchema`로 Ollama `format`을 만든다.
- 이 파일을 import하는 곳: `app/page.tsx`, `app/api/analyze/route.ts`, `app/api/analyze/route.test.ts`, `evals/analyze.eval.ts`. 스키마를 바꾸면 넷이 함께 영향을 받는다.
