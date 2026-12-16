import { addServerHandler, extendRouteRules, getNitroVersion } from '@nuxt/kit'

type RouteHandler = Parameters<typeof addServerHandler>[0] & { route: string }

export const STOREFRONT_ROUTES = [
  '/api/cart',
  '/api/predictive-search',
  '/api/*/graphql.json',
  '/api/mcp',
  '/api/ucp/mcp',
  '/checkout',
  '/cart.js',
  '/cart.json',
  '/cart/*',
  '/*/cart.js',
  '/*/cart.json',
  '/*/cart/:path',
  '/buy/*',
  '/__shopify/api/collect',
  '/.well-known/ucp',
  '/.well-known/apple-developer-merchantid-domain-association',
  '/.well-known/shopify/fec/produce',
]

// Nitro v3 only accepts a `*` at the end of a route rule, while Nitro v2 drops an app's own `*` rule when a module adds
// a `:name` at the same segment, so a `*` within the pattern is only named on Nitro v3
export function toRouteRulePattern(route: string, nitroVersion = getNitroVersion()) {
  if (nitroVersion !== 3) return route

  let index = 0

  return route.replace(/\/\*(?=\/)/g, () => `/:_${index++}`)
}

export function keepUncached(route: string) {
  extendRouteRules(toRouteRulePattern(route), { cache: false, swr: false, isr: false }, { override: true })
}

export function addUncachedServerHandler(handler: RouteHandler) {
  addServerHandler(handler)

  keepUncached(handler.route)
}
