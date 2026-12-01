# 0003. 스키마 하나로 출력 형식 지정과 검증을 함께 한다

- 상태: 채택 · 2026-11-26
- 출처: 커밋 72384a2

## 배경

모델에 넘기는 출력 형식과 받은 응답을 검증하는 규칙이 따로 있으면 둘이 어긋날 수 있다.

## 결정

`lib/schema.ts`의 zod 스키마(`AnalysisSchema`) 하나를 `z.toJSONSchema`로 바꿔 Ollama `format`에 넘기고, 받은 응답도 같은 스키마로 `safeParse`한다. 화면이 쓰는 타입(`Analysis`, `AnalyzeResponse`)도 여기서 나온다.

## 대가

- 스키마를 바꾸면 모델 출력, 검증, 화면이 한꺼번에 바뀐다. 고치는 순서는 [lib/CLAUDE.md](../../lib/CLAUDE.md)에 있다.
- 모델이 스키마를 어기면 `route.ts`가 502("모델 응답 형식이 예상과 다릅니다")를 돌려준다.
