# 跳跃视界 · Arc 一级页壳

只用 [Arc UI](https://uiarc.dev) 原生 foundation，不接 HeroUI。侧栏仅一级页，方便逐个确认要不要重构。

## 本地预览

```bash
cd uiarc
npm install
npm run dev
```

打开 http://127.0.0.1:5173

## 一级页

首页、影视、短视频、转绘、画布、剧本、资产、空间、团队、学院。

每页可标记：要重构 / 先不动。状态存在浏览器 `localStorage`（`uiarc-refactor-status`）。首页有确认看板。

## 安装更多 Arc 组件

```bash
npx shadcn@latest add @uiarc/<id> --yes
```

## 第三方组件

- 主题选择器 `src/components/ui/theme-selector.tsx` 来自 [Rare UI](https://rareui.com)，© 2026 Swami Malode，许可条款见文件头。
