import { clamp, still } from "./surface.ts";

const vertex = `#version 300 es
void main() {
  vec2 corner = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}`;

const fragment = `#version 300 es
precision highp float;
uniform sampler2D before, after;
uniform vec4 place, window, soft;
uniform vec2 shown, pan;
uniform float tall, ratio, pitch, turned, time;
out vec4 color;

float hash(vec2 cell) {
  uvec2 seed = uvec2(ivec2(floor(cell))) * uvec2(1597334673u, 3812015801u);
  uint mixed = (seed.x ^ seed.y) * 1597334673u;
  mixed ^= mixed >> 15;
  mixed *= 2246822519u;
  return float(mixed >> 8) / 16777216.0;
}

float cloud(vec2 at) {
  vec2 cell = floor(at), part = fract(at);
  part = part * part * (3.0 - 2.0 * part);
  return mix(
    mix(hash(cell), hash(cell + vec2(1, 0)), part.x),
    mix(hash(cell + vec2(0, 1)), hash(cell + vec2(1, 1)), part.x),
    part.y
  );
}

void main() {
  vec2 at = vec2(gl_FragCoord.x, tall - gl_FragCoord.y) / ratio;
  vec2 middle = (floor(at / pitch) + 0.5) * pitch;
  vec2 spot = (middle - place.xy) / place.zw;
  color = vec4(0.0);
  if (min(spot.x, spot.y) < 0.0 || max(spot.x, spot.y) > 1.0) return;
  if (middle.x < window.x || middle.y < window.y || middle.x > window.z || middle.y > window.w) return;
  vec2 near = clamp((middle - window.xy) / soft.xy, 0.0, 1.0);
  vec2 far = clamp((window.zw - middle) / soft.zw, 0.0, 1.0);
  float inner = min(near.x, far.x) * min(near.y, far.y);
  float seed = hash(middle / pitch + 0.5);
  float drift = cloud(middle / 90.0 + time * 0.12) * 0.6 + cloud(middle / 34.0 - time * 0.1) * 0.4;
  float ripe = clamp(inner * 1.75 - 0.5 * (1.0 - inner) * drift - 0.06 * seed, 0.0, 1.0);
  float turn = clamp(turned * 2.0 - (spot.x * 0.55 + seed * 0.2 + drift * 0.25), 0.0, 1.0);
  float shut = smoothstep(0.0, 0.42, turn) * (1.0 - smoothstep(0.58, 1.0, turn));
  ripe *= mix(1.0, 0.3, shut);
  bool old = turn < 0.5;
  ripe *= smoothstep(0.0, 1.0, (old ? shown.x : shown.y) * 2.4 - seed * 0.5 - drift * 0.6 - 0.1);
  vec2 shift = vec2(0.0, old ? pan.x : pan.y);
  vec2 fine = (at - place.xy) / place.zw + shift;
  spot += shift;
  float level = log2(pitch * float(textureSize(before, 0).x) / place.z) - 0.3;
  vec3 mean = old ? textureLod(before, spot, level).rgb : textureLod(after, spot, level).rgb;
  vec3 sharp = old ? texture(before, fine).rgb : texture(after, fine).rgb;
  float light = max(mean.r, max(mean.g, mean.b));
  float whole = smoothstep(0.55, 0.95, ripe);
  float radius = mix((0.1 + 0.4 * sqrt(light)) * smoothstep(0.0, 0.5, ripe), 0.76, whole);
  float edge = 1.0 / (pitch * ratio);
  float inside = clamp((radius - length(fract(at / pitch) - 0.5)) / edge + 0.5, 0.0, 1.0);
  inside *= step(0.004, ripe);
  color = vec4(min(mix(mean * 1.12, sharp, whole), 1.0) * inside, inside);
}`;

const names = [
  "before",
  "after",
  "place",
  "window",
  "soft",
  "tall",
  "ratio",
  "pitch",
  "shown",
  "pan",
  "turned",
  "time",
];

type Four = [number, number, number, number];

export interface Placement {
  place: Four;
  window: Four;
  soft: Four;
  pitch: number;
}

interface Side {
  picture: string;
  shown: number;
  pan: number;
}

export interface Showing {
  before: Side;
  after: Side;
  turned: number;
}

interface Pictures {
  ready: (picture: string) => boolean;
  film: (picture: string, video: HTMLVideoElement) => void;
  show: (
    showing: Showing | undefined,
    placement: Placement | undefined,
    delta: number,
    now: number,
  ) => boolean;
}

