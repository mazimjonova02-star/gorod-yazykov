import {MathUtils} from 'three';
// Походка, сидение, взмахи и повороты людей. У всех моделей одни и те же части: body, head, armL/R, legL/R.
const lerp=MathUtils.lerp;export const bit=(o,n)=>o.getObjectByName(n);
// Столкновения для всех уровней. Упёрлась в предмет: обходит его сама, а не шагает на месте. В тупике меняет сторону.
export function bump(p,list,pad,oz,ix,iz,sp,dt){const S=p.bs||(p.bs={side:0,t:0,bad:0,x:p.x,z:p.z});p.bp=1;
 const solve=q=>{let h=0;for(let n=0;n<5;n++){let any=0;for(const[x,z,r]of list){const dx=q.x-x,dz=q.z-z-oz,R=r+pad,d=Math.hypot(dx,dz);if(d<R-1e-4){any=h=1;if(d<.001)q.z=z+oz+R;else{q.x=x+dx/d*R;q.z=z+oz+dz/d*R}}}if(!any)break}return h};
 if(!sp||!dt){solve(p);S.side=0;S.x=p.x;S.z=p.z;return}
 const l=Math.hypot(ix,iz)||1,ux=ix/l,uz=iz/l,w=sp*dt,bx=p.x-ux*w,bz=p.z-uz*w;if(S.side){S.bad=Math.hypot(bx-S.x,bz-S.z)<w*.3?S.bad+dt:Math.min(0,S.bad+dt);if(S.bad>.1){S.side=-S.side;S.bad=-.5}}S.x=bx;S.z=bz;
 if(!solve(p)){S.t-=dt;if(S.t<=0){S.side=0;S.bad=0}return}
 const mx=p.x-bx,mz=p.z-bz;if(mx*ux+mz*uz>w*.6)return;if(!S.side)S.side=ux*mz-uz*mx<-1e-5?-1:1;
 for(const a of[.5,.9,1.3,1.6,2,2.5]){const c=Math.cos(a),n=Math.sin(a)*S.side,vx=ux*c-uz*n,vz=ux*n+uz*c,q={x:bx+vx*w,z:bz+vz*w};solve(q);if((q.x-bx)*vx+(q.z-bz)*vz>w*.6){p.x=q.x;p.z=q.z;S.t=.3;return}}}
export const wall={f:null,t:0};
// Наклон от бедра: голова и руки едут вместе с телом, иначе голова отстаёт от шеи.
const HIP=.74;export function lean(o,a){const c=Math.cos(a),s=Math.sin(a);for(const n of['body','head','armL','armR']){const m=bit(o,n);if(!m)continue;const b=m.userData.b0||(m.userData.b0=n==='head'?m.position.clone().setY(m.position.y-.05).setZ(m.position.z+.012):m.position.clone());m.position.set(b.x,HIP+(b.y-HIP)*c-b.z*s,b.z*c+(b.y-HIP)*s);if(n==='body')m.rotation.x=a;else if(n==='head')m.rotation.x+=a*.35}}
export function pose(o,dt,sp,T_){{const p=o.position;if(p.bp&&dt){p.bp=0;if(p.px!==undefined&&sp){const r=Math.hypot(p.x-p.px,p.z-p.pz)/dt;if(r<sp*.15){wall.t+=dt;if(wall.t>.8&&wall.f){wall.t=-6;wall.f()}}else wall.t=Math.min(0,wall.t+dt);sp=Math.min(sp,r*1.1)}p.px=p.x;p.pz=p.z}}
 const u=o.userData,k=1-Math.exp(-7*dt);u.w=lerp(u.w,Math.min(1,sp/2.6),1-Math.exp(-10*dt));u.ph+=dt*(1.6+sp*2.35);u.sit=lerp(u.sit,u.sitT,k);u.arm=lerp(u.arm,u.armT,k);u.wave=Math.max(0,u.wave-dt);u.wv=lerp(u.wv||0,u.wave>0?1:0,k);const s=Math.sin(u.ph),w=u.w,q=T_+u.ph*.001+o.id;let d=u.yaw-o.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));o.rotation.y+=d*(1-Math.exp(-9*dt));
  o.position.y=-.62*u.sit+Math.abs(Math.cos(u.ph))*.035*w+u.wv*Math.abs(Math.sin(T_*7+o.id))*.07*(1-u.sit);bit(o,'legL').rotation.x=lerp(s*.62*w,-1.42,u.sit);bit(o,'legR').rotation.x=lerp(-s*.62*w,-1.5,u.sit);bit(o,'legL').rotation.y=.18*u.sit;bit(o,'legR').rotation.y=-.18*u.sit;
  bit(o,'armL').rotation.x=lerp(lerp(-s*.5*w,-1.25,u.arm),-2.7+Math.sin(T_*8+o.id)*.3,u.wv);bit(o,'armR').rotation.x=lerp(lerp(s*.5*w,-1.25,u.arm),-2.7-Math.sin(T_*8+o.id)*.3,u.wv);if(u.sit>.02){bit(o,'armL').rotation.x=lerp(bit(o,'armL').rotation.x,-.62,u.sit*(1-u.wv));bit(o,'armR').rotation.x=lerp(bit(o,'armR').rotation.x,-.62,u.sit*(1-u.wv))}bit(o,'armL').rotation.z=.05;bit(o,'armR').rotation.z=-.05;
  bit(o,'head').rotation.y=Math.sin(q*.6)*.12*(1-w);bit(o,'head').rotation.x=Math.sin(q*.9)*.03;lean(o,.05*w-.03*u.arm+Math.sin(q*1.3)*.008)}
