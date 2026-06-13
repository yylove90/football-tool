# Football Tool - 足球比赛分析工具

一个基于 Electron + Vue 3 + TypeScript 的足球比赛数据分析桌面应用。

## 功能特性

- **比赛数据** - 查看各大联赛近期比赛、比赛详情、统计数据
- **联赛积分榜** - 各联赛实时积分排名
- **射手榜** - 联赛射手排名
- **赛程日历** - 按日期查看比赛安排
- **收藏功能** - 收藏关注的球队
- **梦幻11人** - 自定义组建梦幻阵容，支持多种阵型
- **数据可视化** - 比赛数据图表分析
- **多语言支持** - 中文/English
- **深色模式** - 支持浅色/深色/跟随系统主题

## 技术栈

- **前端框架**: Vue 3 + TypeScript
- **UI 组件库**: Naive UI
- **状态管理**: Pinia
- **桌面框架**: Electron
- **构建工具**: Vite
- **包管理器**: pnpm

## 快速开始

### 环境要求

- Node.js >= 18
- pnpm >= 8

### 安装依赖

```bash
pnpm install
```

### 配置环境变量

复制 `.env.example` 为 `.env`，填入你的 API 密钥：

```bash
cp .env.example .env
```

编辑 `.env` 文件：

```
VITE_FOOTBALL_API_KEY=your_api_key_here
VITE_API_BASE_URL=https://api.football-data.org/v4
```

> 可以在 [football-data.org](https://www.football-data.org/client/register) 免费注册获取 API Key

### 启动开发服务器

```bash
pnpm dev
```

### 构建 Windows 安装包

```bash
pnpm build:win
```

构建完成后，安装包将输出到 `release` 目录。

## 项目结构

```
football-tool/
├── electron/           # Electron 主进程
│   ├── main.ts         # 主进程入口
│   └── preload.ts      # 预加载脚本
├── src/
│   ├── api/            # API 接口
│   ├── assets/         # 静态资源
│   ├── components/     # 公共组件
│   ├── layouts/        # 布局组件
│   ├── pages/          # 页面组件
│   ├── router/         # 路由配置
│   ├── stores/         # Pinia 状态管理
│   └── i18n/           # 国际化配置
├── public/             # 公共静态资源
├── .env.example        # 环境变量示例
├── vite.config.ts      # Vite 配置
└── package.json        # 项目配置
```

## 数据来源

- **football-data.org** - 联赛数据、比赛数据、球队数据
- **TheSportsDB** - 球员数据、教练数据

## 许可证

MIT License

## 作者

牙牙乐
