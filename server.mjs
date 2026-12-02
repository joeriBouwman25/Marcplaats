import 'dotenv/config'
import express from 'express'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const app = express()
const port = Number(process.env.PORT ?? 3001)
const apiBaseUrl = process.env.MARKTPLAATS_API_URL ?? 'https://api.marktplaats.nl'
const tokenUrl = process.env.MARKTPLAATS_TOKEN_URL
  ?? 'https://auth.marktplaats.nl/accounts/oauth/token'
const configuredAccessToken = process.env.MARKTPLAATS_ACCESS_TOKEN
const clientId = process.env.MARKTPLAATS_CLIENT_ID
const clientSecret = process.env.MARKTPLAATS_CLIENT_SECRET
const dirname = path.dirname(fileURLToPath(import.meta.url))

let tokenCache = null

const getAccessToken = async () => {
  if (configuredAccessToken) return configuredAccessToken

  if (!clientId || !clientSecret) {
    const error = new Error('Marktplaats API credentials ontbreken.')
    error.code = 'API_NOT_CONFIGURED'
    throw error
  }

  if (tokenCache && tokenCache.expiresAt > Date.now() + 60_000) {
    return tokenCache.accessToken
  }

  const tokenResponse = await fetch(tokenUrl, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      grant_type: 'client_credentials',
      client_id: clientId,
      client_secret: clientSecret,
    }),
  })
  const payload = await tokenResponse.json()

  if (!tokenResponse.ok || !payload.access_token) {
    const error = new Error('Marktplaats OAuth-token kon niet worden opgehaald.')
    error.code = 'OAUTH_FAILED'
    error.details = payload
    throw error
  }

  tokenCache = {
    accessToken: payload.access_token,
    expiresAt: Date.now() + Number(payload.expires_in ?? 86_400) * 1000,
  }

  return tokenCache.accessToken
}

const getApiHeaders = async () => {
  const accessToken = await getAccessToken()
  return {
    Accept: 'application/hal+json, application/json',
    Authorization: `Bearer ${accessToken}`,
  }
}

app.get('/api/listings', async (request, response) => {
  const query = String(request.query.q ?? 'fiets').trim().slice(0, 80) || 'fiets'
  const url = new URL('/v2/search', apiBaseUrl)
  url.searchParams.set('query', query)
  url.searchParams.set('withImages', 'true')
  url.searchParams.set('offset', '0')
  url.searchParams.set('limit', '12')
  url.searchParams.set('locale', 'nl-NL')

  try {
    const apiResponse = await fetch(url, { headers: await getApiHeaders() })
    const payload = await apiResponse.json()

    if (!apiResponse.ok) {
      response.status(apiResponse.status).json({
        error: 'Marktplaats kon de advertenties niet ophalen.',
        details: payload,
      })
      return
    }

    const results = payload?._embedded?.['mp:search-result'] ?? []
    const listings = results.map((item) => {
      const translation = item.translations?.find(({ locale }) => locale === 'nl-NL')
        ?? item.translations?.[0]
      const image = item._embedded?.['mp:advertisement-image']
      const websiteLink = item._links?.['mp:advertisement-website-link']?.href

      return {
        id: item.itemId,
        title: item.title ?? translation?.title ?? 'Advertentie',
        description: item.description ?? translation?.description ?? '',
        priceInCents: item.priceModel?.askingPrice ?? null,
        location: item.location?.cityName ?? item.location?.postcode ?? 'Nederland',
        seller: item.seller?.sellerName ?? 'Marktplaats-verkoper',
        url: websiteLink ?? `https://www.marktplaats.nl/v/${item.itemId}`,
        imageUrl: image?.mediaId ? `/api/images/${image.mediaId}` : null,
      }
    })

    response.json({ listings, source: 'marktplaats', totalCount: payload.totalCount ?? listings.length })
  } catch (error) {
    console.error('Marktplaats API request failed:', error)
    const isNotConfigured = error.code === 'API_NOT_CONFIGURED'
    response.status(isNotConfigured ? 503 : 502).json({
      error: isNotConfigured
        ? 'Marktplaats API is niet geconfigureerd.'
        : 'De verbinding met Marktplaats is mislukt.',
      code: error.code,
    })
  }
})

app.get('/api/images/:mediaId', async (request, response) => {
  if (!/^[a-zA-Z0-9-]+$/.test(request.params.mediaId)) {
    response.sendStatus(404)
    return
  }

  try {
    const imageResponse = await fetch(
      `${apiBaseUrl}/v2/images/${request.params.mediaId}/medium/blob`,
      { headers: await getApiHeaders() },
    )

    if (!imageResponse.ok || !imageResponse.body) {
      response.sendStatus(imageResponse.status)
      return
    }

    response.set('Content-Type', imageResponse.headers.get('content-type') ?? 'image/jpeg')
    response.set('Cache-Control', 'public, max-age=3600')
    const buffer = Buffer.from(await imageResponse.arrayBuffer())
    response.send(buffer)
  } catch (error) {
    console.error('Marktplaats image request failed:', error)
    response.sendStatus(502)
  }
})

app.use(express.static(path.join(dirname, 'dist')))
app.get('*splat', (_request, response) => {
  response.sendFile(path.join(dirname, 'dist', 'index.html'))
})

app.listen(port, () => {
  console.log(`Marcplaats server is beschikbaar op http://localhost:${port}`)
})
