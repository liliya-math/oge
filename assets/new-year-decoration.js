(() => {
  // Новогодний сезон 2026–2027, время Самары (UTC+4).
  const endsAt = Date.parse('2027-01-11T00:00:00+04:00');
  const stylesheetUrl = new URL('new-year-decoration.css?v=20261201-snow-control', document.currentScript.src);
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
  const tracks = {
    tchaikovsky: {title: 'Танец феи Драже', file: 'new-year-music.mp3?v=20261126-35', attacks: noteAttacks},
    flowers: {
      title: 'Вальс цветов',
      file: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/2/2d/Pyotr_Ilyich_Tchaikovsky_Valzer_dei_fiori.ogg/Pyotr_Ilyich_Tchaikovsky_Valzer_dei_fiori.ogg.mp3',
      attacks: [
        2, 100, 150, 258, 301, 551, 595, 642, 687, 786, 829, 1011, 1080, 1125, 1166,
        1209, 1295, 1424, 1466, 1553, 1681, 2332, 2441, 2525, 2549, 2602, 2627, 2771, 2843, 2891,
        2939, 2987, 3035, 3059, 3083, 3131, 3170, 3196, 3224, 3268, 3299, 3328, 3357, 3384, 3410,
        3436, 3460, 3508, 3532, 3580, 3628, 3688, 3724, 4049, 4080, 4103, 4141, 4380, 4414, 5767,
        6169, 6664, 6757, 6805, 6837, 6913, 6945, 6976, 7268, 7668, 8224, 8468, 8545, 8652, 8714,
        8745, 8806, 8837, 8888, 8930, 8961, 8991, 9021, 9083, 9113, 9175, 9206, 9268, 9299, 9330,
        9360, 9390, 9453, 9483, 9546, 9575, 9637, 9668, 9701, 9730, 9759, 9822, 9852, 9914, 9944,
        10006, 10037, 10129, 10191, 10222, 10283, 10314, 10365, 10408, 10439, 10468, 10498, 10560, 10590, 10652,
        10683, 10745, 10776, 10807, 10837, 10867, 10930, 10960, 11023, 11052, 11114, 11145, 11178, 11206, 11236,
        11268, 11328, 11361, 11391, 11422, 11454, 11483, 11514, 11699, 12099, 12392, 12530, 12579, 12654, 12684,
        12717, 12807, 12839, 12872, 13195, 13595, 13964, 14058, 14150, 14241, 14410, 14441, 14487, 14578, 14640,
        14671, 14732, 14763, 14825, 14856, 14889, 14917, 14947, 15010, 15040, 15101, 15132, 15194, 15225, 15258,
        15286, 15316, 15379, 15409, 15471, 15502, 15563, 15596, 15627, 15656, 15686, 15748, 15778, 15840, 15870,
        15933, 15963, 16055, 16118, 16148, 16209, 16240, 16302, 16333, 16358, 16394, 16424, 16486, 16517, 16578,
        16609, 16671, 16702, 16735, 16763, 16793, 16856, 16886, 16949, 16979, 17040, 17073, 17104, 17133, 17162,
        17194, 17224, 17254, 17287, 17319, 17348, 17409, 17440, 17760, 18314, 18543, 19325, 19521, 19879, 20108,
        20497, 20589, 20623, 20682, 20716, 20782, 20809, 21022, 21180, 21239, 21300, 21424, 21610, 21644, 21737,
        21981, 22107, 22167, 22267, 22293, 22352, 22386, 22414, 22445, 22538, 22665, 22849, 23035, 23187, 23221,
        23280, 23342, 23653, 23841, 24118, 24180, 24582, 24769, 24829, 24890, 24952, 25012, 25078, 25138, 25169,
        25616, 25647, 25677, 25707, 26016, 26046, 26076, 26108, 26163, 26231, 26369, 26632, 26829, 27029, 27093,
        27186, 27493, 27523, 27553, 27585, 27640, 27709, 27999, 28229, 28260, 28293, 28321, 28354, 28416, 28444,
        28521, 28569, 28632, 28662, 28723, 28754, 28816, 28847, 28880, 28908, 28938, 29000, 29031, 29092, 29123,
        29185, 29216, 29249, 29277, 29307, 29370, 29400, 29462, 29493, 29554, 29587, 29618, 29647, 29677, 29739,
        29769, 29831, 29861, 29924, 29954, 30046, 30108, 30139, 30200, 30231, 30293, 30324, 30349, 30385, 30415,
        30477, 30508, 30569, 30600, 30693, 30726, 30754, 30784, 30847, 30877, 30940, 30970, 31031, 31064, 31095,
        31124, 31152, 31185, 31216, 31247, 31277, 31310, 31339, 31368, 31400, 31431, 31490, 31524, 31554, 31583,
        31613, 31636, 31704, 31732, 31883, 31914, 31943, 31973, 32003, 32034, 32063, 32107, 32153, 32454, 32837,
        33012, 33201, 33295, 33326, 33372, 33453, 33513, 33577, 33636, 33697, 33727, 33757, 33788, 33817, 33848,
        33937, 33997, 34046, 34088, 34118, 34147, 34177, 34206, 34297, 34358, 34387, 34476, 34506, 34536, 34597,
        34626, 34656, 34686, 34716, 34746, 34809, 34837, 34867, 34898, 34929, 34957, 34986, 35017, 35046, 35076,
        35166, 35196, 35228, 35258, 35288, 35317, 35347, 35376, 35493, 35552, 35612, 35671, 35729, 35788, 35845,
        35902, 35930, 35959, 35987, 36015, 36043, 36070, 36097, 36125, 36154, 36185, 36210, 36237, 36266, 36294,
        36321, 36350, 36378, 36405, 36447, 36476, 36518, 36545, 36571, 36602, 36631, 36660, 36688, 36716, 36744,
        36774, 36856, 36912, 36965, 37020, 37074, 37127, 37179, 37231, 37256, 37307, 37356, 37382, 37406, 37456,
        37506, 37532, 37556, 37581, 37607, 37631, 37656, 37682, 37706, 37731, 37757, 37781, 37806, 37831, 37858,
        37888, 37924, 37969, 38011, 38057, 38088, 38113, 38138,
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
    waltz: {title: 'Зимний вальс', file: 'new-year-winter-waltz.mp3', attacks: [0, 65, 130, 196, 261, 326, 391, 457, 522, 587, 652, 717, 783, 848, 913, 978, 1043, 1109, 1174, 1239, 1304, 1370, 1435, 1500, 1565, 1630, 1696, 1761, 1826, 1891, 1957, 2022, 2087, 2152, 2217, 2283, 2348, 2413, 2478, 2543, 2609, 2674, 2739, 2804, 2870, 2935]},
    bells: {title: 'Снежные колокольчики', file: 'new-year-snow-bells.mp3', attacks: [0, 54, 107, 161, 214, 268, 321, 375, 429, 482, 536, 589, 643, 696, 750, 804, 857, 911, 964, 1018, 1071, 1125, 1179, 1232, 1286, 1339, 1393, 1446, 1500, 1554, 1607, 1661, 1714, 1768, 1821, 1875, 1929, 1982, 2036, 2089, 2143, 2196, 2250, 2304, 2357, 2411, 2464, 2518, 2571, 2625, 2679, 2732, 2786, 2839, 2893, 2946, 3000, 3054, 3107, 3161, 3214]},
    jingle: {
      title: 'Jingle Bells (Calm)',
      file: 'new-year-jingle-bells-calm.mp3',
      attacks: [
        68, 124, 179, 230, 290, 449, 508, 559, 615, 666, 722, 942, 999, 1025, 1055,
        1110, 1172, 1305, 1383, 1439, 1492, 1518, 1545, 1599, 1835, 1948, 2057, 2167, 2273, 2382,
        2493, 2606, 2728, 2760, 2794, 2832, 2939, 3050, 3162, 3299, 3395, 3688, 3903, 4009, 4123,
        4165, 4223, 4329, 4436, 4486, 4542, 4595, 4645, 4679, 4705, 4733, 4759, 4785, 4812, 4868,
        4931, 4959, 4989, 5036, 5095, 5150, 5206, 5320, 5438, 5483, 5550, 5592, 5658, 5771, 5875,
        5908, 5987, 6070, 6211, 6267, 6322, 6350, 6381, 6431, 6464, 6515, 6548, 6595, 6649, 6711,
        6830, 6917, 7008, 7122, 7254, 7307, 7401, 7447, 7489, 7578, 7621, 7653, 7699, 7834, 7921,
        7956, 8037, 8240, 8308, 8351, 8393, 8474, 8519, 8653, 8692, 8772, 8821, 8861, 8997, 9037,
        9162, 9207, 9292, 9338, 9382, 9424, 9465, 9510, 9555, 9598, 9629, 9669, 9734, 9766, 9945,
        10062, 10106, 10156, 10199, 10251, 10298, 10345, 10439, 10466, 10534, 10599, 10629, 10726, 10776, 10827,
        10861, 10919, 10946, 11011, 11055, 11100, 11144, 11189, 11230, 11266, 11320, 11356, 11430, 11465, 11559,
        11596, 11654, 11745, 11797, 11847, 11944, 11995, 12047, 12115, 12142, 12247, 12291, 12333, 12396, 12444,
        12469, 12495, 12547, 12594, 12643, 12697, 12752, 12806, 12869, 12923, 12980, 13005, 13102, 13164, 13230,
        13283, 13456,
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
    jingleSource.href = 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100188';
    jingleSource.textContent = 'Кевин Маклауд (Incompetech)';
    const license = document.createElement('a');
    license.href = 'https://creativecommons.org/licenses/by/4.0/';
    license.textContent = 'CC BY 4.0';
    const flowersSource = document.createElement('a');
    flowersSource.href = 'https://commons.wikimedia.org/wiki/File:Pyotr_Ilyich_Tchaikovsky_Valzer_dei_fiori.ogg';
    flowersSource.textContent = 'Pracchia-78 (Wikimedia Commons)';
    const trepakSource = document.createElement('a');
    trepakSource.href = 'https://www.youtube.com/watch?v=CcHo03GzMN8';
    trepakSource.textContent = 'Lud and Schlatts Musical Emporium';
    const trepakLicense = document.createElement('a');
    trepakLicense.href = 'https://creativecommons.org/licenses/by/3.0/';
    trepakLicense.textContent = 'CC BY 3.0';
    for (const link of [source, jingleSource, license, flowersSource, trepakSource, trepakLicense]) {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    }
    creditText.append('П. И. Чайковский, «Танец феи Драже». Аранжировка и запись: ',
      source, '. Лицензия ', license, '. «Зимний вальс» и «Снежные колокольчики» — оригинальные инструментальные мелодии для сайта.');
    creditText.append(document.createElement('br'), document.createElement('br'),
      '«Jingle Bells (Calm)». Аранжировка и запись: ', jingleSource,
      '. Лицензия ', license.cloneNode(true), '. MP3 перекодирован для сайта.');
    const nutcrackerCredit = document.createElement('p');
    nutcrackerCredit.append('П. И. Чайковский, «Вальс цветов» из «Щелкунчика». Запись ',
      flowersSource, ' передана автором в общественное достояние.',
      document.createElement('br'), document.createElement('br'),
      'П. И. Чайковский, «Трепак» из «Щелкунчика». Дирижёр Филип Милман. Запись ',
      trepakSource, '. Лицензия ', trepakLicense, '. Версия MP3 с Wikimedia Commons.');
    credit.append(creditLabel, creditText, nutcrackerCredit);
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

    musicControls.append(musicButton, select, credit, snowButton);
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
      if (!showMusic) music.pause();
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
