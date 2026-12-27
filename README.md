# CFOP 3D Studio

面向三阶魔方 **CFOP** 方法的交互式 Web 应用，内置完整标准公式检索库（**F2L 41 / OLL 57 / PLL 21**，共 119 案例）与基于 Three.js 四元数驱动的实时 3D 魔方演示器。

## 功能特性

- **完整 CFOP 公式库**：涵盖 F2L 41、OLL 57、PLL 21 全部标准案例与主流备选公式，支持按阶段、形状分组、学习进度与关键字检索。
- **实时 3D 四元数演示器**：基于 Three.js 26 块圆角几何建模，独立 `pivot` 四元数插值旋转并执行 $SO(3, \mathbb{Z})$ 正交对齐，彻底杜绝万向节死锁与浮点漂移。
- **交互时间轴与状态机**：显式 `IDLE | PLAYING | PAUSED | STEPPING` 状态机防连点竞态，支持点击任意公式 Token 跳转中间态、单步进退、0.25x–3.0x 倍速调节与镜像视角。
- **纯函数 54 面置换群内核**：严格遵循 Singmaster 记号规范（外层、双层、切片 `M/E/S`、整体旋转 `x/y/z`），附带 Vitest 全量代数校验与自定义公式沙盒解析。
- **本地学习进度持久化**：按案例标记“未学 / 学习中 / 已掌握”，数据保存在访客浏览器 `localStorage` 中。

## 本地开发

```bash
npm install
npm run dev
```

## 构建与校验

```bash
npm run typecheck
npm test
npm run build
```

## GitHub Pages 部署

本仓库已配置 `.github/workflows/deploy.yml`：推送至 `main` 分支后，在 GitHub 仓库的 **Settings → Pages → Build and deployment → Source** 中选择 **GitHub Actions** 即可自动构建并发布。
