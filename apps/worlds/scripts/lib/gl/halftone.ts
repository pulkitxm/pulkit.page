import type { Frame } from "./island.ts";
import { createProgram, fullScreen, glslNoise } from "./program.ts";

interface Picture {
  texture: WebGLTexture;
  ready: Promise<void>;
  video?: HTMLVideoElement;
}

export interface HalftoneView {
  left: number;
  top: number;
  width: number;
  height: number;
  reach: number;
}

const fragment = `
uniform sampler2D uFrom,uTo;uniform vec4 uScreen,uRect,uTurn;uniform vec3 uCursor;out vec4 o;
${glslNoise}
float inside(vec2 p){vec2 q=abs(p-uRect.xy-uRect.zw*.5)-uRect.zw*.5;return -(length(max(q,0.))+min(max(q.x,q.y),0.));}
vec3 look(sampler2D image,vec2 p,float blur){return textureLod(image,(p-uRect.xy)/uRect.zw,blur).rgb;}
void main(){vec2 p=vec2(gl_FragCoord.x,uScreen.y*uScreen.z-gl_FragCoord.y)/uScreen.z;float g=uScreen.w;
 float row=floor(p.y/g),shift=mod(row,2.)*.5;vec2 c=vec2((floor(p.x/g-shift)+.5+shift)*g,(row+.5)*g);
 vec2 origin=uRect.xy+uRect.zw*vec2(uTurn.z,.5);float away=length((c-origin)/uRect.zw);
 float t=clamp(uTurn.x*2.-away*.8-hash(c)*.2,0.,1.);bool late=t>.5;float swing=abs(cos(3.14159*t));
 float has=late?1.:uTurn.y;float edge=inside(c)+(hash(c+7.)-.5)*uTurn.w*.22;
 float whole=smoothstep(2.,uTurn.w*.42,edge)*smoothstep(.86,1.,swing);
 vec2 k=(p-uCursor.xy)/90.;whole*=1.-.9*uCursor.z*exp(-dot(k,k)*1.4);
 vec3 dotted=late?look(uTo,c,2.5):look(uFrom,c,2.5);vec3 sharp=late?look(uTo,p,0.):look(uFrom,p,0.);
 float outer=1.-smoothstep(0.,uTurn.w,-edge);float light=dot(dotted,vec3(.3,.59,.11));
 float r=g*mix(.12+.46*sqrt(light),.78,whole)*mix(.25,1.,swing)*outer;
 float ink=clamp((r-length(p-c))*uScreen.z+.5,0.,1.)*smoothstep(.02,.2,outer);
 o=vec4(mix(pow(dotted,vec3(.85))*1.1,sharp,whole)*mix(ink,1.,whole*step(0.,inside(p)))*has,1.);}`;

export function createHalftone(gl: WebGL2RenderingContext) {
  const program = createProgram(gl, fullScreen, fragment);
  const vao = gl.createVertexArray();
  const pictures = new Map<string, Picture>();
  let from: Picture | undefined;
  let to: Picture | undefined;
  let turn = 1;
  let side = 0.5;

  const smoothTexture = () => {
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
  };

  const load = (source: string): Picture => {
    const known = pictures.get(source);
    if (known) {
      return known;
    }
    const texture = gl.createTexture();
    const image = new Image();
    image.src = source;
    const ready = image.decode().then(() => {
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, image);
      gl.generateMipmap(gl.TEXTURE_2D);
      smoothTexture();
    });
    const picture = { texture, ready };
    pictures.set(source, picture);
    return picture;
  };

  async function show(source: string, origin = 0.5): Promise<void> {
    const next = load(source);
    await next.ready;
    if (next === to) {
      return;
    }
    from = to;
    to = next;
    turn = 0;
    side = origin;
  }

  function play(video: HTMLVideoElement): void {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    smoothTexture();
    from = to;
    to = { texture, ready: Promise.resolve(), video };
    turn = 0;
    side = 0.5;
  }

  function refresh({ texture, video }: Picture): void {
    if (video && video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, video);
      gl.generateMipmap(gl.TEXTURE_2D);
    }
  }

  function draw(view: HalftoneView, frame: Frame & { delta: number }, length: number): void {
    if (!to) {
      return;
    }
    refresh(to);
    turn = length === 0 ? 1 : Math.min(1, turn + frame.delta / length);
    program.use();
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, to.texture);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, (from ?? to).texture);
    program.integer("uFrom", 0);
    program.integer("uTo", 1);
    program.float("uScreen", frame.width, frame.height, frame.ratio, frame.width > 860 ? 9 : 7);
    program.float("uRect", view.left, view.top, view.width, view.height);
    program.float("uTurn", turn, from ? 1 : 0, side, view.reach);
    program.float("uCursor", ...frame.cursor);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.bindVertexArray(vao);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  return { show, play, draw };
}
