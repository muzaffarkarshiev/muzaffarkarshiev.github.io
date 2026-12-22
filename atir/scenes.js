// One animated 3D scene per lesson. A single renderer moves to the .fig slot nearest the middle of the screen.
if (window.THREE) try {
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const WINE = 0x3a0d22, RED = 0xd0341f, AMBER = 0xf2a100, ROSE = 0xe8506f, WHITE = 0xffffff, WOOD = 0x8c3b12;
  const R = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  R.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
  R.outputEncoding = THREE.sRGBEncoding;
  const cam = new THREE.PerspectiveCamera(30, 1, .1, 60);

  // Soft studio reflections
  const E = new THREE.Scene(); E.background = new THREE.Color(0x9c868d);
  [[4, 9, -7, 3, 3], [3, 8, 7, 1, 2], [9, 4, 0, 8, 1]].forEach(([w, h, x, y, z]) => {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 4, 4), side: THREE.DoubleSide }));
    p.position.set(x, y, z); p.lookAt(0, 0, 0); E.add(p);
  });
  const env = new THREE.PMREMGenerator(R).fromScene(E, .04).texture;

  const lin = c => new THREE.Color(c).convertSRGBToLinear();
  const mat = (color, o) => new THREE.MeshStandardMaterial(Object.assign({ color: lin(color), roughness: .32, metalness: 0, envMapIntensity: .55 }, o));
  const put = (g, geo, m, x = 0, y = 0, z = 0) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); g.add(q); return q; };
  const cyl = (r, h, n = 40, r2 = r) => new THREE.CylinderGeometry(r2, r, h, n);
  const slab = (w, h, d, r) => {
    const s = new THREE.Shape(), b = Math.min(.06, d / 3), W = w / 2 - b, H = h / 2 - b; r = Math.min(r, W, H);
    s.moveTo(-W + r, -H); s.lineTo(W - r, -H); s.quadraticCurveTo(W, -H, W, -H + r); s.lineTo(W, H - r); s.quadraticCurveTo(W, H, W - r, H);
    s.lineTo(-W + r, H); s.quadraticCurveTo(-W, H, -W, H - r); s.lineTo(-W, -H + r); s.quadraticCurveTo(-W, -H, -W + r, -H);
    const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 4, curveSegments: 10 });
    g.center(); return g;
  };
  const clamp = x => Math.max(0, Math.min(1, x)), ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const pop = x => { x = clamp(x); return x === 0 ? .001 : 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2; };
  const gold = () => mat(0xe0a94a, { metalness: 1, roughness: .25, envMapIntensity: 1 });
  const bottle = color => {
    const g = new THREE.Group();
    put(g, slab(1.05, 1.15, .42, .16), mat(color, { transparent: true, opacity: .95, roughness: .12 }), 0, -.1);
    const glass = put(g, slab(1.3, 1.55, .6, .22), mat(WHITE, { transparent: true, opacity: .28, roughness: .05, depthWrite: false, envMapIntensity: 1.4 }));
    glass.renderOrder = 3;
    put(g, slab(.62, .5, .05, .03), mat(WHITE), 0, -.12, .33);
    put(g, cyl(.2, .16), gold(), 0, .85); put(g, cyl(.27, .5), mat(WINE, { roughness: .2 }), 0, 1.17);
    return g;
  };

  // Each builder fills g and returns tick(t): t is seconds
  const build = [
    g => { // Stock and price: bottles in three sizes, coins stacking up
      const b = [[ROSE, -2.35, 1.15], [AMBER, -.95, .85], [WOOD, .1, .6]].map(([c, x, s]) => { const o = bottle(c); o.scale.setScalar(s); o.position.set(x, -1.2 + .78 * s, 0); g.add(o); return o; });
      const coins = [];
      [[1.3, 4], [2.15, 7], [3, 11]].forEach(([x, n]) => { for (let i = 0; i < n; i++) { const c = put(g, cyl(.38, .13), gold(), x, 0, 0); c.userData = { y: -1.13 + i * .15, d: coins.length * .11 }; coins.push(c); } });
      return t => {
        b.forEach((o, i) => o.rotation.y = Math.sin(t * .8 + i) * .5);
        const k = t % 7; coins.forEach(c => { const a = ease((k - c.userData.d) / .45), out = ease((k - 6.4) / .5); c.position.y = c.userData.y + (1 - a) * 3.6; c.scale.setScalar(Math.max(.001, Math.min(a * 4, 1) * (1 - out))); });
      };
    },
    g => { // Instagram: a phone whose nine posts appear
      const p = new THREE.Group(); g.add(p);
      put(p, slab(2.15, 3.9, .24, .3), mat(WINE, { roughness: .18 })); put(p, slab(1.95, 3.68, .06, .22), mat(WHITE, { roughness: .6 }), 0, 0, .12);
      const f = (geo, c, x, y) => put(p, geo, mat(c, { roughness: .5 }), x, y, .19), a = f(cyl(.27, .06), RED, -.6, 1.36); a.rotation.x = Math.PI / 2;
      f(slab(.95, .12, .04, .06), WINE, .3, 1.46); f(slab(.7, .09, .04, .04), 0xecc9d2, .18, 1.25);
      const tiles = []; for (let i = 0; i < 9; i++) tiles.push(f(slab(.55, .72, .12, .07), [ROSE, AMBER, WINE, AMBER, RED, ROSE, 0xf6b9c5, WOOD, AMBER][i], (i % 3 - 1) * .61, .55 - (i / 3 | 0) * .79));
      const hearts = [-1, 1].map(s => { const h = new THREE.Group(); [-1, 1].forEach(q => { const m = put(h, new THREE.SphereGeometry(.2, 20, 14), mat(RED), q * .14, .1); m.scale.set(1, 1, .6); }); const c = put(h, new THREE.ConeGeometry(.31, .45, 28), mat(RED), 0, -.17); c.rotation.x = Math.PI; c.scale.z = .5; g.add(h); return h; });
      return t => {
        p.rotation.set(-.05, Math.sin(t * .6) * .45, 0); const k = t % 7;
        tiles.forEach((m, i) => { m.scale.setScalar(Math.max(.001, pop((k - .25 * i) * 1.8) * (1 - ease((k - 6.4) * 2)))); });
        hearts.forEach((h, i) => { const q = (t * .35 + i * .5) % 1; h.position.set((i ? 2 : -2) + Math.sin(t * 2 + i) * .15, -1.5 + q * 3.2, .3); h.scale.setScalar(Math.max(.001, Math.sin(q * Math.PI) * 1.25)); });
      };
    },
    g => { // Telegram: a paper plane circles the parcel
      const box = new THREE.Group(); g.add(box);
      put(box, slab(1.7, 1.25, 1.45, .06), mat(0xd9965a, { roughness: .7 })); put(box, slab(.24, 1.29, 1.5, .03), mat(RED)); put(box, slab(1.74, 1.29, .24, .03), mat(RED));
      [-1, 1].forEach(s => { const l = put(box, new THREE.TorusGeometry(.24, .07, 12, 28), mat(RED), s * .23, .78); l.scale.y = .7; l.rotation.z = s * .5; });
      const v = [[0, 0, 1.15], [-.85, .12, -.75], [0, .02, -.6], [.85, .12, -.75], [0, -.42, -.6]], idx = [0, 1, 2, 0, 2, 3, 0, 2, 4], pos = [];
      idx.forEach(i => pos.push(...v[i])); const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); pg.computeVertexNormals();
      const plane = put(g, pg, mat(WHITE, { side: THREE.DoubleSide, flatShading: true, roughness: .55 })); plane.scale.setScalar(.85);
      const at = a => new THREE.Vector3(Math.cos(a) * 2.7, .55 + Math.sin(a * 2) * .55, Math.sin(a) * 1.7);
      const dots = Array.from({ length: 9 }, () => put(g, new THREE.SphereGeometry(.06, 12, 8), mat(WHITE)));
      return t => {
        const a = -t * .95; plane.position.copy(at(a)); plane.lookAt(g.localToWorld(at(a - .12))); plane.rotateZ(-.45);
        dots.forEach((d, i) => { d.position.copy(at(a + .42 + i * .13)); d.scale.setScalar(1 - i / 10); });
        box.rotation.y = .5 + Math.sin(t * .5) * .35; box.position.y = -.65 + Math.abs(Math.sin(t * 1.6)) * .12;
      };
    },
    g => { // Video: camera on a tripod films the bottle on a turntable
      const b = bottle(ROSE); b.position.set(1.35, -.1, 0); g.add(b); put(g, cyl(1.05, .16, 60), mat(WHITE), 1.35, -1.02, 0);
      const c = new THREE.Group(), h = new THREE.Group(); c.position.set(-1.75, .35, .5); g.add(c); c.add(h);
      put(h, slab(1.05, .78, .62, .1), mat(WINE)); put(h, slab(.42, .26, .3, .05), mat(WINE), -.1, .5);
      const ln = put(h, cyl(.27, .5), mat(0x1c0610, { roughness: .15 }), .72); ln.rotation.z = Math.PI / 2; const ring = put(h, new THREE.TorusGeometry(.27, .045, 12, 40), gold(), .97); ring.rotation.y = Math.PI / 2;
      const rec = put(h, new THREE.SphereGeometry(.08, 16, 12), new THREE.MeshBasicMaterial({ color: lin(0xff3b22) }), -.36, .46, .2);
      for (let i = 0; i < 3; i++) { const l = put(c, cyl(.05, 1.6, 12), gold(), Math.cos(i * 2.09 + .5) * .32, -1.08, Math.sin(i * 2.09 + .5) * .32); l.rotation.set(-Math.sin(i * 2.09 + .5) * .4, 0, Math.cos(i * 2.09 + .5) * .4); }
      const beam = put(h, cyl(.85, 2.3, 40, .2), new THREE.MeshBasicMaterial({ color: 0xfff2c4, transparent: true, opacity: .2, depthWrite: false }), 2.1); beam.rotation.z = Math.PI / 2;
      const soft = put(g, slab(1.2, 1.5, .1, .08), new THREE.MeshBasicMaterial({ color: 0xffffff }), 2.9, .95, -1.1); soft.rotation.y = -.7;
      return t => { b.rotation.y = t * .9; h.rotation.z = Math.sin(t * .8) * .07 - .06; h.rotation.y = Math.sin(t * .5) * .09; h.position.x = Math.sin(t * .5) * .2; rec.visible = t % 1.2 < .75; };
    },
    g => { // Weekly plan: seven days, one lights up after another
      const d = [2.2, 1.6, 2.5, 1.4, 2.1, 2.8, .9].map((h, i) => { const m = put(g, slab(.68, h, .68, .1), mat(0xffffff), (i - 3) * .87, 0, -Math.abs(i - 3) * .12); m.userData = { h, c: new THREE.Color(WHITE) }; return m; });
      const tri = new THREE.Shape(); tri.moveTo(-.2, -.24); tri.lineTo(.27, 0); tri.lineTo(-.2, .24); const play = put(g, new THREE.ExtrudeGeometry(tri, { depth: .14, bevelEnabled: true, bevelSize: .04, bevelThickness: .04 }), mat(WINE));
      return t => {
        const n = Math.floor(t * .9) % 7, u = ease((t * .9 % 1) * 3);
        d.forEach((m, i) => { m.scale.y = .82 + Math.sin(t * 1.5 + i * .7) * .13; m.position.y = -1.5 + m.userData.h * m.scale.y / 2; m.material.color.lerp(m.userData.c.setHex(i === n ? RED : i % 2 ? AMBER : WHITE).convertSRGBToLinear(), .12); });
        const y = i => d[i].position.y + d[i].userData.h * d[i].scale.y / 2 + .45, q = (n + 6) % 7; play.position.set(d[q].position.x + (d[n].position.x - d[q].position.x) * u, y(q) + (y(n) - y(q)) * u + Math.sin(u * Math.PI) * .5, .1); play.rotation.y = Math.sin(t * 2) * .5;
      };
    },
    g => { // Customer chat: bubbles answer each other
      const bub = (w, h, c, x, y, s, lines) => { const b = new THREE.Group(); put(b, slab(w, h, .3, .28), mat(c)); const q = put(b, new THREE.ConeGeometry(.2, .45, 4), mat(c), s * (w / 2 - .38), -h / 2 - .1); q.rotation.set(Math.PI, 0, -s * .35); lines.forEach((l, i) => put(b, slab(l, .13, .06, .06), mat(c === WHITE ? 0xe3b3c0 : 0xffd0c4), s * (l - w + .5) / 2 * -s * (s < 0 ? 1 : -1), (lines.length - 1) * .14 - i * .28, .18)); b.position.set(x, y, 0); g.add(b); return b; };
      const a = [bub(2.6, .85, WHITE, -1.05, 1.15, -1, [1.7]), bub(3, 1.1, RED, .95, -.05, 1, [2.3, 1.5]), bub(1.7, .85, WHITE, -1.5, -1.25, -1, [])];
      const dots = [-1, 0, 1].map(i => put(a[2], new THREE.SphereGeometry(.12, 20, 14), mat(WINE), i * .36, 0, .2));
      return t => { const k = t % 6.5; a.forEach((b, i) => { b.scale.setScalar(Math.max(.001, pop((k - i * 1.1) * 1.7) * (1 - ease((k - 5.9) * 2.2)))); b.rotation.y = Math.sin(t * .7 + i) * .22; }); dots.forEach((d, i) => d.position.y = Math.max(0, Math.sin(t * 5 - i * .7)) * .16); };
    },
    g => { // Ads: bars and an arrow grow
      const bars = [.7, 1.1, 1.0, 1.8, 2.7].map((h, i) => { const m = put(g, slab(.72, 1, .72, .09), mat(i === 4 ? RED : i % 2 ? AMBER : WHITE), (i - 2) * .98); m.userData = { h }; return m; });
      const cv = new THREE.CatmullRomCurve3([[-2.5, -.3, .55], [-1.2, .25, .55], [0, .1, .55], [1, .95, .55], [2.25, 1.95, .55]].map(p => new THREE.Vector3(...p)));
      const geo = new THREE.TubeGeometry(cv, 90, .07, 12), tube = put(g, geo, mat(WINE)), tip = put(g, new THREE.ConeGeometry(.22, .48, 28), mat(WINE)), up = new THREE.Vector3(0, 1, 0);
      return t => { const k = t % 6, o = 1 - ease((k - 5.4) * 1.9); bars.forEach((m, i) => { const h = Math.max(.02, m.userData.h * ease((k - i * .28) * 1.3) * o); m.scale.y = h; m.position.y = -1.45 + h / 2; }); const p = Math.max(.02, ease((k - .8) / 2) * o); geo.setDrawRange(0, Math.floor(90 * p) * 72); tip.position.copy(cv.getPoint(p)); tip.quaternion.setFromUnitVectors(up, cv.getTangent(p)); g.rotation.y = -.25 + Math.sin(t * .5) * .15; };
    },
    g => { // Law and trust: a shield with a tick
      const sh = k => { const s = new THREE.Shape(); s.moveTo(0, 1.6 * k); s.quadraticCurveTo(.7 * k, 1.25 * k, 1.35 * k, 1.2 * k); s.bezierCurveTo(1.4 * k, -.2 * k, 1 * k, -1.1 * k, 0, -1.65 * k); s.bezierCurveTo(-1 * k, -1.1 * k, -1.4 * k, -.2 * k, -1.35 * k, 1.2 * k); s.quadraticCurveTo(-.7 * k, 1.25 * k, 0, 1.6 * k); return s; };
      const b = new THREE.Group(); g.add(b); const ex = (k, d) => new THREE.ExtrudeGeometry(sh(k), { depth: d, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelSegments: 5, curveSegments: 24 }).translate(0, 0, -d / 2);
      put(b, ex(1, .24), gold()); put(b, ex(.84, .4), mat(RED));
      const v = put(b, slab(.26, .75, .16, .06), mat(WHITE), -.38, -.22, .34), w = put(b, slab(.26, 1.35, .16, .06), mat(WHITE), .22, .03, .34); v.rotation.z = .78; w.rotation.z = -.62;
      const o = Array.from({ length: 6 }, (_, i) => put(g, i % 2 ? new THREE.SphereGeometry(.16, 20, 14) : slab(.36, .46, .07, .04), mat(i % 2 ? AMBER : WHITE)));
      return t => { b.rotation.y = Math.sin(t * .9) * .6; b.position.y = Math.sin(t * 1.3) * .07; o.forEach((m, i) => { const a = t * .6 + i * 1.047; m.position.set(Math.cos(a) * 2.6, Math.sin(a * 2) * .5, Math.sin(a) * 1.6); m.rotation.set(0, a, a); }); };
    },
    g => { // 30 days: each cube flips when a task in the list is ticked
      const c = Array.from({ length: 20 }, (_, i) => { const m = put(g, slab(.6, .6, .6, .08), mat(WHITE), (i % 5 - 2) * .82, (1.5 - (i / 5 | 0)) * .82); m.userData = { v: 0, col: new THREE.Color() }; return m; });
      return t => { const a = document.querySelectorAll('.wk input'); c.forEach((m, i) => { const on = a[i] && a[i].checked ? 1 : 0, u = m.userData; u.v += (on - u.v) * (still ? 1 : .08); m.rotation.x = u.v * Math.PI + Math.sin(t * 1.2 + i * .5) * .1; m.rotation.y = Math.sin(t * .9 + i * .35) * .22; m.position.z = Math.sin(t * 1.4 + i % 5 * .6 + (i / 5 | 0) * .5) * .16 + Math.sin(u.v * Math.PI) * .8; m.material.color.lerp(u.col.setHex(on ? RED : WHITE).convertSRGBToLinear(), still ? 1 : .1); }); };
    }
  ];

  const made = [];
  const scene = i => {
    if (made[i]) return made[i];
    const s = new THREE.Scene(), g = new THREE.Group(); s.environment = env; s.add(g, new THREE.AmbientLight(0xffffff, .18));
    const l = new THREE.DirectionalLight(0xffffff, .8); l.position.set(-3, 5, 6); s.add(l);
    return made[i] = { s, g, tick: build[i](g) };
  };
  let slot = null, cur = null, raf = 0, mx = 0, my = 0;
  const size = () => { const w = slot.clientWidth, h = slot.clientHeight; if (!w || !h) return; R.setSize(w, h, false); cam.aspect = w / h; cam.position.set(0, .35, Math.max(8.4, 15.4 / cam.aspect)); cam.lookAt(0, 0, 0); cam.updateProjectionMatrix(); };
  const draw = ms => {
    raf = 0; if (!slot || !slot.isConnected) { slot = null; return pick(); }
    cur.tick(still ? 4.6 : ms / 1000); cur.s.rotation.y += (mx * .3 - cur.s.rotation.y) * .06; cur.s.rotation.x += (my * .14 - cur.s.rotation.x) * .06;
    R.render(cur.s, cam); if (!still && !document.hidden) raf = requestAnimationFrame(draw);
  };
  const go = () => { if (slot && !raf) raf = requestAnimationFrame(draw); };
  // Keep the last picture in the slot we leave, so it is never an empty panel
  const leave = () => { if (slot && slot.isConnected) { R.render(cur.s, cam); slot.style.backgroundImage = `url(${R.domElement.toDataURL('image/webp', .8)})`; } };
  const pick = () => {
    const mid = innerHeight / 2; let best = null, d = 1e9;
    document.querySelectorAll('.fig').forEach(f => { const r = f.getBoundingClientRect(); if (r.bottom > -60 && r.top < innerHeight + 60) { const q = Math.abs((r.top + r.bottom) / 2 - mid); if (q < d) { d = q; best = f; } } });
    if (best === slot) return go();
    leave(); slot = best; if (!slot) { cancelAnimationFrame(raf); raf = 0; return; }
    cur = scene(+slot.dataset.i); slot.style.backgroundImage = 'none'; slot.appendChild(R.domElement); size(); go();
  };
  let wait = 0; addEventListener('scroll', () => { if (!wait) wait = requestAnimationFrame(() => { wait = 0; pick(); }); }, { passive: true });
  addEventListener('resize', () => { if (slot) size(); pick(); }); document.addEventListener('visibilitychange', pick); document.addEventListener('change', go);
  document.getElementById('lang').addEventListener('click', () => setTimeout(pick, 0)); addEventListener('hashchange', () => setTimeout(pick, 0));
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  pick();
} catch (e) { console.error(e); }
