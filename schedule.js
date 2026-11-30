(() => {
  const button = document.getElementById('schedule-refresh');
  const status = document.getElementById('schedule-status');
  const grid = document.getElementById('schedule-grid');
  const columns = ['name', 'col1', 'col2'];
  button.hidden = false;
  document.getElementById('schedule-source').hidden = false;

  button.addEventListener('click', async () => {
    button.disabled = true;
    status.textContent = 'Загружаем расписание…';
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    try {
      const response = await fetch('https://chernomor-schedule-admin.onrender.com/schedule.json', {
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        signal: controller.signal,
      });
      if (!response.ok) throw new Error('Schedule unavailable');
      const items = await response.json();
      if (!Array.isArray(items) || !items.length ||
          !items.every(item => item && columns.every(key => typeof item[key] === 'string'))) {
        throw new Error('Invalid schedule');
      }

      const rows = items.map(item => {
        const row = document.createElement('div');
        row.className = 'schedule-row';
        for (const key of columns) {
          const cell = document.createElement('span');
          cell.textContent = item[key];
          row.append(cell);
        }
        return row;
      });
      grid.replaceChildren(grid.firstElementChild, ...rows);
      status.textContent = 'Расписание обновлено.';
    } catch {
      status.textContent = 'Сервис не ответил. На странице осталось последнее доступное расписание. Время занятий можно уточнить в MAX.';
    } finally {
      clearTimeout(timeout);
      button.disabled = false;
    }
  });
})();
