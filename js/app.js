(function () {
  "use strict";

  var DATA = window.BIBLIOTECA || { projetos: [], essencia: {}, criativos: [] };
  var projetos = DATA.projetos || [];
  var criativos = (DATA.criativos || []).filter(function (c) { return c && c.id; });
  var essencia = DATA.essencia || {};

  var estado = { projeto: "todos", busca: "", nicho: "" };

  /* ---------- utilidades ---------- */
  function $(sel) { return document.querySelector(sel); }
  function esc(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function lista(v) { return Array.isArray(v) ? v.filter(Boolean) : (v ? [v] : []); }
  function projetoPorId(id) { return projetos.find(function (p) { return p.id === id; }); }
  function toast(msg) {
    var t = $("#toast");
    t.textContent = msg || "Copiado!";
    t.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.hidden = true; }, 1600);
  }
  function copiar(texto) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(texto).then(function () { toast(); }, function () { copiarFallback(texto); });
    } else { copiarFallback(texto); }
  }
  function copiarFallback(texto) {
    var ta = document.createElement("textarea");
    ta.value = texto; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); toast(); } catch (e) { toast("Não deu para copiar"); }
    document.body.removeChild(ta);
  }

  function youtubeId(url) {
    var m = String(url).match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,})/);
    return m ? m[1] : null;
  }
  function midia(c, completo) {
    if (!c.video) {
      return '<div class="media-placeholder"><span class="play">▶</span><span>vídeo em breve</span></div>';
    }
    var yt = youtubeId(c.video);
    if (yt) {
      return '<iframe src="https://www.youtube-nocookie.com/embed/' + esc(yt) + '" title="' + esc(c.titulo) +
        '" allow="encrypted-media; picture-in-picture" allowfullscreen loading="lazy"></iframe>';
    }
    if (completo) {
      return '<video src="' + esc(c.video) + '" controls playsinline preload="metadata"></video>';
    }
    return '<video src="' + esc(c.video) + '#t=0.5" muted playsinline preload="metadata" loop></video>';
  }

  /* ---------- estatísticas ---------- */
  function nichosDe(c) { return [c.nicho].concat(lista(c.outros_nichos)).filter(Boolean); }
  function renderStats() {
    var nichos = {};
    criativos.forEach(function (c) { nichosDe(c).forEach(function (n) { nichos[n.toLowerCase()] = 1; }); });
    $("#stat-criativos").textContent = criativos.length;
    $("#stat-projetos").textContent = projetos.length;
    $("#stat-nichos").textContent = Object.keys(nichos).length;
  }

  /* ---------- abas ---------- */
  function renderTabs() {
    var html = '<button class="tab" role="tab" data-projeto="todos">Todos<span class="count">' + criativos.length + "</span></button>";
    projetos.forEach(function (p) {
      var n = criativos.filter(function (c) { return c.projeto === p.id; }).length;
      html += '<button class="tab" role="tab" data-projeto="' + esc(p.id) + '" style="--tab-color:' + esc(p.cor || "#00e5ff") + '">' +
        esc(p.nome) + '<span class="count">' + n + "</span></button>";
    });
    $("#tabs").innerHTML = html;
    $("#tabs").addEventListener("click", function (e) {
      var b = e.target.closest(".tab");
      if (!b) return;
      estado.projeto = b.getAttribute("data-projeto");
      renderBiblioteca();
    });
  }

  function renderFiltroNicho() {
    var nichos = {};
    criativos.forEach(function (c) { if (c.nicho) nichos[c.nicho] = 1; });
    var sel = $("#filtro-nicho");
    Object.keys(nichos).sort().forEach(function (n) {
      var o = document.createElement("option");
      o.value = n; o.textContent = n; sel.appendChild(o);
    });
  }

  /* ---------- biblioteca ---------- */
  function filtrados() {
    var q = estado.busca.trim().toLowerCase();
    return criativos.filter(function (c) {
      if (estado.projeto !== "todos" && c.projeto !== estado.projeto) return false;
      if (estado.nicho && c.nicho !== estado.nicho) return false;
      if (!q) return true;
      var alvo = [c.titulo, c.nicho, c.gancho, c.formato].concat(lista(c.outros_nichos), lista(c.tags)).join(" ").toLowerCase();
      return alvo.indexOf(q) !== -1;
    });
  }

  function card(c) {
    var p = projetoPorId(c.projeto);
    var tags = '<span class="tag niche">' + esc(c.nicho || "nicho a definir") + "</span>" +
      lista(c.outros_nichos).slice(0, 3).map(function (n) { return '<span class="tag">' + esc(n) + "</span>"; }).join("");
    return '<div class="card" role="button" tabindex="0" data-id="' + esc(c.id) + '" aria-label="Abrir análise: ' + esc(c.titulo) + '">' +
      '<div class="card-media">' + midia(c, false) +
      (p ? '<span class="card-badge" style="color:' + esc(p.cor) + ';border-color:' + esc(p.cor) + '">' + esc(p.nome) + "</span>" : "") +
      "</div>" +
      '<div class="card-body"><h3>' + esc(c.titulo || "Sem título") + "</h3>" +
      '<span class="card-meta">' + esc([c.formato, c.data].filter(Boolean).join(" · ")) + "</span>" +
      '<div class="tags">' + tags + "</div></div></div>";
  }

  function fichaModelo() {
    return '<div class="panel ficha"><span class="ficha-label">FICHA MODELO</span><dl>' +
      "<dt>Vídeo</dt><dd>A gravação de tela do criativo de referência.</dd>" +
      "<dt>Nicho</dt><dd>Para quem o criativo original foi feito.</dd>" +
      "<dt>Outros nichos</dt><dd>Onde a mesma estrutura também funciona.</dd>" +
      "<dt>Gancho e estrutura</dt><dd>O que para o dedo nos 3 primeiros segundos e como o vídeo é montado.</dd>" +
      "<dt>O que reaproveitar</dt><dd>Cortes, ritmo, texto na tela, ângulo de câmera, gatilho.</dd>" +
      "<dt>Copy com a sua essência</dt><dd>O roteiro novo, com a sua voz, pronto para gravar.</dd>" +
      "</dl></div>";
  }

  function renderBiblioteca() {
    document.querySelectorAll(".tab").forEach(function (t) {
      t.classList.toggle("active", t.getAttribute("data-projeto") === estado.projeto);
      t.setAttribute("aria-selected", t.getAttribute("data-projeto") === estado.projeto);
    });
    var p = projetoPorId(estado.projeto);
    $("#tab-desc").textContent = p ? "> " + (p.descricao || "") : "> todos os projetos";

    var itens = filtrados();
    var grid = $("#grid"), empty = $("#empty");
    if (itens.length) {
      grid.innerHTML = itens.map(card).join("");
      grid.hidden = false; empty.hidden = true;
      grid.querySelectorAll(".card video").forEach(function (v) {
        var c = v.closest(".card");
        c.addEventListener("mouseenter", function () { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); });
        c.addEventListener("mouseleave", function () { v.pause(); });
      });
      return;
    }
    grid.innerHTML = ""; grid.hidden = true; empty.hidden = false;
    var temFiltro = estado.busca || estado.nicho;
    var msg = temFiltro
      ? "<h3>Nada encontrado</h3><p>Nenhum criativo bate com essa busca. Tente outra palavra ou limpe o filtro de nicho.</p>"
      : "<h3>Aguardando as gravações</h3><p>" + (p ? "O projeto <strong>" + esc(p.nome) + "</strong> ainda" : "A biblioteca ainda") +
        " não tem criativos. Assim que as gravações de tela chegarem, cada uma entra aqui já analisada, seguindo a ficha ao lado.</p>";
    empty.innerHTML = '<div class="empty-msg"><span class="icon">[ _ ]</span>' + msg + "</div>" + fichaModelo();
  }

  /* ---------- modal ---------- */
  function bloco(titulo, conteudo) {
    if (!conteudo) return "";
    return '<div class="detail-block"><h4>' + esc(titulo) + "</h4>" + conteudo + "</div>";
  }
  function ul(arr) { arr = lista(arr); return arr.length ? "<ul>" + arr.map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") + "</ul>" : ""; }

  function abrirModal(id) {
    var c = criativos.find(function (x) { return x.id === id; });
    if (!c) return;
    var p = projetoPorId(c.projeto);
    var estrutura = lista(c.estrutura).map(function (e) { return "<span>" + esc(e) + "</span>"; }).join("<i>→</i>");
    var html = '<div class="detail"><div class="detail-media">' + midia(c, true) + "</div>" +
      '<div class="detail-info">' +
      '<p class="mono kicker">' + esc(p ? p.nome : "") + (c.formato ? " · " + esc(c.formato) : "") + "</p>" +
      '<h2 id="modal-title">' + esc(c.titulo) + "</h2>" +
      '<div class="tags"><span class="tag niche">' + esc(c.nicho || "nicho a definir") + "</span>" +
      lista(c.tags).map(function (t) { return '<span class="tag">' + esc(t) + "</span>"; }).join("") + "</div>" +
      bloco("Gancho (0 a 3s)", c.gancho ? "<p>" + esc(c.gancho) + "</p>" : "") +
      bloco("Estrutura", estrutura ? '<div class="estrutura">' + estrutura + "</div>" : "") +
      bloco("Por que funciona", c.por_que_funciona ? "<p>" + esc(c.por_que_funciona) + "</p>" : "") +
      bloco("Outros nichos onde aplicar", ul(c.outros_nichos)) +
      bloco("O que reaproveitar", ul(c.o_que_reaproveitar)) +
      (c.copy_essencia ? bloco("Copy com a sua essência",
        '<div class="copy-box"><p>' + esc(c.copy_essencia) + '</p><button class="btn btn-small" type="button" data-copiar-copy>Copiar copy</button></div>') : "") +
      bloco("Ideias de variação", ul(c.ideias)) +
      '<a class="btn btn-ghost" href="#montador" data-usar="' + esc(c.id) + '">Usar no montador de roteiro</a>' +
      "</div></div>";
    $("#modal-body").innerHTML = html;
    var cp = $("#modal-body [data-copiar-copy]");
    if (cp) cp.addEventListener("click", function () { copiar(c.copy_essencia); });
    var usar = $("#modal-body [data-usar]");
    usar.addEventListener("click", function () { fecharModal(); preencherComReferencia(c.id); });
    $("#modal").hidden = false;
    document.body.style.overflow = "hidden";
    $(".modal-close").focus();
  }
  function fecharModal() {
    var v = $("#modal-body video"); if (v) v.pause();
    $("#modal").hidden = true;
    $("#modal-body").innerHTML = "";
    document.body.style.overflow = "";
  }

  /* ---------- professor: essência ---------- */
  function renderEssencia() {
    function campo(titulo, valor) {
      var arr = lista(valor);
      var corpo = arr.length > 1 || Array.isArray(valor)
        ? (arr.length ? "<ul>" + arr.map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") + "</ul>" : '<p class="vazio">a definir</p>')
        : (arr[0] ? "<p>" + esc(arr[0]) + "</p>" : '<p class="vazio">a definir</p>');
      return "<div><h4>" + esc(titulo) + "</h4>" + corpo + "</div>";
    }
    $("#essencia").innerHTML =
      '<div class="essencia-title"><h3>Sua essência</h3><span class="mono small">editável em data/criativos.js</span></div>' +
      campo("Quem eu sou", essencia.quem_sou) +
      campo("Tom de voz", essencia.tom_de_voz) +
      campo("Bordões", essencia.bordoes || []) +
      campo("Valores", essencia.valores || []) +
      campo("O que eu nunca faço", essencia.o_que_nunca_faco || []);
  }

  /* ---------- professor: ganchos ---------- */
  var GANCHOS = [
    "Se você tem <em>[negócio]</em> e ainda não faz isso, está perdendo cliente.",
    "Ninguém te conta isso sobre <em>[nicho]</em>...",
    "O erro nº 1 de quem tem <em>[negócio]</em> no Instagram.",
    "Fiz <em>[ação]</em> por 7 dias. Olha o que aconteceu.",
    "3 coisas que todo <em>[público]</em> precisa saber antes de <em>[decisão]</em>.",
    "Pare de <em>[hábito comum]</em>. Faça isso no lugar.",
    "Como um(a) <em>[negócio pequeno]</em> lotou a agenda sem gastar fortuna.",
    "Isso aqui custou <em>[valor]</em> e trouxe <em>[resultado]</em>.",
    "Você está a 1 ajuste de <em>[resultado desejado]</em>.",
    "POV: você é dono(a) de <em>[negócio]</em> e o WhatsApp não para.",
    "Antes e depois de <em>[transformação]</em> em <em>[tempo]</em>.",
    "A verdade que ninguém fala sobre <em>[tema]</em>."
  ];
  function renderGanchos() {
    $("#ganchos").innerHTML = GANCHOS.map(function (g, i) {
      return '<button class="chip" type="button" data-g="' + i + '">' + g + "</button>";
    }).join("");
    $("#ganchos").addEventListener("click", function (e) {
      var b = e.target.closest(".chip"); if (!b) return;
      copiar(b.textContent);
    });
  }

  /* ---------- montador de roteiro (sem IA, por modelo) ---------- */
  function v(id, fallback) { var x = $("#" + id).value.trim(); return x || fallback; }
  var MODELOS = {
    pas: function (d) {
      return [
        "[GANCHO 0-3s]", d.publico + ", " + d.dor + "? Presta atenção nisso.", "",
        "[PROBLEMA 3-8s]", "Quem trabalha com " + d.nicho + " conhece isso: " + d.dor + ".", "",
        "[AGITAÇÃO 8-15s]", "E enquanto isso não muda, o cliente vai para o concorrente. Todo dia.", "",
        "[SOLUÇÃO 15-22s]", "A virada é simples: " + d.promessa + ".", "Prova: " + d.prova + ".", "",
        "[CHAMADA]", d.cta + ".", "",
        "[ESSÊNCIA]", d.essencia
      ];
    },
    adp: function (d) {
      return [
        "[GANCHO 0-3s]", "Olha a diferença em " + d.nicho + ":", "",
        "[ANTES 3-8s]", "Antes: " + d.dor + ".", "",
        "[DEPOIS 8-15s]", "Depois: " + d.promessa + ".", "Prova: " + d.prova + ".", "",
        "[PONTE 15-22s]", "O que mudou? (explique o método em 1 frase, com as suas palavras)", "",
        "[CHAMADA]", d.cta + ".", "",
        "[ESSÊNCIA]", d.essencia
      ];
    },
    erro: function (d) {
      return [
        "[GANCHO 0-3s]", "O maior erro de quem tem " + d.nicho + ".", "",
        "[O ERRO 3-10s]", "Achar normal que " + d.dor + ".", "",
        "[POR QUE ACONTECE 10-16s]", "(diga o motivo real, de forma simples, falando com " + d.publico + ")", "",
        "[O CERTO 16-22s]", "O certo é buscar " + d.promessa + ". " + d.prova + ".", "",
        "[CHAMADA]", d.cta + ".", "",
        "[ESSÊNCIA]", d.essencia
      ];
    },
    bastidor: function (d) {
      return [
        "[GANCHO 0-3s]", "Um dia por trás de um(a) " + d.nicho + " que faz diferente.", "",
        "[CENA 1 3-8s]", "Mostre o começo do dia. Texto na tela: \"aqui " + d.dor + " não acontece\".", "",
        "[CENA 2 8-15s]", "Mostre o processo que entrega " + d.promessa + ".", "",
        "[CENA 3 15-22s]", "Mostre a reação do cliente / " + d.prova + ".", "",
        "[CHAMADA]", d.cta + ".", "",
        "[ESSÊNCIA]", d.essencia
      ];
    },
    lista: function (d) {
      return [
        "[GANCHO 0-3s]", "3 motivos para " + d.publico + " escolher um(a) " + d.nicho + " diferente.", "",
        "[MOTIVO 1]", "Aqui " + d.dor + " não acontece.", "",
        "[MOTIVO 2]", d.promessa + ".", "",
        "[MOTIVO 3]", d.prova + ".", "",
        "[CHAMADA]", d.cta + ".", "",
        "[ESSÊNCIA]", d.essencia
      ];
    }
  };

  function montarRoteiro() {
    var d = {
      nicho: v("m-nicho", "[nicho]"),
      publico: v("m-publico", "[público]"),
      dor: v("m-dor", "[dor]"),
      promessa: v("m-promessa", "[promessa]"),
      prova: v("m-prova", "[prova]"),
      cta: v("m-cta", "[chamada]"),
      essencia: v("m-essencia", "[coloque aqui um bordão, opinião ou história sua]")
    };
    var linhas = (MODELOS[$("#m-estrutura").value] || MODELOS.pas)(d);
    var ref = criativos.find(function (c) { return c.id === $("#m-ref").value; });
    if (ref) {
      var extra = ["", "─────────────", "REFERÊNCIA: " + ref.titulo];
      if (ref.gancho) extra.push("Gancho original: " + ref.gancho);
      lista(ref.o_que_reaproveitar).forEach(function (r) { extra.push("Reaproveitar: " + r); });
      linhas = linhas.concat(extra);
    }
    linhas.push("", "─────────────", "Antes de gravar: leia em voz alta. Se soa como qualquer um, reescreva com as suas palavras.");
    $("#roteiro").textContent = linhas.join("\n");
  }

  function renderMontador() {
    var sel = $("#m-ref");
    criativos.forEach(function (c) {
      var o = document.createElement("option");
      o.value = c.id; o.textContent = c.titulo + (c.nicho ? " (" + c.nicho + ")" : "");
      sel.appendChild(o);
    });
    $("#form-roteiro").addEventListener("submit", function (e) { e.preventDefault(); montarRoteiro(); });
    $("#copiar-roteiro").addEventListener("click", function () { copiar($("#roteiro").textContent); });
  }
  function preencherComReferencia(id) {
    var c = criativos.find(function (x) { return x.id === id; });
    if (!c) return;
    $("#m-ref").value = id;
    var outro = lista(c.outros_nichos)[0];
    if (outro && !$("#m-nicho").value) $("#m-nicho").value = outro;
    $("#montador").scrollIntoView();
  }

  /* ---------- checklist ---------- */
  var CHECKS = [
    "O gancho funciona com o som desligado (texto na tela)",
    "Os 3 primeiros segundos mostram algo, não só falam",
    "Tem corte ou mudança de cena a cada 1 a 2 segundos",
    "Tem uma prova: número, resultado, depoimento ou antes e depois",
    "A chamada pede UMA ação só",
    "Tem pelo menos um bordão ou opinião minha",
    "Outra pessoa não conseguiria falar exatamente igual",
    "Formato vertical 9:16 e legenda legível no celular"
  ];
  var CHAVE = "biblioteca-criativos-checklist";
  function renderChecklist() {
    var salvo = {};
    try { salvo = JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch (e) { salvo = {}; }
    $("#checklist").innerHTML = CHECKS.map(function (t, i) {
      return '<label class="check"><input type="checkbox" data-i="' + i + '"' + (salvo[i] ? " checked" : "") + "><span>" + esc(t) + "</span></label>";
    }).join("") + '<div><button class="btn btn-small" type="button" id="limpar-checklist">Limpar checklist</button></div>';
    $("#checklist").addEventListener("change", function (e) {
      if (e.target.type !== "checkbox") return;
      salvo[e.target.getAttribute("data-i")] = e.target.checked;
      try { localStorage.setItem(CHAVE, JSON.stringify(salvo)); } catch (err) {}
    });
    $("#limpar-checklist").addEventListener("click", function () {
      salvo = {};
      try { localStorage.removeItem(CHAVE); } catch (err) {}
      document.querySelectorAll("#checklist input").forEach(function (i) { i.checked = false; });
    });
  }

  /* ---------- eventos gerais ---------- */
  function bind() {
    $("#busca").addEventListener("input", function (e) { estado.busca = e.target.value; renderBiblioteca(); });
    $("#filtro-nicho").addEventListener("change", function (e) { estado.nicho = e.target.value; renderBiblioteca(); });
    $("#grid").addEventListener("click", function (e) {
      var c = e.target.closest(".card"); if (c) abrirModal(c.getAttribute("data-id"));
    });
    $("#modal").addEventListener("click", function (e) { if (e.target.hasAttribute("data-close")) fecharModal(); });
    $("#grid").addEventListener("keydown", function (e) {
      if (e.key !== "Enter" && e.key !== " ") return;
      var c = e.target.closest(".card"); if (!c) return;
      e.preventDefault(); abrirModal(c.getAttribute("data-id"));
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !$("#modal").hidden) fecharModal(); });
  }

  renderStats();
  renderTabs();
  renderFiltroNicho();
  renderBiblioteca();
  renderEssencia();
  renderGanchos();
  renderMontador();
  renderChecklist();
  bind();
})();
