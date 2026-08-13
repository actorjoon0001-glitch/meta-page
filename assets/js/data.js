/* =========================================================
   사이트 공통 데이터 · 스토어 유틸
   - SITE    : 브랜드/연락처 (여기만 바꾸면 전 페이지 반영)
   - MODELS  : 판매 상품 카탈로그
   - OPTIONS : 추가 옵션 (상세페이지 옵션 선택 / 견적기 공용)
   - Cart / Wish : localStorage 기반 장바구니·찜
   가격 단위는 모두 "만원" 입니다.
   ========================================================= */

const SITE = {
  brand: "MODUHAUS",
  brandKo: "모두하우스",
  tagline: "공장에서 짓고, 현장에서 완성하는 집",
  phone: "1600-0000",
  phoneHref: "tel:1600-0000",
  email: "hello@moduhaus.example",
  address: "경기도 김포시 모듈로 123 (쇼룸 · 공장)",
  hours: "평일 09:00 – 18:00 / 주말 쇼룸 방문 예약제",
  bizNo: "000-00-00000",
  ceo: "대표자명",
};

/* 카테고리 ------------------------------------------------------------- */
const CATEGORIES = [
  { key: "studio", label: "스튜디오", icon: "▪" },
  { key: "oneroom", label: "원룸형", icon: "▭" },
  { key: "small", label: "소형주택", icon: "⌂" },
  { key: "loft", label: "복층형", icon: "⌃" },
  { key: "family", label: "가족형", icon: "⌂⌂" },
  { key: "duplex", label: "듀플렉스", icon: "◫" },
  { key: "commercial", label: "상업용", icon: "▤" },
];

