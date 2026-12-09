---
title: "[사내 교육용] 7-7. 이미지 변경 트리거"
published: 2024-08-11T00:53:00
description: ""
tags: ["OpenShift", "DO180", "Kubernetes"]
category: "OpenShift"
draft: false
---
# OpenShift 이미지 변경 트리거를 통한 자동 이미지 업데이트

## 목표

- 이미지 스트림을 사용하여 애플리케이션 파드를 자동으로 업데이트하도록 Kubernetes 워크로드 리소스를 구성한다.

## 트리거를 사용하여 이미지 관리

- 이미지 스트림 태그는 소스 컨테이너 이미지의 SHA ID를 기록한다. 이는 이미지 스트림 태그가 불변의 이미지를 가리킨다는 의미이다.
- 새로운 버전의 소스 이미지가 사용 가능해지면 이미지 스트림 태그를 업데이트하여 새 이미지로 변경할 수 있다.
- 이미지 스트림 태그가 변경되더라도, 이를 사용하는 Deployment 객체는 자동으로 롤아웃되지 않는다. 자동 롤아웃을 위해서는 Deployment 객체를 이미지 트리거로 구성해야 한다.
- 이미지 스트림 태그를 새 이미지 버전으로 업데이트했는데 이 버전이 예상대로 작동하지 않으면 이미지 스트림 태그를 이전 버전으로 되돌릴 수 있다. 이미지 트리거가 구성된 Deployment 객체는 자동으로 이전 이미지로 롤백된다.

## Deployment를 위한 이미지 트리거 구성

이미지 트리거를 구성하기 전에 다음을 확인해야 한다:

1. Deployment 객체가 컨테이너에 대해 이미지 스트림 태그를 사용하고 있다.
2. 이미지 스트림 객체가 Deployment 객체와 동일한 프로젝트에 생성되어 있다.
3. `oc set image-lookup` 명령어를 사용하여 이미지 스트림 객체에서 로컬 조회 정책이 활성화되어 있다.
4. Deployment 객체가 소스 레지스트리의 전체 이미지 이름이 아닌 이미지 스트림 태그 이름을 참조한다. 예를 들어 `keycloak:20`과 같이 참조한다.

### 이미지 트리거를 구성하는 단계

1. **컨테이너 이름 검색**:
    
    ```bash
    oc get deployment mykeycloak -o wide
    ```
    

이 명령어는 Deployment 객체의 컨테이너 이름을 식별하는 데 사용된다.

1. **이미지 트리거 구성**:
    
    ```bash
    oc set triggers deployment/mykeycloak --from-image keycloak:20 --containers keycloak
    
    ```
    
    이 명령어는 `mykeycloak` Deployment 객체 내 `keycloak` 컨테이너에 대해 `keycloak:20` 이미지 스트림 태그를 감시하도록 이미지 트리거를 설정한다.
    
2. **이미지 트리거 구성 보기**:
    
    ```bash
    oc get deployment mykeycloak -o jsonpath='{.metadata.annotations.image\\.openshift\\.io/triggers}' | jq .
    
    ```
    
    이 명령어는 `image.openshift.io/triggers` 주석에 저장된 트리거 구성을 가져와서 포맷한다.
    
3. **트리거 비활성화 및 활성화**:
    - 구성 트리거 비활성화:
        
        ```bash
        oc rollout pause deployment/mykeycloak
        
        ```
        
    - 구성 트리거 재활성화:
        
        ```bash
        oc rollout resume deployment/mykeycloak
        
        ```
        
    - 이미지 트리거 비활성화:
        
        ```bash
        oc set triggers deployment/mykeycloak --manual --from-image keycloak:20 --containers keycloak
        
        ```
        
    - 이미지 트리거 재활성화:
        
        ```bash
        oc set triggers deployment/mykeycloak --auto --from-image keycloak:20 --containers keycloak
        
        ```
        
    - 모든 트리거 제거:
        
        ```bash
        oc set triggers deployment/mykeycloak --remove-all
        
        ```
        

## Deployment 롤아웃

- 이미지 트리거가 있는 Deployment 객체는 이미지 스트림 태그가 변경될 때 자동으로 롤아웃된다.
- 이미지 스트림 태그는 `oc tag` 명령어의 `-scheduled` 옵션을 사용하여 주기적으로 새로 고침되도록 구성할 수 있다.

## Deployment 롤백

- Deployment를 롤백하려면 이미지 스트림 태그를 이전 버전으로 되돌린다.
- 이는 OpenShift가 이미지 스트림 태그가 다시 가리키는 이전 이미지로 Deployment 객체를 롤아웃하도록 트리거한다.

## 이미지 스트림 태그 관리

### 이미지 스트림 태그 생성 및 업데이트

- **이미지 스트림 태그 생성**:
    
    ```bash
    oc create istag keycloak:20.0.2 --from-image quay.io/keycloak/keycloak:20.0.2
    
    ```
    
    이 명령어는 `keycloak:20.0.2` 이미지 스트림 태그를 생성한다.
    
- **이미지 가져오기**:
    
    ```bash
    oc import-image keycloak:20.0.2 --from quay.io/keycloak/keycloak:20.0.2 --confirm
    
    ```
    
    이 명령어는 지정된 소스에서 이미지를 가져오고 `keycloak:20.0.2` 이미지 스트림 태그를 생성한다.
    
- **이미지 태그 지정**:
    
    ```bash
    oc tag quay.io/keycloak/keycloak:20.0.2 keycloak:20.0.2
    
    ```
    
    이 명령어는 소스에서 `keycloak:20.0.2` 이미지 스트림 태그로 이미지를 태그한다.
    

### 이미지 스트림 태그 별칭 만들기

- **별칭 생성**:
    
    ```bash
    oc tag --alias keycloak:20.0.2 keycloak:20
    
    ```
    
    이 명령어는 `keycloak:20.0.2` 태그에 대한 별칭으로 `keycloak:20` 이미지 스트림 태그를 생성한다.
    
- **이미지 스트림 설명 예시**:
    
    ```bash
    oc describe is keycloak
    
    ```
    
    이 명령어는 `keycloak` 이미지 스트림에 대한 세부 정보를 제공하며, `20.0.2`와 `20`이 동일한 이미지를 가리키고 있음을 보여준다.
    

### 예제 워크플로우

1. **이미지 스트림 태그 생성**:
    
    ```bash
    oc create istag keycloak:20.0.2 --from-image quay.io/keycloak/keycloak:20.0.2
    
    ```
    
2. **로컬 조회 정책 활성화**:
    
    ```bash
    oc set image-lookup keycloak
    
    ```
    
3. **이미지 스트림 태그를 사용하도록 Deployment 구성**:
    
    ```bash
    oc set triggers deployment/mykeycloak --from-image keycloak:20 --containers keycloak
    
    ```
    
4. **트리거 구성 보기**:
    
    ```bash
    oc get deployment mykeycloak -o jsonpath='{.metadata.annotations.image\\.openshift\\.io/triggers}' | jq .
    
    ```
    
5. **이미지 스트림 태그를 새 이미지로 업데이트**:
    
    ```bash
    oc tag quay.io/keycloak/keycloak:20.0.3 keycloak:20
    
    ```
    
6. **이미지 스트림 태그를 이전 이미지로 롤백**:
    
    ```bash
    oc tag --alias keycloak:20.0.2 keycloak:20
    ```
