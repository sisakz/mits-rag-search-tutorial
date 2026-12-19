import express from 'express'
import { ask } from './rag.js'

const app = express()
// Sends the files of the "public" folder to the browser.
app.use(express.static('public'))
// Turns incoming JSON into an object: req.body.
app.use(express.json())

// The page sends its question here.
app.post('/api/ask', async (req, res) => {
  const question = String(req.body?.question ?? '').trim()
  if (!question || question.length > 500) {
    return res.status(400).json({ error: 'Please enter a question of at most 500 characters.' })
  }
  try {
    res.json(await ask(question))
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Something went wrong. Check the server log.' })
  }
})

// 127.0.0.1: only this computer can open the page.
app.listen(3000, '127.0.0.1', (error) => {
  if (error) throw error
  console.log('Open http://localhost:3000')
})