/* 상품 카탈로그 --------------------------------------------------------- */
const MODELS = [
  {
    id: "nest-6",
    name: "NEST 6",
    tagline: "가장 작게, 가장 빠르게 시작하는 세컨하우스",
    type: "스튜디오",
    typeKey: "studio",
    pyeong: 6,
    sqm: 19.8,
    rooms: 1,
    baths: 1,
    listPrice: 4900,
    price: 4200,
    rating: 4.9,
    reviews: 214,
    sold: 318,
    badges: ["BEST"],
    popular: true,
    isNew: false,
    period: "제작 3주 · 설치 1일",
    summary:
      "주말 농장, 캠핑장, 텃밭 옆 세컨하우스로 가장 많이 선택되는 엔트리 모델입니다. 단일 모듈이라 크레인 1대로 하루 만에 설치가 끝납니다.",
    features: [
      "단일 모듈 · 무분할 시공으로 설치 당일 입주 가능",
      "풀 단열 사양(벽체 220mm)으로 사계절 사용",
      "빌트인 주방 + 샤워부스 화장실 기본 포함",
      "데크 확장 시 실사용 면적 2배 체감",
    ],
    specs: {
      "외부 마감": "세라믹 사이딩 (5색 중 선택)",
      "내부 마감": "친환경 자작나무 합판 + 도장",
      단열: "벽체 220mm / 지붕 260mm 글라스울",
      창호: "독일식 시스템창호 3중 유리 (에너지 1등급)",
      냉난방: "인버터 냉난방기 1대 + 전기 판넬 난방",
      주방: "1200mm 일자형 싱크대, 인덕션 2구",
      화장실: "샤워부스 + 양변기 + 세면대",
      전기: "단상 220V, 분전반 기본 설치",
      "구조 방식": "경량 철골 모듈 (KS 인증 강재)",
      "운송 방식": "11톤 트레일러 1대 + 25톤 크레인",
    },
    images: ["nest6-1.jpg", "nest6-2.jpg", "nest6-3.svg", "nest6-4.jpg"],
  },
  {
    id: "line-9",
    name: "LINE 9",
    tagline: "혼자 또는 둘이 살기 딱 좋은 원룸형",
    type: "원룸형",
    typeKey: "oneroom",
    pyeong: 9,
    sqm: 29.7,
    rooms: 1,
    baths: 1,
    listPrice: 6600,
    price: 5900,
    rating: 4.7,
    reviews: 168,
    sold: 241,
    badges: [],
    popular: true,
    isNew: false,
    period: "제작 4주 · 설치 1일",
    summary:
      "침실과 거실을 하나의 긴 동선으로 풀어낸 원룸형 모델입니다. 관리동, 사무실, 소형 임대 주택으로도 많이 쓰입니다.",
    features: [
      "3.6m 통창으로 실면적 대비 넓은 개방감",
      "세탁실 겸 다용도실 분리 설계",
      "수납 벽체 3.2m 기본 제공",
      "상업용(사무실·관리동) 용도 변경 설계 지원",
    ],
    specs: {
      "외부 마감": "스타코 플렉스 또는 세라믹 사이딩",
      "내부 마감": "실크 벽지 + 강마루",
      단열: "벽체 220mm / 지붕 260mm 글라스울",
      창호: "독일식 시스템창호 3중 유리",
      냉난방: "인버터 냉난방기 1대 + 온수 판넬 난방",
      주방: "1800mm 일자형, 인덕션 3구 + 후드",
      화장실: "건식 세면대 + 샤워부스 분리",
      전기: "단상 220V, 조명·콘센트 도면 협의",
      "구조 방식": "경량 철골 모듈",
      "운송 방식": "11톤 트레일러 1대 + 25톤 크레인",
    },
    images: ["line9-1.jpg", "line9-2.jpg", "line9-3.svg", "line9-4.jpg"],
  },
  {
    id: "court-15",
    name: "COURT 15",
    tagline: "방 두 개, 신혼부부와 2인 가구를 위한 기본형",
    type: "소형주택",
    typeKey: "small",
    pyeong: 15,
    sqm: 49.6,
    rooms: 2,
    baths: 1,
    listPrice: 9900,
    price: 8900,
    rating: 4.8,
    reviews: 302,
    sold: 407,
    badges: ["BEST"],
    popular: true,
    isNew: false,
    period: "제작 5주 · 설치 1일",
    summary:
      "거실을 가운데 두고 침실 2개를 양쪽으로 배치해 프라이버시를 확보했습니다. 전원주택 첫 집으로 가장 많이 선택되는 크기입니다.",
    features: [
      "침실 2 + 거실 + 주방 + 욕실 구성",
      "실사용 4.5m 폭 거실, 남향 배치 최적화",
      "보일러 온수 바닥난방 전 구간 시공",
      "다락 옵션 추가 시 수납 3평 확보",
    ],
    specs: {
      "외부 마감": "세라믹 사이딩 + 부분 목재 루버",
      "내부 마감": "실크 벽지 + 강마루, 침실 도장 선택 가능",
      단열: "벽체 240mm / 지붕 300mm 글라스울",
      창호: "독일식 시스템창호 3중 유리 (에너지 1등급)",
      냉난방: "기름/가스 보일러 + 전 구간 바닥난방, 냉방기 2대",
      주방: "2400mm ㄱ자형, 인덕션 3구 + 식기세척기 배관",
      화장실: "욕조 또는 샤워부스 선택",
      전기: "단상 220V, 세대 분전반 + 누전차단기",
      "구조 방식": "경량 철골 모듈 2개 결합",
      "운송 방식": "11톤 트레일러 2대 + 50톤 크레인",
    },
    images: ["court15-1.jpg", "court15-2.jpg", "court15-3.svg", "court15-4.jpg"],
  },
  {
    id: "loft-18",
    name: "LOFT 18",
    tagline: "층고 4.2m, 복층으로 뽑아낸 공간감",
    type: "복층형",
    typeKey: "loft",
    pyeong: 18,
    sqm: 59.5,
    rooms: 2,
    baths: 2,
    listPrice: 12800,
    price: 11500,
    rating: 4.9,
    reviews: 96,
    sold: 118,
    badges: ["NEW"],
    popular: false,
    isNew: true,
    period: "제작 6주 · 설치 2일",
    summary:
      "거실 상부를 오픈해 4.2m 층고를 확보하고, 복층에 침실과 서재를 올린 모델입니다. 스테이·펜션 사업자에게 특히 반응이 좋습니다.",
    features: [
      "거실 오픈 천장 + 복층 마스터룸",
      "화장실 2개로 손님 접대·숙박 운영에 유리",
      "복층 전용 계단 및 안전 난간 기본 포함",
      "스테이 등록용 도면·서류 지원",
    ],
    specs: {
      "외부 마감": "세라믹 사이딩 + 탄화목 포인트",
      "내부 마감": "도장 마감 + 원목 계단",
      단열: "벽체 240mm / 지붕 300mm 글라스울",
      창호: "독일식 시스템창호 3중 유리, 거실 고정창 3.6m",
      냉난방: "보일러 바닥난방 + 냉난방기 2대 + 실링팬",
      주방: "2700mm ㄱ자형 아일랜드 옵션",
      화장실: "1층 욕실 + 2층 샤워실",
      전기: "단상 220V (3상 승압 옵션)",
      "구조 방식": "경량 철골 모듈 2개 + 복층 구조 보강",
      "운송 방식": "11톤 트레일러 2대 + 50톤 크레인",
    },
    images: ["loft18-1.jpg", "loft18-2.jpg", "loft18-3.svg", "loft18-4.jpg"],
  },
  {
    id: "family-25",
    name: "FAMILY 25",
    tagline: "네 가족이 실제로 사는 집",
    type: "가족형",
    typeKey: "family",
    pyeong: 25,
    sqm: 82.6,
    rooms: 3,
    baths: 2,
    listPrice: 17500,
    price: 15800,
    rating: 4.8,
    reviews: 187,
    sold: 203,
    badges: ["BEST"],
    popular: true,
    isNew: false,
    period: "제작 7주 · 설치 2일",
    summary:
      "방 3개와 화장실 2개, 별도 팬트리와 세탁실까지 갖춘 상시 거주용 모델입니다. 아파트 24평형과 유사한 동선으로 설계했습니다.",
    features: [
      "안방 드레스룸 + 자녀방 2개",
      "현관 팬트리, 세탁실, 보일러실 분리",
      "주방 아일랜드 + 대면형 배치",
      "에너지 절감 설계로 겨울 난방비 절감",
    ],
    specs: {
      "외부 마감": "세라믹 사이딩 + 벽돌 타일 포인트",
      "내부 마감": "실크 벽지 + 강마루 (친환경 등급 자재)",
      단열: "벽체 260mm / 지붕 320mm 글라스울",
      창호: "독일식 시스템창호 3중 유리 (에너지 1등급)",
      냉난방: "콘덴싱 보일러 + 전 구간 바닥난방, 시스템 에어컨 옵션",
      주방: "3000mm 대면형 + 아일랜드, 인덕션 3구",
      화장실: "안방 욕실 + 공용 욕실 (욕조 포함)",
      전기: "단상 220V, 세대 분전반 + 홈네트워크 배선",
      "구조 방식": "경량 철골 모듈 3개 결합",
      "운송 방식": "11톤 트레일러 3대 + 50톤 크레인",
    },
    images: ["family25-1.jpg", "family25-2.jpg", "family25-3.svg", "family25-4.jpg"],
  },
  {
    id: "duo-34",
    name: "DUO 34",
    tagline: "두 세대가 따로 또 같이, 듀플렉스",
    type: "듀플렉스",
    typeKey: "duplex",
    pyeong: 34,
    sqm: 112.4,
    rooms: 4,
    baths: 3,
    listPrice: 23900,
    price: 21900,
    rating: 4.6,
    reviews: 54,
    sold: 67,
    badges: [],
    popular: false,
    isNew: false,
    period: "제작 9주 · 설치 3일",
    summary:
      "현관을 분리한 2세대 듀플렉스입니다. 부모님과 함께 살거나, 한 세대를 임대·스테이로 운영하는 수익형 구조로 많이 선택합니다.",
    features: [
      "세대별 독립 현관 · 계량기 분리",
      "차음 성능 강화 세대 간 벽체",
      "한 세대 임대 시 월세 수익 설계 상담 제공",
      "공용 데크 및 주차 2대 배치 도면 포함",
    ],
    specs: {
      "외부 마감": "세라믹 사이딩 2톤 배색",
      "내부 마감": "실크 벽지 + 강마루",
      단열: "벽체 260mm / 지붕 320mm 글라스울",
      창호: "독일식 시스템창호 3중 유리",
      냉난방: "세대별 콘덴싱 보일러 + 바닥난방",
      주방: "세대별 2700mm ㄱ자형",
      화장실: "A세대 2 + B세대 1",
      전기: "세대별 계량기 분리, 단상 220V",
      "구조 방식": "경량 철골 모듈 4개 결합",
      "운송 방식": "11톤 트레일러 4대 + 100톤 크레인",
    },
    images: ["duo34-1.jpg", "duo34-2.jpg", "duo34-3.svg", "duo34-4.jpg"],
  },
  {
    id: "shop-12",
    name: "SHOP 12",
    tagline: "카페·사무실·무인매장을 위한 상업용 모듈",
    type: "상업용",
    typeKey: "commercial",
    pyeong: 12,
    sqm: 39.7,
    rooms: 0,
    baths: 1,
    listPrice: 8400,
    price: 7600,
    rating: 4.7,
    reviews: 73,
    sold: 91,
    badges: [],
    popular: false,
    isNew: false,
    period: "제작 5주 · 설치 1일",
    summary:
      "전면 통유리와 오픈 플랜으로 구성한 상업용 모델입니다. 카페, 무인매장, 스튜디오, 현장 사무실까지 용도에 맞춰 내부를 비워 드립니다.",
    features: [
      "전면 5.4m 통유리 파사드",
      "내부 무주 공간 (칸막이 자유 배치)",
      "3상 380V 승압 및 대용량 전기 설계 가능",
      "간판·어닝 설치용 구조 보강 기본 포함",
    ],
    specs: {
      "외부 마감": "징크 또는 세라믹 사이딩",
      "내부 마감": "노출 마감 (원하는 인테리어 시공 가능)",
      단열: "벽체 220mm / 지붕 260mm 글라스울",
      창호: "전면 강화유리 파사드 + 자동문 옵션",
      냉난방: "천장형 냉난방기 2대",
      주방: "급배수 배관만 선시공 (설비 별도)",
      화장실: "장애인 겸용 확장형 옵션",
      전기: "단상 220V 기본, 3상 380V 옵션",
      "구조 방식": "경량 철골 모듈 2개 결합",
      "운송 방식": "11톤 트레일러 2대 + 50톤 크레인",
    },
    images: ["shop12-1.jpg", "shop12-2.jpg", "shop12-3.svg", "shop12-4.jpg"],
  },
  {
    id: "cabin-8",
    name: "CABIN 8",
    tagline: "산과 바다 옆, 스테이용 소형 캐빈",
    type: "스튜디오",
    typeKey: "studio",
    pyeong: 8,
    sqm: 26.4,
    rooms: 1,
    baths: 1,
    listPrice: 5900,
    price: 5200,
    rating: 4.9,
    reviews: 141,
    sold: 176,
    badges: ["NEW"],
    popular: false,
    isNew: true,
    period: "제작 4주 · 설치 1일",
    summary:
      "숙박 운영을 전제로 설계한 캐빈형 모델입니다. 욕조·야외 데크·프라이빗 창 배치로 스테이 객단가를 올리는 데 초점을 맞췄습니다.",
    features: [
      "뷰 방향 3.0m 파노라마 창",
      "1.5인용 욕조 기본 포함",
      "야외 데크 3평 기본 제공",
      "동일 모델 다수 배치 시 단지 할인 적용",
    ],
    specs: {
      "외부 마감": "탄화목 루버 + 세라믹 사이딩",
      "내부 마감": "도장 마감 + 원목 가구 빌트인",
      단열: "벽체 220mm / 지붕 260mm 글라스울",
      창호: "독일식 시스템창호 3중 유리, 파노라마 고정창",
      냉난방: "인버터 냉난방기 1대 + 온수 바닥난방",
      주방: "1500mm 간이 주방 (인덕션 2구)",
      화장실: "욕조 + 샤워 + 건식 세면대",
      전기: "단상 220V, 객실용 조명 시나리오 설계",
      "구조 방식": "경량 철골 모듈",
      "운송 방식": "11톤 트레일러 1대 + 25톤 크레인",
    },
    images: ["cabin8-1.jpg", "cabin8-2.jpg", "cabin8-3.svg", "cabin8-4.jpg"],
  },
];

