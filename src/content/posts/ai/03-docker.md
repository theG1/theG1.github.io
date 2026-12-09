---
title: "[사내 스터디] Docker 설치"
published: 2025-10-23T00:03:00
description: ""
tags: ["AI", "개발환경"]
category: "AI"
draft: false
---
WSL2 를 설치한 큰 2가지 이유중 한 가지!

Docker를 윈도우 기반에서 동작시키기 위해서는 리눅스가 필수이며, WSL2 가 권장 됩니다.

1. Docker (WSL2 기반) —> WSL을 설치한 이유중 두 가지중 1가지!
2. Docker Desktop 설치 (자원 많이 먹으나 제약시 진행)([https://docs.docker.com/get-started/get-docker/](https://docs.docker.com/get-started/get-docker/))

Docker Desktop은 상대적으로 많은 리소스를 차지하며, 다른 서비스와 연계시에 다소 어려움이 생길수 있어, Docker를 권장함. (2번의 방법은 단순히 링크에 접속하여 다운받고 윈도우 앱 설치와 같이 동일하게 진행하면됨.)

> 1번이든 2번이든 모두 wsl2 기능이 권고됩니다. 2번 설치도 wsl2 없이 구동시 제약이 매우 많습니다.

## WSL에서 진행하는 작업 시작

1. apt 패키지 업데이트

```bash
sudo apt update -y
sudo apt upgrade -y
```

apt update

apt upgrade

1. Docker 설치 WSL2 기반

Docker 설치 전 필수 패키지 설치

```bash
sudo apt install -y apt-transport-https ca-certificates curl software-properties-common
```

필수 패키지 설치

**3. Docker GPG 키 & 저장소 추가**

에러 가능성 있음.

※인터넷을 wifi인 his_guest로 변경바랍니다.

```bash
curl -fsSL <https://download.docker.com/linux/ubuntu/gpg> | sudo gpg --dearmor -o /usr/share/keyrings/docker-archive-keyring.gpg
echo "deb [arch=amd64 signed-by=/usr/share/keyrings/docker-archive-keyring.gpg] <https://download.docker.com/linux/ubuntu> $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
```

**4. Docker 패키지 목록 업데이트**

```bash
sudo apt update -y
```

GPG Key & Docker 저장소 추가 후 패키지 목록 업데이트

**5. Docker 설치**

```bash
sudo apt install -y docker-ce docker-ce-cli containerd.io
```

Docker 설치

**6. User 계정에 Docker 권한 추가 (필수 작업 아님)**

**(wsl은 기본 root 계정이 아니라 사용자 계정이다. 따라서 일반 계정에서 docker를 사용하려면 docker group 권한을 추가해야 한다.)**

```bash
sudo usermod -aG docker $USER
```

**7. Docker 서비스 실행**

```bash
sudo service docker start
```

docker service 실행

**8. 현재 session 로그아웃하고 재연결하기 (wsl이라서 그냥 껐다 켜면 된다.)**

**9. Docker 실행 테스트 (User 계정)**

```bash
docker run hello-world
docker images
```

위와 같은 문구가 나오면 성공
