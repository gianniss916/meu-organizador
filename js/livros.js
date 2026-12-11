const NF = 'Não ficção', F = 'Ficção';
const E_FE = 'Fé & Vida Cristã', E_FILO = 'Filosofia & Virtude', E_POL = 'Política & Social';

const SEED_DATA = [
  {
    cycle: "Ciclo 1: O Despertar da Consciência (Fundamentos)",
    cycleDesc: "A alma diante de Deus, a busca da verdade e o teste da ambição terrena.",
    stages: [
      {
        title: "01 — Fé: A Liberdade Interior e a Jornada",
        books: [
          { tipo: NF, eixo: E_FE, titulo: "Da Liberdade Cristã", autor: "Martinho Lutero", tema: "A fé que liberta a consciência, graça e o sacerdócio de todos os crentes.", b: false, r: false, l: "" },
          { tipo: F, eixo: E_FE, titulo: "O Peregrino", autor: "John Bunyan", tema: "A caminhada da fé, perigos do mundo e a perseverança cristã.", b: false, r: false, l: "" }
        ]
      },
      {
        title: "02 — Filosofia: A Verdade e a Lei Superior",
        books: [
          { tipo: NF, eixo: E_FILO, titulo: "Apologia de Sócrates", autor: "Platão", tema: "A voz da consciência moral e o dever de buscar a verdade.", b: false, r: false, l: "" },
          { tipo: F, eixo: E_FILO, titulo: "Antígona", autor: "Sófocles", tema: "A lei moral divina perante o decreto arbitrário do governante.", b: false, r: false, l: "" }
        ]
      },
      {
        title: "03 — Política: O Poder e a Degradação Moral",
        books: [
          { tipo: NF, eixo: E_POL, titulo: "O Príncipe", autor: "Maquiavel", tema: "Realismo político e a conquista do poder desprovido de escrúpulos morais.", b: false, r: false, l: "" },
          { tipo: F, eixo: E_POL, titulo: "Macbeth", autor: "Shakespeare", tema: "A ambição desenfreada, tirania e a ruína psicológica do tirano.", b: false, r: false, l: "" }
        ]
      }
    ]
  },
  {
    cycle: "Ciclo 2: A Queda, a Virtude e a Tirania",
    cycleDesc: "O conflito no coração humano, o cultivo da virtude e os perigos da opressão estatal.",
    stages: [
      {
        title: "04 — Fé: Pecado, Soberba e Redenção",
        books: [
          { tipo: NF, eixo: E_FE, titulo: "A Verdadeira Vida Cristã", autor: "João Calvino", tema: "A renúncia de si mesmo, paciência sob a cruz e a santificação.", b: false, r: false, l: "" },
          { tipo: F, eixo: E_FE, titulo: "Crime e Castigo", autor: "Fiódor Dostoiévski", tema: "A ilusão do homem superior, a culpa insuportável e a redenção pela cruz.", b: true, r: false, l: "" }
        ]
      },
      {
        title: "05 — Filosofia: A Virtude e a Vida Autêntica",
        books: [
          { tipo: NF, eixo: E_FILO, titulo: "Ética a Nicômaco (Livros I e II)", autor: "Aristóteles", tema: "Felicidade (eudaimonia), natureza humana e o hábito das virtudes.", b: false, r: false, l: "" },
          { tipo: F, eixo: E_FILO, titulo: "A Morte de Ivan Ilitch", autor: "Lev Tolstói", tema: "O despertar diante da finitude e o vazio de uma vida de aparências.", b: false, r: false, l: "" }
        ]
      },
      {
        title: "06 — Política: Dignidade Criada vs. Totalitarismo",
        books: [
          { tipo: NF, eixo: E_POL, titulo: "Segundo Tratado sobre o Governo", autor: "John Locke", tema: "Direitos naturais dados pelo Criador: vida, liberdade e bens.", b: false, r: false, l: "" },
          { tipo: F, eixo: E_POL, titulo: "1984", autor: "George Orwell", tema: "O Estado totalitário como substituto de Deus destruindo a verdade objetiva.", b: false, r: false, l: "" }
        ]
      }
    ]
  },
  {
    cycle: "Ciclo 3: O Homem Interior e o Tecido Social",
    cycleDesc: "A psicologia da alma decaída e a sua expressão na democracia e na misericórdia social.",
    stages: [
      {
        title: "07 — Fé: A Inquietação da Alma e a Divisão Interior",
        books: [
          { tipo: NF, eixo: E_FE, titulo: "Confissões", autor: "Santo Agostinho", tema: "O coração inquieto em busca de Deus, memória, pecado e graça.", b: false, r: false, l: "" },
          { tipo: F, eixo: E_FE, titulo: "O Médico e o Monstro", autor: "Robert Louis Stevenson", tema: "A duplicidade moral e a impossibilidade de o homem vencer sua treva sozinho.", b: false, r: false, l: "" }
        ]
      },
      {
        title: "08 — Filosofia: A Ordem da Alma e a Sociedade",
        books: [
          { tipo: NF, eixo: E_FILO, titulo: "A República (Seleção da Caverna e da Alma)", autor: "Platão", tema: "A ordem da cidade como espelho da alma do homem e a busca da justiça.", b: false, r: false, l: "" },
          { tipo: F, eixo: E_FILO, titulo: "O Senhor das Moscas", autor: "William Golding", tema: "O colapso da civilização e a regressão à barbárie sem cultivo moral.", b: false, r: false, l: "" }
        ]
      },
      {
        title: "09 — Política: Democracia e Misericórdia",
        books: [
          { tipo: NF, eixo: E_POL, titulo: "A Democracia na América (Capítulos essenciais)", autor: "Alexis de Tocqueville", tema: "Por que a democracia e a liberdade cívica dependem da moral e da religião.", b: false, r: false, l: "" },
          { tipo: F, eixo: E_POL, titulo: "Os Miseráveis", autor: "Victor Hugo", tema: "O rigor da lei (Javert) superado pelo poder da misericórdia e da graça social.", b: false, r: false, l: "" }
        ]
      }
    ]
  },
  {
    cycle: "Ciclo 4: A Cosmovisão Integral e a Herança Civilizacional",
    cycleDesc: "A soberania de Deus sobre todas as áreas da vida e a sabedoria da tradição histórica.",
    stages: [
      {
        title: "10 — Fé: Cosmovisão e o Problema do Mal",
        books: [
          { tipo: NF, eixo: E_FE, titulo: "Calvinismo", autor: "Abraham Kuyper", tema: "A soberania de Deus sobre a arte, ciência, política e sociedade.", b: false, r: false, l: "" },
          { tipo: F, eixo: E_FE, titulo: "Os Irmãos Karamázov", autor: "Fiódor Dostoiévski", tema: "O embate definitivo entre a revolta ateísta, a liberdade e o amor de Cristo.", b: false, r: false, l: "" }
        ]
      },
      {
        title: "11 — Política: Tradição e Memória do Ocidente",
        books: [
          { tipo: NF, eixo: E_POL, titulo: "Reflexões sobre a Revolução na França", autor: "Edmund Burke", tema: "A sociedade como pacto intergeracional contra a soberba revolucionária.", b: false, r: false, l: "" },
          { tipo: F, eixo: E_POL, titulo: "Ilíada", autor: "Homero", tema: "Honra, fatalidade, os limites humanos e o nascimento da imaginação ocidental.", b: false, r: false, l: "" }
        ]
      }
    ]
  }
];

