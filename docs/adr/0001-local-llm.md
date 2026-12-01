# 0001. 로컬 LLM(Ollama)으로 분석한다

- 상태: 채택 · 2026-11-26
- 출처: 커밋 72384a2

## 배경

채팅 CSV에는 멤버들의 대화와 닉네임이 들어 있다.

## 결정

외부 API 대신 로컬 Ollama의 `/api/chat`으로 분석한다. 대화와 닉네임이 외부 서비스로 나가지 않는다. 기본 모델은 `qwen3.8:27b-mlx`이고 `.env.local`의 `OLLAMA_MODEL`로 바꾼다.

## 대가

- 응답이 느리다(샘플 기준 약 30~40초).
- 쓰는 컴퓨터에 Ollama와 모델이 있어야 한다.
- CI에서는 실제 모델을 돌릴 수 없다. 모델 결과는 로컬에서 `npm run eval`로 확인한다([evals/README.md](../../evals/README.md)).
