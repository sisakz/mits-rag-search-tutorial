import OpenAI from 'openai'

// The settings from your .env file.
const { LLM_BASE_URL, LLM_API_KEY, EMBED_MODEL, EMBED_BASE_URL, EMBED_API_KEY } = process.env
const { CHAT_MODEL, REASONING_EFFORT } = process.env

// Creates a client: the object that sends requests to one provider.
// maxRetries: waits and retries when the free tier answers "429 Too Many Requests"
const connect = (baseURL, apiKey) => new OpenAI({ baseURL, apiKey, maxRetries: 5 })

const client = connect(LLM_BASE_URL, LLM_API_KEY)
// Optional: embeddings can come from a second provider, with its own key.
const embedClient = EMBED_BASE_URL ? connect(EMBED_BASE_URL, EMBED_API_KEY) : client

// Turns one text into one vector (an array of numbers).
async function embed(input) {
  const response = await embedClient.embeddings.create({ model: EMBED_MODEL, input })
  return response.data[0].embedding
}

// The prefix tells the model whether the text is a document or a question.
export const embedDocument = ({ title, text }) => embed(`title: ${title} | text: ${text}`)
export const embedQuery = (question) => embed(`task: search result | query: ${question}`)

// Sends the instructions and the user message to the chat model, returns its text.
export async function chat(system, user) {
  const response = await client.chat.completions.create({
    model: CHAT_MODEL,
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: user },
    ],
    // Only sent if it is set in .env.
    ...(REASONING_EFFORT && { reasoning_effort: REASONING_EFFORT }),
  })
  return response.choices[0].message.content?.trim() ?? ''
}
