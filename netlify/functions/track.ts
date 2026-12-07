// Netlify function: POST /api/track (anonymous play statistics)
import { blobStore } from '../../server/blobStore.ts'
import { handleTrack } from '../../server/stats.ts'

export default (req: Request): Promise<Response> => handleTrack(req, blobStore())
// Slows down anyone scripting fake runs. Generous, because a whole residence can share one address.
export const config = { path: '/api/track', rateLimit: { windowLimit: 120, windowSize: 60, aggregateBy: ['ip', 'domain'] } }
