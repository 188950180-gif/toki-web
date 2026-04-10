import { useState } from 'react';

export default function WalletPanel({ client }) {
  const [address, setAddress] = useState('');
  const [balance, setBalance] = useState(null);
  const [toAddr, setToAddr] = useState('');
  const [amount, setAmount] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCheckBalance = async () => {
    if (!address.trim()) return;
    setBalance(null);
    setStatus('');
    try {
      const data = await client.getBalance(address.trim());
      setBalance(data?.balance ?? '0');
    } catch {
      setStatus('查询余额失败');
    }
  };

  const handleSend = async () => {
    if (!address.trim() || !toAddr.trim() || !amount.trim()) return;
    setLoading(true);
    setStatus('发送中...');
    try {
      const res = await client.broadcastTx({
        from: address.trim(),
        to: toAddr.trim(),
        value: amount.trim(),
      });
      setStatus('交易已提交: ' + (res?.txid || ''));
      setToAddr('');
      setAmount('');
    } catch (e) {
      setStatus('失败: ' + (e?.response?.data?.message || e?.message || '未知错误'));
    }
    setLoading(false);
  };

  return (
    <div style={{ display: 'flex', gap: 24 }}>
      <div style={{ flex: 1 }}>
        <h3>余额查询</h3>
        <div style={{ display: 'flex', gap: 8 }}>
          <input
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="输入地址"
            style={{ flex: 1, padding: '4px 8px', fontFamily: 'monospace' }}
          />
          <button onClick={handleCheckBalance}>查询</button>
        </div>
        {balance !== null && (
          <p style={{ marginTop: 8, color: '#4ade80' }}>余额: {balance} TOKI</p>
        )}
      </div>
      <div style={{ flex: 1 }}>
        <h3>转账</h3>
        <input
          value={toAddr}
          onChange={(e) => setToAddr(e.target.value)}
          placeholder="接收地址"
          style={{ width: '100%', padding: '4px 8px', marginBottom: 8, fontFamily: 'monospace' }}
        />
        <input
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="金额"
          style={{ width: '100%', padding: '4px 8px', marginBottom: 8, fontFamily: 'monospace' }}
        />
        <button onClick={handleSend} disabled={loading}>
          {loading ? '发送中...' : '发送'}
        </button>
        {status && <p style={{ marginTop: 8, fontSize: 13 }}>{status}</p>}
      </div>
    </div>
  );
}
