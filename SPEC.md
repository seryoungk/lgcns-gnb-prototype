# LG CNS GNB 메가메뉴 개선 — 프로토타입 Spec

> 목적: 전달받은 시안의 **레이아웃·분위기**만 가져와서, 메뉴 데이터는 **LG CNS 공식 사이트(KR)**, 타이포·컬러·간격은 **LG CNS 디자인 토큰**으로 만드는 HTML/CSS/JS 프로토타입.
> 최종 목적지는 AEM 컴포넌트(HTL + clientlib)라서, 그대로 옮기기 쉽게 짠다.
> 기준 데이터 추출: 2026-12-16, https://www.lgcns.com/kr 운영 화면

### 프로젝트 상황 (2026-12-16 팀 논의)
- 전달받은 시안은 **가안**이다. 고객사 상부에서 내려온 안이고, **우리가 역제안해도 된다**.
- IA 변경 범위는 **1·2레벨(트리)만** 바뀐다. 3레벨(세부 서비스 페이지)은 그대로다. → 항목명·링크는 공식 사이트 그대로 쓰는 이 spec의 원칙과 맞다.
- **The Future는 GNB에서 사라진다** (확정).
- 이 프로토타입은 **역제안안**으로 쓴다. 시안을 똑같이 재현하는 게 목표가 아니라, 시안의 방향(고객 언어 카테고리, 전체 폭 메가메뉴)은 살리고 불안정한 부분은 고친 버전을 만든다. 시안 대비 바꾼 점은 10장에 정리한다.

---

## 0. 산출물 & 기술 조건

```
gnb-prototype/
├─ index.html          # 헤더 + 더미 본문(딤 확인용 히어로/카드 영역)
├─ css/
│  ├─ tokens.css       # 아래 3장의 토큰 (운영 변수명 그대로)
│  └─ gnb.css          # GNB 스타일 (BEM)
├─ js/
│  └─ gnb.js           # 동작 (vanilla JS, 의존성 없음)
└─ data/
   └─ gnb.ko.json      # 메뉴 데이터 (4장). 마크업은 이 JSON으로 렌더
```

- 프레임워크·빌드 도구 없음. Vanilla JS(ES2017+), 순수 CSS(중첩 없이). jQuery 쓰지 않음.
- 클래스 네이밍: BEM, 접두사 `gnb-` (예: `gnb__trigger`, `gnb-panel__col`, `gnb-panel__item--active`).
- 메뉴 데이터는 JSON에서 렌더한다. (AEM에서 이 데이터를 어디서 받아올지는 BE 결정 사항이라 이 spec 범위가 아니다.) 다국어(EN/JP/Global)는 JSON만 바꾸면 되게 한다. AEM에서는 HTL로 바꾸니까 **렌더 함수와 동작 로직은 파일 안에서 분리**한다.
- 폰트: Pretendard (CDN: `https://cdn.jsdelivr.net/gh/orioncactus/pretendard/dist/web/static/pretendard.css`).
- 아이콘(chevron, close, arrow, search, globe, hamburger)은 인라인 SVG, `currentColor`, 24px 박스.
- 로고: 텍스트 플레이스홀더 "LG CNS" 또는 로컬 SVG 자리만 잡아둔다 (외부 핫링크 금지).
- 크기 단위: 운영 사이트와 같은 방식으로 **unitless 토큰 → `calc(var(--token) / 16 * 1rem)`**.
- 브레이크포인트: 운영 사이트와 동일하게 **PC = `min-width: 1280px`**, 그 아래는 모바일/태블릿 GNB.

---

## 1. 1depth 구조 (시안 기준 IA)

| 순서 | 라벨 | 타입 | 링크 |
|---|---|---|---|
| 1 | 서비스 | 메가메뉴(서비스 패널) | — |
| 2 | 산업 | 메가메뉴(산업 패널) | — |
| 3 | 고객사례 | 링크 | `/kr/moa/customer-story` |
| 4 | 인사이트 | 링크 | `/kr/moa/insight` |
| 5 | 이벤트 | 링크 | `/kr/moa/event` |

