import { createProgram } from "./program.ts";

export interface RingLayout {
  width: number;
  height: number;
  focal: number;
  tilt: number;
  middle: number;
  arc: number;
  rise: number;
}

const segments = 20;
const vertex = `
uniform vec4 uScreen,uCard;uniform float uAngle;out vec2 vUv;
void main(){int q=gl_VertexID/6,c=gl_VertexID%6;ivec2 o=c==0?ivec2(0):c==1||c==4?ivec2(0,1):c==2||c==3?ivec2(1,0):ivec2(1);
 vUv=vec2(float(q+o.x)/${segments}.,float(o.y));float a=uAngle+(vUv.x-.5)*uCard.x;
 vec3 p=vec3(sin(a),(.5-vUv.y)*uCard.y-cos(a)*uCard.z,cos(a));float d=1.83-p.z;
 gl_Position=vec4(p.x*uScreen.z/uScreen.x*2.,p.y*uScreen.z/uScreen.y*2.+(1.-uScreen.w*2.)*d,0.,d);}`;
const fragment = `
in vec2 vUv;uniform sampler2D uImage;uniform vec4 uLook;uniform vec2 uSize;out vec4 o;
float shape(vec2 uv){vec2 p=abs((uv-.5)*uSize)-uSize*.5+uLook.w;return length(max(p,0.))+min(max(p.x,p.y),0.)-uLook.w;}
void main(){vec2 uv=gl_FrontFacing?vUv:vec2(1.-vUv.x,vUv.y);
 vec2 dx=dFdx(uv),dy=dFdy(uv);float edge=shape(uv);float soft=max(fwidth(edge),1e-4);
 float g=uLook.y;vec2 cell=(floor(gl_FragCoord.xy/g)+.5)*g,off=cell-gl_FragCoord.xy;
 vec2 at=clamp(uv+dx*off.x+dy*off.y,0.,1.);vec3 big=textureGrad(uImage,at,dx*g,dy*g).rgb;
 big=pow(big,vec3(.62))*1.12+vec3(.09,.09,.12);float light=dot(big,vec3(.3,.59,.11));float r=g*(.20+.36*sqrt(light));
 vec3 ink=big*clamp(r-length(off)+.5,0.,1.);
 vec3 photo=textureGrad(uImage,uv,dx,dy).rgb;
 float turn=smoothstep(0.,1.,clamp(uLook.x*1.5-.5*fract(sin(dot(floor(gl_FragCoord.xy/g),vec2(12.99,78.23)))*43758.5),0.,1.));
 o=vec4(mix(photo,ink,turn)*uLook.z,1.)*clamp(.5-edge/soft,0.,1.);}`;

export function createRingRenderer(gl: WebGL2RenderingContext, images: readonly string[]) {
  const program = createProgram(gl, vertex, fragment);
  const vao = gl.createVertexArray();
  const textures = images.map((source) => {
    const texture = gl.createTexture();
    const image = new Image();
    let ready = false;
    image.decoding = "async";
    image.src = source;
    image.decode().then(() => {
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, image);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      ready = true;
    });
    return { texture, ready: () => ready };
  });

  function draw(layout: RingLayout, angles: readonly number[], ratio: number, show: number): void {
    program.use();
    program.integer("uImage", 0);
    program.float("uScreen", layout.width, layout.height, layout.focal, layout.middle);
    program.float("uCard", layout.arc, layout.rise, layout.tilt, 0);
    gl.bindVertexArray(vao);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const sorted = angles
      .map((angle, index) => ({ angle, index, near: Math.cos(angle) }))
      .sort((left, right) => left.near - right.near);
    for (const { angle, index, near } of sorted) {
      const item = textures[index];
      if (!item?.ready()) {
        continue;
      }
      const facing = Math.max(0, Math.min(1, (near - 0.55) / 0.4));
      const dots = Math.max(1 - facing, 1 - Math.max(0, show - 0.62) * 3.2);
      program.float("uAngle", angle);
      program.float("uSize", layout.arc, layout.rise);
      program.float(
        "uLook",
        dots,
        Math.round((near > 0 ? 6 : 4) * ratio),
        (0.5 + 0.5 * (near * 0.5 + 0.5)) * Math.min(1, show * 2.4),
        0.012,
      );
      gl.bindTexture(gl.TEXTURE_2D, item.texture);
      gl.drawArrays(gl.TRIANGLES, 0, segments * 6);
    }
    gl.bindVertexArray(null);
  }

  return { draw };
}

export function projectCard(layout: RingLayout, angle: number) {
  const depth = 1.83 - Math.cos(angle);
  const zoom = layout.focal / depth;
  return {
    x: layout.width / 2 + Math.sin(angle) * zoom,
    y: layout.height * layout.middle + Math.cos(angle) * layout.tilt * zoom,
    width: layout.arc * zoom * Math.max(0.15, Math.abs(Math.cos(angle))),
    height: layout.rise * zoom,
  };
}
