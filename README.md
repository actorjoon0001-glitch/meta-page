# MODUHAUS — 모듈러 주택 온라인 스토어

빌드 도구 없이 동작하는 순수 HTML / CSS / JavaScript 쇼핑몰입니다.
`index.html` 을 브라우저로 열면 바로 확인할 수 있고, 정적 호스팅(GitHub Pages, Netlify, Vercel, 카페24 등)에 그대로 올릴 수 있습니다.

## 페이지 구성

| 파일 | 내용 |
| --- | --- |
| `index.html` | 홈 — 프로모션 띠배너, 메인 배너, 카테고리, 베스트 랭킹, 기획전, 신규 출시, 전체 상품, 구매 후기 |
| `models.html` | 상품 목록 — 카테고리 칩, 평형·가격 필터, 5가지 정렬, 검색, 찜 목록 |
| `model.html` | 상품 상세 — `?id=<상품ID>`. 갤러리, 옵션 선택 구매박스, 탭(상세/사양/후기/배송·설치) |
| `cart.html` | 장바구니 — 수량 변경, 삭제, 부가세 포함 합계 |
| `estimate.html` | 견적 계산기 — 기초공사·운송·인입까지 더한 총액 계산 |
| `process.html` | 시공 절차 6단계, 부지 체크리스트, 보증 범위, FAQ |
| `about.html` | 회사 소개, 쇼룸 안내, 연혁 |
| `contact.html` | 상담 신청 폼 (장바구니·견적 결과 자동 연동) |

## 쇼핑몰 기능

- **찜하기** — 상품 카드와 상세의 하트. `localStorage` 에 저장되고 헤더 배지에 개수가 표시됩니다. `models.html?wish=1` 이 찜 목록입니다.
- **장바구니** — 상품 + 선택 옵션 + 수량 조합으로 담깁니다. 같은 구성을 다시 담으면 수량만 늘어납니다.
- **검색** — 헤더 검색창에서 모델명·용도·평형(`15평`, `15`)으로 찾을 수 있습니다.
- **상담 연동** — 장바구니의 `상담 신청` 또는 상세의 `구매 상담` 을 누르면 선택한 구성이 문의 내용에 자동으로 채워집니다.

> 실제 결제(PG) 연동은 없습니다. 모듈러 주택은 부지 확인 후 계약이 진행되므로, 장바구니는 **구성 저장 → 상담 전환** 용도로 설계했습니다.

## 폴더 구조

```
.
├── index.html · models.html · model.html · cart.html
├── estimate.html · process.html · about.html · contact.html
└── assets/
    ├── css/style.css        커머스 디자인 시스템 (단일 파일)
    ├── js/
    │   ├── data.js          ★ 브랜드 정보 + 상품 카탈로그 + 옵션/가격 + 장바구니·찜 스토어
    │   ├── main.js          공통 헤더·푸터 렌더, 검색, 배지, 상품 카드, 토스트
    │   ├── models.js        목록 필터·정렬·검색
    │   ├── model-detail.js  상세 페이지 (옵션 선택 · 탭)
    │   ├── cart.js          장바구니
    │   ├── estimate.js      견적 계산
    │   └── contact.js       폼 검증 및 전송
    └── img/                 플레이스홀더 SVG 36장
```

**헤더와 푸터는 `main.js` 가 그립니다.** 각 HTML 의
`<div data-chrome-header></div>` / `<div data-chrome-footer></div>` 자리에 삽입되므로,
메뉴나 푸터를 고칠 때는 `main.js` 한 곳만 수정하면 전 페이지에 반영됩니다.

---

## 실제 운영 전 바꿔야 할 것

### 1. 브랜드 정보 — `assets/js/data.js` 상단 `SITE`

```js
const SITE = {
  brand: "MODUHAUS",        // 로고·푸터에 표시되는 영문명
  brandKo: "모두하우스",      // 사업자 표기용 국문명
  phone: "1600-0000",
  email: "hello@moduhaus.example",
  address: "경기도 김포시 모듈로 123 (쇼룸 · 공장)",
  ...
};
```

이 객체만 수정하면 `data-site` 속성이 붙은 전 페이지 요소에 자동 반영됩니다.
**각 HTML 의 `<title>` / `<meta description>` 은 정적 텍스트이므로 함께 바꿔 주세요.**

