/* Radar de oportunidades: monta a lista e o radar a partir de dados.js.
   Pra simular outra data: /radar/?hoje=2027-01-05 */
{
  const R = window.RADAR, $ = (s) => document.querySelector(s);
  const FRENTES = {
    fora: ["Estudar fora", "blue"], olimpiada: ["Medalha de olimpíada", "yellow"],
    brasil: ["Bolsa no Brasil", "red"], edital: ["Pesquisa e editais", "lime"],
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

  function cartao(o) {
    const s = o.s, [frente, cor] = FRENTES[o.frente];
    const quando = s.data ? `até ${curta(s.data)}${s.p?.hora ? `, ${s.p.hora}` : ""}` : o.rotuloPrazo;
    const prazos = o.prazos
      ? o.prazos.map((p) => `<li${new Date(p.data) < agora() ? ' class="foi"' : ""}><b>${longa(new Date(p.data))}</b> ${esc(p.rotulo)}${p.hora ? `, até ${esc(p.hora)}` : ""}</li>`).join("")
      : `<li><b>${esc(o.rotuloPrazo)}</b></li>`;
    const dia = s.data ? curta(s.data).split(" ") : null;
    return `<details class="rd-item ${s.tipo}" id="${o.id}" style="--c:var(--${cor})">
      <summary>
        <span class="rd-dia" aria-hidden="true">${dia ? `<b>${dia[0]}</b>${dia[1]}` : `<i>${o.prazo === "varia" ? "data varia" : "sem data"}</i>`}</span>
        <span class="rd-nome"><span class="rd-linha"><span class="rd-status">${esc(s.txt)}</span><span>${esc(quando)}</span></span><h3>${esc(o.nome)}</h3><span class="rd-resumo">${esc(o.resumo)}</span></span>
        <span class="rd-valor">${esc(o.destaque)}</span>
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
  const filtro = { frente: "", nivel: "" };

  $("#edicao").textContent = R.edicao;
  $("#conferido").textContent = R.conferido;
  $("#contagem").textContent = `${vivos.length} abertas agora`;
  $("#mandar").href = zap("Olha esse radar de bolsas, vagas olímpicas e editais:", URL_BASE);
  $("#itens").innerHTML = vivos.map(cartao).join("");
  $("#itens-fechados").innerHTML = mortos.map(cartao).join("");

  // Vídeos: a seção só aparece quando dados.js tem algum.
  $("#videos").hidden = !R.videos.length;
  $("#lista-videos").innerHTML = R.videos.map((v) => `<figure><video controls playsinline preload="none" poster="videos/${esc(v.capa)}" src="videos/${esc(v.arquivo)}"></video><figcaption><b>${esc(v.titulo)}</b><span>${esc(v.data)}</span></figcaption></figure>`).join("");

  // Filtros: só aparece opção que tem item.
  const grupo = (chave, nome, todos, ops) => `<div role="group" aria-label="${nome}">${[["", todos], ...ops].map(([v, t]) => `<button type="button" data-g="${chave}" data-v="${v}" aria-pressed="${v === ""}">${t}</button>`).join("")}</div>`;
  $("#filtros").innerHTML =
    grupo("frente", "Tipo de oportunidade", "Tudo", Object.entries(FRENTES).filter(([k]) => itens.some((o) => o.frente === k)).map(([k, v]) => [k, v[0]])) +
    grupo("nivel", "Pra quem é", "Qualquer nível", Object.entries(NIVEIS).filter(([k]) => itens.some((o) => o.nivel.includes(k))));

  function aplicar() {
    const passa = (o) => (!filtro.frente || o.frente === filtro.frente) && (!filtro.nivel || o.nivel.includes(filtro.nivel));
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

  // Radar: o ângulo separa as frentes, a distância é o tempo que falta (escala de raiz, até 60 dias).
  const ordem = Object.keys(FRENTES).flatMap((f) => itens.filter((o) => o.frente === f));
  const raio = (o) => (o.s.tipo === "fechado" ? null : o.s.dias == null ? 188 : 34 + 150 * Math.sqrt(Math.min(o.s.dias, 60) / 60));
  const pontos = ordem.map((o, i) => {
    const r = raio(o);
    if (r == null) return "";
    const a = ((i + 0.5) / ordem.length) * 2 * Math.PI - Math.PI / 2, x = r * Math.cos(a), y = r * Math.sin(a), esq = x < -4, topo = i === 0;
    return `<a href="#${o.id}" class="${o.s.tipo}" aria-label="${esc(`${o.nome}, ${o.s.txt}`)}"><circle cx="${x}" cy="${y}" r="22" fill="transparent"/><circle class="pulso" cx="${x}" cy="${y}" r="8" style="fill:var(--${FRENTES[o.frente][1]})"/><circle cx="${x}" cy="${y}" r="8" class="ponto" style="fill:var(--${FRENTES[o.frente][1]})"/><text x="${topo ? x : x + (esq ? -13 : 13)}" y="${topo ? y - 14 : y + 5}" text-anchor="${topo ? "middle" : esq ? "end" : "start"}">${esc(o.sigla)}</text></a>`;
  }).join("");
  const anel = (d, t) => { const r = 34 + 150 * Math.sqrt(d / 60); return `<circle r="${r}" class="anel"/><text class="escala" x="${-r * 0.465}" y="${-r * 0.885 + 4}" text-anchor="middle">${t}</text>`; };
  $("#tela").innerHTML = `<circle r="205" class="disco"/>${anel(7, "7 dias")}${anel(21, "21 dias")}${anel(45, "45 dias")}
    <g class="giro"><path d="M0 0 145-145A205 205 0 0 1 205 0Z"/><path class="fio" d="M0 0H205"/></g>
    <circle r="22" class="centro"/><text class="hoje" y="4.5" text-anchor="middle">Hoje</text>${pontos}`;

  // Link direto (/radar/#eiffel) abre a ficha certa, mesmo com filtro ligado.
  function abrir() {
    const el = location.hash && document.getElementById(location.hash.slice(1));
    if (!el || !el.matches("details")) return;
    filtro.frente = filtro.nivel = ""; aplicar();
    el.open = true;
    el.scrollIntoView({ block: "start" });
  }
  addEventListener("hashchange", abrir);
  $("#tela").addEventListener("click", (e) => { const a = e.target.closest("a"); if (a && a.getAttribute("href") === location.hash) { e.preventDefault(); abrir(); } });
  abrir();
  // As fontes mudam a altura da página: rola de novo quando tudo carregou.
  addEventListener("load", () => document.fonts.ready.then(() => { abrir(); }));
}