function link(gl: WebGL2RenderingContext): WebGLProgram {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type);
    if (shader) {
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
  }
  gl.linkProgram(program);
  return program;
}

function locate(gl: WebGL2RenderingContext, program: WebGLProgram) {
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program) ?? "The picture shader did not link");
  }
  gl.useProgram(program);
  const at = Object.fromEntries(names.map((name) => [name, gl.getUniformLocation(program, name)]));
  gl.uniform1i(at.before ?? null, 0);
  gl.uniform1i(at.after ?? null, 1);
  return at;
}

export function createPictures(canvas: HTMLCanvasElement): Pictures | undefined {
  const gl = canvas.getContext("webgl2", { antialias: false, premultipliedAlpha: true });
  if (!gl) {
    return undefined;
  }
  canvas.addEventListener("webglcontextlost", () => {
    document.documentElement.classList.add("no-dots");
  });
  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  const program = link(gl);
  gl.bindVertexArray(gl.createVertexArray());
  let at: ReturnType<typeof locate> | undefined;
  const textures = new Map<string, WebGLTexture | undefined>();
  const arrived = new Map<string, number>();
  const films = new Map<string, { video: HTMLVideoElement; seen: number }>();

  const paint = (texture: WebGLTexture, picture: TexImageSource) => {
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
    gl.generateMipmap(gl.TEXTURE_2D);
  };

  const load = async (source: string) => {
    textures.set(source, undefined);
    const image = new Image();
    image.src = source;
    await image.decode();
    const texture = gl.createTexture();
    paint(texture, image);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    textures.set(source, texture);
  };

  const appear = ({ picture, shown }: Side, delta: number) => {
    if (!textures.get(picture)) {
      return 0;
    }
    const carried = document.documentElement.classList.contains("carried");
    const whole = still || carried || shown === 0;
    const amount = whole ? 1 : clamp((arrived.get(picture) ?? 0) + delta / 1700);
    arrived.set(picture, amount);
    return amount * shown;
  };

  return {
    ready: (picture) => at !== undefined && textures.get(picture) !== undefined,
    film(picture, video) {
      films.set(picture, { video, seen: 0 });
    },
    show(showing, placement, delta, now) {
      const { before, after, turned } = showing ?? {};
      for (const side of [before, after]) {
        if (side && !textures.has(side.picture)) {
          load(side.picture).catch(() => undefined);
        }
      }
      if (!at) {
        if (parallel && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) {
          return true;
        }
        at = locate(gl, program);
      }
      const pace = before === after ? delta / 2 : delta;
      const shown = [before, after].map((side) => (side ? appear(side, pace) : 0));
      const film = films.get(after?.picture ?? "");
      const screen = textures.get(after?.picture ?? "");
      if (film && screen && film.video.readyState > 1 && film.video.currentTime !== film.seen) {
        film.seen = film.video.currentTime;
        paint(screen, film.video);
      }
      const old = textures.get(before?.picture ?? "") ?? screen;
      const ratio = Math.min(2, devicePixelRatio || 1);
      const { clientWidth: width, clientHeight: height } = canvas;
      const [wide, tall] = [Math.round(width * ratio), Math.round(height * ratio)];
      if (canvas.width !== wide || canvas.height !== tall) {
        [canvas.width, canvas.height] = [wide, tall];
      }
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (!(before && after && old && placement) || Math.max(...shown) === 0) {
        return [before, after].some((side) => side && side.shown > 0);
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, old);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, screen ?? old);
      gl.uniform4f(at.place ?? null, ...placement.place);
      gl.uniform4f(at.window ?? null, ...placement.window);
      gl.uniform4f(at.soft ?? null, ...placement.soft);
      gl.uniform1f(at.tall ?? null, canvas.height);
      gl.uniform1f(at.ratio ?? null, ratio);
      gl.uniform1f(at.pitch ?? null, placement.pitch);
      gl.uniform2f(at.shown ?? null, shown[0] ?? 0, shown[1] ?? 0);
      gl.uniform2f(at.pan ?? null, before.pan, after.pan);
      gl.uniform1f(at.turned ?? null, turned ?? 1);
      gl.uniform1f(at.time ?? null, still ? 0 : now / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      return !(still && old && screen);
    },
  };
}
