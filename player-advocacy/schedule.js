(() => {
  const url = 'https://raw.githubusercontent.com/nflverse/nfldata/master/data/games.csv';
  const key = 'pag-kickoffs-v1';
  const hour = 3600000;
  const track = document.querySelector('.games-track');
  const button = document.querySelector('.ticker button');
  const eastern = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  });
  let cache;
  let kickoffTimer;
  try { cache = JSON.parse(localStorage.getItem(key)); } catch { /* Storage is optional. */ }

  // nflverse reports kickoff as Eastern wall time. Skip undetermined kickoffs.
  function upcoming(csv) {
    const now = eastern.format(new Date());
    const games = [];
    for (const line of csv.split(/\r?\n/)) {
      const [,,,, date,, time, away,, home] = line.split(',', 10);
      const start = date + ' ' + time;
      if (start > now && /^\d{4}-\d\d-\d\d [0-2]\d:[0-5]\d$/.test(start)
          && /^[A-Z]{2,3}$/.test(away) && /^[A-Z]{2,3}$/.test(home)) {
        games.push({ start, away, home });
      }
    }
    return games.sort((a, b) => a.start.localeCompare(b.start));
  }

  function render() {
    clearTimeout(kickoffTimer);
    const now = eastern.format(new Date());
    const fresh = Array.isArray(cache?.games) && Date.now() - cache.saved < 24 * hour;
    const games = fresh ? cache.games.filter(g => g.start > now).slice(0, 16) : [];
    button.hidden = !games.length;
    track.classList.remove('running');
    if (!games.length) {
      track.textContent = fresh ? 'No confirmed kickoffs' : 'Schedule unavailable';
      return;
    }
    const row = document.createElement('div');
    for (const { start, away, home } of games) {
      const [date, time] = start.split(' ');
      const day = new Date(date + 'T12:00:00Z').toLocaleDateString('en-US', {
        month: 'short', day: 'numeric', timeZone: 'UTC'
      });
      const [h, m] = time.split(':');
      const item = document.createElement('span');
      const teams = document.createElement('strong');
      teams.textContent = away + ' @ ' + home;
      item.append(teams, ' ' + day + ' · ' + (h % 12 || 12) + ':' + m + (h < 12 ? ' AM' : ' PM') + ' ET');
      row.append(item);
    }
    track.replaceChildren(row);
    const copy = row.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    track.append(copy);
    track.style.setProperty('--duration', row.offsetWidth / 44 + 's');
    track.classList.add('running');
    // Remove games at kickoff without requesting a new schedule.
    function checkKickoff() {
      if (games[0].start <= eastern.format(new Date())) render();
      else kickoffTimer = setTimeout(checkKickoff, 60000 - Date.now() % 60000);
    }
    checkKickoff();
  }

  button.addEventListener('click', () => {
    button.textContent = track.classList.toggle('paused') ? 'Play' : 'Pause';
  });

  async function refresh() {
    if (!Array.isArray(cache?.games) || Date.now() - cache.saved >= 6 * hour) {
      try {
        const response = await fetch(url, { credentials: 'omit', referrerPolicy: 'no-referrer' });
        if (!response.ok) throw new Error('Schedule unavailable');
        const csv = await response.text();
        if (!csv.startsWith('game_id,season,game_type,week,gameday,weekday,gametime,away_team,away_score,home_team,')) {
          throw new Error('Unexpected schedule format');
        }
        cache = { saved: Date.now(), games: upcoming(csv) };
        localStorage.setItem(key, JSON.stringify(cache));
      } catch { /* Keep the in-memory schedule if offline or storage is blocked. */ }
    }
    render();
    const next = cache?.saved + 6 * hour - Date.now();
    setTimeout(refresh, next > 0 ? next : hour);
  }

  track.textContent = 'Loading schedule…';
  refresh();
})();
