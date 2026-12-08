---
title: "2026년 말 기준, 온프레미스에서 돌릴 수 있는 오픈 웨이트 LLM 정리"
published: 2026-12-08T09:00:00
description: "Qwen3.8, Gemma 4, gpt-oss, DeepSeek V4, GLM-5.3 등 2026년 12월 기준 주요 오픈 웨이트 모델을 크기·라이선스·VRAM·서빙 스택(vLLM, Ollama, llama.cpp) 관점에서 비교하고 하드웨어별 추천 조합을 정리합니다."
tags: ["AI", "LLM", "On-Premise", "vLLM", "Ollama"]
category: "AI 개발"
draft: false
---

> 이 글은 2026년 12월 8일 기준으로 조사한 내용입니다. 오픈 모델 시장은 한 달 단위로 바뀌기 때문에, 실제 도입 전에는 각 모델 카드(Hugging Face)와 라이선스 원문을 반드시 다시 확인해야 합니다.

## 1. 배경: 왜 온프레미스 LLM인가

고객사를 만나다 보면 GPU에서 처리되는 데이터를 곧 회사의 자산으로 보는 시각이 많습니다. 그래서 기업 경쟁력을 지키기 위해 모델을 외부 API가 아니라 사내에서 직접 구동하고 싶어 하는 고객이 많았습니다. 이 글은 그런 요구에 답하기 위해 2026년 말 기준으로 온프레미스에서 현실적으로 돌릴 수 있는 오픈 모델과 서빙 스택을 정리한 것입니다.

온프레미스(또는 사내 클라우드)에서 LLM을 직접 돌리려는 이유는 보통 다음 세 가지로 모입니다.

1. **데이터 주권·보안**: 소스 코드, 고객 데이터, 내부 문서를 회사 자산으로 보고 외부 API로 보내지 않으려는 환경
2. **비용 예측성**: 토큰 단위 과금 대신 GPU 감가상각으로 비용을 고정
3. **커스터마이징**: 파인튜닝, 사내 RAG, 폐쇄망 에이전트 구성

2025년까지만 해도 "오픈 모델은 상용 API보다 한 세대 뒤처진다"는 인식이 강했는데, 2026년 들어 DeepSeek V4, GLM-5.x, Kimi K3 같은 대형 MoE 모델이 상용 프런티어 모델과의 격차를 크게 좁혔습니다. 동시에 Qwen3.8-27B, Gemma 4 같은 **GPU 한 장짜리 모델**의 성능도 크게 올라와서, 실무에서는 "어떤 모델이 제일 좋은가"보다 **"우리 하드웨어에서 무엇이 현실적인가"**가 더 중요한 질문이 됐습니다.

## 2. 먼저 알아둘 용어

| 용어 | 의미 | 왜 중요한가 |
|---|---|---|
| Open-weight | 가중치(weights)를 내려받아 직접 실행 가능. 학습 데이터·코드까지 공개되는 "오픈소스"와는 구분 | 대부분의 "오픈 모델"은 사실 open-weight |
| Dense | 추론 시 모든 파라미터를 사용 | 파라미터 수 ≈ 연산량 |
| MoE (Mixture of Experts) | 전체 파라미터 중 일부 전문가(expert)만 활성화 | **메모리는 전체(total), 속도는 활성(active)** 파라미터 기준 |
| 양자화 (Quantization) | BF16 → FP8 / 4-bit 등으로 가중치 정밀도를 낮춤 | VRAM을 1/2 ~ 1/4로 절약 |
| KV cache | 컨텍스트(이전 토큰) 정보를 저장하는 메모리 | 긴 컨텍스트·동시 사용자가 많을수록 가중치보다 커질 수 있음 |

### VRAM 어림 계산

가중치만 놓고 보면 대략 다음과 같습니다.

- BF16(16-bit): 파라미터 수(B) × **2 GB**
- FP8 / INT8: 파라미터 수(B) × **1 GB**
- 4-bit (GGUF Q4, AWQ, MXFP4, NVFP4 등): 파라미터 수(B) × **약 0.5~0.6 GB**

여기에 KV cache와 런타임 오버헤드로 **20~30% 이상**을 더 잡아야 합니다. 예를 들어 27B dense 모델은 BF16 기준 가중치만 약 55 GB라 80 GB GPU 한 장에 올라가고, 4-bit로 줄이면 24 GB 소비자용 GPU에도 들어갑니다.

## 3. 주요 모델 패밀리 (2026년 12월 기준)

### 3-1. 한눈에 보기

