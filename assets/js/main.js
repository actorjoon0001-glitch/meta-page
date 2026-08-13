/* =========================================================
   전 페이지 공통 스크립트
   - 상단 띠배너 / 헤더 / 카테고리 GNB / 푸터 렌더
   - 검색, 장바구니·찜 배지
   - 상품 카드 렌더러
   - 토스트, FAQ 아코디언
   ========================================================= */

/* ---- 토스트 ---------------------------------------------------------- */
let toastTimer = null;
function toast(message, linkHref, linkText) {
  let el = document.querySelector(".toast");
  if (!el) {
    el = document.createElement("div");
    el.className = "toast";
    el.setAttribute("role", "status");
    document.body.appendChild(el);
  }
  el.innerHTML = `<span>${message}</span>` + (linkHref ? `<a href="${linkHref}">${linkText}</a>` : "");
  el.classList.add("is-open");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { el.classList.remove("is-open"); }, 3200);
}

/* ---- 상품 카드 ------------------------------------------------------- */
/**
 * @param {object} m     상품
 * @param {object} [opt] { rank: number } 랭킹 뱃지 표시
 */
function productCardHTML(m, opt) {
  opt = opt || {};
  const rate = discountRate(m);
  const roomText = m.rooms === 0 ? "오픈플랜" : `방${m.rooms}`;
  const flags = (m.badges || [])
    .map(function (b) {
      const cls = b === "NEW" ? "flag flag--new" : "flag";
      return `<span class="${cls}">${b}</span>`;
    })
    .join("");

  return `
    <article class="card" data-id="${m.id}">
      <div class="card__media">
        <a class="card__link" href="model.html?id=${m.id}">
          <img src="${imgPath(m.images[0])}" alt="${m.name} 외관" loading="lazy" width="1600" height="1200">
        </a>
        ${opt.rank ? `<span class="card__rank${opt.rank <= 3 ? " card__rank--top" : ""}">${opt.rank}</span>` : ""}
        <div class="card__flags">${rate ? `<span class="flag flag--sale">${rate}%</span>` : ""}${flags}</div>
        <button class="wish-btn" type="button" data-wish="${m.id}"
                aria-pressed="false" aria-label="${m.name} 찜하기">♥</button>
      </div>
      <div class="card__body">
        <p class="card__cat">${m.type} · ${m.pyeong}평</p>
        <h3 class="card__name"><a href="model.html?id=${m.id}">${m.name}</a></h3>
        <p class="card__desc">${m.tagline}</p>
        <p class="card__price">
          ${rate ? `<span class="card__rate">${rate}%</span>` : ""}
          <span class="card__now">${formatPrice(m.price)}</span>
          ${rate ? `<span class="card__was">${formatPrice(m.listPrice)}</span>` : ""}
        </p>
        <p class="card__meta">
          <span class="stars" aria-label="별점 ${m.rating}점">${starString(m.rating)}</span>
          <span>${m.rating.toFixed(1)}</span>
          <span>·</span>
          <span>후기 ${m.reviews.toLocaleString("ko-KR")}</span>
        </p>
        <p class="card__tags">
          <span class="tag">${roomText}</span>
          <span class="tag">욕실${m.baths}</span>
          <span class="tag tag--point">${m.period.split(" · ")[1] || "설치 1일"}</span>
        </p>
      </div>
    </article>`;
}

/* ---- 토지 매물 카드 --------------------------------------------------- */
function landCardHTML(l) {
  const perPyeong = pricePerPyeong(l);
  const sold = l.status !== "판매중";
  const flags = (l.badges || [])
    .map(function (b) {
      const cls = b === "오션뷰" ? "flag flag--ocean" : b === "가성비" ? "flag flag--value" : "flag";
      return `<span class="${cls}">${b}</span>`;
    })
    .join("");

  return `
    <article class="card card--land${sold ? " is-closed" : ""}" data-id="${l.id}">
      <div class="card__media">
        <a class="card__link" href="land.html?id=${l.id}">
          <img src="${imgPath(l.images[0])}" alt="${l.title} 부지 전경" loading="lazy" width="1600" height="1200">
        </a>
        <div class="card__flags">${l.isNew ? '<span class="flag flag--new">NEW</span>' : ""}${flags}</div>
        <button class="wish-btn" type="button" data-wish="${l.id}"
                aria-pressed="false" aria-label="${l.title} 찜하기">♥</button>
        ${sold ? `<span class="card__status">${l.status}</span>` : ""}
      </div>
      <div class="card__body">
        <p class="card__cat">${l.addr}</p>
        <h3 class="card__name"><a href="land.html?id=${l.id}">${l.title}</a></h3>
        <p class="card__price">
          <span class="card__now">${formatPrice(l.price)}</span>
          <span class="card__per">평당 ${Math.round(perPyeong).toLocaleString("ko-KR")}만원</span>
        </p>
        <p class="card__meta">
          <span>${l.pyeong.toLocaleString("ko-KR")}평</span><span>·</span>
          <span>${l.sqm.toLocaleString("ko-KR")}㎡</span><span>·</span>
          <span>${l.aspect}</span>
        </p>
        <p class="card__tags">
          <span class="tag ${needsConversion(l) ? "" : "tag--point"}">${l.jimok}</span>
          <span class="tag">${l.zone}</span>
          <span class="tag">건폐율 ${l.coverage}%</span>
        </p>
      </div>
    </article>`;
}

