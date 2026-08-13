/* =========================================================
   토지 매물 목록 — 지역 칩 / 지목·면적·가격 필터 / 정렬 / 찜
   URL 파라미터: ?region= &jimok= &area= &price= &sort= &wish=1
   ========================================================= */

(function () {
  "use strict";

  const list = document.getElementById("land-list");
  if (!list) return;

  const chips = document.getElementById("region-chips");
  const sortTabs = document.getElementById("sort-tabs");
  const fJimok = document.getElementById("f-jimok");
  const fArea = document.getElementById("f-area");
  const fPrice = document.getElementById("f-price");
  const fReset = document.getElementById("f-reset");
  const count = document.getElementById("result-count");
  const title = document.getElementById("list-title");
  const desc = document.getElementById("list-desc");
  const crumb = document.getElementById("crumb-current");
  const DEFAULT_DESC = desc.textContent.trim(); // 필터 해제 시 되돌릴 기본 문구

  const params = new URLSearchParams(location.search);
  const state = {
    region: params.get("region") || "",
    jimok: params.get("jimok") || "",
    area: params.get("area") || "",
    price: params.get("price") || "",
    sort: params.get("sort") || "latest",
    wish: params.get("wish") === "1",
  };

  /* 매물이 있는 지역만 칩으로 노출 */
  const activeRegions = LAND_REGIONS.filter(function (r) {
    return LANDS.some(function (l) { return l.regionKey === r.key; });
  });
  chips.innerHTML =
    `<button class="chip" type="button" data-region="">전체</button>` +
    activeRegions
      .map(function (r) {
        const n = LANDS.filter(function (l) { return l.regionKey === r.key; }).length;
        return `<button class="chip" type="button" data-region="${r.key}">${r.label} ${n}</button>`;
      })
      .join("");

  fJimok.value = state.jimok;
  fArea.value = state.area;
  fPrice.value = state.price;

  function parseRange(value) {
    if (!value) return null;
    const parts = value.split("-").map(Number);
    return { min: parts[0], max: parts[1] };
  }

  function inRange(n, range) {
    return !range || (n >= range.min && n <= range.max);
  }

  const SORTERS = {
    latest: function (a, b) { return b.listedAt.localeCompare(a.listedAt); },
    "price-asc": function (a, b) { return a.price - b.price; },
    "price-desc": function (a, b) { return b.price - a.price; },
    "per-asc": function (a, b) { return pricePerPyeong(a) - pricePerPyeong(b); },
    "area-desc": function (a, b) { return b.pyeong - a.pyeong; },
  };

  function render() {
    const area = parseRange(state.area);
    const price = parseRange(state.price);
    const wishIds = Wish.all();

    let rows = LANDS.filter(function (l) {
      if (state.wish && wishIds.indexOf(l.id) === -1) return false;
      return (
        (!state.region || l.regionKey === state.region) &&
        (!state.jimok || l.jimok === state.jimok) &&
        inRange(l.pyeong, area) &&
        inRange(l.price, price)
      );
    });

    /* 판매중 매물을 항상 앞으로 */
    rows.sort(SORTERS[state.sort] || SORTERS.latest);
    rows.sort(function (a, b) {
      return (a.status === "판매중" ? 0 : 1) - (b.status === "판매중" ? 0 : 1);
    });

    const region = LAND_REGIONS.find(function (r) { return r.key === state.region; });
    let heading = "토지 매물";
    if (state.wish) heading = "찜한 토지";
    else if (region) heading = region.label + " 토지 매물";
    title.textContent = heading;
    crumb.textContent = heading;
    if (state.wish) desc.textContent = "하트를 누른 매물이 여기에 모입니다.";
    else if (region) desc.textContent = `${region.label} 지역의 매물입니다.`;
    else desc.textContent = DEFAULT_DESC;

    if (rows.length === 0) {
      list.innerHTML =
        '<div class="empty-state">' +
        "<p><strong>조건에 맞는 매물이 없습니다.</strong></p>" +
        '<p class="small" style="margin-top:8px">원하시는 조건을 남겨 주시면 매물이 나올 때 먼저 연락드립니다.</p>' +
        '<p style="margin-top:20px"><a class="btn btn--primary btn--sm" href="contact.html">매물 요청하기</a></p>' +
        "</div>";
    } else {
      list.innerHTML = rows.map(landCardHTML).join("");
    }

    /* 찜 모드일 때 반대편(주택) 안내 — 중복 삽입 방지를 위해 먼저 제거 */
    const oldCross = document.getElementById("wish-cross");
    if (oldCross) oldCross.remove();
    if (state.wish) {
      const wishedModels = MODELS.filter(function (m) { return wishIds.indexOf(m.id) !== -1; }).length;
      if (wishedModels > 0) {
        list.insertAdjacentHTML(
          "afterend",
          `<p class="note-box" id="wish-cross" style="margin-top:24px">
             찜한 주택 모델이 <strong>${wishedModels}개</strong> 있습니다.
             <a href="models.html?wish=1" class="link-arrow" style="margin-left:6px">주택 찜 목록 보기</a>
           </p>`
        );
      }
    }

    count.innerHTML = "총 <strong>" + rows.length + "건</strong>";

    chips.querySelectorAll(".chip").forEach(function (c) {
      c.setAttribute("aria-pressed", String(c.dataset.region === state.region));
    });
    sortTabs.querySelectorAll(".sort-tab").forEach(function (t) {
      t.setAttribute("aria-pressed", String(t.dataset.sort === state.sort));
    });

    syncURL();
    document.dispatchEvent(new CustomEvent("store:change", { detail: { key: "render" } }));
  }

  function syncURL() {
    const url = new URL(location.href);
    const map = { region: state.region, jimok: state.jimok, area: state.area, price: state.price };
    Object.keys(map).forEach(function (k) {
      if (map[k]) url.searchParams.set(k, map[k]);
      else url.searchParams.delete(k);
    });
    if (state.sort !== "latest") url.searchParams.set("sort", state.sort);
    else url.searchParams.delete("sort");
    if (state.wish) url.searchParams.set("wish", "1");
    else url.searchParams.delete("wish");
    history.replaceState(null, "", url);
  }

  chips.addEventListener("click", function (e) {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    state.region = chip.dataset.region;
    state.wish = false;
    render();
  });

  sortTabs.addEventListener("click", function (e) {
    const tab = e.target.closest(".sort-tab");
    if (!tab) return;
    state.sort = tab.dataset.sort;
    render();
  });

  fJimok.addEventListener("change", function () { state.jimok = fJimok.value; render(); });
  fArea.addEventListener("change", function () { state.area = fArea.value; render(); });
  fPrice.addEventListener("change", function () { state.price = fPrice.value; render(); });

  fReset.addEventListener("click", function () {
    state.region = ""; state.jimok = ""; state.area = ""; state.price = "";
    state.sort = "latest"; state.wish = false;
    fJimok.value = ""; fArea.value = ""; fPrice.value = "";
    render();
  });

  document.addEventListener("store:change", function (e) {
    if (state.wish && e.detail && e.detail.key === WISH_KEY) render();
  });

  render();
})();