| 모델 | 공개 | 구조 (전체 / 활성) | 컨텍스트 | 라이선스 | 현실적인 하드웨어 |
|---|---|---|---|---|---|
| **Qwen3.8-27B** (Alibaba) | 2026-08 | Dense 27B | 262K (최대 1M 확장) | Apache 2.0 | 80 GB GPU 1장 (BF16), 24 GB GPU (4-bit) |
| **Gemma 4 31B** (Google) | 2026-04 | Dense 31B | 256K | Apache 2.0 | 80 GB GPU 1장 |
| **Gemma 4 26B A4B** | 2026-04 | MoE 25.2B / 3.8B | 256K | Apache 2.0 | GPU 1장 |
| **Gemma 4 E2B / E4B / 12B** | 2026-04 | 소형 | 128K~256K | Apache 2.0 | 노트북·엣지·워크스테이션 |
| **gpt-oss-120b** (OpenAI) | 2025-08 | MoE 117B / 5.1B | 128K | Apache 2.0 | 80 GB GPU 1장 (MXFP4) |
| **gpt-oss-20b** | 2025-08 | MoE 21B / 3.6B | 128K | Apache 2.0 | 16 GB 메모리 장비 |
| **Nemotron 3.5 Super VL** (NVIDIA) | 2026-10 | 하이브리드 Mamba-MoE 120B / 12B | 1M | NVIDIA OpenMDW-1.1 | 80~96 GB GPU 1~2장 |
| **Mistral Small 4** | 2026-03 | MoE 119B / 6.5B | 256K | Apache 2.0 | BF16 약 238 GB, 4-bit 약 60 GB (Mistral 문서 기준) |
| **GLM-5.3-Flash** (Z.ai) | 2026-08 | MoE 320B / 18B | 1M | MIT | 멀티 GPU 서버 1대 |
| **DeepSeek V4-Flash** | 2026-04 | MoE 284B / 13B | 1M | MIT | 멀티 GPU 서버 1대 |
| **DeepSeek V4.1-Flash** | 2026-09 | MoE 552B / 8B(prefill)·16B(decode) | 1M | MIT | 멀티 GPU 서버 1대 (가중치 약 510 GB) |
| **K-EXAONE 2.0** (LG AI연구원) | 2026-07 | MoE 750B / 37B | 262K | Apache 2.0 | H200 8장 × 2노드 (모델 카드 예시 기준) |
| **GLM-5.3** | 2026-08 | MoE 744B / 40B | 1M | GLM-5.3 License (MIT 유사, 대규모 사업자 조항) | 8-GPU 서버급 |
| **Mistral Large 4** | 2026-10 | MoE 약 1T / 49B | 1M | Mistral Ecosystem Open-Weight License | H200/B200 8장 노드 (FP8 약 1 TB) |
| **Muse Spark Open** (Meta) | 2026-10 | MoE 816B / 42B | 1M | Muse Model License (제약 많음) | 대형 GPU 서버 |
| **DeepSeek V4-Pro** | 2026-04 | MoE 1.6T / 49B | 1M | MIT | 대형 서버·클러스터 |
| **Kimi K3 / K3.1 Pro** (Moonshot) | 2026-07 / 2026-11 | MoE 2.8T / 104B | 1M | 수정 MIT (대규모 MaaS 조항) | 멀티 노드 클러스터 |

> 수치는 각 사 발표와 정리 기사 기준이며, 벤치마크 점수는 대부분 **벤더 자체 측정치**입니다. 도입 전에는 각 모델 카드에서 최신 값을 다시 확인하세요.

### 3-2. 체급별로 나눠 보기

**① 노트북·엣지급 (~16 GB)**

- Gemma 4 E2B/E4B, gpt-oss-20b가 대표적입니다.
- 사내 PC에서 코드 자동완성, 문서 요약, 간단한 분류 작업에 충분합니다.
- 이 체급은 "상용 API를 대체"하기보다는 **보안상 외부로 보낼 수 없는 소규모 작업을 개인 단말에서 처리**하는 용도로 보는 것이 맞습니다. 긴 추론이나 복잡한 에이전트 작업에서는 한계가 분명합니다.

**② GPU 1장급 (24~96 GB) — 가장 실용적인 구간**

