/* =========================================================
   견적 계산기
   총액 = (본체 + 옵션 + 기초 + 운송 + 부대공사) × 1.1(VAT)
   모든 금액 단위는 "만원"
   ========================================================= */

(function () {
  "use strict";

  const picker = document.getElementById("model-picker");
  if (!picker) return;

  const optionList = document.getElementById("option-list");
  const foundationSel = document.getElementById("foundation");
  const regionSel = document.getElementById("region");
  const utilityChk = document.getElementById("opt-utility");
  const permitChk = document.getElementById("opt-permit");

  const elModel = document.getElementById("summary-model");
  const elLines = document.getElementById("summary-lines");
  const elTotal = document.getElementById("summary-total");
  const elNote = document.getElementById("summary-note");
  const elCta = document.getElementById("summary-cta");

  const UTILITY_COST = 850; // 상하수도·전기·정화조 인입
  const PERMIT_COST = 420; // 인허가 대행
  const CRANE_PER_MODULE = 320; // 모듈 1개당 운송·크레인 기본비
  const VAT_RATE = 0.1;

  let selectedId = MODELS[0].id;

  /** 평형으로 모듈(트레일러) 개수 산정 */
  function moduleCount(m) {
    if (m.pyeong <= 9) return 1;
    if (m.pyeong <= 18) return 2;
    if (m.pyeong <= 26) return 3;
    return 4;
  }

  /* ---- 컨트롤 렌더 ---- */
  picker.innerHTML = MODELS.map(
    (m) => `
    <button class="model-pick" type="button" data-id="${m.id}" aria-pressed="false">
      <strong>${m.name}</strong>
      <span>${m.pyeong}평 · ${formatPrice(m.price)}</span>
    </button>`
  ).join("");

  optionList.innerHTML = OPTIONS.map(
    (o) => `
    <label class="check">
      <input type="checkbox" value="${o.id}" data-option>
      <span>
        <span class="check__label">${o.label}</span>
        <span class="check__meta">${o.desc} · ${formatPrice(o.price)}</span>
      </span>
    </label>`
  ).join("");

  foundationSel.innerHTML = FOUNDATIONS.map(
    (f) => `<option value="${f.id}">${f.label}${f.price ? " (+" + formatPrice(f.price) + ")" : ""}</option>`
  ).join("");
  foundationSel.value = "point";

  regionSel.innerHTML = REGIONS.map(
    (r) => `<option value="${r.id}">${r.label}${r.price ? " (모듈당 +" + formatPrice(r.price) + ")" : ""}</option>`
  ).join("");

  /* ---- 계산 ---- */
  function calculate() {
    const model = getModel(selectedId);
    const modules = moduleCount(model);

    const chosen = OPTIONS.filter((o) =>
      optionList.querySelector(`input[value="${o.id}"]`).checked
    );
    const optionTotal = chosen.reduce((sum, o) => sum + o.price, 0);

    const foundation = FOUNDATIONS.find((f) => f.id === foundationSel.value);
    const region = REGIONS.find((r) => r.id === regionSel.value);
    const delivery = (CRANE_PER_MODULE + region.price) * modules;

    const utility = utilityChk.checked ? UTILITY_COST : 0;
    const permit = permitChk.checked ? PERMIT_COST : 0;

    const subtotal = model.price + optionTotal + foundation.price + delivery + utility + permit;
    const vat = subtotal * VAT_RATE;
    const total = subtotal + vat;

    return {
      model: model,
      modules: modules,
      chosen: chosen,
      optionTotal: optionTotal,
      foundation: foundation,
      region: region,
      delivery: delivery,
      utility: utility,
      permit: permit,
      subtotal: subtotal,
      vat: vat,
      total: total,
    };
  }

  function line(label, value) {
    return `<div class="summary__line"><span>${label}</span><span>${value}</span></div>`;
  }

  /* ---- 화면 갱신 ---- */
  function render() {
    const r = calculate();

    elModel.textContent = `${r.model.name} · ${r.model.pyeong}평 (${r.model.type}) · 모듈 ${r.modules}개`;

    let html = line("본체 제작비", formatPrice(r.model.price));
    if (r.optionTotal > 0) {
      html += line(`선택 옵션 ${r.chosen.length}개`, formatPrice(r.optionTotal));
    }
    if (r.foundation.price > 0) html += line("기초공사 · " + r.foundation.label, formatPrice(r.foundation.price));
    html += line(`운송 · 크레인 (모듈 ${r.modules}개)`, formatPrice(r.delivery));
    if (r.utility) html += line("상하수도·전기 인입", formatPrice(r.utility));
    if (r.permit) html += line("인허가 대행", formatPrice(r.permit));
    html += line("소계", formatPrice(r.subtotal));
    html += line("부가가치세 10%", formatPrice(r.vat));

    elLines.innerHTML = html;
    elTotal.textContent = formatPrice(r.total);

    const perPyeong = r.total / r.model.pyeong;
    elNote.innerHTML =
      `평당 약 ${formatPrice(perPyeong)} · 설치 지역 ${r.region.label}<br>` +
      "토목·조경·부담금 등 부지 조건에 따른 비용은 제외된 금액입니다.";

    /* 상담 신청 페이지로 견적 요약 전달 */
    const params = new URLSearchParams({
      model: r.model.id,
      total: String(Math.round(r.total)),
      options: r.chosen.map((o) => o.id).join(","),
      region: r.region.id,
      foundation: r.foundation.id,
    });
    elCta.href = "contact.html?" + params.toString();
  }

  /* ---- 이벤트 ---- */
  picker.addEventListener("click", function (e) {
    const btn = e.target.closest(".model-pick");
    if (!btn) return;
    selectedId = btn.dataset.id;
    picker.querySelectorAll(".model-pick").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b === btn));
    });
    render();
  });

  document.getElementById("est-form").addEventListener("change", render);
  document.getElementById("est-form").addEventListener("submit", function (e) { e.preventDefault(); });
  document.getElementById("print-btn").addEventListener("click", function () { window.print(); });

  /* ---- 초기 상태 (?model= 지원) ---- */
  const wanted = new URLSearchParams(location.search).get("model");
  if (wanted && getModel(wanted)) selectedId = wanted;
  const initialBtn = picker.querySelector(`.model-pick[data-id="${selectedId}"]`);
  if (initialBtn) initialBtn.setAttribute("aria-pressed", "true");

  render();
})();
