---
seo:
  title: 'Create your Shopify store with Nuxt'
  description: Easily integrate and use Shopify in your Nuxt app.
---

::product-marquee
::

::u-page-hero
#title
[Nuxt]{.text-primary} Shopify

#description
Plug & play Shopify integration for Nuxt

#links
  :::u-button
  ---
  size: xl
  to: /getting-started/introduction
  trailing-icon: i-lucide-arrow-right
  ---
  Get started
  :::

  :::u-button
  ---
  color: neutral
  icon: i-lucide-shopping-bag
  size: xl
  target: _blank
  to: https://shop-template.nuxt.dev
  variant: subtle
  ---
  View Demo Store
  :::
::

::component-hero
---
title: Minimal API for your Storefront
---

#component
::product-image
---
handle: zip-hoodie
sizes: xs:545px sm:545px md:545px lg:392px xl:392px
class: w-full aspect-square
---
::

#component-title
ProductImage.vue

#default
  :::code-tree{default-value="app/components/ProductImage.vue"}
  ```vue [app/components/ProductImage.vue]
  <script setup lang="ts">
  const props = defineProps<{
    handle: string
  }>()

  const { data } = await useStorefrontData(`#graphql
    query GetProduct($handle: String!) {
      product(handle: $handle) {
        featuredImage {
          url
        }
      }
    }
  `, {
    variables: props,
  })
  </script>

  <template>
    <img :src="data?.product?.featuredImage?.url" />
  </template>
  ```

  ```ts [nuxt.config.ts]
  export default defineNuxtConfig({
    modules: ['@nuxtjs/shopify'],

    shopify: {
      name: 'store-name',

      clients: {
        storefront: {
          publicAccessToken: 'public-access-token',
          apiVersion: '2026-10',
        },
      },
    },
  })
  ```

  ```json [package.json]
  {
    "name": "nuxt-shopify-store",
    "private": true,
    "type": "module",
    "scripts": {
      "dev": "nuxt dev",
      "build": "nuxt build",
      "generate": "nuxt generate",
      "preview": "nuxt preview"
    },
    "dependencies": {
      "@nuxtjs/shopify": "latest",
      "@shopify/hydrogen": "^2026.10.3",
      "nuxt": "latest"
    }
  }
  ```
  :::
::

::component-hero
---
title: Customer Account API without the hassle
---

#component
::customer-account
::

#component-title
CustomerAccount.vue