- **Qwen3.8-27B**: 2026년 하반기 기준 소형 모델 중 가장 강한 편입니다. 이미지·영상 입력까지 지원하고, thinking 모드를 요청 단위로 끌 수 있습니다. Apache 2.0이라 라이선스 부담도 적습니다.
- **Gemma 4 31B / 26B A4B**: Apache 2.0으로 바뀌면서 기업 도입이 훨씬 쉬워졌습니다. 26B A4B는 활성 파라미터가 3.8B라 같은 GPU에서 속도가 빠릅니다.
- **gpt-oss-120b**: 출시된 지 1년이 넘었지만 MXFP4 덕분에 80 GB 한 장에 올라가는 120B급이라 여전히 많이 쓰입니다.
- **Nemotron 3.5 Super VL**: Mamba 하이브리드 구조로 긴 컨텍스트에서 메모리 효율이 좋고, NVIDIA 스택(NIM, TensorRT-LLM)과 궁합이 좋습니다.

**③ 서버 1대급 (H100/H200 4~8장)**

- **DeepSeek V4-Flash / V4.1-Flash**, **GLM-5.3-Flash**가 이 구간의 주력입니다. 활성 파라미터가 8~18B라 GPU 메모리만 확보되면 속도는 소형 모델에 가깝습니다.
- **K-EXAONE 2.0**: 한국어 비중이 높은 업무라면 후보에 넣어볼 만한 국산 모델입니다. 다만 크기가 750B급이라 "한국어 때문에" 고르기에는 하드웨어 문턱이 높습니다. 모델 카드 예시도 H200 8장 노드 2대(총 16장) 구성이고, vLLM·SGLang 정식 릴리스가 아니라 LG가 제공하는 포크 브랜치로 서빙하도록 안내하고 있어 운영 난도도 있는 편입니다. 공공·금융처럼 국산 모델 요구가 명확한 고객이라면 검토 가치가 큽니다.

**④ 클러스터급 (멀티 노드)**

- Kimi K3.1 Pro, DeepSeek V4-Pro, Qwen3.8 2.4T 같은 1T~3T급 모델입니다. 상용 프런티어 모델에 근접한 성능을 보여주지만, 일반 기업 온프레미스 환경에서는 **"가능은 하지만 운영 비용이 API보다 싸지 않은"** 경우가 대부분입니다.

### 3-3. 라이선스는 꼭 따로 보자

같은 회사 모델이라도 체크포인트마다 라이선스가 다릅니다.

- **Apache 2.0**: Qwen3.8-27B, Gemma 4, gpt-oss, Mistral Small 4 → 상용·사내 사용 모두 부담 적음
- **MIT**: DeepSeek V4 계열, GLM-5.3-Flash → 상용 사용 가능
- **커스텀 라이선스**: Kimi K3, Mistral Large 4, Muse Spark Open, Qwen3.8 Max급, GLM-5.3 → 주로 **연매출 일정 규모 이상 사업자가 모델을 서비스(MaaS)로 재판매**할 때 별도 계약을 요구합니다. 사내 사용은 대체로 해당하지 않지만, Muse Spark Open처럼 "Built with" 표기 의무나 용도 제한이 붙는 경우도 있습니다.

> 실무 팁: 도입 승인 문서에는 "모델 이름"이 아니라 **Hugging Face 리포지토리 경로 + 커밋 해시 + 라이선스 원문 링크**를 남겨 두는 것을 추천합니다.

## 4. 서빙 스택 비교

| 스택 | 잘 맞는 상황 | 하드웨어 | 비고 |
|---|---|---|---|
| **Ollama** | 개인 개발, 로컬 테스트 | macOS / Linux / Windows, CPU 폴백 | 설치가 가장 쉬움. 동시 사용자가 늘면 처리량이 급격히 떨어짐 |
| **llama.cpp** | 단일 사용자 워크스테이션, CPU-only, 엣지 | CUDA, ROCm, Metal, CPU | GGUF 양자화 생태계의 중심. Ollama도 내부적으로 llama.cpp 계열 엔진 사용 |
| **vLLM** | **다중 사용자 프로덕션 서빙의 기본값** | NVIDIA 중심, AMD ROCm·TPU·Gaudi 등 플러그인 | PagedAttention, continuous batching. OpenAI 호환 API 제공 |
| **SGLang** | 에이전트, structured output, RAG | NVIDIA, AMD 등 | 구조화 출력·멀티턴에서 지연 시간이 강점 |
| **TensorRT-LLM (+ Triton / NIM)** | NVIDIA 환경에서 최대 처리량 | NVIDIA 전용 | 성능 최상, 운영 복잡도도 최상 |

