---
title: "Shell 종료 코드와 조건문"
published: 2026-12-08T01:00:00
description: "명령어 성공·실패를 알려주는 종료 코드($?)와 if, [[ ]], (( )), &&·||, case 문으로 스크립트 흐름을 제어하는 방법을 예제로 정리합니다."
tags: ["Shell", "Linux", "Bash"]
category: "Shell Script"
draft: false
---

지난 글에서는 변수와 스크립트 인자를 다뤘습니다. 이번 글에서는 명령어가 성공했는지 실패했는지 확인하고, 그 결과에 따라 다음 동작을 정하는 방법을 정리합니다. 자동화 스크립트는 결국 "성공하면 다음 단계, 실패하면 멈춤"의 반복이라서 가장 자주 쓰게 되는 부분입니다.

> 테스트 환경: GNU bash 5.2.21, Ubuntu 24.04

## 1. 종료 코드($?) 확인하기

모든 명령어는 끝날 때 종료 코드(exit code)를 남깁니다. 0이면 성공, 0이 아니면 실패입니다. 바로 직전 명령어의 종료 코드는 `$?`로 확인할 수 있습니다.

```shell
#!/bin/bash

ls /etc/hostname
echo "exit code: $?"

ls /no-such-file
echo "exit code: $?"
```

```
/etc/hostname
exit code: 0
ls: cannot access '/no-such-file': No such file or directory
exit code: 2
```

`$?`는 명령어를 실행할 때마다 덮어써지므로, 필요하면 바로 다음 줄에서 `rc=$?`처럼 변수에 저장해 두어야 합니다.

## 2. if 문 기본

if 뒤에는 조건식이 아니라 **명령어**가 옵니다. 그 명령어의 종료 코드가 0이면 then 블록을, 아니면 else 블록을 실행합니다. 아래 예제의 `grep -q`는 결과를 출력하지 않고 찾았는지 여부만 종료 코드로 알려줍니다.

```shell
#!/bin/bash

if grep -q "^root:" /etc/passwd; then
    echo "root 계정이 있습니다"
else
    echo "root 계정이 없습니다"
fi
```

같은 방식으로 리소스가 있는지 확인할 수 있습니다. 아래 예제는 Kubernetes 클러스터에 접속된 환경에서 동작합니다.

```shell
#!/bin/bash

ns=${1:-default}

if kubectl get ns "$ns" > /dev/null 2>&1; then
    echo "$ns 네임스페이스가 있습니다"
else
    echo "$ns 네임스페이스가 없습니다"
fi
```

## 3. [[ ]]로 조건 검사하기

변수 값이나 파일 상태를 검사할 때는 `[[ ]]`를 씁니다. `[[ ]]`도 결국 참이면 0, 거짓이면 1을 돌려주는 명령어라서 if와 함께 쓸 수 있습니다. 예전 스크립트에서 보이는 `[ ]`(test 명령어)보다 따옴표 실수에 덜 민감하므로 Bash에서는 `[[ ]]`를 권장합니다.

## 3.1 문자열 검사

자주 쓰는 문자열 조건은 다음과 같습니다.

| 조건 | 의미 |
| --- | --- |
| `-z "$a"` | 값이 비어 있으면 참 |
| `-n "$a"` | 값이 있으면 참 |
| `"$a" == "$b"` | 같으면 참 |
| `"$a" != "$b"` | 다르면 참 |
| `"$a" == dev*` | 패턴과 일치하면 참 (패턴 쪽은 따옴표 없이) |

지난 글의 `${1:?}` 대신 if로 필수 인자를 확인하면 안내 메시지를 자유롭게 꾸밀 수 있습니다.

```shell
#!/bin/bash

ns=$1

if [[ -z "$ns" ]]; then
    echo "usage: $0 <namespace>"
    exit 1
fi

echo "namespace: $ns"
```

```shell
#!/bin/bash

env=$1

if [[ "$env" == "prod" ]]; then
    echo "운영 환경입니다. 신중하게 진행하세요."
fi

if [[ "$env" == dev* ]]; then
    echo "개발 환경입니다."
fi
```

```
$ ./str.sh prod
운영 환경입니다. 신중하게 진행하세요.
$ ./str.sh dev-01
개발 환경입니다.
```

## 3.2 파일 검사

| 조건 | 의미 |
| --- | --- |
| `-e 경로` | 존재하면 참 |
| `-f 경로` | 일반 파일이면 참 |
| `-d 경로` | 디렉터리면 참 |
| `-r` / `-w` / `-x 경로` | 읽기 / 쓰기 / 실행 권한이 있으면 참 |
| `! 조건` | 조건을 반대로 |

```shell
#!/bin/bash

conf="/etc/hosts"

if [[ -f "$conf" ]]; then
    echo "$conf 파일이 있습니다"
fi

if [[ ! -d "/backup" ]]; then
    echo "/backup 디렉터리가 없습니다"
fi
```

## 4. 숫자 비교는 (( ))

