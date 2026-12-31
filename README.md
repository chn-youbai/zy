# 知屿 · 物理电学实验室

从原版知屿 V0.3 迁移而来，保留五个交互式电学模块、分步推演、作答与历史记录。
Cloudflare Workers + D1 独立运行，不依赖 ChatGPT 登录，也不与其他站点共用数据库。

## 使用
打开 https://zy.cenjing.workers.dev 。浏览器自动生成随机的个人同步密钥。
在「设备同步」复制密钥，另一台设备输入同一个密钥即可恢复进度。
密钥是访问学习档案的凭据，请自行妥善保管，不要公开；丢失密钥将无法恢复对应档案。
服务器仅保存其 SHA-256 摘要用于区分档案；源码中没有密钥或学习记录。
教学页面可公开访问，学习历史需持有对应密钥。旧 ChatGPT Site 的数据保持原样，未自动迁移。
`previous.html` 保留旧版教学原型作为参考。

## 本地开发和部署
Node.js 22+；安装 Wrangler（`npm install -D wrangler`）并通过 Cloudflare 官方登录。
- `npm test` 验证 API、身份隔离与教学页面。
- `npx wrangler d1 migrations apply zy-study --local` 本地建表。
- `npx wrangler dev` 本地预览。
- `npx wrangler deploy` 更新现有 Worker。首次部署到另一账户时先创建独立 D1，替换 wrangler.jsonc 中 ID，并运行远程迁移。
已部署数据库通过幂等 SQL 初始化；迁移文件可安全执行并记录迁移版本。