function uid() { return 'id-' + Math.random().toString(36).slice(2, 11); }

export function getInitialLivrosData() {
  return {
    cycles: SEED_DATA.map((c) => ({
      id: uid(),
      cycle: c.cycle,
      cycleDesc: c.cycleDesc,
      stages: c.stages.map((s) => ({
        id: uid(),
        title: s.title,
        books: s.books.map((b) => ({ id: uid(), ...b }))
      }))
    }))
  };
}

let editMode = false;
let currentFilter = 'all';
let showBackup = false;

function safeUrl(u) {
  u = (u || '').trim();
  if (!u) return '';
  if (!/^https?:\/\//i.test(u)) u = 'https://' + u;
  try {
    const p = new URL(u);
    return (p.protocol === 'http:' || p.protocol === 'https:') ? p.href : '';
  } catch (e) { return ''; }
}

function badgeClass(eixo) {
  if (eixo === E_FE) return 'badge fe';
  if (eixo === E_FILO) return 'badge filo';
  return 'badge pol';
}

export function getLivrosSummary(data) {
  const books = (data?.cycles || []).flatMap((c) => c.stages.flatMap((s) => s.books));
  const read = books.filter((b) => b.r).length;
  return `${read} / ${books.length} livros lidos`;
}

export function isLivrosEditing() {
  return editMode;
}

export function renderLivros(container, data, onSave) {
  if (!data || !Array.isArray(data.cycles)) data = getInitialLivrosData();
  container.innerHTML = '';

  const books = data.cycles.flatMap((c) => c.stages.flatMap((s) => s.books));
  const tot = books.length;
  const totalStages = data.cycles.reduce((acc, c) => acc + c.stages.length, 0);

  const top = document.createElement('div');
  top.className = 'mod-top';
  top.innerHTML = `
    <div>
      <h1>Roteiro: Fé, Filosofia &amp; Cidade</h1>
      <div class="sub">${data.cycles.length} ciclos · ${totalStages} etapas · ${tot} livros</div>
    </div>
  `;

  const btns = document.createElement('div');
  btns.style.cssText = 'display:flex; gap:6px;';

  const backupBtn = document.createElement('button');
  backupBtn.className = 'btn' + (showBackup ? ' on' : '');
  backupBtn.textContent = '💾 Backup';
  backupBtn.onclick = () => { showBackup = !showBackup; renderLivros(container, data, onSave); };

  const editBtn = document.createElement('button');
  editBtn.className = 'btn' + (editMode ? ' on' : '');
  editBtn.textContent = editMode ? 'Concluir' : 'Editar';
  editBtn.onclick = () => { editMode = !editMode; renderLivros(container, data, onSave); };

  btns.append(backupBtn, editBtn);
  top.appendChild(btns);
  container.appendChild(top);

  if (showBackup) {
    const panel = document.createElement('div');
    panel.className = 'backup-panel';
    panel.innerHTML = `<div class="sub" style="margin-bottom:8px;">Exporte ou importe seu backup em JSON (útil para trazer seu progresso antigo do PC):</div>`;
    const row = document.createElement('div');
    row.style.cssText = 'display:flex; gap:8px; flex-wrap:wrap;';

    const expBtn = document.createElement('button');
    expBtn.className = 'btn';
    expBtn.textContent = 'Exportar JSON';
    expBtn.onclick = () => {
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `roteiro-livros-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    };

    const impLabel = document.createElement('label');
    impLabel.className = 'btn';
    impLabel.textContent = 'Importar JSON';
    const impInput = document.createElement('input');
    impInput.type = 'file';
    impInput.accept = '.json';
    impInput.style.display = 'none';
    impInput.onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const imported = JSON.parse(ev.target.result);
          if (imported && Array.isArray(imported.cycles)) {
            onSave(imported);
            showBackup = false;
            renderLivros(container, imported, onSave);
          } else {
            alert('Arquivo de backup inválido.');
          }
        } catch (err) {
          alert('Erro ao ler o arquivo JSON.');
        }
      };
      reader.readAsText(file);
    };
    impLabel.appendChild(impInput);
    row.append(expBtn, impLabel);
    panel.appendChild(row);
    container.appendChild(panel);
  }

  const prog = document.createElement('div');
  prog.className = 'progress-wrap';
  const updateProgDom = () => {
    const all = data.cycles.flatMap((c) => c.stages.flatMap((s) => s.books));
    const t = all.length;
    const r = all.filter((b) => b.r).length;
    const b = all.filter((b) => b.b).length;
    const pct = (n) => (t ? Math.round((n / t) * 100) : 0);
    prog.innerHTML = `
      <div class="progress-label"><span>${r} de ${t} lidos</span><span>${pct(r)}%</span></div>
      <div class="progress-bar"><div class="progress-fill read" style="width:${pct(r)}%"></div></div>
      <div class="progress-label"><span>${b} de ${t} comprados</span><span>${pct(b)}%</span></div>
      <div class="progress-bar"><div class="progress-fill" style="width:${pct(b)}%"></div></div>
    `;
  };
  updateProgDom();
  container.appendChild(prog);

  if (!editMode) {
    const tabs = document.createElement('div');
    tabs.className = 'tabs';
    [['all', 'Todos'], ['unread', 'Não lidos'], ['unbought', 'Não comprados']].forEach(([key, label]) => {
      const t = document.createElement('button');
      t.className = 'tab' + (currentFilter === key ? ' active' : '');
      t.textContent = label;
      t.onclick = () => { currentFilter = key; renderLivros(container, data, onSave); };
      tabs.appendChild(t);
    });
    container.appendChild(tabs);
  }

  data.cycles.forEach((c) => {
    const sec = document.createElement('section');
    const banner = document.createElement('div');
    banner.className = 'cycle-banner';

    if (editMode) {
      const inT = document.createElement('input');
      inT.value = c.cycle;
      inT.style.marginBottom = '6px';
      inT.style.fontWeight = '700';
      inT.onchange = () => { c.cycle = inT.value; onSave(data); };

      const inD = document.createElement('input');
      inD.value = c.cycleDesc;
      inD.onchange = () => { c.cycleDesc = inD.value; onSave(data); };

      banner.append(inT, inD);
    } else {
      const cT = document.createElement('div');
      cT.className = 'cycle-title';
      cT.textContent = c.cycle;
      const cD = document.createElement('div');
      cD.className = 'cycle-desc';
      cD.textContent = c.cycleDesc;
      banner.append(cT, cD);
    }
    sec.appendChild(banner);

    c.stages.forEach((st, sIdx) => {
      const stWrap = document.createElement('div');

      if (editMode) {
        const sBar = document.createElement('div');
        sBar.className = 'stage-bar';
        const sIn = document.createElement('input');
        sIn.value = st.title;
        sIn.onchange = () => { st.title = sIn.value; onSave(data); };

        const up = document.createElement('button');
        up.className = 'btn'; up.textContent = '↑'; up.disabled = sIdx === 0;
        up.onclick = () => {
          [c.stages[sIdx], c.stages[sIdx - 1]] = [c.stages[sIdx - 1], c.stages[sIdx]];
          onSave(data); renderLivros(container, data, onSave);
        };

        const dn = document.createElement('button');
        dn.className = 'btn'; dn.textContent = '↓'; dn.disabled = sIdx === c.stages.length - 1;
        dn.onclick = () => {
          [c.stages[sIdx], c.stages[sIdx + 1]] = [c.stages[sIdx + 1], c.stages[sIdx]];
          onSave(data); renderLivros(container, data, onSave);
        };

        const del = document.createElement('button');
        del.className = 'btn danger'; del.textContent = 'Excluir';
        del.onclick = () => {
          c.stages.splice(sIdx, 1);
          onSave(data); renderLivros(container, data, onSave);
        };

        sBar.append(sIn, up, dn, del);
        stWrap.appendChild(sBar);
      } else {
        const sT = document.createElement('div');
        sT.className = 'stage-title';
        sT.textContent = st.title;
        stWrap.appendChild(sT);
      }

      st.books.forEach((b, bIdx) => {
        if (!editMode) {
          if (currentFilter === 'unread' && b.r) return;
          if (currentFilter === 'unbought' && b.b) return;
        }

        const card = document.createElement('div');
        card.className = 'book-card' + (b.r ? ' done' : '');

        if (editMode) {
          const form = document.createElement('div');
          form.className = 'edit-form';
          const row = document.createElement('div');
          row.className = 'edit-row';

          const selType = document.createElement('select');
          [NF, F].forEach((opt) => {
            const o = document.createElement('option');
            o.value = opt; o.textContent = opt;
            if (b.tipo === opt) o.selected = true;
            selType.appendChild(o);
          });
          selType.onchange = () => { b.tipo = selType.value; onSave(data); };

          const selEixo = document.createElement('select');
          [E_FE, E_FILO, E_POL].forEach((opt) => {
            const o = document.createElement('option');
            o.value = opt; o.textContent = opt;
            if (b.eixo === opt) o.selected = true;
            selEixo.appendChild(o);
          });
          selEixo.onchange = () => { b.eixo = selEixo.value; onSave(data); };
          row.append(selType, selEixo);

          const mkIn = (ph, val, fn) => {
            const inp = document.createElement('input');
            inp.placeholder = ph; inp.value = val || '';
            inp.onchange = () => { fn(inp.value); onSave(data); };
            return inp;
          };

          form.append(
            row,
            mkIn('Título da obra', b.titulo, (v) => { b.titulo = v; }),
            mkIn('Autor', b.autor, (v) => { b.autor = v; }),
            mkIn('Tema / Resumo', b.tema, (v) => { b.tema = v; }),
            mkIn('Link (URL)', b.l, (v) => { b.l = v.trim(); })
          );

          const tools = document.createElement('div');
          tools.className = 'tools';
          const up = document.createElement('button');
          up.className = 'btn'; up.textContent = '↑'; up.disabled = bIdx === 0;
          up.onclick = () => {
            [st.books[bIdx], st.books[bIdx - 1]] = [st.books[bIdx - 1], st.books[bIdx]];
            onSave(data); renderLivros(container, data, onSave);
          };
          const dn = document.createElement('button');
          dn.className = 'btn'; dn.textContent = '↓'; dn.disabled = bIdx === st.books.length - 1;
          dn.onclick = () => {
            [st.books[bIdx], st.books[bIdx + 1]] = [st.books[bIdx + 1], st.books[bIdx]];
            onSave(data); renderLivros(container, data, onSave);
          };
          const del = document.createElement('button');
          del.className = 'btn danger'; del.textContent = 'Excluir';
          del.onclick = () => {
            st.books.splice(bIdx, 1);
            onSave(data); renderLivros(container, data, onSave);
          };
          tools.append(up, dn, del);
          card.append(form, tools);
        } else {
          const bRow = document.createElement('div');
          bRow.className = 'badge-row';
          const eBadge = document.createElement('span');
          eBadge.className = badgeClass(b.eixo);
          eBadge.textContent = b.eixo || E_FE;
          const tBadge = document.createElement('span');
          tBadge.className = 'badge type';
          tBadge.textContent = b.tipo;
          bRow.append(eBadge, tBadge);

          const titleDiv = document.createElement('div');
          titleDiv.className = 'book-title';
          titleDiv.appendChild(document.createTextNode(b.titulo));
          if (b.autor) {
            const authSpan = document.createElement('span');
            authSpan.className = 'author';
            authSpan.textContent = ` — ${b.autor}`;
            titleDiv.appendChild(authSpan);
          }

          const descDiv = document.createElement('div');
          descDiv.className = 'book-desc';
          descDiv.textContent = b.tema;

          card.append(bRow, titleDiv, descDiv);
        }

        const foot = document.createElement('div');
        foot.className = 'card-foot';
        const checks = document.createElement('div');
        checks.className = 'checks';

        const mkCheck = (txt, checked, onToggle) => {
          const l = document.createElement('label');
          const cb = document.createElement('input');
          cb.type = 'checkbox'; cb.checked = checked;
          cb.onchange = () => { onToggle(cb.checked); onSave(data); updateProgDom(); };
          l.append(cb, document.createTextNode(txt));
          return l;
        };

        checks.append(
          mkCheck('Comprado', !!b.b, (v) => { b.b = v; }),
          mkCheck('Lido', !!b.r, (v) => { b.r = v; card.classList.toggle('done', v); })
        );
        foot.appendChild(checks);

        const u = safeUrl(b.l);
        if (!editMode && u) {
          const a = document.createElement('a');
          a.className = 'link-btn';
          a.href = u;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          a.textContent = '🔗 Acessar / Comprar';
          foot.appendChild(a);
        }

        card.appendChild(foot);
        stWrap.appendChild(card);
      });

      if (editMode) {
        const addB = document.createElement('button');
        addB.className = 'add-btn';
        addB.textContent = '+ Adicionar livro nesta etapa';
        addB.onclick = () => {
          st.books.push({ id: uid(), tipo: NF, eixo: E_FE, titulo: 'Novo livro', autor: '', tema: '', b: false, r: false, l: '' });
          onSave(data); renderLivros(container, data, onSave);
        };
        stWrap.appendChild(addB);
      }

      sec.appendChild(stWrap);
    });

    if (editMode) {
      const addS = document.createElement('button');
      addS.className = 'add-btn';
      addS.style.borderColor = 'var(--accent)';
      addS.textContent = '+ Adicionar Etapa neste Ciclo';
      addS.onclick = () => {
        c.stages.push({ id: uid(), title: 'Nova Etapa', books: [] });
        onSave(data); renderLivros(container, data, onSave);
      };
      sec.appendChild(addS);
    }

    container.appendChild(sec);
  });
}
