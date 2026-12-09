---
title: "[사내 교육용] 7장. 애플리케이션 업데이트 관리"
published: 2024-08-11T00:50:00
description: ""
tags: ["OpenShift", "DO180", "Kubernetes"]
category: "OpenShift"
draft: false
---
## 컨테이너 이미지 아이덴티티와 태그

- 목표:
    - 컨테이너 이미지 태그를 식별자 해시와 연관시키기
    - Kubernetes 노드의 포드와 컨테이너에서 컨테이너 이미지를 식별하기
- Kubernetes 이미지 태그:
    - 컨테이너 이미지의 전체 이름: `registry.access.redhat.com/ubi9/nginx-120:1-86`
        - 레지스트리 서버: `registry.access.redhat.com`
        - 네임스페이스: `ubi9`
        - 이름: `nginx-120`
        - 태그: `1-86`
    - 플로팅 태그 (예: `latest`, `1`)는 시간이 지나면서 다른 이미지 버전을 가리킬 수 있음
- 플로팅 태그의 문제점:
    - 개발자는 공지 없이 플로팅 태그를 다른 이미지 버전으로 재할당할 수 있음
    - OpenShift는 노드 재배치 또는 확장 시 다른 이미지 버전을 가져올 수 있음
- 정적 이미지 버전 선택:
    - 안정성을 위해 비플로팅 태그 또는 SHA 이미지 ID 사용
    - SHA ID 사용 예: `registry.access.redhat.com/ubi9/nginx-120@sha256:1be2006abd21735e7684eb4cc6eb62...`
- SHA 이미지 ID 사용:
    - SHA ID는 이미지 버전을 고유하게 식별하는 불변 문자열
    - `oc image info` 명령어를 사용하여 SHA 이미지 ID 조회
    
    ```bash
    oc image info --filter-by-os linux/amd64 registry.access.redhat.com/ubi9/nginx-120:1-86
    
    ```
    
- Image Pull 정책 선택:
    - `IfNotPresent`: 이미지가 노드(**Compute 노드**)에 이미 존재하는 경우, 레지스트리에서 다시 가져오지 않음
        - 이미지가 노드에 없을 경우에만 레지스트리에서 이미지를 다운로드
    - `Always`: 항상 레지스트리에서 이미지 업데이트를 확인하고 업데이트된 이미지 버전을 확인하고 가져옴
        - 레지스트리의 이미지와 비교하여 다르면 최신 이미지를 다운로드
    - `Never`: 이미지를 가져오지 않음; 이미 노드에 이미지가 존재해야 함
        - 노드에 이미지가 없으면 배포에 실패한다.
    
    ```yaml
    [user@host ~]$ **oc get deployment myapp -o yaml**
    apiVersion: apps/v1
    kind: Deployment
    ...output omitted...
      template:
        metadata:
          creationTimestamp: null
          labels:
            app: myapp
        spec:
          containers:
          - image: registry.access.redhat.com/ubi9/nginx-120:1-86
            **imagePullPolicy: IfNotPresent**
            name: nginx-120
    ...output omitted...
    ```
    
- 클러스터 노드에서 이미지 삭제:
    - OpenShift의 kubelet 프로세스는 디스크 공간이 부족할 때 사용되지 않는 이미지를 삭제함
        - **kubelet 가비지 컬렉터**:
        - kubelet은 각 Compute 노드에서 실행되는 Kubernetes 구성 요소이다
        - 가비지 컬렉터는 kubelet에 포함되어 주기적으로 디스크 공간을 관리한다
    - **디스크 사용량 모니터링**:
        - 가비지 컬렉터는 디스크 사용량이 85%를 초과하면 사용하지 않는 이미지를 삭제한다
        - 디스크 사용량이 80% 미만으로 떨어지면 삭제 작업을 중지
    - **사용되지 않는 이미지 제거**:
        - 가장 오래된 이미지부터 순차적으로 제거하여 디스크 공간을 확보
        - 현재 사용 중인 이미지는 제거되지 않는다
    - 이미지를 저장하는 파일 시스템을 확인하려면 `crictl imagefsinfo` 명령어 사용
    
    ```bash
    oc debug node/node-name
    chroot /host
    crictl imagefsinfo
    ```
    

## 애플리케이션 이미지 및 설정 업데이트

- 목표:
    - 배포 전략을 사용하여 최소 다운타임으로 애플리케이션 업데이트
- 배포 전략:
    - 롤링 업데이트 또는 블루-그린 배포를 사용하여 최소 다운타임 보장

## OpenShift 이미지 스트림을 통한 재현 가능한 배포

- 목표:
    - 이미지 스트림 및 짧은 이미지 이름을 사용하여 애플리케이션 배포의 재현성 보장
- 이미지 스트림의 이점:
    - 이미지 스트림은 이미지 버전 및 업데이트에 대한 엄격한 제어 제공
    - 배포에서 이미지에 대한 직접 참조를 피하기 위해 이미지 스트림 사용

## OpenShift 이미지 변경 트리거를 통한 자동 이미지 업데이트

- 목표:
    - Kubernetes 워크로드 리소스와 이미지 스트림을 사용하여 애플리케이션 포드의 자동 업데이트 보장
- 이미지 변경 트리거:
    - 새로운 이미지가 레지스트리에 푸시될 때 자동으로 배포 업데이트
    

## 실습: 애플리케이션 업데이트 관리

- 배운 개념을 적용하여 애플리케이션 업데이트 관리 실습

## 요약

- 주요 개념 요약:
    - 컨테이너 이미지 아이덴티티와 태그
    - 최소 다운타임을 위한 배포 전략
    - 이미지 스트림을 통한 재현 가능한 배포
    - 이미지 변경 트리거를 통한 자동 이미지 업데이트

## 개요

- 목표:
    - 코드 및 구성의 재현 가능한 애플리케이션 업데이트 및 롤백 관리
- 목표:
    - 컨테이너 이미지 태그를 식별자 해시와 연관시키기
    - Kubernetes 노드의 포드와 컨테이너에서 컨테이너 이미지를 식별하기
    - 최소 다운타임으로 애플리케이션 업데이트
    - 이미지 스트림을 사용하여 애플리케이션 배포의 재현성 보장
    - 이미지 스트림과 Kubernetes 워크로드 리소스를 사용하여 애플리케이션 포드의 자동 업데이트 보장

## 이해를 돕기 위한 예시

```yaml
# IfNotPresent로 설정된 이미지 풀 정책을 가진 배포 리소스
apiVersion: apps/v1
kind: Deployment
metadata:
  name: myapp
spec:
  replicas: 3
  template:
    metadata:
      labels:
        app: myapp
    spec:
      containers:
      - name: nginx
        image: registry.access.redhat.com/ubi9/nginx-120:1-86
        imagePullPolicy: IfNotPresent

```

```bash
# 특정 태그의 SHA 이미지 ID를 조회하는 명령어
oc image info --filter-by-os linux/amd64 registry.access.redhat.com/ubi9/nginx-120:1-86

```

```bash
# 노드를 디버그하고 이미지를 저장하는 파일 시스템을 확인하는 명령어
oc debug node/node-name
chroot /host
crictl imagefsinfo

```
