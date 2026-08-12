/* =========================================================
   모델 목록 페이지 — 필터 / 정렬 / URL 동기화
   ========================================================= */

(function () {
  "use strict";

  const form = document.getElementById("filters");
  const list = document.getElementById("model-list");
  const count = document.getElementById("result-count");
  if (!form || !list) return;

  const fType = form.querySelector("#f-type");
  const fSize = form.querySelector("#f-size");
  const fPrice = form.querySelector("#f-price");
  const fSort = form.querySelector("#f-sort");

  /** "10-20" → [10, 20] */
  function parseRange(value) {
    if (!value) return null;
    const [min, max] = value.split("-").map(Number);
    return { min: min, max: max };
  }

  function inRange(n, range) {
    return !range || (n >= range.min && n <= range.max);
  }

  function apply() {
    const type = fType.value;
    const size = parseRange(fSize.value);
    const price = parseRange(fPrice.value);
    const sort = fSort.value;

    let rows = MODELS.filter(function (m) {
      return (!type || m.typeKey === type) && inRange(m.pyeong, size) && inRange(m.price, price);
    });

    const sorters = {
      "price-asc": function (a, b) { return a.price - b.price; },
      "price-desc": function (a, b) { return b.price - a.price; },
      "size-asc": function (a, b) { return a.pyeong - b.pyeong; },
      "size-desc": function (a, b) { return b.pyeong - a.pyeong; },
      popular: function (a, b) { return (b.popular - a.popular) || (a.price - b.price); },
    };
    rows.sort(sorters[sort] || sorters.popular);

    if (rows.length === 0) {
      list.className = "";
      list.innerHTML =
        '<div class="empty-state">' +
        "<p><strong>조건에 맞는 모델이 없습니다.</strong></p>" +
        '<p class="small" style="margin-top:8px">필터를 조정하시거나 맞춤 제작을 문의해 주세요.</p>' +
        '<p style="margin-top:20px"><a class="btn btn--primary btn--sm" href="contact.html">맞춤 제작 문의</a></p>' +
        "</div>";
    } else {
      list.className = "grid grid-3";
      list.innerHTML = rows.map(modelCardHTML).join("");
    }

    count.innerHTML = "총 <strong>" + rows.length + "개</strong> 모델";
    syncURL(type);
  }

  /** 용도 필터를 URL 에 반영 (뒤로가기·공유 대응) */
  function syncURL(type) {
    const url = new URL(location.href);
    if (type) url.searchParams.set("type", type);
    else url.searchParams.delete("type");
    history.replaceState(null, "", url);
  }

  /* URL 파라미터로 초기 필터 설정 */
  const initial = new URLSearchParams(location.search).get("type");
  if (initial && [...fType.options].some(function (o) { return o.value === initial; })) {
    fType.value = initial;
  }

  form.addEventListener("change", apply);
  form.addEventListener("submit", function (e) { e.preventDefault(); });
  form.addEventListener("reset", function () {
    // reset 은 값 변경 이후에 반영되므로 다음 틱에 다시 그립니다
    setTimeout(apply, 0);
  });

  apply();
})();
