// Explorer: what you can't walk through. Every wall, fence, pillar and low structure at body height becomes a line on the ground, and tree
// trunks, lamp posts and bushes-on-legs become circles. The walker is a circle too, and is pushed out of whatever it touches, so you slide along walls.
/* ================= EXPLORER · COLLISION ================= */
const solid=(()=>{ const CELL=4, G=new Map(), seen=new Set(), key=(i,j)=>i*4096+j, S=[]; let circles=0;
  const put=(x0,z0,x1,z1,id)=>{ for(let i=Math.floor((Math.min(x0,x1)+EXT)/CELL);i<=Math.floor((Math.max(x0,x1)+EXT)/CELL);i++) for(let j=Math.floor((Math.min(z0,z1)+EXT)/CELL);j<=Math.floor((Math.max(z0,z1)+EXT)/CELL);j++){ const k=key(i,j); (G.get(k)||G.set(k,[]).get(k)).push(id); } };
  const seg=(ax,az,bx,bz)=>{ const a=Math.round(ax*10)+','+Math.round(az*10), b=Math.round(bx*10)+','+Math.round(bz*10); if(a===b) return; const k=a<b?a+'|'+b:b+'|'+a; if(seen.has(k)) return; seen.add(k); S.push([ax,az,bx,bz,0]); put(ax,az,bx,bz,S.length-1); };
  const circle=(x,z,r)=>{ S.push([x,z,x,z,r]); put(x-r,z-r,x+r,z+r,S.length-1); circles++; };
  // long pieces are cut up, and the bits lying on a road or path are left open: that is where the gate is
  const open=(ax,az,bx,bz)=>{ const n=Math.max(1,Math.ceil(Math.hypot(bx-ax,bz-az)/1.5)); for(let i=0;i<n;i++){ const a=i/n,b=(i+1)/n,m=(a+b)/2; if(surfAt(ax+(bx-ax)*m,az+(bz-az)*m)&8) continue; seg(ax+(bx-ax)*a,az+(bz-az)*a,ax+(bx-ax)*b,az+(bz-az)*b); } };
  for(const b of bInfo) if(b.blk&&hallBlocks) for(const s of hallBlocks.segs(b)) seg(...s); else if(!b.skin) b.outer.forEach((p,i)=>{ const q=b.outer[(i+1)%b.outer.length]; seg(p[0],p[1],q[0],q[1]); });
  for(const a of data.areas) if(a.t==='water') for(const r of a.r.map(toPts)) r.forEach((p,i)=>{ const q=r[(i+1)%r.length]; open(p[0],p[1],q[0],q[1]); });
  const p=dg.p, gone=new Uint8Array(p.length/9); if(hallBlocks) for(const [a,b] of walkSkip.dg) gone.fill(1,a,b); for(let i=0;i<p.length;i+=9){ if(gone[i/9]) continue; const y0=Math.min(p[i+1],p[i+4],p[i+7]), y1=Math.max(p[i+1],p[i+4],p[i+7]); if(y0>1.6||y1<.55) continue;
    let bi=0,bl=-1; for(let k=0;k<3;k++){ const a=i+k*3,b=i+(k+1)%3*3,l=(p[a]-p[b])**2+(p[a+2]-p[b+2])**2; if(l>bl){ bl=l; bi=k; } } if(bl<.0025) continue;
    const a=i+bi*3,b=i+(bi+1)%3*3; open(p[a],p[a+2],p[b],p[b+2]); }
  for(const [ax,az,bx,bz] of hallWall.runs){ const l=Math.hypot(bx-ax,bz-az), ox=-(bz-az)/l*.12, oz=(bx-ax)/l*.12; for(const s of [1,-1]) seg(ax+ox*s,az+oz*s,bx+ox*s,bz+oz*s); } for(const s of hallWall.leaves) seg(...s); for(const s of gateWork.segs) seg(...s); for(const s of mess.segs) seg(...s); if(gardens) for(const s of gardens.segs) seg(...s);   // hedges, hall boundary walls and their open gates
  seen.clear();
  for(const c of cars){ const ux=Math.cos(c[2]),uz=Math.sin(c[2]); for(const k of [-1.3,0,1.3]) circle(c[0]+ux*k,c[1]+uz*k,.9); }
  for(const t of treeKit.trees) circle(t.x,t.z,t.tr);
  for(const l of lamps) circle(l[0],l[1],.12); for(const c of mess.posts) circle(...c);      // posts: tables and pillars in the messes, low enough for the camera to look over
  for(const d of lived.dust) for(const s of [-.3,.3]) circle(d.x+d.n[1]*s,d.z-d.n[0]*s,.26);      // the dustbins beside the roads
  const LIM=EXT-25, hit=(x,z,r,cb)=>{ const i0=Math.floor((x-r+EXT)/CELL),i1=Math.floor((x+r+EXT)/CELL),j0=Math.floor((z-r+EXT)/CELL),j1=Math.floor((z+r+EXT)/CELL);
    for(let i=i0;i<=i1;i++) for(let j=j0;j<=j1;j++) for(const id of G.get(key(i,j))||[]){ const s=S[id], dx=s[2]-s[0], dz=s[3]-s[1], L=dx*dx+dz*dz, t=L?Math.max(0,Math.min(1,((x-s[0])*dx+(z-s[1])*dz)/L)):0;
      const ex=x-s[0]-dx*t, ez=z-s[1]-dz*t, d=Math.hypot(ex,ez), rr=r+s[4]; if(d<rr&&cb(ex,ez,d,rr)) return true; } return false; };
  return { segs:S.length-circles, circles,
    add(x,z,r){ circle(x,z,r); return S.length-1; }, drop(id){ S[id][4]=-99; },          // things that can be taken away, like a parked cycle
    wall:(x,z,r)=>hit(x,z,r,(ex,ez,d,rr)=>rr===r),                                       // walls only: trees and poles don't push the camera
    skirt(a,r){ hit(a.x,a.z,r,(ex,ez,d,rr)=>{ if(rr>r&&d>1e-5){ const u=(rr-d)/d; a.x+=ex*u; a.z+=ez*u; } }); },      // step around poles and trunks
    clear:(x,z,r=.35)=>!hit(x,z,r,()=>true),
    // move by (mx,mz) in short steps, sliding along anything solid
    move(x,z,mx,mz,r=.35){ const n=Math.max(1,Math.ceil(Math.hypot(mx,mz)/.15)); for(let k=0;k<n;k++){ const ox=x, oz=z; x+=mx/n; z+=mz/n;
        for(let it=0;it<4;it++){ let any=false; hit(x,z,r,(ex,ez,d,rr)=>{ if(d>1e-5){ const u=(rr-d+1e-4)/d; x+=ex*u; z+=ez*u; any=true; } }); if(!any) break; }
        // a tight corner that can't be resolved: stay put, unless we were already stuck (then let the walker out)
        if(hit(x,z,r*.7,()=>true)&&!hit(ox,oz,r*.7,()=>true)){ x=ox; z=oz; break; } }
      return [Math.max(-LIM,Math.min(LIM,x)),Math.max(-LIM,Math.min(LIM,z))]; } };
})();
