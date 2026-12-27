import { type Cloud, center } from "../voxel/extract.ts";
import { lidPivot } from "../voxel/islands/hinge.ts";
import { createProgram } from "./program.ts";

export interface IslandMesh {
  vao: WebGLVertexArrayObject;
  count: number;
  unit: number;
}

export interface IslandView {
  mesh: IslandMesh;
  x: number;
  y: number;
  scale: number;
  yaw: number;
  build: number;
  leave: number;
  lit: number;
  bob?: number;
}

export interface Frame {
  width: number;
  height: number;
  ratio: number;
  time: number;
  cursor: readonly [number, number, number];
}

const vertex = `
layout(location=0) in vec4 aPlace;
layout(location=1) in vec4 aColor;
uniform vec4 uScreen;
uniform vec4 uSpot;
uniform vec4 uStage;
uniform vec3 uCursor;
uniform float uTime,uOutline;
out vec3 vColor;
float ease(float t){return 1.-pow(1.-t,3.);}
void main(){
 float unit=uSpot.w;
 vec3 p=(aPlace.xyz+.5)*unit-vec3(${center.x}.,${center.y}.,${center.z}.);
 int kind=int(aPlace.w+.5);
 float seed=aColor.a,other=fract(seed*57.31+.17);
 vec3 color=aColor.rgb;
 if(kind==4||kind==7){float a=uTime*.16;p.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xz;p.y+=sin(uTime*.9+atan(p.z,p.x)*2.)*1.6;}
 if(kind==5||kind==9){p.y+=sin(uTime*1.1)*3.;p.x+=sin(uTime*.7)*1.2;}
 if(kind==6||kind==10){float a=-.17-.62*(.5-.5*cos(uTime*.55))*smoothstep(0.,1.,sin(uTime*.275)*.5+.5);vec2 q=p.yz-vec2(${lidPivot.y}.,${lidPivot.z}.);q=mat2(cos(a),sin(a),-sin(a),cos(a))*q;p.yz=q+vec2(${lidPivot.y}.,${lidPivot.z}.);}
 if(kind==1){float w=sin(p.x*.22+p.z*.31-uTime*2.4)+sin(p.z*.19-p.x*.13-uTime*1.7);color*=.88+.16*w;color+=vec3(.5)*step(1.72,w);}
 if(kind==2){float s=sin(p.y*.42+uTime*9.+floor(p.x*.5)*2.1)+.7*sin(p.y*.17+uTime*5.2+p.x*.9);color=mix(vec3(.10,.36,.62)+color*.22,vec3(.86,.98,1.),smoothstep(-.5,1.5,s));}
 if(kind==8){float t=fract(uTime*(.5+other*.5)+seed);p.y+=9.-26.*t*t;p.x+=(seed-.5)*18.*t;p.z+=(other-.5)*12.*t;}
 if(kind==3||kind==7||kind==9)color*=.9+.22*sin(uTime*(1.+other*2.)+seed*40.);
 float up=clamp((p.y+70.)/200.,0.,1.);
 float come=ease(clamp(uStage.x*1.75-up*.45-seed*.3,0.,1.));
 float gone=pow(clamp(uStage.y*1.8-(1.-up)*.45-seed*.35,0.,1.),1.7);
 float loose=1.-come;
 float spin=loose*loose*(1.4+other)+gone*(-1.1-seed);
 p.xz=mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*p.xz*(1.+loose*(.5+1.7*seed)+gone*(.6+1.9*other));
 p.y=p.y*(1.+loose*.35)-loose*loose*(70.+150.*other)*(seed-.25)+gone*(40.+190.*seed);
 float yaw=uStage.z,pitch=.40;
 p.xz=mat2(cos(yaw),-sin(yaw),sin(yaw),cos(yaw))*p.xz;
 float far=p.z*cos(pitch)+p.y*sin(pitch);
 float rise=p.y*cos(pitch)-p.z*sin(pitch);
 float lens=760./(760.-far);
 vec2 s=uSpot.xy+vec2(p.x,-rise)*uSpot.z*lens;
 vec2 away=s-uCursor.xy;float reach=length(away)/(uSpot.z*30.);
 float push=uCursor.z*exp(-reach*reach);
 s+=away/(length(away)+.01)*push*uSpot.z*(15.+22.*seed);
 float live=clamp(come*1.4,0.,1.)*(1.-gone);
 float dot=uSpot.z*uScreen.z*unit*lens*mix(.5,1.,come)*(1.-.75*gone);
 gl_PointSize=max(1.,uOutline>0.?dot*1.95:max(dot*1.02,min(dot+1.1,3.4)));
 float depth=-far/420.+uOutline*(5.+unit*1.5)/420.;
 gl_Position=live<.03?vec4(2.,2.,2.,1.):vec4(s.x/uScreen.x*2.-1.,1.-s.y/uScreen.y*2.,clamp(depth,-.98,.98),1.);
 vColor=uOutline>0.?vec3(0.):color*uStage.w*mix(.55,1.,live)*(1.+push*.5);
}`;

const fragment = `
in vec3 vColor;out vec4 o;
void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;o=vec4(vColor*(1.1-.36*r),1.);}`;

export function createIslandRenderer(gl: WebGL2RenderingContext) {
  const program = createProgram(gl, vertex, fragment);

  function upload(cloud: Cloud): IslandMesh {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, cloud.data, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 4, gl.UNSIGNED_BYTE, false, 8, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 4, gl.UNSIGNED_BYTE, true, 8, 4);
    gl.bindVertexArray(null);
    return { vao, count: cloud.count, unit: cloud.unit };
  }

  function draw(view: IslandView, frame: Frame): void {
    program.use();
    program.float("uScreen", frame.width, frame.height, frame.ratio, 0);
    program.float("uSpot", view.x, view.y + (view.bob ?? 0), view.scale, view.mesh.unit);
    program.float("uStage", view.build, view.leave, view.yaw, view.lit);
    program.float("uCursor", ...frame.cursor);
    program.float("uTime", frame.time);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.disable(gl.BLEND);
    gl.bindVertexArray(view.mesh.vao);
    for (const outline of [1, 0]) {
      program.float("uOutline", outline);
      gl.drawArrays(gl.POINTS, 0, view.mesh.count);
    }
    gl.bindVertexArray(null);
  }

  return { upload, draw };
}
