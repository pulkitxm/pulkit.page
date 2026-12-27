import { hash } from "../voxel/noise.ts";
import type { Frame } from "./island.ts";
import { createProgram, fullScreen, glslNoise } from "./program.ts";

export interface Pattern {
  shape: readonly [number, number, number, number];
  hue: readonly [number, number];
}

const fragment = `
uniform vec4 uScreen,uFrom,uTo,uHue;uniform vec4 uPlace;uniform vec3 uCursor;uniform float uTime,uBlend;out vec4 o;
${glslNoise}
vec3 tint(float h){return clamp(abs(mod(h*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.);}
float field(vec4 s,vec2 p){float t=uTime*.35;float a=s.z*6.283;vec2 q=mat2(cos(a),-sin(a),sin(a),cos(a))*p;float f=s.y;
 if(s.x<.5)return .5+.5*sin(length(q-vec2(.25,.1))*f*9.-t*3.);
 if(s.x<1.5)return .5+.25*(sin(length(q-vec2(.55,.2))*f*11.-t*3.)+sin(length(q+vec2(.5,.3))*f*11.-t*3.));
 if(s.x<2.5)return .5+.5*sin(atan(q.y,q.x)*floor(2.+s.w*4.)+log(length(q)+.05)*f*3.4-t*2.);
 if(s.x<3.5)return .5+.5*sin(layered(q*1.6+vec2(t*.12,s.w*9.))*f*13.-t);
 if(s.x<4.5){float v=0.;for(int i=0;i<5;i++){float k=float(i);v+=exp(-abs(q.y-(k-2.)*.24-.22*sin(q.x*f*1.5+k*1.1+t*1.6))*20.);}return min(v,1.);}
 if(s.x<5.5)return .5+.5*sin(q.x*f*7.+sin(q.y*4.+t)*1.3)*sin(q.y*f*7.+sin(q.x*3.-t)*1.3);
 vec2 g=fract(q*f*1.3+vec2(0.,t*.1))-.5;float d=max(abs(g.x),abs(g.y));return smoothstep(.12,.5,abs(d-.25+.2*sin(length(q)*4.-t*2.)))*.9;}
void main(){vec2 p=vec2(gl_FragCoord.x,uScreen.y*uScreen.z-gl_FragCoord.y)/uScreen.z;float g=uScreen.w;
 float row=floor(p.y/g),shift=mod(row,2.)*.5;vec2 c=vec2((floor(p.x/g-shift)+.5+shift)*g,(row+.5)*g);
 vec2 q=(c-uPlace.xy)/uPlace.z;float late=smoothstep(0.,1.,clamp(uBlend*1.8-length(q)*.35-hash(c)*.3,0.,1.));
 float v=mix(field(uFrom,q),field(uTo,q),late);vec2 k=(c-uCursor.xy)/110.;v+=uCursor.z*.5*exp(-dot(k,k)*1.5);
 float fade=uPlace.w>0.?smoothstep(uScreen.x*.3,uScreen.x*.78,c.x):.9*(1.-smoothstep(.2,.56,c.y/uScreen.y));
 fade*=smoothstep(0.,uScreen.y*.42,uScreen.y-c.y);
 float r=g*(.06+.46*v*v)*fade;float h=mix(mix(uHue.x,uHue.z,late),mix(uHue.y,uHue.w,late),clamp(v*.8+q.x*.25,0.,1.));
 vec3 ink=mix(tint(h),vec3(1.),.24+.4*v*v)*(.32+.78*v);
 o=vec4(ink*clamp((r-length(p-c))*uScreen.z+.5,0.,1.)*step(.35,r),1.);}`;

export function patternFor(name: string): Pattern {
  let seed = 7;
  for (const letter of name) {
    seed = (Math.imul(seed, 31) + (letter.codePointAt(0) ?? 0)) % 1_000_003;
  }
  const hue = hash(seed, 5);
  return {
    shape: [Math.floor(hash(seed, 1) * 7), 0.7 + hash(seed, 2) * 0.9, hash(seed, 3), hash(seed, 4)],
    hue: [hue, hue + 0.12 + hash(seed, 6) * 0.22],
  };
}

export function createPatternRenderer(gl: WebGL2RenderingContext) {
  const program = createProgram(gl, fullScreen, fragment);
  const vao = gl.createVertexArray();
  return (from: Pattern, to: Pattern, blend: number, beside: boolean, frame: Frame) => {
    const { width, height } = frame;
    program.use();
    program.float("uScreen", width, height, frame.ratio, width > 860 ? 10 : 8);
    program.float("uFrom", ...from.shape);
    program.float("uTo", ...to.shape);
    program.float("uHue", ...from.hue, ...to.hue);
    program.float(
      "uPlace",
      beside ? width * 0.76 : width * 0.5,
      height * 0.45,
      Math.min(width * 0.42, height * 0.62),
      beside ? 1 : 0,
    );
    program.float("uCursor", ...frame.cursor);
    program.float("uTime", frame.time);
    program.float("uBlend", blend);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.bindVertexArray(vao);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}
