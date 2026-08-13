/* =========================================================
   상품 상세 — ?id=<모델ID>
   갤러리 · 옵션 선택 구매박스 · 탭(상세/사양/후기/배송) · 모바일 구매바
   ========================================================= */

(function () {
  "use strict";

  const root = document.querySelector("[data-model-root]");
  if (!root) return;

  const id = new URLSearchParams(location.search).get("id");
  const m = getModel(id);

  /* ---- 없는 상품 ---- */
  if (!m) {
    document.title = "상품을 찾을 수 없습니다 — MODUHAUS";
    root.innerHTML = `
      <section class="section"><div class="wrap">
        <div class="empty-state">
          <h1 class="h3">요청하신 상품을 찾을 수 없습니다.</h1>
          <p class="small" style="margin-top:10px">주소가 변경되었거나 판매가 종료된 모델일 수 있습니다.</p>
          <p style="margin-top:22px"><a class="btn btn--primary btn--sm" href="models.html">전체 모델 보기</a></p>
        </div>
      </div></section>`;
    return;
  }

  /* ---- 메타 ---- */
  const rate = discountRate(m);
  document.title = `${m.name} ${m.pyeong}평 ${m.type} — MODUHAUS`;
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) {
    metaDesc.setAttribute(
      "content",
      `${m.name} — ${m.tagline}. ${m.pyeong}평(${m.sqm}㎡), ${formatPrice(m.price)}. 후기 ${m.reviews}건 평점 ${m.rating}.`
    );
  }

  const roomText = m.rooms === 0 ? "오픈 플랜" : `${m.rooms}개`;
  const modules = moduleCount(m);
  const productReviews = REVIEWS.filter(function (r) { return r.model === m.id; });
  const related = MODELS.filter(function (x) { return x.id !== m.id; })
    .sort(function (a, b) { return Math.abs(a.pyeong - m.pyeong) - Math.abs(b.pyeong - m.pyeong); })
    .slice(0, 4);

  /* 별점 분포 (평점 기반 가상 분포 — 실제 데이터 연결 시 교체) */
  const dist = [5, 4, 3, 2, 1].map(function (star) {
    const base = { 5: 0.72, 4: 0.2, 3: 0.05, 2: 0.02, 1: 0.01 }[star];
    return { star: star, pct: Math.round(base * 100) };
  });

  root.innerHTML = `
  <section class="page-head">
    <div class="wrap">
      <nav class="breadcrumb" aria-label="현재 위치">
        <ol>
          <li><a href="index.html">홈</a></li>
          <li><a href="models.html">전체 모델</a></li>
          <li><a href="models.html?type=${m.typeKey}">${m.type}</a></li>
          <li>${m.name}</li>
        </ol>
      </nav>
    </div>
  </section>

  <section class="section--tight">
    <div class="wrap detail-top">

      <div class="gallery">
        <div class="gallery__main">
          <img id="gallery-main-img" src="${imgPath(m.images[0])}" alt="${m.name} 대표 이미지" width="1600" height="1200">
        </div>
        <div class="gallery__thumbs" role="tablist" aria-label="${m.name} 이미지">
          ${m.images.map(function (name, i) {
            return `<button class="gallery__thumb" type="button" role="tab" aria-selected="${i === 0}"
                     data-src="${imgPath(name)}" aria-label="이미지 ${i + 1}">
                     <img src="${imgPath(name)}" alt="" width="1600" height="1200" loading="lazy"></button>`;
          }).join("")}
        </div>
      </div>

      <div class="buy">
        <p class="buy__cat">${m.type} · ${m.pyeong}평 (${m.sqm}㎡)</p>
        <h1 class="buy__name">${m.name}</h1>
        <p class="buy__tagline">${m.tagline}</p>
        <p class="buy__rating">
          <span class="stars">${starString(m.rating)}</span>
          <strong style="color:var(--ink)">${m.rating.toFixed(1)}</strong>
          <a href="#tab-review">후기 ${m.reviews.toLocaleString("ko-KR")}건</a>
          <span>·</span><span>누적 ${m.sold.toLocaleString("ko-KR")}동 설치</span>
        </p>

        <div class="buy__price">
          ${rate ? `<p class="buy__was">${formatPrice(m.listPrice)}</p>` : ""}
          <p class="buy__now">
            ${rate ? `<span class="buy__rate">${rate}%</span>` : ""}
            <span class="buy__amount">${formatPrice(m.price)}</span>
          </p>
          <p class="buy__vat">부가세 별도 · 기초공사/운송/인입/인허가 별도</p>
        </div>

        <dl class="buy__info">
          <div class="info-row"><dt>방 / 욕실</dt><dd>${roomText} / ${m.baths}개</dd></div>
          <div class="info-row"><dt>제작 · 설치</dt><dd>${m.period}</dd></div>
          <div class="info-row"><dt>운송</dt><dd>모듈 ${modules}개 · 트레일러 ${modules}대 + 크레인</dd></div>
          <div class="info-row"><dt>보증</dt><dd><strong>구조체 10년</strong> · 방수 5년 · 설비 2년</dd></div>
        </dl>

        <div class="opt-block">
          <p class="opt-label">추가 옵션 선택 <span class="muted" style="font-weight:400">(선택 사항)</span></p>
          <label class="sr-only" for="opt-select">추가 옵션</label>
          <select class="select" id="opt-select" style="width:100%">
            <option value="">옵션을 선택하세요</option>
            ${OPTIONS.map(function (o) {
              return `<option value="${o.id}">${o.label} (+${formatPrice(o.price)})</option>`;
            }).join("")}
          </select>

          <div class="picked" id="picked-list">
            <div class="picked__item" data-base>
              <div>
                <span class="picked__name">${m.name} <span class="muted" style="font-weight:400">기본형</span></span>
                <span class="picked__meta">${m.pyeong}평 · ${m.type}</span>
              </div>
              <div style="display:flex;align-items:center;gap:10px">
                <span class="qty">
                  <button type="button" id="qty-minus" aria-label="수량 줄이기">−</button>
                  <input type="number" id="qty-input" value="1" min="1" max="99" aria-label="수량">
                  <button type="button" id="qty-plus" aria-label="수량 늘리기">+</button>
                </span>
                <span class="picked__price" id="base-price">${formatPrice(m.price)}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="buy__total">
          <span>총 상품금액</span>
          <b id="buy-total">${formatPrice(m.price)}</b>
        </div>

        <div class="buy__actions">
          <button class="buy__wish" type="button" data-wish="${m.id}" aria-pressed="false" aria-label="찜하기">♥</button>
          <button class="btn btn--ghost" type="button" id="add-cart">장바구니</button>
          <a class="btn btn--primary" id="buy-now" href="contact.html?model=${m.id}">구매 상담</a>
        </div>
        <p class="buy__note">
          모듈러 주택은 부지 확인 후 계약이 진행됩니다. 장바구니에 담아 구성을 저장해 두시면
          상담 시 그대로 이어서 진행할 수 있습니다.
        </p>
      </div>

    </div>
  </section>

  <!-- 탭 -->
  <div class="tabs">
    <div class="wrap">
      <div class="tabs__list" role="tablist" aria-label="상품 정보">
        <button class="tab" type="button" role="tab" aria-selected="true" data-tab="detail">상세정보</button>
        <button class="tab" type="button" role="tab" aria-selected="false" data-tab="spec">사양</button>
        <button class="tab" type="button" role="tab" aria-selected="false" data-tab="review">후기 (${m.reviews.toLocaleString("ko-KR")})</button>
        <button class="tab" type="button" role="tab" aria-selected="false" data-tab="ship">배송·설치</button>
      </div>
    </div>
  </div>

  <section class="section" id="tab-detail" role="tabpanel">
    <div class="wrap">
      <h2 class="h2" style="margin-bottom:16px">상품 상세</h2>
      <p class="muted" style="margin-bottom:28px;max-width:70ch">${m.summary}</p>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:32px">
        <div>
          <h3 class="h3" style="margin-bottom:14px">이 모델의 특징</h3>
          <ul class="tick-list">${m.features.map(function (f) { return `<li>${f}</li>`; }).join("")}</ul>
        </div>
        <div>
          <h3 class="h3" style="margin-bottom:14px">기본 포함 내역</h3>
          <ul class="tick-list">
            <li>본체 구조·외장·내장 마감 일체</li>
            <li>주방 가구, 화장실 도기·수전</li>
            <li>냉난방기 및 난방 설비</li>
            <li>전기 배선, 분전반, 조명</li>
            <li>급배수 배관 (본체 외부 1m까지)</li>
            <li>출하 전 78개 항목 품질 검수</li>
          </ul>
        </div>
      </div>

      <div style="margin-top:32px;display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px">
        ${m.images.slice(1).map(function (name, i) {
          return `<img src="${imgPath(name)}" alt="${m.name} 상세 이미지 ${i + 1}"
                   loading="lazy" width="1600" height="1200" style="border-radius:var(--r);width:100%">`;
        }).join("")}
      </div>
    </div>
  </section>

  <section class="section section--gray" id="tab-spec" role="tabpanel" hidden>
    <div class="wrap">
      <h2 class="h2" style="margin-bottom:20px">상세 사양</h2>
      <table class="spec-table">
        <caption class="sr-only">${m.name} 상세 사양표</caption>
        <tbody>
          ${Object.keys(m.specs).map(function (k) {
            return `<tr><th scope="row">${k}</th><td>${m.specs[k]}</td></tr>`;
          }).join("")}
        </tbody>
      </table>
      <p class="xsmall muted" style="margin-top:16px">
        자재 수급 상황에 따라 동등 이상 사양으로 대체될 수 있으며, 변경 시 사전에 안내드립니다.
      </p>
    </div>
  </section>

  <section class="section" id="tab-review" role="tabpanel" hidden>
    <div class="wrap">
      <h2 class="h2" style="margin-bottom:20px">구매 후기</h2>

      <div class="review-summary">
        <div class="review-score">
          <b>${m.rating.toFixed(1)}</b>
          <span class="stars" style="font-size:16px">${starString(m.rating)}</span>
          <p class="small muted" style="margin-top:4px">${m.reviews.toLocaleString("ko-KR")}건</p>
        </div>
        <div class="review-bars">
          ${dist.map(function (d) {
            return `<div class="review-bar">
              <span>${d.star}점</span>
              <span class="review-bar__track"><span class="review-bar__fill" style="width:${d.pct}%"></span></span>
              <span>${d.pct}%</span>
            </div>`;
          }).join("")}
        </div>
      </div>

      ${
        productReviews.length
          ? productReviews.map(function (r) {
              return `<article class="review-item">
                <div class="review-item__head">
                  <span class="stars">${starString(r.rating)}</span>
                  <span class="review-item__name">${r.name}</span>
                  <span class="review-item__meta">${r.region} · ${r.date}</span>
                </div>
                <p>${r.text}</p>
              </article>`;
            }).join("")
          : `<p class="muted small">아직 등록된 후기 본문이 없습니다. 설치가 완료된 고객님께 후기를 요청드리고 있습니다.</p>`
      }
    </div>
  </section>

  <section class="section section--gray" id="tab-ship" role="tabpanel" hidden>
    <div class="wrap">
      <h2 class="h2" style="margin-bottom:20px">배송 · 설치 안내</h2>
      <table class="spec-table">
        <tbody>
          <tr><th scope="row">제작 기간</th><td>${m.period}</td></tr>
          <tr><th scope="row">운송 방식</th><td>${m.specs["운송 방식"]}</td></tr>
          <tr><th scope="row">설치 조건</th><td>폭 4m 이상 진입로, 크레인 작업 반경 확보 필요. 상담 시 현장 확인 후 확정합니다.</td></tr>
          <tr><th scope="row">기초공사</th><td>독립기초 450만원 / 매트기초 1,150만원 / 파일기초 2,100만원 (지반에 따라 상이)</td></tr>
          <tr><th scope="row">지역별 운송비</th><td>${REGIONS.map(function (r) {
            return r.price === 0 ? r.label + " 기본" : r.label + " +" + formatPrice(r.price * modules);
          }).join(" · ")}</td></tr>
          <tr><th scope="row">결제 조건</th><td>계약금 20% · 중도금 60% · 잔금 20%</td></tr>
          <tr><th scope="row">취소 · 환불</th><td>공장 제작 착수 전 계약 해지 시 계약금 환불. 착수 후에는 진행 공정률에 따라 정산합니다.</td></tr>
        </tbody>
      </table>
      <div class="note-box" style="margin-top:20px">
        토목·성토·옹벽 등 대지 조성, 진입로 개설, 조경, 지자체 부담금(농지전용·개발행위 등)은
        부지 조건에 따라 크게 달라져 별도로 산정합니다.
      </div>
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      <div class="sec-head">
        <div class="sec-head__text"><h2 class="h2">비슷한 크기의 다른 모델</h2></div>
        <a class="sec-more" href="models.html">전체보기</a>
      </div>
      <div class="product-grid">${related.map(function (x) { return productCardHTML(x); }).join("")}</div>
    </div>
  </section>

  <!-- 모바일 하단 구매바 -->
  <div class="buybar">
    <div class="buybar__price">
      <b id="buybar-total">${formatPrice(m.price)}</b>
      <span>부가세 별도 · 설치비 별도</span>
    </div>
    <button class="btn btn--ghost" type="button" id="add-cart-mobile">장바구니</button>
    <a class="btn btn--primary" href="contact.html?model=${m.id}">구매 상담</a>
  </div>`;

  document.body.classList.add("has-buybar");

  /* ================= 인터랙션 ================= */

  /* 갤러리 */
  const mainImg = document.getElementById("gallery-main-img");
  root.querySelectorAll(".gallery__thumb").forEach(function (btn) {
    btn.addEventListener("click", function () {
      mainImg.src = btn.dataset.src;
      root.querySelectorAll(".gallery__thumb").forEach(function (b) {
        b.setAttribute("aria-selected", String(b === btn));
      });
    });
  });

  /* ---- 옵션 / 수량 ---- */
  const optSelect = document.getElementById("opt-select");
  const pickedList = document.getElementById("picked-list");
  const qtyInput = document.getElementById("qty-input");
  const totalEl = document.getElementById("buy-total");
  const barTotalEl = document.getElementById("buybar-total");

  let picked = []; // 선택된 옵션 id 배열

  function optionTotal() {
    return picked.reduce(function (sum, oid) {
      const o = OPTIONS.find(function (x) { return x.id === oid; });
      return sum + (o ? o.price : 0);
    }, 0);
  }

  function qty() {
    return Math.max(1, Math.min(99, parseInt(qtyInput.value, 10) || 1));
  }

  function renderPicked() {
    /* 기본 상품 행은 유지하고 옵션 행만 다시 그림 */
    pickedList.querySelectorAll("[data-opt-row]").forEach(function (el) { el.remove(); });
    picked.forEach(function (oid) {
      const o = OPTIONS.find(function (x) { return x.id === oid; });
      if (!o) return;
      const row = document.createElement("div");
      row.className = "picked__item";
      row.setAttribute("data-opt-row", oid);
      row.innerHTML = `
        <div>
          <span class="picked__name">${o.label}</span>
          <span class="picked__meta">${o.desc}</span>
        </div>
        <div style="display:flex;align-items:center">
          <span class="picked__price">+${formatPrice(o.price)}</span>
          <button class="picked__del" type="button" data-remove="${oid}" aria-label="${o.label} 옵션 삭제">×</button>
        </div>`;
      pickedList.appendChild(row);
    });
    updateTotal();
  }

  function updateTotal() {
    const total = (m.price + optionTotal()) * qty();
    totalEl.textContent = formatPrice(total);
    barTotalEl.textContent = formatPrice(total);
    document.getElementById("base-price").textContent = formatPrice(m.price * qty());
  }

  optSelect.addEventListener("change", function () {
    const id = optSelect.value;
    optSelect.value = "";
    if (!id) return;
    if (picked.indexOf(id) !== -1) {
      toast("이미 선택한 옵션입니다.");
      return;
    }
    picked.push(id);
    renderPicked();
  });

  pickedList.addEventListener("click", function (e) {
    const del = e.target.closest("[data-remove]");
    if (!del) return;
    picked = picked.filter(function (x) { return x !== del.dataset.remove; });
    renderPicked();
  });

  document.getElementById("qty-minus").addEventListener("click", function () {
    qtyInput.value = Math.max(1, qty() - 1);
    updateTotal();
  });
  document.getElementById("qty-plus").addEventListener("click", function () {
    qtyInput.value = Math.min(99, qty() + 1);
    updateTotal();
  });
  qtyInput.addEventListener("change", function () {
    qtyInput.value = qty();
    updateTotal();
  });

  /* ---- 장바구니 ---- */
  function addToCart() {
    Cart.add("model", m.id, picked.slice(), qty());
    toast(`${m.name} 상품을 장바구니에 담았습니다.`, "cart.html", "장바구니 보기");
  }
  document.getElementById("add-cart").addEventListener("click", addToCart);
  document.getElementById("add-cart-mobile").addEventListener("click", addToCart);

  /* 구매 상담 링크에 선택 옵션 전달 */
  function syncConsultLink() {
    const q = new URLSearchParams({ model: m.id });
    if (picked.length) q.set("options", picked.join(","));
    document.getElementById("buy-now").href = "contact.html?" + q.toString();
  }
  pickedList.addEventListener("click", syncConsultLink);
  optSelect.addEventListener("change", syncConsultLink);

  /* ---- 탭 ---- */
  const tabs = root.querySelectorAll(".tab");
  const panels = { detail: "tab-detail", spec: "tab-spec", review: "tab-review", ship: "tab-ship" };

  function selectTab(key, scroll) {
    tabs.forEach(function (t) { t.setAttribute("aria-selected", String(t.dataset.tab === key)); });
    Object.keys(panels).forEach(function (k) {
      document.getElementById(panels[k]).hidden = k !== key;
    });
    if (scroll) {
      const tabsEl = root.querySelector(".tabs");
      const y = window.scrollY + tabsEl.getBoundingClientRect().top - 120;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  }
  tabs.forEach(function (t) {
    t.addEventListener("click", function () { selectTab(t.dataset.tab, true); });
  });
  /* 후기 링크 → 후기 탭 */
  root.querySelectorAll('a[href="#tab-review"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      selectTab("review", true);
    });
  });

  renderPicked();
})();
