/* =========================================================
   토지 매물 상세 — ?id=<매물ID>
   갤러리 · 매물 정보 · 땅+집 패키지 계산 · 장바구니
   ========================================================= */

(function () {
  "use strict";

  const root = document.querySelector("[data-land-root]");
  if (!root) return;

  const id = new URLSearchParams(location.search).get("id");
  const land = getLand(id);

  /* ---- 없는 매물 ---- */
  if (!land) {
    document.title = "매물을 찾을 수 없습니다 — MODUHAUS";
    root.innerHTML = `
      <section class="section"><div class="wrap">
        <div class="empty-state">
          <h1 class="h3">요청하신 매물을 찾을 수 없습니다.</h1>
          <p class="small" style="margin-top:10px">거래가 완료되었거나 주소가 변경된 매물일 수 있습니다.</p>
          <p style="margin-top:22px"><a class="btn btn--primary btn--sm" href="lands.html">토지 매물 전체 보기</a></p>
        </div>
      </div></section>`;
    return;
  }

  /* ---- 메타 ---- */
  document.title = `${land.title} · ${land.pyeong}평 — MODUHAUS`;
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) {
    metaDesc.setAttribute(
      "content",
      `${land.addr} ${land.pyeong}평 ${land.jimok}. ${formatPrice(land.price)} (평당 ${Math.round(pricePerPyeong(land))}만원). ${land.zone} 건폐율 ${land.coverage}%.`
    );
  }

  const perPyeong = Math.round(pricePerPyeong(land));
  const maxArea = buildableArea(land);
  const fits = fittingModels(land);
  const conversion = needsConversion(land);
  const jimokInfo = JIMOK[land.jimok] || { note: "" };
  const onSale = land.status === "판매중";

  /* 취득세율 — 농지 3.4%, 그 외 4.6% */
  const taxRate = land.jimok === "전" || land.jimok === "답" ? 0.034 : 0.046;
  const acqTax = Math.round(land.price * taxRate);

  const otherLands = LANDS.filter(function (l) { return l.id !== land.id && l.status === "판매중"; })
    .sort(function (a, b) { return Math.abs(a.price - land.price) - Math.abs(b.price - land.price); })
    .slice(0, 3);

  root.innerHTML = `
  <section class="page-head">
    <div class="wrap">
      <nav class="breadcrumb" aria-label="현재 위치">
        <ol>
          <li><a href="index.html">홈</a></li>
          <li><a href="lands.html">토지 매물</a></li>
          <li><a href="lands.html?region=${land.regionKey}">${(LAND_REGIONS.find(function (r) { return r.key === land.regionKey; }) || {}).label || ""}</a></li>
          <li>${land.title}</li>
        </ol>
      </nav>
    </div>
  </section>

  <section class="section--tight">
    <div class="wrap detail-top">

      <div class="gallery">
        <div class="gallery__main">
          <img id="gallery-main-img" src="${imgPath(land.images[0])}" alt="${land.title} 부지 전경" width="1600" height="1200">
        </div>
        <div class="gallery__thumbs" role="tablist" aria-label="${land.title} 이미지"
             style="grid-template-columns:repeat(3,1fr)">
          ${land.images.map(function (name, i) {
            const caption = ["부지 전경", "지적도", "주변 환경"][i] || "이미지";
            return `<button class="gallery__thumb" type="button" role="tab" aria-selected="${i === 0}"
                     data-src="${imgPath(name)}" aria-label="${caption} 보기">
                     <img src="${imgPath(name)}" alt="" width="1600" height="1200" loading="lazy"></button>`;
          }).join("")}
        </div>
      </div>

      <div class="buy">
        <p class="buy__cat">${land.addr}</p>
        <h1 class="buy__name">${land.title}</h1>
        <p class="buy__tagline">${land.view}</p>

        <div class="buy__price">
          <p class="buy__now">
            <span class="buy__amount">${formatPrice(land.price)}</span>
          </p>
          <p class="buy__vat">
            평당 ${perPyeong.toLocaleString("ko-KR")}만원 · 토지는 부가세 면세 ·
            취득세 약 ${formatPrice(acqTax)} (${(taxRate * 100).toFixed(1)}%) 별도
          </p>
        </div>

        <dl class="buy__info">
          <div class="info-row"><dt>면적</dt><dd><strong>${land.pyeong.toLocaleString("ko-KR")}평</strong> (${land.sqm.toLocaleString("ko-KR")}㎡)</dd></div>
          <div class="info-row"><dt>지목 / 용도</dt><dd>${land.jimok} · ${land.zone}</dd></div>
          <div class="info-row"><dt>건폐율</dt><dd>${land.coverage}% — 바닥면적 <strong>최대 ${maxArea}평</strong></dd></div>
          <div class="info-row"><dt>진입로</dt><dd>${land.road}</dd></div>
          <div class="info-row"><dt>전기</dt><dd>${land.elec}</dd></div>
          <div class="info-row"><dt>상수도</dt><dd>${land.water}</dd></div>
          <div class="info-row"><dt>하수</dt><dd>${land.sewage}</dd></div>
          <div class="info-row"><dt>지형 / 방향</dt><dd>${land.slope} · ${land.aspect}</dd></div>
          <div class="info-row"><dt>등록일</dt><dd>${land.listedAt}</dd></div>
        </dl>

        ${
          conversion
            ? `<div class="alert alert--warn" style="margin-bottom:16px">
                 <span class="alert__icon" aria-hidden="true">!</span>
                 <span><strong>지목이 '${land.jimok}'입니다.</strong> ${jimokInfo.note}
                 인허가 기간이 6~10주 추가되고 부담금이 발생하므로 예산과 일정에 반영하세요.</span>
               </div>`
            : `<div class="alert alert--info" style="margin-bottom:16px">
                 <span class="alert__icon" aria-hidden="true">✓</span>
                 <span><strong>지목이 대지입니다.</strong> 전용 절차 없이 바로 건축 인허가를 진행할 수 있습니다.</span>
               </div>`
        }

        <div class="buy__actions">
          <button class="buy__wish" type="button" data-wish="${land.id}" aria-pressed="false" aria-label="찜하기">♥</button>
          <button class="btn btn--ghost" type="button" id="add-cart" ${onSale ? "" : "disabled"}>
            ${onSale ? "장바구니" : land.status}
          </button>
          <a class="btn btn--primary" id="consult" href="contact.html?land=${land.id}">
            ${onSale ? "매물 상담" : "대기 접수"}
          </a>
        </div>
        <p class="buy__note">
          현장 확인 없이 계약하지 않으셔도 됩니다. 상담 신청하시면 담당자가 부지 동행 답사를 잡아 드립니다.
        </p>
      </div>

    </div>
  </section>

  <!-- 매물 요약 -->
  <section class="section--tight">
    <div class="wrap">
      <dl class="land-facts">
        <div class="land-fact"><dt>대지면적</dt><dd>${land.pyeong.toLocaleString("ko-KR")}<small>평</small></dd></div>
        <div class="land-fact"><dt>평단가</dt><dd>${perPyeong.toLocaleString("ko-KR")}<small>만원</small></dd></div>
        <div class="land-fact"><dt>건축 가능 바닥면적</dt><dd>${maxArea}<small>평</small></dd></div>
        <div class="land-fact"><dt>놓을 수 있는 모델</dt><dd>${fits.length}<small>종</small></dd></div>
      </dl>
    </div>
  </section>

  <!-- 상세 설명 -->
  <section class="section">
    <div class="wrap">
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:32px">
        <div>
          <h2 class="h2" style="margin-bottom:14px">매물 소개</h2>
          <p class="muted" style="margin-bottom:24px">${land.summary}</p>
          <h3 class="h3" style="margin-bottom:12px">이 매물의 장점</h3>
          <ul class="tick-list">${land.features.map(function (f) { return `<li>${f}</li>`; }).join("")}</ul>
        </div>
        <div>
          <h3 class="h3" style="margin-bottom:12px">계약 전 확인하실 점</h3>
          <div style="display:grid;gap:10px">
            ${land.cautions.map(function (c) {
              return `<div class="alert alert--warn"><span class="alert__icon" aria-hidden="true">!</span><span>${c}</span></div>`;
            }).join("")}
          </div>
          <h3 class="h3" style="margin:26px 0 12px">토지 구입 시 추가 비용</h3>
          <table class="spec-table">
            <tbody>
              <tr><th scope="row">취득세</th><td>약 ${formatPrice(acqTax)} (${(taxRate * 100).toFixed(1)}%)</td></tr>
              <tr><th scope="row">중개보수</th><td>법정 요율에 따라 별도</td></tr>
              <tr><th scope="row">등기 비용</th><td>법무사 수수료 및 등록면허세 별도</td></tr>
              ${conversion ? '<tr><th scope="row">전용부담금</th><td>지목 변경에 따른 부담금 발생 (상담 시 산정)</td></tr>' : ""}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </section>

  <!-- 땅 + 집 패키지 -->
  <section class="section section--gray">
    <div class="wrap">
      <div class="sec-head">
        <div class="sec-head__text">
          <h2 class="h2">이 땅에 이 집을 놓으면</h2>
          <p class="sec-head__sub">건폐율 ${land.coverage}% 기준 바닥면적 ${maxArea}평까지 가능합니다. 모델을 골라 총액을 확인해 보세요.</p>
        </div>
      </div>

      ${
        fits.length === 0
          ? `<div class="empty-state">건폐율 제한으로 표준 모델을 놓기 어려운 부지입니다. 맞춤 설계를 문의해 주세요.</div>`
          : `<div class="package">
              <p class="opt-label">주택 모델 선택</p>
              <div class="package__pick" id="pkg-pick" role="group" aria-label="주택 모델 선택">
                ${fits.map(function (m) {
                  return `<button class="pkg-model" type="button" data-model="${m.id}" aria-pressed="false">
                    <strong>${m.name}</strong>
                    <span>${m.pyeong}평 · ${formatPrice(m.price)}</span>
                  </button>`;
                }).join("")}
              </div>
              <div class="pkg-sum" id="pkg-sum"></div>
              <div class="pkg-total">
                <span>예상 총액</span>
                <b id="pkg-total">—</b>
              </div>
              <p class="xsmall muted" style="margin-top:12px;line-height:1.7">
                취득세는 개산액이며, <strong>중개보수·등기비, 기초공사, 운송·크레인,
                상하수도·전기 인입, 인허가 대행, 토목 공사</strong>는 포함되지 않았습니다.
                ${conversion ? "지목 전용에 따른 부담금도 별도입니다. " : ""}정확한 총액은 견적 계산기 또는 상담에서 산정합니다.
              </p>
              <div class="btn-row" style="margin-top:16px">
                <button class="btn btn--primary" type="button" id="pkg-cart" disabled>땅+집 장바구니에 담기</button>
                <a class="btn btn--ghost" id="pkg-estimate" href="estimate.html">부지 조건 넣고 총액 계산</a>
              </div>
            </div>`
      }
    </div>
  </section>

  ${
    otherLands.length
      ? `<section class="section">
          <div class="wrap">
            <div class="sec-head">
              <div class="sec-head__text"><h2 class="h2">비슷한 가격대의 다른 매물</h2></div>
              <a class="sec-more" href="lands.html">전체보기</a>
            </div>
            <div class="product-grid product-grid--3">${otherLands.map(landCardHTML).join("")}</div>
          </div>
        </section>`
      : ""
  }`;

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

  /* 토지 장바구니 */
  const addBtn = document.getElementById("add-cart");
  if (addBtn && onSale) {
    addBtn.addEventListener("click", function () {
      const res = Cart.add("land", land.id);
      if (res.duplicated) toast("이미 장바구니에 담긴 매물입니다.", "cart.html", "장바구니 보기");
      else toast(`${land.title} 매물을 장바구니에 담았습니다.`, "cart.html", "장바구니 보기");
    });
  }

  /* ---- 땅 + 집 패키지 ---- */
  const pick = document.getElementById("pkg-pick");
  if (pick) {
    const sumEl = document.getElementById("pkg-sum");
    const totalEl = document.getElementById("pkg-total");
    const cartBtn = document.getElementById("pkg-cart");
    const estBtn = document.getElementById("pkg-estimate");
    let selected = null;

    function line(label, value) {
      return `<div class="pkg-row"><span>${label}</span><span>${value}</span></div>`;
    }

    function renderSum() {
      if (!selected) {
        sumEl.innerHTML = line("토지 (부가세 면세)", formatPrice(land.price));
        totalEl.textContent = formatPrice(land.price);
        cartBtn.disabled = true;
        cartBtn.textContent = "모델을 선택하세요";
        estBtn.href = "estimate.html";
        return;
      }
      const vat = selected.price * 0.1;
      const total = land.price + selected.price + vat;
      sumEl.innerHTML =
        line("토지 (부가세 면세)", formatPrice(land.price)) +
        line(`주택 · ${selected.name} (${selected.pyeong}평)`, formatPrice(selected.price)) +
        line("주택 부가세 10%", formatPrice(vat)) +
        line("취득세 (토지)", "약 " + formatPrice(acqTax));
      totalEl.textContent = formatPrice(total + acqTax);
      cartBtn.disabled = !onSale;
      cartBtn.textContent = onSale ? "땅+집 장바구니에 담기" : land.status;
      estBtn.href = "estimate.html?model=" + selected.id;
    }

    pick.addEventListener("click", function (e) {
      const btn = e.target.closest(".pkg-model");
      if (!btn) return;
      selected = getModel(btn.dataset.model);
      pick.querySelectorAll(".pkg-model").forEach(function (b) {
        b.setAttribute("aria-pressed", String(b === btn));
      });
      renderSum();
    });

    cartBtn.addEventListener("click", function () {
      if (!selected) return;
      const landRes = Cart.add("land", land.id);
      Cart.add("model", selected.id, [], 1);
      toast(
        landRes.duplicated
          ? `${selected.name} 을(를) 추가했습니다. 토지는 이미 담겨 있습니다.`
          : `토지와 ${selected.name} 을(를) 장바구니에 담았습니다.`,
        "cart.html",
        "장바구니 보기"
      );
    });

    renderSum();
  }
})();
