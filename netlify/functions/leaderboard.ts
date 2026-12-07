// Netlify function: GET /api/leaderboard (public campus totals only)
import { blobStore } from '../../server/blobStore.ts'
import { handleLeaderboard } from '../../server/stats.ts'

export default (req: Request): Promise<Response> => handleLeaderboard(req, blobStore())
export const config = { path: '/api/leaderboard' }
