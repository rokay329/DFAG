'use strict';
// 던리스: 잿빛 왕관 원정대 · js/town/heartroom.js — v4.78 엠브라즈의 심장 (지하 실험실 봉인 마법진에서 이어지는 엠브라즈의 몸속 · 위장)
// 시안 「엠브라즈_몸속_위장_시안23」을 그대로 옮김: 벽만 근육처럼 꿈틀 · 박동이 심장에서 퍼져 벽을 밀어냄 · 살 덩이 사이 줄눈을 따라 흐르는 불 ·
// 구멍 위에 떠 있는 불꽃 심장(보석 깎은 면) · 그 둘레를 감싼 푸른 구형 봉인. 그림 좌표는 방 그림(600×600) 그대로.
const HEARTRM = (() => {
  let CW = 600, CH = 600; // v5.15 방 크기는 그림 데이터(w · h)를 따름 — 세로 통로(600×1000)
  let A = null, b0 = null, mimg = null, n = 0, c1 = null, c2 = null, x = null;
  const hh=(a,b,c=0)=>{let h=(a*73856093)^(b*19349663)^(c*83492791);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296;};
  const B4=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]],dq=(X,Y)=>(B4[Y&3][X&3]+.5)/16;
  
  // ---- 벽만 근육처럼 움직임: 바닥 · 가운데 입구는 그대로
  //  · 몇 초에 한 번 조이는 띠가 벽을 따라 가로로 훑고 지나가며 살 덩이를 세로로 오므림 (연동 운동)
  //  · 그 사이에는 숨에 맞춰 벽 덩이가 아주 살짝 부풂
  let SRC=null,MK=null,SW=0,SH=0,OUT=null,OD=null;
  function prep(){const cv=document.createElement('canvas');cv.width=CW;cv.height=CH;const g=cv.getContext('2d');g.drawImage(b0,0,0);const d=new Uint32Array(g.getImageData(0,0,CW,CH).data.buffer);
   SW=CW>>1;SH=CH>>1;SRC=new Uint32Array(SW*SH);for(let y=0;y<SH;y++)for(let x0=0;x0<SW;x0++)SRC[y*SW+x0]=d[(y*2)*CW+x0*2];
   const mc=document.createElement('canvas');mc.width=SW;mc.height=SH;const mg=mc.getContext('2d');mg.drawImage(mimg,0,0);const md=mg.getImageData(0,0,SW,SH).data;MK=new Uint8Array(SW*SH);for(let i=0;i<SW*SH;i++)MK[i]=md[i*4]>128?1:0;
   OUT=x.createImageData(CW,CH);OD=new Uint32Array(OUT.data.buffer);
   // 고기 덩이 사이 틈(줄눈): 생성기가 덩이 경계를 따로 적어 둔 초록 채널 · 그중 몇 갈래만 「불 줄기」로 골라 흐르게
   GR=new Uint8Array(SW*SH);GWt=new Float32Array(SW*SH);GPh=new Float32Array(SW*SH);
   const L=new Float32Array(SW*SH);for(let i=0;i<SW*SH;i++){const v=SRC[i];L[i]=(v&255);}
   for(let y=2;y<SH-2;y++)for(let x0=2;x0<SW-2;x0++){const i=y*SW+x0;if(!MK[i]||md[i*4+1]<128)continue;
    const n1=vn(x0*0.045,y*0.06,31),n2=vn(x0*0.08,y*0.05,37);const ch=Math.abs(n1-0.5)<0.07||Math.abs(n2-0.5)<0.05;
    let s=0,n=0;for(let oy=-2;oy<=2;oy++)for(let ox=-2;ox<=2;ox++){s+=L[i+oy*SW+ox];n++;}
    GR[i]=ch?2:1;GWt[i]=Math.min(1,(s/n)/55);GPh[i]=vn(x0*0.05,y*0.05,21)*3-y*0.05+x0*0.004;}}
  let GR=null,GWt=null,GPh=null;
  const U32=h=>{const r=parseInt(h.slice(1,3),16),g=parseInt(h.slice(3,5),16),b=parseInt(h.slice(5,7),16);return (255<<24|b<<16|g<<8|r)>>>0;};
  const GFC=['#3a0a08','#7a1a0e','#c0381a','#f07030','#ffb850','#ffe8a0'].map(U32);
  function beatAt(t){return Math.pow(Math.max(0,Math.sin(t*2*Math.PI/1.5)),8);}
  // 유기체처럼: 거친 격자(14칸)마다 시간에 따라 천천히 바뀌는 밀림 값을 두고 부드럽게 이어 붙임 → 덩이들이 서로 밀고 당기며 꿈틀거림
  // 몇 초에 한 번 꿈틀이 천천히 커졌다 잦아듦 (갑자기 시작하지 않음)
  const GC=14;function gval(i,j,k,s){return hh(i*7+s,j*13+k*31,s)*2-1;}
  function sm(u){return u*u*(3-2*u);}
  function field(gx,gy,t,s){const tt=t*0.35,k=Math.floor(tt),f=sm(tt-k),i=Math.floor(gx),j=Math.floor(gy),fx=sm(gx-i),fy=sm(gy-j);
   const v=(a,b)=>gval(a,b,k,s)*(1-f)+gval(a,b,k+1,s)*f;
   return (v(i,j)*(1-fx)+v(i+1,j)*fx)*(1-fy)+(v(i,j+1)*(1-fx)+v(i+1,j+1)*fx)*fy;}
  function warpDraw(t,br){const [HX,HY]=A.hole,hcx=HX>>1,hcy=(HY>>1)-27;if(!SRC){prep();}
   const P=6.5,ph=((t+0.8)%P)/P,surge=0.6+1.6*Math.pow(Math.max(0,Math.sin(ph*Math.PI)),2),amp=(1.1+br*0.5)*surge;
   const W2=CW,cols=Math.ceil(SW/GC)+2,rows=Math.ceil(SH/GC)+2,FX=new Float32Array(cols*rows),FY=new Float32Array(cols*rows);
   for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){FX[j*cols+i]=field(i*0.55,j*0.55,t,1)*amp;FY[j*cols+i]=field(i*0.55,j*0.55,t+9,2)*amp*1.2;
     // 심장 박동이 퍼져 나감: 심장에서 먼 벽일수록 조금 늦게 · 벽이 바깥으로 한 번 크게 밀렸다 돌아옴
     const px=i*GC-hcx,py=j*GC-hcy,dd=Math.hypot(px,py)||1,bw=beatAt(t-dd/220)*2.6;FX[j*cols+i]-=px/dd*bw;FY[j*cols+i]-=py/dd*bw*0.8;}
   for(let y=0;y<SH;y++){const gy=y/GC,j=Math.floor(gy),fy=gy-j;for(let x0=0;x0<SW;x0++){const i0=y*SW+x0;let v=SRC[i0];
     if(MK[i0]){const gx=x0/GC,i=Math.floor(gx),fx=gx-i,a=j*cols+i,b=a+1,c2=a+cols,d=c2+1;
       const dx=(FX[a]*(1-fx)+FX[b]*fx)*(1-fy)+(FX[c2]*(1-fx)+FX[d]*fx)*fy,dy=(FY[a]*(1-fx)+FY[b]*fx)*(1-fy)+(FY[c2]*(1-fx)+FY[d]*fx)*fy;
       const ix=Math.round(x0+dx),iy=Math.round(y+dy);let si=i0;if(ix>=0&&ix<SW&&iy>=0&&iy<SH&&MK[iy*SW+ix]){si=iy*SW+ix;v=SRC[si];}
       if(GR[si]){const sx=si%SW,sy=(si/SW)|0,dd=Math.hypot(sx-hcx,sy-hcy),bb=beatAt(t-dd/220),w=GWt[si],dt=((sx+sy)&1)?0.35:0;
         let lv;
         if(GR[si]==2){const f=GPh[si]+t*0.55,fr=f-Math.floor(f),flow=fr<0.3?1-fr/0.3:0;     // 불 줄기: 틈을 따라 위로 타고 오르는 불
           lv=Math.floor((0.9+flow*1.6+bb*1.4)*w*2.2+dt);}
         else lv=Math.floor((bb*1.5)*w*1.8+dt*bb);                                              // 나머지 틈: 박동 때만 살짝 달아오름
         if(lv>=1)v=GFC[Math.min(5,lv)];}}
     const o=(y*2)*W2+x0*2;OD[o]=v;OD[o+1]=v;OD[o+W2]=v;OD[o+W2+1]=v;}}
   x.putImageData(OUT,0,0);}
  
  // ---- 드래곤 하트: 구멍 위에 떠 있는 거대한 불꽃 심장 (엠브라즈의 심장) — 불꽃이 심장 모양을 이루고 맥박마다 부풀며 타오름
  const FIRE=['#5a1408','#a82a1a','#e8502a','#ff9a3a','#ffd870','#fffbe0'];
  function vn(x,y,s){const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);const a=hh(xi,yi,s),b=hh(xi+1,yi,s),c_=hh(xi,yi+1,s),d=hh(xi+1,yi+1,s);return a+(b-a)*u+(c_-a)*v+(a-b-c_+d)*u*v;}
  function heartIn(u,v){const a=u*u+v*v-1;return a*a*a-u*u*v*v*v;}            // < 0 이면 심장 안 (v 위쪽이 +)
  // 드래곤 하트 (게임 도트 방식 · 초당 10장): 거칠게 일그러진 심장 덩어리 + 심장 몸을 휘감아 타오르는 불 + 둘레를 맴돌며 솟는 불꽃 조각
  const FC=['#3a0a08','#7a1a0e','#a82a1a','#e8502a','#ff9a3a','#ffd870','#fffbe0'];
  function hD(u,v){const a=u*u+v*v-1;return -(a*a*a-u*u*v*v*v);}
  function heartShape(u,v){v=v*1.12-0.05;const a=u*u+v*v-1;return -(a*a*a-u*u*v*v*v);}   // 아래 꼭지를 조금 길게
  // 봉인 구: 여러 겹의 고리가 하나의 공을 이룸 · 뒤쪽 반은 심장 뒤에 흐리게, 앞쪽 반은 심장 앞에 또렷하게
  const SL=['#0e2a3a','#1f5a74','#3fa0c0','#8ae4f4','#e8fcff'];
  const RUNE=[[[0,-1],[0,0],[0,1],[-1,-1],[1,1]],[[-1,0],[0,0],[1,0],[0,-1]],[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],[[0,-1],[-1,0],[1,0],[0,1]],[[-1,-1],[0,-1],[0,0],[0,1],[1,1]],[[-1,1],[0,0],[1,-1],[1,0]]];
  function sealPts(t,cx,cy){const tf=Math.floor(t*10)/10,Rs=34,P=new Map();
   const put=(X,Y,z,c)=>{const k=X+','+Y,o=P.get(k);if(!o||z>o.z)P.set(k,{X,Y,z,c});};
   const tilt=0.42,ct=Math.cos(tilt),st=Math.sin(tilt);
   const proj=(x3,y3,z3)=>{const y2=y3*ct-z3*st,z2=y3*st+z3*ct;return [Math.round(cx+x3),Math.round(cy+y2),z2];};
   const rings=[[0,0.25,0,1],[1.2,0.5,0.4,0],[1.2,0.5,0.4+Math.PI/2,0],[0.5,-0.7,1.2,0]];
   for(const [inc,sp,ph,eq] of rings){const spin=ph+tf*sp,ci=Math.cos(inc),si=Math.sin(inc);
    for(let s=0;s<260;s++){const a=s/260*Math.PI*2;let x3=Math.cos(a)*Rs,z3=Math.sin(a)*Rs,y3=0;
     const y4=y3*ci-z3*si,z4=y3*si+z3*ci;z3=z4;y3=y4;
     const cs=Math.cos(spin),ss=Math.sin(spin),x5=x3*cs+z3*ss,z5=-x3*ss+z3*cs;
     const [X,Y,z]=proj(x5,y3,z5);put(X,Y,z,eq?3:2);}
    if(eq){for(let r=0;r<12;r++){const a=r/12*Math.PI*2+spin;const [X,Y,z]=proj(Math.cos(a)*Rs,0,Math.sin(a)*Rs);
      for(const [ox,oy] of RUNE[r%RUNE.length]){put(X+ox,Y+oy-3,z+0.5,4);}}}}
   for(const sgn of [-1,1]){const [X,Y,z]=proj(0,sgn*Rs*0.93,0);for(const [ox,oy] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]])put(X+ox,Y+oy,z+1,ox||oy?3:4);}
   return P;}
  let LOOK=0; // 살펴볼 때 봉인 고리가 잠깐 밝아짐 (0~1)
  function sealDraw(P,front,t){const pulse=(Math.floor(t*4)%2);
   for(const p of P.values()){if((p.z>=0)!==front)continue;let c=p.c;
    if(!front){if((p.X+p.Y)&1)continue;c=Math.max(1,c-1);}
    else if(c==2&&pulse&&((p.X*3+p.Y)%7==0))c=3;
    if(LOOK>0&&((p.X+p.Y+Math.floor(t*12))%3)<LOOK*3)c=Math.min(4,c+1);
    if(front){x.fillStyle=SL[0];x.fillRect(p.X*2,(p.Y+1)*2,2,2);}
    x.fillStyle=SL[c];x.fillRect(p.X*2,p.Y*2,2,2);}}
  function sealShell(cx,cy,t){const Rs=35;for(let a=0;a<220;a++){const q=a/220*Math.PI*2,X=Math.round(cx+Math.cos(q)*Rs),Y=Math.round(cy+Math.sin(q)*Rs);if((a+Math.floor(t*6))%3)continue;x.fillStyle=SL[1];x.fillRect(X*2,Y*2,2,2);}}
  function dragonHeart(t,beat){const tf=Math.floor(t*10)/10,[hx0,hy0,hr,hry]=A.hole,cx=hx0>>1,cy=(hy0>>1)-27+(Math.floor(t*1.1)%2),S=(beat>0.5?17:16);
   const hcx=hx0>>1,hcy=hy0>>1,hR=(hr>>1)*1.2,hRY=(hry>>1)*1.2;
   for(let Y=cy+14;Y<cy+46;Y++)for(let X=cx-42;X<cx+43;X++){const q=Math.hypot((X-cx)/42,(Y-(cy+32))/13);if(q>=1||Math.hypot((X-hcx)/hR,(Y-hcy)/hRY)<1)continue;if(dq(X,Y)<(1-q)*(0.25+beat*0.25)){x.fillStyle='#8a2a14';x.fillRect(X*2,Y*2,2,2);}}
   const SP=sealPts(t,cx,cy);sealShell(cx,cy,t);sealDraw(SP,false,t);
   const R=36,N=2*R+1,M=new Uint8Array(N*N),G=new Int8Array(N*N).fill(-1);
   // 1 심장 몸: 가장자리만 살짝 거칠게 (가운데 홈과 아래 꼭지는 또렷하게 남김)
   for(let Y=-R;Y<=R;Y++)for(let X=-R;X<=R;X++){const rough=(vn(X*0.3,Y*0.3,11)-0.5)*0.12;if(heartShape(X/S,-(Y-2)/S)+rough*0.25>0)M[(Y+R)*N+X+R]=1;}
   // 2 안쪽 거리 → 색 띠가 심장 모양을 따라 겹겹이 (속이 둥근 덩어리로 보이지 않게)
   const D=new Uint8Array(N*N);let cur=M.slice(),lv=0;while(lv<22){let any=0;const nx=cur.slice();lv++;for(let i=0;i<N*N;i++){if(!cur[i])continue;any=1;D[i]=lv;const X=i%N,Y=(i/N)|0;if(X==0||Y==0||X==N-1||Y==N-1||!cur[i-1]||!cur[i+1]||!cur[i-N]||!cur[i+N])nx[i]=0;}if(!any)break;cur=nx;}
   for(let i=0;i<N*N;i++){if(!M[i])continue;const X=i%N-R,Y=((i/N)|0)-R,n=vn(X*0.3,(Y+tf*18)*0.26,3);const d=D[i]+(beat>0.5?1:0)+(n>0.62?1:n<0.3?-1:0);
     let c0=d<=2?2:d<=5?3:d<=7?3:d<=10?5:6;
     // 보석 깎은 면: 가운데 면(테이블)을 둘러 여덟 조각으로 나누고, 왼쪽 위를 향한 면은 한 단 밝게 · 반대쪽은 한 단 어둡게 · 면 사이 모서리는 가는 선
     const ang=Math.atan2(Y+S*0.05,X),sec=Math.floor(((ang+Math.PI)/(Math.PI*2))*8+0.5)%8,secF=((ang+Math.PI)/(Math.PI*2))*8+0.5,edgeA=Math.abs(secF-Math.round(secF))<0.07&&D[i]>2&&D[i]<8;
     const face=[0,1,2,1,-1,-2,-2,-1][sec];
     if(D[i]<8){c0+=face;if(edgeA)c0-=2;}else if(D[i]==8)c0-=2;              // 테이블 가장자리 한 줄
     G[i]=Math.max(1,Math.min(6,c0));}
   // 3 휘감는 불: 심장 바깥으로 위로 타오름 · 가운데 홈 위는 낮게 눌러 하트 윤곽이 살아 있게
   for(let Y=-R;Y<=R;Y++)for(let X=-R;X<=R;X++){const i=(Y+R)*N+X+R;if(M[i])continue;
     const n=vn(X*0.3,(Y+tf*18)*0.26,3)*0.6+vn(X*0.7,(Y+tf*30)*0.55,7)*0.4;let g=0;
     for(let k=1;k<=7;k++){const yy=Y+k;if(yy>R)break;if(M[(yy+R)*N+X+R]){g=k;break;}}
     const notch=Math.abs(X)<S*0.32&&Y<-S*0.2,maxg=notch?2:(Y<0?6:3);
     if(g&&g<=maxg&&n>0.3+g*0.07)G[i]=(n>0.7&&g<3)?4:(n>0.5?3:2);
     else if(!g){let side=0;for(const ax of [1,-1,2,-2]){const xx=X+ax;if(xx>=-R&&xx<=R&&M[(Y+R)*N+xx+R]){side=Math.abs(ax);break;}}if(side&&n>0.4+side*0.08)G[i]=2;}}
   for(let Y=-R;Y<=R;Y++)for(let X=-R;X<=R;X++){const i=(Y+R)*N+X+R,c0=G[i];if(c0<0)continue;let edge=false;
     for(const [ax,ay] of [[1,0],[-1,0],[0,1],[0,-1]]){const XX=X+ax,YY=Y+ay;if(XX<-R||XX>R||YY<-R||YY>R||G[(YY+R)*N+XX+R]<0){edge=true;break;}}
     x.fillStyle=edge?FC[0]:FC[c0];x.fillRect((cx+X)*2,(cy+Y)*2,2,2);}
   { const tw=(t%2.4)/2.4;if(tw<0.18){const k=Math.sin(tw/0.18*Math.PI),gx=cx-Math.round(S*0.42),gy=cy-Math.round(S*0.32),L=k>0.6?3:2;   // 보석 반짝임: 왼쪽 위 볼록한 자리에 십자 빛이 잠깐
     x.fillStyle='#fffbe0';x.fillRect(gx*2,gy*2,2,2);for(let s=1;s<=L;s++){x.fillStyle=s==L?'#ffd870':'#fffbe0';x.fillRect((gx+s)*2,gy*2,2,2);x.fillRect((gx-s)*2,gy*2,2,2);x.fillRect(gx*2,(gy+s)*2,2,2);x.fillRect(gx*2,(gy-s)*2,2,2);}}
     x.fillStyle='#fffbe0';x.fillRect((cx-Math.round(S*0.5))*2,(cy-Math.round(S*0.15))*2,2,2);x.fillRect((cx-Math.round(S*0.5)+1)*2,(cy-Math.round(S*0.15)-1)*2,2,2);}   // 늘 떠 있는 작은 윤광
   for(let n=0;n<7;n++){const ph=(tf*0.35+n/7)%1,ang=n*0.9+tf*0.6,rx=S*1.55,ry=S*1.15,fx=Math.round(cx+Math.cos(ang)*rx),fy=Math.round(cy+Math.sin(ang)*ry*0.8-ph*16),sz=ph<0.6?2:1;
     if(ph>0.9)continue;const shape=sz==2?[[0,-3,4],[-1,-2,3],[0,-2,4],[1,-2,3],[-1,-1,3],[0,-1,5],[1,-1,3],[-1,0,2],[0,0,4],[1,0,2]]:[[0,-1,4],[0,0,3],[-1,0,2],[1,0,2]];
     for(const [ox,oy,ci] of shape){x.fillStyle=FC[ci];x.fillRect((fx+ox)*2,(fy+oy)*2,2,2);}}
   for(let n=0;n<10;n++){const ph=(tf*0.6+n/10)%1,ex=cx+Math.round((hh(n,3,1)-.5)*S*2.4),ey=cy-S-Math.round(ph*10);if(ph>.85)continue;x.fillStyle=n%2?'#ff9a3a':'#ffd870';x.fillRect(ex*2,ey*2,2,2);}
   sealDraw(SP,true,t);}
  function holeMotes(t) { const [hx0,hy0,hr,hry]=A.hole;for(let n=0;n<14;n++){const ph=(t*.12+n/14)%1,a=n*0.449*Math.PI*2/ (Math.PI*2/14*0.449*14/ (2*Math.PI)) ,q=1.8-ph*0.85,X=(hx0+Math.cos(n*0.4488*2)*hr*q)&~1,Y=(hy0+Math.sin(n*0.4488*2)*hry*q)&~1;x.globalAlpha=Math.min(1,ph*4)*(1-ph);x.fillStyle=n%3?'#5a0c12':'#981c22';x.fillRect(X,Y,2,2);}x.globalAlpha=1; }
  function load(D) { if (A) return; A = D; CW = D.w || 600; CH = D.h || 600; const ld = (s, f) => { const i = new Image(); i.onload = () => { n++; f && f(i); }; i.src = 'data:image/png;base64,' + s; return i; };
    b0 = ld(D.b0); mimg = ld(D.mask);
    c1 = document.createElement('canvas'); c1.width = CW; c1.height = CH; c2 = document.createElement('canvas'); c2.width = CW; c2.height = CH; }
  const ready = () => !!A && n >= 2;
  // 한 장 그리기: c1 = 방(벽 꿈틀 · 줄눈 불 · 구멍 둘레 살점), c2 = 심장과 봉인(주인공과 앞뒤를 가려 그림)
  function render(t, look) { LOOK = look || 0; if (!ready()) return false; const br = (Math.sin(t * 2 * Math.PI / 6.5) + 1) / 2, beat = beatAt(t);
    x = c1.getContext('2d'); x.imageSmoothingEnabled = false; warpDraw(t, br); holeMotes(t);
    x = c2.getContext('2d'); x.imageSmoothingEnabled = false; x.clearRect(0, 0, CW, CH); dragonHeart(t, beat); return true; }
  // 걸을 수 있는 바닥: 방 그림 생성기와 같은 타원 바닥(둘레 살짝 일그러짐) 안쪽 · 가운데 구멍은 막음 (방 그림 좌표)
  // 걸을 수 있는 바닥: 방 그림 생성기가 마스크 파랑 채널에 적어 둔 바닥 (가운데 구멍 · 벽 밑 그늘은 빠짐)
  let WK = null;
  function free(px, py) { if (!WK) { if (!mimg || !mimg.complete) return false; const c = document.createElement('canvas'); c.width = CW >> 1; c.height = CH >> 1; const g = c.getContext('2d'); g.drawImage(mimg, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data; WK = new Uint8Array(c.width * c.height); for (let i = 0; i < WK.length; i++) WK[i] = d[i * 4 + 2] > 128 ? 1 : 0; }
    const X = Math.floor(px / 2), Y = Math.floor(py / 2); if (X < 0 || Y < 0 || X >= CW >> 1 || Y >= CH >> 1) return false; return WK[Y * (CW >> 1) + X] === 1; }
  const heartSortY = () => (A ? A.hole[1] + 4 : 392); // 이보다 위(뒤)에 선 주인공은 심장 뒤로
  return { load, ready, render, free, beatAt, heartSortY, layers: () => [c1, c2], hole: () => A && A.hole };
})();