#default
  :::code-tree{default-value="app/components/account/CustomerAccount.vue"}
  ```vue [app/components/account/CustomerAccount.vue]
  <script setup lang="ts">
  const { isLoggedIn, logout } = useCustomerAccountSession()

  const { data } = await useCustomerAccountData(`#graphql
    query GetCustomer {
      customer {
        firstName
        lastName
      }
    }
  `)
  </script>

  <template>
    <div v-if="data">
      <h1>
        Welcome, {{ data.customer.firstName }} {{ data.customer.lastName }}!
      </h1>

      <NuxtLink to="/account/orders">
        View Orders
      </NuxtLink>

      <NuxtLink to="/account/settings/address">
        Edit Address
      </NuxtLink>

      <button
        type="button"
        @click="logout()"
      >
        Log out
      </button>
    </div>
  </template>
  ```

  ```ts [nuxt.config.ts]
  export default defineNuxtConfig({
    modules: [
      '@nuxtjs/shopify',
    ],

    shopify: {
      name: 'store-name',

      i18n: {
        defaultLocale: {
          country: 'US',
          language: 'EN',
        },
      },

      clients: {
        customerAccount: {
          apiVersion: '2026-10',
          clientId: 'your-client-id',
        },
      },
    },
  })
  ```

  ```json [package.json]
  {
    "name": "nuxt-shopify-store",
    "private": true,
    "type": "module",
    "scripts": {
      "dev": "nuxt dev",
      "build": "nuxt build",
      "generate": "nuxt generate",
      "preview": "nuxt preview"
    },
    "dependencies": {
      "@nuxtjs/shopify": "latest",
      "@shopify/hydrogen": "^2026.10.3",
      "nuxt": "latest"
    }
  }
  ```
  :::

  Customers can only log in on an HTTPS domain other than `localhost`, see [local development](/essentials/customer-account#local-development).
::

::component-hero
---
title: Easy integration with the Admin API
---

#component
::markets
::

#component-title
Markets.vue

#default 
  :::code-tree{default-value="server/api/admin/markets.ts"}
  ```vue [app/components/Markets.vue]
  <script setup lang="ts">
  const { data } = await useFetch('/api/admin/markets')
  </script>

  <template>
    <div class="flex flex-col gap-4">
      <article v-for="market in data" :key="market.name">
        {{ market.name }}
      </article>
    </div>
  </template>
  ```

  ```ts [server/api/admin/markets.ts]
  export default defineEventHandler(async (event) => {
    const admin = useAdmin(event)

    const { data } = await admin.request(`#graphql
      query GetMarkets {
        markets(first: 4) {
          nodes {
            ...MarketFields
          }
        }
      }
    `)

    return flattenConnection(data?.markets)
  })
  ```

  ```ts [graphql/admin/market.ts]
  export const MARKET_FRAGMENT = `#graphql
    fragment MarketFields on Market {
      name
      webPresences(first: 10) {
        nodes {
          rootUrls {
            locale
            url
          }
        }
      }
    }
  `
  ```

  ```ts [nuxt.config.ts]
  export default defineNuxtConfig({
    modules: ['@nuxtjs/shopify'],

    shopify: {
      name: 'store-name',

      clients: {
        admin: {
          apiVersion: '2026-10',
          clientId: 'your-app-client-id',
          clientSecret: 'your-app-client-secret',
        },
      },
    },
  })
  ```

  ```json [package.json]
  {
    "name": "nuxt-shopify-store",
    "private": true,
    "type": "module",
    "scripts": {
      "dev": "nuxt dev",
      "build": "nuxt build",
      "generate": "nuxt generate",
      "preview": "nuxt preview"
    },
    "dependencies": {
      "@nuxtjs/shopify": "latest",
      "@shopify/hydrogen": "^2026.10.3",
      "nuxt": "latest"
    }
  }
  ```
  :::
::

::u-page-section
#title
Build your Shopify store with Nuxt

#features
  :::u-page-feature
  ---
  icon: i-simple-icons-nuxt
  target: _blank
  to: https://nuxt.com
  ---
  #title
  Module for [Nuxt]{.text-primary}
  
  #description
  Optimized for the most famous Vue framework. Nuxt Shopify gives you everything you need to build fast, performant, and SEO-friendly shops.
  :::

  :::u-page-feature
  ---
  icon: i-lucide-store
  to: /essentials/storefront
  ---
  #title
  Full [Storefront API]{.text-primary} Support
  
  #description
  Access products, collections, customers, and more with the Shopify Storefront API. Perfect for building custom shopping experiences.
  :::

  :::u-page-feature
  ---
  icon: i-lucide-user
  to: /essentials/customer-account
  ---
  #title
  Easy [Customer Account API]{.text-primary} Integration

  #description
  Built-in authentication flow and access management for the Shopify Customer Account API. Zero-boilerplate customer data and sessions.
  :::

  :::u-page-feature
  ---
  icon: i-lucide-shield
  to: /essentials/admin
  ---
  #title
  Secure [Admin API]{.text-primary} Access

  #description
  Manage orders, inventory, and other store data securely with the Shopify Admin API. Ideal for building custom admin dashboards and tools.
  :::

  :::u-page-feature
  ---
  icon: i-lucide-wand-sparkles
  to: /going-further/codegen
  ---
  #title
  Zero-config [Code Generation]{.text-primary}

  #description
  Generates and hot-reloads TypeScript types from your GraphQL operations, for reliable typing and autocompletion. No setup required.
  :::

  :::u-page-feature
  ---
  icon: i-lucide-bug
  to: /essentials/error-handling
  ---
  #title
  Robust [Error Handling]{.text-primary}

  #description
  Use built-in error handling utilities to manage and respond to API errors gracefully. Third-party logging-compatible.
  :::

  :::u-page-feature
  ---
  icon: i-lucide-puzzle
  to: /getting-started/usage#fragments
  ---
  #title
  Fragment [Injection and Deduplication]{.text-primary} 

  #description
  Define reusable GraphQL fragments and have them automatically injected into your queries, no explicit imports needed.
  :::

  :::u-page-feature
  ---
  icon: i-lucide-between-horizontal-start
  to: /going-further/hooks
  ---
  #title
  Extendable [Lifecycle Hooks]{.text-primary}

  #description
  Customize and extend the module's behavior with lifecycle hooks. Add custom logic at various stages of API interaction.
  :::

  :::u-page-feature
  ---
  icon: i-lucide-chart-line
  to: /essentials/analytics
  ---
  #title
  Built-in [Shopify Analytics]{.text-primary}

  #description
  Send headless analytics to Shopify with drop-in view components and a typed event bus. Consent-aware out of the box via the Customer Privacy API.
  :::

  :::u-page-feature
  ---
  icon: i-lucide-rabbit
  to: /essentials/caching
  ---
  #title
  Customizable [Request Caching]{.text-primary}

  #description
  Cache API responses on the client and during server-side rendering with configurable cache presets. One request option, both layers covered.
  :::

  :::u-page-feature
  ---
  icon: i-lucide-fishing-hook
  to: /going-further/webhooks
  ---
  #title
  Easy [Webhook Subscriptions]{.text-primary}

  #description
  Subscribe to Shopify webhooks from your config and receive them with automatic HMAC validation. Includes a CLI to manage subscriptions.
  :::

  :::u-page-feature
  ---
  icon: i-lucide-app-window
  to: /going-further/explorer
  ---
  #title
  Integrated [GraphQL Explorer]{.text-primary}

  #description
  Explore your store's APIs with a built-in GraphQL explorer for every configured client. Available instantly in development mode.
  :::
::