숫자를 비교할 때는 `(( ))`를 쓰면 `>=`, `<` 같은 익숙한 기호를 그대로 쓸 수 있습니다. 안에서는 변수 앞에 `$`를 붙이지 않아도 됩니다. 조건이 여러 개면 elif로 이어 갑니다.

```shell
#!/bin/bash

usage=$1

if (( usage >= 90 )); then
    echo "CRITICAL: ${usage}%"
elif (( usage >= 80 )); then
    echo "WARNING: ${usage}%"
else
    echo "OK: ${usage}%"
fi
```

```
$ ./num.sh 95
CRITICAL: 95%
$ ./num.sh 85
WARNING: 85%
$ ./num.sh 40
OK: 40%
```

## 4.1 [[ ]] 안의 >는 문자열 비교입니다

`[[ ]]` 안에서 `>`, `<`를 쓰면 숫자가 아니라 **사전 순서**로 비교합니다. 그래서 `[[ 10 > 9 ]]`는 "1"이 "9"보다 앞이므로 거짓이 됩니다. `[[ ]]`에서 숫자를 비교하려면 `-gt`, `-ge`, `-lt`, `-le`, `-eq`, `-ne`를 써야 하고, 헷갈린다면 숫자는 `(( ))`로 통일하는 게 안전합니다.

```shell
#!/bin/bash

[[ 10 > 9 ]]; echo "[[ ]] : $?"
(( 10 > 9 )); echo "(( )) : $?"
```

```
[[ ]] : 1
(( )) : 0
```

## 5. &&와 ||로 짧게 쓰기

간단한 조건은 if 없이 쓸 수 있습니다. `A && B`는 A가 성공했을 때만 B를 실행하고, `A || B`는 A가 실패했을 때만 B를 실행합니다.

```shell
#!/bin/bash

mkdir -p /tmp/demo && echo "디렉터리 생성 완료"
ls /no-such-dir 2>/dev/null || echo "디렉터리가 없습니다"
```

```
디렉터리 생성 완료
디렉터리가 없습니다
```

`A && B || C`를 if-else처럼 쓰는 경우가 있는데, B가 실패하면 C까지 실행되므로 if-else와 같지 않습니다. 두 갈래 이상의 분기는 if 문으로 쓰는 편이 읽기에도 낫습니다.

## 6. case 문

하나의 값을 여러 경우와 비교할 때는 if-elif를 늘어놓는 것보다 case가 깔끔합니다. `|`로 여러 패턴을 묶을 수 있고, `*`는 나머지 모든 경우를 뜻합니다.

```shell
#!/bin/bash

case "$1" in
    start)
        echo "서비스를 시작합니다" ;;
    stop)
        echo "서비스를 중지합니다" ;;
    status|st)
        echo "상태를 확인합니다" ;;
    *)
        echo "usage: $0 {start|stop|status}"
        exit 1 ;;
esac
```

```
$ ./case.sh st
상태를 확인합니다
$ ./case.sh foo
usage: ./case.sh {start|stop|status}
```

## 7. 스크립트의 종료 코드 정하기

내가 만든 스크립트도 다른 스크립트나 cron, CI에서 호출될 수 있으므로 실패했을 때는 `exit 1`처럼 0이 아닌 값으로 끝내야 합니다. 오류 메시지는 `>&2`로 표준 에러에 출력하면 정상 출력과 섞이지 않습니다.

```shell
#!/bin/bash

if [[ ! -f "$1" ]]; then
    echo "파일이 없습니다: $1" >&2
    exit 2
fi

echo "파일 확인: $1"
```

```
$ ./exit.sh /nope
파일이 없습니다: /nope
$ echo $?
2
```

## 7.1 파이프의 종료 코드

파이프(`|`)로 연결한 명령어의 종료 코드는 **마지막 명령어**의 것입니다. 아래 예제에서 grep은 실패했지만 wc가 성공했기 때문에 `$?`는 0입니다.

```shell
#!/bin/bash

grep "nothing" /no-such-file | wc -l
echo "exit code: $?"
```

```
grep: /no-such-file: No such file or directory
0
exit code: 0
```

실패를 놓치기 쉬운 부분이라 기억해 둘 필요가 있습니다. 이 문제를 막는 `set -o pipefail`은 시리즈 5번째 글(안전한 스크립트 작성)에서 다루겠습니다.

## 8. 정리

- 종료 코드 0은 성공, 그 외는 실패입니다. 직전 결과는 `$?`로 확인합니다.
- if 뒤에는 명령어가 오고, 그 종료 코드로 분기합니다.
- 문자열·파일 검사는 `[[ ]]`, 숫자 비교는 `(( ))`를 씁니다.
- 간단한 분기는 `&&`, `||`, 값이 여러 갈래면 case를 씁니다.
- 실패할 때는 `exit 1`처럼 0이 아닌 값으로 끝내고, 오류는 `>&2`로 출력합니다.

다음 글에서는 반복문으로 여러 노드와 네임스페이스를 순회하는 방법을 다루겠습니다.
