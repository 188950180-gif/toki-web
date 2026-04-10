// scripts/pinata-upload.mjs
import fs from 'fs';
import FormData from 'form-data';
import https from 'https';

const JWT = process.env.PINATA_JWT;
const file = 'dist.tar';
const baseUrl = 'https://api.pinata.cloud/pinning/pinFileToIPFS';

if (!JWT) {
  console.error('请先设置环境变量 PINATA_JWT');
  process.exit(1);
}

function httpsPost(url, formData) {
  return new Promise((resolve, reject) => {
    const headers = formData.getHeaders();
    headers['Authorization'] = 'Bearer ' + JWT;
    const req = https.request(
      url,
      { method: 'POST', headers: headers },
      (res) => {
        const chunks = [];
        res.on('data', (chunk) => chunks.push(chunk));
        res.on('end', () => {
          const body = Buffer.concat(chunks).toString('utf8');
          if (res.statusCode >= 400) {
            return reject(new Error('HTTP ' + res.statusCode + ' - ' + body));
          }
          resolve(JSON.parse(body));
        });
      },
    );
    req.on('error', reject);
    formData.pipe(req);
  });
}

async function main() {
  if (!fs.existsSync(file)) {
    console.error(file + ' 不存在，请先运行: tar -cf dist.tar -C dist .');
    process.exit(1);
  }

  const formData = new FormData();
  // 关键：contentType 必须是 application/x-tar，Pinata 才会自动解包成目录
  formData.append('file', fs.createReadStream(file), {
    filename: 'dist.tar',
    contentType: 'application/x-tar',
  });

  console.log('正在上传 ' + file + ' 到 Pinata...');
  const res = await httpsPost(baseUrl, formData);

  const cid = res.IpfsHash;
  if (!cid) {
    console.error('未拿到 CID，完整响应：');
    console.error(JSON.stringify(res, null, 2));
    process.exit(1);
  }

  console.log('上传成功！');
  console.log('CID = ' + cid);
  console.log('专用网关访问：');
  console.log('https://scarlet-hidden-cuckoo-658.mypinata.cloud/ipfs/' + cid + '/index.html');
  console.log('公共网关访问：');
  console.log('https://ipfs.io/ipfs/' + cid + '/index.html');
  console.log('https://dweb.link/ipfs/' + cid + '/index.html');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
