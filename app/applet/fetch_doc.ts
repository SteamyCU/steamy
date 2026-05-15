async function run() {
  const res = await fetch("https://docs.google.com/document/d/1WPQMvLVyXsZLBuMTGfh1DQz-6dAzImoprOfrX8QTzZU/export?format=txt");
  const text = await res.text();
  console.log(text);
}
run();
