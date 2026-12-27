import type { Frame } from "./island.ts";
import { createProgram, fullScreen, glslNoise } from "./program.ts";

export interface SkyView {
  from: number;
  to: number;
  blend: number;
  intro: number;
  x: number;
  y: number;
  scale: number;
  fade: readonly [number, number];
  text: readonly [number, number, number];
  textSide: "left" | "right" | "none";
}

const paint = `
uniform vec4 uScreen,uSpot,uBlend,uText;uniform vec3 uCursor;uniform vec2 uFade;uniform float uTime;out vec4 o;
${glslNoise}
vec4 hud(vec2 p){float r=length(p),a=atan(p.y,p.x);float haze=exp(-r*r*.42);
 float rings=0.;for(int i=0;i<5;i++){float f=float(i);float w=abs(r-(.74+f*.34));float turn=a+uTime*(.05+.03*f)*(mod(f,2.)*2.-1.);
 rings+=smoothstep(.05,.0,w)*step(.35,fract(turn*(2.+f)/6.2832*2.))*(1.-.13*f);}
 float ticks=smoothstep(.10,.0,abs(r-1.25))*step(.6,fract(a*60./6.2832));
 float cloud=layered(p*vec2(1.1,2.6)+vec2(uTime*.02,0.));
 vec3 c=mix(vec3(.12,.34,.98),vec3(1.,.66,.25),smoothstep(.2,.9,haze+.25*(cloud-.5)));
 return vec4(mix(c,vec3(.45,.9,1.),clamp(rings,0.,1.)*.7),haze*.34+rings*.42*exp(-r*.35)+ticks*.25+smoothstep(.5,.75,cloud)*.26);}
vec4 dawn(vec2 p){vec2 q=vec2(p.x*.7-uTime*.018,p.y*2.3);float c=layered(q+vec2(layered(q*1.4)*1.5,0.));float band=smoothstep(.44,.66,c);
 float glow=exp(-dot(p*vec2(.75,1.1),p*vec2(.75,1.1)));float rays=pow(noise(vec2(atan(p.y+.1,p.x)*7.,uTime*.12)),2.);
 vec3 col=mix(vec3(.78,.22,.42),vec3(1.,.70,.30),clamp(glow*1.2+.2*c,0.,1.));return vec4(col,band*(.22+.62*glow)+glow*.25+rays*.35*exp(-length(p)*.7));}
vec4 aurora(vec2 p){float t=0.,h=0.;for(int i=0;i<3;i++){float f=float(i);float line=-.62+f*.28+.24*sin(p.x*1.3+f*2.1+uTime*.13)+.10*sin(p.x*3.7-uTime*.21+f);
 float d=line-p.y;float ray=.4+.9*noise(vec2(p.x*9.+f*13.+uTime*.3,f));float v=d<0.?exp(d*14.):exp(-d*(2.6/ray));v*=ray*(.8-.17*f);if(v>t){t=v;h=clamp(d*1.2,0.,1.);}}
 float star=step(.9965,hash(floor(p*90.)))*(.5+.5*sin(uTime*2.+p.x*40.));
 return vec4(mix(vec3(.20,.95,.72),vec3(.38,.36,1.),h),t*.86+star*.7);}
vec4 sunset(vec2 p){vec2 s=p-vec2(.05,-.28);float r=length(s);float disc=smoothstep(1.12,1.08,r);float slit=smoothstep(.0,.08,sin(s.y*24.+uTime*.6)+1.25-max(0.,s.y+.25)*2.1);
 float glow=exp(-max(r-1.05,0.)*1.9);vec3 c=mix(vec3(1.,.78,.36),vec3(1.,.24,.52),smoothstep(-.9,.8,s.y));
 float cloud=smoothstep(.5,.72,layered(vec2(p.x*.8+uTime*.02,p.y*4.)));return vec4(mix(c,vec3(.62,.28,1.),(1.-disc)*.75),disc*slit*.62+glow*.30*(1.-disc)+cloud*.3*glow);}
vec4 strands(vec2 p){vec2 s=p-vec2(0.,-.30);float r=length(s),a=atan(s.y,s.x);float spoke=pow(abs(cos(a*9.+.12*sin(r*4.-uTime*.4))),46.);
 float sag=r+.055*abs(sin(a*9.));float ring=pow(.5+.5*cos(sag*17.-uTime*.35),13.);float mist=layered(p*vec2(1.2,2.4)+vec2(uTime*.03,0.));
 float moon=smoothstep(.20,.17,length(p-vec2(-.86,-.80)));float glow=exp(-r*.85);
 vec3 c=mix(vec3(.32,.26,.95),vec3(.42,.86,.98),clamp(glow+mist-.5,0.,1.));c=mix(c,vec3(1.,.96,.86),moon);
 return vec4(c,(spoke*.38+ring*.45)*(.25+glow)+smoothstep(.42,.75,mist)*.34*glow+moon*.95);}
vec4 pulse(vec2 p){vec2 s=p-vec2(0.,-.22);float r=length(s*vec2(1.,1.35)),a=atan(s.y,s.x);float arm=.5+.5*cos(a*3.+r*5.5-uTime*.32);float grain=noise(vec2(a*5.,r*6.-uTime*.4));
 float w=pow(arm,2.4)*(.4+.8*grain)*exp(-r*.62);vec3 c=mix(vec3(1.,.72,.28),vec3(.56,.26,1.),smoothstep(.15,1.5,r+.35*(grain-.5)));
 return vec4(c,w*.95+exp(-r*r*1.6)*.25);}
vec4 sky(float k,vec2 p){return k<.5?hud(p):k<1.5?dawn(p):k<2.5?aurora(p):k<3.5?sunset(p):k<4.5?strands(p):pulse(p);}
void main(){vec2 cell=floor(gl_FragCoord.xy);float g=uScreen.z;vec2 s=vec2((cell.x+.5+mod(cell.y,2.)*.5)*g,(cell.y+.5)*g);
 vec2 p=(s-uSpot.xy)/uSpot.z;vec4 a=sky(uBlend.x,p);
 if(uBlend.z>0.){vec4 b=sky(uBlend.y,p);float e=smoothstep(0.,1.,clamp(uBlend.z*1.9-.38*length(p)-.2*hash(cell),0.,1.));float wa=a.a*(1.-e),wb=b.a*e;a=vec4((a.rgb*wa+b.rgb*wb)/(wa+wb+1e-4),wa+wb);}
 a.a*=1.-smoothstep(uFade.x,uFade.y,s.y);
 float beside=uText.w<0.?smoothstep(uText.x-230.,uText.x-10.,s.x):smoothstep(uText.x+170.,uText.x-60.,s.x);
 a.a*=1.-abs(uText.w)*beside*smoothstep(uText.y-90.,uText.y,s.y)*smoothstep(uText.z+90.,uText.z,s.y);
 a.a*=mix(1.,.25,smoothstep(100.,50.,s.y));
 vec2 c=(s-uCursor.xy)/(uSpot.z*.42);a.a*=1.+1.5*uCursor.z*exp(-dot(c,c));
 a.a*=smoothstep(0.,1.,clamp(uBlend.w*2.-.5*length(p)-.2*hash(cell+9.),0.,1.));
 o=vec4(a.rgb,clamp(a.a,0.,1.));}`;

