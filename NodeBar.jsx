import { useState, useEffect } from 'react';

const STORAGE_KEY = 'toki_node_url';
const DEFAULT = 'http://localhost:8080/api/v1';

export default function NodeBar({ nodeUrl, onNodeChange, client }) {
  const [info, setInfo] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) onNodeChange(saved);
  }, []);

  const handleConnect = async () => {
    setLoading(true);
    setInfo(null);
    try {
      const data = await client.getNodeInfo();
      setInfo(data);
      localStorage.setItem(STORAGE_KEY, nodeUrl);
    } catch (e) {
      setInfo({ error: '连接失败: ' + (e?.message || '未知错误') });
    }
    setLoading(false);
  };

  return (
    <div style={{ marginBottom: 16, padding: 12, border: '1px solid #333', borderRadius: 8 }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <label style={{ fontWeight: 'bold' }}>节点:</label>
        <input
          value={nodeUrl}
          onChange={(e) => onNodeChange(e.target.value)}
          style={{ flex: 1, padding: '4px 8px', fontFamily: 'monospace' }}
        />
        <button onClick={handleConnect} disabled={loading}>
          {loading ? '连接中...' : '连接'}
        </button>
      </div>
      {info && (
        <pre style={{ marginTop: 8, fontSize: 12, background: '#1a1a2e', padding: 8, borderRadius: 4, overflow: 'auto' }}>
          {JSON.stringify(info, null, 2)}
        </pre>
      )}
    </div>
  );
}
