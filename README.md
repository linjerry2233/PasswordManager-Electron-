# 密码管理器 (Password Vault)

一个安全的本地桌面密码管理器，使用 Electron + React + TypeScript 构建。

## 功能特性

- 🔐 本地加密存储密码
- 🚀 现代化的用户界面
- 💾 安全的数据管理
- 🎨 使用 Tailwind CSS 打造美观界面

## 技术栈

- **Electron** - 跨平台桌面应用框架
- **React 18** - 用户界面库
- **TypeScript** - 类型安全的 JavaScript
- **Vite** - 快速的构建工具
- **Tailwind CSS** - 实用优先的 CSS 框架
- **Framer Motion** - 动画库
- **Lucide React** - 图标库

## 安装与运行

### 开发环境

```bash
# 安装依赖
npm install

# 开发模式运行
npm run dev

# 启动 Electron 应用
npm start
```

### 构建应用

```bash
# 构建前端
npm run build

# 打包应用（不打包成安装包）
npm run pack

# 构建 Windows 安装包
npm run dist:win
```

## 项目结构

```
PasswordMnagement2/
├── src/                 # 源代码
│   ├── App.tsx         # 主应用组件
│   ├── CryptoService.ts # 加密服务
│   ├── Dashboard.tsx   # 仪表盘
│   ├── LoginScreen.tsx # 登录界面
│   └── main.tsx        # 入口文件
├── main.js             # Electron 主进程
├── preload.js          # 预加载脚本
├── index.html          # HTML 模板
└── package.json        # 项目配置
```

## 发布版本

发布版本可以在 GitHub Releases 页面下载：
- Windows 64位: `密码管理器-v1.0.0-win64.zip`

## 许可证

本项目仅供学习和个人使用。

## 作者

linljerry

## 版本历史

- v1.0.0 - 初始版本发布
