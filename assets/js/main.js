/* =========================================================
   전 페이지 공통 스크립트
   - 모바일 내비게이션
   - 현재 메뉴 표시
   - SITE 데이터 바인딩 ([data-site="키"])
   - FAQ 아코디언
   - 연도 자동 표기
   ========================================================= */

(function () {
  "use strict";

  /* ---- 모바일 내비게이션 ---- */
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("site-nav");

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      const open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });

    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.focus();
      }
    });
  }

  /* ---- 현재 페이지 메뉴 강조 ---- */
  const here = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav__link").forEach(function (link) {
    const target = link.getAttribute("href");
    if (target === here) link.setAttribute("aria-current", "page");
  });

  /* ---- SITE 데이터 바인딩 ---- */
  if (typeof SITE !== "undefined") {
    document.querySelectorAll("[data-site]").forEach(function (el) {
      const key = el.getAttribute("data-site");
      if (!(key in SITE)) return;
      if (el.tagName === "A" && key === "phone") {
        el.textContent = SITE.phone;
        el.setAttribute("href", SITE.phoneHref);
      } else if (el.tagName === "A" && key === "email") {
        el.textContent = SITE.email;
        el.setAttribute("href", "mailto:" + SITE.email);
      } else {
        el.textContent = SITE[key];
      }
    });
  }

  /* ---- FAQ 아코디언 ---- */
  document.querySelectorAll(".faq__q").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const panel = document.getElementById(btn.getAttribute("aria-controls"));
      const open = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!open));
      if (panel) panel.classList.toggle("is-open", !open);
    });
  });

  /* ---- 연도 ---- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });
})();

/* =========================================================
   공용 렌더 헬퍼 (models.js / index 에서 사용)
   ========================================================= */

/** 모델 카드 HTML 생성 */
function modelCardHTML(m) {
  const roomText = m.rooms === 0 ? "오픈 플랜" : `방 ${m.rooms}`;
  return `
    <article class="card">
      <a class="card__media" href="model.html?id=${m.id}" aria-label="${m.name} 상세 보기">
        <img src="${imgPath(m.images[0])}" alt="${m.name} 외관" loading="lazy" width="1200" height="900">
        ${m.badge ? `<span class="badge">${m.badge}</span>` : ""}
      </a>
      <div class="card__body">
        <div>
          <span class="badge badge--muted">${m.type}</span>
        </div>
        <h3 class="card__title"><a href="model.html?id=${m.id}">${m.name}</a></h3>
        <p class="small muted">${m.tagline}</p>
        <ul class="spec-row">
          <li>${m.pyeong}평 (${m.sqm}㎡)</li>
          <li>${roomText}</li>
          <li>욕실 ${m.baths}</li>
        </ul>
        <div class="card__foot">
          <p class="price">
            <span class="price__label">기본 사양 가격</span>
            <span class="price__value">${formatPrice(m.price)}</span>
            <span class="price__unit">~</span>
          </p>
          <a class="btn btn--ghost btn--sm" href="model.html?id=${m.id}">자세히</a>
        </div>
      </div>
    </article>`;
}
