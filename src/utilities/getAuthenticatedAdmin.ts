import configPromise from '@payload-config'
import { getPayload } from 'payload'

export async function getAuthenticatedAdmin(request: Request) {
  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers: request.headers })

  if (!user || user.collection !== 'users') return null

  return { payload, user }
}
