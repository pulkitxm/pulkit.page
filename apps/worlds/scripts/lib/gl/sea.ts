import type { Frame } from "./island.ts";
import { createProgram, glslNoise } from "./program.ts";

const vertex = `
layout(location=0) in vec2 aSpot;uniform vec4 uScreen;uniform vec3 uCursor;uniform vec2 uSea;uniform float uTime;uniform sampler2D uAbove;out vec3 vColor;
${glslNoise}
void main(){float n=aSpot.y,deep=uScreen.y-uSea.x,y=uSea.x+deep*pow(n,1.6);float z=1./(.035+n);float x=aSpot.x*uScreen.x;
 float u=(x-uScreen.x*.5)*z*.0075,v=z*6.;
 float w=sin(u*1.1+v*1.4+uTime*.8)*.5+sin(u*2.3-v*.9-uTime*.55)*.3+(noise(vec2(u*1.5+uTime*.12+50.,v*1.5+uTime*.4+50.))-.5)*1.3;
 vec2 c=(vec2(x,y)-uCursor.xy)*vec2(1.,2.2)/150.;float r=length(c);w+=uCursor.z*exp(-r*r*2.)*1.6*cos(r*8.-uTime*6.);
 vec2 at=vec2(x+w*(4.+20.*n),uSea.x+36.-(y-uSea.x)*1.6);vec2 uv=vec2(at.x/uScreen.x,1.-at.y/uScreen.y);
 vec3 seen=(textureLod(uAbove,uv,2.5).rgb*.6+textureLod(uAbove,uv,4.).rgb*.4)*step(0.,at.y);
 float crest=pow(max(0.,w),2.);float edge=smoothstep(0.,.2,n)*uSea.y;
 vColor=(vec3(.30,.40,.62)*(.13+.5*crest)+seen*1.9)*edge*(1.-.35*n);
 y-=w*(1.+11.*n);float s=(.9+2.*n)*uScreen.z;vColor*=min(1.,s/1.4);gl_PointSize=max(s,1.4)+.6;
 gl_Position=edge<.01?vec4(2.,2.,2.,1.):vec4(x/uScreen.x*2.-1.,1.-y/uScreen.y*2.,.995,1.);}`;
const fragment = `
in vec3 vColor;out vec4 o;void main(){vec2 q=gl_PointCoord*2.-1.;if(dot(q,q)>1.)discard;o=vec4(vColor,1.);}`;

export function createSeaRenderer(gl: WebGL2RenderingContext) {
  const program = createProgram(gl, vertex, fragment);
  const vao = gl.createVertexArray();
  const buffer = gl.createBuffer();
  const above = gl.createTexture();
  let count = 0;
  let known = 0;
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);

  function layDots(width: number): void {
    known = width;
    const columns = Math.ceil(width / 5.5);
    const rows = 104;
    const spots = new Float32Array(columns * rows * 2);
    count = columns * rows;
    for (let index = 0; index < count; index++) {
      const row = Math.floor(index / columns);
      spots[index * 2] = ((index % columns) + (row % 2) * 0.5) / columns;
      spots[index * 2 + 1] = (row + 0.5) / rows;
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, spots, gl.STATIC_DRAW);
  }

  return (frame: Frame, horizon: number, strength: number) => {
    if (known !== frame.width) {
      layDots(frame.width);
    }
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, above);
    gl.copyTexImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGB8,
      0,
      0,
      gl.drawingBufferWidth,
      gl.drawingBufferHeight,
      0,
    );
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    program.use();
    program.integer("uAbove", 0);
    program.float("uScreen", frame.width, frame.height, frame.ratio, 0);
    program.float("uCursor", ...frame.cursor);
    program.float("uSea", horizon, strength);
    program.float("uTime", frame.time);
    gl.enable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.bindVertexArray(vao);
    gl.drawArrays(gl.POINTS, 0, count);
    gl.bindVertexArray(null);
  };
}
