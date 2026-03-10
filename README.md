# 五子棋 H5 游戏项目

一个基于 TypeScript + Vite 开发的五子棋游戏项目。

## 功能特性

- 15x15 标准棋盘
- 黑方先手
- 自动判断五连胜负
- 支持悔棋功能
- 响应式设计，支持移动端
- 完整的单元测试

## 技术栈

- TypeScript
- Vite
- Vitest (单元测试)
- Canvas API

## 项目结构

```
five-game-h5/
├── src/
│   ├── core/           # 核心游戏逻辑
│   │   └── GameState.ts
│   ├── ui/             # UI相关
│   │   ├── BoardRenderer.ts
│   │   └── GameController.ts
│   ├── __tests__/      # 单元测试
│   │   └── GameState.test.ts
│   ├── main.ts         # 入口文件
│   └── style.css       # 样式文件
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── vitest.config.ts
```

## 开发指南

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

### 构建项目

```bash
# 生产环境构建
npm run build

# 开发环境构建
npm run build:dev
```

### 运行测试

```bash
# 运行所有测试
npm test

# 监听模式
npm run test:watch

# 测试UI界面
npm run test:ui
```

### 类型检查

```bash
npm run type-check
```

## 游戏规则

1. 黑方先手，双方轮流落子
2. 在横、竖、斜任意方向形成五连即获胜
3. 可以使用悔棋功能撤销上一步
4. 棋盘填满且无人获胜则为平局

## 开发规范

本项目遵循 CLAUDE.md 中定义的开发约束规范：

- 使用 ES 模块语法
- 优先使用解构导入
- 所有代码包含中文注释
- 完成代码后运行类型检查
- 优先运行单个测试而非完整测试套件
