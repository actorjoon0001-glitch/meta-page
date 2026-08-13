/* =========================================================
   상담 신청 폼
   - 견적 계산기에서 넘어온 값 자동 채움
   - 클라이언트 유효성 검사
   - 전송: FORM_ENDPOINT 가 설정되어 있으면 POST,
           없으면 메일 앱(mailto)으로 대체
   ========================================================= */

/* ⚠️ 실제 운영 시 여기에 폼 수신 주소를 넣으세요.
   예) "https://formspree.io/f/xxxxxxx"
       "https://script.google.com/macros/s/AKfy.../exec"
   비워 두면 mailto 방식으로 동작합니다. */
const FORM_ENDPOINT = "";

(function () {
  "use strict";

  const form = document.getElementById("contact-form");
  if (!form) return;

  const status = document.getElementById("form-status");
  const submitBtn = document.getElementById("submit-btn");
  const modelSel = document.getElementById("model");
  const params = new URLSearchParams(location.search);

  /* ---- 모델 선택지 채우기 ---- */
  MODELS.forEach(function (m) {
    const opt = document.createElement("option");
    opt.value = m.id;
    opt.textContent = m.name + " · " + m.pyeong + "평 (" + m.type + ")";
    modelSel.appendChild(opt);
  });

  /* ---- 견적 계산기에서 넘어온 값 반영 ---- */
  const carriedModel = params.get("model");
  if (carriedModel && getModel(carriedModel)) modelSel.value = carriedModel;
  if (params.get("type") === "visit") document.getElementById("purpose").value = "쇼룸방문";

  /* ---- 토지 상세에서 넘어온 경우 ---- */
  const carriedLand = getLand(params.get("land"));
  if (carriedLand) {
    const box = document.getElementById("quote-carry");
    const lines = document.getElementById("quote-carry-lines");
    lines.innerHTML =
      row("매물", carriedLand.title) +
      row("위치", carriedLand.addr) +
      row("면적", carriedLand.pyeong.toLocaleString("ko-KR") + "평") +
      row("가격", formatPrice(carriedLand.price));
    box.hidden = false;

    document.getElementById("purpose").value = "토지매물";
    const siteInput = document.getElementById("site");
    if (!siteInput.value) siteInput.value = carriedLand.addr;

    const msg = document.getElementById("message");
    msg.value =
      "[관심 토지 매물]\n" +
      `매물: ${carriedLand.title}\n` +
      `위치: ${carriedLand.addr}\n` +
      `면적: ${carriedLand.pyeong}평 (${carriedLand.sqm}㎡) · ${carriedLand.jimok} · ${carriedLand.zone}\n` +
      `가격: ${formatPrice(carriedLand.price)}\n` +
      (carriedLand.status !== "판매중" ? `상태: ${carriedLand.status} — 대기 접수 희망\n` : "") +
      "\n" + msg.value;
  }

  /* ---- 장바구니에서 넘어온 경우 ---- */
  if (params.get("from") === "cart" && Cart.count() > 0) {
    const box = document.getElementById("quote-carry");
    const lines = document.getElementById("quote-carry-lines");
    const items = Cart.all();

    let html = "";
    let text = "[장바구니 구성]\n";
    items.forEach(function (item) {
      if (item.kind === "land") {
        const l = getLand(item.id);
        if (!l) return;
        html += row("토지 · " + l.title, formatPrice(l.price));
        text += `- [토지] ${l.title} (${l.addr}, ${l.pyeong}평 ${l.jimok}) — ${formatPrice(l.price)}\n`;
        return;
      }
      const m = getModel(item.id);
      if (!m) return;
      const optLabels = (item.options || [])
        .map(function (oid) {
          const o = OPTIONS.find(function (x) { return x.id === oid; });
          return o ? o.label : null;
        })
        .filter(Boolean);
      html += row(m.name + " ×" + item.qty, formatPrice(Cart.unitPrice(item) * item.qty));
      text += `- [주택] ${m.name} ×${item.qty}` +
        (optLabels.length ? ` (옵션: ${optLabels.join(", ")})` : "") +
        ` — ${formatPrice(Cart.unitPrice(item) * item.qty)}\n`;
    });
    /* 주택만 부가세 대상, 토지는 면세 */
    const grand = Cart.modelTotal() * 1.1 + Cart.landTotal();
    html += row("합계 (주택 VAT 포함)", formatPrice(grand));
    text += `합계(주택 부가세 포함, 토지 면세): ${formatPrice(grand)}\n\n`;

    lines.innerHTML = html;
    box.hidden = false;

    const msg = document.getElementById("message");
    msg.value = text + msg.value;

    /* 담긴 상품이 하나면 관심 모델에 자동 선택 */
    if (items.length === 1 && getModel(items[0].id)) modelSel.value = items[0].id;
  }

  const carriedTotal = Number(params.get("total"));
  if (carriedTotal > 0) {
    const box = document.getElementById("quote-carry");
    const lines = document.getElementById("quote-carry-lines");
    const optionIds = (params.get("options") || "").split(",").filter(Boolean);
    const region = REGIONS.find(function (r) { return r.id === params.get("region"); });
    const foundation = FOUNDATIONS.find(function (f) { return f.id === params.get("foundation"); });

    let html = "";
    if (carriedModel && getModel(carriedModel)) {
      html += row("모델", getModel(carriedModel).name);
    }
    if (foundation) html += row("기초", foundation.label);
    if (region) html += row("지역", region.label);
    if (optionIds.length) html += row("옵션", optionIds.length + "개");
    html += row("예상 총액", formatPrice(carriedTotal));

    lines.innerHTML = html;
    box.hidden = false;

    /* 문의 내용에 견적 요약 자동 삽입 */
    const optionLabels = OPTIONS.filter(function (o) { return optionIds.indexOf(o.id) !== -1; })
      .map(function (o) { return o.label; });
    const summaryText =
      "[견적 계산기 결과]\n" +
      (carriedModel && getModel(carriedModel) ? "모델: " + getModel(carriedModel).name + "\n" : "") +
      (foundation ? "기초공사: " + foundation.label + "\n" : "") +
      (region ? "설치 지역: " + region.label + "\n" : "") +
      (optionLabels.length ? "선택 옵션: " + optionLabels.join(", ") + "\n" : "") +
      "예상 총액(VAT 포함): " + formatPrice(carriedTotal) + "\n\n";
    const message = document.getElementById("message");
    message.value = summaryText + message.value;
  } else if (carriedModel && getModel(carriedModel)) {
    /* 상품 상세에서 옵션만 들고 온 경우 (총액 없음) */
    const optionIds = (params.get("options") || "").split(",").filter(Boolean);
    const optionLabels = OPTIONS.filter(function (o) { return optionIds.indexOf(o.id) !== -1; })
      .map(function (o) { return o.label; });
    const model = getModel(carriedModel);

    const box = document.getElementById("quote-carry");
    const lines = document.getElementById("quote-carry-lines");
    let html = row("모델", model.name);
    if (optionLabels.length) html += row("옵션", optionLabels.length + "개");
    html += row("상품 금액", formatPrice(model.price));
    lines.innerHTML = html;
    box.hidden = false;

    const message = document.getElementById("message");
    message.value =
      "[관심 상품]\n모델: " + model.name +
      (optionLabels.length ? "\n선택 옵션: " + optionLabels.join(", ") : "") +
      "\n\n" + message.value;
  }

  function row(label, value) {
    return '<div class="summary__line"><span>' + label + "</span><span>" + value + "</span></div>";
  }

  /* ---- 유효성 검사 ---- */
  function setError(id, msg) {
    const el = document.getElementById("err-" + id);
    if (el) el.textContent = msg || "";
    return !msg;
  }

  function validate() {
    let ok = true;
    // form.name 은 폼 자체의 name 속성을 가리키므로 getElementById 로 접근합니다
    const name = document.getElementById("name").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const email = document.getElementById("email").value.trim();

    ok = setError("name", name.length >= 2 ? "" : "이름을 2자 이상 입력해 주세요.") && ok;

    const digits = phone.replace(/[^0-9]/g, "");
    ok = setError("phone", digits.length >= 9 && digits.length <= 11 ? "" : "연락처를 정확히 입력해 주세요.") && ok;

    ok = setError("email", !email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? "" : "이메일 형식을 확인해 주세요.") && ok;

    ok = setError("agree", document.getElementById("agree").checked ? "" : "개인정보 수집에 동의해 주세요.") && ok;

    return ok;
  }

  function show(type, html) {
    status.className = "form-status is-visible form-status--" + type;
    status.innerHTML = html;
    status.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }

  /* ---- 전송 ---- */
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!validate()) {
      show("err", "입력값을 다시 확인해 주세요.");
      return;
    }

    const data = Object.fromEntries(new FormData(form).entries());
    data.model = modelSel.options[modelSel.selectedIndex].textContent;
    data.접수시각 = new Date().toLocaleString("ko-KR");

    if (!FORM_ENDPOINT) {
      /* 백엔드 미연결 — 메일 앱으로 대체 */
      const body = Object.keys(data)
        .map(function (k) { return k + ": " + data[k]; })
        .join("\n");
      const href =
        "mailto:" + SITE.email +
        "?subject=" + encodeURIComponent("[상담 신청] " + data.name + " 님") +
        "&body=" + encodeURIComponent(body);
      show(
        "ok",
        "<strong>메일 앱으로 내용을 전달합니다.</strong><br>" +
          "창이 열리지 않으면 <a href='" + href + "'>여기를 눌러</a> 주시거나, " +
          "<a href='" + SITE.phoneHref + "'>" + SITE.phone + "</a> 로 전화 주세요."
      );
      location.href = href;
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "전송 중…";

    fetch(FORM_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(data),
    })
      .then(function (res) {
        if (!res.ok) throw new Error("전송 실패 (" + res.status + ")");
        show("ok", "<strong>상담 신청이 접수되었습니다.</strong><br>영업일 기준 1일 내에 연락드리겠습니다.");
        form.reset();
      })
      .catch(function () {
        show(
          "err",
          "<strong>전송에 실패했습니다.</strong><br>잠시 후 다시 시도하시거나 " +
            "<a href='" + SITE.phoneHref + "'>" + SITE.phone + "</a> 로 연락 주세요."
        );
      })
      .finally(function () {
        submitBtn.disabled = false;
        submitBtn.textContent = "상담 신청하기";
      });
  });

  /* 입력 중 에러 메시지 해제 */
  ["name", "phone", "email"].forEach(function (id) {
    const el = document.getElementById(id);
    if (el) el.addEventListener("input", function () { setError(id, ""); });
  });
  document.getElementById("agree").addEventListener("change", function () { setError("agree", ""); });
})();