/* 추가 옵션 ------------------------------------------------------------- */
const OPTIONS = [
  { id: "deck", label: "야외 데크 (3평)", price: 480, desc: "방부목 또는 합성목 데크" },
  { id: "attic", label: "다락 추가", price: 950, desc: "수납·취침 공간 약 3평" },
  { id: "bath2", label: "화장실 추가", price: 720, desc: "샤워부스 + 양변기 + 세면대" },
  { id: "kitchen", label: "주방 업그레이드", price: 560, desc: "아일랜드 + 상판 세라믹" },
  { id: "aircon", label: "시스템 에어컨", price: 640, desc: "천장 매립형, 실별 개별 제어" },
  { id: "solar", label: "태양광 3kW", price: 780, desc: "전기요금 절감, 보조금 별도 안내" },
  { id: "smart", label: "스마트홈 패키지", price: 340, desc: "도어락·조명·난방 앱 제어" },
  { id: "furniture", label: "가구·가전 풀패키지", price: 1200, desc: "침대·소파·냉장고·세탁기" },
];

/* 기초공사 유형 --------------------------------------------------------- */
const FOUNDATIONS = [
  { id: "none", label: "직접 준비 (기초 시공 완료)", price: 0 },
  { id: "point", label: "독립기초 (점기초)", price: 450 },
  { id: "mat", label: "매트기초 (통기초)", price: 1150 },
  { id: "pile", label: "파일기초 (연약지반)", price: 2100 },
];

