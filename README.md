# MODUHAUS — 모듈러 주택 판매 웹사이트

빌드 도구 없이 동작하는 순수 HTML / CSS / JavaScript 사이트입니다.
`index.html` 을 브라우저로 열면 바로 확인할 수 있고, 정적 호스팅(GitHub Pages, Netlify, Vercel, 카페24 등) 어디에나 그대로 올릴 수 있습니다.

## 페이지 구성

| 파일 | 내용 |
| --- | --- |
| `index.html` | 홈 — 히어로, 모듈러 장점, 인기 모델, 시공 절차 요약, 후기, FAQ 요약 |
| `models.html` | 모델 전체보기 — 용도·평형·예산 필터, 5가지 정렬 |
| `model.html` | 모델 상세 — `?id=<모델ID>` 로 렌더. 갤러리, 사양표, 포함/별도 내역, 관련 모델 |
| `estimate.html` | 견적 계산기 — 모델 + 옵션 + 기초 + 지역 + 부대공사 → VAT 포함 총액 즉시 계산 |
| `process.html` | 시공 절차 6단계, 부지 체크리스트, 보증 범위, FAQ 8건 |
| `about.html` | 회사 소개, 실적, 쇼룸 안내, 연혁 |
| `contact.html` | 상담 신청 폼 (견적 계산기 결과 자동 연동) |

## 폴더 구조

```
.
├── index.html · models.html · model.html
├── estimate.html · process.html · about.html · contact.html
└── assets/
    ├── css/style.css        디자인 시스템 + 전체 스타일 (단일 파일)
    ├── js/
    │   ├── data.js          ★ 브랜드 정보 + 모델 카탈로그 + 옵션/가격
    │   ├── main.js          공통 (내비게이션, FAQ, SITE 바인딩, 카드 렌더)
    │   ├── models.js        목록 필터·정렬
    │   ├── model-detail.js  상세 페이지 렌더
    │   ├── estimate.js      견적 계산 로직
    │   └── contact.js       폼 검증 및 전송
    └── img/                 플레이스홀더 SVG 36장
```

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
**단, 각 HTML 의 `<title>` / `<meta description>` / `tel:` 링크 기본값은 정적 텍스트이므로 함께 바꿔 주세요.**

브랜드명을 한 번에 치환하려면:

```bash
grep -rl "MODUHAUS" . --include="*.html" --include="*.js" | xargs sed -i 's/MODUHAUS/새브랜드명/g'
```

### 2. 모델과 가격 — `assets/js/data.js` 의 `MODELS`

모델 하나가 객체 하나입니다. 배열에서 추가·삭제하면 목록·상세·견적기·상담폼에 모두 반영됩니다.
**가격 단위는 전부 `만원`** 입니다 (`4200` → 4,200만원).

### 3. 견적 계산 기준값 — `assets/js/estimate.js` 상단

```js
const UTILITY_COST = 850;      // 상하수도·전기·정화조 인입
const PERMIT_COST = 420;       // 인허가 대행
const CRANE_PER_MODULE = 320;  // 모듈 1개당 운송·크레인 기본비
const VAT_RATE = 0.1;
```

기초공사·지역별 운송 가산금은 `data.js` 의 `FOUNDATIONS` / `REGIONS` 에 있습니다.

### 4. 상담 폼 수신 — `assets/js/contact.js` 상단

```js
const FORM_ENDPOINT = "";   // ← 여기에 수신 주소를 넣으세요
```

- **비워 두면**: 사용자의 메일 앱이 열리면서 내용이 채워집니다 (백엔드 없이도 동작).
- **채우면**: 해당 주소로 JSON `POST` 를 보냅니다. [Formspree](https://formspree.io),
  Google Apps Script 웹앱, 자체 API 등 JSON 을 받는 곳이면 무엇이든 가능합니다.

### 5. 이미지

`assets/img/` 의 SVG 는 전부 플레이스홀더입니다. 실제 사진으로 교체할 때는
같은 이름의 `.jpg` 를 넣고 `data.js` 의 `imgPath()` 확장자만 바꾸면 됩니다.

```js
function imgPath(name) {
  return `assets/img/${name}.jpg`;   // .svg → .jpg
}
```

권장 비율은 **4:3**, 폭 1200px 이상입니다.

### 6. 지도

`about.html` 의 `.map-placeholder` 자리에 네이버/카카오 지도 embed 코드를 넣으세요.

### 7. 법적 고지

푸터의 사업자등록번호, 대표자명, 주소와 `about.html` 의 실적·연혁 수치는
전부 예시 값입니다. **실제 정보로 교체하지 않으면 표시광고법 문제가 될 수 있습니다.**

---

## 로컬에서 확인하기

```bash
python3 -m http.server 8000
# → http://localhost:8000
```

`model.html`, `estimate.html` 이 URL 파라미터를 사용하므로
파일을 직접 여는 것보다 로컬 서버로 확인하는 편이 정확합니다.

## GitHub Pages 배포

저장소 **Settings → Pages → Source** 를 이 브랜치의 루트(`/`)로 지정하면 끝입니다.
별도의 빌드 과정이 없습니다.

## 브라우저 지원

Chrome / Safari / Firefox / Edge 최신 2개 버전.
`:has()` 셀렉터를 체크박스 선택 표시에 사용하므로, 구형 브라우저에서는 체크는 되지만
배경색 강조만 나타나지 않습니다 (기능에는 영향 없음).
