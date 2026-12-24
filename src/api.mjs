export const ID = 'fennoapi'
export const NAME = 'FennoAPI'
export const SITE = 'https://api.fenno.ai'

const FORWARDED_HEADERS = [
  'accept', 'content-type', 'content-encoding', 'user-agent', 'x-app', 'x-client-request-id',
  'anthropic-version', 'anthropic-beta', 'openai-beta', 'originator', 'session_id', 'conversation_id',
]

export function apiOrigin(text) {
  const address = process.env.FENNO_BASE_URL?.trim() || SITE
  if (!URL.canParse(address)) throw new Error(text.invalidOrigin)
  const url = new URL(address)
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
  if ((url.protocol !== 'https:' && !(local && url.protocol === 'http:')) ||
      url.username || url.password || url.search || url.hash || !/^\/(v1\/?)?$/.test(url.pathname)) {
    throw new Error(text.invalidOrigin)
  }
  return url.origin
}

export function validateKey(value, text) {
  if (typeof value !== 'string' || !/^[!-~]+$/.test(value.trim())) {
    return text.invalidKey
  }
}

function responseError(status, code, text) {
  if (status === 401 || code === 'API_KEY_EXPIRED') {
    return Object.assign(new Error(text.keyRejected), { signIn: 'expired' })
  }
  if (code === 'INSUFFICIENT_BALANCE') return new Error(text.insufficientBalance)
  if (code === 'SUBSCRIPTION_NOT_FOUND') return new Error(text.noSubscription)
  if (status === 403) return new Error(text.accessDenied)
  if (status === 429) return new Error(text.rateLimited)
  return new Error(text.requestFailed(status))
}

export async function getJSON({ origin, text }, path, key, signal) {
  const problem = validateKey(key, text)
  if (problem) throw new Error(problem)
  const timeout = AbortSignal.timeout(10000)
  let response
  try {
    response = await fetch(origin + path, {
      headers: { authorization: 'Bearer ' + key.trim(), accept: 'application/json' },
      redirect: 'error',
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    })
  } catch {
    signal?.throwIfAborted()
    throw new Error(text.networkError)
  }
  const data = await response.json().catch(() => null)
  signal?.throwIfAborted()
  // 只使用已知错误码，避免把代理返回的原文或请求头显示在登录窗口。
  if (!response.ok) throw responseError(response.status, data?.code ?? data?.error?.code, text)
  if (!data || typeof data !== 'object') throw new Error(text.invalidResponse)
  return data
}

// Magpie 在同一个账号下可能交替调用四种协议。按本次请求选取认证头，原样传递请求体和响应流。
export function createFetch({ origin, text }, key) {
  return async (input, init) => {
    const request = new Request(input, init)
    const url = new URL(request.url)
    if (url.origin !== origin) throw new Error(text.wrongOrigin)

    const google = /^\/v1(?:beta)?\/models\//.test(url.pathname)
    const anthropic = url.pathname.startsWith('/v1/messages')
    if (google) url.pathname = url.pathname.replace(/^\/v1\//, '/v1beta/')
    for (const param of [...url.searchParams.keys()]) {
      if (/^(key|api_key|access_token)$/i.test(param)) url.searchParams.delete(param)
    }

    const headers = new Headers()
    for (const name of FORWARDED_HEADERS) {
      const value = request.headers.get(name)
      if (value) headers.set(name, value)
    }
    if (google) headers.set('x-goog-api-key', key)
    else if (anthropic) headers.set('x-api-key', key)
    else headers.set('authorization', 'Bearer ' + key)

    return fetch(url, {
      method: request.method,
      headers,
      body: request.body,
      duplex: 'half',
      signal: request.signal,
      redirect: 'error',
    })
  }
}
