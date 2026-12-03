export function getSiteOrigin() {
  const productionDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL
  if (productionDomain) return `https://${productionDomain}`

  const configuredURL = process.env.NEXT_PUBLIC_SERVER_URL
  if (configuredURL && !configuredURL.includes('localhost')) return configuredURL.replace(/\/$/, '')

  const deploymentURL = process.env.VERCEL_URL
  if (deploymentURL) return `https://${deploymentURL}`

  return configuredURL || 'http://localhost:3000'
}