/* 운송 권역 ------------------------------------------------------------- */
const REGIONS = [
  { id: "capital", label: "수도권 (서울·경기·인천)", price: 0 },
  { id: "chungcheong", label: "충청·강원", price: 220 },
  { id: "yeongnam", label: "영남 (부산·대구·경남북)", price: 420 },
  { id: "honam", label: "호남 (광주·전남북)", price: 380 },
  { id: "jeju", label: "제주 (선박 운송)", price: 1400 },
];

/* =========================================================
   토지 매물
   price 단위는 "만원" (총액). 평단가는 price / pyeong 으로 계산합니다.
   ========================================================= */

const LAND_REGIONS = [
  { key: "capital", label: "수도권" },
  { key: "gangwon", label: "강원" },
  { key: "chungcheong", label: "충청" },
  { key: "yeongnam", label: "영남" },
  { key: "honam", label: "호남" },
  { key: "jeju", label: "제주" },
];

/** 지목 — buildable: 즉시 건축 가능 여부 */
const JIMOK = {
  대지: { buildable: true, note: "즉시 건축 가능한 지목입니다." },
  전: { buildable: false, note: "농지전용 허가와 전용부담금이 필요합니다." },
  답: { buildable: false, note: "농지전용 허가와 전용부담금이 필요합니다." },
  임야: { buildable: false, note: "산지전용 허가와 대체산림자원조성비가 필요합니다." },
};

