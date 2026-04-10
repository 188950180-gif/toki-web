export function startUpgradeCheck(client, currentCid, onNewVersion) {
  let stopped = false;
  let intervalId = null;

  const check = async () => {
    if (stopped || !currentCid) return;
    try {
      const data = await client.getFrontendCid();
      const latest = data?.cid;
      if (latest && latest !== currentCid) {
        onNewVersion(latest);
      }
    } catch {
      // 静默
    }
  };

  const firstTimer = setTimeout(() => {
    check();
    if (!stopped) {
      intervalId = setInterval(check, 5 * 60 * 1000);
    }
  }, 30000);

  return () => {
    stopped = true;
    clearTimeout(firstTimer);
    if (intervalId) clearInterval(intervalId);
  };
}
