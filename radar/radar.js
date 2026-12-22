/* Radar de oportunidades: monta a lista e o radar a partir de dados.js, e a busca de olimpíadas a partir de olimpiadas.js.
   Pra simular outra data: /radar/?hoje=2027-01-05 */
{
  const R = window.RADAR, $ = (s) => document.querySelector(s);
  const FRENTES = {
    fora: ["Estudar fora", "blue"], olimpiada: ["Medalha de olimpíada", "yellow"],
    jovem: ["Programas de ensino médio", "forest"], brasil: ["Estudar no Brasil", "red"], edital: ["Pesquisa e editais", "lime"],
  };
  const NIVEIS = { medio: "Ensino médio", graduacao: "Graduação", pos: "Mestrado ou mais", instituicao: "Instituição" };
  const URL_BASE = "https://rogeriobie.site/radar/";
  const DIA = 864e5, FUSO = "America/Sao_Paulo";
  const sim = new URLSearchParams(location.search).get("hoje");
  const agora = () => (/^\d{4}-\d\d-\d\d$/.test(sim || "") ? new Date(sim + "T09:00:00-03:00") : new Date());
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const ymd = (d) => new Intl.DateTimeFormat("en-CA", { timeZone: FUSO }).format(d);
  const curta = (d) => new Intl.DateTimeFormat("pt-BR", { timeZone: FUSO, day: "numeric", month: "short" }).format(d).replace(" de ", " ").replace(".", "");
  const longa = (d) => new Intl.DateTimeFormat("pt-BR", { timeZone: FUSO, day: "numeric", month: "long", year: "numeric" }).format(d);
  const diasAte = (d) => Math.round((Date.parse(ymd(d)) - Date.parse(ymd(agora()))) / DIA);

  function situacao(o) {
    if (o.prazo === "continuo") return { tipo: "aberto", txt: "Sem prazo fixo", data: null, ordem: Infinity };
    if (o.prazo === "varia") {
      const d = new Date(o.ordem), passou = d < agora();
      return { tipo: "varia", txt: passou ? "Confere os prazos" : "Varia por curso", data: null, ordem: passou ? 8e15 : +d, dias: Math.max(0, diasAte(d)) };
    }
    const p = o.prazos.find((x) => new Date(x.data) >= agora());
    if (!p) return { tipo: "fechado", txt: "Encerrada", data: new Date(o.prazos.at(-1).data), ordem: 9e15 };
    const d = new Date(p.data), n = diasAte(d);
    const txt = n <= 0 ? "Fecha hoje" : n === 1 ? "Fecha amanhã" : n <= 14 ? `Fecha em ${n} dias` : "Aberta";
    return { tipo: n <= 14 ? "fecha" : "aberto", txt, data: d, ordem: +d, dias: n, p };
  }

  const lista = (t, xs, tag = "ul") => `<div><h4>${t}</h4><${tag}>${xs.map((x) => `<li>${esc(x)}</li>`).join("")}</${tag}></div>`;
  const alvo = (u) => (u.startsWith("mailto:") ? "" : ' target="_blank" rel="noopener"');
  const zap = (t, u) => `https://wa.me/?text=${encodeURIComponent(`${t} ${u}`)}`;

  function agenda(o, s) {
    if (!s.p) return "";
    // Evento de dia inteiro na data do prazo, com o link oficial dentro.
    const ini = ymd(s.data).replaceAll("-", ""), fim = new Date(Date.parse(ymd(s.data)) + DIA).toISOString().slice(0, 10).replaceAll("-", "");
    const q = new URLSearchParams({ action: "TEMPLATE", text: `Prazo: ${o.nome}`, dates: `${ini}/${fim}`, details: `${s.p.rotulo}${s.p.hora ? `, até ${s.p.hora}` : ""}. ${o.link}` });
    return `<a class="rd-btn" href="${esc("https://calendar.google.com/calendar/render?" + q)}" target="_blank" rel="noopener">Pôr na agenda</a>`;
  }

  // Logo em recorte de adesivo. Sem logo, a sigla vira o recorte.
  const adesivo = (arq, sigla) => (arq
    ? `<span class="rd-adesivo"><img src="logos/${esc(arq)}.webp" alt="" loading="lazy" decoding="async"></span>`
    : `<span class="rd-adesivo"><b${sigla.length > 9 ? ' class="longa"' : ""}>${esc(sigla)}</b></span>`);

  function cartao(o) {
    const s = o.s, [frente, cor] = FRENTES[o.frente];
    const quando = s.data ? `até ${curta(s.data)}${s.p?.hora ? `, ${s.p.hora}` : ""}` : o.rotuloPrazo;
    const prazos = o.prazos
      ? o.prazos.map((p) => `<li${new Date(p.data) < agora() ? ' class="foi"' : ""}><b>${longa(new Date(p.data))}</b> ${esc(p.rotulo)}${p.hora ? `, até ${esc(p.hora)}` : ""}</li>`).join("")
      : `<li><b>${esc(o.rotuloPrazo)}</b></li>`;
    const dia = s.data ? curta(s.data).split(" ") : null;
    return `<details class="rd-item ${s.tipo}" id="${o.id}" style="--c:var(--${cor})">
      <summary>
        ${adesivo(o.logo, o.sigla)}
        <span class="rd-nome"><span class="rd-linha"><span class="rd-status">${esc(s.txt)}</span><span>${esc(quando)}</span>${o.video ? '<span class="rd-video">No vídeo</span>' : ""}</span><h3>${esc(o.nome)}</h3><span class="rd-resumo">${esc(o.resumo)}</span></span>
        <span class="rd-lado"><span class="rd-dia" aria-hidden="true">${dia ? `<b>${dia[0]}</b>${dia[1]}` : `<i>${o.prazo === "varia" ? "data varia" : "sem data"}</i>`}</span><span class="rd-valor">${esc(o.destaque)}</span></span>
        <span class="rd-mais" aria-hidden="true"></span>
      </summary>
      <div class="rd-ficha">
        <div class="rd-colunas">${lista("O que dá", o.da)}${lista("Quem pode", o.quem)}${lista("Como se inscrever", o.passos, "ol")}</div>
        <p class="rd-atencao"><b>Se liga:</b> ${esc(o.atencao)}</p>
        <div class="rd-datas"><h4>${o.prazos?.length > 1 ? "Prazos" : "Prazo"}</h4><ul>${prazos}</ul><span class="rd-frente">${frente}, ${o.nivel.map((n) => NIVEIS[n].toLowerCase()).join(" e ")}</span></div>
        <div class="rd-acoes"><a class="rd-btn cheio" href="${esc(o.link)}" target="_blank" rel="noopener">${esc(o.botao || "Ir pro site oficial")}</a>${agenda(o, s)}<a class="rd-btn" href="${esc(zap(`${o.nome}: ${o.resumo}`, `${URL_BASE}#${o.id}`))}" target="_blank" rel="noopener">Mandar pra alguém</a></div>
        ${o.docs.length ? `<p class="rd-docs">${o.docs.map(([t, u]) => `<a href="${esc(u)}"${alvo(u)}>${esc(t)}</a>`).join("")}</p>` : ""}
      </div>
    </details>`;
  }

  R.itens.forEach((o) => (o.s = situacao(o)));
  const itens = [...R.itens].sort((a, b) => (a.s.ordem === b.s.ordem ? 0 : a.s.ordem - b.s.ordem));
  const vivos = itens.filter((o) => o.s.tipo !== "fechado"), mortos = itens.filter((o) => o.s.tipo === "fechado");
  const filtro = { frente: "", nivel: "", video: "" };

  $("#edicao").textContent = R.edicao;
  $("#conferido").textContent = R.conferido;
  $("#contagem").textContent = `${vivos.length} abertas agora`;
  $("#mandar").href = zap("Olha esse radar de bolsas, vagas olímpicas e editais:", URL_BASE);
  $("#itens").innerHTML = vivos.map(cartao).join("");
  $("#itens-fechados").innerHTML = mortos.map(cartao).join("");

  // Vídeos: a seção só aparece quando dados.js tem algum.
  $("#videos").hidden = !R.videos.length;
  const reel = (v) => `https://www.instagram.com/reel/${encodeURIComponent(v.instagram)}/`;
  const tocador = (v) => (v.instagram
    ? `<div class="ig-frame"><iframe src="${reel(v)}embed/" title="${esc(v.titulo)}" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>`
    : `<video controls playsinline preload="none" poster="videos/${esc(v.capa)}" src="videos/${esc(v.arquivo)}"></video>`);
  $("#lista-videos").innerHTML = R.videos.map((v) => `<figure>${tocador(v)}<figcaption><b>${esc(v.titulo)}</b><span>${esc(v.data)}</span>${v.instagram ? `<a href="${reel(v)}" target="_blank" rel="noopener">Ver no Instagram</a>` : ""}</figcaption></figure>`).join("");

  // Filtros: só aparece opção que tem item.
  const grupo = (chave, nome, todos, ops) => `<div role="group" aria-label="${nome}">${[["", todos], ...ops].map(([v, t]) => `<button type="button" data-g="${chave}" data-v="${v}" aria-pressed="${v === ""}">${t}</button>`).join("")}</div>`;
  $("#filtros").innerHTML =
    grupo("frente", "Tipo de oportunidade", "Tudo", Object.entries(FRENTES).filter(([k]) => itens.some((o) => o.frente === k)).map(([k, v]) => [k, v[0]])) +
    grupo("nivel", "Pra quem é", "Qualquer nível", Object.entries(NIVEIS).filter(([k]) => itens.some((o) => o.nivel.includes(k)))) +
    grupo("video", "Entrou no vídeo", "No vídeo e fora dele", [["sim", "Só as do vídeo"], ["nao", "Só as que não tão no vídeo"]]);

  function aplicar() {
    const passa = (o) => (!filtro.frente || o.frente === filtro.frente) && (!filtro.nivel || o.nivel.includes(filtro.nivel)) && (!filtro.video || (filtro.video === "sim") === !!o.video);
    itens.forEach((o) => { document.getElementById(o.id).hidden = !passa(o); });
    const n = vivos.filter(passa).length;
    $("#total").textContent = n ? `${n} ${n === 1 ? "oportunidade" : "oportunidades"}, da que fecha primeiro pra que fecha por último` : "Nada aberto com esse filtro. Tenta outro nível.";
    $("#fechadas").hidden = !mortos.some(passa);
    document.querySelectorAll("#filtros button").forEach((b) => b.setAttribute("aria-pressed", String(filtro[b.dataset.g] === b.dataset.v)));
  }
  $("#filtros").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b) { filtro[b.dataset.g] = b.dataset.v; aplicar(); }
  });
  aplicar();

  // Radar: só as do vídeo, com a logo no lugar do ponto. A distância é o tempo que falta (escala de raiz,
  // até 60 dias). O ângulo não quer dizer nada: testa vários giros e fica com o que menos encosta logo em logo.
  const raio = (o) => (o.s.dias == null ? 176 : 50 + 130 * Math.sqrt(Math.min(o.s.dias, 60) / 60));
  const noRadar = vivos.filter((o) => o.video && o.logo).sort((a, b) => raio(a) - raio(b));
  const posicoes = (giro, passo) => noRadar.map((o, i) => { const a = giro + i * passo; return [raio(o) * Math.cos(a), raio(o) * Math.sin(a)]; });
  const encosta = (ps) => ps.reduce((t, p, i) => t + ps.slice(i + 1).reduce((s, q) => s + Math.max(0, 88 - Math.abs(p[0] - q[0])) * Math.max(0, 54 - Math.abs(p[1] - q[1])), 0) + Math.max(0, 62 - Math.abs(p[0])) * Math.max(0, 44 - Math.abs(p[1])), 0);
  let melhor = [Infinity, []];
  for (let g = 0; g < 36; g++) for (let p = 20; p <= 180; p += 2) {
    const ps = posicoes((g * Math.PI) / 18, (p * Math.PI) / 180), n = encosta(ps);
    if (n < melhor[0]) melhor = [n, ps];
  }
  const pontos = noRadar.map((o, i) => {
    const [x, y] = melhor[1][i];
    return `<a href="#${o.id}" class="${o.s.tipo}" aria-label="${esc(`${o.nome}, ${o.s.txt}`)}"><circle class="pulso" cx="${x}" cy="${y}" r="18"/><image href="logos/${esc(o.logo)}.webp" x="${x - 42}" y="${y - 27}" width="84" height="54" transform="rotate(${[-4, 3, -2, 4][i % 4]} ${x} ${y})"/></a>`;
  }).join("");
  const anel = (d, t) => { const r = 50 + 130 * Math.sqrt(d / 60); return `<circle r="${r}" class="anel"/><text class="escala" x="${-r * 0.465}" y="${-r * 0.885 + 4}" text-anchor="middle">${t}</text>`; };
  $("#tela").innerHTML = `<circle r="205" class="disco"/>${anel(7, "7 dias")}${anel(21, "21 dias")}${anel(45, "")}
    <g class="giro"><path d="M0 0 145-145A205 205 0 0 1 205 0Z"/><path class="fio" d="M0 0H205"/></g>
    <circle r="22" class="centro"/><text class="hoje" y="4.5" text-anchor="middle">Hoje</text>${pontos}`;

  // Radar das olimpíadas: busca, filtros e fichas. Mostra de 24 em 24.
  {
    const TIPOS = { olimpiada: "Olimpíada", feira: "Feira", programa: "Programa", bolsa: "Bolsa", evento: "Evento", intercambio: "Intercâmbio" };
    const limpa = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    const hoje = ymd(agora()), meioDia = (d) => new Date(d + "T12:00:00-03:00");
    const O = window.OLIMPIADAS, f = { area: "", tipo: "", busca: "" };
    let limite = 24;
    O.forEach((o) => {
      const prova = (o.p || []).filter((p) => p[1] >= hoje).sort((a, b) => (a[1] < b[1] ? -1 : 1))[0];
      if (o.f >= hoje) o.st = [o.i > hoje ? 1 : 0, o.i > hoje ? `Abre em ${curta(meioDia(o.i))}` : `Inscrição até ${curta(meioDia(o.f))}`];
      else if (prova) o.st = [2, `Próxima etapa em ${longa(meioDia(prova[1]))}`];
      else if (o.f) o.st = [3, `Edição de ${o.f.slice(0, 4)} já fechou`];
      else o.st = [3, "Data no site oficial"];
      o.txt = limpa([o.s, o.n, o.d, ...(o.a || []), TIPOS[o.t]].join(" "));
    });
    O.sort((a, b) => a.st[0] - b.st[0] || (a.s || a.n).localeCompare(b.s || b.n, "pt-BR"));
    const areas = [...new Set(O.flatMap((o) => o.a || []))].sort((a, b) => a.localeCompare(b, "pt-BR"));
    const opcoes = (nome, todos, xs) => `<label><span>${nome}</span><select data-f="${limpa(nome)}"><option value="">${todos}</option>${xs.map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join("")}</select></label>`;
    $("#oli-filtros").innerHTML = `<label class="busca"><span>Busca</span><input type="search" data-f="busca" placeholder="OBMEP, robótica, história..." autocomplete="off"></label>${opcoes("Área", "Todas", areas.map((a) => [a, a]))}${opcoes("Tipo", "Todos", Object.entries(TIPOS))}`;

    const ficha = (o) => {
      const etapas = (o.p || []).map(([t, d]) => `<li${d < hoje ? ' class="foi"' : ""}><b>${longa(meioDia(d))}</b> ${esc(t)}</li>`).join("");
      const custo = { gratuito: "De graça", pago: "Tem taxa", valor: "Tem taxa" }[o.c];
      return `<details class="oli">
        <summary>${adesivo(o.m && o.id, o.s || o.n)}<span class="oli-t"><h3>${esc(o.s || o.n)}</h3>${o.s && o.s !== o.n ? `<span class="oli-n">${esc(o.n)}</span>` : ""}<span class="oli-s${o.st[0] < 2 ? " aberta" : ""}">${esc(o.st[1])}</span></span></summary>
        <div class="oli-ficha">
          ${o.d ? `<p>${esc(o.d)}</p>` : ""}
          ${o.q ? `<p><b>Quem pode:</b> ${esc(o.q)}</p>` : o.e ? `<p><b>Pra quem é:</b> ensino ${esc(o.e.join(", "))}</p>` : ""}
          ${etapas ? `<ul>${etapas}</ul>` : ""}
          <p class="rd-frente">${[TIPOS[o.t], ...(o.a || []), custo, o.u && "Medalha aceita na seleção da UFC de 2026"].filter(Boolean).map(esc).join(" · ")}</p>
          <div class="rd-acoes">${o.l ? `<a class="rd-btn cheio" href="${esc(o.l)}" target="_blank" rel="noopener">Ir pro site oficial</a>` : "<span>Ainda sem site oficial confirmado.</span>"}${o.g ? `<a class="rd-btn" href="${esc(o.g)}" target="_blank" rel="noopener">Ver no Instagram</a>` : ""}</div>
        </div>
      </details>`;
    };
    const mostrar = () => {
      const xs = O.filter((o) => (!f.area || (o.a || []).includes(f.area)) && (!f.tipo || o.t === f.tipo) && limpa(f.busca).split(/\s+/).every((p) => o.txt.includes(p)));
      $("#oli-total").textContent = xs.length ? `${xs.length} ${xs.length === 1 ? "resultado" : "resultados"}` : "Nada com essa busca. Tenta outra palavra.";
      $("#oli-lista").innerHTML = xs.slice(0, limite).map(ficha).join("");
      $("#oli-mais").hidden = xs.length <= limite;
    };
    $("#oli-filtros").addEventListener("input", (e) => { f[e.target.dataset.f] = e.target.value.trim(); limite = 24; mostrar(); });
    $("#oli-mais").addEventListener("click", () => {
      const antes = limite; limite += 48; mostrar();
      $("#oli-lista").children[antes]?.querySelector("summary").focus({ preventScroll: true });
    });
    $("#oli-n").textContent = O.length;
    mostrar();
  }

  // Link direto (/radar/#eiffel) abre a ficha certa, mesmo com filtro ligado.
  function abrir() {
    const el = location.hash && document.getElementById(location.hash.slice(1));
    if (!el || !el.matches("details")) return;
    filtro.frente = filtro.nivel = filtro.video = ""; aplicar();
    el.open = true;
    el.scrollIntoView({ block: "start" });
  }
  addEventListener("hashchange", abrir);
  $("#tela").addEventListener("click", (e) => { const a = e.target.closest("a"); if (a && a.getAttribute("href") === location.hash) { e.preventDefault(); abrir(); } });
  abrir();
  // As fontes mudam a altura da página: rola de novo quando tudo carregou.
  addEventListener("load", () => document.fonts.ready.then(() => { abrir(); }));
}
