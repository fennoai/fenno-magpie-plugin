import { getJSON } from './api.mjs'

const money = (amount) => '$' + amount.toFixed(2)

export async function readUsage(api, key, signal) {
  const { text } = api
  const data = await getJSON(api, '/v1/usage', key, signal)
  if (data.isValid === false || data.status === 'expired') {
    return { windows: [], signIn: 'expired', error: text.keyInactive }
  }
  if (!['quota_limited', 'unrestricted'].includes(data.mode)) throw new Error(text.invalidUsage)

  const windows = []
  function addLimit(name, amount, limit, resetsAt) {
    if (!Number.isFinite(limit) || limit <= 0 || !Number.isFinite(amount)) return
    windows.push({
      name, amount, limit, used: amount / limit * 100,
      display: money(amount) + ' / ' + money(limit),
      resetsAt,
    })
  }

  const result = {
    plan: data.planName || text.keyQuota,
    windows,
    signIn: 'kept',
    until: data.expires_at ?? data.subscription?.expires_at,
  }
  if (Number.isFinite(data.balance)) {
    // 钱包接口返回固定中文名称，订阅分组的自定义名称按原文显示。
    if (!data.planName || data.planName === '钱包余额') result.plan = text.wallet
    result.balance = money(data.balance)
    windows.push({ name: text.wallet, balance: data.balance, balanceText: result.balance })
  } else if (Number.isFinite(data.remaining) && data.remaining >= 0) {
    // 无上限订阅的 remaining 为 -1。
    result.balance = money(data.remaining)
  }
  addLimit(text.totalQuota, data.quota?.used, data.quota?.limit)
  for (const rate of data.rate_limits ?? []) {
    addLimit(rate.window, rate.used, rate.limit, rate.reset_at)
  }
  const sub = data.subscription
  if (sub) {
    addLimit(text.daily, sub.daily_usage_usd, sub.daily_limit_usd)
    addLimit(text.weekly, sub.weekly_usage_usd, sub.weekly_limit_usd)
    addLimit(text.monthly, sub.monthly_usage_usd, sub.monthly_limit_usd)
  }
  return result
}
