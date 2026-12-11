const SCHEDULE = [
  {"d":1,"date":"17/ago","desc":"Mateus 1:1-25"},{"d":2,"date":"18/ago","desc":"Mateus 2:1-3:12"},
  {"d":3,"date":"19/ago","desc":"Mateus 3:13-4:17"},{"d":4,"date":"20/ago","desc":"Mateus 4:18-5:20"},
  {"d":5,"date":"21/ago","desc":"Mateus 5:21-48"},{"d":6,"date":"22/ago","desc":"Mateus 6:1-24"},
  {"d":7,"date":"23/ago","desc":"Mateus 6:25-7:20"},{"d":8,"date":"24/ago","desc":"Mateus 7:21-8:22"},
  {"d":9,"date":"25/ago","desc":"Mateus 8:23-9:13"},{"d":10,"date":"26/ago","desc":"Mateus 9:14-10:4"},
  {"d":11,"date":"27/ago","desc":"Mateus 10:5-33"},{"d":12,"date":"28/ago","desc":"Mateus 10:34-11:19"},
  {"d":13,"date":"29/ago","desc":"Mateus 11:20-12:14"},{"d":14,"date":"30/ago","desc":"Mateus 12:15-42"},
  {"d":15,"date":"31/ago","desc":"Mateus 12:43-13:23"},{"d":16,"date":"01/set","desc":"Mateus 13:24-46"},
  {"d":17,"date":"02/set","desc":"Mateus 13:47-14:12"},{"d":18,"date":"03/set","desc":"Mateus 14:13-36"},
  {"d":19,"date":"04/set","desc":"Mateus 15:1-31"},{"d":20,"date":"05/set","desc":"Mateus 15:32-16:20"},
  {"d":21,"date":"06/set","desc":"Mateus 16:21-17:23"},{"d":22,"date":"07/set","desc":"Mateus 17:24-18:20"},
  {"d":23,"date":"08/set","desc":"Mateus 18:21-19:15"},{"d":24,"date":"09/set","desc":"Mateus 19:16-20:16"},
  {"d":25,"date":"10/set","desc":"Mateus 20:17-21:11"},{"d":26,"date":"11/set","desc":"Mateus 21:12-32"},
  {"d":27,"date":"12/set","desc":"Mateus 21:33-22:14"},{"d":28,"date":"13/set","desc":"Mateus 22:15-46"},
  {"d":29,"date":"14/set","desc":"Mateus 23:1-36"},{"d":30,"date":"15/set","desc":"Mateus 23:37-24:14"},
  {"d":31,"date":"16/set","desc":"Mateus 24:15-35"},{"d":32,"date":"17/set","desc":"Mateus 24:36-25:13"},
  {"d":33,"date":"18/set","desc":"Mateus 25:14-46"},{"d":34,"date":"19/set","desc":"Mateus 26:1-30"},
  {"d":35,"date":"20/set","desc":"Mateus 26:31-56"},{"d":36,"date":"21/set","desc":"Mateus 26:57-27:10"},
  {"d":37,"date":"22/set","desc":"Mateus 27:11-31"},{"d":38,"date":"23/set","desc":"Mateus 27:32-66"},
  {"d":39,"date":"24/set","desc":"Mateus 28:1-20; Marcos 1:1-3"},{"d":40,"date":"25/set","desc":"Marcos 1:4-34"},
  {"d":41,"date":"26/set","desc":"Marcos 1:35-2:17"},{"d":42,"date":"27/set","desc":"Marcos 2:18-3:12"},
  {"d":43,"date":"28/set","desc":"Marcos 3:13-35"},{"d":44,"date":"29/set","desc":"Marcos 4:1-34"},
  {"d":45,"date":"30/set","desc":"Marcos 4:35-5:20"},{"d":46,"date":"01/out","desc":"Marcos 5:21-6:6"},
  {"d":47,"date":"02/out","desc":"Marcos 6:7-29"},{"d":48,"date":"03/out","desc":"Marcos 6:30-56"},
  {"d":49,"date":"04/out","desc":"Marcos 7:1-30"},{"d":50,"date":"05/out","desc":"Marcos 7:31-8:26"},
  {"d":51,"date":"06/out","desc":"Marcos 8:27-9:13"},{"d":52,"date":"07/out","desc":"Marcos 9:14-37"},
  {"d":53,"date":"08/out","desc":"Marcos 9:38-10:16"},{"d":54,"date":"09/out","desc":"Marcos 10:17-45"},
  {"d":55,"date":"10/out","desc":"Marcos 10:46-11:19"},{"d":56,"date":"11/out","desc":"Marcos 11:20-12:17"},
  {"d":57,"date":"12/out","desc":"Marcos 12:18-44"},{"d":58,"date":"13/out","desc":"Marcos 13:1-27"},
  {"d":59,"date":"14/out","desc":"Marcos 13:28-14:11"},{"d":60,"date":"15/out","desc":"Marcos 14:12-42"},
  {"d":61,"date":"16/out","desc":"Marcos 14:43-72"},{"d":62,"date":"17/out","desc":"Marcos 15:1-32"},
  {"d":63,"date":"18/out","desc":"Marcos 15:33-16:8"},{"d":64,"date":"19/out","desc":"Marcos 16:9-20; Lucas 1:1-25"},
  {"d":65,"date":"20/out","desc":"Lucas 1:26-45"},{"d":66,"date":"21/out","desc":"Lucas 1:46-66"},
  {"d":67,"date":"22/out","desc":"Lucas 1:67-2:20"},{"d":68,"date":"23/out","desc":"Lucas 2:21-52"},
  {"d":69,"date":"24/out","desc":"Lucas 3:1-20"},{"d":70,"date":"25/out","desc":"Lucas 3:21-4:13"},
  {"d":71,"date":"26/out","desc":"Lucas 4:14-37"},{"d":72,"date":"27/out","desc":"Lucas 4:38-5:26"},
  {"d":73,"date":"28/out","desc":"Lucas 5:27-6:11"},{"d":74,"date":"29/out","desc":"Lucas 6:12-42"},
  {"d":75,"date":"30/out","desc":"Lucas 6:43-7:17"},{"d":76,"date":"31/out","desc":"Lucas 7:18-50"},
  {"d":77,"date":"01/nov","desc":"Lucas 8:1-21"},{"d":78,"date":"02/nov","desc":"Lucas 8:22-56"},
  {"d":79,"date":"03/nov","desc":"Lucas 9:1-20"},{"d":80,"date":"04/nov","desc":"Lucas 9:21-50"},
  {"d":81,"date":"05/nov","desc":"Lucas 9:51-10:24"},{"d":82,"date":"06/nov","desc":"Lucas 10:25-42"},
  {"d":83,"date":"07/nov","desc":"Lucas 11:1-28"},{"d":84,"date":"08/nov","desc":"Lucas 11:29-54"},
  {"d":85,"date":"09/nov","desc":"Lucas 12:1-34"},{"d":86,"date":"10/nov","desc":"Lucas 12:35-59"},
  {"d":87,"date":"11/nov","desc":"Lucas 13:1-30"},{"d":88,"date":"12/nov","desc":"Lucas 13:31-14:14"},
  {"d":89,"date":"13/nov","desc":"Lucas 14:15-15:10"},{"d":90,"date":"14/nov","desc":"Lucas 15:11-32"},
  {"d":91,"date":"15/nov","desc":"Lucas 16:1-31"},{"d":92,"date":"16/nov","desc":"Lucas 17:1-37"},
  {"d":93,"date":"17/nov","desc":"Lucas 18:1-17"},{"d":94,"date":"18/nov","desc":"Lucas 18:18-19:10"},
  {"d":95,"date":"19/nov","desc":"Lucas 19:11-27"},{"d":96,"date":"20/nov","desc":"Lucas 19:28-20:8"},
  {"d":97,"date":"21/nov","desc":"Lucas 20:9-40"},{"d":98,"date":"22/nov","desc":"Lucas 20:41-21:38"},
  {"d":99,"date":"23/nov","desc":"Lucas 22:1-6"},{"d":100,"date":"24/nov","desc":"Lucas 22:7-38"},
  {"d":101,"date":"25/nov","desc":"Lucas 22:39-65"},{"d":102,"date":"26/nov","desc":"Lucas 22:66-23:25"},
  {"d":103,"date":"27/nov","desc":"Lucas 23:26-49"},{"d":104,"date":"28/nov","desc":"Lucas 23:50-24:12"},
  {"d":105,"date":"29/nov","desc":"Lucas 24:13-49"},{"d":106,"date":"30/nov","desc":"Lucas 24:50-53; João 1:1-28"},
  {"d":107,"date":"01/dez","desc":"João 1:29-51"},{"d":108,"date":"02/dez","desc":"João 2:1-25"},
  {"d":109,"date":"03/dez","desc":"João 3:1-36"},{"d":110,"date":"04/dez","desc":"João 4:1-26"},
  {"d":111,"date":"05/dez","desc":"João 4:27-54"},{"d":112,"date":"06/dez","desc":"João 5:1-30"},
  {"d":113,"date":"07/dez","desc":"João 5:31-47"},{"d":114,"date":"08/dez","desc":"João 6:1-24"},
  {"d":115,"date":"09/dez","desc":"João 6:25-59"},{"d":116,"date":"10/dez","desc":"João 6:60-7:13"},
  {"d":117,"date":"11/dez","desc":"João 7:14-44"},{"d":118,"date":"12/dez","desc":"João 7:45-8:20"},
  {"d":119,"date":"13/dez","desc":"João 8:21-47"},{"d":120,"date":"14/dez","desc":"João 8:48-9:12"},
  {"d":121,"date":"15/dez","desc":"João 9:13-41"},{"d":122,"date":"16/dez","desc":"João 10:1-21"},
  {"d":123,"date":"17/dez","desc":"João 10:22-11:16"},{"d":124,"date":"18/dez","desc":"João 11:17-44"},
  {"d":125,"date":"19/dez","desc":"João 11:45-12:11"},{"d":126,"date":"20/dez","desc":"João 12:12-36"},
  {"d":127,"date":"21/dez","desc":"João 12:37-13:17"},{"d":128,"date":"22/dez","desc":"João 13:18-14:4"},
  {"d":129,"date":"23/dez","desc":"João 14:5-31"},{"d":130,"date":"24/dez","desc":"João 15:1-25"},
  {"d":131,"date":"25/dez","desc":"João 15:26-16:33"},{"d":132,"date":"26/dez","desc":"João 17:1-26"},
  {"d":133,"date":"27/dez","desc":"João 18:1-27"},{"d":134,"date":"28/dez","desc":"João 18:28-19:15"},
  {"d":135,"date":"29/dez","desc":"João 19:16-42"},{"d":136,"date":"30/dez","desc":"João 20:1-29"},
  {"d":137,"date":"31/dez","desc":"João 20:30-21:25"}
];

