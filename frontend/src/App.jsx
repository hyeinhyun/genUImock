import { useMemo, useState } from 'react';
import JsxParser from 'react-jsx-parser';

const DEFAULT_API_BASE = 'http://127.0.0.1:8000/v1';
const SYSTEM_PROMPT =
  '당신은 JSX 생성기다. 반드시 하나의 유효한 JSX 문자열만 반환해라. 설명/코드블록 금지.';

function normalizeJsx(raw) {
  if (!raw) {
    return '';
  }

  let text = raw.trim();

  // LLM이 자주 붙이는 markdown code fence 제거
  text = text.replace(/^```(?:jsx|tsx|javascript|js)?\s*/i, '').replace(/\s*```$/, '');

  // 문자열 형태로 이스케이프된 줄바꿈/탭 복원
  text = text.replace(/\\n/g, '\n').replace(/\\t/g, '\t');

  // 루트 노드가 여러 개인 경우를 대비해 Fragment로 감싼다.
  if (!text.startsWith('<>') && !text.startsWith('<React.Fragment>')) {
    text = `<>\n${text}\n</>`;
  }

  return text;
}

export default function App() {
  const [prompt, setPrompt] = useState('파란 배경 카드 하나를 JSX로 만들어줘');
  const [apiBase, setApiBase] = useState(DEFAULT_API_BASE);
  const [jsxText, setJsxText] = useState('<div>LLM 응답이 여기에 표시됩니다.</div>');
  const [renderError, setRenderError] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [chatLogs, setChatLogs] = useState([
    { role: 'assistant', content: '원하는 UI를 자연어로 입력한 뒤 “보내기”를 눌러보세요.' },
  ]);

  const requestJsx = async () => {
    if (!prompt.trim()) {
      return;
    }

    const userMessage = { role: 'user', content: prompt.trim() };
    setChatLogs((prev) => [...prev, userMessage]);
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${apiBase}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'jsx-llm',
          temperature: 0.2,
          messages: [
            {
              role: 'system',
              content: SYSTEM_PROMPT,
            },
            userMessage,
          ],
        }),
      });

      if (!response.ok) {
        throw new Error(`API 오류: ${response.status}`);
      }

      const data = await response.json();
      const text = data?.choices?.[0]?.message?.content?.trim();

      if (!text) {
        throw new Error('LLM 응답이 비어 있습니다.');
      }

      setJsxText(text);
      setRenderError('');
      setChatLogs((prev) => [...prev, { role: 'assistant', content: text }]);
    } catch (e) {
      setError(e.message);
      setChatLogs((prev) => [...prev, { role: 'assistant', content: `오류: ${e.message}` }]);
    } finally {
      setLoading(false);
    }
  };

  const modelInputPreview = useMemo(
    () =>
      JSON.stringify(
        {
          model: 'jsx-llm',
          temperature: 0.2,
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: prompt.trim() || '(입력 대기 중)' },
          ],
        },
        null,
        2,
      ),
    [prompt],
  );

  const normalizedJsx = useMemo(() => normalizeJsx(jsxText), [jsxText]);

  return (
    <div
      style={{
        fontFamily: 'sans-serif',
        display: 'flex',
        minHeight: '100vh',
        gap: 16,
        padding: 16,
        boxSizing: 'border-box',
        background: '#f6f8fb',
      }}
    >
      <section
        style={{
          flex: 1,
          background: '#fff',
          borderRadius: 12,
          border: '1px solid #e5e7eb',
          padding: 16,
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
        }}
      >
        <h2 style={{ marginTop: 0 }}>왼쪽: 채팅 + 모델 전달/응답</h2>

        <label>
          API Base URL
          <input
            style={{ width: '100%', marginTop: 4, marginBottom: 12, padding: 8 }}
            value={apiBase}
            onChange={(e) => setApiBase(e.target.value)}
            placeholder="http://YOUR_FIXED_IP:8000/v1"
          />
        </label>

        <div style={{ marginBottom: 8, fontWeight: 600 }}>채팅 입력</div>
        <textarea
          style={{ width: '100%', marginBottom: 8, padding: 8, minHeight: 90 }}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="예: 다크모드 가격 카드 만들어줘"
        />

        <button disabled={loading} onClick={requestJsx} style={{ padding: '8px 14px', width: 110 }}>
          {loading ? '요청 중...' : '보내기'}
        </button>

        {error && <p style={{ color: 'crimson', marginBottom: 8 }}>{error}</p>}

        <h3 style={{ marginBottom: 8 }}>모델로 전달되는 최종 Prompt</h3>
        <pre
          style={{
            background: '#111827',
            color: '#f9fafb',
            padding: 12,
            borderRadius: 8,
            overflowX: 'auto',
            maxHeight: 180,
          }}
        >
          {modelInputPreview}
        </pre>

        <h3 style={{ marginBottom: 8 }}>채팅 / 모델 Response</h3>
        <div
          style={{
            border: '1px solid #e5e7eb',
            borderRadius: 8,
            padding: 12,
            flex: 1,
            overflowY: 'auto',
            background: '#fafafa',
          }}
        >
          {chatLogs.map((msg, idx) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={`${msg.role}-${idx}`}
                style={{
                  marginBottom: 10,
                  display: 'flex',
                  justifyContent: isUser ? 'flex-end' : 'flex-start',
                }}
              >
                <div
                  style={{
                    maxWidth: '85%',
                    whiteSpace: 'pre-wrap',
                    background: isUser ? '#dbeafe' : '#e5e7eb',
                    borderRadius: 10,
                    padding: '8px 10px',
                    fontSize: 14,
                  }}
                >
                  <div style={{ fontSize: 11, opacity: 0.7, marginBottom: 4 }}>
                    {isUser ? 'USER' : 'MODEL'}
                  </div>
                  {msg.content}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section
        style={{
          flex: 1,
          background: '#fff',
          borderRadius: 12,
          border: '1px solid #e5e7eb',
          padding: 16,
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <h2 style={{ marginTop: 0 }}>오른쪽: 렌더링 결과</h2>
        <p style={{ marginTop: 0, color: '#6b7280' }}>모델이 생성한 JSX를 그대로 렌더링합니다.</p>

        <h3 style={{ marginBottom: 8 }}>Raw JSX</h3>
        <pre
          style={{
            background: '#111827',
            color: '#f9fafb',
            padding: 12,
            borderRadius: 8,
            overflowX: 'auto',
            maxHeight: 180,
          }}
        >
          {normalizedJsx}
        </pre>

        <h3 style={{ marginBottom: 8 }}>Rendered</h3>
        <div style={{ border: '1px solid #ddd', borderRadius: 8, padding: 12, flex: 1, overflow: 'auto' }}>
          {renderError && <p style={{ color: 'crimson', marginTop: 0 }}>렌더 오류: {renderError}</p>}
          <JsxParser
            jsx={normalizedJsx}
            renderInWrapper={false}
            blacklistedTags={['script']}
            blacklistedAttrs={['onError', 'onLoad']}
            components={{}}
            bindings={{}}
            onError={(err) => setRenderError(err.message)}
            renderError={({ error }) => <pre style={{ color: 'crimson' }}>{error.message}</pre>}
          />
        </div>
      </section>
    </div>
  );
}
