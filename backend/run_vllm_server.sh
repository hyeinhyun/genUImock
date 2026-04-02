#!/usr/bin/env bash
set -euo pipefail

# 고정 IP/포트에서 OpenAI 호환 vLLM 서버 실행
HOST="${VLLM_HOST:-0.0.0.0}"
PORT="${VLLM_PORT:-8000}"
MODEL="${VLLM_MODEL:-meta-llama/Llama-3.1-8B-Instruct}"

python -m vllm.entrypoints.openai.api_server \
  --host "${HOST}" \
  --port "${PORT}" \
  --model "${MODEL}" \
  --dtype auto \
  --served-model-name "jsx-llm"