const MONTHS = {
  ago: 'Agosto 2026', set: 'Setembro 2026', out: 'Outubro 2026',
  nov: 'Novembro 2026', dez: 'Dezembro 2026'
};

let hideDone = false;

export function getBibliaSummary(data) {
  const n = (data?.done || []).length;
  const tot = SCHEDULE.length;
  return `${n} / ${tot} dias (${Math.round((n / tot) * 100)}%)`;
}

export function renderBiblia(container, data, onSave) {
  const doneSet = new Set(data?.done || []);
  container.innerHTML = '';

  const top = document.createElement('div');
  top.className = 'mod-top';
  top.innerHTML = `
    <div>
      <h1>Evangelhos — 17/ago a 31/dez</h1>
      <div class="sub">137 dias · dividido por perícopes</div>
    </div>
  `;

  const filterBtn = document.createElement('button');
  filterBtn.className = 'btn' + (hideDone ? ' on' : '');
  filterBtn.textContent = hideDone ? 'Mostrar todos' : 'Ocultar lidos';
  filterBtn.onclick = () => {
    hideDone = !hideDone;
    renderBiblia(container, { done: [...doneSet] }, onSave);
  };
  top.appendChild(filterBtn);
  container.appendChild(top);

  const tot = SCHEDULE.length;
  const pct = Math.round((doneSet.size / tot) * 100);
  const prog = document.createElement('div');
  prog.className = 'progress-wrap';
  prog.innerHTML = `
    <div class="progress-label">
      <span id="bibPt">${doneSet.size} / ${tot} dias</span>
      <span id="bibPp">${pct}%</span>
    </div>
    <div class="progress-bar"><div class="progress-fill read" id="bibPf" style="width:${pct}%"></div></div>
  `;
  container.appendChild(prog);

  let curMonth = null;
  let grp = null;

  SCHEDULE.forEach((it) => {
    const isDone = doneSet.has(it.d);
    if (hideDone && isDone) return;

    const m = it.date.split('/')[1];
    if (m !== curMonth) {
      curMonth = m;
      grp = document.createElement('div');
      const h = document.createElement('div');
      h.className = 'month-title';
      h.textContent = MONTHS[m] || m;
      grp.appendChild(h);
      container.appendChild(grp);
    }

    const label = document.createElement('label');
    label.className = 'bib-card' + (isDone ? ' done' : '');

    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = isDone;
    cb.addEventListener('change', () => {
      if (cb.checked) doneSet.add(it.d);
      else doneSet.delete(it.d);

      label.classList.toggle('done', cb.checked);
      const n = doneSet.size;
      const p = Math.round((n / tot) * 100);
      prog.querySelector('#bibPt').textContent = `${n} / ${tot} dias`;
      prog.querySelector('#bibPp').textContent = `${p}%`;
      prog.querySelector('#bibPf').style.width = `${p}%`;

      onSave({ done: [...doneSet].sort((a, b) => a - b) });
      if (hideDone && cb.checked) label.remove();
    });

    const info = document.createElement('div');
    const meta = document.createElement('div');
    meta.className = 'day-meta';
    meta.textContent = `Dia ${it.d} · ${it.date}`;
    const desc = document.createElement('div');
    desc.className = 'day-desc-text';
    desc.textContent = it.desc;

    info.append(meta, desc);
    label.append(cb, info);
    grp.appendChild(label);
  });
}
