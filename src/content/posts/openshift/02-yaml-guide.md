---
title: "[사내 교육용] YAML 가이드"
published: 2024-08-11T00:08:00
description: ""
tags: ["OpenShift", "DO180", "Kubernetes"]
category: "OpenShift"
draft: false
---
# **YAML 요소 및 문법**

- **스칼라(Scalar)/스트링(String)**:
    - 가장 기본적인 데이터 형태.
    - 일반 문자열 혹은 단순한 문자.
    - 따옴표로 둘러싸도 되고, 없어도 됨.
- **리스트(List)/어레이(Array)**:
    - 각 항목은 하이픈(-)으로 시작.
    - 각 항목은 새로운 줄에 위치해야 함.
- **YAML 문법**:
    - UTF-8 또는 UTF-16의 유니코드 문자 집합 사용.
    - 들여쓰기는 공백 문자로, 탭 문자는 사용하지 않음.
    - 여러 YAML 문서 구분: 시작(**`---`**) 및 종료(`...`)로 구분.
    - 주석: `#`로 시작.
    - 파일 확장자: `.yml` 또는 `.yaml`.

# **YAML 문법 예시**

1. **Key-Value**
    
    ```yaml
    apiVersion: v1
    kind: Pod
    metadata:
      name: example
    spec:
      containers:
        - name: busybox
          image: busybox:1.25
    
    ```
    
2. **주석**
    
    ```yaml
    # 예제 주석
    apiVersion: v1
    kind: Pod
    metadata:
      name: example
    spec:
      containers:
        # 컨테이너 리스트 시작
        - name: busybox
          image: busybox:1.25
    
    ```
    
3. **자료형**
    - **String**:
        
        ```yaml
        example1: simple string
        example2: "12345"
        
        ```
        
    - **Integer**:
        
        ```yaml
        example: 12345
        
        ```
        
    - **Float**:
        
        ```yaml
        example: 99.99
        
        ```
        
    - **Boolean**:
        
        ```yaml
        example1: true
        example2: false
        
        ```
        
4. **리스트**
    
    ```yaml
    items:
      - item1
      - item2
      - item3
    
    ```
    
5. **Multi-line strings**:
    - `|` 사용:
        
        ```yaml
        example: |
          Line 1
          Line 2
        
        ```
        
    - `>` 사용:
        
        ```yaml
        example: >
          Line 1
          Line 2
        
        ```
        
6. **Multi-document YAML**:
    
    ```yaml
    apiVersion: v1
    kind: Pod
    metadata:
      name: example1
    ---
    apiVersion: v1
    kind: Service
    metadata:
      name: example2
    
    ```
    
7. **복습 - Pod YAML 예시**:
    
    ```yaml
    apiVersion: v1
    kind: Pod
    metadata:
      name: example
      labels:
        key: value
    spec:
      containers:
        - name: container1
          image: image1
        - name: container2
          image: image2
    
    ```
    

### 참고

- **vim 에디터 설정**: vim 에디터로 YAML 파일 작성시 효율적으로 작성하기 위한 vimrc 설정이 있다.
    - vim 에디터 설정 파일은 `~/.vimrc`에 위치한다.
    - 예제 설정:
        
        ```
        set tabstop=2
        set shiftwidth=2
        set expandtab
        
        ```
