const fs = require('fs');

async function run() {
  const res = await fetch("https://docs.google.com/document/d/1oht01ycFBMlfp4Oe9eI7MTZVYnYrMt9FUQHxeZlhxhw/export?format=txt");
  const text = await res.text();
  fs.writeFileSync('v4.txt', text);
  console.log("Done. Length:", text.length);
}
run();
