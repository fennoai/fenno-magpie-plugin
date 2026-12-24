import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const en = {
  invalidOrigin: 'Set FENNO_BASE_URL to an HTTPS URL or a local test server URL.',
  invalidKey: 'Paste one complete FennoAPI key.',
  signIn: 'Sign in to FennoAPI first.',
  originChanged: 'The FennoAPI server address changed. Sign in again for the new address.',
  wrongOrigin: 'The request URL does not match the configured FennoAPI server.',
  keyRejected: 'Your FennoAPI key is invalid, disabled, or expired. Sign in again.',
  keyInactive: 'Your FennoAPI key is no longer valid. Sign in again.',
  insufficientBalance: 'Your FennoAPI balance is too low. Add funds and try again.',
  noSubscription: 'This key’s group has no active subscription. Check your subscription status.',
  accessDenied: 'FennoAPI denied access. Check your key’s group, subscription, and IP restrictions.',
  rateLimited: 'You reached a FennoAPI request or usage limit. Check your usage or try again later.',
  requestFailed: (status) => `FennoAPI request failed (HTTP ${status}). Try again later.`,
  networkError: 'Could not reach FennoAPI. Check your connection and try again.',
  invalidResponse: 'FennoAPI returned an unrecognized response.',
  invalidModels: 'FennoAPI returned an invalid model list. Check the server address.',
  noModels: 'No chat models are available for this key. Check its group settings.',
  refreshFailed: 'Could not refresh the FennoAPI model list. Check your connection.',
  invalidUsage: 'Could not read FennoAPI usage data.',
  wallet: 'Wallet balance',
  keyQuota: 'Key quota',
  totalQuota: 'Total key quota',
  daily: 'Daily',
  weekly: 'Weekly',
  monthly: 'Monthly',
}

const zh = {
  invalidOrigin: 'FENNO_BASE_URL 需要填写 HTTPS 服务地址或本地测试地址。',
  invalidKey: '请粘贴一条完整的 FennoAPI 密钥。',
  signIn: '请先登录 FennoAPI。',
  originChanged: 'FennoAPI 服务地址已变更，请为新地址重新登录。',
  wrongOrigin: '请求地址与 FennoAPI 服务地址不匹配。',
  keyRejected: 'FennoAPI 密钥无效、已停用或已过期，请重新登录。',
  keyInactive: 'FennoAPI 密钥已失效，请重新登录。',
  insufficientBalance: 'FennoAPI 账户余额不足，请充值后重试。',
  noSubscription: '该密钥所属分组缺少有效订阅，请检查订阅状态。',
  accessDenied: 'FennoAPI 拒绝访问，请检查密钥分组、订阅和 IP 限制。',
  rateLimited: 'FennoAPI 已达到请求或额度上限，请检查用量或稍后重试。',
  requestFailed: (status) => `FennoAPI 请求失败（HTTP ${status}），请稍后重试。`,
  networkError: '连接 FennoAPI 失败，请检查网络后重试。',
  invalidResponse: 'FennoAPI 返回了无法识别的数据。',
  invalidModels: 'FennoAPI 模型列表格式异常，请检查服务地址。',
  noModels: '该密钥没有可用的对话模型，请检查分组设置。',
  refreshFailed: '无法刷新 FennoAPI 模型列表，请检查连接。',
  invalidUsage: '无法识别 FennoAPI 用量信息。',
  wallet: '钱包余额',
  keyQuota: '密钥额度',
  totalQuota: '密钥总额度',
  daily: '每日',
  weekly: '每周',
  monthly: '每月',
}

function systemLocale() {
  const { LC_ALL, LC_MESSAGES, LANG, LANGUAGE } = process.env
  const locale = [LC_ALL, LC_MESSAGES, LANG, LANGUAGE].find((value) => value && !/^(C|POSIX)(\.|$)/i.test(value))
  return locale || Intl.DateTimeFormat().resolvedOptions().locale
}

// Magpie 的错误和用量字段只接受字符串。它传入的是设置目录，OpenCode 传入的是项目目录。
export function messagesFor(input) {
  let locale
  if (input?.magpie && input.directory) {
    try {
      locale = JSON.parse(readFileSync(join(input.directory, 'settings.json'), 'utf8'))?.lang
    } catch {
      // 首次启动或保存设置期间可能读不到文件，按系统语言显示。
    }
  }
  if (!locale || locale === 'system') locale = systemLocale()
  return /^zh(?:$|[-_.:@])/i.test(locale) ? zh : en
}
