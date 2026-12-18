import { dirname, isAbsolute } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { createHash } from 'node:crypto';

// Adapter pinned to the JSONL backend of DSH 0.2.2-rc.5. The public
// SessionStore.flush boolean means "at least one listener", not "a writer".
// A read handle alone can see append bytes before sync: the JSONL writer's
// cursor only advances AFTER persistBatch/fsync. Read no further than that
// exact writer's committed prefix. No projection/cache is a storage witness.
function jsonlBackend(ctx) {
  const backend=ctx.get('sessionPersistence');
  return backend?.name==='session-persistence-jsonl' && typeof backend.identity==='symbol'
    && typeof backend.tracker?.writers?.get==='function'
    && typeof backend.requireStoredLog==='function' && typeof backend.stat==='function'
    && typeof backend.acquireLease==='function' ? backend : undefined;
}

function isWriter(writer,id) {
  const cursor=writer?.state?.cursor;
  return writer?.access==='write' && writer.id===id && writer.header?.id===id
    && writer.closing===undefined && Number.isSafeInteger(cursor) && cursor>=0;
}
// JSONL canonicalizes an omitted delegation depth to 0 on cold reads.
const comparableHeader=header=>({...header,delegationDepth:header.delegationDepth??0});
const sameSession=(session,header,firstOwn)=>session.inheritedEventCount===firstOwn
  && isDeepStrictEqual(comparableHeader(session.header),comparableHeader(header));

