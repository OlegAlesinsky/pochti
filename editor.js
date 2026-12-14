const form = document.querySelector('#editor');
const submitButton = form.querySelector('button');
const fields = [
  ['Название', 'title', 'text'],
  ['Дата', 'date', 'date'],
  ['Пресейв', 'presave', 'url'],
];
const rows = window.releases.map(release => {
  const group = document.createElement('fieldset');
  const legend = document.createElement('legend');
  legend.textContent = release.title;
  group.append(legend);
  const inputs = {};
  for (const [name, key, type] of fields) {
    const label = document.createElement('label');
    label.textContent = name;
    const input = document.createElement('input');
    input.type = type;
    input.value = release[key] ?? '';
    input.required = key === 'title';
    if (key === 'presave') input.pattern = 'https://.+';
    label.append(input);
    group.append(label);
    inputs[key] = input;
  }
  submitButton.before(group);
  return { release, inputs };
});
form.addEventListener('submit', event => {
  event.preventDefault();
  const data = rows.map(({ release, inputs }) => ({
    id: release.id,
    title: inputs.title.value.trim() || release.title,
    date: inputs.date.value || null,
    presave: inputs.presave.value.trim(),
  }));
  const source = 'window.releases = ' + JSON.stringify(data, null, 2) + ';\n';
  const url = URL.createObjectURL(new Blob([source], { type: 'text/javascript;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'releases.js';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  document.querySelector('#status').textContent = 'Файл готов к замене на сайте.';
});
