const fs = require('fs');
const API_KEY = 'sk-ec59eca6015247f8a9488bdc30c973b9';
const BATCH_SIZE = 20;

async function transformOneBatch(batchEntries) {
  const input = JSON.stringify(Object.fromEntries(batchEntries), null, 1);
  const res = await fetch('https://api.deepseek.com/anthropic/v1/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-api-key': API_KEY, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({
      model: 'deepseek-v4-flash',
      max_tokens: 32000,
      messages: [{
        role: 'user',
        content: `转换以下事件为现代都市人生主题。
规则：
- 只改 event 文本（修仙/玄幻 → 现代都市）
- 保留 id, exclude, include, NoRandom, grade, effect 字段不变
- 文案真实生活化，不要夸张
- 输出 JSON（不要思考过程）

输入:
${input}

输出JSON：`
      }]
    })
  });
  const data = await res.json();
  const textBlock = data.content?.find(c => c.type === 'text');
  if (!textBlock) throw new Error('No text block');
  const text = textBlock.text;
  const m = text.match(/(\{[\s\S]*\})/);
  if (!m) throw new Error('No JSON in response');
  return JSON.parse(m[1]);
}

async function main() {
  const events = JSON.parse(fs.readFileSync('filler_events.json', 'utf-8'));
  const entries = Object.entries(events);
  const totalBatches = Math.ceil(entries.length / BATCH_SIZE);
  let allResults = {};

  for (let i = 0; i < entries.length; i += BATCH_SIZE) {
    const batch = entries.slice(i, i + BATCH_SIZE);
    const batchNum = Math.floor(i / BATCH_SIZE) + 1;
    process.stdout.write(`Batch ${batchNum}/${totalBatches}... `);
    try {
      const result = await transformOneBatch(batch);
      Object.assign(allResults, result);
      fs.writeFileSync('filler_done.json.progress', JSON.stringify(allResults, null, 1));
      process.stdout.write(`OK (${Object.keys(result).length} events)\n`);
    } catch (e) {
      process.stdout.write(`FAIL: ${e.message.slice(0, 100)}\n`);
    }
    await new Promise(r => setTimeout(r, 600));
  }

  fs.writeFileSync('filler_done.json', JSON.stringify(allResults, null, 1));
  console.log(`\nDone! Total: ${Object.keys(allResults).length}/${entries.length} events`);
}

main().catch(e => console.error('FATAL:', e.message));
