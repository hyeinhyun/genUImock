import { useState } from 'react';
import JsxParser from 'react-jsx-parser';

const DEFAULT_API_BASE = 'http://127.0.0.1:8000/v1';

export default function App() {
  const [prompt, setPrompt] = useState('파란 배경 카드 하나를 JSX로 만들어줘');
  const [apiBase, setApiBase] = useState(DEFAULT_API_BASE);
  const [jsxText, setJsxText] = useState('<div>LLM 응답이 여기에 표시됩니다.</div>');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const requestJsx = async () => {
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
              content:
                '당신은 JSX 생성기다. 반드시 하나의 유효한 JSX 문자열만 반환해라. 설명/코드블록 금지.',
            },
            { role: 'user', content: prompt },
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
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ fontFamily: 'sans-serif', maxWidth: 900, margin: '24px auto', padding: 16 }}>
      <h2>vLLM(OpenAI API) → React JSX Renderer</h2>

      <label>
        API Base URL
        <input
          style={{ width: '100%', marginTop: 4, marginBottom: 12, padding: 8 }}
          value={apiBase}
          onChange={(e) => setApiBase(e.target.value)}
          placeholder="http://YOUR_FIXED_IP:8000/v1"
        />
      </label>

      <label>
        Prompt
        <textarea
          style={{ width: '100%', marginTop: 4, marginBottom: 12, padding: 8, minHeight: 90 }}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
        />
      </label>

      <button disabled={loading} onClick={requestJsx} style={{ padding: '8px 14px' }}>
        {loading ? '요청 중...' : 'JSX 생성'}
      </button>

      {error && <p style={{ color: 'crimson' }}>{error}</p>}

      <h3>Raw JSX</h3>
      <pre style={{ background: '#111', color: '#fff', padding: 12, borderRadius: 8, overflowX: 'auto' }}>
        {jsxText}
      </pre>

      <h3>Rendered</h3>
      <div style={{ border: '1px solid #ddd', borderRadius: 8, padding: 12 }}>
        <JsxParser
          jsx={jsxText}
          renderInWrapper={false}
          blacklistedTags={['script']}
          blacklistedAttrs={['onError', 'onLoad']}
          components={{}}
        />
      </div>
    </div>
  );
}
