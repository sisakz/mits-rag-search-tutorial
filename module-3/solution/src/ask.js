import { ask } from './rag.js'

// Everything after the command is the question.
const { answer, sources } = await ask(process.argv.slice(2).join(' '))

console.log(`\n${answer}\n`)
for (const { number, title, source } of sources) {
  console.log(`[${number}] ${title}  (${source})`)
}
