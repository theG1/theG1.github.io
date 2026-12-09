---
title: "[사내 교육용] 5장. 애플리케이션 구성 및 스토리지"
published: 2024-08-11T00:34:00
description: ""
tags: ["OpenShift", "DO180", "Kubernetes"]
category: "OpenShift"
draft: false
---
| 목적 | Kubernetes 리소스의 애플리케이션 구성을 외부화하고 영구 데이터 파일에 대한 스토리지 볼륨을 프로비저닝합니다. |
| --- | --- |
| 목표 | • Kubernetes 시크릿 및 구성 맵을 사용하여 애플리케이션을 구성하여 환경 변수를 초기화하고 텍스트 및 바이너리 구성 파일을 제공합니다.
• 애플리케이션에 블록 및 파일 기반 데이터에 사용할 영구 스토리지 볼륨을 제공합니다.
• 애플리케이션 요구 사항을 충족하는 스토리지 서비스를 제공하는 스토리지 클래스와 애플리케이션을 연결합니다.
• 스토리지를 공유하지 않고 확장 가능한 애플리케이션을 배포합니다 |

# Volume 개요

- Kubernetes 클러스터의 기본 저장소 단위
- Pod의 Container 는 이미지로부터 파일 시스템을 제공받는다.
    - But 파드가 종료되면 파드 내의 변경된 데이터(파일)는 소멸!
- 볼륨의 기본 라이프사이클은 파드의 라이프사이클과 동일하다.
    - 파드가 생성되면 볼륨도 생성된다.
    - 파드가 삭제되면 볼륨도 삭제된다.
- 파드가 재시작할 때, 볼륨의 데이터는 삭제되지 않는다. 재시작한 파드는 해당 볼륨의 데이터를 다시 사용할 수 있다.
- PersistentVolume (PV)와 PersistentVolumeClaim (PVC)은 볼륨의 라이프사이클을 파드의 라이프사이클과 분리한다.
    - 이를 통해 파드나 컨트롤러가 제거되고 다시 생성되더라도 기존 볼륨의 데이터를 유지하며 사용할 수 있다.

## Volume 의 종류

- **emptyDir**: 임시로 데이터를 저장하는 빈 볼륨이다.
- **hostPath**: 쿠버네티스 클러스터 노드(호스트)의 파일 시스템을 제공하는 볼륨이다.
- **네트워크 스토리지 볼륨**: 다양한 네트워크 기반 스토리지 솔루션을 위한 볼륨이다.
    - cephfs, cinder, fc, flexVolume, flocker, glusterfs, quobyte, iscsi, nfs, rbd, vsphereVolume, scaleIO 등이 포함된다.
- **클라우드 스토리지 볼륨**: 클라우드 제공자가 제공하는 스토리지 솔루션을 위한 볼륨이다.
    - awsElasticBlockStore, azureDisk, azureFile, gcePersistentDisk 등이 포함된다.
- **정적/동적 프로비저닝 볼륨**:
    - persistentVolumeClaim: 볼륨의 자원을 요청하고 관리하기 위한 볼륨이다.
- **특수 유형 볼륨**:
    - configMap: 설정 정보를 저장하고 제공하기 위한 볼륨이다.
    - secret: 민감한 정보(예: 암호, API 키 등)를 저장하고 제공하기 위한 볼륨이다.

# **Kubernetes 애플리케이션 config**

- **목적**:
    - ConfigMaps와 Secrets
        - 애플리케이션 동작을 관리하기 위해 ConfigMaps와 Secrets라는 리소스를 사용한다.
        - ConfigMaps와 Secrets는 모두 환경 변수와 파일 내용을 보유할 수 있다.
    - ConfigMaps와 Secrets의 차이점
        - ConfigMaps는 민감하지 않은 데이터(환경 변수, 구성 파일 등)를 저장하는 데 사용되며, Secrets는 보안 데이터(비밀번호, API 토큰, 개인 키 등)를 저장하는 데 사용된다.
        - Secrets는 기본적으로 base64로 인코딩되어있고, 필요에 따라 외부 볼트 소프트웨어를 사용하여 암호화할 수 있다.
        - 반면 ConfigMaps는 인코딩되지 않는다.
- **Kubernetes에서의 애플리케이션 Config**
    - Kubernetes에서 사전 정의된 이미지로 애플리케이션을 실행할 때, 애플리케이션은 기본 구성을 사용합니다.
