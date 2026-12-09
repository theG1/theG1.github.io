---
title: "[사내 스터디] NVM 설치"
published: 2025-10-23T00:04:00
description: ""
tags: ["AI", "개발환경"]
category: "AI"
draft: false
---
WSL(Linux) 에 설치

> path 꼬임 현상 방지를 위해 리눅스에 node와 NPM 설치

```bash
# nvm 설치
curl -o- <https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh> | bash

```

```bash
# 쉘 재로딩(zsh)
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh"
[ -s "$NVM_DIR/bash_completion" ] && . "$NVM_DIR/bash_completion"
```

```bash
# 최신 LTS 설치/기본 지정/사용
nvm install --lts
nvm alias default 'lts/*'
nvm use default

```

버전 확인

```bash
node -v     # v18+ 또는 v20+면 정상
npm -v
which node  # ~/.nvm/... 경로여야 함
which npm   # ~/.nvm/... 경로여야 함

```

Windows 버전 (Path 오류로 비권장)

아래 경로로 이동해서 Windows용 nvm설치 파일을 다운로드 한다. nvm-setup.zip 파일을 다운로드 한다. [https://github.com/coreybutler/nvm-windows/releases](https://github.com/coreybutler/nvm-windows/releases)

![(위 링크에서 스크롤좀 내리면 나온다)](https://blog.kakaocdn.net/dna/cxt9fy/btrtU8XsK4b/AAAAAAAAAAAAAAAAAAAAAKq7A-zkta1IvC5-_6ir6MG8NsRa8B-WnS4pQQMVCiU5/img.png?credential=yqXZFxpELC7KVnFOS48ylbz2pIh7yKj8&expires=1761922799&allow_ip=&allow_referer=&signature=05F9LTrJrU6KmccodhxLMKrQfAs%3D)

(위 링크에서 스크롤좀 내리면 나온다)

압축을 풀면 폴더 내부에 nvm-setup.exe 파일이 나온다. 해당 파일을 실행시키면 nvm이 설치가 된다.   윈도우 터미널에서 아래 명령어를 입력하면 설치된 NVM의 버전을 확인 할 수 있다.

```bash
nvm version
nvm -v
```