참고로 Hugging Face TGI(Text Generation Inference)는 [공식 저장소 README](https://github.com/huggingface/text-generation-inference)에서 유지보수 모드 전환을 공지했고, 대안으로 vLLM·SGLang(로컬은 llama.cpp·MLX)을 권장하고 있습니다. 신규 구축이라면 TGI는 선택지에서 빼는 편이 낫습니다.

### Kubernetes / OpenShift 환경이라면

고객사 환경은 대부분 이미 Kubernetes나 OpenShift 위에서 돌아가고 있기 때문에, 실제 도입에서는 "어떤 엔진을 쓰느냐"만큼 "클러스터에 어떻게 올리느냐"가 중요합니다. 정리하면 선택지는 다음과 같습니다.

- **KServe + vLLM 런타임**: 쿠버네티스 표준에 가장 가까운 방식
- **llm-d**: vLLM 기반 분산 추론(prefill/decode 분리, KV cache 인지 라우팅) 프로젝트
- **Red Hat OpenShift AI / Red Hat AI Inference**: vLLM, KServe, llm-d, LLM Compressor(양자화 도구)를 묶어 엔터프라이즈 지원 형태로 제공하는 제품입니다. 2026년 5월 Red Hat Summit에서 기존 "AI Inference Server"가 "Red Hat AI Inference"로 이름이 바뀌었고, OpenShift뿐 아니라 AKS·CoreWeave 같은 매니지드 Kubernetes로도 확장됐습니다(일부는 기술 프리뷰). 미러 레지스트리를 이용한 **폐쇄망(disconnected) 설치**를 공식 문서에서 다루고 있다는 점이 온프레미스 고객에게 특히 중요합니다. 지원 모델은 Red Hat의 validated models 목록에서 확인할 수 있습니다.
- **NVIDIA NIM**: NVIDIA GPU Operator와 함께 쓰기 좋음

### 최소 실행 예시

아래 명령은 전체 흐름을 보여주기 위한 최소 예시입니다. 실제 환경에서는 드라이버·CUDA·vLLM 버전을 고정하고, 모델 카드의 권장 옵션을 함께 확인하세요.

```bash
# 아래 명령은 공식 문서 기준 예시입니다(작성 시점에 직접 실행 검증 전).
# Ollama (로컬 테스트) — 모델 태그는 ollama.com 라이브러리에서 확인
ollama pull gpt-oss:20b
ollama run gpt-oss:20b
```

```bash
# 공식 문서 기준 예시입니다(작성 시점에 직접 실행 검증 전).
# 전제: Linux + NVIDIA 80 GB GPU 1장(A100/H100), BF16 기준
# vLLM (OpenAI 호환 API 서버)
pip install vllm
vllm serve Qwen/Qwen3.8-27B \
  --max-model-len 32768 \
  --gpu-memory-utilization 0.90

# 호출 테스트
curl http://localhost:8000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{"model": "Qwen/Qwen3.8-27B", "messages": [{"role": "user", "content": "안녕?"}]}'
```

> 참고로 vLLM은 릴리스 주기가 빠르고(2026년 가을 기준 0.31.x), 릴리스마다 CLI 옵션 변경(breaking change)이 종종 있습니다. 프로덕션에서는 버전을 고정하세요.

## 5. 하드웨어별 추천 조합

| 가진 장비 | 추천 모델 | 추천 스택 |
|---|---|---|
| 노트북 / Mac (16~32 GB) | Gemma 4 E4B·12B, gpt-oss-20b | Ollama, llama.cpp |
| RTX 4090 / 5090급 (24~32 GB) | Qwen3.8-27B (4-bit), Gemma 4 26B A4B | llama.cpp, Ollama, vLLM |
| A100 / H100 80 GB 1장 | Qwen3.8-27B (BF16), Gemma 4 31B, gpt-oss-120b | vLLM |
| RTX PRO 6000 96 GB | Nemotron 3.5 Super, gpt-oss-120b | vLLM, TensorRT-LLM |
| H100 / H200 8장 서버 | DeepSeek V4.1-Flash, GLM-5.3-Flash, K-EXAONE 2.0 (FP8 등 양자화 전제) | vLLM, SGLang |
| 멀티 노드 클러스터 | DeepSeek V4-Pro, Kimi K3.1 Pro, GLM-5.3 | vLLM + llm-d, SGLang |

**제 추천 (한 줄 요약)**: 처음 온프레미스 LLM을 도입한다면 **80 GB GPU 1장 + vLLM + Qwen3.8-27B 또는 gpt-oss-120b**로 시작해 사내 PoC를 돌려보고, 동시 사용자와 품질 요구가 확인된 뒤에 서버급 MoE로 올라가는 것이 가장 실패가 적습니다.

이렇게 권하는 이유는 세 가지입니다. 첫째, 80 GB GPU 1장은 대부분의 기업이 예산 승인을 받기 어렵지 않은 단위입니다. 둘째, 두 모델 모두 Apache 2.0이라 법무 검토가 짧습니다. 셋째, vLLM이 OpenAI 호환 API를 제공하기 때문에 나중에 모델이나 엔진을 바꿔도 애플리케이션 코드는 거의 그대로 둘 수 있습니다.

## 6. 삽질 포인트 / 주의사항

- **MoE의 "활성 파라미터"에 속지 말 것**: 13B 활성이라도 메모리에는 284B가 다 올라가야 합니다.
- **컨텍스트 1M은 "지원"이지 "공짜"가 아님**: KV cache 때문에 실제로는 `--max-model-len`을 줄여서 운영하는 경우가 대부분입니다.
- **벤치마크는 대부분 벤더 측정치**: 사내 데이터로 만든 평가 세트 20~50개만 있어도 모델 선택이 훨씬 정확해집니다.
- **한국어 품질은 별도로 확인**: 영어 벤치마크 순위와 한국어 체감 품질이 다를 수 있습니다. 사내 문서 요약, 고객 응대 문장 등 실제 업무 샘플로 2~3개 모델을 나란히 비교해 보는 것을 권합니다.
- **폐쇄망 반입**: 모델 가중치(수백 GB~TB)와 컨테이너 이미지를 사내 레지스트리·오브젝트 스토리지로 옮기는 절차를 미리 설계해야 합니다. 가중치 다운로드 → 해시 검증 → 반입 승인 → 내부 오브젝트 스토리지(S3 호환) 또는 PVC에 적재 → 서빙 Pod에서 마운트하는 흐름을 표준화해 두면, 모델 교체 때마다 같은 절차를 재사용할 수 있습니다. OpenShift라면 oc-mirror로 컨테이너 이미지를 미러링하는 절차와 함께 묶어 두는 것이 좋습니다.
- **라이선스 재확인**: 같은 패밀리라도 크기별로 라이선스가 다릅니다.

## 7. 정리

- 2026년 말 오픈 웨이트 모델은 **GPU 1장급(Qwen3.8-27B, Gemma 4, gpt-oss-120b)**과 **서버급 MoE(DeepSeek V4.x-Flash, GLM-5.3)**가 실무의 중심입니다.
- 서빙은 개인용은 **Ollama/llama.cpp**, 팀·프로덕션은 **vLLM**이 기본값이고, Kubernetes 환경이라면 KServe·llm-d·OpenShift AI로 확장합니다.
- 모델 선택은 성능표보다 **보유 하드웨어 → 라이선스 → 사내 평가셋** 순서로 좁히는 것이 현실적입니다.

결국 "우리 데이터는 우리 안에서 처리한다"는 고객의 요구는 이제 성능을 크게 포기하지 않고도 충족할 수 있는 단계에 와 있습니다. 다음 글에서는 OpenShift 환경에 vLLM으로 오픈 모델을 실제로 올려보는 과정을 정리해 보겠습니다.

## 참고 자료

- [Best Open Source LLMs (December 2026) — Thunder Compute](https://www.thundercompute.com/blog/best-open-source-llms)
- [Best Open-Weight LLMs 2026: Local Models Compared — Sysart](https://sysart.consulting/insights/best-open-weight-llms-2026/)
- [vLLM vs Ollama vs llama.cpp vs SGLang 2026 — VRLA Tech](https://vrlatech.com/llm-inference-engine-comparison-2026/)
- [LG unveils 750 bil.-parameter frontier AI model K-EXAONE 2.0 — The Korea Times](https://www.koreatimes.co.kr/amp/business/tech-science/20260731/lg-unveils-750-bil-parameter-frontier-ai-model-k-exaone-20)
- [vLLM v0.31.0 Release Notes](https://newreleases.io/project/pypi/vllm/release/0.31.0)
- [Red Hat AI Inference](https://www.redhat.com/en/products/ai/inference)
- [Red Hat AI Inference 3.5 문서](https://docs.redhat.com/en/documentation/red_hat_ai_inference/3.5/)
- [Red Hat AI Inference brings llm-d to any managed Kubernetes — Red Hat Blog](https://www.redhat.com/zh-cn/blog/red-hat-ai-inference-brings-llm-d-any-managed-kubernetes-starting-coreweave-and-microsoft-azure)
- [K-EXAONE 2.0 모델 카드 — Hugging Face](https://huggingface.co/LGAI-EXAONE/K-EXAONE-2.0-750B-A37B)
- [Mistral Small 4 — Mistral Docs](https://docs.mistral.ai/models/mistral-small-4-0-26-03)
- [Hugging Face TGI README](https://github.com/huggingface/text-generation-inference)
