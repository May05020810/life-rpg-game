// Usage: node transform_chunk.js <input.json> <output.json>
const fs = require('fs');
const inputFile = process.argv[2];
const outputFile = process.argv[3];
if (!inputFile || !outputFile) { console.error('Usage: node transform_chunk.js input.json output.json'); process.exit(1); }

const API_KEY = 'sk-ec59eca6015247f8a9488bdc30c973b9';
const BATCH_SIZE = 12;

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
        content: `转换以下游戏事件为现代都市人生主题。
规则：
- 保留 id, effect, exclude, include, branch, NoRandom, grade 不变
- 只改 event 和 postEvent 文本
- 修仙→现代都市（出生/上学/考试/工作/租房/996/买房/婚恋/健康/过劳/抑郁/养老）
- 文案真实扎心
- 有 LIF:-1 的改为合理都市死因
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
  const events = JSON.parse(fs.readFileSync(inputFile, 'utf-8'));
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
      fs.writeFileSync(outputFile + '.progress', JSON.stringify(allResults, null, 1));
      process.stdout.write(`OK (${Object.keys(result).length} events)\n`);
    } catch (e) {
      process.stdout.write(`FAIL: ${e.message.slice(0, 100)}\n`);
    }
    await new Promise(r => setTimeout(r, 800));
  }

  fs.writeFileSync(outputFile, JSON.stringify(allResults, null, 1));
  console.log(`\nDone! Total: ${Object.keys(allResults).length}/${entries.length} events`);
}

main().catch(e => console.error('FATAL:', e.message));