브랜드명 일괄 치환:

```bash
grep -rl "MODUHAUS" . --include="*.html" --include="*.js" | xargs sed -i 's/MODUHAUS/새브랜드명/g'
```

### 2. 상품과 가격 — `assets/js/data.js` 의 `MODELS`

상품 하나가 객체 하나입니다. 배열에서 추가·삭제하면 홈·목록·상세·장바구니·견적기에 모두 반영됩니다.
**가격 단위는 전부 `만원`** 입니다 (`4200` → 4,200만원).

커머스 관련 필드:

| 필드 | 의미 |
| --- | --- |
| `listPrice` / `price` | 정가 / 판매가. 차이만큼 할인율이 자동 계산됩니다 |
| `rating` / `reviews` | 평점 / 후기 수 |
| `sold` | 누적 판매량 — 인기순 정렬과 베스트 랭킹 기준 |
| `badges` | `["BEST"]`, `["NEW"]` 등 이미지 위 라벨 |
| `isNew` | 홈 '신규 출시' 노출 여부 |

### 3. 프로모션 띠배너

`assets/js/main.js` 의 `.topbar` 문구를 수정하세요. 시즌 혜택 문구가 들어가는 자리입니다.

### 4. 견적 계산 기준값 — `assets/js/estimate.js` 상단

```js
const UTILITY_COST = 850;      // 상하수도·전기·정화조 인입
const PERMIT_COST = 420;       // 인허가 대행
const CRANE_PER_MODULE = 320;  // 모듈 1개당 운송·크레인 기본비
const VAT_RATE = 0.1;
```

기초공사·지역별 운송 가산금은 `data.js` 의 `FOUNDATIONS` / `REGIONS` 에 있습니다.

### 5. 상담 폼 수신 — `assets/js/contact.js` 상단

```js
const FORM_ENDPOINT = "";   // ← 여기에 수신 주소를 넣으세요
```

- **비워 두면**: 사용자의 메일 앱이 열리면서 내용이 채워집니다 (백엔드 없이도 동작).
- **채우면**: 해당 주소로 JSON `POST` 를 보냅니다. Formspree, Google Apps Script 웹앱,
  자체 API 등 JSON 을 받는 곳이면 무엇이든 가능합니다.

### 6. 이미지

`assets/img/` 의 SVG 는 전부 플레이스홀더입니다. 실제 사진으로 교체할 때는
같은 이름의 `.jpg` 를 넣고 `data.js` 의 `imgPath()` 확장자만 바꾸면 됩니다.

```js
function imgPath(name) {
  return `assets/img/${name}.jpg`;   // .svg → .jpg
}
```

상품당 4장(외관 / 내부 / 평면도 / 디테일)이며 권장 비율은 **4:3**, 폭 1600px 이상입니다.

### 7. 지도

`about.html` 의 지도 영역 자리에 네이버/카카오 지도 embed 코드를 넣으세요.

### 8. 법적 고지 — 반드시 확인

푸터의 사업자등록번호·대표자명·주소, `about.html` 의 실적·연혁,
그리고 **모든 상품의 가격·평점·후기 수·판매량·후기 본문은 예시 값**입니다.
실제 데이터로 교체하지 않으면 표시광고법 문제가 될 수 있습니다.

---

## 로컬에서 확인하기

```bash
python3 -m http.server 8000
# → http://localhost:8000
```

`model.html`, `models.html`, `estimate.html` 이 URL 파라미터를 사용하므로
파일을 직접 여는 것보다 로컬 서버로 확인하는 편이 정확합니다.

## 배포

`main` 브랜치에 push 하면 `.github/workflows/deploy.yml` 이 GitHub Pages 로 배포합니다.
최초 1회만 저장소 **Settings → Pages → Source** 를 `GitHub Actions` 로 지정해 주세요.

## 브라우저 지원

Chrome / Safari / Firefox / Edge 최신 2개 버전.
`:has()` 셀렉터를 체크박스 선택 표시에 사용하므로 구형 브라우저에서는 강조 색만 빠집니다(기능 영향 없음).
장바구니·찜은 `localStorage` 를 사용하며, 저장이 막힌 환경(사파리 프라이빗 모드 등)에서는
담기 동작이 조용히 무시됩니다.
