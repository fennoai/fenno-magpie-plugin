# FennoAPI for Magpie 与 OpenCode

[English](README.md) · **简体中文**

[![npm version](https://img.shields.io/npm/v/fennoapi-magpie)](https://www.npmjs.com/package/fennoapi-magpie)
[![License](https://img.shields.io/github/license/fennoai/fenno-magpie-plugin)](https://github.com/fennoai/fenno-magpie-plugin/blob/main/LICENSE)
[![Magpie Plugin](https://img.shields.io/badge/Magpie-plugin-111827)](https://usemagpie.ai/docs/zh/plugins#overview)

在 [Magpie](https://usemagpie.ai/) 和 OpenCode 中使用 FennoAPI 密钥，自动加载当前账号可用的对话模型并按模型匹配接口协议，在 Magpie 中实时查看钱包余额、订阅额度与密钥限额。插件默认连接 `https://api.fenno.ai`。[创建或复制 FennoAPI 密钥](https://api.fenno.ai/keys?utm_source=magpie&utm_medium=oss&utm_campaign=fenno_magpie_plugin&utm_content=readme_zh)。

## 🚀 Fenno AI Coding 方案：按量约 1.5 折，订阅低至 0.68 折

每天都在用 Codex、Claude Code、Cline、OpenCode 写代码、跑 Agent？通过 Fenno 一个 API Key 接入前沿编程模型，内置长上下文提示缓存优化，让同样的预算跑更多任务。

- **一个 Key，三大平台 17 款编程模型全覆盖**。专属渠道池涵盖 OpenAI GPT-6.3 / 6.2 / 6.1 / 6 / 5.6 与 `codex-auto-review`、xAI Grok 4.7 / 4.6 / 4.5、DeepSeek V4 全系，插件自动匹配各模型协议。
- **个人订阅 USD 19.99 起，低至 0.68 折（最高省 93%）**。覆盖个人日常到团队重度 Agent：**Mini**（USD 19.99 / 30 天，含约 $200 月额度，**1.0 折**）、**Solo**（USD 47.99 / 约 $500 月额度，**0.96 折**）、**Studio**（USD 199.99 / 约 $2,800 月额度，**0.71 折**）、**Organization**（USD 499.99 / 约 $7,300 月额度，**0.68 折**）。默认不自动续费，主动开启连续包月/包季还可再省 **5%–10%**；套餐支持按未消耗额度比例退款。
- **按量充值约 1.5 折，余额永不过期**。不想受月度周期限制？普通余额充值按 **1 USD = $6.8 平台额度** 计费（折合 **1.47 折，约省 85%**），无周期上限，也可与订阅组合使用兜底突发用量。
- **邀请返利**。分享专属邀请链接给好友或团队成员，可享 **15%** 一级返利与 **5%** 二级[邀请返利](https://api.fenno.ai/coding-plan?tab=offers&utm_source=magpie&utm_medium=oss&utm_campaign=fenno_magpie_plugin&utm_content=readme_zh)。

| 模型平台 | 当前可用模型（17 款） | 渠道与缓存亮点 |
| --- | --- | --- |
| **OpenAI（10 款）** | `gpt-6.3-astra`、`gpt-6.2-astra`、`gpt-6.2-sol`、`gpt-6.1-sol`、`gpt-6.1-terra`、`gpt-6-astra`、`gpt-6-sol`、`gpt-5.6-sol`、`gpt-5.6-terra`、`codex-auto-review` | `coding-plan` 专属池；支持 30 分钟长上下文缓存，缓存读取低至输入价 5%–10% |
| **xAI Grok（4 款）** | `grok-4.7`、`grok-4.7-build-fast`、`grok-4.6`、`grok-4.5` | `coding-plan` 专属池；缓存写入免费 |
| **DeepSeek（3 款）** | `deepseek-v4-pro`、`deepseek-v4-flash`、`deepseek-v4-1-flash` | `deepseek` 专属池；缓存写入免费、缓存读取低至 2%，非工作日高峰享 1× 基准费率 |

**[查看 Coding 套餐 →](https://api.fenno.ai/coding-plan?utm_source=magpie&utm_medium=oss&utm_campaign=fenno_magpie_plugin&utm_content=readme_zh)**　｜　**[按量充值余额 →](https://api.fenno.ai/register?redirect=%2Fpurchase%3Ftab%3Drecharge&utm_source=magpie&utm_medium=oss&utm_campaign=fenno_magpie_plugin&utm_content=readme_zh)**　｜　**[获取 API 密钥 →](https://api.fenno.ai/keys?utm_source=magpie&utm_medium=oss&utm_campaign=fenno_magpie_plugin&utm_content=readme_zh)**

<sub>折扣按相对 `1 USD = $1` 平台额度的名义基准折算；DeepSeek 渠道在工作日高峰时段（北京时间 09:00–12:00、14:00–18:00）按 2× 计费；实际支持模型、费率及退款规则以官网控制台当前在售方案为准。</sub>

[在 Magpie 中使用](#在-magpie-中使用) · [用量与多账号](#用量与多账号) · [从 GitHub 或本地安装](#从-github-或本地目录安装) · [在 OpenCode 中使用](#在-opencode-中使用)

## 在 Magpie 中使用

从 npm 安装插件并登录，按提示粘贴你的 FennoAPI 密钥。

```sh
magpie plugin add npm:fennoapi-magpie
magpie plugin login fennoapi
```

刷新模型列表，查看当前密钥可访问的模型。

```sh
magpie provider models fennoapi
```

在 Magpie 的模型选择器中，从 **FennoAPI** 下选择模型并分配给 Codex、Claude Code 等客户端即可使用。

在 macOS 上，如果仅安装了桌面版应用，可将上述命令中的 `magpie` 替换为 `/Applications/magpie.app/Contents/MacOS/magpie`。

如果所使用的 npm 镜像在 Magpie 安全公告检查时返回 404，可先运行 `magpie plugin registry https://registry.npmjs.org/` 后重试安装，完成后再运行 `magpie plugin registry default` 恢复默认源设置。

### 用量与多账号

- 在 Magpie 中打开 **用量（Usage）** 页面或运行 `magpie quota fennoapi`，即可查看钱包余额、订阅额度或密钥限额，具体展示项取决于当前密钥的计费方式。
- 如需添加多个密钥，再次运行 `magpie plugin login fennoapi` 即可。Magpie 会独立保存每个账号，插件会分别加载各密钥对应的可用模型。
- 如果登录提示没有可用对话模型，请前往 [API 密钥页面](https://api.fenno.ai/keys?utm_source=magpie&utm_medium=oss&utm_campaign=fenno_magpie_plugin&utm_content=readme_zh) 检查密钥所属分组、订阅状态和模型权限。

当 Magpie 界面语言设为中文时，插件的错误提示和用量标签自动显示中文，其他语言显示英文。切换语言后刷新**用量**页面即可生效。自定义套餐名称按 FennoAPI 中的配置原样展示。

### 从 GitHub 或本地目录安装

从 GitHub 安装可执行以下命令，随后按上述步骤登录并刷新模型列表：

```sh
magpie plugin add github:fennoai/fenno-magpie-plugin
```

如需本地安装，请克隆仓库或解压源码压缩包，在包含 `package.json` 的目录中运行 `magpie plugin add .`，然后登录并刷新模型列表。Magpie 会直接从该目录加载插件，请勿移动或删除该目录。

## 在 OpenCode 中使用

克隆插件仓库：

```sh
git clone https://github.com/fennoai/fenno-magpie-plugin.git
```

按你的 OpenCode 版本，将对应条目添加到 `opencode.json` 的 `plugin` 数组中。请将示例路径替换为本地仓库的绝对路径，并保留已有插件配置。错误提示会跟随系统语言显示。

### OpenCode 2.x

在配置中指向插件根目录：

```json
{
  "plugin": ["file:///absolute/path/fenno-magpie-plugin"]
}
```

运行以下命令并按提示粘贴 FennoAPI 密钥；也可以在启动 OpenCode 前设置环境变量 `FENNO_API_KEY`。

```sh
opencode auth login fennoapi --method key
```

运行 `opencode models`，即可看到以 `fennoapi/` 开头的可用模型 ID。

### OpenCode 1.x

在配置中指向 `index.mjs` 入口文件：

```json
{
  "plugin": ["file:///absolute/path/fenno-magpie-plugin/index.mjs"]
}
```

在启动 OpenCode 的环境中设置 `FENNO_API_KEY`，随后运行 `opencode models fennoapi` 查看可用模型。更换密钥后需重启 OpenCode。
