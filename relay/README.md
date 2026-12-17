# 币安 API 中继（Vercel Edge Function）

## 用途
Cloudflare Worker 的出口 IP 被币安 CloudFront 拉黑（403），此中继部署在 Vercel，
用 Vercel 的干净出口 IP 转发币安 API 请求，绕过封禁。

## 部署（Vercel）
1. 登录 https://vercel.com（GitHub 账号）
2. Add New → Project → Import 仓库 `wishpool-app/wishpool`
3. Root Directory 设为 `relay`
4. Framework Preset: Other，直接 Deploy
5. 得到域名如 `https://wishpool-relay.vercel.app`

## 接口
`GET/POST https://<域名>/api/proxy?url=<币安完整URL>`
- 支持域名白名单：fapi.binance.com / api.binance.com / data-api.binance.vision / api.gateio.ws
- 签名请求：把 X-MBX-APIKEY 放 header，签名参数在 url 里透传

## 在量化引擎里启用
给 quant-engine Worker 加环境变量 `BN_RELAY=https://<域名>` 即可自动走中继。
