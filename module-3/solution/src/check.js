import { ask, NO_ANSWER } from './rag.js'

// expected: a text the answer must contain, or null if the system must refuse.
const cases = [
  { question: 'How much does the Student plan cost per month?', expected: '11' },
  { question: 'How much does the Laser Badge course cost?', expected: '22' },
  { question: 'What is the most I pay if I damage a borrowed tool?', expected: '80' },
  { question: 'How many people fit in the event room?', expected: '40' },
  { question: 'What is the capital of France?', expected: null },
  { question: 'What is the wifi password of the makerspace?', expected: null },
]

let passed = 0
for (const { question, expected } of cases) {
  const { answer } = await ask(question)
  const ok = expected === null ? answer === NO_ANSWER : answer !== NO_ANSWER && answer.includes(expected)
  if (ok) passed++
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${question}\n      ${answer}`)
}

console.log(`\n${passed}/${cases.length} passed`)
// Exit code 1 tells other tools that the check failed.
process.exitCode = passed === cases.length ? 0 : 1
