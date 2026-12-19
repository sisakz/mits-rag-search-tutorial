import { readdir, readFile } from 'node:fs/promises'
import { chunkMarkdown } from './chunk.js'
import { embedDocument } from './llm.js'
import { saveChunks } from './store.js'

const files = (await readdir('knowledge')).filter((name) => name.endsWith('.md'))
const rows = []

for (const file of files) {
  const chunks = chunkMarkdown(await readFile(`knowledge/${file}`, 'utf8'), file)
  // One request per chunk: gemini-embedding-2 merges a list of texts into ONE vector.
  for (const chunk of chunks) {
    // One row = source, title, text and the vector.
    rows.push({ ...chunk, vector: await embedDocument(chunk) })
  }
  console.log(`${file}: ${chunks.length} chunks`)
}

await saveChunks(rows)
console.log(`Saved ${rows.length} chunks, ${rows[0].vector.length} numbers per vector.`)
