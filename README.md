# 未迟 · 纸上花园

`qianyue1729.github.io` 的静态个人主页，包含首页、诗、随笔、摄影、身体与研究页面。

## 更新内容

日常更新不需要修改网页程序。请阅读 [内容库使用指南](CONTENT_GUIDE.md)，从 `content/_templates` 复制模板并提交到 `master`；GitHub Actions 会自动发布。

## 本地运行

```bash
npm install
npm run dev
```

生产构建与检查：

```bash
npm run build
npm run typecheck
```

## 读者互动

- “摘下这一句”优先复制访客在正文中选中的文字，没有选中文字时使用内容摘要。
- “我的纸签”保存在访客当前设备的 `localStorage` 中，不要求登录。
- “留下一枚叶片”通过 CounterAPI 的公开计数接口按作品 slug 聚合；本地记录用于避免同一浏览器重复提交。计数属于轻量氛围反馈，不作为安全或统计依据。
