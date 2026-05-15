import fs from 'fs';
async function fetchDocs() {
  const doc1 = await fetch('https://docs.google.com/document/d/16J0HoeEDp1_bK2i_nm8VUc243oI9kYCqzysxKIH7u88/export?format=txt').then(r => r.text());
  const doc2 = await fetch('https://docs.google.com/document/d/1obl8DfAhheejG0q_hfySzq3XOITkQsRNU2RGyd5KKDs/export?format=txt').then(r => r.text());
  
  fs.writeFileSync('doc1.txt', doc1);
  fs.writeFileSync('doc2.txt', doc2);
}
fetchDocs();