const LANDS = [
  {
    id: "land-yangpyeong",
    title: "양평 서종면 남향 대지",
    addr: "경기 양평군 서종면 문호리",
    regionKey: "capital",
    pyeong: 320,
    sqm: 1058,
    price: 24000,
    jimok: "대지",
    zone: "계획관리지역",
    coverage: 40,
    floorArea: 100,
    road: "폭 6m 포장도로 직접 접함",
    elec: "부지 경계 전주 15m",
    water: "상수도 인입 가능",
    sewage: "정화조 설치 필요",
    slope: "평지 (경사 3° 이내)",
    aspect: "남향",
    view: "북한강 조망, 산 배경",
    status: "판매중",
    badges: ["추천"],
    isNew: false,
    listedAt: "2026.07.02",
    summary:
      "서울 강변북로에서 40분 거리, 문호리 카페거리와 5분 떨어진 남향 대지입니다. 도로에 직접 접해 있어 진입로 개설 비용이 들지 않고, 지목이 대지라 전용 절차 없이 바로 건축할 수 있습니다.",
    features: [
      "6m 포장도로 직접 접함 — 트레일러·크레인 진입 문제 없음",
      "지목 대지 · 전용 절차 불필요",
      "상수도 인입 가능, 전기 인입 거리 15m",
      "서울 접근 40분 · 문호리 생활권",
    ],
    cautions: ["정화조 설치가 필요합니다.", "인접 필지와 경계 측량을 계약 전 진행합니다."],
    images: ["land-yangpyeong-1.jpg", "land-yangpyeong-2.svg", "land-yangpyeong-3.jpg"],
  },
  {
    id: "land-gapyeong",
    title: "가평 설악면 계곡 인근 대지",
    addr: "경기 가평군 설악면 신천리",
    regionKey: "capital",
    pyeong: 210,
    sqm: 694,
    price: 12600,
    jimok: "대지",
    zone: "계획관리지역",
    coverage: 40,
    floorArea: 100,
    road: "폭 4m 콘크리트 포장",
    elec: "부지 내 인입 완료",
    water: "지하수 관정 있음",
    sewage: "정화조 설치 필요",
    slope: "완경사 (약 7°)",
    aspect: "남동향",
    view: "계곡·숲 조망",
    status: "판매중",
    badges: [],
    isNew: false,
    listedAt: "2026.06.18",
    summary:
      "계곡까지 도보 5분 거리의 소형 대지입니다. 전기가 이미 들어와 있고 관정도 있어 초기 인입 비용이 적게 듭니다. 세컨하우스나 소형 스테이에 적합한 크기입니다.",
    features: [
      "전기 인입 완료 · 지하수 관정 보유",
      "계곡 도보 5분 · 여름 수요 높은 입지",
      "소형 모델 1~2동 배치에 적합",
      "서울 접근 60분",
    ],
    cautions: ["완경사지로 일부 정지 작업이 필요할 수 있습니다.", "진입로 폭이 4m로 대형 크레인은 사전 협의가 필요합니다."],
    images: ["land-gapyeong-1.jpg", "land-gapyeong-2.svg", "land-gapyeong-3.jpg"],
  },
  {
    id: "land-gimpo",
    title: "김포 대곶면 도심 근접 대지",
    addr: "경기 김포시 대곶면 대명리",
    regionKey: "capital",
    pyeong: 180,
    sqm: 595,
    price: 27000,
    jimok: "대지",
    zone: "계획관리지역",
    coverage: 40,
    floorArea: 100,
    road: "폭 8m 2차선 도로 접함",
    elec: "부지 내 인입 완료",
    water: "상수도 인입 완료",
    sewage: "공공하수 연결 가능",
    slope: "평지",
    aspect: "남향",
    view: "개방감 좋은 평지",
    status: "판매중",
    badges: ["인기"],
    isNew: false,
    listedAt: "2026.07.21",
    summary:
      "상하수도와 전기가 모두 들어와 있는 즉시 착공 가능한 대지입니다. 김포공항 25분, 서울 서부권 40분으로 출퇴근이 가능한 위치라 상시 거주용으로 문의가 많습니다.",
    features: [
      "상하수도·전기 인입 완료 — 추가 인입 공사 불필요",
      "공공하수 연결 가능 (정화조 불필요)",
      "8m 2차선 도로 접함",
      "김포공항 25분 · 서울 서부 40분",
    ],
    cautions: ["평단가가 높은 편입니다. 수도권 프리미엄이 반영된 가격입니다."],
    images: ["land-gimpo-1.jpg", "land-gimpo-2.svg", "land-gimpo-3.jpg"],
  },
  {
    id: "land-goseong",
    title: "고성 토성면 바다 조망 대지",
    addr: "강원 고성군 토성면 봉포리",
    regionKey: "gangwon",
    pyeong: 265,
    sqm: 876,
    price: 31800,
    jimok: "대지",
    zone: "계획관리지역",
    coverage: 40,
    floorArea: 100,
    road: "폭 6m 포장도로",
    elec: "부지 경계 전주 25m",
    water: "상수도 인입 가능",
    sewage: "정화조 설치 필요",
    slope: "평지",
    aspect: "동향 (일출 조망)",
    view: "바다 직선거리 300m · 오션뷰",
    status: "판매중",
    badges: ["오션뷰"],
    isNew: true,
    listedAt: "2026.08.04",
    summary:
      "바다까지 직선거리 300m, 2층에서 수평선이 보이는 동향 대지입니다. 스테이 운영을 목적으로 찾는 분들이 가장 많이 문의하는 입지이며, 복층 모델과 조합하면 조망 가치가 극대화됩니다.",
    features: [
      "오션뷰 — 복층 모델 기준 수평선 조망",
      "해수욕장 차량 5분 · 속초 15분",
      "스테이 사업자 문의 다수 · 숙박업 등록 가능 지역",
      "동향 배치로 일출 조망",
    ],
    cautions: [
      "해안 인접지로 염해 대비 외장재 사양을 권장합니다.",
      "숙박업 등록은 별도 인허가 절차가 필요합니다.",
    ],
    images: ["land-goseong-1.jpg", "land-goseong-2.svg", "land-goseong-3.jpg"],
  },
  {
    id: "land-hongcheon",
    title: "홍천 서면 대면적 임야",
    addr: "강원 홍천군 서면 팔봉리",
    regionKey: "gangwon",
    pyeong: 600,
    sqm: 1983,
    price: 15000,
    jimok: "임야",
    zone: "계획관리지역",
    coverage: 40,
    floorArea: 100,
    road: "폭 5m 마을도로 접함",
    elec: "전주까지 약 80m",
    water: "관정 굴착 필요",
    sewage: "정화조 설치 필요",
    slope: "완경사 (약 10°)",
    aspect: "남서향",
    view: "산 조망 · 이웃 없음",
    status: "판매중",
    badges: [],
    isNew: false,
    listedAt: "2026.05.30",
    summary:
      "600평 대면적으로 여러 동을 배치하거나 넓은 마당을 쓰기 좋은 임야입니다. 평단가가 25만원으로 낮은 대신 산지전용 절차와 부대 공사비를 함께 계산해야 합니다.",
    features: [
      "600평 대면적 — 다동 배치 또는 넓은 마당 가능",
      "평단가 25만원 · 이 목록에서 가장 저렴",
      "사방이 트인 산 조망, 인접 주택 없음",
      "스테이 단지 구성 검토 가능",
    ],
    cautions: [
      "산지전용 허가와 대체산림자원조성비가 발생합니다.",
      "관정 굴착과 전기 인입 80m 비용을 예산에 반영하세요.",
      "완경사지로 토목·정지 공사가 필요합니다.",
    ],
    images: ["land-hongcheon-1.jpg", "land-hongcheon-2.svg", "land-hongcheon-3.jpg"],
  },
  {
    id: "land-jecheon",
    title: "제천 봉양읍 농지",
    addr: "충북 제천시 봉양읍 미당리",
    regionKey: "chungcheong",
    pyeong: 480,
    sqm: 1587,
    price: 9600,
    jimok: "전",
    zone: "계획관리지역",
    coverage: 40,
    floorArea: 100,
    road: "폭 4m 농로 접함",
    elec: "전주까지 약 40m",
    water: "상수도 인입 가능",
    sewage: "정화조 설치 필요",
    slope: "평지",
    aspect: "남향",
    view: "논밭 전경 · 원경 산",
    status: "판매중",
    badges: ["가성비"],
    isNew: false,
    listedAt: "2026.04.12",
    summary:
      "평단가 20만원의 남향 평지 농지입니다. 텃밭을 크게 쓰면서 소형 주택을 놓으려는 분들께 적합합니다. 농지전용 절차가 필요하므로 일정에 6~10주를 더 잡으셔야 합니다.",
    features: [
      "평단가 20만원 · 480평 대면적",
      "평지라 정지 공사 비용이 적음",
      "남향 · 텃밭 활용에 유리",
      "중앙고속도로 IC 15분",
    ],
    cautions: [
      "농지전용 허가와 전용부담금(㎡당 공시지가의 30%)이 발생합니다.",
      "농로 폭이 4m로 대형 크레인 진입은 사전 확인이 필요합니다.",
    ],
    images: ["land-jecheon-1.jpg", "land-jecheon-2.svg", "land-jecheon-3.jpg"],
  },
  {
    id: "land-seosan",
    title: "서산 운산면 저가 농지",
    addr: "충남 서산시 운산면 여미리",
    regionKey: "chungcheong",
    pyeong: 350,
    sqm: 1157,
    price: 7000,
    jimok: "전",
    zone: "생산관리지역",
    coverage: 20,
    floorArea: 80,
    road: "폭 4m 농로 접함",
    elec: "전주까지 약 60m",
    water: "관정 굴착 필요",
    sewage: "정화조 설치 필요",
    slope: "평지",
    aspect: "남동향",
    view: "농촌 전경",
    status: "판매중",
    badges: ["가성비"],
    isNew: false,
    listedAt: "2026.03.08",
    summary:
      "총액 7,000만원으로 이 목록에서 가장 저렴한 매물입니다. 생산관리지역이라 건폐율이 20%로 낮아 큰 집을 짓기는 어렵지만, 소형 세컨하우스 용도로는 충분합니다.",
    features: [
      "총액 7,000만원 · 최저가 매물",
      "평지 350평 · 텃밭 중심 활용에 적합",
      "서해안고속도로 IC 20분",
    ],
    cautions: [
      "생산관리지역으로 건폐율이 20%로 제한됩니다.",
      "농지전용 허가와 전용부담금이 발생합니다.",
      "관정 굴착과 전기 인입 60m 비용이 필요합니다.",
    ],
    images: ["land-seosan-1.jpg", "land-seosan-2.svg", "land-seosan-3.jpg"],
  },
  {
    id: "land-namhae",
    title: "남해 삼동면 바다 인접 대지",
    addr: "경남 남해군 삼동면 지족리",
    regionKey: "yeongnam",
    pyeong: 240,
    sqm: 793,
    price: 14400,
    jimok: "대지",
    zone: "계획관리지역",
    coverage: 40,
    floorArea: 100,
    road: "폭 6m 포장도로",
    elec: "부지 경계 전주 20m",
    water: "상수도 인입 가능",
    sewage: "정화조 설치 필요",
    slope: "평지",
    aspect: "남향",
    view: "바다 직선거리 500m",
    status: "계약중",
    badges: ["오션뷰"],
    isNew: false,
    listedAt: "2026.06.02",
    summary:
      "남해 독일마을과 차량 10분 거리의 남향 대지입니다. 바다가 보이는 입지 대비 평단가가 60만원으로 합리적입니다. 현재 계약 진행 중이라 대기 접수만 받고 있습니다.",
    features: [
      "바다 직선거리 500m · 남향 배치 가능",
      "독일마을 10분 · 관광 수요 지역",
      "평단가 60만원 · 오션뷰 매물 중 합리적",
    ],
    cautions: ["현재 계약 진행 중입니다. 해지 시 연락드릴 대기 접수만 가능합니다."],
    images: ["land-namhae-1.jpg", "land-namhae-2.svg", "land-namhae-3.jpg"],
  },
];

