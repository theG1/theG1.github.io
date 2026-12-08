---
title: "Shell 변수, 따옴표, 스크립트 인자"
published: 2026-12-08T00:00:00
description: "Shell 스크립트의 변수 선언과 큰따옴표·작은따옴표 차이, $1·$#·\"$@\" 같은 스크립트 인자, 기본값 처리까지 예제로 정리합니다."
tags: ["Shell", "Linux", "Bash"]
category: "Shell Script"
draft: false
---

지난 글에서는 read로 사용자 입력을 받는 방법을 정리했습니다. 이번 글에서는 스크립트를 실행할 때 인자를 넘겨받는 방법과, 그 값을 담는 변수와 따옴표를 다룹니다. 따옴표는 사소해 보이지만 스크립트가 엉뚱하게 동작하는 원인 중 상당수가 여기서 나옵니다.

> 테스트 환경: GNU bash 5.2.21, Ubuntu 24.04

## 1. 변수 선언과 사용

변수는 `이름=값` 형식으로 선언하고, 사용할 때는 앞에 `$`를 붙입니다. `=` 앞뒤에 공백이 있으면 안 됩니다. `ns = "my-app"`처럼 쓰면 Shell은 ns라는 명령어를 실행하려고 해서 오류가 납니다.

```shell
#!/bin/bash

ns="my-app"
echo "namespace: $ns"
```

## 2. 큰따옴표와 작은따옴표

큰따옴표(`"`) 안에서는 변수가 값으로 바뀌고, 작은따옴표(`'`) 안에서는 쓴 그대로 출력됩니다.

```shell
#!/bin/bash

ns="my-app"
echo "namespace: $ns"
echo 'namespace: $ns'
```

```
namespace: my-app
namespace: $ns
```

## 2.1 변수 이름 경계를 정하는 중괄호

변수 뒤에 글자를 바로 붙이면 Shell은 어디까지가 변수 이름인지 알 수 없습니다. 아래 예제에서 `$ns_prod`는 ns_prod라는 (없는) 변수로 해석되어 빈 값이 출력됩니다. 이럴 때는 `${ns}`처럼 중괄호로 감싸면 됩니다.

```shell
#!/bin/bash

ns="my-app"
echo "${ns}-prod"
echo "$ns_prod"
```

```
my-app-prod

```

## 2.2 따옴표가 없으면 생기는 일

변수를 따옴표 없이 쓰면 값에 공백이 있을 때 여러 개로 쪼개집니다. 아래 예제에서 따옴표가 없는 `ls -l $file`은 my와 report.txt라는 파일 두 개를 찾다가 실패합니다.

```shell
#!/bin/bash

file="my report.txt"
touch "$file"

ls -l $file
ls -l "$file"
```

```
ls: cannot access 'my': No such file or directory
ls: cannot access 'report.txt': No such file or directory
-rw-r--r-- 1 root root 0 Dec  8 06:18 my report.txt
```

변수는 특별한 이유가 없으면 항상 `"$변수"`처럼 큰따옴표로 감싸는 습관을 들이는 게 좋습니다.

## 3. 명령어 결과를 변수에 담기

`$(명령어)` 형식을 쓰면 명령어의 출력 결과를 변수에 저장할 수 있습니다. 예전 스크립트에서 보이는 백틱(`` `명령어` ``)도 같은 기능이지만, 중첩하기 어렵기 때문에 `$( )`를 쓰는 편이 낫습니다.

```shell
#!/bin/bash

today=$(date +%Y-%m-%d)
count=$(ls /etc | wc -l)
echo "$today, /etc 파일 수: $count"
```

## 4. 스크립트 인자 받기

read는 스크립트가 실행된 뒤에 입력을 받지만, 인자는 실행할 때 함께 넘깁니다. `./args.sh a b c`처럼 실행하면 스크립트 안에서 아래 변수로 꺼내 쓸 수 있습니다.

