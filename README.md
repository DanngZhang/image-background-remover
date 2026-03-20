# 🖼️ Image Background Remover

在线图片背景移除工具 - MVP 版本

## ✨ 功能

- 📁 图片上传（点击/拖拽）
- 🖌️ 背景自动移除
- 👀 前后对比预览
- 💾 一键下载 PNG

## 🛠️ 技术栈

- **前端**: Next.js 14 + React + TypeScript
- **样式**: Tailwind CSS
- **API**: remove.bg
- **部署**: Vercel / 任意 Node.js 托管

## 🚀 快速开始

### 1. 克隆项目

```bash
git clone https://github.com/DanngZhang/image-background-remover.git
cd image-background-remover
```

### 2. 安装依赖

```bash
npm install
```

### 3. 配置环境变量

```bash
cp .env.example .env.local
```

编辑 `.env.local`，填入你的 remove.bg API Key：

```
REMOVE_BG_API_KEY=your_api_key_here
```

获取 API Key: https://www.remove.bg/api

### 4. 启动开发服务器

```bash
npm run dev
```

打开 http://localhost:3000

### 5. 构建生产版本

```bash
npm run build
npm start
```

## 📦 部署

### Vercel（推荐）

```bash
npm i -g vercel
vercel
```

或连接 GitHub 仓库自动部署。

### 其他平台

支持任何 Node.js 托管平台：
- Railway
- Render
- 阿里云 Serverless

## 📄 许可证

MIT
