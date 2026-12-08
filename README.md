# theG's Cloud

https://theg1.github.io — [Fuwari](https://github.com/saicaca/fuwari) (Astro) 테마 기반 기술 블로그.

## 글 쓰기

`src/content/posts/<카테고리 폴더>/` 아래에 md 파일을 추가하고 main에 push하면 GitHub Actions가 자동으로 배포합니다.

```yaml
---
title: "글 제목"
published: 2026-12-08
description: ""
tags: ["Kubernetes"]
category: "Kubernetes"
draft: false
---
```

`draft: true`인 글은 배포되지 않습니다. `pnpm new-post <파일명>`으로 빈 글을 만들 수도 있습니다.

## 로컬 미리보기

```bash
corepack enable
pnpm install
pnpm dev        # http://localhost:4321
pnpm build && pnpm preview   # 검색(Pagefind)까지 확인
```
