/* =========================================================
   장바구니 — 주택(model) + 토지(land) 두 종류를 함께 관리
   토지는 필지 단위라 수량 고정, 부가세 면세로 계산합니다.
   ========================================================= */

(function () {
  "use strict";

  const itemsEl = document.getElementById("cart-items");
  if (!itemsEl) return;

  const countEl = document.getElementById("cart-count");
  const orderEl = document.getElementById("order-box");
  const clearBtn = document.getElementById("clear-cart");

  const VAT_RATE = 0.1;

  /** 주택 한 줄 */
  function modelRow(item, i) {
    const m = getModel(item.id);
    if (!m) return "";
    const optLabels = (item.options || [])
      .map(function (oid) {
        const o = OPTIONS.find(function (x) { return x.id === oid; });
        return o ? `${o.label} (+${formatPrice(o.price)})` : null;
      })
      .filter(Boolean);

    return `
      <article class="cart-item">
        <a class="cart-item__media" href="model.html?id=${m.id}">
          <img src="${imgPath(m.images[0])}" alt="${m.name}" width="1600" height="1200" loading="lazy">
        </a>
        <div>
          <span class="tag tag--point">주택</span>
          <a class="cart-item__name" href="model.html?id=${m.id}" style="display:block;margin-top:4px">${m.name}</a>
          <p class="cart-item__opts">
            기본형 ${m.pyeong}평 · ${m.type}
            ${optLabels.length ? "<br>옵션 · " + optLabels.join("<br>옵션 · ") : "<br>추가 옵션 없음"}
          </p>
          <div class="cart-item__ctrl">
            <span class="qty">
              <button type="button" data-minus="${i}" aria-label="수량 줄이기">−</button>
              <input type="number" value="${item.qty}" min="1" max="99" data-qty="${i}" aria-label="${m.name} 수량">
              <button type="button" data-plus="${i}" aria-label="수량 늘리기">+</button>
            </span>
            <span class="small muted">단가 ${formatPrice(Cart.unitPrice(item))}</span>
          </div>
        </div>
        <div class="cart-item__right">
          <button class="cart-item__remove" type="button" data-remove="${i}" aria-label="${m.name} 삭제">×</button>
          <span class="cart-item__price">${formatPrice(Cart.unitPrice(item) * item.qty)}</span>
        </div>
      </article>`;
  }

  /** 토지 한 줄 */
  function landRow(item, i) {
    const l = getLand(item.id);
    if (!l) return "";
    return `
      <article class="cart-item">
        <a class="cart-item__media" href="land.html?id=${l.id}">
          <img src="${imgPath(l.images[0])}" alt="${l.title}" width="1600" height="1200" loading="lazy">
        </a>
        <div>
          <span class="tag" style="background:#e8f2ec;color:#2f7a52;font-weight:600">토지</span>
          <a class="cart-item__name" href="land.html?id=${l.id}" style="display:block;margin-top:4px">${l.title}</a>
          <p class="cart-item__opts">
            ${l.addr}<br>
            ${l.pyeong.toLocaleString("ko-KR")}평 · ${l.jimok} · ${l.zone}
            ${needsConversion(l) ? "<br><span style='color:#a9761a'>전용 허가 필요 (기간·부담금 추가)</span>" : ""}
          </p>
          <div class="cart-item__ctrl">
            <span class="small muted">필지 1건 · 부가세 면세</span>
          </div>
        </div>
        <div class="cart-item__right">
          <button class="cart-item__remove" type="button" data-remove="${i}" aria-label="${l.title} 삭제">×</button>
          <span class="cart-item__price">${formatPrice(l.price)}</span>
        </div>
      </article>`;
  }

  function render() {
    /* 삭제된 상품이 담겨 있으면 걸러냅니다 */
    const items = Cart.all().filter(Cart.exists);

    if (items.length === 0) {
      itemsEl.innerHTML = `
        <div class="empty-state" style="border:0;padding:64px 20px">
          <p style="font-size:34px;margin-bottom:12px">🛒</p>
          <p><strong style="color:var(--ink)">장바구니가 비어 있습니다.</strong></p>
          <p class="small" style="margin-top:8px">주택과 토지를 함께 담아 패키지로 상담받으실 수 있습니다.</p>
          <p class="btn-row" style="margin-top:22px;justify-content:center">
            <a class="btn btn--primary btn--sm" href="models.html">주택 모델 보기</a>
            <a class="btn btn--ghost btn--sm" href="lands.html">토지 매물 보기</a>
          </p>
        </div>`;
      countEl.textContent = "담긴 상품 0개";
      clearBtn.disabled = true;
      orderEl.innerHTML = `
        <h2 class="h3" style="margin-bottom:14px">결제 예정 금액</h2>
        <p class="small muted">담긴 상품이 없습니다.</p>`;
      return;
    }

    clearBtn.disabled = false;
    const modelCount = items.filter(function (i) { return i.kind === "model"; }).length;
    const landCount = items.filter(function (i) { return i.kind === "land"; }).length;
    countEl.textContent =
      `담긴 상품 ${items.length}개` +
      (modelCount && landCount ? ` (주택 ${modelCount} · 토지 ${landCount})` : "");

    itemsEl.innerHTML = Cart.all()
      .map(function (item, i) {
        if (!Cart.exists(item)) return "";
        return item.kind === "land" ? landRow(item, i) : modelRow(item, i);
      })
      .join("");

    /* ---- 주문 요약 ---- */
    const modelTotal = Cart.modelTotal();
    const landTotal = Cart.landTotal();
    const vat = modelTotal * VAT_RATE;
    const grand = modelTotal + vat + landTotal;

    let rows = "";
    if (modelTotal > 0) rows += `<div class="order-row"><span>주택 금액</span><span>${formatPrice(modelTotal)}</span></div>`;
    if (modelTotal > 0) rows += `<div class="order-row"><span>주택 부가세 10%</span><span>${formatPrice(vat)}</span></div>`;
    if (landTotal > 0) rows += `<div class="order-row"><span>토지 금액 <small class="muted">(면세)</small></span><span>${formatPrice(landTotal)}</span></div>`;
    rows += `<div class="order-row"><span>기초·운송·인입</span><span class="muted" style="font-weight:400">상담 시 산정</span></div>`;
    if (landTotal > 0) rows += `<div class="order-row"><span>취득세·중개보수</span><span class="muted" style="font-weight:400">별도</span></div>`;

    const packageHint =
      modelCount && landCount
        ? `<div class="alert alert--info" style="margin-top:14px">
             <span class="alert__icon" aria-hidden="true">✓</span>
             <span><strong>땅+집 패키지</strong>로 진행하면 토지 계약·인허가·기초공사·주택 설치를
             담당자 한 명이 한 번에 관리합니다.</span>
           </div>`
        : "";

    orderEl.innerHTML = `
      <h2 class="h3" style="margin-bottom:14px">결제 예정 금액</h2>
      ${rows}
      <div class="order-total"><span>합계</span><b>${formatPrice(grand)}</b></div>
      ${packageHint}
      <div style="display:grid;gap:8px;margin-top:18px">
        <a class="btn btn--primary btn--block" href="contact.html?from=cart">이 구성으로 상담 신청</a>
        <a class="btn btn--ghost btn--block" href="estimate.html">부지 조건 넣고 총액 계산</a>
      </div>
      <p class="xsmall muted" style="margin-top:14px;line-height:1.7">
        기초공사, 운송·크레인, 상하수도·전기 인입, 인허가 대행 비용은 부지 조건에 따라 달라져
        합계에 포함되지 않았습니다.${landTotal > 0 ? " 토지 취득세와 중개보수도 별도입니다." : ""}
      </p>`;
  }

  /* ---- 이벤트 위임 ---- */
  itemsEl.addEventListener("click", function (e) {
    const minus = e.target.closest("[data-minus]");
    const plus = e.target.closest("[data-plus]");
    const remove = e.target.closest("[data-remove]");
    if (minus) {
      const i = Number(minus.dataset.minus);
      Cart.setQty(i, Cart.all()[i].qty - 1);
    } else if (plus) {
      const i = Number(plus.dataset.plus);
      Cart.setQty(i, Cart.all()[i].qty + 1);
    } else if (remove) {
      Cart.remove(Number(remove.dataset.remove));
      toast("상품을 삭제했습니다.");
    } else {
      return;
    }
    render();
  });

  itemsEl.addEventListener("change", function (e) {
    const input = e.target.closest("[data-qty]");
    if (!input) return;
    Cart.setQty(Number(input.dataset.qty), parseInt(input.value, 10) || 1);
    render();
  });

  clearBtn.addEventListener("click", function () {
    if (!confirm("장바구니를 모두 비우시겠습니까?")) return;
    Cart.clear();
    render();
    toast("장바구니를 비웠습니다.");
  });

  render();
})();
