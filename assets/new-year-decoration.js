(() => {
  // Новогодний сезон 2026–2027, время Самары (UTC+4).
  const endsAt = Date.parse('2027-01-11T00:00:00+04:00');
  const stylesheetUrl = new URL('new-year-decoration.css?v=20261208-film-clips', document.currentScript.src);
  const assetBase = document.currentScript.src;
  // Note attacks measured from this recording, in hundredths of a second.
  const noteAttacks = [
    116, 169, 230, 283, 343, 397, 510, 625, 850, 1095, 1175, 1229, 1283, 1338, 1391,
    1500, 1605, 1659, 1712, 1766, 1928, 1982, 2036, 2141, 2249, 2302, 2355,
    2463, 2516, 2566, 2623, 2732, 2786, 2842, 2895, 2952, 3008, 3064, 3118,
    3175, 3231, 3283, 3334, 3386, 3439, 3492, 3651, 3702, 3758, 3861, 3920,
    3972, 4081, 4135, 4190, 4245, 4298, 4352, 4408, 4598, 4846, 4898, 5057,
    5106, 5191, 5258, 5443, 5689, 5741, 5796, 5851, 5905, 5958, 6068, 6124,
    6334, 6543, 6754, 6859, 7105, 7229, 7310, 7365, 7504, 7600, 7649, 7723,
    7788, 7824, 7870, 7941, 8007, 8076, 8142, 8233, 8322, 8384, 8442, 8504,
    8562, 8651, 8741, 8799, 8858, 8917, 9003, 9088, 9145, 9203, 9260, 9317,
    9373, 9431, 9487, 9542, 9598, 9654, 9711, 9766, 9823, 9878, 9989, 10045,
    10099, 10183, 10267, 10322, 10406, 10488, 10545, 10601, 10656, 10712, 10768, 10932,
    10988, 11045, 11154, 11211, 11267, 11378, 11435, 11489, 11546, 11600, 11656, 11710,
  ];
  // Attack times belong to the exact recordings below, in hundredths of a second.
  const tracks = {
    tchaikovsky: {title: 'Танец феи Драже', file: 'new-year-music.mp3?v=20261126-35', attacks: noteAttacks},
    flowers: {
      title: 'Вальс цветов',
      file: 'https://upload.wikimedia.org/wikipedia/commons/b/b5/Waltz_of_the_Flowers_-_Concert_Band_-_United_States_Air_Force_Band.mp3',
      attacks: [
        129, 341, 576, 630, 772, 1188, 1232, 1479, 1668, 1836, 1980, 2091, 2166, 2200,
        2357, 2420, 2527, 2712, 2782, 2845, 2914, 2994, 3043, 3123, 3166, 3237, 3298, 3334, 3400,
        3464, 3506, 3608, 3686, 3750, 3791, 3853, 3910, 3966, 4016, 4064, 4110, 4168, 4216, 4250,
        4310, 4395, 4458, 4501, 4543, 4583, 4624, 4690, 4812, 4871, 4941, 4990, 5028, 5067, 5115,
        5165, 5235, 5288, 5391, 5440, 5484, 5530, 5595, 5644, 5706, 5758, 5810, 5848, 5889, 5948,
        5995, 6036, 6075, 6148, 6199, 6335, 6380, 6420, 6472, 6528, 6565, 6610, 6656, 6965, 7093,
        7173, 7218, 7293, 7358, 7424, 7626, 7670, 7715, 7767, 7854, 7972, 8040, 8083, 8121, 8195,
        8628, 8694, 8738, 8797, 8834, 8902, 9011, 9075, 9116, 9195, 9246, 9354, 9419, 9543, 9601,
        9635, 9670, 9775, 9810, 9882, 10016, 10077, 10175, 10242, 10292, 10332, 10381, 10491, 10538, 10813,
        10868, 10908, 11047, 11149, 11224, 11336, 11482, 11604, 11670, 11739, 11774, 11922, 12023, 12153, 12211,
        12641, 12707, 12844, 13045, 13488, 13732, 13867, 14277, 14336, 14372, 14478, 14676, 14743, 14913, 15093,
        15191, 15402, 15471, 15508, 15745, 15819, 15941, 16064, 16135, 16232, 16354, 16709, 16973, 17219, 17274,
        17352, 17411, 17519, 17593, 17717, 17753, 17820, 17885, 17987, 18221, 18267, 18316, 18414, 18512, 18770,
        19194, 19280, 19419, 19569, 19626, 19841, 19967, 20259, 20665, 20764, 20931, 21176, 21236, 21375, 21592,
        21670, 21877, 21985, 22191, 22327, 22579, 22706, 22987, 23173, 23317, 23416, 23585, 23635, 23709, 23801,
        23849, 23913, 24010, 24059, 24309, 24385, 24611, 24786, 24862, 25077, 25470, 25530, 25724, 25814, 25851,
        26037, 26127, 26281, 27037, 27416, 27792, 27909, 28011, 28076, 28245, 28359, 28588, 28681, 28776, 28933,
        29033, 29222, 29268, 29650, 29764, 29943, 30005, 30134, 30209, 30270, 30484, 30630, 30855, 31024, 31129,
        31220, 31288, 32032, 32349, 32581, 32683, 33015, 33081, 33176, 33546, 34016, 34402, 34465, 34561, 34819,
        35189, 35571, 35788, 35963, 36030, 36127, 36362, 36661, 36763, 37589, 37896, 38165, 38450, 38575, 39890,
        40335, 40428, 40711, 40862, 41216, 41274, 41631, 41722, 41780, 41815, 41872, 41963, 42142, 43025, 43568,
        43807, 43846, 43904,
      ],
    },
    trepak: {
      title: 'Трепак из «Щелкунчика»',
      file: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/7/7a/Tchaikovsky_-_Nutcracker_Suite_-_Russian_Dance_-_Philip_Milman_-_Lud_and_Schlatts_Musical_Emporium.wav/Tchaikovsky_-_Nutcracker_Suite_-_Russian_Dance_-_Philip_Milman_-_Lud_and_Schlatts_Musical_Emporium.wav.mp3',
      attacks: [
        87, 170, 209, 250, 331, 740, 866, 904, 1357, 1400, 1485, 1523, 1565, 1645, 1688,
        1976, 2017, 2057, 2140, 2182, 2221, 2304, 2345, 2409, 2492, 2551, 2594, 2674, 2797, 2898,
        2960, 3126, 3270, 3373, 3539, 3599, 3766, 4032, 4198, 4302, 4339, 4363, 4446, 4506, 4544,
        4605, 4647, 4688, 4719, 4769, 4812, 4852, 4934, 4974, 5037, 5085, 5140, 5177, 5205, 5285,
        5351, 5429, 5469, 5512, 5589, 5635, 5736, 5795, 5881, 5924, 6008, 6050, 6092, 6134, 6170,
        6211, 6250, 6292, 6330, 6373, 6411, 6451, 6492, 6531, 6570, 6609, 6649, 6689, 6729, 6768,
        6809, 6850, 6910, 6937,
      ],
    },
    jingle: {
      title: 'Jingle Bells',
      file: 'https://upload.wikimedia.org/wikipedia/commons/4/4d/Jingle_Bells_%28ISRC_USUAN1100187%29.mp3',
      attacks: [
        2, 52, 102, 152, 202, 277, 353, 402, 452, 502, 577, 628, 677, 753, 802,
        877, 953, 1002, 1052, 1103, 1153, 1203, 1252, 1302, 1377, 1428, 1477, 1553, 1602, 1652,
        1702, 1752, 1802, 1852, 1903, 1952, 2027, 2103, 2153, 2202, 2253, 2302, 2377, 2452, 2503,
        2552, 2603, 2652, 2702, 2752, 2803, 2852, 2928, 3003, 3053, 3103, 3177, 3252, 3303, 3352,
        3427, 3477, 3553, 3602, 3652, 3702, 3777, 3828, 3877, 3953, 4002, 4077, 4153, 4202, 4252,
        4303, 4353, 4403, 4452, 4502, 4577, 4628, 4677, 4753, 4802, 4852, 4902, 4952, 5002, 5052,
        5103, 5152, 5227, 5303, 5353, 5402, 5453, 5502, 5577, 5652, 5703, 5752, 5803, 5852, 5902,
        5952, 6003, 6052, 6128, 6203, 6253, 6303, 6377, 6452, 6503, 6552, 6627, 6677, 6753, 6802,
        6852, 6902, 6977, 7028, 7077, 7153, 7202, 7277, 7353, 7402, 7452, 7503, 7553, 7603, 7652,
        7702, 7777, 7828, 7877, 7953, 8002, 8052, 8102, 8152, 8202, 8252, 8303, 8352, 8427, 8503,
        8553, 8602, 8653, 8702, 8777, 8852, 8903, 8952, 9003, 9052, 9102, 9152, 9203, 9252, 9328,
        9403, 9453, 9503, 9577, 9652, 9703, 9752, 9827, 9877, 9953,
      ],
    },
  };
  const trackPreference = 'lilimath-holiday-track';
  let currentTrack = tracks.tchaikovsky;
  const musicPreference = 'lilimath-holiday-music';
  const controls = 'button, input, textarea, select, summary, [role="button"], [contenteditable]';
  const diagrams = 'svg:not(.new-year-snow-mask), math, mjx-container, canvas:not(#fx), iframe, video';
  const snowProtected = `${controls}, ${diagrams}`;
  const backgroundContent = `a, img, table, .container, .wrap, dialog, [role="dialog"], ${snowProtected}`;
  const clearance = 20;
  let timer;
  let frame;
  let decoration;
  let snow;
  let snowMask;
  let visibleArea;
  let protectedAreas;
  let music;
  let musicButton;
  let musicControls;
  let garland;
  let garlandFrame;
  let stylesReady = false;

  function playMusic() {
    music.play().catch(() => setMusicPlaying(false));
  }

  function setMusicPlaying(playing) {
    musicButton.textContent = playing ? 'Выключить музыку' : 'Включить музыку';
    musicButton.dataset.playing = String(playing);
    if (playing && garlandFrame === undefined) {
      garlandFrame = requestAnimationFrame(updateGarland);
    } else if (!playing && garlandFrame !== undefined) {
      cancelAnimationFrame(garlandFrame);
      garlandFrame = undefined;
      garland.style.removeProperty('--garland-flash');
    }
  }

  function updateGarland() {
    // Use the audio clock so pauses, seeking and replay stay in sync.
    const now = music.currentTime * 100;
    let low = 0;
    const attacks = currentTrack.attacks;
    let high = attacks.length;
    while (low < high) {
      const middle = (low + high) >>> 1;
      if (attacks[middle] <= now) low = middle + 1;
      else high = middle;
    }
    const elapsed = (now - (attacks[low - 1] ?? -Infinity)) / 100;
    const rise = Math.min(1, elapsed / .035);
    const fade = Math.max(0, 1 - Math.max(0, elapsed - .105) / .25);
    garland.style.setProperty('--garland-flash', (rise * fade).toFixed(3));
    garlandFrame = requestAnimationFrame(updateGarland);
  }

  function addFilmMusic() {
    const clips = [
      {id: 'JBiqNVFmuYg', title: 'Мне нравится · Ирония судьбы', source: 'Мосфильм'},
      {id: 'Scp3d1nGwxA', title: 'Три белых коня · Чародеи', source: 'Гостелерадиофонд'},
      {id: '5viIzp4rxC0', title: 'Пять минут · Карнавальная ночь', source: 'Мосфильм'},
    ];

    const open = document.createElement('button');
    open.type = 'button';
    open.className = 'new-year-film-toggle';
    open.textContent = 'Песни из фильмов';

    const dialog = document.createElement('dialog');
    dialog.className = 'new-year-film-dialog';
    dialog.setAttribute('aria-labelledby', 'new-year-film-heading');

    const heading = document.createElement('h2');
    heading.id = 'new-year-film-heading';
    heading.textContent = 'Песни из новогодних фильмов';
    const close = document.createElement('button');
    close.type = 'button';
    close.textContent = 'Закрыть';
    close.className = 'new-year-film-close';

    const choose = document.createElement('select');
    choose.className = 'new-year-track';
    choose.setAttribute('aria-label', 'Песня из фильма');
    for (const clip of clips) choose.add(new Option(clip.title, clip.id));
    const player = document.createElement('div');
    player.className = 'new-year-film-player';
    const source = document.createElement('a');
    source.target = '_blank';
    source.rel = 'noopener noreferrer';

    function showClip() {
      const current = clips.find(clip => clip.id === choose.value);
      const frame = document.createElement('iframe');
      frame.title = current.title;
      frame.src = 'https://www.youtube-nocookie.com/embed/' + current.id;
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.allow = 'encrypted-media; picture-in-picture; fullscreen';
      frame.allowFullscreen = true;
      player.replaceChildren(frame);
      source.textContent = 'Открыть на YouTube · ' + current.source;
      source.href = 'https://www.youtube.com/watch?v=' + current.id;
    }

    open.addEventListener('click', () => {
      music.pause();
      try { sessionStorage.setItem(musicPreference, 'false'); } catch {}
      dialog.showModal();
      showClip();
    });
    close.addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => player.replaceChildren());
    choose.addEventListener('change', showClip);
    dialog.append(heading, close, choose, player, source);
    document.body.append(dialog);
    return open;
  }

  function addMusicControl() {
    music = document.createElement('audio');
    music.id = 'new-year-music';
    const select = document.createElement('select');
    select.className = 'new-year-track';
    select.setAttribute('aria-label', 'Новогодняя мелодия');
    for (const [id, track] of Object.entries(tracks)) select.add(new Option(track.title, id));
    try {
      const saved = sessionStorage.getItem(trackPreference);
      if (Object.hasOwn(tracks, saved)) select.value = saved;
    } catch {}
    currentTrack = tracks[select.value];
    music.src = new URL(currentTrack.file, assetBase).href;
    music.preload = 'none';
    music.loop = true;
    music.volume = .6;
    music.hidden = true;
    musicButton = document.createElement('button');
    musicButton.type = 'button';
    musicButton.className = 'new-year-music-toggle';
    setMusicPlaying(false);

    for (const event of ['playing', 'waiting', 'pause', 'error']) {
      music.addEventListener(event, () => {
        setMusicPlaying(event === 'playing');
      });
    }
    musicButton.addEventListener('click', () => {
      const enable = music.paused;
      try { sessionStorage.setItem(musicPreference, String(enable)); } catch {}
      if (enable) playMusic();
      else music.pause();
    });
    select.addEventListener('change', () => {
      const resume = !music.paused;
      music.pause();
      setMusicPlaying(false);
      currentTrack = tracks[select.value];
      music.src = new URL(currentTrack.file, assetBase).href;
      try { sessionStorage.setItem(trackPreference, select.value); } catch {}
      if (resume) playMusic();
    });
    const credit = document.createElement('details');
    credit.className = 'new-year-music-credit';
    const creditLabel = document.createElement('summary');
    creditLabel.textContent = 'О музыке';
    const creditText = document.createElement('p');
    const source = document.createElement('a');
    source.href = 'https://www.incompetech.com/music/royalty-free/index.html?isrc=USUAN1100625';
    source.textContent = 'Кевин Маклауд (Incompetech)';
    const jingleSource = document.createElement('a');
    jingleSource.href = 'https://commons.wikimedia.org/wiki/File:Jingle_Bells_(ISRC_USUAN1100187).mp3';
    jingleSource.textContent = 'Кевин Маклауд (Incompetech)';
    const license = document.createElement('a');
    license.href = 'https://creativecommons.org/licenses/by/4.0/';
    license.textContent = 'CC BY 4.0';
    const flowersSource = document.createElement('a');
    flowersSource.href = 'https://commons.wikimedia.org/wiki/File:Waltz_of_the_Flowers_-_Concert_Band_-_United_States_Air_Force_Band.mp3';
    flowersSource.textContent = 'Концертный оркестр ВВС США';
    const trepakSource = document.createElement('a');
    trepakSource.href = 'https://www.youtube.com/watch?v=CcHo03GzMN8';
    trepakSource.textContent = 'Lud and Schlatts Musical Emporium';
    const attribution3License = document.createElement('a');
    attribution3License.href = 'https://creativecommons.org/licenses/by/3.0/';
    attribution3License.textContent = 'CC BY 3.0';
    for (const link of [source, jingleSource, license, flowersSource, trepakSource, attribution3License]) {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    }
    creditText.append('П. И. Чайковский, «Танец феи Драже». Аранжировка и запись: ',
      source, '. Лицензия ', license, '.');
    creditText.append(document.createElement('br'), document.createElement('br'),
      'Джеймс Пьерпонт, «Jingle Bells». Аранжировка и запись: ', jingleSource,
      '. Лицензия ', attribution3License.cloneNode(true), '.');
    const nutcrackerCredit = document.createElement('p');
    nutcrackerCredit.append('П. И. Чайковский, «Вальс цветов» из «Щелкунчика». Аранжировка Лоуренса Одома. Исполнение: ',
      flowersSource, '. Запись опубликована в разделе общественного достояния.',
      document.createElement('br'), document.createElement('br'),
      'П. И. Чайковский, «Трепак» из «Щелкунчика». Дирижёр Филип Милман. Запись ',
      trepakSource, '. Лицензия ', attribution3License, '. Версия MP3 с Wikimedia Commons.');
    const credits = document.createElement('div');
    credits.className = 'new-year-credit-panel';
    credits.append(creditText, nutcrackerCredit);
    credit.append(creditLabel, credits);
    musicControls = document.createElement('div');
    musicControls.className = 'new-year-music-controls';
    musicControls.hidden = true;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const snowPreference = 'lilimath-holiday-snow-motion';
    let preference;
    try {
      preference = localStorage.getItem(snowPreference) ??
        (sessionStorage.getItem(snowPreference) === 'true' ? 'true' : null);
    } catch {}
    const snowMotionEnabled = () => preference == null ? !reducedMotion.matches : preference === 'true';

    const snowButton = document.createElement('button');
    snowButton.type = 'button';
    snowButton.className = 'new-year-snow-toggle';

    function updateSnowMotion() {
      const enabled = snowMotionEnabled();
      snowButton.textContent = enabled ? 'Остановить снег' : 'Включить снегопад';
      snow.classList.toggle('snow-motion-enabled', enabled);
      snow.classList.toggle('snow-motion-paused', !enabled);
    }

    snowButton.addEventListener('click', () => {
      preference = String(!snowMotionEnabled());
      try { localStorage.setItem(snowPreference, preference); } catch {}
      updateSnowMotion();
    });
    reducedMotion.addEventListener('change', updateSnowMotion);
    updateSnowMotion();

    musicControls.append(musicButton, select, credit);
    if (document.body.hasAttribute('data-film-music')) musicControls.append(addFilmMusic());
    musicControls.append(snowButton);
    document.body.append(music);
    (document.querySelector('[data-new-year-music-slot]') ?? document.body).append(musicControls);
  }

  function createSnowMask() {
    const namespace = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(namespace, 'svg');
    svg.setAttribute('class', 'new-year-snow-mask');
    svg.setAttribute('width', '0');
    svg.setAttribute('height', '0');
    svg.setAttribute('aria-hidden', 'true');
    snowMask = document.createElementNS(namespace, 'mask');
    snowMask.setAttribute('id', 'new-year-snow-mask');
    snowMask.setAttribute('maskUnits', 'userSpaceOnUse');
    snowMask.setAttribute('x', '0');
    snowMask.setAttribute('y', '0');
    visibleArea = document.createElementNS(namespace, 'rect');
    visibleArea.setAttribute('fill', 'white');
    protectedAreas = document.createElementNS(namespace, 'path');
    protectedAreas.setAttribute('fill', 'black');
    snowMask.append(visibleArea, protectedAreas);
    svg.append(snowMask);
    return svg;
  }


  function updateSnow(width, height) {
    const fallDistance = height + 38;
    if (Number(snowMask.getAttribute('width')) !== width ||
        Number(snowMask.getAttribute('height')) !== height) {
      for (const shape of [snowMask, visibleArea]) {
        shape.setAttribute('width', width);
        shape.setAttribute('height', height);
      }
      snow.style.setProperty('--fall-distance', `${fallDistance}px`);
    }
    const lanes = Math.max(1, Math.min(14, Math.floor(width / 138)));
    const flakesPerLane = Math.max(1, Math.min(8, Math.floor(fallDistance / 172)));
    const baseFlakes = lanes * flakesPerLane;
    const extraFlakes = baseFlakes >= 8 ? Math.max(1, Math.round(baseFlakes / 18)) : 0;
    const layout = `${lanes}:${flakesPerLane}`;
    if (snow.dataset.layout === layout) return;
    snow.dataset.layout = layout;

    const flakes = document.createDocumentFragment();
    for (let lane = 0; lane < lanes; lane++) {
      const phase = Math.random();
      const extraInLane = Math.round((lane + 1) * extraFlakes / lanes)
        - Math.round(lane * extraFlakes / lanes);
      const laneFlakes = flakesPerLane + extraInLane;
      for (let row = 0; row < laneFlakes; row++) {
        const flake = document.createElement('span');
        const stagger = 0.72 * (Math.random() - 0.5);
        const progress = (phase + (row + 0.5 + stagger) / laneFlakes) % 1;
        const horizontalOffset = 0.8 * (Math.random() - 0.5);
        const depth = Math.random() ** 1.5;
        const duration = fallDistance / (9 + depth * 23 + Math.random() * 6);
        const shimmerDuration = 3 + Math.random() * 5;
        flake.style.setProperty('--x', `${100 * (lane + 0.5 + horizontalOffset) / lanes}%`);
        flake.style.setProperty('--y', `${100 * progress}%`);
        flake.style.setProperty('--size', `${14 + depth * 20}px`);
        flake.style.setProperty('--flake-opacity', 0.65 + depth * 0.29);
        flake.style.setProperty('--turn', `${Math.round(Math.random() * 60)}deg`);
        flake.style.setProperty('--duration', `${duration}s`);
        flake.style.setProperty('--delay', `${-progress * duration}s`);
        flake.style.setProperty('--drift', `${(Math.random() - 0.5) * (22 + depth * 36)}px`);
        flake.style.setProperty('--shimmer-duration', `${shimmerDuration}s`);
        flake.style.setProperty('--shimmer-delay', `${-Math.random() * shimmerDuration}s`);
        flakes.append(flake);
      }
    }
    snow.replaceChildren(flakes);
  }

  function updateCoverage() {
    frame = undefined;
    if (decoration.hidden) return;
    const {clientWidth: width, clientHeight: height} = decoration;
    const backdropPanel = document.querySelector('[data-new-year-panel]')?.getBoundingClientRect();
    let leftmost = backdropPanel?.left ?? width / 2;
    let rightmost = backdropPanel?.right ?? width / 2;

    const holes = [];
    function accept(box, protectFromSnow, affectsBackdrop = true) {
      if (!box.width || !box.height || box.right <= 0 || box.bottom <= 0 ||
          box.left >= width || box.top >= height) return;
      if (!backdropPanel && affectsBackdrop) {
        leftmost = Math.min(leftmost, box.left);
        rightmost = Math.max(rightmost, box.right);
      }
      if (!protectFromSnow) return;
      const left = Math.max(0, Math.floor(box.left - 10));
      const right = Math.min(width, Math.ceil(box.right + 10));
      const top = Math.max(0, Math.floor(box.top - 7));
      const bottom = Math.min(height, Math.ceil(box.bottom + 7));
      holes.push(`M${left} ${top}H${right}V${bottom}H${left}Z`);
    }

    for (const element of document.body.querySelectorAll(backgroundContent)) {
      accept(element.getBoundingClientRect(), element.matches(snowProtected), !musicControls?.contains(element));
    }

    // Include text in plain containers, not just the common text tags.
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (node.parentElement.closest('script, style, noscript, template, .new-year-decoration, .new-year-snowflakes') || !node.nodeValue.trim()) continue;
      range.selectNodeContents(node);
      for (const box of range.getClientRects()) accept(box, true, !musicControls?.contains(node.parentElement));
    }

    const left = Math.max(0, Math.floor(leftmost - clearance));
    const right = Math.min(width, Math.ceil(rightmost + clearance));
    decoration.style.setProperty('--art-left', `${left}px`);
    decoration.style.setProperty('--art-right', `${right}px`);
    const path = holes.join('');
    if (protectedAreas.getAttribute('d') !== path) protectedAreas.setAttribute('d', path);
    updateSnow(width, height);
  }

  function requestCoverage() {
    if (!decoration.hidden && frame === undefined) {
      frame = requestAnimationFrame(updateCoverage);
    }
  }

  function setTheme(active) {
    document.documentElement.classList.toggle('new-year', active);
    const winterImage = document.getElementById('new-year-mascots');
    if (winterImage) {
      winterImage.media = active ? 'all' : 'not all';
      const fallbackImage = winterImage.parentElement.querySelector('img');
      if (fallbackImage && winterImage.dataset.alt) {
        const defaultAlt = fallbackImage.dataset.defaultAlt ?? fallbackImage.alt;
        fallbackImage.dataset.defaultAlt = defaultAlt;
        fallbackImage.alt = active ? winterImage.dataset.alt : defaultAlt;
      }
    }

    if (active && !decoration) {
      const stylesheet = document.createElement('link');
      stylesheet.rel = 'stylesheet';
      stylesheet.href = stylesheetUrl.href;
      stylesheet.addEventListener('load', () => {
        stylesReady = true;
        updateSeason();
      }, {once: true});
      document.head.append(stylesheet);

      decoration = document.createElement('div');
      decoration.className = 'new-year-decoration';
      decoration.setAttribute('aria-hidden', 'true');
      decoration.inert = true;
      garland = document.createElement('div');
      garland.className = 'new-year-garland';
      garland.setAttribute('aria-hidden', 'true');
      garland.inert = true;
      snow = document.createElement('div');
      snow.className = 'new-year-snowflakes';
      snow.setAttribute('aria-hidden', 'true');
      snow.inert = true;
      decoration.hidden = garland.hidden = snow.hidden = true;
      document.body.append(decoration, garland, snow, createSnowMask());
      if (window.top === window) addMusicControl();
      window.addEventListener('scroll', requestCoverage, {passive: true, capture: true});
      window.addEventListener('resize', requestCoverage, {passive: true});
      document.addEventListener('load', requestCoverage, true);
      document.fonts?.ready.then(requestCoverage);
      new ResizeObserver(requestCoverage).observe(document.body);
      new MutationObserver(requestCoverage).observe(document.body, {
        attributeFilter: ['class', 'hidden', 'open', 'aria-hidden'],
        childList: true,
        characterData: true,
        subtree: true
      });
    }

    if (decoration) decoration.hidden = garland.hidden = snow.hidden = !active || !stylesReady;
    if (musicControls) {
      const showMusic = active && stylesReady;
      const wasHidden = musicControls.hidden;
      musicControls.hidden = !showMusic;
      if (!showMusic) {
        music.pause();
        document.querySelector('.new-year-film-dialog[open]')?.close();
      }
      else if (wasHidden) {
        let enabled;
        try { enabled = sessionStorage.getItem(musicPreference) === 'true'; } catch {}
        if (enabled) playMusic();
      }
    }
    if (active && stylesReady) requestCoverage();
  }

  function updateSeason() {
    clearTimeout(timer);
    const now = Date.now();
    setTheme(now < endsAt);
    if (now < endsAt) {
      timer = setTimeout(updateSeason, Math.min(endsAt - now, 2_147_483_647));
    }
  }

  updateSeason();
  document.addEventListener('visibilitychange', updateSeason);
  window.addEventListener('pageshow', updateSeason);
})();
