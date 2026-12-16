import { afterEach, describe, expect, it, vi } from 'vitest'

const addServerHandler = vi.fn()
const extendRouteRules = vi.fn()

let nitroVersion: number | undefined = 2

vi.mock('@nuxt/kit', () => ({ addServerHandler, extendRouteRules, getNitroVersion: () => nitroVersion }))

const { STOREFRONT_ROUTES, addUncachedServerHandler, keepUncached, toRouteRulePattern } = await import('#src/utils/routes')

afterEach(() => {
  nitroVersion = 2

  vi.clearAllMocks()
})

describe('addUncachedServerHandler', () => {
  it('registers the handler and keeps every route rule cache off it, even under a catch-all rule', () => {
    const handler = { method: 'post' as const, route: '/account/customer/api/:version/graphql', handler: './proxy' }

    addUncachedServerHandler(handler)

    expect(addServerHandler).toHaveBeenCalledExactlyOnceWith(handler)
    expect(extendRouteRules).toHaveBeenCalledExactlyOnceWith('/account/customer/api/:version/graphql', { cache: false, swr: false, isr: false }, { override: true })
  })
})

describe('toRouteRulePattern', () => {
  it.each([2, undefined])('keeps every route as it is on Nitro %s', (version) => {
    for (const route of [...STOREFRONT_ROUTES, '/*/cart/*']) {
      expect(toRouteRulePattern(route, version)).toBe(route)
    }
  })

  it.each([
    ['/*/cart/*', '/:_0/cart/*'],
    ['/*/cart/:path', '/:_0/cart/:path'],
    ['/*/cart.js', '/:_0/cart.js'],
    ['/api/*/graphql.json', '/api/:_0/graphql.json'],
    ['/*/a/*/b/**', '/:_0/a/:_1/b/**'],
    ['/cart/*', '/cart/*'],
    ['/buy/**', '/buy/**'],
    ['/checkout', '/checkout'],
  ])('names the inner wildcards of %s on Nitro v3', (route, pattern) => {
    expect(toRouteRulePattern(route, 3)).toBe(pattern)
  })

  it('leaves Nitro v3 no `*` before the end of a storefront route rule', () => {
    for (const route of STOREFRONT_ROUTES) {
      expect(toRouteRulePattern(route, 3)).not.toMatch(/\*(?!\*?$)/)
    }
  })
})

describe('keepUncached', () => {
  it('writes the route rule with named wildcards on Nitro v3', () => {
    nitroVersion = 3

    keepUncached('/*/cart.js')

    expect(extendRouteRules).toHaveBeenCalledExactlyOnceWith('/:_0/cart.js', { cache: false, swr: false, isr: false }, { override: true })
  })

  it('writes the route rule as it is on Nitro v2', () => {
    keepUncached('/*/cart.js')

    expect(extendRouteRules).toHaveBeenCalledExactlyOnceWith('/*/cart.js', { cache: false, swr: false, isr: false }, { override: true })
  })
})
