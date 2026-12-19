import { connect } from '@lancedb/lancedb'

// Vectors from different embedding models cannot be compared,
// so every model gets its own table, for example "chunks_gemini_embedding_2".
const TABLE = `chunks_${process.env.EMBED_MODEL.replace(/[^a-zA-Z0-9]/g, '_')}`

// Opens the database in the "data" folder. The folder is created if needed.
const db = await connect('data')

// Saves all chunks. "overwrite" replaces the table from the previous run.
export async function saveChunks(rows) {
  await db.createTable(TABLE, rows, { mode: 'overwrite' })
}

// Returns the chunks whose vectors are closest to the given vector.
export async function searchChunks(vector, limit = 4) {
  // listTables() gives the names one by one, Array.fromAsync collects them in an array.
  const tables = await Array.fromAsync(db.listTables())
  if (!tables.includes(TABLE)) {
    throw new Error('No index for this embedding model yet. Run "npm run ingest" first.')
  }
  const table = await db.openTable(TABLE)
  // "cosine" compares the direction of two vectors: 0 means the same direction.
  const rows = await table.vectorSearch(vector).distanceType('cosine').limit(limit).toArray()
  // Keep only the fields we need, without the long vector.
  return rows.map(({ source, title, text, _distance }) => ({
    source,
    title,
    text,
    distance: _distance,
  }))
}