/* 고객 후기 ------------------------------------------------------------- */
const REVIEWS = [
  { model: "nest-6", name: "김○○", rating: 5, date: "2026.07.28", region: "경기 양평",
    text: "주말농장 옆에 놓았는데 아침에 크레인 오고 저녁에 짐 넣었습니다. 공사 소음 걱정했던 게 무색했어요. 단열도 생각보다 훨씬 좋습니다." },
  { model: "court-15", name: "이○○", rating: 5, date: "2026.07.15", region: "충북 제천",
    text: "견적서에 적힌 금액에서 한 푼도 안 늘었습니다. 전에 다른 곳에서 상담받을 땐 항상 현장 보고 추가라고 했거든요. 이게 제일 만족스럽습니다." },
  { model: "cabin-8", name: "박○○", rating: 4, date: "2026.06.30", region: "강원 고성",
    text: "스테이 3동을 한 번에 넣었어요. 인허가가 생각보다 오래 걸렸지만 담당자분이 계속 진행 상황을 알려주셔서 안심됐습니다." },
  { model: "family-25", name: "최○○", rating: 5, date: "2026.06.12", region: "경남 김해",
    text: "아이 둘 키우는데 방 3개가 딱 맞습니다. 겨울에 난방비가 아파트 살 때보다 적게 나와서 놀랐어요." },
  { model: "loft-18", name: "정○○", rating: 5, date: "2026.05.29", region: "제주 서귀포",
    text: "층고가 높아서 사진보다 실제가 훨씬 넓어 보입니다. 스테이 예약률이 기대 이상이에요." },
  { model: "shop-12", name: "한○○", rating: 4, date: "2026.05.02", region: "경기 파주",
    text: "무인 카페로 쓰고 있습니다. 전면 통유리라 밖에서 눈에 잘 띄어요. 전기 증설도 문제없이 처리됐습니다." },
];