- **구성 맵(Configuration Map)**:
    - 구성 맵은 컨테이너에 configuration 데이터를 입력하는 데 사용된다.
    - 구성 맵에 저장된 보호가 필요하지 않는 정보를 config map에 작성한다
        
        ```yaml
        apiVersion: v1
        kind: ConfigMap
        ...
        ```
        
- **시크릿(Secret)**:
    - 애플리케이션은 때때로 민감한 정보에 대한 접근 권한이 필요합니다.
    - Kubernetes와 OpenShift는 민감한 정보를 보유하기 위해 시크릿을 사용합니다.
    - 시크릿 데이터는 Base64로 인코딩되며 평문으로 저장되지 않는다.
    - 예제:
        
        ```yaml
        apiVersion: v1
        kind: Secret
        ...
        
        ```
        
- **참고**:
    - 기본적으로 구성 맵 및 시크릿은 암호화되지 않습니다.
    - Etcd 데이터베이스를 암호화하려면 해당 데이터베이스를 암호화해야 합니다.
    - 자세한 내용은 Red Hat OpenShift Container Platform 4.12 보안 및 준수 문서의 Etcd Data 암호화 장에서 확인할 수 있다.
    
    [14장. etcd 데이터 암호화 OpenShift Container Platform 4.12 | Red Hat Customer Portal](https://access.redhat.com/documentation/ko-kr/openshift_container_platform/4.12/html/security_and_compliance/encrypting-etcd)
    

**예제 추가**:

1. 구성 맵 생성:
    
    ```bash
    oc create configmap example-configmap --from-literal=key1=value1 --from-literal=key2=value2
    
    ```
    
2. 시크릿 생성:

# **시크릿 및 구성 맵 생성하기**

- base64 로 인코딩
    
    ```bash
    echo -n 'admin' | base64
    echo -n 'secret' | base64
    ```
    
- **시크릿 생성**:
    - 민감한 정보에 접근이 필요한 파드를 배포하기 전에 해당 정보에 대한 시크릿을 생성해야 합니다.
    - `oc` 및 `kubectl` 커맨드라인 도구 모두 `create secret` 명령을 제공합니다.
    - **일반 시크릿 생성**: 커맨드 라인에서 직접 입력한 literal 값에서 key-value 쌍 포함:
        
        ```bash
        [user@host ~]$ oc create secret generic secret_name \
        				--from-literal key1=secret1 
        				--from-literal key2=secret2
        ```
        
    - **파일에서 값을 가져와 일반 시크릿 생성**:
        - **`-from-file id_rsa=/path-to/id_rsa`**: /path-to/id_rsa 위치에 있는 **`id_rsa`**라는 개인 키 파일의 내용을 Secret에 **`id_rsa`**라는 키로 저장하라는 것을 나타냅니다.
        - **`-from-file id_rsa.pub=/path-to/id_rsa.pub`**: /path-to/id_rsa.pub 위치에 있는 **`id_rsa.pub`**라는 공개 키 파일의 내용을 Secret에 **`id_rsa.pub`**라는 키로 저장하라는 것을 나타냅니다.
        
        ```bash
        [user@host ~]$ kubectl create secret generic ssh-keys \
        				--from-file id_rsa=/path-to/id_rsa\
        				--from-file id_rsa.pub=/path-to/id_rsa.pub
        
        ```
        
    - **TLS 시크릿 생성**: 인증서와 관련 키를 지정:
        
        ```bash
        [user@host ~]$ oc create secret tls secret-tls \
        				--cert /path-to-certificate --key /path-to-key
        ```
        

- **config 맵 생성**:
    - 커맨드 라인에 키-값 쌍을 입력하거나, 지정된 키의 값으로 파일의 내용을 사용할 수 있습니다.
    - **구성 맵 생성 방법**:
        
        ```bash
        [user@host ~]$ kubectl create configmap my-config --from-literal key1=value1 --from-literal key2=value2
        
        [user@host ~]$ oc create cm my-config --from-literal key1=value1 --from-literal key2=value2
        ```
        

### 시나리오:

1. **ConfigMap 및 Secrets 생성**:
    - 애플리케이션의 설정 정보를 저장하기 위해 ConfigMap을 생성
    - 애플리케이션의 비밀 정보(예: 데이터베이스 비밀번호)를 저장하기 위해 Secrets를 생성
2. **애플리케이션 배포**:
    - 애플리케이션의 DeploymentConfig나 Pod 정의에서 ConfigMap 및 Secrets를 참조하여 애플리케이션에 필요한 설정 및 비밀 정보를 제공

### 예제:

1. **ConfigMap 및 Secrets 생성**:
    
    ```bash
    # ConfigMap 생성
    oc create configmap app-config --from-literal=db_host=mydb.host.com
    
    # Secrets 생성
    oc create secret generic db-credentials --from-literal=username=admin --from-literal=password=secret123
    
    ```
    
2. **애플리케이션 배포**:
    
    `app-deployment.yaml` 파일의 예:
    
    ```yaml
    apiVersion: apps/v1
    kind: Deployment
    metadata:
      name: my-app
    spec:
      replicas: 2
      selector:
        matchLabels:
          app: my-app
      template:
        metadata:
          labels:
            app: my-app
        spec:
          containers:
          - name: app-container
            image: my-app-image:latest
            env:
            - name: DB_HOST  # DB_HOST 정의
              valueFrom:
                configMapKeyRef:  # ConfigMap 참조를 정의
                  name: app-config  # app-config 라는 이름의 ConfigMap을 사용
                  key: db_host  #  db_host 라는 키의 값을 사용
    
            - name: DB_USERNAME  # DB_USERNAME 정의
              valueFrom:
                secretKeyRef:
                  name: db-credentials  # db-credentials 라는 이름의 Secret을 사용
                  key: username
    
            - name: DB_PASSWORD  # DB_PASSWORD 정의
              valueFrom:
                secretKeyRef:
                  name: db-credentials  # db-credentials 라는 이름의 Secret을 사용
                  key: password  # 해당 Secret 내에서 password 라는 키의 값을 사용
    
    ```
    
    이 후에 `app-deployment.yaml` 파일을 사용하여 애플리케이션을 배포합니다:
    
    ```bash
    oc apply -f app-deployment.yaml
    ```
    

# **환경 변수 초기화를 위한 구성 맵 및 시크릿 사용하기**

- **구성 맵을 이용한 환경 변수 초기화**:
    - 구성 맵은 애플리케이션을 구성하는 개별 환경 변수를 채우는 데 사용될 수 있습니다.
    - 시크릿과 달리, 구성 맵의 정보는 보호가 필요하지 않습니다.
    - **구성 맵 초기화 예제**:
        
        ```yaml
        apiVersion: v1
        kind: ConfigMap
        metadata:
          name: config-map-example
          namespace: example-app
        data:
          database.name: username
          database.user: redhat
        
        ```
        
        1. 구성 맵이 위치하는 프로젝트. ConfigMap 객체는 동일한 프로젝트 내의 파드에서만 참조될 수 있습니다.
        2. `database.name` 변수를 `username` 값으로 초기화합니다.
        3. `database.user` 변수를 `redhat` 값으로 초기화합니다.
    - **구성 맵을 이용한 환경 변수 적용 예제**:
        
        ```yaml
        apiVersion: v1
        kind: Pod
        metadata:
          name: config-map-example-pod
          namespace: example-app
        spec:
          containers:
            - name: example-container
              image: registry.example.com/mysql-80:1-237
              command: [ "/bin/sh", "-c", "env" ]
              env:
                - name: MYSQL_DATABASE
                  valueFrom:
                    configMapKeyRef:
                      name: config-map-example
                      key: database.name
                - name: MYSQL_USER
                  valueFrom:
                    configMapKeyRef:
                      name: config-map-example
                      key: database.user
                      optional: true
        
        ```
        
    
    - **모든 환경 변수를 구성 맵에서 주입하는 예제**:
        
        ```yaml
        apiVersion: v1
        kind: Pod
        metadata:
          name: config-map-example-pod2
          namespace: example-app
        spec:
          containers:
            - name: example-container
              image: registry.example.com/mysql-80:1-237
              command: [ "/bin/sh", "-c", "env" ]
              envFrom:
                - configMapRef:
                    name: config-map-example
        
        ```
        
        1. ConfigMap 객체에서 모든 환경 변수를 가져오는 속성입니다.
        2. 환경 변수를 가져올 ConfigMap 객체의 이름입니다.
        
- **시크릿을 사용하여 환경 변수 초기화**:
    - 시크릿은 파드, 배포, 빌드 등과 같은 다른 쿠버네티스 리소스와 함께 사용될 수 있습니다.
    - 시크릿 키나 볼륨과 마운트 경로를 지정하여 시크릿을 저장할 수 있습니다.
    - **시크릿을 사용하여 환경 변수 적용 예제**:
        
        ```yaml
        apiVersion: v1
        kind: Pod
        metadata:
          name: secret-example-pod
        spec:
          containers:
            - name: secret-test-container
              image: busybox
              command: [ "/bin/sh", "-c", "export" ]
              env:
                - name: TEST_SECRET_USERNAME_ENV_VAR
                  valueFrom:
                    secretKeyRef:
                      name: test-secret
                      key: username
        
        ```
        
        1. 파드에 대한 환경 변수를 지정합니다.
        2. 환경 변수의 출처를 나타냅니다.
        3. 환경 변수의 secretKeyRef 소스 객체입니다.
        4. 존재해야 하는 시크릿의 이름입니다.
        5. 시크릿에서 추출되는 키는 인증을 위한 사용자 이름입니다.
        

# **Secrets 및 Configuration Maps를 볼륨으로 사용하기**

- **Secret 생성 및 사용하기**
    - Secret은 특정 네임스페이스 또는 프로젝트 내에서 생성해야 합니다.
    - Secret에는 민감한 데이터를 키와 매칭하여 할당해야 합니다.
    - 예제:
        
        ```bash
        [user@host ~]$ oc create secret generic demo-secret \\
        --from-literal user=demo-user \\
        --from-literal root_password=zT1KTgk
        
        ```
        
    - Secret을 Pod의 디렉토리에 마운트할 수 있습니다. 마운트하면, Secret의 각 키에 대한 파일이 생성됩니다.
    
    ```bash
    [user@host ~]$ oc set volume deployment/demo \\
    --add --type secret \\
    --secret-name demo-secret \\
    --mount-path /app-secrets
    ```
    

- **Configuration Map 생성 및 사용하기**
    - Configuration Map을 사용하기 전에 먼저 생성해야 합니다. 그리고 해당 Pod와 동일한 네임스페이스나 프로젝트 내에 있어야 합니다.
    - 예제:
        
        ```bash
        [user@host ~]$ oc create configmap demo-map \\
        --from-file=config-files/httpd.conf
        ```
        
    - Configuration Map도 볼륨으로 추가할 수 있습니다.
    - 예제:
        
        ```bash
        [user@host ~]$ oc set volume deployment/demo \\
        							--add --type configmap \\
        							--configmap-name demo-map \\
        							--mount-path /app-secrets
        ```
        

- **Secrets 및 Configuration Maps 업데이트하기**
    - Secrets와 Configuration Maps는 가끔 업데이트가 필요합니다.
    - 최신 데이터를 확인하려면 `oc extract` 명령어를 사용할 수 있습니다.
        
        ```bash
        [user@host ~]$ oc extract secret/demo-secrets -n demo \\
        --to /tmp/demo --confirm
        
        ```
        
    - 업데이트된 파일을 사용하여 Secret 또는 Configuration Map을 업데이트하려면 `oc set data` 명령어를 사용합니다.
    
- **Secrets 및 Configuration Maps 삭제하기**
    - 다른 Kubernetes 리소스와 마찬가지로, 필요 없거나 사용되지 않는 Secrets와 Configuration Maps를 삭제할 수 있습니다.
        
        ```bash
        [user@host ~]$ kubectl delete secret/demo-secrets -n demo
        [user@host ~]$ oc delete configmap/demo-map -n demo
        
        ```
        

# secret

```bash
apiVersion: v1
kind: Secret
metadata:
  name: my-secret
type: Opaque
data:
  username: dXNlcm5hbWU=
  password: cGFzc3dvcmQ=
---
apiVersion: v1
kind: Pod
metadata:
  name: hello-openshift-pod
spec:
  containers:
  - name: hello-openshift
    image: quay.io/openshifttest/hello-openshift:1.2.0
    volumeMounts:
    - name: secret-volume
      mountPath: /etc/secrets
  volumes:
  - name: secret-volume
    secret:
      secretName: my-secret
```

```bash
oc rsh hello-openshift-pod cat /etc/secrets/username
oc rsh hello-openshift-pod cat /etc/secrets/password
```
