import axios from 'axios';

export function createNodeClient(nodeUrl) {
  const http = axios.create({
    baseURL: nodeUrl,
    timeout: 10000,
  });

  return {
    async getNodeInfo() {
      const { data } = await http.get('/node/info');
      return data;
    },
    async getBalance(address) {
      const { data } = await http.get(`/account/${address}`);
      return data;
    },
    async broadcastTx(signedTx) {
      const { data } = await http.post('/transaction/broadcast', signedTx);
      return data;
    },
    async getFrontendCid() {
      const { data } = await http.get('/web/frontend_cid');
      return data;
    },
  };
}