/* 자주 묻는 질문 -------------------------------------------------------- */
const FAQS = [
  { q: "모듈러 주택도 정식 건축물로 등록되나요?",
    a: "네. 건축법상 절차를 동일하게 거쳐 건축물대장에 등재되며, 취득세·재산세 부과 대상입니다. 다만 부지의 지목과 용도지역에 따라 건축 가능 여부가 달라지므로 상담 시 토지 정보를 먼저 확인합니다. 컨테이너를 임시로 놓는 방식(가설건축물)과는 다릅니다." },
  { q: "표기된 가격에 포함되지 않은 항목은 무엇인가요?",
    a: "상품 가격은 본체 제작비 기준입니다. 기초공사, 운송·크레인, 상하수도·전기·정화조 인입, 인허가 대행, 토목·조경, 부가세는 별도입니다. 견적 계산기에서 항목별 금액을 확인하실 수 있습니다." },
  { q: "겨울에 춥지 않나요? 단열은 어떤가요?",
    a: "벽체 220~260mm, 지붕 260~320mm 글라스울 단열에 3중 유리 시스템창호를 기본 적용합니다. 중부지방 기준 에너지절약설계기준을 충족하며, 전 모델에 바닥난방 또는 온수 판넬 난방이 들어갑니다." },
  { q: "평면을 바꿀 수 있나요?",
    a: "창호 위치, 내부 칸막이, 마감재 변경은 추가 비용 없이 가능합니다. 외벽 크기나 구조를 바꾸는 변경은 구조 검토가 필요하며 별도 설계비가 발생합니다." },
  { q: "나중에 다른 땅으로 옮길 수 있나요?",
    a: "가능합니다. 배관·전기를 분리하고 크레인으로 들어 올려 새 기초 위에 재설치합니다. 이축 비용은 신축 대비 20~30% 수준이며, 새 부지에서도 인허가 절차는 다시 밟아야 합니다." },
  { q: "대출이나 할부가 가능한가요?",
    a: "제휴 금융사를 통한 건축자금 대출과 리스 상품을 안내해 드립니다. 토지 담보 여부, 신용도, 사업자 여부에 따라 조건이 달라지므로 상담 시 개별 안내가 필요합니다." },
];

/* =========================================================
   유틸
   ========================================================= */

/** 만원 단위 숫자를 "1억 2,340만원" 형태로 변환 */
function formatPrice(manwon) {
  const n = Math.round(manwon);
  if (n >= 10000) {
    const eok = Math.floor(n / 10000);
    const rest = n % 10000;
    return rest === 0 ? `${eok}억원` : `${eok}억 ${rest.toLocaleString("ko-KR")}만원`;
  }
  return `${n.toLocaleString("ko-KR")}만원`;
}

/** 할인율(%) */
function discountRate(m) {
  if (!m.listPrice || m.listPrice <= m.price) return 0;
  return Math.round((1 - m.price / m.listPrice) * 100);
}

/** 모델 ID로 조회 */
function getModel(id) {
  return MODELS.find((m) => m.id === id) || null;
}

/** 이미지 경로.
 *  images 배열에는 확장자까지 적습니다 (사진은 .jpg, 도면·지적도는 .svg). */
function imgPath(file) {
  return `assets/img/${file}`;
}

