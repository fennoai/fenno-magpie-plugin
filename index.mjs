import { apiOrigin, createFetch, ID, NAME, SITE, validateKey } from './src/api.mjs'
import { messagesFor } from './src/i18n.mjs'
import { listModels, magpieModel } from './src/models.mjs'
import { readUsage } from './src/usage.mjs'

function accountKey(auth, { origin, text }) {
  const key = auth == null ? process.env.FENNO_API_KEY : auth.key
  if (validateKey(key, text)) throw new Error(text.signIn)
  if (auth?.metadata?.origin && auth.metadata.origin !== origin) {
    throw new Error(text.originChanged)
  }
  return key.trim()
}

// OpenCode 1.x 在注册自定义 provider 之前调用 models 钩子，需在 config 阶段生成模型表。
async function configureOpenCode(cfg, api) {
  const key = process.env.FENNO_API_KEY?.trim()
  if (!key || cfg.provider?.[ID]) return
  let models
  try {
    models = await listModels(api, key)
  } catch (error) {
    console.warn(error.message)
    return
  }
  cfg.provider ??= {}
  cfg.provider[ID] = {
    name: NAME,
    env: ['FENNO_API_KEY'],
    options: { fetch: createFetch(api, key) },
    models: Object.fromEntries(models.map((model) => [model.id, {
      name: model.name,
      provider: { api: model.url, npm: '@ai-sdk/' + model.protocol },
      limit: model.limit,
      attachment: model.vision,
      reasoning: model.reasoning,
      modalities: { input: model.vision ? ['text', 'image'] : ['text'], output: ['text'] },
      options: model.protocol === 'openai' ? { store: false } : {},
    }])),
  }
}

export async function FennoAPIPlugin(input) {
  const text = messagesFor(input)
  const origin = apiOrigin(text)
  if (input?.client && !input.magpie) {
    return { config: (cfg) => configureOpenCode(cfg, { origin, text }) }
  }

  // Magpie 的插件进程可跨越语言切换，每次操作使用当时的界面语言。
  const currentApi = () => ({ origin, text: messagesFor(input) })
  return {
    async config(cfg) {
      cfg.provider ??= {}
      cfg.provider[ID] = {
        name: NAME,
        npm: '@ai-sdk/openai-compatible',
        api: origin + '/v1',
        env: ['FENNO_API_KEY'],
        passthrough: true,
        models: {},
        ...cfg.provider[ID],
      }
    },
    provider: {
      id: ID,
      async models(provider, { auth, signal } = {}) {
        if (!auth && !process.env.FENNO_API_KEY) return provider.models
        const api = currentApi()
        const models = await listModels(api, accountKey(auth, api), signal)
        return Object.fromEntries(models.map((model) => [model.id, magpieModel(model)]))
      },
    },
    auth: {
      provider: ID,
      keysUrl: SITE + '/keys',
      methods: [{
        type: 'api',
        label: 'API Key',
        labels: { zh: 'API 密钥' },
        prompts: [{
          type: 'password',
          key: 'apiKey',
          message: 'Paste your FennoAPI key',
          messages: { zh: '粘贴 FennoAPI 密钥' },
          validate: (value) => validateKey(value, messagesFor(input)),
        }],
        async authorize(inputs, { signal } = {}) {
          const api = currentApi()
          const key = inputs?.apiKey
          try {
            const models = await listModels(api, key, signal)
            if (!models.length) return { type: 'failed', error: api.text.noModels }
            return { type: 'success', key: key.trim(), metadata: { origin } }
          } catch (error) {
            return { type: 'failed', error: error.message }
          }
        },
      }],
      async loader(getAuth) {
        const api = currentApi()
        const key = accountKey(await getAuth(), api)
        return { apiKey: key, fetch: createFetch(api, key) }
      },
      async usage(getAuth, _provider, { signal } = {}) {
        try {
          const api = currentApi()
          return await readUsage(api, accountKey(await getAuth(), api), signal)
        } catch (error) {
          return { windows: [], error: error.message, signIn: error.signIn ?? 'kept' }
        }
      },
    },
  }
}
