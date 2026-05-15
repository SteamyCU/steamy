import fs from 'fs';
import https from 'https';

const url = 'https://docs.google.com/document/d/1xkao5IwVmgLbiwzXi6AVQ-5NnPQr3dk91QyugRwtxHg/export?format=html';

https.get(url, (res) => {
  if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
    https.get(res.headers.location, (res2) => {
      let data = '';
      res2.on('data', (chunk) => data += chunk);
      res2.on('end', () => fs.writeFileSync('doc_content.html', data));
    });
  } else {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => fs.writeFileSync('doc_content.html', data));
  }
});