/** 평형으로 모듈(트레일러) 개수 산정 */
function moduleCount(m) {
  if (m.pyeong <= 9) return 1;
  if (m.pyeong <= 18) return 2;
  if (m.pyeong <= 26) return 3;
  return 4;
}

/** 별점을 ★ 문자열로 */
function starString(rating) {
  const full = Math.round(rating);
  return "★★★★★".slice(0, full) + "☆☆☆☆☆".slice(0, 5 - full);
}

/* ---- 토지 유틸 ---- */

/** 토지 ID로 조회 */
function getLand(id) {
  return LANDS.find((l) => l.id === id) || null;
}

/** 평단가 (만원/평) */
function pricePerPyeong(land) {
  return land.price / land.pyeong;
}

/** 건축 가능 바닥면적 (평) = 대지면적 × 건폐율 */
function buildableArea(land) {
  return Math.floor((land.pyeong * land.coverage) / 100);
}

/** 이 땅에 놓을 수 있는 모델 (건폐율 기준) */
function fittingModels(land) {
  const max = buildableArea(land);
  return MODELS.filter((m) => m.pyeong <= max).sort((a, b) => b.pyeong - a.pyeong);
}

/** 지목에 따른 전용 절차 필요 여부 */
function needsConversion(land) {
  const info = JIMOK[land.jimok];
  return info ? !info.buildable : false;
}

/* ---- localStorage 스토어 (장바구니 / 찜) ---- */
const Store = {
  read(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(key)) || fallback;
    } catch (e) {
      return fallback;
    }
  },
  write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      /* 사파리 프라이빗 모드 등 저장 불가 환경은 조용히 무시 */
    }
    document.dispatchEvent(new CustomEvent("store:change", { detail: { key: key } }));
  },
};

const CART_KEY = "moduhaus_cart";
const WISH_KEY = "moduhaus_wish";

/* 장바구니에는 주택(model)과 토지(land) 두 종류가 담깁니다.
   kind 가 없는 기존 데이터는 주택으로 간주합니다. */
const Cart = {
  all() {
    return Store.read(CART_KEY, []).map(function (i) {
      return { kind: i.kind || "model", id: i.id, options: i.options || [], qty: i.qty || 1 };
    });
  },
  count() {
    return Cart.all().reduce((n, item) => n + item.qty, 0);
  },
  /** 담긴 항목이 유효한지 (삭제된 상품 방지) */
  exists(item) {
    return item.kind === "land" ? !!getLand(item.id) : !!getModel(item.id);
  },
  /**
   * @param {"model"|"land"} kind
   * 주택: 같은 모델 + 같은 옵션 조합이면 수량만 증가
   * 토지: 필지는 하나뿐이므로 항상 수량 1, 중복 담기는 무시
   */
  add(kind, id, optionIds, qty) {
    const items = Cart.all();
    if (kind === "land") {
      const dup = items.find((i) => i.kind === "land" && i.id === id);
      if (dup) return { items: items, duplicated: true };
      items.push({ kind: "land", id: id, options: [], qty: 1 });
      Store.write(CART_KEY, items);
      return { items: items, duplicated: false };
    }
    const key = (optionIds || []).slice().sort().join("|");
    const hit = items.find(
      (i) => i.kind === "model" && i.id === id && i.options.slice().sort().join("|") === key
    );
    if (hit) hit.qty += qty || 1;
    else items.push({ kind: "model", id: id, options: optionIds || [], qty: qty || 1 });
    Store.write(CART_KEY, items);
    return { items: items, duplicated: false };
  },
  remove(index) {
    const items = Cart.all();
    items.splice(index, 1);
    Store.write(CART_KEY, items);
  },
  setQty(index, qty) {
    const items = Cart.all();
    if (!items[index] || items[index].kind === "land") return; // 토지는 수량 고정
    items[index].qty = Math.max(1, Math.min(99, qty));
    Store.write(CART_KEY, items);
  },
  clear() {
    Store.write(CART_KEY, []);
  },
  /** 한 줄의 단가 */
  unitPrice(item) {
    if (item.kind === "land") {
      const l = getLand(item.id);
      return l ? l.price : 0;
    }
    const m = getModel(item.id);
    if (!m) return 0;
    const opt = (item.options || []).reduce((sum, id) => {
      const o = OPTIONS.find((x) => x.id === id);
      return sum + (o ? o.price : 0);
    }, 0);
    return m.price + opt;
  },
  /** 주택 합계 (부가세 대상) */
  modelTotal() {
    return Cart.all()
      .filter((i) => i.kind === "model")
      .reduce((sum, i) => sum + Cart.unitPrice(i) * i.qty, 0);
  },
  /** 토지 합계 (토지는 부가세 면세) */
  landTotal() {
    return Cart.all()
      .filter((i) => i.kind === "land")
      .reduce((sum, i) => sum + Cart.unitPrice(i) * i.qty, 0);
  },
  total() {
    return Cart.modelTotal() + Cart.landTotal();
  },
};

const Wish = {
  all() {
    return Store.read(WISH_KEY, []);
  },
  has(id) {
    return Wish.all().indexOf(id) !== -1;
  },
  toggle(id) {
    const items = Wish.all();
    const i = items.indexOf(id);
    if (i === -1) items.push(id);
    else items.splice(i, 1);
    Store.write(WISH_KEY, items);
    return i === -1;
  },
  count() {
    return Wish.all().length;
  },
};