/* ---- 공통 크롬(헤더/푸터) 렌더 --------------------------------------- */
(function () {
  "use strict";

  const here = location.pathname.split("/").pop() || "index.html";

  /* 헤더 */
  const headerHost = document.querySelector("[data-chrome-header]");
  if (headerHost) {
    headerHost.outerHTML = `
      <div class="topbar">
        <span class="wrap">🚚 <strong>8월 계약 혜택</strong> — 전 모델 야외 데크 3평 무료 시공 &nbsp;·&nbsp;
        <a href="contact.html">상담 신청하기</a></span>
      </div>

      <header class="header">
        <div class="wrap header__main">
          <a class="logo" href="index.html">
            <span class="logo__mark" aria-hidden="true"></span><span data-site="brand">MODUHAUS</span>
          </a>

          <form class="search" role="search" id="search-form">
            <label class="sr-only" for="search-input">상품 검색</label>
            <input id="search-input" type="search" name="q" placeholder="모델명, 평형, 용도로 검색 (예: 15평, 스테이)" autocomplete="off">
            <button type="submit" aria-label="검색">
              <svg width="17" height="17" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                <circle cx="8" cy="8" r="6" stroke="currentColor" stroke-width="1.8"/>
                <path d="M12.5 12.5L16 16" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
              </svg>
            </button>
          </form>

          <div class="utils">
            <a class="util" href="models.html?wish=1">
              <span class="util__icon">♡</span><span>찜</span>
              <span class="util__badge" data-wish-badge hidden>0</span>
            </a>
            <a class="util" href="cart.html">
              <span class="util__icon">🛒</span><span>장바구니</span>
              <span class="util__badge" data-cart-badge hidden>0</span>
            </a>
            <a class="util" href="contact.html">
              <span class="util__icon">☎</span><span>상담</span>
            </a>
          </div>
        </div>

        <nav class="gnb" aria-label="카테고리">
          <div class="wrap">
            <ul class="gnb__list">
              <li><a class="gnb__link" href="models.html">전체 모델</a></li>
              ${CATEGORIES.map(
                (c) => `<li><a class="gnb__link" href="models.html?type=${c.key}">${c.label}</a></li>`
              ).join("")}
              <li><a class="gnb__link gnb__link--land" href="lands.html">🌳 토지 매물</a></li>
              <li><a class="gnb__link gnb__link--accent" href="estimate.html">견적 계산</a></li>
              <li><a class="gnb__link" href="process.html">시공 절차</a></li>
              <li><a class="gnb__link" href="about.html">회사 소개</a></li>
            </ul>
          </div>
        </nav>
      </header>`;
  }

  /* 푸터 */
  const footerHost = document.querySelector("[data-chrome-footer]");
  if (footerHost) {
    footerHost.outerHTML = `
      <footer class="footer">
        <div class="wrap">
          <div class="footer__top">
            <div>
              <a class="logo" href="index.html">
                <span class="logo__mark" aria-hidden="true"></span><span data-site="brand">MODUHAUS</span>
              </a>
              <p style="margin-top:12px" data-site="tagline"></p>
              <p style="margin-top:12px">
                <a href="tel:1600-0000" data-site="phone"></a> ·
                <a href="mailto:hello@moduhaus.example" data-site="email"></a>
              </p>
              <p class="xsmall" style="margin-top:6px" data-site="hours"></p>
            </div>
            <div>
              <h4>상품</h4>
              <ul class="footer__links">
                <li><a href="models.html">주택 전체 모델</a></li>
                <li><a href="lands.html">토지 매물</a></li>
                <li><a href="lands.html?sort=price-asc">낮은 가격 토지</a></li>
                <li><a href="estimate.html">견적 계산기</a></li>
              </ul>
            </div>
            <div>
              <h4>이용 안내</h4>
              <ul class="footer__links">
                <li><a href="process.html">시공 절차</a></li>
                <li><a href="process.html#faq">자주 묻는 질문</a></li>
                <li><a href="process.html#warranty">보증 · A/S</a></li>
                <li><a href="about.html">회사 소개</a></li>
              </ul>
            </div>
            <div>
              <h4>고객센터</h4>
              <ul class="footer__links">
                <li><a href="contact.html">상담 신청</a></li>
                <li><a href="about.html#showroom">쇼룸 방문 예약</a></li>
                <li><a href="cart.html">장바구니</a></li>
              </ul>
            </div>
          </div>
          <div class="footer__bottom">
            <p class="footer__legal">
              <span data-site="brandKo"></span> · 대표 <span data-site="ceo"></span> ·
              사업자등록번호 <span data-site="bizNo"></span><br>
              <span data-site="address"></span><br>
              본 사이트의 가격·사양·후기는 구조 예시용 샘플이며 실제 계약 조건과 다를 수 있습니다.
            </p>
            <p>© <span data-year></span> <span data-site="brand"></span>.</p>
          </div>
        </div>
      </footer>`;
  }

  /* SITE 데이터 바인딩 */
  document.querySelectorAll("[data-site]").forEach(function (el) {
    const key = el.getAttribute("data-site");
    if (!(key in SITE)) return;
    if (el.tagName === "A" && key === "phone") {
      el.textContent = SITE.phone;
      el.setAttribute("href", SITE.phoneHref);
    } else if (el.tagName === "A" && key === "email") {
      el.textContent = SITE.email;
      el.setAttribute("href", "mailto:" + SITE.email);
    } else {
      el.textContent = SITE[key];
    }
  });

  /* 현재 카테고리 강조 */
  const currentType = new URLSearchParams(location.search).get("type");
  document.querySelectorAll(".gnb__link").forEach(function (link) {
    const url = new URL(link.getAttribute("href"), location.href);
    const file = url.pathname.split("/").pop();
    const type = url.searchParams.get("type");
    if (file !== here) return;
    if (here === "models.html") {
      if ((type || null) === (currentType || null)) link.classList.add("is-active");
    } else {
      link.setAttribute("aria-current", "page");
    }
  });

  /* 검색 → 목록 페이지로 */
  const searchForm = document.getElementById("search-form");
  if (searchForm) {
    const input = searchForm.querySelector("input");
    input.value = new URLSearchParams(location.search).get("q") || "";
    searchForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const q = input.value.trim();
      location.href = "models.html" + (q ? "?q=" + encodeURIComponent(q) : "");
    });
  }

  /* 배지 갱신 */
  function refreshBadges() {
    const c = Cart.count();
    const w = Wish.count();
    document.querySelectorAll("[data-cart-badge]").forEach(function (el) {
      el.textContent = c > 99 ? "99+" : String(c);
      el.hidden = c === 0;
    });
    document.querySelectorAll("[data-wish-badge]").forEach(function (el) {
      el.textContent = w > 99 ? "99+" : String(w);
      el.hidden = w === 0;
    });
  }
  refreshBadges();
  document.addEventListener("store:change", refreshBadges);

  /* 찜 버튼 (이벤트 위임 — 동적 카드에도 적용) */
  function syncWishButtons() {
    document.querySelectorAll("[data-wish]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", String(Wish.has(btn.dataset.wish)));
    });
  }
  document.addEventListener("click", function (e) {
    const btn = e.target.closest("[data-wish]");
    if (!btn) return;
    e.preventDefault();
    const id = btn.dataset.wish;
    const added = Wish.toggle(id);
    syncWishButtons();
    const land = getLand(id);
    const m = land ? null : getModel(id);
    const name = land ? land.title : m ? m.name : "상품";
    const listHref = land ? "lands.html?wish=1" : "models.html?wish=1";
    toast(
      added ? `${name} 찜했습니다.` : "찜을 해제했습니다.",
      added ? listHref : null,
      added ? "찜 목록 보기" : null
    );
  });
  document.addEventListener("store:change", syncWishButtons);
  syncWishButtons();

  /* FAQ 아코디언 (위임) */
  document.addEventListener("click", function (e) {
    const btn = e.target.closest(".faq__q");
    if (!btn) return;
    const panel = document.getElementById(btn.getAttribute("aria-controls"));
    const open = btn.getAttribute("aria-expanded") === "true";
    btn.setAttribute("aria-expanded", String(!open));
    if (panel) panel.classList.toggle("is-open", !open);
  });

  /* 연도 */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });
})();