| 변수 | 의미 |
| --- | --- |
| `$0` | 실행한 스크립트 이름 |
| `$1`, `$2` ... | 첫 번째, 두 번째 인자 (10번째부터는 `${10}`) |
| `$#` | 인자 개수 |
| `"$@"` | 모든 인자 (각각 따로) |
| `"$*"` | 모든 인자 (하나의 문자열로) |

```shell
#!/bin/bash

echo "script: $0"
echo "1st: $1, 2nd: $2"
echo "count: $#"
echo "all: $@"
```

```
$ ./args.sh a b c
script: ./args.sh
1st: a, 2nd: b
count: 3
all: a b c
```

## 5. "$@"와 "$*"의 차이

둘 다 모든 인자를 의미하지만, 큰따옴표로 감쌌을 때 동작이 다릅니다. `"$@"`는 인자를 하나씩 따로 유지하고, `"$*"`는 모든 인자를 공백으로 이어 붙인 문자열 하나로 만듭니다. 따옴표가 없는 `$*`는 공백마다 쪼개 버립니다.

```shell
#!/bin/bash

echo '--- $* ---'
for a in $*; do echo "[$a]"; done

echo '--- "$*" ---'
for a in "$*"; do echo "[$a]"; done

echo '--- "$@" ---'
for a in "$@"; do echo "[$a]"; done
```

```
$ ./loop.sh "web server" db
--- $* ---
[web]
[server]
[db]
--- "$*" ---
[web server db]
--- "$@" ---
[web server]
[db]
```

사용자가 넘긴 인자 그대로 반복하고 싶다면 `"$@"`가 정답입니다.

## 5.1 배열도 마찬가지입니다

배열에도 같은 규칙이 적용됩니다. `"${names[*]}"`는 문자열 하나가 되고, `"${names[@]}"`는 원소를 하나씩 꺼냅니다. 지난 글의 5.1 예제를 `"${names[*]}"`로 썼더니 반복문이 한 번만 돌았던 이유가 이것입니다.

```shell
#!/bin/bash

names=("kim" "lee park" "choi")

for n in "${names[*]}"; do echo "[$n]"; done
echo ---
for n in "${names[@]}"; do echo "[$n]"; done
```

```
[kim lee park choi]
---
[kim]
[lee park]
[choi]
```

## 6. 인자에 기본값 주기

인자를 안 넘겼을 때 쓸 기본값은 `${변수:-기본값}`으로 지정할 수 있습니다. 아래 스크립트는 네임스페이스를 넘기지 않으면 default를 사용합니다.

```shell
#!/bin/bash

ns=${1:-default}
echo "namespace: $ns"
```

```
$ ./def.sh
namespace: default
$ ./def.sh openshift-ingress
namespace: openshift-ingress
```

## 6.1 필수 인자 확인하기

반대로 꼭 필요한 인자라면 `${변수:?메시지}`를 씁니다. 값이 없으면 메시지를 출력하고 스크립트를 종료합니다(종료 코드 1).

```shell
#!/bin/bash

ns=${1:?"usage: $0 <namespace>"}
echo "namespace: $ns"
```

```
$ ./req.sh
./req.sh: line 3: 1: usage: ./req.sh <namespace>
```

## 7. shift로 인자 넘기기

shift는 인자를 왼쪽으로 하나씩 밀어냅니다. 첫 번째 인자만 따로 쓰고 나머지를 한꺼번에 처리할 때 편리합니다.

```shell
#!/bin/bash

ns=$1
shift

echo "namespace: $ns"
echo "pods: $@"
```

```
$ ./shift.sh my-app pod-a pod-b
namespace: my-app
pods: pod-a pod-b
```

## 8. 정리

- 변수는 `이름=값`, `=` 앞뒤에 공백 없이 선언합니다.
- 변수는 항상 `"$변수"`처럼 큰따옴표로 감쌉니다.
- 인자 전체를 반복할 때는 `"$@"`, 배열은 `"${배열[@]}"`를 씁니다.
- 기본값은 `${1:-값}`, 필수 인자는 `${1:?메시지}`로 처리합니다.

다음 글에서는 명령어가 성공했는지 실패했는지를 알려주는 종료 코드(`$?`)와 조건문을 다루겠습니다.