- 현재 운영 1depth(The Future / Services / Assets)를 대체한다. **The Future(AX·RX 소개)는 GNB에서 제거** (확정). 기존 Assets 하위 중 인사이트·고객 스토리·행사는 1depth 링크로 올라온다.
- **우측 유틸:** 기업정보 · 뉴스룸 · 인재채용 (텍스트 링크, 앞쪽에 세로 구분선 1개) → `도입문의` 아웃라인 pill 버튼 → 언어(globe) 아이콘 → 검색 아이콘.
  - 언어 아이콘은 시안에 없지만 4개 언어 사이트라서 유지한다.
  - 기업정보의 자체 드롭다운은 이번 범위 밖이라 링크만 두면 된다.
- **화살표 규칙 (중요):** 드롭다운이 있는 1depth(서비스, 산업)만 오른쪽에 **chevron-down(∨)**. 열리면 `transform: rotate(180deg)` (transition 200ms). 링크형 메뉴(고객사례·인사이트·이벤트)에는 아이콘을 넣지 않는다. 시안처럼 `>`와 `∨`가 섞이면 안 된다.
- **활성 표시:** 열린 메뉴 라벨 아래 2px 밑줄, 색은 `--colorCM-mode1-primary-primary-enabled`(#9b002e). 밑줄은 헤더 하단 보더에 붙인다.

---

## 2. 레이아웃

### 2-1. 헤더 바 (PC)
- 높이 100px, 배경 `--header-bg`, 하단 보더 1px `--header-border-color`.
- 내부 `.gnb__inner`: `max-width: 1920px; padding: 0 40px; margin: 0 auto;` 운영 `header-inner`와 같은 값.
- 순서: 로고 → 1depth 메뉴(로고와 간격 `--spacing-pc-spacing07`=64) → (auto) → 유틸.
- 1depth 사이 간격 `--spacing-pc-spacing05`(40).
- sticky top 0, z-index는 패널·딤보다 위.

### 2-2. 메가메뉴 패널 (공통)
- 헤더 바로 아래에서 **전체 폭**으로 펼친다. 배경 흰색. 아래쪽 그림자는 쓰지 않고 딤으로 경계를 만든다.
- 내부: `max-width: 1920px; padding: 48px 40px 0;` (48 = `--spacing-pc-spacing06`).
- 우측 상단 **X 닫기 버튼**: 24px 아이콘, 터치 영역 40×40, 패널 inner 기준 top 24 / right 40. `aria-label="메뉴 닫기"`.
- 하단 **가이드 바**: 상단 보더 1px `--colorCM-mode1-stroke-stroke-default2`, 위아래 padding 24, 위쪽 margin 48. 왼쪽에 설명 문구, 오른쪽에 패널 전환 링크.
- 열림/닫힘 애니메이션: opacity 0→1 + translateY(-8px→0), 200ms ease-out. `prefers-reduced-motion`이면 애니메이션 없이 바로 표시.

### 2-3. 서비스 패널
- **5열 그리드**, `column-gap: 24px; row-gap: 48px;`. 카테고리 10개라서 5×2로 들어간다.
- 각 열 = 카테고리 제목 + 항목 리스트. **열 안에서는 위에서부터 채우고**(행 높이를 맞추지 않음) 같은 행의 제목끼리만 상단을 맞춘다.
- 카테고리 제목은 링크가 아니다 (공식 사이트도 `javascript:void(0)`). `<h3>` 또는 `<p role="heading">`.
- 카테고리 제목과 첫 항목 사이 16, 항목 간 간격 8.
- 가이드 바: 왼쪽 "고객이 익숙한 표현으로 찾고, 공식 서비스로 연결합니다." / 오른쪽 "산업별 찾기 →" (누르면 **산업 패널로 전환**. 페이지 이동이 아님).

### 2-4. 산업 패널 (첨부된 운영 화면의 카드형 참고)
- **3열 × 2행 카드 그리드**, gap 24.
- 카드: 배경 `--colorCM-mode1-fill-fill-default2`(#f7f8f9), radius `--radius-mode1-s`(16), padding 32.
  - 산업명(카드 제목) → 아래로 16 띄우고 해시태그 리스트(세로, 간격 8, `# ` 접두).
  - **카드 전체가 하나의 링크** (해당 산업 페이지로 이동). 해시태그는 개별 링크가 아니다 (운영도 동일).
  - hover: 배경 `--colorCM-mode1-fill-fill-default3`(#f0f1f3), 제목 옆에 arrow-right 아이콘이 나타남(opacity 0→1, translateX 4px→0).
- 가이드 바: 왼쪽 "산업별로 필요한 서비스를 한 번에 확인하세요." (**문구 확정 필요 — 9장**) / 오른쪽 "← 서비스별 찾기" (서비스 패널로 전환).

### 2-5. 딤
- 패널이 열리면 헤더 아래 전체 화면에 딤: `background: var(--colorGL-all-black20)`(#00000033), fade 200ms.
- 딤 위로 마우스가 가면 hover 닫힘 규칙(5장)대로 닫힌다. 딤을 클릭해도 닫힌다.
- 패널이 열려 있는 동안 body 스크롤은 막지 않는다 (PC).

---

## 3. 디자인 토큰 (운영 clientlib-site에서 추출)

시안의 폰트 크기는 **무시**하고 아래 토큰만 쓴다. `tokens.css`의 `:root`에 이 변수들을 **운영 이름 그대로** 선언한다.

### 3-1. 컬러
```css
--colorCM-mode1-primary-primary-enabled: #9b002e;   /* 브랜드 레드: 카테고리 제목, 활성 밑줄, 전환 링크 */
--colorCM-mode1-primary-primary-pressed: #610024;
--colorCM-mode1-text-text-default: #121212;
--colorCM-mode1-text-text-secondary: #565656;
--colorCM-mode1-text-text-tertiary: #8e8e8e;
--colorCM-mode1-stroke-stroke-default2: #f0f1f3;
--colorCM-mode1-stroke-stroke-default3: #d1d1d1;
--colorCM-mode1-stroke-stroke-default10: #121212;
--colorCM-mode1-fill-fill-default2: #f7f8f9;
--colorCM-mode1-fill-fill-default3: #f0f1f3;
--colorCM-mode1-background-background-default0: #fff;
--colorGL-all-black20: #00000033;
--header-bg: var(--colorCM-mode1-background-background-default0);
--header-border-color: var(--colorCM-mode1-stroke-stroke-default2);
--header-font-color: var(--colorCM-mode1-text-text-default);
--header-util-border-color: var(--colorCM-mode1-stroke-stroke-default10);
```

### 3-2. 타이포 (PC, unitless → `/16*1rem`)
```css
--typo-pc-letter-spacing-default: -0.3;
--typo-pc-letter-spacing-small: -0.2;
--typo-pc-size-head-sm-mode: 24;   --typo-pc-line-height-head-sm-mode: 34;
--typo-pc-size-body-sm: 18;        --typo-pc-line-height-body-sm: 26;
--typo-pc-size-caption-lg: 20;     --typo-pc-line-height-caption-lg: 34;
--typo-pc-size-caption-md: 18;     --typo-pc-line-height-caption-md: 26;
--typo-pc-size-caption-sm: 16;     --typo-pc-line-height-caption-sm: 26;
--typo-pc-size-caption-xs: 14;     --typo-pc-line-height-caption-xs: 20;
```
모바일은 `--typo-mo-*`를 같은 이름 패턴으로 선언한다 (head-sm 20/30, body-sm 16/24, caption-md 16/26, caption-sm 14/24, caption-xs 12/20).

### 3-3. 요소별 적용표
| 요소 | 토큰 | 크기/행간 | 굵기 | 색 |
|---|---|---|---|---|
| 1depth 라벨 | head-sm-mode | 24/34 | 500 | text-default |
| 1depth 활성 | 〃 | 〃 | 600 | text-default + 레드 밑줄 |
| 유틸 텍스트 링크 | caption-md | 18/26 | 400 | text-default |
| 도입문의 버튼 | caption-md | 18/26 | 400 | 1px stroke-default10, radius circular(999), padding 8 24 |
| 서비스 카테고리 제목 | caption-sm | 16/26 | 600 | **primary-enabled** |
| 서비스 항목 | caption-sm | 16/26 | 400 | text-secondary → hover text-default + underline |
| 산업 카드 제목 | body-sm | 18/26 | 600 | text-default |
| 산업 해시태그 | caption-xs | 14/20 | 400 | text-secondary |
| 가이드 바 설명 | caption-xs | 14/20 | 400 | text-tertiary |
| 가이드 바 전환 링크 | caption-sm | 16/26 | 600 | primary-enabled → hover primary-pressed |

letter-spacing: 24px 이상은 `default`(-0.3px), 그 아래는 `small`(-0.2px).

### 3-4. 간격 / 라운드
```css
--spacing-pc-spacing02: 16;  --spacing-pc-spacing03: 24;  --spacing-pc-spacing04: 32;
--spacing-pc-spacing05: 40;  --spacing-pc-spacing06: 48;  --spacing-pc-spacing07: 64;
--spacing-mo-spacing04: 24;  --spacing-mo-spacing06: 32;
--radius-mode1-s: 16;  --radius-mode1-circular: 999;
```

---

## 4. 메뉴 데이터 (`data/gnb.ko.json`)

원칙: **카테고리명은 시안의 고객 언어, 항목명과 링크는 공식 사이트(KR) 그대로.** 시안에 없어도 공식 사이트에 있으면 넣는다 (예: Design). 모든 href 앞에 `/kr/service/`가 붙는다.

### 4-1. 서비스 (10개 카테고리, 그리드 순서 = 아래 순서)
| # | 카테고리 (시안 표현) | 항목 (공식명) | href (`/kr/service/` 뒤) |
|---|---|---|---|
| 1 | AI 도입·활용 | AX 컨설팅 | `ai/ax-consulting` |
| | | Agentic AI | `ai/agentic-ai` |
| | | AI Native Development | `ai/AI-Native-Development` |
| | | AICC | `ai/ai-contact-center` |
| | | Virtual Transformation | `ai/virtual-factory` |
| 2 | 로봇·현장 자동화 | RX | `rx/rx` |
| 3 | 클라우드·IT 운영 | Cloud | `modern-it-infra-on-cloud/cloud` |
| | | 인프라 | `modern-it-infra-on-cloud/infrastructure` |
| | | 데이터센터 | `modern-it-infra-on-cloud/data-center` |
| | | 보안 | `modern-it-infra-on-cloud/security` |
| 4 | 데이터 통합·분석 | 데이터 플랫폼 | `biz-data/big-data-platform` |
| 5 | 경영·업무 시스템 | AWP/디지털 EX | `biz-process-intelligence/digital-ax` |
| | | 영업/고객서비스 관리 | `biz-process-intelligence/sales-customer-service-management` |
| | | 경영관리 | `biz-process-intelligence/business-management` |
| | | SCM | `biz-process-intelligence/scm` |
| | | ESG | `biz-process-intelligence/esg` |
| | | ERP | `enterprise-solution/erp` |
| | | SINGLEX | `enterprise-solution/singlex` |
| | | Enterprise SW | `enterprise-solution/enterprise-sw` |
| 6 | 고객경험 개선 | Design | `customer-experience/design` |
| | | Customer Data | `customer-experience/customer-data` |
| 7 | 제조·생산 관리 | 스마트팩토리 컨설팅 | `smart-factory/smartfactory-consulting` |
| | | 생산실행관리 | `smart-factory/manufacturing-execution-management` |
| | | 공정관리 | `smart-factory/process-management` |
| | | 생산물류관리 | `smart-factory/production-logistics-management` |
| | | 제품개발관리 | `smart-factory/product-development-management` |
| 8 | 물류 자동화 | 유통물류 | `smartlogistics/retail-logistics` |
| 9 | 도시·교통 서비스 | 스마트 스페이스 | `smartcity/smart-space` |
| | | 스마트 교통 | `smartcity/smart-transportation` |
| 10 | 비즈니스·IT 컨설팅 | Biz/IT Consulting | `consulting/biz-it-consulting` |

> 시안에만 있는 **AX 플랫폼**은 KR 공식 GNB에 없어서 넣지 않는다 (9장 확인 사항). 시안의 "빅데이터플랫폼" → 공식명 "데이터 플랫폼", "Virtual Factory" → 공식명 "Virtual Transformation".

### 4-2. 산업 (6개, 3×2 순서 = 아래 순서)
| 산업 | href (`/kr/service/` 뒤) | 해시태그 |
|---|---|---|
| 금융 | `industry-specialization/finance` | 카드 올인원 솔루션, 디지털 뱅킹 도입, 고객 맞춤형 보험 서비스, 보험 시스템 고도화, 토큰증권 플랫폼 |
| 교육 | `industry-specialization/education` | 에듀테크 서비스 도입, AI 디지털 교과서, 맞춤형 학습 콘텐츠 추천, A⁺CE 플랫폼, AI 대화 훈련 |
| 공공 | `industry-specialization/public-services` | 모바일 신분증 서비스 도입, 분산신원확인 적용 사례, 전자지갑 서비스, 신원 인증 증명 서비스, 모바일 신분증 위변조 방지 |
| 정유/화학 | `industry-specialization/oil-gas-petrochemical` | 정유/화학 AX 전략, 제조 공정 디지털화, 공장 운영 최적화, 산업 특화 AI 서비스 생성, 활용, ESG 경영 |
| 제약/바이오 | `industry-specialization/pharmaceutical-biotech` | 제약/바이오 AX 전략, 제약/바이오 R&D 혁신, 제조 공정 디지털화, 물류 자동화 최적화, AI 안전 환경, 규제 대응 |
| 배터리 | `industry-specialization/energy-battery` | 연구개발 실험 자동화, 생산 공정 최적화, 재활용 공정 혁신, AI 안전 환경, 규제 대응, 산업 특화 AI 서비스 생성, 활용 |

> 주의: "산업 특화 AI 서비스 생성, 활용"과 "AI 안전 환경, 규제 대응"은 쉼표가 들어간 **하나의 태그**다. JSON에서는 배열 원소로 넣는다 (쉼표로 split 금지).

### 4-3. JSON 스키마
```json
{
  "lang": "ko",
  "top": [
    { "id": "service",  "label": "서비스", "type": "mega", "panel": "service" },
    { "id": "industry", "label": "산업",   "type": "mega", "panel": "industry" },
    { "id": "case",     "label": "고객사례", "type": "link", "href": "/kr/moa/customer-story" },
    { "id": "insight",  "label": "인사이트", "type": "link", "href": "/kr/moa/insight" },
    { "id": "event",    "label": "이벤트",   "type": "link", "href": "/kr/moa/event" }
  ],
  "utility": [
    { "label": "기업정보", "href": "/kr/company/about/lgcns" },
    { "label": "뉴스룸",   "href": "#" },
    { "label": "인재채용", "href": "#" }
  ],
  "cta": { "label": "도입문의", "href": "#" },
  "panels": {
    "service": {
      "guide": "고객이 익숙한 표현으로 찾고, 공식 서비스로 연결합니다.",
      "switch": { "label": "산업별 찾기", "to": "industry", "dir": "next" },
      "categories": [ { "title": "AI 도입·활용", "items": [ { "label": "AX 컨설팅", "href": "/kr/service/ai/ax-consulting" } ] } ]
    },
    "industry": {
      "guide": "산업별로 필요한 서비스를 한 번에 확인하세요.",
      "switch": { "label": "서비스별 찾기", "to": "service", "dir": "prev" },
      "cards": [ { "title": "금융", "href": "/kr/service/industry-specialization/finance", "tags": ["카드 올인원 솔루션"] } ]
    }
  }
}
```
(뉴스룸·인재채용·도입문의 href는 운영값을 모르면 `#`으로 둔다.)

---

## 5. 동작 (PC ≥1280)

### 5-1. 호버로 열기/닫기
- 서비스/산업 트리거에 mouseenter → **150ms** 뒤에 해당 패널 열기 (지나가는 마우스에 열리지 않게 하는 hover intent).
- 패널이 이미 열린 상태에서 다른 mega 트리거로 이동하면 **딜레이 없이 바로** 패널 전환 (chevron·밑줄도 같이 이동).
- 링크형 1depth(고객사례 등)에 마우스를 올리면 열린 패널을 닫는다 (150ms).
- 헤더 + 패널 영역을 벗어나면 **300ms** 뒤 닫기. 그 사이 돌아오면 취소.
- 트리거와 패널 사이에 틈이 없어야 한다 (헤더 하단과 패널 상단이 붙어 있음).

### 5-2. X 버튼
- 클릭하면 즉시 닫는다.
- **닫은 뒤 마우스가 아직 트리거나 패널 위에 있어도 바로 다시 열리면 안 된다.** 포인터가 헤더+패널 영역을 한 번 벗어날 때까지 hover 열기를 잠근다(`suppressHover` 플래그).
- 닫힌 뒤 포커스는 방금 열려 있던 트리거로 돌려준다.

### 5-3. 패널 전환 링크
- "산업별 찾기 →" / "← 서비스별 찾기"를 누르면 패널 내용과 활성 트리거(밑줄·chevron)가 같이 바뀐다. 전환은 cross-fade 150ms.

### 5-4. 키보드 / 접근성
- 트리거는 `<button type="button" aria-expanded="false" aria-controls="gnb-panel-service">`.
- Enter/Space로 토글. 열리면 포커스는 그대로 두고, Tab으로 패널 안 링크로 들어간다. 패널 마지막 요소에서 Tab으로 나가면 닫는다.
- 포커스가 헤더+패널 밖으로 나가면(`focusout` + `relatedTarget` 검사) 닫는다.
- **ESC로 닫는 기능은 구현하지 않는다.**
- 패널: `role="region"`, `aria-label="서비스 메뉴"` / `"산업 메뉴"`. 링크형 1depth는 일반 `<a>`.
- 모든 인터랙티브 요소에 `:focus-visible` 아웃라인 2px primary-enabled, offset 2px.

### 5-5. 터치 기기 (PC 폭이지만 hover가 없는 경우)
- `(hover: none)`이면 hover 로직은 끄고 트리거 탭으로 토글한다. 패널·딤 바깥을 탭하면 닫는다.

---

## 6. 모바일/태블릿 (<1280)

시안에 없으니 운영 패턴에 맞춰 만든다.
- 헤더 높이 64, 좌측 로고 / 우측 검색·햄버거 아이콘.
- 햄버거를 누르면 **전체 화면 드로어**(오른쪽에서 슬라이드, 250ms). 열리면 body 스크롤 잠금. 햄버거 자리에 X 아이콘.
- 드로어 구성 (위→아래):
  1. 1depth 리스트 (각 행 높이 56, head-sm 모바일 토큰 20/30 w600)
     - **서비스**: 아코디언. 펼치면 카테고리 10개가 다시 아코디언(카테고리 제목: 레드, 16/26 w600). 그 안에 항목 링크(14/24 w400 secondary).
     - **산업**: 아코디언. 펼치면 6개 산업 링크 (해시태그는 모바일에서 숨김).
     - 고객사례 / 인사이트 / 이벤트: 일반 링크.
  2. 구분선
  3. 유틸 링크 (기업정보·뉴스룸·인재채용) + 언어
  4. 하단 고정 "도입문의" 풀폭 버튼
- 아코디언 chevron도 PC와 같은 규칙 (∨, 펼치면 180° 회전). `aria-expanded` 적용.
- 같은 레벨에서는 하나만 펼쳐지게 한다.
- 좌우 padding `--spacing-mo-spacing04`(24).

---

## 7. 다국어 대응

- 라벨은 전부 JSON에서 오고, CSS에 고정 텍스트를 두지 않는다.
- 영문·일문은 텍스트가 길어진다: 카테고리 제목·항목은 **줄바꿈 허용**(`word-break: keep-all; overflow-wrap: anywhere;`). 열 너비는 그리드로 고정, 높이 고정값 금지.
- 1depth가 길어져서 헤더가 넘칠 때를 대비해 1280~1439 구간은 1depth 간격을 24로 줄인다.
- 확인용으로 `data/gnb.en.json` 더미(영문 라벨 임의 작성)를 만들고, URL `?lang=en`으로 바꿔서 레이아웃이 깨지지 않는지 확인할 수 있게 한다.

---

## 8. 완료 체크리스트

- [ ] 1440 / 1280 / 1920 폭에서 서비스 5×2, 산업 3×2 정렬 확인
- [ ] 서비스 ↔ 산업 트리거 이동 시 딜레이 없이 전환, chevron·밑줄 동기화
- [ ] 헤더 밖으로 나가면 300ms 뒤 닫힘, 빠르게 돌아오면 유지
- [ ] X 클릭 후 마우스가 그 자리에 있어도 재오픈 안 됨, 영역을 벗어났다 오면 다시 열림
- [ ] 딤 표시·딤 hover/클릭으로 닫힘
- [ ] 드롭다운 없는 메뉴에 화살표 없음, 드롭다운 메뉴는 전부 ∨
- [ ] 키보드만으로 열기 → 항목 이동 → 나가면 닫힘, aria-expanded 값 정확
- [ ] ESC 핸들러 없음
- [ ] `?lang=en`에서 줄바꿈되어도 겹침·잘림 없음
- [ ] 1279 이하에서 드로어 + 2단 아코디언, 스크롤 잠금
- [ ] `prefers-reduced-motion`에서 애니메이션 제거
- [ ] 하드코딩된 색/폰트 크기 없음 (전부 토큰 변수)

---

## 9. 확인 필요 (책임님께 문의할 것 — 프로토타입은 임시값으로 진행)

1. **AX 플랫폼**: 시안에는 있는데 KR 공식 GNB에는 없다 (영문 사이트에만 페이지가 있음). KR에 추가할 예정인지?
2. **자료실**: 현재 Assets 하위에 있는데 시안 1depth에는 없다. 빼는 건지, 다른 곳으로 옮기는 건지? (The Future는 제거 확정. `/kr/the-future/ax`·`/kr/the-future/rx` 페이지 자체를 남기는지는 별도 확인)
3. **1depth 라벨**: 시안 "고객사례" vs 운영 "고객 스토리", 시안 "이벤트" vs 운영 "행사". 시안 라벨로 바꾸는 게 맞는지?
4. **산업 패널 가이드 문구**: 시안에 없어서 임시 문구를 넣었다. 확정 문구 요청.
5. **EN/JP/Global 카테고리명**: 고객 언어 카테고리의 외국어 버전을 누가 정하는지.

---

## 10. 시안 대비 변경점 (역제안 포인트)

| # | 시안 | 역제안 | 이유 |
|---|---|---|---|
| 1 | 열린 메뉴는 `∨`, 닫힌 메뉴는 `>` (같은 줄에 섞임) | 드롭다운 메뉴는 전부 `∨`, 열리면 회전. 링크형 메뉴는 아이콘 없음 | `>`는 "페이지 이동"으로 읽혀서 드롭다운 표시로 틀림. 상태 표시를 한 가지 규칙으로 통일 |
| 2 | 인사이트에 `>` 화살표 | 화살표 없음 | 하위 메뉴가 없는 링크라서 |
| 3 | 메뉴명이 공식 서비스명과 다름 (빅데이터플랫폼, Virtual Factory, AX 플랫폼 등) | 카테고리만 고객 언어, 항목은 공식명·공식 링크 | 3레벨은 안 바뀌는 범위. 메뉴명과 도착 페이지 제목이 달라지면 사용자가 헷갈림 |
| 4 | 공식 메뉴 일부 누락 (Design) | 공식 사이트에 있는 항목은 전부 포함 | 페이지가 있는데 GNB에서 진입 경로가 사라짐 |
| 5 | 산업 패널: "금융" 밑에 "금융 서비스 →" 한 줄 (중복 + 정보 없음) | 카드형 + 해시태그 (운영 사이트 산업특화 구성 활용) | 산업별로 뭘 하는지 바로 보이고, 운영에 이미 있는 콘텐츠라 추가 작업 없음 |
| 6 | 산업 패널에 하단 가이드 바 없음 | 서비스·산업 패널 둘 다 가이드 바 + 서로 전환 링크 | 두 패널 구조를 맞춤 |
| 7 | 시안 자체 폰트 크기 | LG CNS 디자인 토큰 | 사이트 전체 타이포 위계와 맞춤 |
| 8 | 모바일 없음 | 드로어 + 2단 아코디언 | 시안 범위 밖, 운영 패턴에 맞춤 |

