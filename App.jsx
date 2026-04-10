import { useState, useMemo, useEffect, useCallback } from 'react';
import { createNodeClient } from './lib/nodeClient';
import { startUpgradeCheck } from './lib/upgrade';
import NodeBar from './components/NodeBar';
import WalletPanel from './components/WalletPanel';

const BUILD_CID = import.meta.env.VITE_BUILD_CID || '';

export default function App() {
  const [nodeUrl, setNodeUrl] = useState('http://localhost:8080/api/v1');
  const [upgradeBanner, setUpgradeBanner] = useState(null);

  const client = useMemo(() => createNodeClient(nodeUrl), [nodeUrl]);

  const handleNewVersion = useCallback((latestCid) => {
    setUpgradeBanner(latestCid);
  }, []);

  useEffect(() => {
    const stop = startUpgradeCheck(client, BUILD_CID, handleNewVersion);
    return stop;
  }, [client, BUILD_CID, handleNewVersion]);

  const handleUpgrade = () => {
    if (upgradeBanner) {
      window.location.href = `https://ipfs.io/ipfs/${upgradeBanner}`;
    }
  };

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: 24, fontFamily: 'system-ui, sans-serif' }}>
      <h1 style={{ marginBottom: 4 }}>Toki</h1>
      <p style={{ color: '#888', marginBottom: 16 }}>
        去中心化前端 · 当前构建 CID: {BUILD_CID || '(本地开发)'}
      </p>

      {upgradeBanner && (
        <div style={{
          padding: '12px 16px', marginBottom: 16, borderRadius: 8,
          background: '#1e3a2f', border: '1px solid #4ade80', color: '#4ade80',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <span>检测到新版本 ({upgradeBanner.slice(0, 12)}...)</span>
          <button onClick={handleUpgrade} style={{ padding: '4px 16px', cursor: 'pointer' }}>
            立即升级
          </button>
        </div>
      )}

      <NodeBar nodeUrl={nodeUrl} onNodeChange={setNodeUrl} client={client} />

      <hr style={{ border: 'none', borderTop: '1px solid #333', margin: '16px 0' }} />

      <WalletPanel client={client} />
    </div>
  );
}
