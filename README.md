# 企业官网 + 培训报名系统

企业官网（首页 / 关于 / 联系）+ 培训子模块（详情 / 报名 / 微信支付），统一运营后台管理，内容在线修改无需重新部署。

## 技术栈

| 模块 | 说明 |
|------|------|
| `web/` | Vue 3 企业官网 + 培训 H5 |
| `admin/` | Vue 3 运营后台（官网 + 培训） |
| `server/` | Node.js + Express + JSON 文件存储 |

## 本地启动

```bash
cd c:\Users\Administrator\Documents\gzhdy
npm run install:all
npm run seed
npm run dev:server   # API  http://localhost:3000
npm run dev:web      # 官网 http://localhost:5173
npm run dev:admin    # 后台 http://localhost:5174
```

默认账号：`admin` / `admin123`，`editor` / `editor123`

## 访问地址

| 页面 | 地址 |
|------|------|
| 官网首页 | http://localhost:5173/ |
| 关于我们 | http://localhost:5173/about |
| 联系我们 | http://localhost:5173/contact |
| 培训详情 | http://localhost:5173/training |
| 运营后台 | http://localhost:5174 |

公众号推广培训页：`https://域名/training?from=menu`

## 后台菜单

- **官网管理**：站点设置、首页、关于、联系
- **培训管理**：培训详情、报名管理、支付配置
- **系统**：数据统计、用户管理

## 目录结构

```
gzhdy/
├── server/          # API + data/*.json
├── web/             # 企业官网 + 培训前台
├── admin/           # 运营后台
├── docs/
└── README.md
```

## 微信公众号接入

见 [docs/微信公众号接入说明.md](docs/微信公众号接入说明.md)（培训链接请改为 `/training`）