const textDim = { left: 0.92, right: -0.94, none: 0 };

const dots = `
uniform sampler2D uSky;uniform vec3 uGrid;out vec4 o;
void main(){vec2 p=vec2(gl_FragCoord.x,uGrid.y-gl_FragCoord.y)/uGrid.z;float g=uGrid.x,row=floor(p.y/g),shift=mod(row,2.)*.5,column=floor(p.x/g-shift);
 vec4 c=texelFetch(uSky,ivec2(max(column,0.),row),0);float r=g*(.07+.37*sqrt(c.a));float d=length(p-vec2(column+.5+shift,row+.5)*g);
 o=vec4(c.rgb*(.14+.62*c.a)*smoothstep(.015,.09,c.a)*clamp((r-d)*uGrid.z+.5,0.,1.),1.);}`;

export function createSkyRenderer(gl: WebGL2RenderingContext) {
  const painter = createProgram(gl, fullScreen, paint);
  const dotter = createProgram(gl, fullScreen, dots);
  const texture = gl.createTexture();
  const target = gl.createFramebuffer();
  const vao = gl.createVertexArray();
  let columns = 0;
  let rows = 0;

  function draw(view: SkyView, frame: Frame, pitch: number): void {
    const wide = Math.ceil(frame.width / pitch) + 1;
    const tall = Math.ceil(frame.height / pitch) + 1;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    if (wide !== columns || tall !== rows) {
      columns = wide;
      rows = tall;
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, wide, tall, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    }
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.bindVertexArray(vao);
    gl.bindFramebuffer(gl.FRAMEBUFFER, target);
    gl.viewport(0, 0, wide, tall);
    painter.use();
    painter.float("uScreen", frame.width, frame.height, pitch, 0);
    painter.float("uSpot", view.x, view.y, view.scale, 0);
    painter.float("uBlend", view.from, view.to, view.blend, view.intro);
    painter.float("uText", ...view.text, textDim[view.textSide]);
    painter.float("uCursor", ...frame.cursor);
    painter.float("uFade", ...view.fade);
    painter.float("uTime", frame.time);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    dotter.use();
    dotter.integer("uSky", 0);
    dotter.float("uGrid", pitch, gl.drawingBufferHeight, frame.ratio);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  return { draw };
}
