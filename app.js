/* Skek'T – klikbaar prototype als website.
   Routes (hash): #/  ·  #/zoeken  ·  #/idee/:id  ·  #/indienen  ·  #/bedankt  */
(function () {
  "use strict";

  const STATUS = {
    open: { label: "Open voor stemmen", cls: "status--open", step: 1, note: "Je kunt nu stemmen en aanvullingen delen." },
    onderzoek: { label: "Wordt onderzocht", cls: "status--onderzoek", step: 2, note: "Het Skek-team onderzoekt dit idee." },
    gepland: { label: "Gepland", cls: "status--uitgevoerd", step: 3, note: "Dit idee staat op de planning." },
    uitgevoerd: { label: "Uitgevoerd", cls: "status--uitgevoerd", step: 4, note: "Dit idee is uitgevoerd. Dankjewel voor het stemmen!" },
    afgewezen: { label: "Afgewezen", cls: "status--afgewezen", step: 0, note: "Dit idee is helaas afgewezen." },
  };

  const SEED = [
    {
      id: "kledingruil", status: "open", author: "Larissa", date: "12 november 2026", category: "Overig",
      title: "Een maandelijkse kledingruil bij Skek", cardTitle: ["Een maandelijkse ", "kledingruil bij Skek"],
      sub: "Geef je kleding een tweede ronde!", votes: 128, commentCount: 12,
      what: "Laat Skek elke maand een kledingruil organiseren. Neem iets mee, ruil iets leuks en blijf eventueel hangen voor een drankje.",
      pros: "Skek zou bijdragen aan duurzaamheid. Het nadeel zou zijn dat omzet kan worden misgelopen.",
      image: "assets/kledingruil.jpg", created: 4,
      comments: [
        { name: "Daan", text: "Ja! Misschien met een rek voor kleding die overblijft, voor een goed doel? ", time: "2 uur geleden" },
        { name: "Larissa", text: "Goed idee, Daan. Zo krijgt alles een tweede een kans.", time: "1 uur geleden" },
      ],
    },
    {
      id: "spelletjeskast", status: "onderzoek", author: "Maron", date: "3 november 2026", category: "Activiteiten",
      title: "Een spelletjeskast bij de bar", sub: "Speel spelletjes met aan de bar.", votes: 240, commentCount: 5,
      what: "Speel spelletjes met aan de bar.", created: 3, comments: [],
    },
    {
      id: "kraanwater", status: "uitgevoerd", author: "Sam", date: "20 oktober 2026", category: "Overig",
      title: "Gratis kraanwater op de elke tafel", cardTitle: ["Gratis kraanwater", "op de elke tafel"],
      sub: "Altijd gehydrateerd queen", votes: 67, commentCount: 12,
      what: "Altijd gehydrateerd queen", created: 2, comments: [],
    },
    {
      id: "pinapparaten", status: "afgewezen", author: "Raúl", date: "8 oktober 2026", category: "Overig",
      title: "Meer pinapparaten bij de bar", sub: "Minder lang wachten bij de bar", votes: 340, commentCount: 4,
      what: "Minder lang wachten bij de bar", created: 1, comments: [],
    },
  ];

  /* ---------- State (bewaard in localStorage) ---------- */
  const KEY = "skekt-state-v1";
  const state = Object.assign({ votes: {}, comments: {}, lastSubmission: null, search: { q: "", status: "alle", sort: "populair", expanded: true } }, load());
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify({ votes: state.votes, comments: state.comments, lastSubmission: state.lastSubmission })); } catch (e) { /* ignore */ } }

  const ideas = () => SEED;
  const byId = (id) => SEED.find((i) => i.id === id);
  const hasVoted = (i) => !!state.votes[i.id];
  const voteCount = (i) => i.votes + (hasVoted(i) ? 1 : 0);
  const commentsOf = (i) => (state.comments[i.id] || []).concat(i.comments);
  const commentCount = (i) => i.commentCount + (state.comments[i.id] || []).length;

  /* ---------- Helpers ---------- */
  const view = document.getElementById("view");
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const chip = (status) => `<span class="status-chip ${STATUS[status].cls}">${STATUS[status].label}</span>`;

  function toast(msg) {
    let t = document.querySelector(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add("is-visible");
    clearTimeout(t._h);
    t._h = setTimeout(() => t.classList.remove("is-visible"), 1800);
  }

  function toggleVote(id) {
    if (state.votes[id]) delete state.votes[id]; else state.votes[id] = true;
    save();
    return !!state.votes[id];
  }

  function voteBoxInner(i) {
    return hasVoted(i)
      ? `<span class="vote-box__count">${voteCount(i)}</span><span class="vote-box__label">Gestemd!</span>`
      : `<span class="vote-box__arrow" aria-hidden="true">↑</span><span class="vote-box__count">${voteCount(i)}</span><span class="vote-box__label">stemmen</span>`;
  }

  function card(i) {
    const title = i.cardTitle ? i.cardTitle.map(esc).join("<br>") : esc(i.title);
    return `
      <article class="card" data-open="${i.id}" tabindex="0" aria-label="${esc(i.title)}">
        <div class="card__main">
          ${chip(i.status)}
          <p class="card__author">Door ${esc(i.author)}</p>
          <h3 class="card__title">${title}</h3>
          <p class="card__sub">${esc(i.sub)}</p>
          <p class="card__comments">${commentCount(i)} reacties</p>
        </div>
        <div class="card__side">
          <button class="vote-box${hasVoted(i) ? " is-voted" : ""}" data-vote="${i.id}" aria-pressed="${hasVoted(i)}" aria-label="Stem op ${esc(i.title)}">${voteBoxInner(i)}</button>
          <a class="card__more" href="#/idee/${i.id}">Bekijk idee →</a>
        </div>
      </article>`;
  }

  function bindCards(root) {
    root.querySelectorAll("[data-vote]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const i = byId(btn.dataset.vote);
        const voted = toggleVote(i.id);
        btn.classList.toggle("is-voted", voted);
        btn.setAttribute("aria-pressed", voted);
        btn.innerHTML = voteBoxInner(i);
        toast(voted ? "Gestemd! Heel erg bedankt." : "Stem ingetrokken");
      });
    });
    root.querySelectorAll("[data-open]").forEach((el) => {
      el.addEventListener("click", (e) => { if (!e.target.closest("a, button")) location.hash = "#/idee/" + el.dataset.open; });
      el.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target === el) location.hash = "#/idee/" + el.dataset.open; });
    });
  }

  /* ---------- Pages ---------- */
  function renderHome() {
    view.className = "view";
    view.innerHTML = `
      <img class="deco deco--home" src="assets/bg-doodle.svg" alt="" aria-hidden="true">
      <section class="hero">
        <span class="hero__icon"><img src="assets/hero-icon.svg" alt=""></span>
        <h1 class="display-40">Maak ons Skek.<br>Deel je idee en stem!</h1>
        <p class="hero__text">Wil je een spelletjes kast? Wil je elke vrijdag een rock band? Wil je een vistank in Skek? Deel je idee of stem!</p>
        <a class="pill-btn" href="#/indienen">Deel mijn idee +</a>
      </section>
      <section class="ideas" aria-labelledby="alle-ideeen">
        <div class="heading-row">
          <h2 class="display-26" id="alle-ideeen">Alle ideeën</h2>
          <span class="t12 muted">67 ideeën</span>
        </div>
        <a class="searchbar" href="#/zoeken">
          <img src="assets/icon-search.svg" alt="">
          <span>Ik zoek een idee over...</span>
        </a>
        <div class="filter-row">
          <a class="chip-white" href="#/zoeken">Alle statussen</a>
          <a class="sort-link" href="#/zoeken"><img src="assets/icon-sort.svg" alt=""> Populairst eerst</a>
        </div>
        ${ideas().map(card).join("")}
      </section>`;
    bindCards(view);
  }

  const STATUS_FILTERS = [
    { key: "alle", label: "Alle statussen", match: () => true },
    { key: "open", label: "Open voor stemmen", match: (i) => i.status === "open" },
    { key: "onderzoek", label: "Wordt onderzocht", match: (i) => i.status === "onderzoek" },
    { key: "gepland", label: "Gepland of uitgevoerd", match: (i) => i.status === "gepland" || i.status === "uitgevoerd" },
    { key: "afgewezen", label: "Afgewezen", match: (i) => i.status === "afgewezen" },
  ];

  function searchResults() {
    const s = state.search;
    const q = s.q.trim().toLowerCase();
    const f = STATUS_FILTERS.find((x) => x.key === s.status);
    const list = ideas().filter((i) => f.match(i) && (!q || (i.title + " " + i.sub + " " + i.what).toLowerCase().includes(q)));
    list.sort((a, b) => (s.sort === "populair" ? voteCount(b) - voteCount(a) : b.created - a.created));
    return list;
  }

  function renderSearch() {
    const s = state.search;
    view.className = "view";
    view.innerHTML = `
      <img class="deco deco--search" src="assets/${s.expanded ? "bg-doodle-search" : "bg-doodle-results"}.svg" alt="" aria-hidden="true">
      <a class="back-link" href="#/">←  Alle ideeën</a>
      <section class="ideas">
        <div class="heading-row"><h1 class="display-26">Zoek naar ideeën</h1></div>
        <label class="searchbar searchbar--input">
          <span class="sr-only" hidden>Zoekterm</span>
          <input id="q" type="search" autocomplete="off" placeholder="Ik zoek een idee over..." value="${esc(s.q)}" aria-label="Zoek naar ideeën">
          ${s.q ? '<button class="searchbar__clear" id="clear" aria-label="Wis zoekterm">×</button>' : ""}
        </label>
        <div id="filters"></div>
        <div id="results" class="ideas"></div>
      </section>
      <div id="after" style="display:contents"></div>`;

    const input = view.querySelector("#q");
    input.addEventListener("input", () => { s.q = input.value; updateResults(); });
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") { s.expanded = false; renderSearch(); } });
    const clear = view.querySelector("#clear");
    if (clear) clear.addEventListener("click", (e) => { e.preventDefault(); s.q = ""; s.expanded = true; renderSearch(); view.querySelector("#q").focus(); });

    renderFilters();
    updateResults();
    if (!s.q) input.focus({ preventScroll: true });
  }

  function renderFilters() {
    const s = state.search;
    const box = view.querySelector("#filters");
    const statusLabel = STATUS_FILTERS.find((x) => x.key === s.status).label;
    if (!s.expanded) {
      box.className = "";
      box.innerHTML = `<button class="filter-summary" id="expand" aria-expanded="false">${esc(statusLabel)} · ${s.sort === "populair" ? "Populairst eerst" : "Nieuwste eerst"}  ↓</button>`;
      box.querySelector("#expand").addEventListener("click", () => { s.expanded = true; renderSearch(); });
      return;
    }
    box.className = "ideas";
    box.innerHTML = `
      <p class="t12 bold">Welke status?</p>
      <div class="status-list" role="radiogroup" aria-label="Welke status?">
        ${STATUS_FILTERS.map((f) => `
          <button class="status-option${f.key === s.status ? " is-active" : ""}" role="radio" aria-checked="${f.key === s.status}" data-status="${f.key}">
            <span class="status-option__dot" aria-hidden="true">${f.key === s.status ? "●" : "○"}</span>${f.label}
          </button>`).join("")}
      </div>
      <p class="bold" style="font-size:20px;line-height:1.35">Sorteren op</p>
      <div class="sort-row">
        <button class="sort-btn${s.sort === "populair" ? " is-active" : ""}" data-sort="populair" aria-pressed="${s.sort === "populair"}">Populairst</button>
        <button class="sort-btn${s.sort === "nieuw" ? " is-active" : ""}" data-sort="nieuw" aria-pressed="${s.sort === "nieuw"}">Nieuwste</button>
      </div>`;
    box.querySelectorAll("[data-status]").forEach((b) => b.addEventListener("click", () => { s.status = b.dataset.status; renderFilters(); updateResults(); }));
    box.querySelectorAll("[data-sort]").forEach((b) => b.addEventListener("click", () => { s.sort = b.dataset.sort; renderFilters(); updateResults(); }));
  }

  function updateResults() {
    const s = state.search;
    const list = searchResults();
    const res = view.querySelector("#results");
    const after = view.querySelector("#after");
    const head = s.q.trim()
      ? `<p class="result-count">${list.length} ${list.length === 1 ? "idee" : "ideeën"} voor ‘${esc(s.q.trim())}’</p>`
      : "";
    res.innerHTML = head + (list.length ? list.map(card).join("") : `<p class="empty">Geen ideeën gevonden. Probeer een ander woord of een andere status.</p>`);
    bindCards(res);
    after.innerHTML = s.expanded ? "" : `
      <p class="hint">Eén tik op het pijltje is genoeg om te stemmen.<br>Liever eerst lezen? Open het idee.</p>
      <a class="cta-red" href="#/indienen">Zelf een idee? Deel het hier  +</a>`;
    const clear = view.querySelector("#clear");
    if (!!s.q !== !!clear) {
      const lbl = view.querySelector(".searchbar--input");
      if (s.q && !clear) {
        lbl.insertAdjacentHTML("beforeend", '<button class="searchbar__clear" id="clear" aria-label="Wis zoekterm">×</button>');
        lbl.querySelector("#clear").addEventListener("click", (e) => { e.preventDefault(); s.q = ""; s.expanded = true; renderSearch(); view.querySelector("#q").focus(); });
      } else if (!s.q && clear) clear.remove();
    }
  }

  function renderDetail(id) {
    const i = byId(id);
    if (!i) return renderNotFound();
    const st = STATUS[i.status];
    view.className = "view view--gap15";
    const steps = ["Open", "Onderzoek", "Gepland", "Uitgevoerd"];
    view.innerHTML = `
      <img class="deco deco--detail" src="assets/doodle-detail.svg" alt="" aria-hidden="true">
      <a class="back-link" href="#/">←  Alle ideeën</a>
      <section class="detail-intro">
        ${chip(i.status)}
        <h1 class="display-40">${esc(i.title)}</h1>
        <p class="detail-meta">Door ${esc(i.author)} · ${esc(i.date)}</p>
        <p class="detail-cat">${esc(i.category)}</p>
      </section>
      <img class="divider" src="assets/line-detail.svg" alt="">
      <section class="detail-block">
        <h2>Wat houdt dit idee in?</h2>
        <p>${esc(i.what)}</p>
      </section>
      ${i.pros ? `<section class="detail-block"><h2>Wat zouden voor-en nadelen voor Skek?</h2><p>${esc(i.pros)}</p></section>` : ""}
      ${i.image ? `<p class="t16 bold">Visuele ondersteuning:</p><div class="detail-photo"><img src="${i.image}" alt="Sfeerbeeld bij ${esc(i.title)}"></div>` : ""}
      <button class="vote-cta" id="vote" aria-pressed="${hasVoted(i)}"></button>
      <section class="progress" aria-label="Voortgang van dit idee">
        <h2>Waar staat dit idee?</h2>
        ${steps.map((label, n) => `
          <div class="progress__step${st.step === n + 1 ? " is-active" : ""}${i.status === "afgewezen" && n === 0 ? " is-rejected" : ""}" style="left:${16 + n * 81}px">
            <span class="progress__num">${n + 1}</span>
            <span class="progress__label">${label}</span>
          </div>`).join("")}
        <p class="progress__note">${st.note}</p>
      </section>
      <section class="comments" aria-labelledby="reageer">
        <div class="comments__head">
          <h2 class="display-40" id="reageer">Geef een reactie</h2>
          <span class="comments__count" id="ccount">${commentCount(i)} reacties</span>
        </div>
        <p class="t13 comments__intro">Heb je een aanvulling? Praat mee. Mag, hoeft niet.</p>
        <form class="comment-form" id="cform" novalidate>
          <input class="field field--h46" name="name" maxlength="40" placeholder="Wat is je naam?" aria-label="Wat is je naam?">
          <textarea class="field field--h97" name="text" maxlength="500" placeholder="Wat vind jij van dit idee?" aria-label="Wat vind jij van dit idee?"></textarea>
          <span class="counter" id="ccounter">0 / 500</span>
          <div class="comment-form__row">
            <span class="comment-illus"><img src="assets/comment-illus.svg" alt=""></span>
            <button class="btn-post" type="submit" disabled>Plaats reactie</button>
          </div>
        </form>
        <div id="clist" style="display:contents"></div>
      </section>`;

    const voteBtn = view.querySelector("#vote");
    const paintVote = () => {
      const v = hasVoted(i);
      voteBtn.classList.toggle("is-voted", v);
      voteBtn.setAttribute("aria-pressed", v);
      voteBtn.innerHTML = `
        <span class="vote-cta__count">${voteCount(i)}</span>
        <span class="vote-cta__label">stemmen</span>
        <span class="vote-cta__title">${v ? "Je hebt gestemd!" : "↑  Stem op dit idee"}</span>
        <span class="vote-cta__sub">${v ? "Heel erg bedankt!" : "Zonder iets in te dienen"}</span>`;
    };
    paintVote();
    voteBtn.addEventListener("click", () => { toggleVote(i.id); paintVote(); });

    const list = view.querySelector("#clist");
    const paintComments = () => {
      list.innerHTML = commentsOf(i).map((c) => `
        <article class="comment">
          <p class="bold">${esc(c.name)}</p>
          <p>${esc(c.text)}</p>
          <p class="comment__time">${esc(c.time)}</p>
        </article>`).join("");
      view.querySelector("#ccount").textContent = commentCount(i) + " reacties";
    };
    paintComments();

    const form = view.querySelector("#cform");
    const counter = view.querySelector("#ccounter");
    const submit = form.querySelector("button");
    const sync = () => {
      counter.textContent = form.text.value.length + " / 500";
      submit.disabled = !(form.name.value.trim() && form.text.value.trim());
    };
    form.addEventListener("input", sync);
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (submit.disabled) return;
      (state.comments[i.id] = state.comments[i.id] || []).unshift({ name: form.name.value.trim(), text: form.text.value.trim(), time: "Zojuist" });
      save();
      form.reset();
      sync();
      paintComments();
      toast("Reactie geplaatst!");
    });
  }

  const CATEGORIES = ["Activiteiten", "Eten & drinken", "Muziek", "Inrichting", "Duurzaamheid", "Overig"];

  function renderSubmit() {
    view.className = "view view--gap15";
    view.innerHTML = `
      <img class="deco deco--form" src="assets/doodle-form.svg" alt="" aria-hidden="true">
      <a class="back-link" href="#/">←  Terug naar ideeën</a>
      <section class="form-intro">
        <p class="eyebrow">IN 3 MINUTEN GEREGELD</p>
        <h1 class="display-40">Wat is jouw idee?</h1>
        <p class="t12">Groot, klein of op een bierviltje bedacht. We horen het graag.</p>
      </section>
      <form id="iform" novalidate style="display:contents">
        <div class="form-group">
          <label for="f-title">Geef je idee een titel *</label>
          <input class="field field--h46" id="f-title" name="title" maxlength="80" required placeholder="Bijv. Een maandelijkse flyer agenda (idk girl)">
          <span class="counter" data-for="title">0 / 80</span>
        </div>
        <div class="form-group">
          <label for="f-what">Wat houdt dit idee in? *</label>
          <textarea class="field field--h102" id="f-what" name="what" maxlength="500" required placeholder="Bijv. Skek flyert maandelijks voor leuke dingen en evenementen en programmering"></textarea>
          <span class="counter" data-for="what">0 / 500</span>
        </div>
        <div class="form-group">
          <span class="label" id="l-img">Visuele ondersteuning</span>
          <label class="upload" aria-labelledby="l-img">
            <input type="file" name="image" accept="image/*">
          </label>
        </div>
        <div class="form-group">
          <label for="f-cat">Categorie</label>
          <div class="select-wrap">
            <select class="field field--h46" id="f-cat" name="category">
              <option value="" selected>Activiteiten</option>
              ${CATEGORIES.map((c) => `<option>${c}</option>`).join("")}
            </select>
          </div>
        </div>
        <div class="form-group">
          <label for="f-name">Je voornaam (optioneel, wel goed voor credits)</label>
          <input class="field field--h46 field--soft" id="f-name" name="name" maxlength="40" placeholder="Belle" autocomplete="given-name">
        </div>
        <div class="form-group">
          <label for="f-mail">Mail mij een update (optioneel, wel handig tho)</label>
          <input class="field field--h46 field--soft" id="f-mail" name="mail" type="email" placeholder="jij@slayvoorbeeld.nl" autocomplete="email">
        </div>
        <p class="form-note">Je E-mailadres blijft privé. Het Skek-team bekijkt je idee voordat het online komt.</p>
        <button class="btn-glass" type="submit">Verstuur mijn idee  →</button>
      </form>`;

    const form = view.querySelector("#iform");
    form.querySelectorAll("[data-for]").forEach((c) => {
      const f = form.elements[c.dataset.for];
      f.addEventListener("input", () => { c.textContent = `${f.value.length} / ${f.maxLength}`; f.classList.remove("is-invalid"); });
    });
    const sel = form.elements.category;
    sel.addEventListener("change", () => sel.classList.toggle("has-value", !!sel.value));
    const file = form.elements.image;
    file.addEventListener("change", () => {
      const lbl = file.parentElement;
      lbl.querySelector(".upload__preview")?.remove();
      if (file.files[0]) {
        const img = document.createElement("img");
        img.className = "upload__preview";
        img.alt = "Voorbeeld van je afbeelding";
        img.src = URL.createObjectURL(file.files[0]);
        lbl.appendChild(img);
      }
    });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let ok = true;
      ["title", "what"].forEach((n) => {
        const f = form.elements[n];
        if (!f.value.trim()) { f.classList.add("is-invalid"); ok = false; }
      });
      const mail = form.elements.mail;
      if (mail.value && !mail.checkValidity()) { mail.classList.add("is-invalid"); ok = false; }
      if (!ok) { toast("Vul de verplichte velden (*) in"); form.querySelector(".is-invalid").focus(); return; }
      state.lastSubmission = { title: form.elements.title.value.trim(), name: form.elements.name.value.trim() };
      save();
      location.hash = "#/bedankt";
    });
  }

  function renderDone() {
    const sub = state.lastSubmission || { title: "Een maandelijkse flyer agenda", name: "Belle" };
    view.className = "view view--gap15";
    view.innerHTML = `
      <section class="hero hero--green">
        <span class="hero__done-icon"><img src="assets/done-illus.svg" alt=""></span>
        <h1 class="display-40">You ate. Je idee is<br>ingestuurd!</h1>
        <p class="hero__text">Dankjewel voor het meedenken - door jou wordt Skek een leukere plek voor iedereen.</p>
      </section>
      <section class="submission">
        <p class="eyebrow">Jouw inzending${sub.name ? " - " + esc(sub.name) : ""}</p>
        <h2 class="display-40">${esc(sub.title)}</h2>
        <span class="status-chip status--wacht">Wacht op beoordeling</span>
      </section>
      <h2 class="display-40">Dus... wat nu?</h2>
      <ol class="steps" style="list-style:none;margin:0;padding:0">
        <li class="step is-active"><span class="step__badge">1</span><div><p class="step__title">Het Skek-team leest mee</p><p class="step__sub">Je idee is nog niet openbaar.</p></div></li>
        <li class="step"><span class="step__badge">2</span><div><p class="step__title">Je hoort van ons</p><p class="step__sub">Je krijgt een mail of volg de status in het overzicht.</p></div></li>
        <li class="step"><span class="step__badge">3</span><div><p class="step__title">Tijd om mee te stemmen</p><p class="step__sub">Na goedkeuring kan iedereen stemmen.</p></div></li>
      </ol>
      <a class="btn-glass" href="#/">Bekijk mijn inzending  →</a>
      <a class="link-center" href="#/">Ontdek en steun andere ideeën</a>`;
  }

  function renderNotFound() {
    view.className = "view";
    view.innerHTML = `<a class="back-link" href="#/">←  Alle ideeën</a><h1 class="display-40">Dit idee bestaat niet (meer).</h1>`;
  }

  /* ---------- Router ---------- */
  function route() {
    const h = location.hash.replace(/^#/, "") || "/";
    const red = h === "/indienen" || h === "/bedankt";
    document.documentElement.classList.toggle("theme-red", red);
    document.querySelector(".toast")?.classList.remove("is-visible");
    document.querySelector('meta[name="theme-color"]').content = red ? "#b83c23" : "#164e2d";
    document.querySelectorAll(".bottom-nav__item").forEach((a) => a.classList.toggle("is-active", (a.dataset.nav === "indienen") === red));

    let m;
    if (h === "/") renderHome();
    else if (h === "/zoeken") renderSearch();
    else if ((m = h.match(/^\/idee\/([\w-]+)$/))) renderDetail(m[1]);
    else if (h === "/indienen") renderSubmit();
    else if (h === "/bedankt") renderDone();
    else renderNotFound();

    if (h !== "/zoeken") window.scrollTo(0, 0);
    document.title = ({ "/": "Skek'T – Alle ideeën", "/zoeken": "Skek'T – Zoeken", "/indienen": "Skek'T – Idee indienen", "/bedankt": "Skek'T – Bedankt!" })[h]
      || (m && byId(m[1]) ? "Skek'T – " + byId(m[1]).title : "Skek'T");
  }

  window.addEventListener("hashchange", route);
  route();
})();
