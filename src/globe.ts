import {
  AmbientLight, BufferAttribute, BufferGeometry, CanvasTexture, CircleGeometry, CylinderGeometry, DirectionalLight, DoubleSide, AdditiveBlending, BackSide, CustomBlending, OneFactor, OneMinusSrcAlphaFactor,
  Group, InstancedBufferAttribute, InstancedMesh, LatheGeometry, Mesh, MeshBasicMaterial, MeshStandardMaterial, Object3D, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Points, Scene, ShaderMaterial, SphereGeometry, SplineCurve, SRGBColorSpace, Texture, TextureLoader, TorusGeometry, Vector2, WebGLRenderer, LinearSRGBColorSpace,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { inHeart } from "./tree";
import type { Level } from "./quality";

// Осень в стеклянном шаре: объёмная сцена финала. Загружается отдельно, когда гость дошёл до дерева.
export type Words = { names: string; date: string; guest: string; wait: string };
const COUNT = { high: { leaves: 260, dust: 3400, dpr: 2 }, medium: { leaves: 150, dust: 2200, dpr: 1.5 }, light: { leaves: 80, dust: 1200, dpr: 1 } };
const FLOOR = -0.6;
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = (t: number) => t * t * (3 - 2 * t);
const rnd = (a: number, b: number) => a + Math.random() * (b - a);

export async function create(canvas: HTMLCanvasElement, level: Level) {
  const n = COUNT[level], low = level === "light";
  const gl = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  gl.setClearColor(0, 0); gl.outputColorSpace = SRGBColorSpace;
  const loader = new TextureLoader(), s = low ? "-s" : "";
  const load = async (name: string) => { const t = await loader.loadAsync(`/media/${name}.webp`); t.colorSpace = LinearSRGBColorSpace; t.anisotropy = 4; return t; };
  let day: Texture, dark: Texture, pair: Texture, pairDark: Texture, sheet: Texture, carpet: Texture;
  try { [day, dark, pair, pairDark, sheet, carpet] = await Promise.all(["day" + s, "night" + s, "wide-pair" + s, "wide-pair-dusk" + s, "leaves", "carpet"].map(load)); }
  catch (e) { gl.dispose(); throw e; }

  const scene = new Scene(), camera = new PerspectiveCamera(30, 0.5, 0.1, 60), ball = new Group(), all = new Group(); all.add(ball); scene.add(all);
  // Картинки уже в готовых цветах, поэтому собственные шейдеры выводят их без пересчёта.
  const u = { night: { value: 0 }, time: { value: 0 }, glass: { value: 0 } };
  const paint = (o: ConstructorParameters<typeof ShaderMaterial>[0]) => new ShaderMaterial({ toneMapped: false, ...o });
  const local = "varying vec3 p; varying vec2 v; varying vec3 n; varying vec3 e; void main(){ p=position; v=uv; vec4 m=modelViewMatrix*vec4(position,1.); n=normalize(normalMatrix*normal); e=normalize(-m.xyz); gl_Position=projectionMatrix*m; }";

  // Задняя стенка шара — долина; днём и ночью один и тот же вид.
  ball.add(new Mesh(new SphereGeometry(0.985, 48, 32), paint({ side: BackSide, uniforms: { a: { value: day }, b: { value: dark }, night: u.night, time: u.time },
    vertexShader: local, fragmentShader: `uniform sampler2D a,b; uniform float night,time; varying vec3 p; varying vec2 v; varying vec3 n; varying vec3 e;
    void main(){ vec2 q=p.xy; float k=dot(q,q); q*=mix(.86,1.,k); float x=.5+atan(p.x,-p.z)*.42; x=abs(mod(x+1.,2.)-1.); vec2 w=vec2(x,.43+q.y*.2645);
      vec3 c=mix(texture2D(a,w).rgb,texture2D(b,w).rgb*1.12,night); float t=.985+.015*sin(time*2.); gl_FragColor=vec4(c*mix(1.,.72,smoothstep(.72,1.,k))*t,1.); }` })));
  const floor = new Mesh(new CircleGeometry(Math.sqrt(0.97 - FLOOR * FLOOR), 48), paint({ uniforms: { a: { value: carpet }, night: u.night }, vertexShader: local,
    fragmentShader: "uniform sampler2D a; uniform float night; varying vec3 p; varying vec2 v; varying vec3 n; varying vec3 e; void main(){ vec3 c=texture2D(a,v).rgb; c*=mix(vec3(1.),vec3(.6,.46,.58),night); float d=length(p.xy-vec2(-.02,-.12)); c*=mix(.5,1.,smoothstep(.02,.3,d)); c+=vec3(.5,.26,.08)*night*smoothstep(.6,.0,d)*.6; gl_FragColor=vec4(c*mix(1.,.7,smoothstep(.5,.8,length(p.xy))),1.); }" }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = FLOOR; ball.add(floor);
  // Под землёй — плотный ворох листьев до самого дна.
  const pile = new Mesh(new SphereGeometry(0.975, 48, 14, 0, 6.2832, Math.acos(FLOOR / 0.975), Math.PI - Math.acos(FLOOR / 0.975)), paint({ uniforms: { a: { value: carpet }, night: u.night }, vertexShader: local,
    fragmentShader: "uniform sampler2D a; uniform float night; varying vec3 p; varying vec2 v; varying vec3 n; varying vec3 e; void main(){ vec3 c=texture2D(a,vec2(p.x*.75+.5,p.y*1.2+1.)).rgb*mix(vec3(1.),vec3(.62,.46,.55),night); gl_FragColor=vec4(c*mix(.45,.95,smoothstep(-.95,-.6,p.y))*mix(.55,1.,n.z),1.); }" })); ball.add(pile);
  // Пара и кошка — отдельные слои в глубине шара; win — окно картинки (x, y снизу, ширина, высота).
  const figure = (height: number, win: [number, number, number, number], cat: number) => new Mesh(new PlaneGeometry((height * win[2] * 0.5625) / win[3], height), paint({ transparent: true, uniforms: { a: { value: pair }, b: { value: pairDark }, night: u.night, win: { value: win }, cat: { value: cat } }, vertexShader: local,
    fragmentShader: "uniform sampler2D a,b; uniform float night,cat; uniform vec4 win; varying vec3 p; varying vec2 v; varying vec3 n; varying vec3 e; void main(){ vec2 w=win.xy+v*win.zw; vec4 x=texture2D(a,w),y=texture2D(b,w); vec4 c=mix(x,vec4(mix(y.rgb,x.rgb*.8,cat)*mix(vec3(1.62,1.42,1.36),vec3(1.,.9,.95),cat)+y.a*vec3(.035,.018,.012),y.a),night); c.a*=smoothstep(0.,.035,w.x); if(cat<.5&&w.x>.655&&w.y<.31) discard; if(c.a<.03) discard; gl_FragColor=c; }" }));
  const duo = figure(1.62, [0, 0, 1, 1], 0), cat = figure(0.4, [0.66, 0, 0.22, 0.31], 1);
  duo.position.set(0.1, FLOOR + 1.62 * 0.44, 0.12); duo.renderOrder = 3; cat.position.set(0.36, FLOOR + 0.19, 0.42); cat.renderOrder = 4; ball.add(duo, cat);

  // Листья живут по законам шара: их поднимает вихрь, они кружат и ложатся на землю.
  const shape = new PlaneGeometry(1, 1, 2, 2); { const p = shape.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, -(p.getX(i) ** 2 + p.getY(i) ** 2) * 0.55); shape.computeVertexNormals(); }
  shape.setAttribute("k", new InstancedBufferAttribute(Float32Array.from({ length: n.leaves }, () => Math.floor(rnd(0, 6))), 1));
  const leaves = new InstancedMesh(shape, paint({ side: DoubleSide, uniforms: { a: { value: sheet }, night: u.night },
    vertexShader: "attribute float k; varying vec2 v; varying float l; void main(){ v=vec2((k+.04+uv.x*.92)/6.,uv.y); mat4 m=modelViewMatrix*instanceMatrix; vec3 n=normalize((m*vec4(normal,0.)).xyz); l=.62+.5*abs(dot(n,normalize(vec3(-.4,.7,.6)))); gl_Position=projectionMatrix*m*vec4(position,1.); }",
    fragmentShader: "uniform sampler2D a; uniform float night; varying vec2 v; varying float l; void main(){ vec4 c=texture2D(a,v); if(c.a<.45) discard; gl_FragColor=vec4(c.rgb*l*mix(vec3(1.05),vec3(.95,.74,.72),night),1.); }" }), n.leaves);
  leaves.frustumCulled = false; leaves.renderOrder = 2; ball.add(leaves);
  type Leaf = { x: number; y: number; z: number; vx: number; vy: number; vz: number; rx: number; ry: number; rz: number; w: number; s: number; rest: boolean };
  const bits: Leaf[] = Array.from({ length: n.leaves }, () => { const a = rnd(0, 6.283), r = Math.sqrt(Math.random()) * 0.74; return { x: Math.cos(a) * r, y: FLOOR + 0.012, z: Math.sin(a) * r, vx: 0, vy: 0, vz: 0, rx: -1.57 + rnd(-0.35, 0.35), ry: rnd(-0.3, 0.3), rz: rnd(0, 6), w: rnd(0.4, 1), s: rnd(0.055, 0.115), rest: true }; });

  // Стекло: тонкий светлый край и блики окна.
  const glass = new Mesh(new SphereGeometry(1, 64, 48), paint({ transparent: true, depthWrite: false, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, uniforms: { on: u.glass, night: u.night }, vertexShader: local,
    fragmentShader: `uniform float on,night; varying vec3 p; varying vec2 v; varying vec3 n; varying vec3 e;
    float box(vec2 q,vec2 c,vec2 s,float r){ vec2 d=abs(q-c)-s; return 1.-smoothstep(0.,r,length(max(d,0.))); }
    void main(){ float f=1.-max(dot(n,e),0.); float rim=pow(f,3.2), edge=pow(f,9.); vec2 q=n.xy; float a=atan(q.y,q.x), r=length(q);
      float win=box(vec2(a,r),vec2(2.25,.8),vec2(.3,.045),.05)*.75+box(vec2(a,r),vec2(1.74,.82),vec2(.07,.03),.04)*.5;
      float low=box(vec2(a,r),vec2(-.85,.88),vec2(.45,.012),.06)*.45; float spot=smoothstep(.09,.0,length(q-vec2(-.42,.62)))*.5;
      vec3 c=mix(vec3(1.,.86,.66),vec3(1.,.72,.45),night)*rim*.5+vec3(1.,.96,.9)*(win+spot)+vec3(1.,.7,.4)*low+vec3(1.,.9,.75)*edge*.6;
      gl_FragColor=vec4(c*on,rim*.42*on); }` }));
  glass.renderOrder = 6; all.add(glass);

  // Деревянная подставка с золотом и табличкой.
  const mk = new PMREMGenerator(gl), room = new RoomEnvironment(); scene.environment = mk.fromScene(room, 0.05).texture; mk.dispose(); scene.environmentIntensity = 0.3;
  const wood = new MeshStandardMaterial({ color: "#4a1206", roughness: 0.3, metalness: 0.05 }), gold = new MeshStandardMaterial({ color: "#ffc766", envMapIntensity: 2.6, roughness: 0.24, metalness: 1 });
  const line = new SplineCurve([[0, -0.8], [0.52, -0.8], [0.63, -0.84], [0.66, -0.9], [0.62, -0.97], [0.66, -1.03], [0.82, -1.12], [0.9, -1.22], [0.9, -1.34], [0.97, -1.38], [0.97, -1.44], [0, -1.44]].map(([x, y]) => new Vector2(x, y)).reverse()).getPoints(90);
  const seg = low ? 40 : 72; all.add(new Mesh(new LatheGeometry(line, seg), wood));
  for (const [r, y, w] of [[0.645, -0.845, 0.024], [0.64, -0.985, 0.016], [0.965, -1.385, 0.018]]) { const t = new Mesh(new TorusGeometry(r, w, 10, seg), gold); t.rotation.x = Math.PI / 2; t.position.y = y; all.add(t); }
  const board = document.createElement("canvas"); board.width = 1024; board.height = 200; const plate = new CanvasTexture(board); plate.colorSpace = SRGBColorSpace; plate.anisotropy = 4;
  const tag = new Mesh(new CylinderGeometry(0.93, 0.93, 0.17, 40, 1, true, -0.52, 1.04), new MeshStandardMaterial({ map: plate, metalness: 0.55, roughness: 0.4, envMapIntensity: 2 })); tag.position.y = -1.275; all.add(tag);
  scene.add(new AmbientLight("#ffd9b0", 0.25)); const lamp = new DirectionalLight("#ffe2b8", 1.5); lamp.position.set(-3, 5, 6); scene.add(lamp);
  // Сияние за шаром и отсвет на столе.
  const spot = document.createElement("canvas"); spot.width = spot.height = 128; { const g = spot.getContext("2d")!, q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, "#fff"); q.addColorStop(0.35, "#ffffff70"); q.addColorStop(1, "#fff0"); g.fillStyle = q; g.fillRect(0, 0, 128, 128); }
  const soft = new CanvasTexture(spot), glow = (w: number, h: number, c: string, o: number) => new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ map: soft, color: c, transparent: true, opacity: o, blending: AdditiveBlending, depthWrite: false, toneMapped: false }));
  const halo = glow(4.6, 4.6, "#ff8a35", 0.5), shine = glow(3.2, 0.7, "#ff9a45", 0.42); halo.position.z = -1.3; halo.renderOrder = -2; shine.position.set(0, -1.47, 0.2); shine.renderOrder = -1; scene.add(halo, shine);

  // Искры вылетают из шара и складываются в слова.
  const N = n.dust, from = new Float32Array(N * 3), to = new Float32Array(N * 3), seed = new Float32Array(N * 2); for (let i = 0; i < N * 2; i++) seed[i] = Math.random();
  const dust = new BufferGeometry(); dust.setAttribute("position", new BufferAttribute(from, 3)); dust.setAttribute("to", new BufferAttribute(to, 3)); dust.setAttribute("seed", new BufferAttribute(seed, 2));
  const du = { t: { value: 0 }, show: { value: 0 }, time: u.time, size: { value: 10 }, a: { value: soft } };
  const cloud = new Points(dust, paint({ transparent: true, depthWrite: false, depthTest: false, blending: AdditiveBlending, uniforms: du,
    vertexShader: `attribute vec3 to; attribute vec2 seed; uniform float t,time,size; varying vec3 c; varying float o;
    void main(){ float k=clamp(t*1.55-seed.x*.55,0.,1.); k=k*k*(3.-2.*k); float w=sin(k*3.1416); float a=seed.y*6.283+k*5.;
      vec3 q=mix(position,to,k)+vec3(cos(a),sin(a*1.3)*.7,sin(a))*w*(.25+.45*seed.x); q+=.007*vec3(sin(time*2.+seed.x*40.),cos(time*1.7+seed.y*40.),0.);
      vec4 m=modelViewMatrix*vec4(q,1.); gl_Position=projectionMatrix*m; float b=.65+.35*sin(time*3.+seed.y*60.); gl_PointSize=size*(.55+.75*seed.x*seed.x+w*.7)/-m.z*b; o=b; c=mix(vec3(1.,.42,.1),vec3(1.,.74,.3),seed.y); }`,
    fragmentShader: "uniform sampler2D a; uniform float show; varying vec3 c; varying float o; void main(){ float m=texture2D(a,gl_PointCoord).r*texture2D(a,gl_PointCoord).a; gl_FragColor=vec4(c*m*1.5+m*m*m*.7,m*show*o); }" }));
  cloud.frustumCulled = false; cloud.renderOrder = 8; scene.add(cloud);
  // Под искрами проступает сама надпись, чтобы её легко было прочесть.
  const ink = document.createElement("canvas"); ink.width = 1024; ink.height = 420; const inkMap = new CanvasTexture(ink), WIDE = 2.62;
  const sign = new Mesh(new PlaneGeometry(WIDE, (WIDE * 420) / 1024), new MeshBasicMaterial({ map: inkMap, transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false })); sign.renderOrder = 7; scene.add(sign);

  let words: Words = { names: "", date: "", guest: "", wait: "" }, step = -1, formed = 0, rest = 0, energy = 0, spin = 0, turn = 0, push = 0, tilt = 0, nightTo = 0, w = 390, h = 800, dpr = 1, slow = 0, wide = 2.8, top = 1.95, still = true, below = 150, above = 74, need = 3.85;
  const fit = (g: CanvasRenderingContext2D, text: string, font: string, size: number, max: number) => { do { g.font = `${size}px ${font}`; size -= 4; } while (g.measureText(text).width > max && size > 24); };
  const script = '"Marck Script", cursive', head = '"Yeseva One", serif';
  function write(i: number) {
    const g = ink.getContext("2d", { willReadFrequently: true })!; g.clearRect(0, 0, 1024, 420); g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
    const put = (s: string, y: number, font: string, size: number, bold: number) => { fit(g, s, font, size, 980); g.fillStyle = g.strokeStyle = "#ffc65a"; g.lineWidth = bold; g.strokeText(s, 512, y); g.fillText(s, 512, y); };
    if (i === 0) put(words.names, 215, script, 190, 4);
    else if (i === 1) put(words.date, 215, head, 150, 1);
    else if (i === 2) {
      if (!words.guest) put(words.wait, 215, script, 190, 4);
      else { // Длинное обращение делится на две строки.
        const p = words.guest.split(" "), lines = words.guest.length > 18 && p.length > 1 ? p.reduce<string[]>((a, x) => { if ((a[0] + " " + x).length <= words.guest.length / 2 + 3 && a.length === 1) a[0] = (a[0] + " " + x).trim(); else a[1] = ((a[1] ?? "") + " " + x).trim(); return a; }, [""]) : [words.guest];
        const k = lines.length; lines.forEach((s, j) => put(s, k === 1 ? 135 : 75 + j * 125, script, k === 1 ? 165 : 128, 6)); put(words.wait, k === 1 ? 300 : 340, script, 118, 5);
      }
    } else { g.fillStyle = "#ff9a3c"; for (let y = 0; y < 400; y += 3) for (let x = 292; x < 732; x += 3) { const a = (x - 512) / 138, b = (222 - y) / 138; if (inHeart(a, b) && !inHeart(a * 1.22, b * 1.22 - 0.02)) g.fillRect(x, y, 3, 3); } }
    const d = g.getImageData(0, 0, 1024, 420).data, spots: number[] = []; for (let y = 0; y < 420; y += 2) for (let x = 0; x < 1024; x += 2) if (d[(y * 1024 + x) * 4 + 3] > 130) spots.push(x, y);
    // Тёплое свечение вокруг букв.
    const copy = document.createElement("canvas"); copy.width = 1024; copy.height = 420; copy.getContext("2d")!.drawImage(ink, 0, 0); g.save(); g.globalCompositeOperation = "destination-over"; g.shadowColor = "#ff7a1e"; g.shadowBlur = 34; g.drawImage(copy, 0, 0); g.restore(); inkMap.needsUpdate = true;
    return spots;
  }
  function next() {
    step = (step + 1) % 4; const spots = write(step), first = du.show.value < 0.05; if (!spots.length) return;
    for (let i = 0; i < N; i++) {
      // Каждая искра начинает оттуда, где закончила; первые вылетают из шара.
      if (first) { const a = rnd(0, 6.283), r = rnd(0, 0.7); from.set([Math.cos(a) * r, rnd(-0.4, 0.7), 0.9 + Math.sin(a) * r * 0.2], i * 3); } else for (let j = 0; j < 3; j++) from[i * 3 + j] = to[i * 3 + j];
      const k = Math.floor(Math.random() * (spots.length / 2)) * 2; to.set([(spots[k] / 1024 - 0.5) * WIDE, top - ((spots[k + 1] - 210) / 1024) * WIDE, 0], i * 3);
    }
    dust.attributes.position.needsUpdate = dust.attributes.to.needsUpdate = true; du.t.value = 0; formed = 0; rest = 0; sign.material.opacity = 0; sign.position.y = top; still = false;
  }
  const o = new Object3D();
  function drift(dt: number) {
    energy = Math.max(0.1, energy * 0.982 ** dt);
    for (let i = 0; i < bits.length; i++) {
      const b = bits[i];
      if (b.rest) { if (Math.random() < (0.0011 + (energy - 0.1) * 0.12) * dt) { b.rest = false; b.vy = rnd(0.012, 0.03) * (0.7 + energy); } }
      if (!b.rest) {
        const r = Math.hypot(b.x, b.z) + 0.05, f = energy * 0.0022;
        b.vx += (-b.z / r * f * 1.5 - b.x * f * 0.7 + rnd(-1, 1) * f * 0.7) * dt; b.vz += (b.x / r * f * 1.5 - b.z * f * 0.7 + rnd(-1, 1) * f * 0.7) * dt; b.vy += (-0.00042 * b.w + rnd(-0.4, 1) * f * 0.8) * dt;
        const q = 0.965 ** dt; b.vx *= q; b.vy *= q; b.vz *= q; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.rx += b.w * 0.045 * dt; b.rz += b.w * 0.03 * dt; b.ry += b.w * 0.02 * dt;
        const d = Math.hypot(b.x, b.y, b.z); if (d > 0.9) { const k = 0.9 / d; b.x *= k; b.y *= k; b.z *= k; const v = (b.vx * b.x + b.vy * b.y + b.vz * b.z) / 0.81; if (v > 0) { b.vx -= v * b.x * 1.3; b.vy -= v * b.y * 1.3; b.vz -= v * b.z * 1.3; } }
        if (b.y < FLOOR + 0.012 && b.vy < 0) { b.y = FLOOR + 0.012; b.vx = b.vy = b.vz = 0; b.rest = true; b.rx = -1.57 + rnd(-0.35, 0.35); b.ry = rnd(-0.3, 0.3); }
      }
      o.position.set(b.x, b.y, b.z); o.rotation.set(b.rx, b.ry, b.rz); o.scale.setScalar(b.s); o.updateMatrix(); leaves.setMatrixAt(i, o.matrix);
    }
    leaves.instanceMatrix.needsUpdate = true;
  }
  function frameUp(out: number) {
    // Из долины внутри шара камера отъезжает к столу, на котором он стоит.
    const e = ease(out), tan = Math.tan(Math.PI / 12), aspect = w / h, unit = Math.max(need / (h - above - below), wide / w), tall = h * unit, extra = (h - above - below) * unit - need, far = tall / 2 / tan;
    camera.aspect = aspect; camera.position.set(0, -0.02 + (tall / 2 - below * unit - 1.48 - extra * 0.45) * e, 2.05 * (far / 2.05) ** e); camera.updateProjectionMatrix();
    top = 1.86 + extra * 0.22; du.size.value = (gl.domElement.height / tall) * far * 0.042 * (low ? 1.35 : 1);
    u.glass.value = clamp((out - 0.12) / 0.4); halo.material.opacity = 0.5 * u.glass.value;
  }
  function plateText() {
    const g = board.getContext("2d")!, q = g.createLinearGradient(0, 0, 1024, 200); ["#c98a35", "#ffe3a0", "#d79a45", "#fff0bd", "#c1812f"].forEach((c, i) => q.addColorStop(i / 4, c)); g.fillStyle = q; g.fillRect(0, 0, 1024, 200);
    g.strokeStyle = "#6d2c12"; g.lineWidth = 5; g.strokeRect(14, 14, 996, 172); g.fillStyle = "#4f160b"; g.textAlign = "center"; g.textBaseline = "middle"; fit(g, words.names, script, 140, 900); g.fillText(words.names, 512, 104); plate.needsUpdate = true;
  }
  const size = (cw: number, ch: number, max = n.dpr) => { w = cw; h = ch; dpr = Math.min(devicePixelRatio || 1, max); gl.setPixelRatio(dpr); gl.setSize(cw, ch, false); };
  let lost = false; canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); lost = true; });
  drift(1); frameUp(0); await gl.compileAsync(scene, camera).catch(() => {});
  return {
    resize: size,
    /** Сколько места внизу занимают кнопки. */
    room(v: number) { below = v; },
    say(x: Words) { words = x; plateText(); if (step >= 0) { step = (step + 3) % 4; next(); } },
    /** Встряхнуть: вихрь листьев, день сменяется ночью, искры складывают следующую надпись. */
    shake(power = 1) { energy = Math.min(1.5, energy + power); push += rnd(-0.02, 0.02); nightTo = 1 - nightTo; next(); },
    stir(power: number) { energy = Math.min(1.5, energy + power); },
    drag(dx: number) { push += dx * 0.0007; },
    lean(v: number) { tilt = v; },
    lost: () => lost,
    /** out: 0 — внутри шара, 1 — шар стоит на столе. Возвращает true, когда пора шагнуть к новой надписи. */
    tick(out: number, dt: number) {
      if (lost) return;
      // Если телефон не успевает, картинка становится чуть мягче, а не дёргается.
      slow = clamp(slow + (dt > 2.2 ? 1 : -0.4), 0, 30); if (slow >= 30 && dpr > 0.8) { slow = 0; size(w, h, Math.max(0.8, dpr * 0.75)); }
      u.time.value += dt / 60; u.night.value += (nightTo - u.night.value) * (1 - Math.exp(-0.035 * dt));
      turn += push * dt; push *= 0.93 ** dt; turn += (tilt * 0.35 + Math.sin(u.time.value * 0.5) * 0.16 - turn) * 0.018 * dt; turn = clamp(turn, -0.85, 0.85); spin = turn; ball.rotation.y = spin; tag.rotation.y = 0;
      halo.scale.setScalar(1 + Math.sin(u.time.value * 1.6) * 0.04); drift(dt); frameUp(out);
      if (out > 0.8 && step < 0) next();
      if (step >= 0 && !still) { du.t.value = Math.min(1, du.t.value + 0.0085 * dt); if (du.t.value >= 1) { formed += dt; rest += dt; if (rest > 210) next(); } }
      const on = clamp((out - 0.72) / 0.2); du.show.value += (on - du.show.value) * 0.12 * dt; sign.material.opacity = clamp(formed / 40) * 0.8 * on;
      if (out < 0.3 && step >= 0) { step = -1; nightTo = 0; du.show.value = 0; formed = 0; still = true; }
      gl.render(scene, camera);
    },
    /** Снимок шара для открытки: искры сложены в имена. */
    shot(cw: number, ch: number) {
      const keep = { w, h, dpr, t: du.t.value, s: step, o: sign.material.opacity, sh: du.show.value, below, above }; wide = 2.25; need = 2.5; below = ch * 0.205; above = ch * 0.27; ball.rotation.y = 0.1;
      gl.setPixelRatio(1); w = cw; h = ch; gl.setSize(cw, ch, false); frameUp(1); du.show.value = 0; sign.material.opacity = 0; gl.render(scene, camera);
      const c = document.createElement("canvas"); c.width = cw; c.height = ch; c.getContext("2d")!.drawImage(gl.domElement, 0, 0);
      wide = 2.8; need = 3.85; below = keep.below; above = keep.above; du.show.value = keep.sh; sign.material.opacity = keep.o; w = keep.w; h = keep.h; gl.setPixelRatio(keep.dpr); gl.setSize(w, h, false); frameUp(1); gl.render(scene, camera); return c;
    },
  };
}
export type Globe = Awaited<ReturnType<typeof create>>;
