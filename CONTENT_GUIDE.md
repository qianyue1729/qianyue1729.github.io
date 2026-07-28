# 内容库使用指南

以后不需要修改网页程序。新增内容时，只需复制对应模板、填写文字，然后提交到 `master`；GitHub 会自动重新发布网站。

## 最简单的发布步骤

1. 打开仓库中的 `content/_templates`，选择对应模板。
2. 复制模板内容，在对应目录创建一个新的 `.md` 文件。
3. 文件名建议使用 `日期-英文或拼音短名.md`，例如 `2026-08-03-summer-rain.md`。
4. 把 `draft: true` 改成 `draft: false`，提交到 `master`。
5. 等待约一分钟，内容会自动出现在对应栏目；最新内容也会进入首页的“新近长出的内容”。

目录对应关系：

- `content/poems`：诗
- `content/essays`：随笔
- `content/photography`：摄影
- `content/movement`：训练记录
- `content/research`：研究方向与进展

## 摄影内容

先将照片上传到 `public/photos`，建议使用小写英文文件名，例如 `summer-rain-2026.jpg`。然后在摄影内容文件中填写：

```yaml
image: "/photos/summer-rain-2026.jpg"
```

单张照片建议控制在 2 MB 左右，网页加载会更快。

## 草稿与首页推荐

- `draft: true`：文件保存在仓库中，但不会显示在网站。
- `draft: false`：正式发布。
- `featured: true`：在首页排序时优先展示。

## 专题小径

如果一首诗、一篇随笔和一组照片属于同一个主题，可以在它们的信息区填写相同的专题名称和英文短名：

```yaml
topic: "梁父"
topicSlug: "liangfu"
```

网站会自动建立 `/topics/liangfu/` 专题页，把这些内容放在同一条阅读路径上。`topicSlug` 请使用小写英文或拼音，并保持同一专题完全一致。

不要在内容文件中保存密码、私人地址或其他敏感信息，因为这是公开仓库。
