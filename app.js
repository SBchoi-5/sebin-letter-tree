(function () {
  // ---- 도트 그림: 글자 지도를 box-shadow 점으로 바꾼다 (그림 파일 없음) ----
  function shadow(rows, colors, px) {
    var out = [];
    rows.forEach(function (row, y) {
      for (var x = 0; x < row.length; x++) {
        var c = colors[row[x]];
        if (c) out.push(x * px + 'px ' + y * px + 'px 0 0 ' + c);
      }
    });
    return out.join(',');
  }

  var ICONS = {
    ball: {
      rows: ['....yy....', '....yy....', '...bbbb...', '..bwbbbb..', '.bwbbbbbb.', '.bwbbbbbb.', '.bbbbbbdb.', '.bbbbbbdb.', '..bbbbdd..', '...bbdd...'],
      colors: { y: '#f2c24b', b: '#5b9be8', w: '#cfe4ff', d: '#3b6fb5' }
    },
    star: {
      rows: ['....yy....', '....yy....', '...yyyy...', 'yyyyyyyyyy', '.yyywwyyy.', '..yyyyyy..', '..yyyyyy..', '.yyyy.yyy.', '.yy....yy.', '..........'],
      colors: { y: '#f2c24b', w: '#fff0b0' }
    },
    sock: {
      rows: ['.wwwwww...', '.wwwwww...', '.rrrrrr...', '.rrrrrr...', '.rrrrrr...', '.rrrrrr...', '.rrrrrrrr.', '.rrrrrrrrr', '.rrwwrrrrr', '..rrrrrrr.'],
      colors: { w: '#fff', r: '#d24a40' }
    },
    gift: {
      rows: ['..rr..rr..', '...rrrr...', 'gggg..gggg', 'gggg..gggg', 'rrrrrrrrrr', 'gggg..gggg', 'gggg..gggg', 'gggg..gggg', 'gggg..gggg', 'gggg..gggg'],
      colors: { g: '#4aa66e', r: '#d34a43' }
    }
  };
  var KINDS = ['ball', 'star', 'sock', 'gift'];

  function icon(kind) {
    var d = document.createElement('div');
    d.className = 'ic';
    d.style.boxShadow = shadow(ICONS[kind].rows, ICONS[kind].colors, 4);
    return d;
  }

  // ---- 트리 (풍성한 5단 + 금빛 가랜드 + 반짝이는 전구 + 공 장식) ----
  var P = 8, W = 41, TREE_X = 16;
  function hash(x, y) { return (Math.imul(x + 31, 73856093) ^ Math.imul(y + 17, 19349663)) >>> 0; }

  function layer(cls) {
    var d = document.createElement('div');
    d.className = cls;
    document.getElementById('tree-wrap').appendChild(d);
    return d;
  }

  function drawTree() {
    var wrap = document.getElementById('tree-wrap');
    var grid = [], starts = [3, 9, 15, 21, 27], tierTop = [];

    // 1) 가지: 5단, 들쭉날쭉한 가장자리, 명암
    starts.forEach(function (st) {
      tierTop.push(grid.length);
      for (var i = 0; i < 8; i++) {
        var w = st + i * 2, pad = (W - w) / 2, row = [], y = grid.length;
        for (var x = 0; x < W; x++) {
          if (x < pad || x >= pad + w) { row.push('.'); continue; }
          var edge = Math.min(x - pad, pad + w - 1 - x), hv = hash(x, y) % 10;
          var c = hv < 5 ? 'g' : hv < 8 ? 'd' : 'l';
          if (edge === 0 && hv < 4) c = '.';
          else if (i === 7) c = hv < 7 ? 'd' : 'g';
          else if (x < W / 2 && hv > 6) c = 'l';
          row.push(c);
        }
        grid.push(row);
      }
    });

    // 2) 금빛 가랜드 (단마다 축 늘어진 곡선)
    tierTop.forEach(function (y0) {
      var mid = grid[y0 + 4], xl = mid.indexOf('.') === 0 ? mid.findIndex(function (c) { return c !== '.'; }) : 0, xr = W - 1;
      while (xr > 0 && mid[xr] === '.') xr--;
      for (var x = xl; x <= xr; x++) {
        var t = (x - xl) / Math.max(1, xr - xl);
        var y = y0 + 2 + Math.round(2 * Math.sin(t * Math.PI));
        if (grid[y][x] !== '.') grid[y][x] = x % 3 === 0 ? 'H' : 'G';
      }
    });

    // 3) 빨강 · 은색 공
    function ballOk(x, y) {
      for (var dy = 0; dy < 3; dy++) for (var dx = 0; dx < 3; dx++) {
        var r = grid[y + dy]; if (!r || 'gdl'.indexOf(r[x + dx] || '.') < 0) return false;
      }
      return true;
    }
    var BALL = [[0, 1, 1], [1, 1, 2], [1, 2, 2]];
    var SET = { red: ['1', '2', '3'], silver: ['4', '5', '6'] }; // 하이라이트 / 본색 / 그림자
    var n = 0;
    tierTop.forEach(function (y0, ti) {
      [0, 5].forEach(function (off, ri) {
        var y = y0 + off, r = grid[y + 1];
        var xl = r.findIndex(function (c) { return c !== '.'; }), xr = W - 1;
        while (xr > 0 && r[xr] === '.') xr--;
        (ri ? [0.1, 0.4, 0.7, 0.95] : [0.25, 0.55, 0.85]).forEach(function (f) {
          var x = xl + Math.round((xr - xl - 2) * f);
          if (!ballOk(x, y)) return;
          var set = SET[(n++ + ti) % 3 === 1 ? 'silver' : 'red'];
          for (var dy = 0; dy < 3; dy++) for (var dx = 0; dx < 3; dx++) grid[y + dy][x + dx] = set[BALL[dy][dx]];
          if (grid[y - 1] && 'gdl'.indexOf(grid[y - 1][x + 1]) >= 0) grid[y - 1][x + 1] = 'H';
        });
      });
    });

    // 4) 전구 위치 (두 겹으로 나눠 번갈아 반짝)
    var lightsA = [], lightsB = [];
    grid.forEach(function (r, y) {
      r.forEach(function (c, x) {
        if ('gdl'.indexOf(c) >= 0 && hash(x * 3, y * 7) % 9 === 0) ((x + y) % 2 ? lightsA : lightsB).push([x, y]);
      });
    });

    // 5) 둥치
    for (var k = 0; k < 3; k++) {
      var tr = [];
      for (var x = 0; x < W; x++) tr.push(x >= 17 && x <= 23 ? (x < 20 ? 't' : 'T') : '.');
      grid.push(tr);
    }

    var tree = document.getElementById('tree');
    tree.style.cssText = 'left:' + TREE_X + 'px;width:' + P + 'px;height:' + P + 'px;';
    tree.style.boxShadow = shadow(grid.map(function (r) { return r.join(''); }), {
      g: '#2f7d4a', d: '#1d5a37', l: '#4fa365', G: '#e6c46a', H: '#fff0a8',
      t: '#4b2f1c', T: '#6a4326',
      '1': '#ff9a9a', '2': '#cf2d45', '3': '#8d1428',
      '4': '#ffffff', '5': '#d8dce6', '6': '#9aa4b8'
    }, P);

    function lights(list, cls) {
      var d = layer('lights ' + cls);
      d.style.cssText = 'left:' + TREE_X + 'px;width:' + P + 'px;height:' + P + 'px;';
      d.style.boxShadow = list.map(function (p) { return (p[0] * P) + 'px ' + (p[1] * P) + 'px 0 0 #fff1b8'; }).join(',');
    }
    lights(lightsA, 'la');
    lights(lightsB, 'lb');

    // 6) 바닥 그림자 + 선물 더미 (크라프트지 · 은색 물방울 포장 + 빨간 리본)
    layer('floor');
    var gifts = [
      { x: 58,  y: 322, w: 50, h: 42, k: 'dots' },
      { x: 150, y: 334, w: 66, h: 60, k: 'kraft' },
      { x: 262, y: 346, w: 76, h: 68, k: 'kraft' },
      { x: 18,  y: 352, w: 80, h: 62, k: 'kraft' },
      { x: 96,  y: 376, w: 56, h: 44, k: 'dots' },
      { x: 206, y: 372, w: 60, h: 48, k: 'dots' }
    ];
    gifts.forEach(function (g) {
      var e = layer('gift ' + g.k);
      e.style.cssText = 'left:' + g.x + 'px;top:' + g.y + 'px;width:' + g.w + 'px;height:' + g.h + 'px;';
      var bow = document.createElement('div');
      bow.className = 'bow';
      bow.style.left = (g.w / 2 - 10) + 'px';
      bow.style.boxShadow = shadow(['11.11', '11111', '.111.'], { '1': '#d9334a' }, 4);
      e.appendChild(bow);
    });

    // 7) 꼭대기 별
    var top = layer('topstar');
    top.style.boxShadow = shadow([
      '....Y....', '....Y....', '...YYY...', 'YYYYYYYYY', '.YYYYYYY.', '..YYYYY..', '.YYY.YYY.', '.YY...YY.'
    ], { Y: '#ffd66b' }, 6);
  }

  // ---- 하늘 ----
  function drawSky() {
    var sky = document.getElementById('sky'), i, d;
    for (i = 0; i < 50; i++) {
      d = document.createElement('div'); d.className = 'star';
      var s = Math.random() < .2 ? 4 : 2;
      d.style.cssText = 'left:' + Math.random() * 100 + '%;top:' + Math.random() * 90 + '%;width:' + s + 'px;height:' + s + 'px;animation-delay:' + Math.random() * 3 + 's';
      sky.appendChild(d);
    }
    for (i = 0; i < 40; i++) {
      d = document.createElement('div'); d.className = 'flake';
      d.style.cssText = 'left:' + Math.random() * 100 + '%;top:-10px;width:4px;height:4px;animation-duration:' + (8 + Math.random() * 10) + 's;animation-delay:-' + Math.random() * 15 + 's';
      sky.appendChild(d);
    }
    document.getElementById('moon').style.boxShadow = shadow([
      '......yyyy..', '.....yyyyy..', '....yyyyy...', '....yyyy....', '...yyyyy....', '...yyyyy....', '...yyyyy....', '...yyyyyy...', '....yyyyyyyy', '....yyyyyyyy', '.....yyyyyyy', '......yyyyy.'
    ], { y: '#f6e7a0' }, 5).replace(/ 0 0 /g, ' 0 0 ');
    document.getElementById('moon').style.width = document.getElementById('moon').style.height = '5px';
  }

  // ---- 저장: Supabase (읽기 · 쓰기만 열려 있고, 고치기 · 지우기는 DB가 막는다) ----
  var API = 'https://wmsllvyoibyzksbpyioc.supabase.co/rest/v1/letters';
  var HEAD = {
    apikey: 'sb_publishable_KuKV-zqeQBuOjrWulAMYBw_rYvhQQ82',
    Authorization: 'Bearer sb_publishable_KuKV-zqeQBuOjrWulAMYBw_rYvhQQ82'
  };
  var letters = [];
  function setErr(t) { document.getElementById('err').textContent = t || ''; }
  function fetchLetters() {
    return fetch(API + '?select=id,name,msg,kind&order=id.asc&limit=300', { headers: HEAD })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (a) { letters = a; render(); setErr(''); })
      .catch(function () { setErr('편지를 불러오지 못했어요. 잠시 뒤 다시 열어 주세요.'); });
  }
  function sendLetter(l) {
    return fetch(API, {
      method: 'POST',
      headers: Object.assign({ 'Content-Type': 'application/json', Prefer: 'return=minimal' }, HEAD),
      body: JSON.stringify(l)
    }).then(function (r) { if (!r.ok) throw new Error(r.status); });
  }

  // ---- 장식 배치 ----
  var SLOTS = [[50, 15], [38, 31], [62, 28], [50, 40], [30, 52], [70, 52], [45, 58], [58, 62], [24, 70], [76, 70], [38, 74], [62, 76], [50, 70], [18, 78], [82, 78]];
  function slot(i) {
    var s = SLOTS[i % SLOTS.length], lap = Math.floor(i / SLOTS.length);
    var x = s[0] + (lap ? ((i * 7) % 9) - 4 : 0), y = s[1] + (lap ? ((i * 5) % 7) - 3 : 0);
    return [x, y];
  }
  function render() {
    var list = letters, box = document.getElementById('decor');
    box.innerHTML = '';
    list.forEach(function (l, i) {
      var p = slot(i), b = document.createElement('button');
      b.type = 'button'; b.className = 'orn';
      b.style.left = p[0] + '%'; b.style.top = (p[1] * 3.6 - 20) + 'px';
      b.setAttribute('aria-label', l.name + '의 편지 열기');
      b.appendChild(icon(l.kind));
      var n = document.createElement('span'); n.className = 'nm'; n.textContent = l.name;
      b.appendChild(n);
      b.addEventListener('click', function () { openLetter(l); });
      box.appendChild(b);
    });
    document.getElementById('count').textContent = '편지 ' + list.length + '통';
  }

  // ---- 편지 열기 ----
  var modal = document.getElementById('modal');
  function openLetter(l) {
    modal.querySelector('.from').textContent = 'From. ' + l.name;
    modal.querySelector('.body').textContent = l.msg;
    modal.hidden = false;
    document.getElementById('close').focus();
  }
  function closeLetter() { modal.hidden = true; }
  document.getElementById('close').addEventListener('click', closeLetter);
  modal.addEventListener('click', function (e) { if (e.target === modal) closeLetter(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeLetter(); });

  // ---- 편지 달기 ----
  document.getElementById('form').addEventListener('submit', function (e) {
    e.preventDefault();
    var name = document.getElementById('name').value.trim();
    var msg = document.getElementById('msg').value.trim();
    if (!name || !msg) return;
    var form = this, btn = form.querySelector('button[type=submit]');
    btn.disabled = true; setErr('');
    sendLetter({ name: name, msg: msg, kind: KINDS[Math.floor(Math.random() * KINDS.length)] })
      .then(function () { form.reset(); return fetchLetters(); })
      .catch(function () { setErr('편지를 저장하지 못했어요. 다시 눌러 주세요.'); })
      .then(function () { btn.disabled = false; });
  });

  // 캐릭터(누끼 PNG)는 character.js 의 글자 덩어리를 이어 붙여 그린다
  var mascot = document.querySelector('.mascot');
  if (mascot && window.CHAR_B64) mascot.src = 'data:image/png;base64,' + window.CHAR_B64.join('');

  drawSky();
  drawTree();
  fetchLetters();
})();
