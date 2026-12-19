const form = document.querySelector('#ask-form')
const button = form.querySelector('button')
const answer = document.querySelector('#answer')
const sources = document.querySelector('#sources')
const sourceList = document.querySelector('#source-list')

form.addEventListener('submit', async (event) => {
  // Stay on the page: by default, the browser would reload it.
  event.preventDefault()
  button.disabled = true
  sources.hidden = true
  answer.textContent = 'Searching the knowledge base...'

  try {
    const response = await fetch('/api/ask', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: form.question.value }),
    })
    const result = await response.json()
    // The server sends either an answer or an error.
    answer.textContent = result.answer ?? result.error
    showSources(result.sources ?? [])
  } catch {
    answer.textContent = 'The server is not responding. Is "npm start" still running?'
  } finally {
    button.disabled = false
  }
})

// Creates one block per source. A click on its title opens the passage.
function showSources(list) {
  sourceList.replaceChildren(
    ...list.map(({ number, title, text, source }) => {
      const details = document.createElement('details')
      const summary = document.createElement('summary')
      const passage = document.createElement('p')
      // textContent, never innerHTML: model output and documents are not trusted HTML.
      summary.textContent = `[${number}] ${title} (${source})`
      passage.textContent = text
      details.append(summary, passage)
      return details
    }),
  )
  sources.hidden = list.length === 0
}
