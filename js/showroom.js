/* VOLT virtual showroom: a walkable 3D hall built with three.js (r149, UMD build).
   Bikes are image-based "turnarounds": each bike swaps between VOLT's six 360° photos
   (front, front 3/4, side, rear, other side, other front 3/4) by the camera's viewing angle,
   so walking past a podium turns the bike like a real object. */
(function () {
  'use strict';

  var LIME = 0xcedc27;
  var FRAME_ANGLES = [0, 45, 90, 180, -90, -45]; // degrees, camera angle from the bike's nose toward its right side
  var PIN_UV = { battery: [0.44, 0.38], motor: [0.2, 0.22], dash: [0.8, 0.82], features: [0.65, 0.56] }; // on the side photo, nose to the right

  function init(root, hooks) {
    var THREE = window.THREE, D = window.VOLT, V3 = THREE.Vector3;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var q = function (s) { return root.querySelector(s); };
    var stage = q('.sr-stage'), pinsEl = q('.sr-pins'), panel = q('.sr-panel'), stopsEl = q('.sr-stops'),
      loadEl = q('.sr-load'), meter = q('.sr-meter i'), mapEl = q('.sr-map'), hint = q('.sr-hint'),
      tourBtn = q('.sr-tour'), fsBtn = q('.sr-fs');

    var renderer;
    try {
      var probe = document.createElement('canvas');
      if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) throw new Error('no webgl');
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    } catch (err) { hooks.fail('webgl'); return null; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 760 ? 1.5 : 1.75));
    stage.appendChild(renderer.domElement);
    renderer.domElement.setAttribute('aria-label', '3D view of the VOLT showroom');

    var BG = 0xeceae4;
    var scene = new THREE.Scene();
    scene.background = new THREE.Color(BG);
    scene.fog = new THREE.Fog(BG, 26, 60);
    var camera = new THREE.PerspectiveCamera(52, 1, 0.1, 120);
    camera.rotation.order = 'YXZ';

    /* ---------- loading ---------- */
    var manager = new THREE.LoadingManager();
    manager.onProgress = function (url, n, total) { meter.style.width = Math.round(n / total * 100) + '%'; };
    manager.onLoad = function () { start(); };
    manager.onError = function (url) { console.warn('Showroom asset failed to load:', url); };
    var loader = new THREE.TextureLoader(manager);
    var aniso = renderer.capabilities.getMaxAnisotropy();
    function tex(url, cb) { loader.load(url, function (t) { t.anisotropy = Math.min(8, aniso); if (cb) cb(t); }); }
    function canvasTex(w, h, draw) {
      var c = document.createElement('canvas'); c.width = w; c.height = h;
      var t = new THREE.CanvasTexture(c); t.anisotropy = Math.min(8, aniso);
      t.redraw = function () { draw(c.getContext('2d'), w, h); t.needsUpdate = true; };
      t.redraw();
      return t;
    }
    function radial(stops) {
      return canvasTex(256, 256, function (g, w, h) {
        var gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
        stops.forEach(function (s) { gr.addColorStop(s[0], s[1]); });
        g.clearRect(0, 0, w, h); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      });
    }

    /* ---------- materials ---------- */
    var M = {
      wall: new THREE.MeshLambertMaterial({ color: 0xe3e1da }),
      fin: new THREE.MeshLambertMaterial({ color: 0xd2d0c8 }),
      trim: new THREE.MeshLambertMaterial({ color: 0x2a2a28 }),
      ceil: new THREE.MeshLambertMaterial({ color: 0xd9d7d0 }),
      lime: new THREE.MeshBasicMaterial({ color: LIME }),
      light: new THREE.MeshBasicMaterial({ color: 0xffffff }),
      pod: new THREE.MeshPhongMaterial({ color: 0xe6e4de, shininess: 30, specular: 0x1a1a1a }),
      podTop: new THREE.MeshPhongMaterial({ color: 0xffffff, shininess: 60, specular: 0x2a2a2a }),
      frame: new THREE.MeshLambertMaterial({ color: 0x1c1c1c }),
      plinth: new THREE.MeshPhongMaterial({ color: 0xffffff, shininess: 30, specular: 0x222222 }),
      cellDark: new THREE.MeshPhongMaterial({ color: 0x34372d, shininess: 70, specular: 0x4a4d42 }),
      cellLight: new THREE.MeshPhongMaterial({ color: 0xc8cbc2, shininess: 90, specular: 0x777777 })
    };

    /* ---------- hall ---------- */
    var HX = 9, Z0 = -27, Z1 = 5, HH = 5.6, LEN = Z1 - Z0, ZC = (Z0 + Z1) / 2, LAB_Z = -19.5;
    var world = new THREE.Group(); scene.add(world);
    function box(w, h, d, mat, x, y, z, parent) {
      var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z); (parent || world).add(m); return m;
    }
    box(2 * HX, HH, 0.3, M.wall, 0, HH / 2, Z0 - 0.15);
    box(2 * HX, HH, 0.3, M.wall, 0, HH / 2, Z1 + 0.15);
    box(0.3, HH, LEN, M.wall, -HX - 0.15, HH / 2, ZC);
    box(0.3, HH, LEN, M.wall, HX + 0.15, HH / 2, ZC);
    box(2 * HX, 0.2, LEN, M.ceil, 0, HH + 0.1, ZC);
    var finG = new THREE.BoxGeometry(0.14, HH, 0.36);
    for (var fz = Z1 - 1; fz > Z0; fz -= 2) {
      [-1, 1].forEach(function (sx) { var f = new THREE.Mesh(finG, M.fin); f.position.set(sx * (HX - 0.07), HH / 2, fz); world.add(f); });
    }
    [-4.5, 0, 4.5].forEach(function (x) { box(0.18, 0.04, LEN - 4, M.light, x, HH - 0.02, ZC); });

    function poster(url, w, x, y, z, rotY, texture) {
      var h = w * 9 / 16, g = new THREE.Group();
      g.position.set(x, y, z); g.rotation.y = rotY; world.add(g);
      g.add(new THREE.Mesh(new THREE.BoxGeometry(w + 0.18, h + 0.18, 0.08), M.frame));
      var mat = new THREE.MeshBasicMaterial({ color: 0xffffff, map: texture || null });
      var pic = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); pic.position.z = 0.046; g.add(pic);
      if (url) tex(url, function (t) { mat.map = t; mat.needsUpdate = true; });
      return g;
    }
    var R = Math.PI / 2;
    poster('assets/img/banner/thunder.webp', 6, -HX + 0.2, 2.75, -3.2, R);
    poster('assets/img/banner/titan.webp', 6, -HX + 0.2, 2.75, -10.6, R);
    poster('assets/img/banner/lineup.webp', 5.6, HX - 0.2, 2.75, 2.0, -R);
    poster('assets/img/banner/storm.webp', 6, HX - 0.2, 2.75, -8.5, -R);
    poster('assets/img/banner/cyclone.webp', 6, HX - 0.2, 2.75, -18, -R);

    // back-wall logo
    var logoMat = new THREE.MeshBasicMaterial({ transparent: true, color: 0x111111, depthWrite: false });
    var logo = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 4.6 * 169 / 299), logoMat);
    logo.position.set(0, 3.3, Z0 + 0.06); world.add(logo);
    tex('assets/img/logo-mark.png', function (t) { logoMat.map = t; logoMat.needsUpdate = true; });

    // welcome wall and battery-lab wall, drawn on canvas
    var FD = 'Archivo, "Arial Narrow", sans-serif', FT = 'Archivo, system-ui, sans-serif';
    function narrow(g) { if ('fontStretch' in g) g.fontStretch = 'condensed'; }
    function wide(g) { if ('fontStretch' in g) g.fontStretch = 'normal'; }
    var welcomeTex = canvasTex(1600, 900, function (g, w, h) {
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
      narrow(g); g.fillStyle = '#141414'; g.font = '800 190px ' + FD; g.textBaseline = 'alphabetic';
      ["Pakistan's", 'next-gen', 'electric bikes'].forEach(function (s, i) { g.fillText(s, 120, 300 + i * 195); });
      wide(g); g.fillStyle = '#5f5f5a'; g.font = '500 44px ' + FT; g.fillText('Four models and nine variants, from ' + D.rs(Math.min.apply(null, [].concat.apply([], D.models.map(function (m) { return m.variants.map(function (v) { return v.price; }); })))), 126, 800);
    });
    poster(null, 4.4, -HX + 0.2, 2.75, 2.6, R, welcomeTex);

    var grapheneV = [], lithiumV = [];
    D.models.forEach(function (m) { m.variants.forEach(function (v) { (v.chem === 'Graphene' ? grapheneV : lithiumV).push(v); }); });
    var labTex = canvasTex(1600, 900, function (g, w, h) {
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
      narrow(g); g.fillStyle = '#141414'; g.font = '800 130px ' + FD; g.fillText('Battery lab', 90, 170);
      function col(x, title, warranty, fill, n) {
        // a battery pack drawing
        g.strokeStyle = '#141414'; g.lineWidth = 8; g.strokeRect(x, 260, 300, 130); g.fillStyle = '#141414'; g.fillRect(x + 300, 300, 18, 50);
        for (var i = 0; i < 5; i++) { g.fillStyle = i < fill ? '#141414' : '#e6e5df'; g.fillRect(x + 16 + i * 56, 276, 46, 98); }
        narrow(g); g.fillStyle = '#141414'; g.font = '800 84px ' + FD; g.fillText(title, x, 500);
        wide(g); g.font = '700 54px ' + FT; g.fillText(warranty, x, 585);
        g.fillStyle = '#5f5f5a'; g.font = '500 38px ' + FT; g.fillText('battery warranty', x, 640);
        g.fillText(n + ' variants, from ' + D.rs(Math.min.apply(null, (title.indexOf('raphene') > -1 ? grapheneV : lithiumV).map(function (v) { return v.price; }))), x, 695);
      }
      col(90, '4G graphene', D.warrantyText(grapheneV[0].bw), 4, grapheneV.length);
      col(850, 'Lithium and LiFePO4', D.warrantyText(lithiumV[0].bw), 5, lithiumV.length);
      g.fillStyle = '#5f5f5a'; g.font = '500 36px ' + FT; g.fillText('Every motor: ' + D.warrantyText(D.MOTOR_WARRANTY) + ' warranty', 90, 820);
    });
    poster(null, 5.6, -HX + 0.2, 2.95, LAB_Z, R, labTex);
    box(1.0, 0.8, 3.0, M.plinth, -HX + 0.9, 0.4, LAB_Z);
    box(0.45, 0.3, 0.7, M.cellDark, -HX + 0.9, 0.95, LAB_Z - 0.7);
    box(0.45, 0.3, 0.7, M.cellLight, -HX + 0.9, 0.95, LAB_Z + 0.7);
    box(0.47, 0.05, 0.72, M.lime, -HX + 0.9, 1.12, LAB_Z - 0.7);
    box(0.47, 0.05, 0.72, M.lime, -HX + 0.9, 1.12, LAB_Z + 0.7);

    if (document.fonts && document.fonts.load) {
      Promise.all([document.fonts.load('800 100px Archivo'), document.fonts.load('500 40px Archivo')])
        .then(function () { welcomeTex.redraw(); labTex.redraw(); }).catch(function () {});
    }

    /* ---------- floor (semi-transparent over a mirrored copy of the hall = glossy reflection) ---------- */
    var floorTex = canvasTex(512, 512, function (g, w, h) {
      g.fillStyle = '#cfccc4'; g.fillRect(0, 0, w, h);
      var s = 7; function rnd() { s = s * 16807 % 2147483647; return s / 2147483647; }
      for (var i = 0; i < 2600; i++) { var v = 196 + (rnd() * 16 | 0); g.fillStyle = 'rgb(' + v + ',' + (v + 1) + ',' + (v - 2) + ')'; g.fillRect(rnd() * w, rnd() * h, 2, 2); }
      g.strokeStyle = '#b8b6ae'; g.lineWidth = 3; g.strokeRect(0, 0, w, h);
    });
    floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(HX, LEN / 2); floorTex.anisotropy = aniso;
    var floor = new THREE.Mesh(new THREE.PlaneGeometry(2 * HX, LEN),
      new THREE.MeshPhongMaterial({ map: floorTex, transparent: true, opacity: 0.9, shininess: 40, specular: 0x2a2a2a }));
    floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, ZC); floor.renderOrder = 10; scene.add(floor);
    var laneMat = new THREE.MeshBasicMaterial({ color: 0x111111, transparent: true, opacity: 0.16, depthWrite: false });
    [-2.6, 2.6].forEach(function (x) {
      var lane = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 20.5), laneMat);
      lane.rotation.x = -Math.PI / 2; lane.position.set(x, 0.006, -6.25); lane.renderOrder = 11; scene.add(lane);
    });

    /* ---------- lights ---------- */
    scene.add(new THREE.AmbientLight(0xffffff, 0.42));
    scene.add(new THREE.HemisphereLight(0xffffff, 0xbdbbb3, 0.38));
    [-1, -10, -19].forEach(function (z) { var p = new THREE.PointLight(0xffffff, 0.3, 22, 1); p.position.set(0, HH - 0.6, z); scene.add(p); });

    /* ---------- podiums and bikes ---------- */
    var BIKES = [
      { id: 'thunder', x: -4.4, z: -3.5, th: 0.45, aisle: [1, 0] },
      { id: 'storm', x: 4.4, z: -8.5, th: -0.45, aisle: [-1, 0] },
      { id: 'titan', x: -4.4, z: -13.5, th: 0.45, aisle: [1, 0] },
      { id: 'cyclone', x: 0, z: -20.5, th: 1.22, aisle: [0, 1], stage: true }
    ];
    var planeG = new THREE.PlaneGeometry(1, 1);
    BIKES.forEach(function (b) {
      b.m = D.models.filter(function (m) { return m.id === b.id; })[0];
      b.h = new V3(Math.sin(b.th), 0, Math.cos(b.th));
      b.right = new V3(-b.h.z, 0, b.h.x);
      b.r = b.stage ? 1.55 : 1.3; b.top = b.stage ? 0.34 : 0.24;
      var sign = (b.right.x * b.aisle[0] + b.right.z * b.aisle[1]) > 0 ? 1 : -1;
      b.sideFrame = sign > 0 ? 2 : 4;
      var side = b.right.clone().multiplyScalar(sign);
      b.cam = new V3(b.x, 0, b.z).addScaledVector(side, b.stage ? 3.4 : 3.0).addScaledVector(b.h, 0.45);
      b.cam.y = b.stage ? 1.4 : 1.3;
      b.look = new V3(b.x, b.top + 0.55, b.z);

      var pod = new THREE.Group(); pod.position.set(b.x, 0, b.z); world.add(pod);
      var cyl = new THREE.Mesh(new THREE.CylinderGeometry(b.r, b.r + 0.08, b.top, 72, 1), [M.pod, M.podTop, M.pod]);
      cyl.position.y = b.top / 2; pod.add(cyl);
      var ring = new THREE.Mesh(new THREE.TorusGeometry(b.r + 0.004, 0.012, 6, 160), M.trim);
      ring.rotation.x = Math.PI / 2; ring.position.y = b.top; pod.add(ring);

      var sp = new THREE.SpotLight(0xffffff, 0.4, 12, 0.5, 0.7, 1);
      sp.position.set(b.x, HH - 0.2, b.z + 0.8); sp.target.position.set(b.x, 0, b.z); scene.add(sp, sp.target);

      b.mat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, color: 0xffffff });
      b.sprite = new THREE.Mesh(planeG, b.mat); b.sprite.name = 'sprite-' + b.id; b.sprite.renderOrder = 20;
      b.sprite.position.set(b.x, b.top + 0.6, b.z); b.sprite.visible = false; world.add(b.sprite);
      b.tex = []; b.count = 0; b.f = -1;
      for (var i = 0; i < 6; i++) {
        (function (i) {
          tex('assets/img/sprite/' + b.id + '-' + (i + 1) + '.webp', function (t) {
            b.tex[i] = t; b.count++;
            if (b.count === 6) { b.mpp = b.m.length / b.tex[2].image.width; b.ready = true; }
          });
        })(i);
      }
    });

    /* ---------- stations ---------- */
    var ST = [{ id: 'lobby', label: 'Lobby', cam: new V3(0, 1.6, 3.4), look: new V3(-1.8, 0.85, -16) }];
    BIKES.forEach(function (b) { ST.push({ id: b.id, label: b.m.name, bike: b, cam: b.cam, look: b.look }); });
    ST.push({ id: 'lab', label: 'Battery lab', cam: new V3(-4.0, 1.55, LAB_Z), look: new V3(-HX, 2.9, LAB_Z), door: new V3(-2.2, 1.55, -16.4) });
    ST.forEach(function (s) {
      s.door = s.door || s.cam;
      var d = s.look.clone().sub(s.cam);
      s.yaw = Math.atan2(-d.x, -d.z);
      s.pitch = Math.atan2(d.y, Math.hypot(d.x, d.z));
    });

    // mirrored hall below the floor (built after everything that should reflect)
    var refl = world.clone(); refl.scale.y = -1; scene.add(refl);
    BIKES.forEach(function (b) { b.mirror = refl.getObjectByName('sprite-' + b.id); b.mirror.renderOrder = 1; });

    /* ---------- camera movement ---------- */
    var OBST = BIKES.map(function (b) { return { x: b.x, z: b.z, r: b.r + 0.55 }; });
    function blocked(a, b) {
      return OBST.some(function (o) {
        var dx = b.x - a.x, dz = b.z - a.z, L = dx * dx + dz * dz || 1;
        var t = Math.max(0, Math.min(1, ((o.x - a.x) * dx + (o.z - a.z) * dz) / L));
        var px = a.x + dx * t - o.x, pz = a.z + dz * t - o.z;
        return px * px + pz * pz < o.r * o.r;
      });
    }
    var cur = 0, move = null, userYaw = 0, userPitch = 0, tourOn = false, tourNext = 0, dragging = false;
    var cam = { pos: ST[0].cam.clone(), yaw: ST[0].yaw, pitch: ST[0].pitch };
    function nowS() { return performance.now() / 1000; }
    function route(from, s) {
      var pts = [from.clone()];
      function add(p) { if (pts[pts.length - 1].distanceTo(p) > 0.3) pts.push(p.clone()); }
      var c = ST[cur];
      if (c.door !== c.cam && from.distanceTo(c.cam) < 0.6) add(c.door);
      var last = pts[pts.length - 1];
      if (blocked(last, s.door)) { add(new V3(0, 1.6, last.z)); add(new V3(0, 1.6, s.door.z)); }
      add(s.door); add(s.cam);
      return pts;
    }
    function go(i, fromTour) {
      i = (i + ST.length) % ST.length;
      if (!fromTour) setTour(false);
      if (i === cur && !move) { userYaw = 0; userPitch = 0; return; }
      var s = ST[i], pts = route(cam.pos, s);
      if (pts.length < 2) pts.push(s.cam.clone().add(new V3(0, 0.001, 0)));
      var curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0.5);
      var len = curve.getLength();
      move = { curve: curve, len: len, t: 0, dur: reduce ? 0.001 : Math.min(3.6, Math.max(1.2, len / 5)), y0: cam.yaw + userYaw, p0: cam.pitch + userPitch, s: s };
      userYaw = 0; userPitch = 0; cur = i;
      closeTip(); renderPanel(true); markStops();
    }
    function arrived() { if (tourOn) tourNext = nowS() + (ST[cur].id === 'lobby' ? 4 : 8.5); }
    function lerpAng(a, b, t) { var d = ((b - a + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; return a + d * t; }
    function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
    function smooth(a, b, t) { t = Math.min(1, Math.max(0, (t - a) / (b - a))); return t * t * (3 - 2 * t); }
    function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
    function nearestFrame(az) {
      var best = 0, bd = 1e9;
      FRAME_ANGLES.forEach(function (a, i) { var d = Math.abs(((az - a + 540) % 360) - 180); if (d < bd) { bd = d; best = i; } });
      return best;
    }
    function setFrame(b, f) {
      var t = b.tex[f]; if (!t) return;
      var first = !b.mat.map; b.f = f; b.mat.map = t; if (first) b.mat.needsUpdate = true;
      var w = t.image.width * b.mpp, h = t.image.height * b.mpp;
      [b.sprite, b.mirror].forEach(function (o) { o.scale.set(w, h, 1); o.position.y = b.top + h / 2 - 0.03; o.visible = true; });
    }

    var offX = 0, offY = 0;
    function update(dt) {
      var t = nowS();
      if (move) {
        move.t = Math.min(1, move.t + dt / move.dur);
        var e = ease(move.t), s = move.s;
        cam.pos.copy(move.curve.getPointAt(e));
        if (move.len > 7) {
          var tan = move.curve.getTangentAt(Math.min(0.999, e)), ty = Math.atan2(-tan.x, -tan.z);
          var a = smooth(0, 0.3, move.t), b2 = smooth(0.55, 1, move.t);
          cam.yaw = lerpAng(lerpAng(move.y0, ty, a), s.yaw, b2);
          cam.pitch = (move.p0 * (1 - a) - 0.03 * a) * (1 - b2) + s.pitch * b2;
        } else {
          cam.yaw = lerpAng(move.y0, s.yaw, e);
          cam.pitch = move.p0 + (s.pitch - move.p0) * e;
        }
        if (move.t >= 1) { move = null; cam.yaw = s.yaw; cam.pitch = s.pitch; arrived(); }
      }
      var sway = (!move && !reduce && !dragging) ? Math.sin(t * 0.45) * 0.016 : 0;
      camera.position.copy(cam.pos);
      camera.rotation.y = cam.yaw + userYaw + sway;
      camera.rotation.x = cam.pitch + userPitch;
      if (camera.aspect < 1) camera.translateZ(Math.min(1.3, (1 - camera.aspect) * 2.4)); // step back on portrait screens

      // keep the subject clear of the info panel by shifting the projection
      var W = stage.clientWidth, H = stage.clientHeight, tx = 0, ty2 = 0;
      if (W >= 760) tx = -(panel.offsetWidth + 24) / 2 * 0.92;
      else ty2 = Math.min(H * 0.3, (panel.offsetHeight + 74) / 2);
      var k = reduce ? 1 : Math.min(1, dt * 6);
      offX += (tx - offX) * k; offY += (ty2 - offY) * k;
      camera.setViewOffset(W, H, offX, offY, W, H);

      BIKES.forEach(function (b) {
        if (!b.ready) return;
        var vx = camera.position.x - b.x, vz = camera.position.z - b.z;
        var az = Math.atan2(vx * b.right.x + vz * b.right.z, vx * b.h.x + vz * b.h.z) * 180 / Math.PI;
        var f = nearestFrame(az);
        if (f !== b.f) setFrame(b, f);
        var ry = Math.atan2(vx, vz);
        b.sprite.rotation.y = ry; b.mirror.rotation.y = ry;
      });

      if (tourOn && !move && t > tourNext) {
        if (cur === ST.length - 1) setTour(false); else go(cur + 1, true);
      }
    }

    /* ---------- overlays: price tags, feature pins, floor plan ---------- */
    var pv = new V3();
    function project(pos, W, H) {
      pv.copy(pos).applyMatrix4(camera.matrixWorldInverse);
      if (pv.z > -0.3) return null;
      pv.copy(pos).project(camera);
      return { x: (pv.x + 1) / 2 * W, y: (1 - pv.y) / 2 * H };
    }
    var tags = ST.slice(1).map(function (s) {
      var el = document.createElement('button'); el.type = 'button'; el.className = 'tag3d';
      if (s.bike) {
        var min = Math.min.apply(null, s.bike.m.variants.map(function (v) { return v.price; }));
        el.innerHTML = s.label + '<small>from ' + D.rs(min) + '</small>';
      } else el.innerHTML = 'Battery lab<small>graphene and lithium</small>';
      el.addEventListener('click', function () { go(ST.indexOf(s)); });
      pinsEl.appendChild(el);
      return { s: s, el: el, pos: s.bike ? new V3(s.bike.x, s.bike.top + 1.6, s.bike.z) : new V3(-HX + 0.4, 4.75, LAB_Z) };
    });
    var PIN_TITLES = { battery: 'Battery', motor: 'Motor', dash: 'Range and speed', features: 'Standard features' };
    var pins = Object.keys(PIN_UV).map(function (key) {
      var el = document.createElement('button'); el.type = 'button'; el.className = 'pin';
      el.setAttribute('aria-label', PIN_TITLES[key]); el.setAttribute('aria-expanded', 'false');
      el.addEventListener('click', function (ev) { ev.stopPropagation(); openTip(key); });
      pinsEl.appendChild(el);
      return { key: key, el: el, x: 0, y: 0, on: false };
    });
    var tip = document.createElement('div'); tip.className = 'pin-tip'; tip.setAttribute('role', 'dialog'); pinsEl.appendChild(tip);
    var tipKey = null;
    function variantOf(m) { return m.variants[selV[m.id] || 0]; }
    function pinText(key, m) {
      var v = variantOf(m);
      if (key === 'battery') return v.battery + ' pack, about ' + D.kwh(v).toFixed(2) + ' kWh. Battery warranty ' + D.warrantyText(v.bw) + '.';
      if (key === 'motor') return v.motor.toLocaleString('en-US') + ' W' + (v.tunable ? ' tunable' : '') + ' motor. Motor warranty ' + D.warrantyText(D.MOTOR_WARRANTY) + '.';
      if (key === 'dash') return (v.range.length > 1 ? D.rangeText(v.range) : 'Up to ' + v.range[0]) + ' km on a charge and a top speed of ' + v.speed + ' km/h.';
      return (m.features || []).join(', ') + ', all standard.';
    }
    function openTip(key) {
      var s = ST[cur]; if (!s.bike) return;
      if (tipKey === key) { closeTip(); return; }
      tipKey = key;
      tip.innerHTML = '<b>' + PIN_TITLES[key] + '</b><p>' + pinText(key, s.bike.m) + '</p>';
      tip.style.display = 'block';
      pins.forEach(function (p) { p.el.setAttribute('aria-expanded', String(p.key === key)); });
      setTour(false);
    }
    function closeTip() { tipKey = null; tip.style.display = 'none'; pins.forEach(function (p) { p.el.setAttribute('aria-expanded', 'false'); }); }

    var mapMe, mapCone, mapStops = [];
    (function buildMap() {
      var ns = 'http://www.w3.org/2000/svg', html = '';
      html += '<rect x="' + -HX + '" y="' + Z0 + '" width="' + 2 * HX + '" height="' + LEN + '" rx=".6" fill="#ffffff" stroke="rgba(17,17,17,.35)" stroke-width=".25"/>';
      html += '<rect x="' + (-HX + 0.1) + '" y="' + (LAB_Z - 2.8) + '" width=".45" height="5.6" fill="#111"/>';
      html += '<rect x="-2.2" y="' + (Z1 - 0.15) + '" width="4.4" height=".3" fill="#ffffff"/>';
      BIKES.forEach(function (b) { html += '<circle cx="' + b.x + '" cy="' + b.z + '" r="' + b.r + '" fill="#f3f2ee" stroke="#111" stroke-width=".2"/>'; });
      html += '<path class="mcone" fill="rgba(17,17,17,.14)"/>';
      ST.forEach(function (s, i) { html += '<circle class="mstop" data-i="' + i + '" cx="' + s.cam.x + '" cy="' + s.cam.z + '" r="1.1" fill="rgba(17,17,17,.22)"><title>' + s.label + '</title></circle>'; });
      html += '<circle class="mme" r=".95" fill="#cedc27" stroke="#111" stroke-width=".35"/>';
      mapEl.innerHTML = html;
      mapMe = mapEl.querySelector('.mme'); mapCone = mapEl.querySelector('.mcone');
      mapStops = Array.prototype.slice.call(mapEl.querySelectorAll('.mstop'));
      mapEl.addEventListener('click', function (e) { var c = e.target.closest('.mstop'); if (c) go(+c.getAttribute('data-i')); });
      void ns;
    })();

    function overlays() {
      var W = stage.clientWidth, H = stage.clientHeight;
      var sr = stage.getBoundingClientRect(), pr = panel.getBoundingClientRect();
      var px0 = pr.left - sr.left, py0 = pr.top - sr.top, px1 = px0 + pr.width, py1 = py0 + pr.height;
      function underPanel(p) { return p.x > px0 - 8 && p.x < px1 + 8 && p.y > py0 - 8 && p.y < py1 + 8; }
      var barTop = H - 70;

      tags.forEach(function (tg) {
        var p = (tg.s === ST[cur]) ? null : project(tg.pos, W, H);
        var show = p && p.x > 30 && p.x < W - 30 && p.y > 40 && p.y < barTop && !underPanel(p);
        tg.el.style.display = show ? 'block' : 'none';
        if (show) tg.el.style.transform = 'translate3d(' + p.x.toFixed(1) + 'px,' + p.y.toFixed(1) + 'px,0) translate(-50%,-100%)';
      });

      var s = ST[cur], b = s.bike, pinsOn = b && !move && b.ready && b.f === b.sideFrame;
      pins.forEach(function (pn) {
        var on = pinsOn && (pn.key !== 'features' || !!b.m.features);
        var p = null;
        if (on) {
          var uv = PIN_UV[pn.key], u = b.sideFrame === 4 ? 1 - uv[0] : uv[0];
          var wp = b.sprite.localToWorld(new V3(u - 0.5, uv[1] - 0.5, 0.02));
          p = project(wp, W, H);
          on = !!p && p.x > 10 && p.x < W - 10 && p.y > 10 && p.y < barTop && !underPanel(p);
        }
        pn.on = on;
        pn.el.style.display = on ? 'block' : 'none';
        if (on) { pn.x = p.x; pn.y = p.y; pn.el.style.transform = 'translate3d(' + p.x.toFixed(1) + 'px,' + p.y.toFixed(1) + 'px,0)'; }
      });
      if (tipKey) {
        var pn = pins.filter(function (x) { return x.key === tipKey; })[0];
        if (!pn || !pn.on) closeTip();
        else {
          var tw = tip.offsetWidth, th = tip.offsetHeight;
          var lx = pn.x + 24; if (lx + tw > W - 10) lx = pn.x - 24 - tw;
          lx = clamp(lx, 10, W - tw - 10);
          var limit = W < 760 ? Math.min(barTop, py0) : barTop;
          var ly = clamp(pn.y - th / 2, 10, Math.max(10, limit - th - 10));
          tip.style.transform = 'translate3d(' + lx.toFixed(1) + 'px,' + ly.toFixed(1) + 'px,0)';
        }
      }

      // floor plan
      var y = camera.rotation.y, fx = -Math.sin(y), fz = -Math.cos(y), L = 5, sp = 0.55;
      var x0 = cam.pos.x, z0 = cam.pos.z;
      var x1 = x0 + L * (fx * Math.cos(sp) - fz * Math.sin(sp)), z1 = z0 + L * (fx * Math.sin(sp) + fz * Math.cos(sp));
      var x2 = x0 + L * (fx * Math.cos(-sp) - fz * Math.sin(-sp)), z2 = z0 + L * (fx * Math.sin(-sp) + fz * Math.cos(-sp));
      mapMe.setAttribute('cx', x0.toFixed(2)); mapMe.setAttribute('cy', z0.toFixed(2));
      mapCone.setAttribute('d', 'M' + x0.toFixed(2) + ' ' + z0.toFixed(2) + 'L' + x1.toFixed(2) + ' ' + z1.toFixed(2) + 'L' + x2.toFixed(2) + ' ' + z2.toFixed(2) + 'Z');
    }

    /* ---------- info panel ---------- */
    var selV = {}, panelT = 0;
    function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
    function headHtml(title, tag, extra) {
      var open = panel.classList.contains('open');
      return '<div class="sp-head"><div><h3>' + esc(title) + '</h3><p class="sp-tag">' + esc(tag) + '</p></div>' +
        '<button class="sp-toggle" type="button" aria-expanded="' + open + '">' + (open ? 'Less' : 'Details') + '</button></div>' + (extra || '');
    }
    function listNames(arr) { return arr.length < 2 ? arr.join('') : arr.slice(0, -1).join(', ') + ' and ' + arr[arr.length - 1]; }
    function panelHtml(s) {
      if (s.id === 'lobby') {
        return headHtml('Showroom', 'Choose a bike, or start the guided walk-through.') + '<div class="sr-more"><ul class="sp-list">' +
          ST.slice(1).map(function (x, i) {
            var sub = x.bike ? 'from ' + D.rs(Math.min.apply(null, x.bike.m.variants.map(function (v) { return v.price; }))) : 'graphene and lithium';
            return '<li><button type="button" data-go="' + (i + 1) + '"><b>' + esc(x.label) + '</b><span>' + sub + '</span></button></li>';
          }).join('') + '</ul><div class="sp-actions"><button class="btn btn-lime" type="button" data-act="tour">Start guided tour</button></div></div>';
      }
      if (s.id === 'lab') {
        var big = Math.max.apply(null, lithiumV.map(D.kwh)), bigV = lithiumV.filter(function (v) { return D.kwh(v) === big; });
        var minP = function (a) { return D.rs(Math.min.apply(null, a.map(function (v) { return v.price; }))); };
        return headHtml('Battery lab', 'Graphene and lithium packs compared.') + '<div class="sr-more">' +
          '<div class="chem"><h4>4G Graphene</h4><p class="big">' + D.warrantyText(grapheneV[0].bw) + '</p><p>Battery warranty. Fitted to the ' + listNames(grapheneV.map(function (v) { return v.name; })) + ', from ' + minP(grapheneV) + '.</p></div>' +
          '<div class="chem"><h4>Lithium and LiFePO4</h4><p class="big">' + D.warrantyText(lithiumV[0].bw) + '</p><p>Battery warranty. Fitted to the ' + listNames(lithiumV.map(function (v) { return v.name; })) + ', from ' + minP(lithiumV) + '.</p></div>' +
          '<p class="sp-w">Largest pack: ' + esc(bigV[0].battery) + ', about ' + big.toFixed(2) + ' kWh, in the ' + listNames(bigV.map(function (v) { return v.name; })) + '.</p>' +
          '<div class="sp-actions"><a class="btn btn-ghost" href="#compare">Compare variants</a><button class="btn btn-lime" type="button" data-act="book">Book a test ride</button></div></div>';
      }
      var m = s.bike.m, vi = selV[m.id] || 0, v = m.variants[vi];
      var rangeTxt = v.range.length > 1 ? D.rangeText(v.range) + ' km' : 'Up to ' + v.range[0] + ' km';
      return headHtml(m.name, m.tagline, '<p class="sp-price">' + D.rs(v.price) + '<span>ex-showroom</span></p>') + '<div class="sr-more">' +
        (m.variants.length > 1 ? '<div class="vtabs" role="group" aria-label="Variant">' + m.variants.map(function (x, i) {
          return '<button class="vtab" type="button" data-v="' + i + '" aria-pressed="' + (i === vi) + '">' + esc(x.name) + '</button>';
        }).join('') + '</div>' : '') +
        '<dl class="sp-specs"><div class="wide"><dt>Battery</dt><dd>' + esc(v.battery) + '</dd></div>' +
        '<div><dt>Range per charge</dt><dd>' + rangeTxt + '</dd></div><div><dt>Top speed</dt><dd>' + v.speed + ' km/h</dd></div>' +
        '<div><dt>Motor</dt><dd>' + v.motor.toLocaleString('en-US') + ' W' + (v.tunable ? ', tunable' : '') + '</dd></div>' +
        '<div><dt>Stored energy</dt><dd>' + D.kwh(v).toFixed(2) + ' kWh</dd></div></dl>' +
        '<p class="sp-w">Battery warranty ' + D.warrantyText(v.bw) + '. Motor warranty ' + D.warrantyText(D.MOTOR_WARRANTY) + '.</p>' +
        (m.features ? '<ul class="feat">' + m.features.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>' : '') +
        '<div class="sp-colors">' + m.colors.map(function (c) { return '<span><i class="dot" style="background:' + c[1] + '"></i>' + esc(c[0]) + '</span>'; }).join('') + '</div>' +
        '<div class="sp-actions"><button class="btn btn-ghost" type="button" data-act="spin">360° view</button><button class="btn btn-lime" type="button" data-act="book">Book a test ride</button></div></div>';
    }
    function renderPanel(fade) {
      var s = ST[cur];
      clearTimeout(panelT);
      if (!fade || reduce) { panel.innerHTML = panelHtml(s); panel.classList.remove('fade'); return; }
      panel.classList.add('fade');
      panelT = setTimeout(function () { panel.innerHTML = panelHtml(s); panel.scrollTop = 0; panel.classList.remove('fade'); }, 200);
    }
    panel.addEventListener('click', function (e) {
      var t = e.target.closest('button'); if (!t) return;
      if (t.classList.contains('sp-toggle')) {
        var o = panel.classList.toggle('open'); t.setAttribute('aria-expanded', String(o)); t.textContent = o ? 'Less' : 'Details'; return;
      }
      if (t.hasAttribute('data-v')) {
        var s = ST[cur]; selV[s.bike.m.id] = +t.getAttribute('data-v'); renderPanel(false);
        if (tipKey) { var k = tipKey; tipKey = null; openTip(k); }
        return;
      }
      if (t.hasAttribute('data-go')) { go(+t.getAttribute('data-go')); return; }
      var act = t.getAttribute('data-act'), st = ST[cur];
      if (act === 'tour') setTour(true);
      if (act === 'spin' && st.bike) { setTour(false); hooks.openSpin(st.bike.m.id); }
      if (act === 'book') { setTour(false); hooks.book(st.bike ? variantOf(st.bike.m).name : ''); }
    });

    /* ---------- controls ---------- */
    stopsEl.innerHTML = ST.map(function (s, i) {
      return '<button class="stop" type="button" role="tab" data-i="' + i + '" aria-selected="' + (i === 0) + '">' + esc(s.label) + '</button>';
    }).join('');
    var stopBtns = Array.prototype.slice.call(stopsEl.children);
    stopsEl.addEventListener('click', function (e) { var b = e.target.closest('.stop'); if (b) go(+b.getAttribute('data-i')); });
    function markStops() {
      stopBtns.forEach(function (b, i) { b.setAttribute('aria-selected', String(i === cur)); });
      mapStops.forEach(function (c, i) { c.setAttribute('fill', i === cur ? '#111' : 'rgba(17,17,17,.22)'); });
      var el = stopBtns[cur];
      stopsEl.scrollTo({ left: el.offsetLeft - (stopsEl.clientWidth - el.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' });
    }
    q('.sr-prev').addEventListener('click', function () { go(cur - 1); });
    q('.sr-next').addEventListener('click', function () { go(cur + 1); });
    function setTour(on) {
      if (tourOn === on) return;
      tourOn = on;
      tourBtn.setAttribute('aria-pressed', String(on));
      tourBtn.querySelector('.lbl').textContent = on ? 'Pause tour' : 'Guided tour';
      tourBtn.setAttribute('aria-label', on ? 'Pause guided tour' : 'Start guided tour');
      if (on) {
        hideHint();
        if (cur === ST.length - 1) go(0, true);
        else if (!move) tourNext = nowS() + 0.8;
      }
    }
    tourBtn.addEventListener('click', function () { setTour(!tourOn); });
    if (!root.requestFullscreen) fsBtn.style.display = 'none';
    fsBtn.addEventListener('click', function () {
      if (document.fullscreenElement) document.exitFullscreen(); else root.requestFullscreen().catch(function () {});
    });
    root.addEventListener('keydown', function (e) {
      if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
      if (e.key === 'ArrowRight') { go(cur + 1); e.preventDefault(); }
      if (e.key === 'ArrowLeft') { go(cur - 1); e.preventDefault(); }
      if (e.key === 'Escape') closeTip();
    });
    function hideHint() { hint.classList.add('gone'); }

    var cv = renderer.domElement, lastX = 0, lastY = 0, moved = 0;
    var ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
    cv.addEventListener('pointerdown', function (e) {
      dragging = true; moved = 0; lastX = e.clientX; lastY = e.clientY;
      try { cv.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      root.classList.add('dragging'); closeTip();
    });
    cv.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dx = e.clientX - lastX, dy = e.clientY - lastY; lastX = e.clientX; lastY = e.clientY;
      moved += Math.abs(dx) + Math.abs(dy);
      var k = 0.0042 * camera.fov / 52;
      userYaw = clamp(userYaw + dx * k, -1.35, 1.35);
      userPitch = clamp(userPitch + dy * k * 0.8, -0.4, 0.35);
      if (moved > 6) { hideHint(); setTour(false); }
    });
    function endDrag(e) {
      if (!dragging) return;
      dragging = false; root.classList.remove('dragging');
      if (e.type === 'pointerup' && moved < 6) {
        var r = cv.getBoundingClientRect();
        ndc.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
        ray.setFromCamera(ndc, camera);
        var hits = ray.intersectObjects(BIKES.filter(function (b) { return b.ready; }).map(function (b) { return b.sprite; }), false);
        if (hits.length) {
          var hit = BIKES.filter(function (b) { return b.sprite === hits[0].object; })[0];
          var i = ST.findIndex(function (s) { return s.bike === hit; });
          if (i !== cur) go(i);
        }
      }
    }
    cv.addEventListener('pointerup', endDrag);
    cv.addEventListener('pointercancel', endDrag);

    function resize() {
      var W = stage.clientWidth, H = stage.clientHeight;
      if (!W || !H) return;
      renderer.setSize(W, H, false);
      camera.aspect = W / H;
      camera.fov = W < 600 ? 60 : 52;
      camera.updateProjectionMatrix();
    }
    var ro = new ResizeObserver(resize); ro.observe(stage); resize();

    var visible = true;
    var vio = new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }, { threshold: 0.01 });
    vio.observe(root);

    /* ---------- run ---------- */
    var started = false, last = performance.now();
    function frame(ts) {
      requestAnimationFrame(frame);
      if (!visible || document.hidden) { last = ts; return; }
      var dt = Math.min(0.05, (ts - last) / 1000); last = ts;
      update(dt);
      renderer.render(scene, camera);
      overlays();
    }
    function start() {
      if (started) return; started = true;
      loadEl.classList.add('done');
      BIKES.forEach(function (b) { if (b.ready) b.f = -1; });
      requestAnimationFrame(frame);
      if (pending) { var p = pending; pending = null; p(); }
    }
    setTimeout(start, 20000); // never leave the loader up if one file stalls
    var pending = null;

    renderPanel(false); markStops();

    function byId(id) { return ST.findIndex(function (s) { return s.id === id; }); }
    return {
      go: function (id) { var i = byId(id); if (i < 0) return; if (started) go(i); else pending = function () { go(i); }; },
      tour: function (on) { if (started) setTour(on); else pending = function () { setTour(on); }; }
    };
  }

  window.VoltShowroom = { init: init };
})();
