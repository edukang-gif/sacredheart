"use strict";

const pdf = "assets/guide.pdf";
const byId = (id) => document.getElementById(id);
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]
);
const storageKey = "teacher-ai-saved-v1";
const homeQuestions = [18, 30, 2, 7, 15, 24, 17, 23];
const opened = new Set();
const question = byId("question");
let view = "home";
let topic = "all";
let limit = homeQuestions.length;
let toastTimer;
let saved = new Set();

try {
  const stored = JSON.parse(localStorage.getItem(storageKey) || "[]");
  if (Array.isArray(stored)) {
    saved = new Set(stored.map(Number).filter((id) => faqs.some((faq) => faq.id === id)));
  }
} catch {
  // Search and browsing still work when browser storage is unavailable.
}

function updateNav() {
  document.querySelectorAll(".main-nav [data-view]").forEach((link) => {
    if (link.dataset.view === view) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  byId("saved-count").textContent = saved.size ? `(${saved.size})` : "";
}

function pageLinks(pages) {
  return `<div class="page-links"><span>근거 원문</span>${pages.map((page) =>
    `<a href="${pdf}#page=${page}" target="_blank" rel="noopener" aria-label="PDF 원문 ${page}쪽, 새 탭">${page}쪽 ↗</a>`
  ).join("")}</div>`;
}

function faqCard(faq, forceOpen = false) {
  const open = forceOpen || opened.has(faq.id);
  const isSaved = saved.has(faq.id);
  return `<article class="faq${open ? " open" : ""}">
    <div class="faq-head">
      <button type="button" class="faq-toggle" data-faq="${faq.id}" aria-expanded="${open}" aria-controls="answer-${faq.id}">
        <span class="q-icon" aria-hidden="true">Q</span>
        <span>${escapeHtml(faq.question)}</span>
        <span class="caret" aria-hidden="true"></span>
      </button>
      <button type="button" class="save-btn" data-save="${faq.id}" aria-pressed="${isSaved}" aria-label="질문 저장: ${escapeHtml(faq.question)}" title="${isSaved ? "저장 취소" : "질문 저장"}">${isSaved ? "★" : "☆"}</button>
    </div>
    <div class="faq-body" id="answer-${faq.id}" ${open ? "" : "hidden"}>
      <p>${escapeHtml(faq.answer)}</p>
      <ul>${faq.steps.map((step) => `<li>${escapeHtml(step)}</li>`).join("")}</ul>
      ${pageLinks(faq.pages)}
    </div>
  </article>`;
}

function browseItems() {
  if (view === "saved") return faqs.filter((faq) => saved.has(faq.id));
  if (topic !== "all") return faqs.filter((faq) => faq.category === topic || (topic === "class" && faq.id === 15));
  const featured = homeQuestions.map((id) => faqs.find((faq) => faq.id === id));
  return [...featured, ...faqs.filter((faq) => !homeQuestions.includes(faq.id))];
}

function renderBrowse() {
  byId("results").hidden = true;
  byId("results").replaceChildren();
  byId("browse").hidden = false;
  const selected = topics.find((item) => item.id === topic);
  const items = browseItems();
  const title = byId("section-title");
  const subtitle = byId("section-subtitle");

  if (view === "saved") {
    title.textContent = "저장한 질문";
    subtitle.textContent = "이 브라우저에서 저장한 질문을 다시 확인할 수 있습니다.";
  } else if (topic !== "all") {
    title.textContent = selected.name;
    subtitle.textContent = selected.desc;
  } else {
    title.textContent = view === "all" ? "전체 가이드" : "자주 묻는 질문";
    subtitle.textContent = "선생님들이 학교 현장에서 자주 만나는 질문을 모았습니다.";
  }

  const tabs = byId("topic-tabs");
  tabs.hidden = view === "saved";
  tabs.innerHTML = topics.map((item) =>
    `<button type="button" class="tab" data-topic="${item.id}" aria-pressed="${item.id === topic}">${item.name}</button>`
  ).join("");
  byId("count").textContent = `${items.length}개 질문`;
  byId("faq-list").innerHTML = items.length
    ? items.slice(0, limit).map((faq) => faqCard(faq)).join("")
    : '<div class="empty">질문 옆의 별표를 눌러 이곳에 저장할 수 있습니다. <button type="button" class="back-btn" data-view="all">전체 가이드 보기</button></div>';
  byId("more-btn").hidden = items.length <= limit;
  updateNav();
}

function goToGuide(target) {
  target.focus({ preventScroll: true });
  byId("guide").scrollIntoView({ block: "start" });
}

function search(q) {
  q = q.trim();
  if (!q) {
    question.focus();
    return;
  }

  view = "home";
  topic = "all";
  question.value = q;
  const terms = queryTerms(q);
  const matches = faqs.map((faq) => ({ faq, score: relevance(faq, terms).score }))
    .filter((match) => match.score >= 5)
    .sort((a, b) => b.score - a.score || a.faq.id - b.faq.id);
  const minimum = Math.max(5, (matches[0]?.score || 0) * .45);
  const related = matches.filter((match) => match.score >= minimum).slice(0, 4);
  const pages = docSearch(terms, q, related[0]?.faq.pages);
  const cards = pages.map((page) => `<article class="doc-result">
    <h4>${page.page}쪽 · ${escapeHtml(page.title)}</h4>
    <p>${escapeHtml(page.snippet)}</p>
    <a href="${pdf}#page=${page.page}" target="_blank" rel="noopener">원문 ${page.page}쪽 읽기 ↗</a>
  </article>`).join("");

  const results = byId("results");
  byId("browse").hidden = true;
  byId("faq-list").replaceChildren();
  results.hidden = false;
  results.innerHTML = `<div class="result-heading">
    <h2 id="result-title" tabindex="-1">“${escapeHtml(q)}” 검색 결과</h2>
    <button type="button" class="back-btn" data-view="all">전체 질문</button>
  </div>
  <p class="result-note">가이드라인에 근거한 관련 질문과 원문을 확인하세요.</p>
  ${related.length ? `<h3 class="result-subhead">관련 질문</h3><div class="faq-list">${related.map((match, i) =>
    faqCard(match.faq, i === 0)
  ).join("")}</div>` : `<div class="empty">${pages.length
    ? "아래 PDF 원문에서 관련 내용을 확인할 수 있습니다."
    : "관련 질문이나 원문을 찾지 못했습니다. ‘개인정보’ 또는 ‘수행평가’처럼 핵심 단어로 검색해 보세요."}</div>`}
  ${pages.length ? `<h3 class="result-subhead">관련 원문 페이지</h3>${cards}` : ""}`;
  updateNav();
  goToGuide(byId("result-title"));
}

function showBrowse(nextView, nextTopic = "all") {
  view = nextView;
  topic = nextTopic;
  limit = view === "home" ? homeQuestions.length : faqs.length;
  question.value = "";
  renderBrowse();
}

function announce(message) {
  clearTimeout(toastTimer);
  byId("toast").textContent = message;
  toastTimer = setTimeout(() => { byId("toast").textContent = ""; }, 2600);
}

function toggleSaved(button) {
  const id = Number(button.dataset.save);
  const add = !saved.has(id);
  if (add) saved.add(id);
  else saved.delete(id);

  let persisted = false;
  try {
    localStorage.setItem(storageKey, JSON.stringify([...saved]));
    persisted = true;
  } catch {
    // Keep the selection in memory for this visit.
  }

  if (view === "saved") {
    renderBrowse();
    (byId("faq-list").querySelector(".save-btn") || byId("section-title")).focus({ preventScroll: true });
  } else {
    button.setAttribute("aria-pressed", String(add));
    button.title = add ? "저장 취소" : "질문 저장";
    button.textContent = add ? "★" : "☆";
    updateNav();
  }
  if (!add) announce("저장한 질문에서 삭제했습니다.");
  else if (persisted) announce("저장한 질문에 추가했습니다.");
  else announce("이 페이지를 열어 둔 동안 저장한 질문을 볼 수 있습니다.");
}

document.addEventListener("click", (event) => {
  const control = event.target.closest("[data-view], [data-topic], [data-query], [data-faq], [data-save]");
  if (!control) return;
  if (control.tagName === "A" && (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)) return;

  const data = control.dataset;
  if (data.view) {
    event.preventDefault();
    showBrowse(data.view);
    if (data.view === "home") {
      if (!control.classList.contains("brand")) question.focus({ preventScroll: true });
      byId("top").scrollIntoView({ block: "start" });
    } else {
      goToGuide(byId("section-title"));
    }
  } else if (data.topic) {
    showBrowse("all", data.topic);
    goToGuide(byId("section-title"));
  } else if (data.query) {
    search(data.query);
  } else if (data.faq) {
    const id = Number(data.faq);
    const open = control.getAttribute("aria-expanded") !== "true";
    control.setAttribute("aria-expanded", String(open));
    control.closest(".faq").classList.toggle("open", open);
    byId(`answer-${id}`).hidden = !open;
    if (open) opened.add(id);
    else opened.delete(id);
  } else {
    toggleSaved(control);
  }
});

byId("question-form").addEventListener("submit", (event) => {
  event.preventDefault();
  search(question.value);
});

byId("more-btn").addEventListener("click", () => {
  const firstNew = limit;
  limit += 8;
  renderBrowse();
  byId("faq-list").querySelectorAll(".faq-toggle")[firstNew]?.focus();
});

const readingLinks = [
  ["개인정보 동의 절차", 29],
  ["고등학교 수업 활용", 56],
  ["생성형 AI와 수행평가", 74],
  ["도구 선정과 심의", 28],
  ["교사용 중점 가이드", 72],
  ["AI·에듀테크 활용의 5대 가치", 15],
];
byId("sections").innerHTML = readingLinks.map(([title, page]) =>
  `<a class="reading-link" href="${pdf}#page=${page}" target="_blank" rel="noopener"><span>${title}</span><small>${page}쪽 ↗</small></a>`
).join("");

renderBrowse();
