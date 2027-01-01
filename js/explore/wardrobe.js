// Explorer: who everybody is. Each person is one row of numbers in a small texture: skin, clothes, hair, bag. The copies that draw
// people (js/explore/people.js) only point to a row, so a person looks the same whichever copy draws them.
/* ================= EXPLORER · WHO IS WHO ================= */
const wardrobe=(()=>{ const ROWS=256, COLS=16, data=new Float32Array(ROWS*COLS*4), tex=new THREE.DataTexture(data,COLS,ROWS,THREE.RGBAFormat,THREE.FloatType); tex.magFilter=tex.minFilter=THREE.NearestFilter; tex.generateMipmaps=false; tex.needsUpdate=true;
  const put=(row,k,c,a=0)=>{ const o=(row*COLS+k)*4; data[o]=c.r; data[o+1]=c.g; data[o+2]=c.b; data[o+3]=a; };
  const SH=['#c8403c','#2f5fb8','#e9e9e4','#22252c','#d99a2b','#1f7a6a','#7d4aa8','#e07b52','#4b94cf','#8f9a86','#f0e3c8','#a83a63','#3f4f3a','#6b7f99'].map(C), PT=['#232a38','#31425e','#4c3f33','#17191d','#565b64','#8c8068'].map(C), SK=['#8d5a3b','#a86f4a','#75472d','#b98158','#96633f'].map(C);
  // one person from a number: the same number always gives the same person
  function person(seed){ const r=rng(seed), pick=a=>a[(r()*a.length)|0]; r(); return {seed,skin:pick(SK),top:pick(SH),bottom:pick(PT),bag:r()<.55?1:0,long:r()<.3?1:0,sc:.94+.11*r()}; }
  const you=()=>({seed:0,skin:SK[0],top:C('#7a1420'),bottom:C('#26324a'),bag:1,long:0,sc:1});
  // row: 0 skin · 1 top · 2 trousers · 3 hair (a: long hair) · 5 bag (a: has one)
  function write(row,p){ put(row,0,p.skin); put(row,1,p.top); put(row,2,p.bottom); put(row,3,C('#0b0908'),p.long); put(row,5,C(0).setRGB(p.bottom.b*.5+p.top.r*.25,p.bottom.r*.5+p.top.g*.25,p.bottom.g*.5+p.top.b*.25),p.bag); tex.needsUpdate=true;
    let h=0; for(let i=row*COLS*4;i<(row+1)*COLS*4;i++) h=(Math.imul(h,31)+Math.round(data[i]*4096))|0; return h; }      // a number that stands for the whole look
  const sig=row=>{ let h=0; for(let i=row*COLS*4;i<(row+1)*COLS*4;i++) h=(Math.imul(h,31)+Math.round(data[i]*4096))|0; return h; };
  return {tex,ROWS,COLS,person,you,write,sig};
})();
