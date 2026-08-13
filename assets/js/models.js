/* =========================================================
   상품 목록 — 카테고리 칩 / 필터 / 정렬 / 검색 / 찜 목록
   URL 파라미터: ?type= &size= &price= &sort= &q= &wish=1
   ========================================================= */

(function () {
  "use strict";

  const list = document.getElementById("model-list");
  if (!list) return;

  const chips = document.getElementById("type-chips");
  const sortTabs = document.getElementById("sort-tabs");
  const fSize = document.getElementById("f-size");
  const fPrice = document.getElementById("f-price");
  const fReset = document.getElementById("f-reset");
  const count = document.getElementById("result-count");
  const title = document.getElementById("list-title");
  const desc = document.getElementById("list-desc");
  const crumb = document.getElementById("crumb-current");
  const DEFAULT_DESC = desc.textContent.trim(); // 필터 해제 시 되돌릴 기본 문구

  const params = new URLSearchParams(location.search);
  const state = {
    type: params.get("type") || "",
    size: params.get("size") || "",
    price: params.get("price") || "",
    sort: params.get("sort") || "popular",
    q: params.get("q") || "",
    wish: params.get("wish") === "1",
  };

  /* ---- 카테고리 칩 ---- */
  chips.innerHTML =
    `<button class="chip" type="button" data-type="">전체</button>` +
    CATEGORIES.map(function (c) {
      return `<button class="chip" type="button" data-type="${c.key}">${c.label}</button>`;
    }).join("");

  fSize.value = state.size;
  fPrice.value = state.price;

  function parseRange(value) {
    if (!value) return null;
    const parts = value.split("-").map(Number);
    return { min: parts[0], max: parts[1] };
  }

  function inRange(n, range) {
    return !range || (n >= range.min && n <= range.max);
  }

  /** 검색어 매칭 — 이름/설명/용도/평형 */
  function matchQuery(m, q) {
    if (!q) return true;
    const needle = q.toLowerCase().trim();
    const numeric = needle.replace(/[^0-9]/g, "");
    const haystack = [m.name, m.tagline, m.type, m.summary, String(m.pyeong) + "평"]
      .join(" ")
      .toLowerCase();
    if (haystack.indexOf(needle) !== -1) return true;
    // "15평", "15" 같은 숫자 검색은 평형에 매칭
    if (numeric && String(m.pyeong) === numeric) return true;
    return false;
  }

  const SORTERS = {
    popular: function (a, b) { return b.sold - a.sold; },
    review: function (a, b) { return b.reviews - a.reviews; },
    "price-asc": function (a, b) { return a.price - b.price; },
    "price-desc": function (a, b) { return b.price - a.price; },
    "size-desc": function (a, b) { return b.pyeong - a.pyeong; },
  };

  function render() {
    const size = parseRange(state.size);
    const price = parseRange(state.price);
    const wishIds = Wish.all();

    let rows = MODELS.filter(function (m) {
      if (state.wish && wishIds.indexOf(m.id) === -1) return false;
      return (
        (!state.type || m.typeKey === state.type) &&
        inRange(m.pyeong, size) &&
        inRange(m.price, price) &&
        matchQuery(m, state.q)
      );
    });

    rows.sort(SORTERS[state.sort] || SORTERS.popular);

    /* 제목 */
    const cat = CATEGORIES.find(function (c) { return c.key === state.type; });
    let heading = "전체 모델";
    if (state.wish) heading = "찜한 상품";
    else if (state.q) heading = `'${state.q}' 검색 결과`;
    else if (cat) heading = cat.label;
    title.textContent = heading;
    crumb.textContent = heading;
    if (state.wish) desc.textContent = "하트를 누른 상품이 여기에 모입니다.";
    else if (state.q) desc.textContent = "모델명, 용도, 평형으로 검색할 수 있습니다.";
    else if (cat) desc.textContent = `${cat.label} 카테고리의 모델입니다.`;
    else desc.textContent = DEFAULT_DESC;

    /* 목록 */
    if (rows.length === 0) {
      list.innerHTML =
        '<div class="empty-state">' +
        "<p><strong>조건에 맞는 상품이 없습니다.</strong></p>" +
        '<p class="small" style="margin-top:8px">필터를 조정하시거나 맞춤 제작을 문의해 주세요.</p>' +
        '<p style="margin-top:20px"><a class="btn btn--primary btn--sm" href="contact.html">맞춤 제작 문의</a></p>' +
        "</div>";
    } else {
      const ranked = state.sort === "popular" && !state.type && !state.q && !state.wish;
      list.innerHTML = rows
        .map(function (m, i) { return productCardHTML(m, ranked && i < 4 ? { rank: i + 1 } : null); })
        .join("");
    }

    /* 찜 모드일 때 반대편(토지) 안내 */
    const oldCross = document.getElementById("wish-cross");
    if (oldCross) oldCross.remove();
    if (state.wish) {
      const wishedLands = LANDS.filter(function (l) { return wishIds.indexOf(l.id) !== -1; }).length;
      if (wishedLands > 0) {
        list.insertAdjacentHTML(
          "afterend",
          `<p class="note-box" id="wish-cross" style="margin-top:24px">
             찜한 토지 매물이 <strong>${wishedLands}건</strong> 있습니다.
             <a href="lands.html?wish=1" class="link-arrow" style="margin-left:6px">토지 찜 목록 보기</a>
           </p>`
        );
      }
    }

    count.innerHTML = "총 <strong>" + rows.length + "개</strong>";

    /* 컨트롤 상태 */
    chips.querySelectorAll(".chip").forEach(function (c) {
      c.setAttribute("aria-pressed", String(c.dataset.type === state.type));
    });
    sortTabs.querySelectorAll(".sort-tab").forEach(function (t) {
      t.setAttribute("aria-pressed", String(t.dataset.sort === state.sort));
    });

    syncURL();
    document.dispatchEvent(new CustomEvent("store:change", { detail: { key: "render" } }));
  }

  function syncURL() {
    const url = new URL(location.href);
    const map = { type: state.type, size: state.size, price: state.price, q: state.q };
    Object.keys(map).forEach(function (k) {
      if (map[k]) url.searchParams.set(k, map[k]);
      else url.searchParams.delete(k);
    });
    if (state.sort !== "popular") url.searchParams.set("sort", state.sort);
    else url.searchParams.delete("sort");
    if (state.wish) url.searchParams.set("wish", "1");
    else url.searchParams.delete("wish");
    history.replaceState(null, "", url);
  }

  /* ---- 이벤트 ---- */
  chips.addEventListener("click", function (e) {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    state.type = chip.dataset.type;
    state.wish = false;
    render();
  });

  sortTabs.addEventListener("click", function (e) {
    const tab = e.target.closest(".sort-tab");
    if (!tab) return;
    state.sort = tab.dataset.sort;
    render();
  });

  fSize.addEventListener("change", function () { state.size = fSize.value; render(); });
  fPrice.addEventListener("change", function () { state.price = fPrice.value; render(); });

  fReset.addEventListener("click", function () {
    state.type = ""; state.size = ""; state.price = ""; state.q = ""; state.wish = false;
    state.sort = "popular";
    fSize.value = ""; fPrice.value = "";
    render();
  });

  /* 찜 해제 시 찜 목록에서 즉시 제거 */
  document.addEventListener("store:change", function (e) {
    if (state.wish && e.detail && e.detail.key === WISH_KEY) render();
  });

  render();
})();
