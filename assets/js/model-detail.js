/* =========================================================
   모델 상세 페이지 — ?id=<모델ID> 로 렌더
   ========================================================= */

(function () {
  "use strict";

  const root = document.querySelector("[data-model-root]");
  if (!root) return;

  const id = new URLSearchParams(location.search).get("id");
  const m = getModel(id);

  /* ---- 존재하지 않는 모델 ---- */
  if (!m) {
    document.title = "모델을 찾을 수 없습니다 — MODUHAUS";
    root.innerHTML = `
      <section class="section">
        <div class="wrap">
          <div class="empty-state">
            <h1 class="h3">요청하신 모델을 찾을 수 없습니다.</h1>
            <p class="small" style="margin-top:10px">주소가 변경되었거나 판매가 종료된 모델일 수 있습니다.</p>
            <p style="margin-top:22px"><a class="btn btn--primary btn--sm" href="models.html">전체 모델 보기</a></p>
          </div>
        </div>
      </section>`;
    return;
  }

  /* ---- 메타 ---- */
  document.title = `${m.name} · ${m.pyeong}평 ${m.type} — MODUHAUS`;
  const desc = document.querySelector('meta[name="description"]');
  if (desc) desc.setAttribute("content", `${m.name} — ${m.tagline}. ${m.pyeong}평(${m.sqm}㎡), ${formatPrice(m.price)}부터.`);

  const roomText = m.rooms === 0 ? "오픈 플랜" : `${m.rooms}개`;

  const galleryHTML = `
    <div class="gallery">
      <div class="gallery__main">
        <img id="gallery-main-img" src="${imgPath(m.images[0])}" alt="${m.name} 대표 이미지" width="1200" height="900">
      </div>
      <div class="gallery__thumbs" role="tablist" aria-label="${m.name} 이미지 목록">
        ${m.images
          .map(
            (name, i) => `
          <button class="gallery__thumb" type="button" role="tab" aria-selected="${i === 0}"
                  data-src="${imgPath(name)}" aria-label="이미지 ${i + 1}번 보기">
            <img src="${imgPath(name)}" alt="" width="1200" height="900" loading="lazy">
          </button>`
          )
          .join("")}
      </div>
    </div>`;

  const specRows = Object.keys(m.specs)
    .map((k) => `<tr><th scope="row">${k}</th><td>${m.specs[k]}</td></tr>`)
    .join("");

  const related = MODELS.filter((x) => x.id !== m.id)
    .sort((a, b) => Math.abs(a.pyeong - m.pyeong) - Math.abs(b.pyeong - m.pyeong))
    .slice(0, 3)
    .map(modelCardHTML)
    .join("");

  root.innerHTML = `
  <section class="page-head">
    <div class="wrap">
      <nav class="breadcrumb" aria-label="현재 위치">
        <ol>
          <li><a href="index.html">홈</a></li>
          <li><a href="models.html">모델</a></li>
          <li>${m.name}</li>
        </ol>
      </nav>
      <div class="tag-list" style="margin-bottom:12px">
        <span class="badge badge--muted">${m.type}</span>
        ${m.badge ? `<span class="badge">${m.badge}</span>` : ""}
      </div>
      <h1 class="h2">${m.name}</h1>
      <p class="lead" style="margin-top:10px">${m.tagline}</p>
    </div>
  </section>

  <section class="section section--tight">
    <div class="wrap detail-hero">
      ${galleryHTML}

      <aside class="buy-box">
        <p class="price__label">기본 사양 가격 (부가세 별도)</p>
        <p class="buy-box__price">${formatPrice(m.price)}<span class="price__unit">부터</span></p>
        <dl class="dl">
          <div class="dl__row"><dt>전용 면적</dt><dd>${m.pyeong}평 · ${m.sqm}㎡</dd></div>
          <div class="dl__row"><dt>방 / 욕실</dt><dd>${roomText} / ${m.baths}개</dd></div>
          <div class="dl__row"><dt>제작 · 설치</dt><dd>${m.period}</dd></div>
          <div class="dl__row"><dt>구조</dt><dd>${m.specs["구조 방식"]}</dd></div>
        </dl>
        <div class="btn-row" style="flex-direction:column">
          <a class="btn btn--primary btn--block" href="contact.html?model=${m.id}">이 모델로 상담 신청</a>
          <a class="btn btn--ghost btn--block" href="estimate.html?model=${m.id}">옵션 넣고 견적 계산</a>
        </div>
        <p class="xsmall muted" style="margin-top:16px">
          기초공사·운송·인입·인허가·부가세 별도. 부지 조건에 따라 총액이 달라집니다.
        </p>
      </aside>
    </div>
  </section>

  <section class="section section--surface">
    <div class="wrap">
      <div class="grid grid-2" style="gap:clamp(32px,5vw,64px)">
        <div>
          <h2 class="h3" style="margin-bottom:16px">이 모델의 특징</h2>
          <p class="muted" style="margin-bottom:24px">${m.summary}</p>
          <ul class="tick-list">
            ${m.features.map((f) => `<li>${f}</li>`).join("")}
          </ul>
        </div>
        <div>
          <h2 class="h3" style="margin-bottom:16px">기본 포함 내역</h2>
          <ul class="tick-list">
            <li>본체 구조·외장·내장 마감 일체</li>
            <li>주방 가구 및 싱크대, 화장실 도기·수전</li>
            <li>냉난방기 및 난방 설비</li>
            <li>전기 배선, 분전반, 조명 기구</li>
            <li>급배수 배관 (본체 외부 1m 지점까지)</li>
            <li>출하 전 78개 항목 품질 검수</li>
          </ul>
          <h2 class="h3" style="margin:32px 0 16px">별도 산정 항목</h2>
          <p class="small muted">
            기초공사 · 운송 및 크레인 · 상하수도/전기/정화조 인입 · 인허가 대행 ·
            토목 및 조경 · 데크 등 선택 옵션 · 부가가치세
          </p>
        </div>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      <div class="sec-head"><span class="eyebrow">Specification</span><h2 class="h2">상세 사양</h2></div>
      <table class="spec-table">
        <caption class="sr-only">${m.name} 상세 사양표</caption>
        <tbody>${specRows}</tbody>
      </table>
      <p class="xsmall muted" style="margin-top:18px">
        자재 수급 상황에 따라 동등 이상 사양으로 대체될 수 있으며, 변경 시 사전에 안내드립니다.
      </p>
    </div>
  </section>

  <section class="section section--soft">
    <div class="wrap">
      <div class="sec-head"><span class="eyebrow">Related</span><h2 class="h2">비슷한 크기의 다른 모델</h2></div>
      <div class="grid grid-3">${related}</div>
    </div>
  </section>

  <section class="section section--tight">
    <div class="wrap">
      <div class="cta-band">
        <div>
          <h2 class="h2">${m.name}, 실물로 보시겠어요?</h2>
          <p>김포 쇼룸에 전시 동을 운영하고 있습니다. 방문 전 예약해 주시면 담당자가 도면과 함께 안내드립니다.</p>
        </div>
        <div class="btn-row">
          <a class="btn btn--light" href="contact.html?model=${m.id}">상담 신청</a>
          <a class="btn btn--outline-light" href="about.html#showroom">쇼룸 안내</a>
        </div>
      </div>
    </div>
  </section>`;

  /* ---- 갤러리 썸네일 ---- */
  const mainImg = document.getElementById("gallery-main-img");
  root.querySelectorAll(".gallery__thumb").forEach(function (btn) {
    btn.addEventListener("click", function () {
      mainImg.src = btn.dataset.src;
      root.querySelectorAll(".gallery__thumb").forEach(function (b) {
        b.setAttribute("aria-selected", String(b === btn));
      });
    });
  });
})();