/** Native storage proof. Only explicit sends may request a write checkpoint. */
export function createReceiptDurability(ctx,projection) {
  const reading=new Map();
  // Cache only a positive proof already obtained from committed bytes. A live
  // JSONL writer is append-only within its identity/cursor. This is NOT a cache
  // of the projection as storage authority: a changed boundary must be read
  // again, cold reads still hold their lease, and commits always flush/read.
  const witnessed=new WeakMap();
  const current=backend=>jsonlBackend(ctx)?.identity===backend.identity;
  const fingerprint=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
  function boundary(backend,session) {
    const writer=backend.tracker.writers.get(session.id);
    if (!isWriter(writer,session.id) || writer.state.materialized!==true
      || !sameSession(session,writer.header,writer.inheritedEventCount)) {
      if (writer && typeof writer==='object') witnessed.delete(writer);
      return;
    }
    const old=witnessed.get(writer),cursor=writer.state.cursor;
    if (old && (old.backend!==backend || old.identity!==backend.identity || old.cursor!==cursor
      || old.firstOwn!==writer.inheritedEventCount
      || !isDeepStrictEqual(old.header,comparableHeader(writer.header)))) witnessed.delete(writer);
    return {writer,cursor};
  }

  async function fold(backend,id,signal,boundary) {
    // The backend's validated read path also exposes recoveredTail. Its public
    // handle can return records salvaged from an incomplete Zstd frame; those
    // are not durably committed until the native writer repairs the tail.
    const {meta:header,inheritedEventCount:firstOwn,events,recoveredTail}=await backend.requireStoredLog(id,signal);
    if (header?.id!==id || !Array.isArray(events) || !Array.isArray(recoveredTail) || !current(backend)) return;
    const end=Math.min(boundary??events.length,events.length-recoveredTail.length);
    if (!Number.isSafeInteger(firstOwn) || firstOwn<0 || firstOwn>end) return;
    let state=projection.init(header,firstOwn);
    for (let i=firstOwn;i<end;i++) {
      const event=events[i];
      if (event.type==='command/run' || event.type==='command/done') state=projection.apply(state,event);
    }
    return {header,firstOwn,state,end};
  }

  async function readPrefix(backend,id,signal) {
    const writer=backend.tracker.writers.get(id);
    if (writer!==undefined) {
      // A null claim is opening a writer and cannot vouch for any prefix yet.
      if (!isWriter(writer,id) || writer.state.materialized!==true) return;
      const cursor=writer.state.cursor;
      const result=await fold(backend,id,signal,cursor);
      return result&&{...result,writer,cursor};
    }

    // Cold conversations have no local writer. Hold the backend's per-session
    // kernel lease while reading so a writer in another process cannot make
    // an in-flight append look committed. Do not open a write handle, migrate
    // the format, repair tails, append events, or dispatch a flush here.
    const meta=await backend.stat(id,{signal});
    const path=meta?.location?.path;
    if (meta?.header?.id!==id || meta.location?.kind!=='jsonl' || typeof path!=='string' || !isAbsolute(path)) return;
    signal?.throwIfAborted();
    const lease=await backend.acquireLease(id,undefined,dirname(path));
    try {
      if (backend.tracker.writers.get(id)!==undefined) return;
      const locked=await backend.stat(id,{signal});
      if (locked?.location?.path!==path || locked.header?.id!==id || !current(backend)) return;
      return await fold(backend,id,signal);
    } finally { await lease.release(); }
  }

  async function readShared(backend,id,signal) {
    const inFlight=reading.get(id),writer=backend.tracker.writers.get(id),cursor=writer?.state?.cursor;
    if (inFlight?.backend===backend && inFlight.identity===backend.identity && inFlight.signal===signal
      && inFlight.writer===writer && inFlight.cursor===cursor) return inFlight.promise;
    const promise=readPrefix(backend,id,signal).catch(()=>undefined);
    const entry={backend,identity:backend.identity,writer,cursor,signal,promise}; reading.set(id,entry);
    try { return await promise; }
    finally { if (reading.get(id)===entry) reading.delete(id); }
  }

  return {
    canCommit(session) {
      const writer=jsonlBackend(ctx)?.tracker.writers.get(session.id);
      return isWriter(writer,session.id) && sameSession(session,writer.header,writer.inheritedEventCount);
    },
    async verify(session,receipt,{commit=false,signal}={}) {
      const backend=jsonlBackend(ctx);
      if (!backend || receipt.sessionId!==session.id || signal?.aborted) return false;
      const before=boundary(backend,session);
      const stamp=fingerprint(receipt),proofKey=receipt.requestId;
      if (!commit && before && witnessed.get(before.writer)?.proofs.get(proofKey)===stamp) return true;
      let result;
      if (commit) {
        const writer=backend.tracker.writers.get(session.id);
        if (!isWriter(writer,session.id) || !sameSession(session,writer.header,writer.inheritedEventCount)
          || !await ctx.sessions.flush(session) || !current(backend)
          || writer!==backend.tracker.writers.get(session.id)) return false;
        result=await readPrefix(backend,session.id,signal);
      } else result=await readShared(backend,session.id,signal);
      if (!result || signal?.aborted || !current(backend) || !sameSession(session,result.header,result.firstOwn)) return false;
      const {state}=result;
      const first=Object.hasOwn(state.conflicts,receipt.reviewId)?state.conflicts[receipt.reviewId]:undefined;
      if (first!==undefined && receipt.round>=first) return false;
      const key=Object.hasOwn(state.byRequest,receipt.requestId)?state.byRequest[receipt.requestId]:undefined;
      const verified=key!==undefined && isDeepStrictEqual(state.receipts[key],receipt);
      const after=boundary(backend,session);
      // A cursor that advanced during the read is valid for this result but
      // cannot witness the newer boundary. Never remember failures/absence.
      if (verified && before && after?.writer===before.writer && after.cursor===before.cursor
        && result.writer===before.writer && result.cursor===before.cursor && result.end===before.cursor) {
        let entry=witnessed.get(after.writer);
        if (!entry) {
          entry={backend,identity:backend.identity,cursor:after.cursor,firstOwn:after.writer.inheritedEventCount,
            header:structuredClone(comparableHeader(after.writer.header)),proofs:new Map()};
          witnessed.set(after.writer,entry);
        }
        if (entry.proofs.size>=180 && !entry.proofs.has(proofKey)) entry.proofs.delete(entry.proofs.keys().next().value);
        entry.proofs.set(proofKey,fingerprint(receipt));
      }
      return verified;
    },
    async read(id,{signal}={}) {
      const backend=jsonlBackend(ctx);
      if (!backend) return undefined;
      const result=await readShared(backend,id,signal);
      return current(backend)?result?.state:undefined;
    },
  };
}
