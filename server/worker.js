// Friends' rooms. One room is one Durable Object: up to 20 players, found by the code in the invite link.
// It passes each player's position and quick messages on to the others. Nothing is stored: when the last player leaves, the room is gone.
//
// Messages are short JSON lists.
//   player to room:  ['hi',name,look]  ['s',...9 numbers]  ['e',kind]  ['p',t]
//   room to player:  ['you',id,[[id,name,look]...]]  ['join',id,name,look]  ['leave',id]  ['s',id,...9 numbers]  ['e',id,kind]  ['p',t]
// The 9 numbers: sender's clock (ms), x, z (cm), direction (1/1000 rad), cycling 0 or 1, cycle x, z, direction, cycle colour. See js/explore/friends.js.
import { DurableObject } from 'cloudflare:workers';

const MAX=20, CODE=/^\/mp\/room\/([a-z0-9]{6,12})$/, SILENT=90000, PER_SECOND=25, BURST=50, KINDS=8;
const cleanName=s=>String(s??'').replace(/[\p{C}\p{Zl}\p{Zp}]/gu,'').trim().slice(0,16)||'Friend';
const okLook=n=>Number.isInteger(n)&&n>=0&&n<1e6?n:0;

export default {
  async fetch(req,env){
    const url=new URL(req.url);
    if(url.pathname==='/mp/ping') return Response.json({ok:1});
    const m=CODE.exec(url.pathname); if(!m) return new Response('Not found',{status:404});
    if(req.headers.get('Upgrade')!=='websocket') return new Response('This address is for the game itself',{status:426});
    // only pages from this same address may use the rooms, so that another site cannot use up the daily limit
    let from=''; try{ from=new URL(req.headers.get('Origin')).host; }catch(e){} if(from!==url.host) return new Response('Wrong site',{status:403});
    return env.ROOMS.get(env.ROOMS.idFromName(m[1])).fetch(req);
  }
};

export class Room extends DurableObject{
  seen=new Map();      // socket: {at: last heard, left: messages it may still send}. Lost if the room sleeps, which is harmless
  players(){ return this.ctx.getWebSockets().filter(w=>w.readyState===WebSocket.OPEN&&!w.deserializeAttachment()?.gone); }
  tell(msg,not){ const s=JSON.stringify(msg); for(const w of this.players()) if(w!==not&&w.deserializeAttachment().name) try{ w.send(s); }catch(e){} }
  drop(ws,code,why){ const a=ws.deserializeAttachment(); if(a&&!a.gone){ ws.serializeAttachment({...a,gone:1}); this.seen.delete(ws); if(a.name) this.tell(['leave',a.id],ws); } try{ ws.close(code,why); }catch(e){} }
  sweep(now){ for(const w of this.players()){ const s=this.seen.get(w); if(!s) this.seen.set(w,{at:now,left:BURST}); else if(now-s.at>SILENT) this.drop(w,4002,'silent'); } }      // laptops that went to sleep

  fetch(){
    this.sweep(Date.now()); const [mine,theirs]=Object.values(new WebSocketPair()), used=new Set(this.players().map(w=>w.deserializeAttachment().id));
    let id=1; while(used.has(id)) id++;
    if(id>MAX){ theirs.accept(); theirs.close(4001,'full'); return new Response(null,{status:101,webSocket:mine}); }
    this.ctx.acceptWebSocket(theirs); theirs.serializeAttachment({id}); this.seen.set(theirs,{at:Date.now(),left:BURST});
    return new Response(null,{status:101,webSocket:mine});
  }

  webSocketMessage(ws,raw){
    const a=ws.deserializeAttachment(); if(!a||a.gone) return; const now=Date.now(), s=this.seen.get(ws)||{at:now,left:BURST}; this.seen.set(ws,s);
    s.left=Math.min(BURST,s.left+(now-s.at)/1000*PER_SECOND); s.at=now; if(s.left<1) return; s.left--;
    if(now-(this.swept||0)>15000){ this.swept=now; this.sweep(now); }
    if(typeof raw!=='string'||raw.length>300) return; let m; try{ m=JSON.parse(raw); }catch(e){ return; } if(!Array.isArray(m)) return;
    if(m[0]==='hi'){ const name=cleanName(m[1]), look=okLook(m[2]), fresh=!a.name; ws.serializeAttachment({id:a.id,name,look});
      if(fresh) ws.send(JSON.stringify(['you',a.id,this.players().filter(w=>w!==ws).map(w=>w.deserializeAttachment()).filter(q=>q.name).map(q=>[q.id,q.name,q.look])])); this.tell(['join',a.id,name,look],ws); return; }
    if(!a.name) return;
    if(m[0]==='s'){ const n=m.slice(1); if(n.length===9&&n.every(Number.isSafeInteger)) this.tell(['s',a.id,...n],ws); }
    else if(m[0]==='e'){ if(Number.isInteger(m[1])&&m[1]>=0&&m[1]<KINDS) this.tell(['e',a.id,m[1]],ws); }
    else if(m[0]==='p'&&Number.isFinite(m[1])) ws.send(JSON.stringify(['p',m[1]]));
  }
  webSocketClose(ws){ this.drop(ws,1000,'bye'); }
  webSocketError(ws){ this.drop(ws,1011,'error'); }
}
