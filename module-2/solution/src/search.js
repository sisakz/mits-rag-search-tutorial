import { embedQuery } from './llm.js'
import { searchChunks } from './store.js'

// Everything after the command is the question.
const question = process.argv.slice(2).join(' ')
const results = await searchChunks(await embedQuery(question))

for (const { distance, title, source } of results) {
  console.log(`${distance.toFixed(3)}  ${title}  (${source})`)
}
