import { promises as fs } from 'fs'
import path from 'path'

/* Saves the quote board (order + highlighted spans) next to the film's research files,
 * so the edit can be cut straight from it. Local development only. */
const FILE = path.join(process.cwd(), '..', 'west-film', 'research', 'board-state.json')

export async function GET() {
  try {
    return new Response(await fs.readFile(FILE, 'utf8'), { headers: { 'content-type': 'application/json' } })
  } catch {
    return Response.json(null)
  }
}

export async function POST(req: Request) {
  const body = await req.json()
  await fs.mkdir(path.dirname(FILE), { recursive: true })
  await fs.writeFile(FILE, JSON.stringify({ ...body, savedAt: new Date().toISOString() }, null, 1))
  return Response.json({ ok: true })
}
