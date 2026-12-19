import { connect } from '@lancedb/lancedb'

// Vectors from different embedding models cannot be compared,
// so every model gets its own table.
const TABLE = `chunks_${process.env.EMBED_MODEL.replace(/[^a-zA-Z0-9]/g, '_')}`

const db = await connect('data')

export async function saveChunks(rows) {
  await db.createTable(TABLE, rows, { mode: 'overwrite' })
}

export async function searchChunks(vector, limit = 4) {
  const tables = await db.tableNames()
  if (!tables.includes(TABLE)) {
    throw new Error('No index for this embedding model yet. Run "npm run ingest" first.')
  }
  const table = await db.openTable(TABLE)
  const rows = await table.vectorSearch(vector).distanceType('cosine').limit(limit).toArray()
  return rows.map(({ source, title, text, _distance }) => ({
    source,
    title,
    text,
    distance: _distance,
  }))
}
