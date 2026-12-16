import { beforeEach, describe, expect, it, vi } from 'vitest'

import { createLoggerStub } from '#test/helpers/logger'
import { createSetupNuxt, resolver } from '#test/helpers/nuxt'

const { info, warn } = vi.hoisted(() => ({ info: vi.fn(), warn: vi.fn() }))

vi.mock('@nuxt/kit', () => ({
  addImports: vi.fn(),
  addNitroPlugin: vi.fn(),
  addPlugin: vi.fn(),
  addRouteMiddleware: vi.fn(),
  addServerHandler: vi.fn(),
  addServerImports: vi.fn(),
  extendRouteRules: vi.fn(),
  getNitroVersion: () => 2,
}))

vi.mock('#src/utils/log', () => ({ useLogger: () => createLoggerStub({ info, warn }) }))

const {
  default: setupCustomerAccountClient,
  registerCustomerAccountRoutes,
  registerCustomerAccountSession,
  warnInsecureCustomerAccountDevServer,
} = await import('#src/setup/clients/customer-account')
const { addImports, addRouteMiddleware, addServerHandler } = await import('@nuxt/kit')
const { configObjectSchema } = await import('#src/schemas')

const customerAccount = { clientId: 'client', proxy: true, tokenStorage: false }

beforeEach(() => {
  vi.clearAllMocks()
})

describe('setupCustomerAccountClient', () => {
  it.each([
    ['when there is no storefront client to look the shop\'s default locale up with', {}],
    ['when the default locale is only the empty placeholder declared for environment variables', { i18n: configObjectSchema.parse({ name: 'shop', i18n: { defaultLocale: { country: '', language: '' } } }).i18n }],
  ])('asks for a default locale %s', (_, i18n) => {
    setupCustomerAccountClient(createSetupNuxt() as never, { clients: { customerAccount }, ...i18n, analytics: false } as never, resolver as never)

    expect(warn).toHaveBeenCalledWith(expect.stringContaining('Set `i18n.defaultLocale`'))
  })

  it('stays quiet with a default locale configured, or with a storefront client', () => {
    setupCustomerAccountClient(createSetupNuxt() as never, { clients: { customerAccount }, i18n: { defaultLocale: { country: 'US', language: 'EN' } }, analytics: false } as never, resolver as never)
    setupCustomerAccountClient(createSetupNuxt() as never, { clients: { customerAccount, storefront: {} }, analytics: false } as never, resolver as never)

    expect(warn).not.toHaveBeenCalledWith(expect.stringContaining('Set `i18n.defaultLocale`'))
  })

  it('registers everything without a client id, since it can still arrive at runtime, and only says so in development', () => {
    const disabled = { ...customerAccount, clientId: '' }
    const nuxt = { ...createSetupNuxt(), options: { ...createSetupNuxt().options, dev: true } }

    setupCustomerAccountClient(nuxt as never, { clients: { customerAccount: disabled }, analytics: false } as never, resolver as never)

    expect(addImports).toHaveBeenCalledWith([expect.objectContaining({ name: 'useCustomerAccountSession' })])
    expect(addRouteMiddleware).toHaveBeenCalledWith(expect.objectContaining({ name: 'shopify:customer-account' }))
    expect(addServerHandler).toHaveBeenCalledWith(expect.objectContaining({ route: '/account/session' }))
    expect(nuxt.hook).not.toHaveBeenCalledWith('listen', expect.anything())
    expect(warn).not.toHaveBeenCalled()
    expect(info).toHaveBeenCalledExactlyOnceWith(expect.stringContaining('`NUXT_SHOPIFY_CLIENTS_CUSTOMER_ACCOUNT_CLIENT_ID`'))
  })
})

describe('registerCustomerAccountRoutes', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('serves the session and the customer account proxy next to Hydrogen\'s account routes', () => {
    registerCustomerAccountRoutes({ clientId: 'client', proxy: true } as never, resolver as never)

    expect(addServerHandler).toHaveBeenCalledTimes(2)
    expect(addServerHandler).toHaveBeenCalledWith({
      method: 'get',
      route: '/account/session',
      handler: './runtime/server/api/customer-account/session',
    })
    expect(addServerHandler).toHaveBeenCalledWith({
      method: 'post',
      route: '/account/customer/api/:version/graphql',
      handler: './runtime/server/api/customer-account/proxy',
    })
  })

  it('serves no proxy when it is turned off', () => {
    registerCustomerAccountRoutes({ clientId: 'client', proxy: false } as never, resolver as never)

    expect(addServerHandler).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ route: '/account/session' }))
  })
})

describe('registerCustomerAccountSession', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('registers the route middleware under the name pages put in definePageMeta', () => {
    registerCustomerAccountSession(resolver as never)

    expect(addRouteMiddleware).toHaveBeenCalledExactlyOnceWith({
      name: 'shopify:customer-account',
      path: './runtime/middleware/customer-account',
      global: false,
    })
  })
})

describe('warnInsecureCustomerAccountDevServer', () => {
  type Listener = { url?: string }

  function createNuxt({ dev = true, url = 'http://localhost:4123' } = {}) {
    const hooks: Record<string, Array<(...args: never[]) => unknown>> = {}

    return {
      options: { dev, devServer: { url } },

      hook(name: string, handler: (...args: never[]) => unknown) {
        (hooks[name] ??= []).push(handler)
      },

      async callHook(name: string, ...args: unknown[]) {
        for (const handler of hooks[name] ?? []) await handler(...args as never[])
      },
    }
  }

  async function listen(nuxt: ReturnType<typeof createNuxt>, listener: Listener) {
    await nuxt.callHook('listen', undefined, listener)
  }

  beforeEach(() => {
    warn.mockClear()
  })

  it.each([
    'http://localhost:3311/',
    'https://localhost:3311/',
    'https://127.0.0.1:3311/',
    'https://[::1]:3311/',
  ])('warns once the dev server listens on %s, where Shopify can\'t sign customers in', async (url) => {
    const nuxt = createNuxt()

    warnInsecureCustomerAccountDevServer(nuxt as never)

    await listen(nuxt, { url })

    expect(warn).toHaveBeenCalledOnce()
    expect(warn).toHaveBeenCalledWith(expect.stringContaining(url))
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('localHttps'))
  })

  it('stays quiet for a dev server on an https host other than localhost', async () => {
    const nuxt = createNuxt()

    warnInsecureCustomerAccountDevServer(nuxt as never)

    await listen(nuxt, { url: 'https://local.tryhydrogen.dev:5173/' })

    expect(warn).not.toHaveBeenCalled()
  })

  it('checks the configured dev server url when the listener reports none', async () => {
    const nuxt = createNuxt({ url: 'http://localhost:4123' })

    warnInsecureCustomerAccountDevServer(nuxt as never)

    await listen(nuxt, {})

    expect(warn).toHaveBeenCalledExactlyOnceWith(expect.stringContaining('http://localhost:4123'))
  })

  it('stays quiet before the dev server is listening', () => {
    warnInsecureCustomerAccountDevServer(createNuxt() as never)

    expect(warn).not.toHaveBeenCalled()
  })

  it('does nothing outside dev', async () => {
    const nuxt = createNuxt({ dev: false })

    warnInsecureCustomerAccountDevServer(nuxt as never)

    await listen(nuxt, { url: 'http://localhost:3311/' })

    expect(warn).not.toHaveBeenCalled()
  })
})
