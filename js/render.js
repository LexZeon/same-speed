// 🟢 HOW IT WORKS: This file turns scene shapes into pixels with WebGL 2. Most gameplay changes belong elsewhere.
// 🟣 BEGINNER TIP: The scene is assembled by add(), rendered by draw(), and emptied by clear(). Keep that order.

const BOX = 0, SPIKE = 1, STROKE = 2;

function createRenderer(canvas) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;

  const program = (vs, fs) => {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, '#version 300 es\nprecision highp float;\n' + src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
    const u = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); }
    return { p, u };
  };

  const scene = program(`
    layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNor;
    layout(location=2) in vec4 iPos;   // x y z, turn
    layout(location=3) in vec4 iSize;  // x y z, stretch
    layout(location=4) in vec4 iTone;  // fill, outline, outline width, shading
    layout(location=5) in vec4 iColor; // r g b, amount
    uniform mat4 uVP; uniform float uFocus; uniform vec2 uBend;
    out vec3 vLocal, vHalf, vNor, vFlat; out vec4 vTone, vColor; out float vFar;
    vec2 turn(vec2 v) { float c = cos(iPos.w), s = sin(iPos.w); return vec2(c*v.x - s*v.y, s*v.x + c*v.y); }
    void main() {
      vec3 p = aPos * iSize.xyz;
      vLocal = p; vHalf = iSize.xyz * .5; vFlat = aNor; vNor = vec3(turn(aNor.xy), aNor.z);
      p.xy = turn(p.xy); p.x *= iSize.w; p.y /= iSize.w; p += iPos.xyz;
      float d = p.x - uFocus;          // the world curves away from the box in both directions
      p.z += uBend.x * d * d; p.y -= uBend.y * d * d;
      vFar = abs(d); vTone = iTone; vColor = iColor;
      gl_Position = uVP * vec4(p, 1.);
    }`, `
    in vec3 vLocal, vHalf, vNor, vFlat; in vec4 vTone, vColor; in float vFar;
    uniform float uPaper; uniform vec2 uFog; out vec4 o;
    void main() {
      vec3 n = normalize(vNor), e3 = vHalf - abs(vLocal) + abs(vFlat) * 1e3;
      vec3 col = mix(vec3(vTone.x), vColor.rgb, vColor.a);
      float lit = max(n.y, 0.) + abs(n.z) * .45;
      col += vTone.w * (vec3(lit) - col);
      if (vTone.z > 0.) {
        float e = min(e3.x, min(e3.y, e3.z)), aa = fwidth(e), w = max(vTone.z, aa);
        col = mix(vec3(vTone.y), col, smoothstep(w - aa * .5, w + aa * .5, e));
      }
      o = vec4(mix(col, vec3(uPaper), smoothstep(uFog.x, uFog.y, vFar)), 1.);
    }`);

  // Peripheral blur: smears the picture the way the world is really moving, more towards the edges.
  const post = program(`
    out vec2 vUv;
    void main() { vec2 p = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1.; vUv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`, `
    in vec2 vUv; out vec4 o;
    uniform sampler2D uTex; uniform vec3 uFlow; uniform vec4 uClear; uniform float uAspect, uBlur;
    void main() {
      if (uBlur < .001) { o = texture(uTex, vUv); return; }
      vec2 p = vUv * 2. - 1., ab = uClear.zw - uClear.xy, q = p - uClear.xy; // the box and the road ahead stay sharp
      q -= ab * clamp(dot(q, ab) / max(dot(ab, ab), 1e-4), 0., 1.);
      float m = smoothstep(.45, 1.35, length(q * vec2(min(uAspect, 1.4), 1.)));
      vec2 dir = uFlow.xy - p * uFlow.z; dir /= max(length(dir), 1e-3);
      float j = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
      vec3 c = vec3(0.);
      for (int i = 0; i < 16; i++) c += texture(uTex, vUv + dir * ((float(i) + j) / 16. - .5) * m * uBlur).rgb;
      o = vec4(c / 16., 1.);
    }`);

  // The three shapes, each one unit big and centred on zero.
  const quad = (a, b, c, d, n) => [a, b, c, a, c, d].flatMap(v => [...v, ...n]);
  const box = [];
  for (let axis = 0; axis < 3; axis++) for (const s of [-1, 1]) {
    const v = (a, b) => { const p = [0, 0, 0]; p[axis] = s / 2; p[(axis + 1) % 3] = a / 2; p[(axis + 2) % 3] = b / 2; return p; };
    const n = [0, 0, 0]; n[axis] = s;
    box.push(...quad(v(-1, -1), v(1, -1), v(1, 1), v(-1, 1), n));
  }
  const spike = [], top = [0, .5, 0], k = 1 / Math.sqrt(5);
  for (const [nx, nz] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
    const n = [nx * 2 * k, k, nz * 2 * k];
    for (const v of [[nx / 2 - nz / 2, -.5, nz / 2 + nx / 2], [nx / 2 + nz / 2, -.5, nz / 2 - nx / 2], top]) spike.push(...v, ...n);
  }
  const stroke = [], N = 12, half = i => Math.sqrt(Math.max(0, 1 - Math.abs(2 * i / N - 1) ** 2.2)) / 2;
  for (let i = 0; i < N; i++) {
    const x0 = i / N - .5, x1 = (i + 1) / N - .5, a = half(i), b = half(i + 1);
    for (const s of [-1, 1]) stroke.push(
      ...quad([x0, s * a, -a], [x1, s * b, -b], [x1, s * b, b], [x0, s * a, a], [0, s, 0]),
      ...quad([x0, -a, s * a], [x1, -b, s * b], [x1, b, s * b], [x0, a, s * a], [0, 0, s]));
  }
  const FLOATS = 16;
  const meshes = [box, spike, stroke].map(data => {
    const vao = gl.createVertexArray(), vb = gl.createBuffer(), ib = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    for (const i of [0, 1]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, i * 12); }
    gl.bindBuffer(gl.ARRAY_BUFFER, ib);
    for (let i = 0; i < 4; i++) { gl.enableVertexAttribArray(2 + i); gl.vertexAttribPointer(2 + i, 4, gl.FLOAT, false, 64, i * 16); gl.vertexAttribDivisor(2 + i, 1); }
    return { vao, ib, verts: data.length / 6, data: new Float32Array(FLOATS * 512), n: 0 };
  });

  const empty = gl.createVertexArray();
  let W = 0, H = 0, msaa, target, tex, depth, color;
  const resize = (w, h) => {
    if (w === W && h === H) return;
    W = w; H = h;
    for (const x of [msaa, target]) if (x) gl.deleteFramebuffer(x);
    for (const x of [depth, color]) if (x) gl.deleteRenderbuffer(x);
    if (tex) gl.deleteTexture(tex);
    const samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
    const rb = (format, at) => { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, format, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, at, gl.RENDERBUFFER, r); return r; };
    gl.bindFramebuffer(gl.FRAMEBUFFER, msaa = gl.createFramebuffer());
    color = rb(gl.RGBA8, gl.COLOR_ATTACHMENT0); depth = rb(gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT);
    gl.bindFramebuffer(gl.FRAMEBUFFER, target = gl.createFramebuffer());
    gl.bindTexture(gl.TEXTURE_2D, tex = gl.createTexture());
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  };

  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
  const matrix = (cam, aspect) => {
    const f = unit(sub(cam.target, cam.eye)), r0 = unit(cross(f, [0, 1, 0])), u0 = cross(r0, f);
    const c = Math.cos(cam.roll), s = Math.sin(cam.roll);
    const r = r0.map((v, i) => v * c + u0[i] * s), u = u0.map((v, i) => v * c - r0[i] * s);
    const y = 1 / Math.tan(cam.fov / 2), x = y / aspect, near = .15, far = 260, a = (far + near) / (near - far), b = 2 * far * near / (near - far);
    const rows = [[...r.map(v => v * x), -dot(r, cam.eye) * x], [...u.map(v => v * y), -dot(u, cam.eye) * y], [...f.map(v => -v * a), dot(f, cam.eye) * a + b], [...f, -dot(f, cam.eye)]];
    const m = new Float32Array(16);
    rows.forEach((row, i) => row.forEach((v, j) => { m[j * 4 + i] = v; }));
    return m;
  };

  return {
    lost: () => gl.isContextLost(),

    // tone and line go from 0 black to 1 white. shade is how strongly the faces differ. rgb replaces the tone.
    add(mesh, x, y, z, sx, sy, sz, tone, shade = 0, line = 0, lineWidth = 0, turn = 0, stretch = 1, rgb = null) {
      const m = meshes[mesh], i = m.n++ * FLOATS;
      if (i + FLOATS > m.data.length) { const d = new Float32Array(m.data.length * 2); d.set(m.data); m.data = d; }
      const d = m.data;
      d[i] = x; d[i + 1] = y; d[i + 2] = z; d[i + 3] = turn; d[i + 4] = sx; d[i + 5] = sy; d[i + 6] = sz; d[i + 7] = stretch;
      d[i + 8] = tone; d[i + 9] = line; d[i + 10] = lineWidth; d[i + 11] = shade;
      d[i + 12] = rgb ? rgb[0] : 0; d[i + 13] = rgb ? rgb[1] : 0; d[i + 14] = rgb ? rgb[2] : 0; d[i + 15] = rgb ? 1 : 0;
    },

    clear() { for (const m of meshes) m.n = 0; },

    // rect is where on the canvas this camera draws: x, y from the bottom, width, height, in pixels.
    draw(cam, rect, { paper, focus, bend, fog, blur }) {
      const [x, y, w, h] = rect, vp = matrix(cam, w / h);
      resize(w, h);
      gl.bindFramebuffer(gl.FRAMEBUFFER, msaa); gl.viewport(0, 0, w, h);
      gl.clearColor(paper, paper, paper, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST); gl.useProgram(scene.p);
      gl.uniformMatrix4fv(scene.u.uVP, false, vp); gl.uniform1f(scene.u.uFocus, focus); gl.uniform2f(scene.u.uBend, bend[0], bend[1]);
      gl.uniform1f(scene.u.uPaper, paper); gl.uniform2f(scene.u.uFog, fog[0], fog[1]);
      for (const m of meshes) {
        if (!m.n) continue;
        gl.bindVertexArray(m.vao); gl.bindBuffer(gl.ARRAY_BUFFER, m.ib);
        gl.bufferData(gl.ARRAY_BUFFER, m.data.subarray(0, m.n * FLOATS), gl.DYNAMIC_DRAW);
        gl.drawArraysInstanced(gl.TRIANGLES, 0, m.verts, m.n);
      }
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, msaa); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, target);
      gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(x, y, w, h); gl.disable(gl.DEPTH_TEST);
      gl.useProgram(post.p); gl.bindVertexArray(empty); gl.bindTexture(gl.TEXTURE_2D, tex);
      const spot = d => { const c = [0, 1, 3].map(i => vp[i] * (focus + d) + vp[4 + i] * (cam.target[1] - bend[1] * d * d) + vp[8 + i] * bend[0] * d * d + vp[12 + i]); return [c[0] / Math.max(c[2], .5), c[1] / Math.max(c[2], .5)]; };
      gl.uniform3f(post.u.uFlow, vp[0], vp[1], vp[3]); gl.uniform4f(post.u.uClear, ...spot(0), ...spot(16));
      gl.uniform1f(post.u.uAspect, w / h); gl.uniform1f(post.u.uBlur, blur);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
