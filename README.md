## vLLM(OpenAI 호환) + React JSX 렌더링 예제

### 1) vLLM 서버 실행 (고정 IP/포트)

```bash
cd backend
VLLM_HOST=0.0.0.0 VLLM_PORT=8000 VLLM_MODEL=meta-llama/Llama-3.1-8B-Instruct ./run_vllm_server.sh
```

- OpenAI 호환 엔드포인트: `http://<고정IP>:8000/v1/chat/completions`
- 프론트엔드에서는 model 이름으로 `jsx-llm` 사용

### 2) React 클라이언트 실행

```bash
cd frontend
npm install
npm run dev -- --host 0.0.0.0 --port 5173
```

브라우저에서 `http://<프론트고정IP>:5173` 접속 후:
- API Base URL에 `http://<vllm고정IP>:8000/v1` 입력
- Prompt 입력 후 `JSX 생성`
- LLM 응답 문자열(JSX)을 즉시 렌더링

### 주의
- LLM이 반환한 JSX를 그대로 렌더링하면 XSS 위험이 있으므로, 프로덕션에서는 컴포넌트 화이트리스트/샌드박싱/검증 파이프라인을 꼭 추가하세요.
