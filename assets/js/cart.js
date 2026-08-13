/* =========================================================
   장바구니 — 목록 / 수량 / 삭제 / 합계
   ========================================================= */

(function () {
  "use strict";

  const itemsEl = document.getElementById("cart-items");
  if (!itemsEl) return;

  const countEl = document.getElementById("cart-count");
  const orderEl = document.getElementById("order-box");
  const clearBtn = document.getElementById("clear-cart");

  const VAT_RATE = 0.1;

  function render() {
    const items = Cart.all();

    /* 비어 있을 때 */
    if (items.length === 0) {
      itemsEl.innerHTML = `
        <div class="empty-state" style="border:0;padding:64px 20px">
          <p style="font-size:34px;margin-bottom:12px">🛒</p>
          <p><strong style="color:var(--ink)">장바구니가 비어 있습니다.</strong></p>
          <p class="small" style="margin-top:8px">마음에 드는 모델을 담아 구성을 저장해 보세요.</p>
          <p style="margin-top:22px"><a class="btn btn--primary btn--sm" href="models.html">모델 보러 가기</a></p>
        </div>`;
      countEl.textContent = "담긴 상품 0개";
      clearBtn.disabled = true;
      orderEl.innerHTML = `
        <h2 class="h3" style="margin-bottom:14px">결제 예정 금액</h2>
        <p class="small muted">담긴 상품이 없습니다.</p>`;
      return;
    }

    clearBtn.disabled = false;
    countEl.textContent = `담긴 상품 ${items.length}개`;

    itemsEl.innerHTML = items
      .map(function (item, i) {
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
              <a class="cart-item__name" href="model.html?id=${m.id}">${m.name}</a>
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
      })
      .join("");

    /* 주문 요약 */
    const productTotal = Cart.total();
    const vat = productTotal * VAT_RATE;
    const grand = productTotal + vat;

    orderEl.innerHTML = `
      <h2 class="h3" style="margin-bottom:14px">결제 예정 금액</h2>
      <div class="order-row"><span>상품 금액</span><span>${formatPrice(productTotal)}</span></div>
      <div class="order-row"><span>부가가치세 10%</span><span>${formatPrice(vat)}</span></div>
      <div class="order-row"><span>기초·운송·인입</span><span class="muted" style="font-weight:400">상담 시 산정</span></div>
      <div class="order-total">
        <span>합계</span>
        <b>${formatPrice(grand)}</b>
      </div>
      <div style="display:grid;gap:8px;margin-top:18px">
        <a class="btn btn--primary btn--block" href="contact.html?from=cart">이 구성으로 상담 신청</a>
        <a class="btn btn--ghost btn--block" href="estimate.html">부지 조건 넣고 총액 계산</a>
      </div>
      <p class="xsmall muted" style="margin-top:14px;line-height:1.7">
        기초공사, 운송·크레인, 상하수도·전기 인입, 인허가 대행 비용은 부지 조건에 따라 달라져
        합계에 포함되지 않았습니다.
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
