import fs from 'fs';
async function run() {
  const res = await fetch("https://docs.google.com/document/d/1oht01ycFBMlfp4Oe9eI7MTZVYnYrMt9FUQHxeZlhxhw/export?format=txt");
  const text = await res.text();
  fs.writeFileSync('doc3.txt', text);
}
run();
