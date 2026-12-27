import { hash } from "../voxel/noise.ts";
import { createProgram } from "./program.ts";

const letter =
  "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z";
const at =
  "M12 1.4A10.6 10.6 0 1 0 18.4 20.5L16.9 18.2A7.9 7.9 0 1 1 19.9 12V13.3A1.35 1.35 0 0 1 17.2 13.3V7.3H14.7V8.2A5 5 0 1 0 15.3 15.7A4.1 4.1 0 0 0 22.6 13.3V12A10.6 10.6 0 0 0 12 1.4ZM12 9.6A2.4 2.4 0 1 1 12 14.4A2.4 2.4 0 1 1 12 9.6Z";
const row = 0.56;
const column = 0.92;
const cells = 12;

const vertex = `
layout(location=0) in vec4 aSpot;layout(location=1) in vec4 aSeed;layout(location=2) in vec3 aNext;
uniform vec4 uScreen,uSpot,uMotion;uniform vec3 uCursor;uniform float uMorph;out vec2 vUv,vAt;flat out vec2 vCell;flat out float vLight;
mat3 turn(vec3 a){vec3 s=sin(a),c=cos(a);return mat3(c.y*c.z,c.y*s.z,-s.y,s.x*s.y*c.z-c.x*s.z,s.x*s.y*s.z+c.x*c.z,s.x*c.y,c.x*s.y*c.z+s.x*s.z,c.x*s.y*s.z-s.x*c.z,c.x*c.y);}
void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);vUv=q;float m=smoothstep(0.,1.,clamp(uMorph*1.7-aSeed.x*.7,0.,1.));float mid=sin(m*3.14159);vec3 spot=mix(aSpot.xyz,aNext,m);vAt=(q-.5)*vec2(spot.z,${row * 0.9});
 float t=clamp(uMotion.x*1.9-aSeed.x*.55-(12.-spot.y)/24.*.3,0.,1.);float e=1.-pow(1.-t,3.);float away=1.-e;
 vec3 start=vec3((aSeed.y-.5)*46.,-16.-aSeed.z*22.,(aSeed.w-.35)*34.);
 vec3 home=vec3(spot.xy-12.,float(gl_InstanceID)*.0006);home.y=-home.y;home.z+=mid*(3.+aSeed.y*9.);home.xy+=(aSeed.zw-.5)*mid*7.;
 vec3 p=mix(start,home,e);p.x+=sin(away*5.+aSeed.x*6.)*away*6.;
 float wave=sin(uMotion.y*1.2+spot.x*.42+spot.y*.3);p.z+=wave*.35*e;
 vec2 flat2=uSpot.xy+vec2(home.x,-home.y)*uSpot.z;float reach=length(flat2-uCursor.xy)/(uSpot.z*3.2);float lift=uCursor.z*exp(-reach*reach)*e;
 p.z+=lift*5.;vec3 spin=(aSeed.yzw-.5)*vec3(17.,15.,11.)*away+(aSeed.wyz-.5)*mid*5.+vec3(lift*(aSeed.y-.5)*1.4,lift*(aSeed.z-.5)*1.4,0.);
 p+=turn(spin)*vec3(vAt.x,-vAt.y,0.);
 p=turn(vec3(uMotion.w*.24,uMotion.z*.34-.16,0.))*p;
 float d=34./(34.-p.z);vec2 s=uSpot.xy+vec2(p.x,-p.y)*uSpot.z*d;
 vCell=vec2(mod(aSpot.w,${cells}.),floor(aSpot.w/${cells}.));vLight=(.45+.55*e)*(1.+lift*.5)*smoothstep(0.,.12,t+.02);
 gl_Position=vec4(s.x/uScreen.x*2.-1.,1.-s.y/uScreen.y*2.,-p.z/80.,1.);}`;
const fragment = `
in vec2 vUv,vAt;flat in vec2 vCell;flat in float vLight;uniform sampler2D uAtlas;out vec4 o;
void main(){vec2 uv=clamp(vUv,.02,.98);vec3 c=texture(uAtlas,(vCell+uv)/${cells}.).rgb;o=vec4(c*vLight*1.08,1.);}`;

interface Tile {
  x: number;
  y: number;
  width: number;
}

function fillGlyph(glyph: string): Tile[] {
  const context = document.createElement("canvas").getContext("2d");
  if (!context) {
    return [];
  }
  const path = new Path2D(glyph);
  const tiles: Tile[] = [];
  for (let y = row / 2; y < 24; y += row) {
    let start = -1;
    for (let x = 0; x <= 24; x += 0.04) {
      const inside = context.isPointInPath(path, x, y, "evenodd");
      if (inside && start < 0) {
        start = x;
      } else if (!inside && start >= 0) {
        const count = Math.max(1, Math.round((x - start) / column));
        const width = (x - start) / count;
        for (let index = 0; index < count && x - start > 0.2; index++) {
          tiles.push({ x: start + width * (index + 0.5), y, width: width * 0.94 });
        }
        start = -1;
      }
    }
  }
  return tiles;
}

export function createWallRenderer(gl: WebGL2RenderingContext, atlas: string) {
  const program = createProgram(gl, vertex, fragment);
  const tiles = fillGlyph(letter);
  const others = fillGlyph(at);
  const count = Math.max(tiles.length, others.length);
  const spread = (list: readonly Tile[], index: number) =>
    list[Math.floor((index * list.length) / count)] ?? { x: 12, y: 12, width: 0 };
  const data = new Float32Array(count * 11);
  for (let index = 0; index < count; index++) {
    const tile = spread(tiles, index);
    const other = spread(others, index);
    const image = Math.floor(hash(index, 3) * cells * cells);
    data.set(
      [
        tile.x,
        tile.y,
        tile.width,
        image,
        hash(index, 5),
        hash(index, 7),
        hash(index, 11),
        hash(index, 13),
        other.x,
        other.y,
        other.width,
      ],
      index * 11,
    );
  }
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  for (const slot of [0, 1, 2]) {
    gl.enableVertexAttribArray(slot);
    gl.vertexAttribPointer(slot, slot === 2 ? 3 : 4, gl.FLOAT, false, 44, slot * 16);
    gl.vertexAttribDivisor(slot, 1);
  }
  gl.bindVertexArray(null);
  const texture = gl.createTexture();
  const image = new Image();
  let ready = false;
  image.src = atlas;
  image.decode().then(() => {
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    ready = true;
  });

  return (view: {
    width: number;
    height: number;
    x: number;
    y: number;
    scale: number;
    show: number;
    time: number;
    morph: number;
    lean: readonly [number, number];
    cursor: readonly [number, number, number];
  }) => {
    if (!ready) {
      return;
    }
    program.use();
    program.integer("uAtlas", 0);
    program.float("uScreen", view.width, view.height, 0, 0);
    program.float("uSpot", view.x, view.y, view.scale, 0);
    program.float("uMotion", view.show, view.time, ...view.lean);
    program.float("uCursor", ...view.cursor);
    program.float("uMorph", view.morph);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.enable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.bindVertexArray(vao);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
    gl.bindVertexArray(null);
  };
}
