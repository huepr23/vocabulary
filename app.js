/* Imported progress snapshot */
// ---------- Firebase Authentication Config & Centralized User Path Abstraction ----------
const firebaseConfig = {
  apiKey: "AIzaSyBvQYmpcC-CvDAguMcMArnvVBNW0d_PnkQ",
  authDomain: (location.hostname === "localhost" || location.hostname === "127.0.0.1") ? "vocabstories-a46c2.firebaseapp.com" : "vocabularystories.vercel.app",
  databaseURL: "https://vocabstories-a46c2-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "vocabstories-a46c2",
  storageBucket: "vocabstories-a46c2.firebasestorage.app",
  messagingSenderId: "806998112239",
  appId: "1:806998112239:web:7c1c292aa850846f55681a"
};

// Safe One-Time Legacy Profile Migration Map (lowercase Google email -> legacy profile name)
const LEGACY_MIGRATION_MAP = {
  'huenguyen6111999@gmail.com': 'Hue Nguyen',
  'thanhhuyennguyensc@gmail.com': 'Huyen Nguyen',
};
const LEGACY_NAME_TO_ID = {
  'Hue Nguyen': 'hue_nguyen',
  'Huyen Nguyen': 'huyen_nguyen',
};

const safeUserId = uid => String(uid || '').replace(/[^a-zA-Z0-9_-]/g, '');
const getUserDbPath = (uid, subpath) => {
  const cleanUid = safeUserId(uid);
  if (!cleanUid) return null;
  const cleanSub = String(subpath || '').replace(/^\/+|\/+$/g, '');
  return cleanSub ? `users/${cleanUid}/${cleanSub}` : `users/${cleanUid}`;
};
const getUserDbUrl = (uid, subpath, baseUrl) => {
  const base = String(baseUrl || firebaseConfig.databaseURL || '').trim().replace(/\/+$/, '');
  const path = getUserDbPath(uid, subpath);
  if (!base || !/^https:\/\//i.test(base) || !path) return null;
  return `${base}/${path}.json`;
};
window.getUserDbPath = getUserDbPath;
window.getUserDbUrl = getUserDbUrl;
window.LEGACY_MIGRATION_MAP = LEGACY_MIGRATION_MAP;

window.__CURRENT_AUTH_USER = null;
const ADMIN_EMAIL = 'huenguyen6111999@gmail.com';
const isAdminUser = () => String(window.__CURRENT_AUTH_USER?.email || '').trim().toLowerCase() === ADMIN_EMAIL;
const syncAdminBodyClass = () => {
  if (document.body) document.body.classList.toggle('is-admin', isAdminUser());
};
window.isAdminUser = isAdminUser;
window.__syncAdminBodyClass = syncAdminBodyClass;
window.__getAuthIdToken = async (forceRefresh) => {
  try {
    const u = window.__CURRENT_AUTH_USER;
    if (u && typeof u.getIdToken === 'function') return await u.getIdToken(!!forceRefresh);
  } catch (e) {}
  return null;
};
window.__withAuthToken = async (url, opts) => {
  if (!url) return null;
  const params = [];
  if (opts && opts.silent) params.push('print=silent');
  if (opts && opts.shallow) params.push('shallow=true');
  const token = await window.__getAuthIdToken(false);
  if (token) params.push('auth=' + encodeURIComponent(token));
  if (!params.length) return url;
  return url + (url.includes('?') ? '&' : '?') + params.join('&');
};
let __sharedKeyPublished = false;
const __sharedGeminiKeyUrl = () => {
  const base = String(firebaseConfig.databaseURL || '').trim().replace(/\/+$/, '');
  return /^https:\/\//i.test(base) ? `${base}/appConfig/geminiApiKey.json` : null;
};
window.__syncSharedGeminiKey = async (key) => {
  try {
    if (!isAdminUser()) return false;
    const u = window.__CURRENT_AUTH_USER;
    if (!u || u.isLocalPreview) return false;
    const ep = __sharedGeminiKeyUrl();
    if (!ep) return false;
    const clean = String(key || '').trim();
    const authUrl = await window.__withAuthToken(ep, { silent: true });
    const res = await fetch(authUrl, {
      method: clean ? 'PUT' : 'DELETE',
      headers: clean ? { 'Content-Type': 'application/json' } : undefined,
      body: clean ? JSON.stringify({ key: clean, updatedAt: Date.now() }) : undefined
    });
    if (res.ok) {
      __sharedKeyPublished = !!clean;
      try { if (clean) localStorage.setItem('dw_gemini_key_pub', clean); else localStorage.removeItem('dw_gemini_key_pub'); } catch (e) {}
    }
    return res.ok;
  } catch (e) {
    return false;
  }
};
window.__ensureSharedGeminiKey = async (forceRefresh = false) => {
  let localKey = '';
  try {
    localKey = (localStorage.getItem('dw_gemini_key') || localStorage.getItem('vocabstories_gemini_api_key') || '').trim();
  } catch (e) {}
  if (localKey && isAdminUser() && !__sharedKeyPublished) {
    let lastPub = ''; try { lastPub = localStorage.getItem('dw_gemini_key_pub') || ''; } catch (e) {}
    if (lastPub === localKey) __sharedKeyPublished = true;
    else window.__syncSharedGeminiKey(localKey);
  }
  if (localKey && !forceRefresh) return localKey;
  try {
    const ep = __sharedGeminiKeyUrl();
    if (!ep) return localKey;
    const authUrl = await window.__withAuthToken(ep);
    const res = await fetch(authUrl);
    if (!res.ok) return localKey;
    const data = await res.json();
    const shared = (typeof data === 'string' ? data : (data && typeof data.key === 'string' ? data.key : '')).trim();
    if (shared) {
      try {
        localStorage.setItem('dw_gemini_key', shared);
        localStorage.setItem('vocabstories_gemini_api_key', shared);
      } catch (e) {}
      return shared;
    }
  } catch (e) {}
  return localKey;
};

let __sharedGroqPublished = false;
const __sharedGroqKeyUrl = () => {
  const base = String(firebaseConfig.databaseURL || '').trim().replace(/\/+$/, '');
  return /^https:\/\//i.test(base) ? `${base}/appConfig/groqApiKey.json` : null;
};
window.__syncSharedGroqKey = async (key) => {
  try {
    if (!isAdminUser()) return false;
    const u = window.__CURRENT_AUTH_USER;
    if (!u || u.isLocalPreview) return false;
    const ep = __sharedGroqKeyUrl();
    if (!ep) return false;
    const clean = String(key || '').trim();
    const authUrl = await window.__withAuthToken(ep, { silent: true });
    const res = await fetch(authUrl, {
      method: clean ? 'PUT' : 'DELETE',
      headers: clean ? { 'Content-Type': 'application/json' } : undefined,
      body: clean ? JSON.stringify({ key: clean, updatedAt: Date.now() }) : undefined
    });
    if (res.ok) {
      __sharedGroqPublished = !!clean;
      try { if (clean) localStorage.setItem('dw_groq_key_pub', clean); else localStorage.removeItem('dw_groq_key_pub'); } catch (e) {}
    }
    return res.ok;
  } catch (e) {
    return false;
  }
};
window.__ensureSharedGroqKey = async (forceRefresh = false) => {
  let localKey = '';
  try { localKey = (localStorage.getItem('dw_groq_key') || '').trim(); } catch (e) {}
  if (localKey && isAdminUser() && !__sharedGroqPublished) {
    let lastPub = ''; try { lastPub = localStorage.getItem('dw_groq_key_pub') || ''; } catch (e) {}
    if (lastPub === localKey) __sharedGroqPublished = true;
    else window.__syncSharedGroqKey(localKey);
  }
  if (localKey && !forceRefresh) return localKey;
  try {
    const ep = __sharedGroqKeyUrl();
    if (!ep) return localKey;
    const authUrl = await window.__withAuthToken(ep);
    const res = await fetch(authUrl);
    if (!res.ok) return localKey;
    const data = await res.json();
    const shared = (typeof data === 'string' ? data : (data && typeof data.key === 'string' ? data.key : '')).trim();
    if (shared) {
      try { localStorage.setItem('dw_groq_key', shared); } catch (e) {}
      return shared;
    }
  } catch (e) {}
  return localKey;
};

let ACTIVE_PROFILE_ID = '';
const getUserInitials = (name, email) => {
  const src = String(name || email || 'VS').trim();
  const parts = src.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  return src.slice(0, 2).toUpperCase() || 'VS';
};
const getActiveProfile = () => {
  const u = window.__CURRENT_AUTH_USER;
  if (u && u.uid) {
    const name = u.displayName || (u.email ? u.email.split('@')[0] : 'Learner');
    return {
      id: u.uid,
      name,
      email: u.email || '',
      photoURL: u.photoURL || '',
      avatar: '🌸',
      initials: getUserInitials(name, u.email),
      color: '#BE185D'
    };
  }
  return { id: ACTIVE_PROFILE_ID || '', name: 'Learner', email: '', photoURL: '', avatar: '🌸', initials: 'VS', color: '#BE185D' };
};

const dwProfKey = (k, pid) => {
  const target = safeUserId(pid || ACTIVE_PROFILE_ID);
  return 'dw_p_' + (target || '__signed_out__') + '_' + String(k).replace(/^dw_/, '');
};
const __PROF_MEM = {};
window.__clearProfileMem = () => {
  Object.keys(__PROF_MEM).forEach(k => delete __PROF_MEM[k]);
};
const __HUE_SNAPSHOT_FALLBACK = {
  dw_ticks: PROGRESS_SNAPSHOT.ticks || {},
  dw_mastered: PROGRESS_SNAPSHOT.mastered || [],
  dw_missed: PROGRESS_SNAPSHOT.missed || [],
  dw_mycards: PROGRESS_SNAPSHOT.cards || [],
  dw_removed: PROGRESS_SNAPSHOT.removed || [],
  dw_syns: PROGRESS_SNAPSHOT.syns || {},
  dw_synw: PROGRESS_SNAPSHOT.synw || {},
  dw_families: PROGRESS_SNAPSHOT.families || [],
  dw_user_docs: PROGRESS_SNAPSHOT.userDocs || [],
  dw_read_hl: PROGRESS_SNAPSHOT.readHls || [],
  dw_custom_svg: PROGRESS_SNAPSHOT.customSvgs || {},
  dw_pronBest: PROGRESS_SNAPSHOT.pronBest || {}
};
const __DW_FALLBACK = __HUE_SNAPSHOT_FALLBACK;
window.__DW_FALLBACK = __DW_FALLBACK;

function dwRead(k, d, pid) {
  const target = safeUserId(pid || ACTIVE_PROFILE_ID);
  if (!target) return d;
  const fullK = dwProfKey(k, target);
  if (fullK in __PROF_MEM) return JSON.parse(JSON.stringify(__PROF_MEM[fullK]));
  try {
    const v = localStorage.getItem(fullK);
    if (v !== null) return JSON.parse(v);
  } catch (e) {}
  if (target === 'hue_nguyen' && window.__CURRENT_AUTH_USER && window.__CURRENT_AUTH_USER.isLocalPreview) {
    if (k in __HUE_SNAPSHOT_FALLBACK) return JSON.parse(JSON.stringify(__HUE_SNAPSHOT_FALLBACK[k]));
  }
  return d;
}
function dwWrite(k, v, pid) {
  const target = safeUserId(pid || ACTIVE_PROFILE_ID);
  if (!target) return;
  const fullK = dwProfKey(k, target);
  const serialized = JSON.stringify(v);
  __PROF_MEM[fullK] = JSON.parse(serialized);
  try {
    localStorage.setItem(fullK, serialized);
  } catch (e) {
    try {
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const key = localStorage.key(i);
        if (key && key.startsWith('vocabstories_data_')) localStorage.removeItem(key);
      }
      localStorage.setItem(fullK, serialized);
    } catch (e2) {}
  }
}



const BASE_STORIES_JSON = JSON.stringify(STORIES);
const isPrimaryProfile = (pid) => {
  const target = pid || ACTIVE_PROFILE_ID;
  if (target === 'hue_nguyen') return true;
  const u = window.__CURRENT_AUTH_USER;
  if (u && u.uid && target === u.uid) {
    return String(u.email || '').trim().toLowerCase() === 'huenguyen6111999@gmail.com';
  }
  return false;
};
const ensurePartIds = (S) => {
  if(!S) return;
  if(!Array.isArray(S._partIds) || S._partIds.length !== S.days.length){
    S._partIds = S.days.map((_, i) => 'b:' + (i + 1));
  }
};
STORIES.forEach(ensurePartIds);
if (!isPrimaryProfile(ACTIVE_PROFILE_ID)) STORIES.length = 0;
// ---------- My own cards (created on the "New card" tab) ----------
const MYCARDS=(()=>{const a=dwRead('dw_mycards',[]);return Array.isArray(a)?a:[]})();
const escH=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function cardItem(c){
  const w=String(c.w||'').trim(), base=w.replace(/\s*\(.*?\)\s*/g,' ').replace(/\s+/g,' ').trim();
  const mean=String(c.m||'').trim(), m=c.pos&&!/^\(/.test(mean)?`(${c.pos}) ${mean}`:mean;
  let ex=String(c.ex||'').trim(), s='', ans=base;
  if(ex){const br=ex.match(/\[([^\]]+)\]/);
    if(br){ans=br[1].trim();s=ex.replace(/\[[^\]]+\]/,'____')}
    else{const mt=ex.match(new RegExp('(^|[^A-Za-z])('+base.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'[A-Za-z]*)','i'));
      if(mt){ans=mt[2];s=ex.replace(mt[2],'____')}}}
  if(!s)s='The word that means “'+mean.replace(/^\([^)]*\)\s*/,'')+'” is ____.';
  return {id:c.id,st:'mine',w,ans,p:'',ipa:String(c.ipa||'').trim(),m,vi:String(c.vi||'').trim(),syn:String(c.syn||'').trim()||'–',day:1,s,rs:s,ra:ans,img:escH(String(c.em||'').trim())};
}
const MINE={id:'mine',title:'My Cards',short:'My Cards',chapters:'',unit:'Card',days:['My cards'],text:[''],list:true,
  items:MYCARDS.filter(c=>!c.del).map(cardItem)};
STORIES.push(MINE);
const USER_DOCS=(()=>{const a=dwRead('dw_user_docs',[]);return Array.isArray(a)?a:(a&&typeof a==='object'?Object.values(a).filter(Boolean):[])})();
function applyUserDocToStories(doc){
  if(!doc||doc.del) return;
  if(doc.kind==='story'){
    if(STORIES.some(x=>x.id===doc.storyId)) return;
    const st={
      id:doc.storyId,
      title:doc.title,
      short:doc.title.slice(0,22),
      chapters:doc.sub||(doc.sourceType==='youtube'?'YouTube Video':'Uploaded Document'),
      unit:'Part',
      days:[doc.partTitle||doc.title],
      text:[doc.text],
      _partIds:['u:'+doc.id],
      items:(doc.items||[]).map(x=>({...x,st:doc.storyId,day:1})),
      userDocId:doc.id,
      ...(doc.sourceType?{sourceType:doc.sourceType}:{}),
      ...(doc.youtubeId?{youtubeId:doc.youtubeId}:{})
    };
    const mineIdx=STORIES.findIndex(x=>x.id==='mine');
    if(mineIdx>=0) STORIES.splice(mineIdx,0,st); else STORIES.push(st);
  } else if(doc.kind==='sub'){
    const tgt=STORIES.find(x=>x.id===doc.targetStory);
    if(!tgt) return;
    if((tgt._docIds||[]).includes(doc.id)) return;
    ensurePartIds(tgt);
    tgt._docIds=tgt._docIds||[]; tgt._docIds.push(doc.id);
    const dayNum=tgt.days.length+1;
    tgt.days.push(doc.partTitle||doc.title);
    tgt.text.push(doc.text);
    tgt._partIds.push('u:'+doc.id);
    (doc.items||[]).forEach(x=>tgt.items.push({...x,st:tgt.id,day:dayNum}));
  }
}
USER_DOCS.forEach(applyUserDocToStories);
const DELETED_STORIES=(()=>{const a=dwRead('dw_del_stories',[]);return new Set(Array.isArray(a)?a.map(String):[])})();
const DELETED_PARTS=(()=>{const o=dwRead('dw_del_parts',{});return o&&typeof o==='object'&&!Array.isArray(o)?o:{}})();
function applyDeletedCatalog(){
  for(let i=STORIES.length-1;i>=0;i--){
    const S=STORIES[i];
    if(S.id==='mine') continue;
    if(DELETED_STORIES.has(S.id)){ STORIES.splice(i,1); continue; }
    ensurePartIds(S);
    const dp=DELETED_PARTS[S.id];
    if(Array.isArray(dp) && dp.length){
      const dset=new Set(dp.map(String));
      const keepIdx=[];
      const dayMap=new Map();
      S._partIds.forEach((pk, idx)=>{
        if(!dset.has(String(pk))){
          keepIdx.push(idx);
          dayMap.set(idx+1, keepIdx.length);
        }
      });
      if(!keepIdx.length){
        STORIES.splice(i,1);
        continue;
      }
      if(keepIdx.length < S.days.length){
        S.days=keepIdx.map(idx=>S.days[idx]);
        if(Array.isArray(S.text)) S.text=keepIdx.map(idx=>S.text[idx]);
        S._partIds=keepIdx.map(idx=>S._partIds[idx]);
        S.items=S.items.filter(x=>dayMap.has(x.day)).map(x=>({...x, day:dayMap.get(x.day)}));
      }
    }
  }
}
applyDeletedCatalog();
const STORY_EDITS=(()=>{const o=dwRead('dw_story_edits',{});return o&&typeof o==='object'&&!Array.isArray(o)?o:{}})();
function applyStoryEdits(){
  STORIES.forEach(S=>{
    if(S.id==='mine') return;
    const ed=STORY_EDITS[S.id];
    if(!ed||typeof ed!=='object') return;
    if(typeof ed.title==='string' && ed.title.trim()){ S.title=ed.title.trim(); S.short=(ed.short||ed.title.trim()).slice(0,22); }
    if(typeof ed.chapters==='string') S.chapters=ed.chapters;
    ensurePartIds(S);
    if(ed.parts && typeof ed.parts==='object'){
      S._partIds.forEach((pk, idx)=>{
        const pe=ed.parts[String(pk)];
        if(!pe) return;
        if(typeof pe.title==='string' && pe.title.trim()) S.days[idx]=pe.title.trim();
        if(typeof pe.text==='string' && Array.isArray(S.text)) S.text[idx]=pe.text;
      });
    }
  });
}
applyStoryEdits();
const READ_HLS=(()=>{const a=dwRead('dw_read_hl',[]);return Array.isArray(a)?a:(a&&typeof a==='object'?Object.values(a).filter(Boolean):[])})();
const normHlKey=s=>String(s||'').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;|&apos;|[‘’`]/g,"'").replace(/[“”]/g,'"').replace(/[–—]/g,'-').replace(/\s+/g,' ').trim().replace(/^[.,;:!?()\[\]"']+|[.,;:!?()\[\]"']+$/g,'').toLowerCase();
function makeFlexTermRegex(term){
  const cleaned=String(term||'').replace(/[\u200B-\u200D\uFEFF\u00AD]/g,'').replace(/\u00A0/g,' ').trim();
  const parts=cleaned.split(/\s+/).filter(Boolean).map(tok=>
    tok.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/['’‘]/g,"['’‘]").replace(/[-–—]/g,'[-–—]')
  );
  return parts.join('[\\s\\u00A0]+');
}
function boldInPart(S, partIdx, term, targetOcc=null){
  if(!S||!S.text||S.list||!S.text[partIdx]||!term) return false;
  const flex=makeFlexTermRegex(term);
  if(!flex) return false;
  const txt=S.text[partIdx];
  // Split into alternating plain (even) and **highlighted** (odd) spans so we never match across closing/opening **
  const segs=txt.split(/(\*\*[^*]+\*\*)/g);
  const re=new RegExp('(^|[^A-Za-z0-9])('+flex+')(?=$|[^A-Za-z0-9])','i');
  if(targetOcc!=null && targetOcc>=0){
    const reG=new RegExp('(^|[^A-Za-z0-9])('+flex+')(?=$|[^A-Za-z0-9])','gi');
    let seen=0;
    for(let k=0;k<segs.length;k++){
      const isBold=(k%2===1);
      const chunk=isBold?segs[k].slice(2,-2):segs[k];
      reG.lastIndex=0;
      let m;
      while((m=reG.exec(chunk))!==null){
        if(seen===targetOcc){
          if(isBold) return true;
          const wordStart=m.index+m[1].length;
          const wordEnd=wordStart+m[2].length;
          segs[k]=chunk.slice(0,wordStart)+'**'+m[2]+'**'+chunk.slice(wordEnd);
          S.text[partIdx]=segs.join('');
          return true;
        }
        seen++;
        if(reG.lastIndex===m.index) reG.lastIndex++;
      }
    }
  }
  for(let k=1;k<segs.length;k+=2){
    if(re.test(segs[k].slice(2,-2))) return true;
  }
  let changed=false;
  for(let k=0;k<segs.length;k+=2){
    if(re.test(segs[k])){
      segs[k]=segs[k].replace(re,(m,pre,word)=>pre+'**'+word+'**');
      changed=true;
      break;
    }
  }
  if(changed) S.text[partIdx]=segs.join('');
  return changed;
}
function applyReadHl(hl){
  if(!hl||hl.del) return;
  hl.id=+hl.id; hl.day=+(hl.day||1);
  const S=STORIES.find(x=>x.id===hl.st);
  if(!S) return;
  const pIdx=Math.max(0,hl.day-1);
  if(Array.isArray(hl.occs) && hl.occs.length){
    hl.occs.forEach(o=>boldInPart(S, pIdx, hl.ans||hl.w, o));
  } else {
    boldInPart(S, pIdx, hl.ans||hl.w, hl.occ!=null?+hl.occ:null);
  }
  if(!S.items.some(x=>x.id===hl.id)) S.items.push({...hl, noImg:(hl.noImg!==false), img:''});
}
READ_HLS.forEach(applyReadHl);
const CUSTOM_SVGS=(()=>{const o=dwRead('dw_custom_svg',{});return o&&typeof o==='object'&&!Array.isArray(o)?o:{}})();
Object.keys(CUSTOM_SVGS).forEach(k=>{const it=STORIES.flatMap(x=>x.items).find(x=>String(x.id)===k);if(it)it.noImg=false;});
const CUSTOM_MEANINGS=(()=>{const o=dwRead('dw_custom_meanings',{});return o&&typeof o==='object'&&!Array.isArray(o)?o:{}})();
const normMeaningKey=w=>String(w||'').toLowerCase().replace(/\s*\(.*?\)\s*/g,' ').replace(/\s+/g,' ').trim();
function getEffectiveMeaning(word, fallbackMeaning){
  const k=normMeaningKey(word);
  const custom=k?CUSTOM_MEANINGS[k]:'';
  return (typeof custom==='string'&&custom.trim())?custom.trim():String(fallbackMeaning||'');
}
function saveCustomMeaning(word, newMeaning){
  const k=normMeaningKey(word);
  if(!k) return '';
  const trimmed=String(newMeaning||'').trim();
  if(trimmed) CUSTOM_MEANINGS[k]=trimmed;
  else delete CUSTOM_MEANINGS[k];
  dwWrite('dw_custom_meanings', CUSTOM_MEANINGS);
  if(window.__pushCloudNow) window.__pushCloudNow();
  else if(window.__queueSync) window.__queueSync();
  return trimmed;
}
const REMOVED=(()=>{const a=dwRead('dw_removed',[]);return new Set(Array.isArray(a)?a.map(Number):[])})();
function unboldIn(S,it){if(!S.text||S.list)return;const re=new RegExp('\\*\\*'+String(it.ans).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\*\\*','i');for(let k=0;k<S.text.length;k++){if(re.test(S.text[k])){S.text[k]=S.text[k].replace(re,it.ans);break}}}
if(REMOVED.size)STORIES.forEach(S=>{if(S.id==='mine')return;S.items.filter(x=>REMOVED.has(x.id)).forEach(x=>unboldIn(S,x));S.items=S.items.filter(x=>!REMOVED.has(x.id))});
const ITEMS = STORIES.flatMap(S=>S.items.map(x=>({...x,st:S.id})));
const BYID = new Map(ITEMS.map(x=>[x.id,x]));
const SBY = Object.fromEntries(STORIES.map(S=>[S.id,S]));
const $ = s=>document.querySelector(s);
const esc = s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const shuffle = a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
// ---------- Hand-drawn picture library (SVG, viewBox 0 0 160 100) ----------
const A=(()=>{
const g=(x,y,s,inner)=>`<g transform="translate(${x} ${y}) scale(${s||1})">${inner}</g>`;
const SK='#f2c9a0', INK='#3a2a28';
const C={blue:'#3b82f6',red:'#ef4444',green:'#22a565',yellow:'#facc15',orange:'#fb923c',purple:'#8b5cf6',pink:'#ec4899',teal:'#14b8a6',gray:'#9ca3af',dark:'#374151',brown:'#a16207',white:'#ffffff',navy:'#1e3a8a',gold:'#eab308',sky:'#bfe3ff',grass:'#bbe5a6',sand:'#f6e3b4',night:'#1f2a44',snow:'#eef6ff'};
const col=c=>C[c]||c||C.blue;
const L={};
// backgrounds
L.bg=(k='sky')=>{const m={sky:['#d9efff','#cfe9c0'],night:['#24304f','#2f3b5c'],room:['#fdf2e4','#e9d5bd'],city:['#e3ecf7','#c9d3df'],sea:['#d9efff','#7cc4ef'],plain:['#f4f1fa','#f4f1fa'],red:['#ffe4e1','#ffd0c9'],green:['#e6f7e6','#cdeccd'],gold:['#fff6d6','#ffe8a3'],snow:['#e8f3ff','#ffffff']}[k]||['#eef','#eef'];
  return `<rect width="160" height="100" fill="${m[0]}"/><rect y="72" width="160" height="28" fill="${m[1]}"/>`;};
L.text=(x,y,t,sz=12,c=INK,w=700)=>`<text x="${x}" y="${y}" font-size="${sz}" font-weight="${w}" fill="${col(c)}" text-anchor="middle" font-family="Trebuchet MS,Arial,sans-serif">${t}</text>`;
L.person=(x,y,s=1,c='blue',mood='ok',skin=SK)=>{const face={ok:'M-3 -33 q3 2 6 0',happy:'M-3.5 -33.5 q3.5 4 7 0',sad:'M-3 -31.5 q3 -2.5 6 0',shock:'',angry:'M-3 -31.5 q3 -2 6 0'}[mood]||'';
  const mouth=mood==='shock'?`<circle cx="0" cy="-32.5" r="1.6" fill="${INK}"/>`:`<path d="${face}" stroke="${INK}" stroke-width="1.2" fill="none" stroke-linecap="round"/>`;
  const brows=mood==='angry'?`<path d="M-4.5 -39.5 l3 1.2 M4.5 -39.5 l-3 1.2" stroke="${INK}" stroke-width="1.2"/>`:'';
  return g(x,y,s,`<path d="M-4 -12 v12 M4 -12 v12" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><rect x="-8" y="-27" width="16" height="17" rx="6" fill="${col(c)}"/><path d="M-8 -22 l-5 9 M8 -22 l5 9" stroke="${col(c)}" stroke-width="3.4" stroke-linecap="round"/><circle cx="0" cy="-35" r="7.5" fill="${skin}"/><path d="M-7.5 -37 q7.5 -9 15 0 q-2 -5 -7.5 -5 q-5.5 0 -7.5 5z" fill="${INK}"/><circle cx="-2.6" cy="-35.5" r="1" fill="${INK}"/><circle cx="2.6" cy="-35.5" r="1" fill="${INK}"/>${brows}${mouth}`);};
L.crowd=(x,y,n=4,s=.8)=>{let o='';const cs=['blue','red','green','orange','purple','teal'];for(let i=0;i<n;i++)o+=L.person(x+(i-(n-1)/2)*16*s,y,s,cs[i%6],'happy');return o;};
L.scooter=(x,y,s=1,c='teal')=>g(x,y,s,`<circle cx="-13" cy="-4" r="4" fill="${INK}"/><circle cx="13" cy="-4" r="4" fill="${INK}"/><rect x="-14" y="-9" width="24" height="3.5" rx="1.5" fill="${col(c)}"/><path d="M10 -7 L13 -30 M8 -30 h10" stroke="${col(c)}" stroke-width="3" stroke-linecap="round"/>`);
L.car=(x,y,s=1,c='red')=>g(x,y,s,`<path d="M-22 -6 v-8 q0 -3 3 -3 h5 l6 -7 h16 l6 7 h5 q3 0 3 3 v8z" fill="${col(c)}"/><path d="M-6 -21 h7 v5 h-12z M4 -21 h4 l4 5 h-8z" fill="#cfefff"/><circle cx="-12" cy="-5" r="4.5" fill="${INK}"/><circle cx="12" cy="-5" r="4.5" fill="${INK}"/>`);
L.truck=(x,y,s=1,c='orange')=>g(x,y,s,`<rect x="-26" y="-26" width="32" height="20" rx="2" fill="${col(c)}"/><path d="M7 -20 h10 l7 8 v6 h-17z" fill="${C.dark}"/><rect x="11" y="-18" width="6" height="5" fill="#cfefff"/><circle cx="-16" cy="-5" r="4.5" fill="${INK}"/><circle cx="14" cy="-5" r="4.5" fill="${INK}"/>`);
L.house=(x,y,s=1,c='orange')=>g(x,y,s,`<rect x="-14" y="-22" width="28" height="22" fill="${col(c)}"/><path d="M-18 -22 L0 -38 L18 -22z" fill="${C.red}"/><rect x="-4" y="-12" width="8" height="12" fill="${C.brown}"/>`);
L.building=(x,y,s=1,c='gray',h=50)=>{let w='';for(let r=0;r<Math.floor((h-8)/10);r++)for(let k=0;k<3;k++)w+=`<rect x="${-11+k*8}" y="${-h+6+r*10}" width="5" height="6" fill="#dff1ff"/>`;return g(x,y,s,`<rect x="-15" y="${-h}" width="30" height="${h}" fill="${col(c)}"/>${w}`);};
L.shop=(x,y,s=1,c='green',t='SHOP')=>{let st='';for(let i=0;i<6;i++)st+=`<rect x="${-24+i*8}" y="-34" width="8" height="8" fill="${i%2?'#fff':col(c)}"/>`;return g(x,y,s,`<rect x="-22" y="-38" width="44" height="38" fill="#fff7ed" stroke="${INK}" stroke-width="1"/>${st}<rect x="-16" y="-22" width="14" height="12" fill="#cfefff"/><rect x="4" y="-22" width="10" height="22" fill="${C.brown}"/>${L.text(0,-41,t,8,INK)}`);};
L.tree=(x,y,s=1,c='green')=>g(x,y,s,`<rect x="-2.5" y="-14" width="5" height="14" fill="${C.brown}"/><circle cx="0" cy="-22" r="11" fill="${col(c)}"/>`);
L.cloud=(x,y,s=1,c='#ffffff')=>g(x,y,s,`<path d="M-16 0 q-6 0 -6 -6 q0 -7 8 -6 q2 -8 11 -6 q7 -5 12 2 q8 0 8 8 q0 8 -8 8z" fill="${col(c)}"/>`);
L.sun=(x,y,s=1)=>{let r='';for(let i=0;i<8;i++){const a=i*Math.PI/4;r+=`<line x1="${Math.cos(a)*11}" y1="${Math.sin(a)*11}" x2="${Math.cos(a)*15}" y2="${Math.sin(a)*15}" stroke="${C.gold}" stroke-width="2.5" stroke-linecap="round"/>`;}return g(x,y,s,`${r}<circle r="8" fill="${C.yellow}"/>`);};
L.rain=(x,y,s=1)=>{let o=L.cloud(x,y,s,'#9ca3af');for(let i=0;i<4;i++)o+=`<path d="M${x-12*s+i*8*s} ${y+10*s} l-2 6" stroke="${C.blue}" stroke-width="2" stroke-linecap="round"/>`;return o;};
L.mountain=(x,y,s=1,c='#8a9bb3',snow=true)=>g(x,y,s,`<path d="M-35 0 L0 -45 L35 0z" fill="${col(c)}"/>${snow?'<path d="M-9 -33 L0 -45 L9 -33 l-4 3 l-5 -4 l-4 4z" fill="#fff"/>':''}`);
L.volcano=(x,y,s=1)=>g(x,y,s,`<path d="M-35 0 L-8 -38 h16 L35 0z" fill="#7c5e4a"/><path d="M-8 -38 q8 -6 16 0 l-3 10 q-5 -4 -10 0z" fill="${C.red}"/>`);
L.smoke=(x,y,s=1)=>g(x,y,s,`<circle cx="0" cy="-6" r="7" fill="#6b7280"/><circle cx="8" cy="-16" r="9" fill="#6b7280"/><circle cx="-4" cy="-24" r="10" fill="#4b5563"/><circle cx="10" cy="-32" r="8" fill="#4b5563"/>`);
L.ice=(x,y,s=1)=>g(x,y,s,`<path d="M-30 0 l6 -18 l10 -8 l12 4 l10 -10 l14 14 l8 18z" fill="#dff3ff" stroke="#9cd2f0" stroke-width="1.5"/>`);
L.water=(y=74,c='#7cc4ef')=>`<path d="M0 ${y} q10 -4 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 V100 H0z" fill="${col(c)}"/>`;
L.coin=(x,y,s=1)=>g(x,y,s,`<circle r="8" fill="${C.gold}" stroke="#b98d00" stroke-width="1.5"/>${L.text(0,4,'$',10,'#7a5a00')}`);
L.coins=(x,y,n=3,s=1)=>{let o='';for(let i=0;i<n;i++)o+=L.coin(x,y-i*5*s,s);return o;};
L.bill=(x,y,s=1)=>g(x,y,s,`<rect x="-14" y="-8" width="28" height="16" rx="2" fill="#86efac" stroke="#15803d" stroke-width="1.2"/><circle r="4.5" fill="#15803d"/>${L.text(0,3,'$',7,'#fff')}`);
L.moneybag=(x,y,s=1)=>g(x,y,s,`<path d="M-6 -24 h12 l-3 5 q13 6 11 18 q-2 6 -14 6 q-12 0 -14 -6 q-2 -12 11 -18z" fill="#d9b26a" stroke="#8a6a2a" stroke-width="1.2"/>${L.text(0,-4,'$',12,'#6b4f12')}`);
L.chart=(x,y,s=1,dir='up',c='green')=>{const hs=dir==='up'?[8,14,20,28]:dir==='down'?[28,20,14,8]:dir==='wave'?[14,24,10,22]:[18,18,18,18];let b='';hs.forEach((h,i)=>b+=`<rect x="${-20+i*10}" y="${-h}" width="7" height="${h}" fill="${col(c)}"/>`);
  const ar=dir==='up'?`<path d="M-22 -14 L18 -36" stroke="${C.red}" stroke-width="2.5"/><path d="M18 -36 l-7 0 m7 0 l-3 6" stroke="${C.red}" stroke-width="2.5" fill="none"/>`:dir==='down'?`<path d="M-22 -36 L18 -10" stroke="${C.red}" stroke-width="2.5"/><path d="M18 -10 l-7 1 m7 -1 l-4 -6" stroke="${C.red}" stroke-width="2.5" fill="none"/>`:'';
  return g(x,y,s,`<rect x="-26" y="-42" width="52" height="44" rx="3" fill="#fff" stroke="${INK}" stroke-width="1"/>${b}${ar}`);};
L.phone=(x,y,s=1,c='#1f2937',screen='#dbeafe',inner='')=>g(x,y,s,`<rect x="-10" y="-36" width="20" height="36" rx="3.5" fill="${col(c)}"/><rect x="-8" y="-32" width="16" height="27" fill="${screen}"/>${inner}<circle cx="0" cy="-2.5" r="1.3" fill="#fff"/>`);
L.laptop=(x,y,s=1,inner='')=>g(x,y,s,`<rect x="-20" y="-30" width="40" height="26" rx="2" fill="#374151"/><rect x="-17" y="-27" width="34" height="20" fill="#dbeafe"/>${inner}<path d="M-25 -4 h50 l-4 4 h-42z" fill="#9ca3af"/>`);
L.watch=(x,y,s=1)=>g(x,y,s,`<rect x="-5" y="-28" width="10" height="28" rx="3" fill="${C.dark}"/><rect x="-9" y="-20" width="18" height="16" rx="4" fill="#111827"/><path d="M-5 -12 h3 l2 -4 l2 7 l2 -3 h3" stroke="#22c55e" stroke-width="1.4" fill="none"/>`);
L.box=(x,y,s=1,c='#d6a86a')=>g(x,y,s,`<rect x="-12" y="-20" width="24" height="20" fill="${col(c)}" stroke="#8a6a2a" stroke-width="1"/><path d="M-12 -20 l12 -6 l12 6" fill="#e7c08a" stroke="#8a6a2a" stroke-width="1"/><rect x="-2" y="-20" width="4" height="20" fill="#f3d9a8"/>`);
L.cart=(x,y,s=1)=>g(x,y,s,`<path d="M-20 -26 h6 l5 18 h22 l4 -14 h-29" stroke="${INK}" stroke-width="2.2" fill="none" stroke-linejoin="round"/><circle cx="-6" cy="-3" r="3" fill="${INK}"/><circle cx="10" cy="-3" r="3" fill="${INK}"/>`);
L.arrow=(x1,y1,x2,y2,c='red',w=3)=>{const a=Math.atan2(y2-y1,x2-x1),h=7;return `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${col(c)}" stroke-width="${w}" stroke-linecap="round"/><path d="M${x2} ${y2} L${x2-h*Math.cos(a-0.5)} ${y2-h*Math.sin(a-0.5)} M${x2} ${y2} L${x2-h*Math.cos(a+0.5)} ${y2-h*Math.sin(a+0.5)}" stroke="${col(c)}" stroke-width="${w}" stroke-linecap="round"/>`;};
L.heart=(x,y,s=1,c='red')=>g(x,y,s,`<path d="M0 6 C-14 -4 -9 -14 0 -7 C9 -14 14 -4 0 6z" fill="${col(c)}"/>`);
L.star=(x,y,s=1,c='gold')=>g(x,y,s,`<path d="M0 -10 L3 -3 L10 -3 L4.5 1.5 L6.5 9 L0 4.5 L-6.5 9 L-4.5 1.5 L-10 -3 L-3 -3z" fill="${col(c)}"/>`);
L.check=(x,y,s=1,c='green')=>g(x,y,s,`<circle r="10" fill="${col(c)}"/><path d="M-5 0 l3.5 4 l6.5 -8" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/>`);
L.cross=(x,y,s=1,c='red')=>g(x,y,s,`<circle r="10" fill="${col(c)}"/><path d="M-4.5 -4.5 l9 9 M4.5 -4.5 l-9 9" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>`);
L.no=(x,y,s=1)=>g(x,y,s,`<circle r="14" fill="none" stroke="${C.red}" stroke-width="3.5"/><path d="M-10 -10 L10 10" stroke="${C.red}" stroke-width="3.5"/>`);
L.bulb=(x,y,s=1,on=true)=>g(x,y,s,`${on?`<circle cy="-4" r="13" fill="#fff6b0" opacity=".7"/>`:''}<path d="M-7 -6 a7 7 0 1 1 14 0 q0 4 -3 7 v3 h-8 v-3 q-3 -3 -3 -7z" fill="${on?C.yellow:'#d1d5db'}"/><rect x="-4" y="5" width="8" height="4" fill="#9ca3af"/>`);
L.gear=(x,y,s=1,c='gray')=>{let t='';for(let i=0;i<8;i++)t+=`<rect x="-2.5" y="-13" width="5" height="6" fill="${col(c)}" transform="rotate(${i*45})"/>`;return g(x,y,s,`${t}<circle r="9" fill="${col(c)}"/><circle r="3.5" fill="#fff"/>`);};
L.target=(x,y,s=1)=>g(x,y,s,`<circle r="14" fill="${C.red}"/><circle r="10" fill="#fff"/><circle r="6" fill="${C.red}"/><circle r="2.5" fill="#fff"/>`);
L.dart=(x1,y1,x2,y2)=>L.arrow(x1,y1,x2,y2,'dark',2.2);
L.trophy=(x,y,s=1)=>g(x,y,s,`<path d="M-10 -30 h20 v6 q0 12 -10 14 q-10 -2 -10 -14z" fill="${C.gold}"/><path d="M-10 -27 h-5 q0 8 6 9 M10 -27 h5 q0 8 -6 9" stroke="${C.gold}" stroke-width="2" fill="none"/><rect x="-2" y="-10" width="4" height="6" fill="${C.gold}"/><rect x="-8" y="-4" width="16" height="4" fill="#a16207"/>`);
L.shield=(x,y,s=1,c='blue')=>g(x,y,s,`<path d="M0 -14 L12 -9 V0 q0 9 -12 15 q-12 -6 -12 -15 V-9z" fill="${col(c)}"/><path d="M-5 0 l3.5 4 l6.5 -8" stroke="#fff" stroke-width="2.4" fill="none"/>`);
L.clock=(x,y,s=1)=>g(x,y,s,`<circle r="12" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M0 0 v-8 M0 0 h6" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`);
L.hourglass=(x,y,s=1)=>g(x,y,s,`<path d="M-8 -14 h16 l-8 14 l8 14 h-16 l8 -14z" fill="#fde68a" stroke="${C.brown}" stroke-width="1.6"/><path d="M-4 10 h8 l-4 -6z" fill="${C.brown}"/>`);
L.magnifier=(x,y,s=1)=>g(x,y,s,`<circle r="9" fill="#e0f2fe" stroke="${INK}" stroke-width="2.5"/><path d="M6.5 6.5 l8 8" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`);
L.scale=(x,y,s=1,tilt=0)=>g(x,y,s,`<rect x="-2" y="-30" width="4" height="30" fill="${INK}"/><rect x="-10" y="-3" width="20" height="3" fill="${INK}"/><g transform="rotate(${tilt} 0 -30)"><path d="M-22 -30 h44" stroke="${INK}" stroke-width="2.5"/><path d="M-22 -30 l-6 12 h12z M22 -30 l-6 12 h12z" fill="${C.gold}" stroke="${INK}" stroke-width="1"/></g>`);
L.globe=(x,y,s=1)=>g(x,y,s,`<circle r="13" fill="#60a5fa"/><path d="M-8 -6 q4 -4 8 -1 q3 4 -2 6 q-4 3 -6 -1z M3 4 q5 -2 7 2 q-2 5 -6 4z" fill="${C.green}"/><ellipse rx="13" ry="5" fill="none" stroke="#fff" stroke-width=".8" opacity=".6"/>`);
L.lock=(x,y,s=1,open=false)=>g(x,y,s,`<path d="${open?'M-6 -8 v-6 a6 6 0 0 1 12 0 M-6 -8':'M-6 -8 v-5 a6 6 0 0 1 12 0 v5'}" stroke="${INK}" stroke-width="2.5" fill="none"/><rect x="-9" y="-8" width="18" height="14" rx="2" fill="${C.gold}"/>`);
L.key=(x,y,s=1)=>g(x,y,s,`<circle cx="-8" r="5" fill="none" stroke="${C.gold}" stroke-width="3"/><path d="M-3 0 h14 v4 M7 0 v3" stroke="${C.gold}" stroke-width="3"/>`);
L.mega=(x,y,s=1)=>g(x,y,s,`<path d="M-12 -4 h6 l14 -9 v26 l-14 -9 h-6z" fill="${C.red}"/><path d="M12 -6 q4 4 0 8 M15 -9 q7 7 0 14" stroke="${C.red}" stroke-width="1.6" fill="none"/>`);
L.flag=(x,y,s=1,c='red')=>g(x,y,s,`<path d="M0 0 V-30" stroke="${INK}" stroke-width="2"/><path d="M0 -30 h16 l-4 6 l4 6 h-16z" fill="${col(c)}"/>`);
L.book=(x,y,s=1,c='blue')=>g(x,y,s,`<path d="M-14 -16 q7 -3 14 0 q7 -3 14 0 v16 q-7 -3 -14 0 q-7 -3 -14 0z" fill="#fff" stroke="${col(c)}" stroke-width="2"/><path d="M0 -16 V0" stroke="${col(c)}" stroke-width="1.5"/>`);
L.doc=(x,y,s=1,lines=4,c='#ffffff')=>{let l='';for(let i=0;i<lines;i++)l+=`<rect x="-8" y="${-22+i*5}" width="${i%2?12:16}" height="2" fill="#9ca3af"/>`;return g(x,y,s,`<rect x="-12" y="-28" width="24" height="30" rx="2" fill="${col(c)}" stroke="${INK}" stroke-width="1"/>${l}`);};
L.env=(x,y,s=1,c='#fff7ed',seal=false)=>g(x,y,s,`<rect x="-14" y="-10" width="28" height="18" fill="${col(c)}" stroke="${INK}" stroke-width="1"/><path d="M-14 -10 l14 10 l14 -10" stroke="${INK}" stroke-width="1" fill="none"/>${seal?`<circle cx="0" cy="0" r="4" fill="${C.red}"/>`:''}`);
L.bubble=(x,y,t='',w=40,c='#ffffff',sz=9)=>`<g><rect x="${x-w/2}" y="${y-12}" width="${w}" height="18" rx="7" fill="${col(c)}" stroke="${INK}" stroke-width="1"/><path d="M${x-6} ${y+6} l-3 6 l8 -6" fill="${col(c)}" stroke="${INK}" stroke-width="1"/>${L.text(x,y+1,t,sz)}</g>`;
L.thought=(x,y,inner='',r=14)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${INK}" stroke-width="1"/><circle cx="${x-r*.7}" cy="${y+r+3}" r="2.5" fill="#fff" stroke="${INK}" stroke-width="1"/>${inner}`;
L.bolt=(x,y,s=1,c='yellow')=>g(x,y,s,`<path d="M3 -14 L-6 2 h6 l-3 12 l10 -17 h-6z" fill="${col(c)}" stroke="#b45309" stroke-width=".8"/>`);
L.fire=(x,y,s=1)=>g(x,y,s,`<path d="M0 0 q-10 0 -9 -10 q1 -7 6 -12 q0 6 4 7 q-1 -8 5 -13 q2 9 7 13 q3 5 0 9 q-4 6 -13 6z" fill="${C.orange}"/><path d="M0 0 q-5 0 -4 -5 q1 -4 4 -6 q1 4 4 6 q1 5 -4 5z" fill="${C.yellow}"/>`);
L.drop=(x,y,s=1,c='blue')=>g(x,y,s,`<path d="M0 -12 q8 10 8 15 a8 8 0 0 1 -16 0 q0 -5 8 -15z" fill="${col(c)}"/>`);
L.virus=(x,y,s=1,c='#22a565')=>{let sp='';for(let i=0;i<8;i++)sp+=`<g transform="rotate(${i*45})"><path d="M0 -8 v-5" stroke="${col(c)}" stroke-width="2"/><circle cy="-14" r="2.2" fill="${col(c)}"/></g>`;return g(x,y,s,`${sp}<circle r="9" fill="${col(c)}"/><circle cx="-3" cy="-2" r="2" fill="#fff" opacity=".6"/>`);};
L.pill=(x,y,s=1)=>g(x,y,s,`<g transform="rotate(-30)"><rect x="-10" y="-4.5" width="20" height="9" rx="4.5" fill="#fff" stroke="${INK}" stroke-width="1"/><path d="M0 -4.5 h5.5 a4.5 4.5 0 0 1 0 9 h-5.5z" fill="${C.red}"/></g>`);
L.ship=(x,y,s=1,c='brown',flag=false)=>g(x,y,s,`<path d="M-24 -8 h48 l-8 10 h-32z" fill="${col(c)}"/><path d="M0 -8 V-40" stroke="${INK}" stroke-width="2"/><path d="M1 -38 q14 12 0 26z" fill="#fef3c7" stroke="${INK}" stroke-width=".8"/><path d="M-1 -36 q-12 10 0 24z" fill="#fde68a" stroke="${INK}" stroke-width=".8"/>${flag?`<path d="M0 -40 h10 v6 h-10z" fill="#111"/><circle cx="5" cy="-37" r="1.5" fill="#fff"/>`:''}`);
L.plane=(x,y,s=1,c='#ffffff')=>g(x,y,s,`<path d="M-20 0 h34 q6 0 6 -3 q0 -3 -6 -3 h-34 z" fill="${col(c)}" stroke="${INK}" stroke-width="1"/><path d="M-2 -3 l-8 -12 h5 l12 12z M-2 0 l-6 9 h5 l10 -9z M-18 -3 l-4 -7 h4 l5 7z" fill="${C.blue}"/>`);
L.crown=(x,y,s=1)=>g(x,y,s,`<path d="M-12 0 v-14 l6 6 l6 -10 l6 10 l6 -6 v14z" fill="${C.gold}" stroke="#a16207" stroke-width="1"/>`);
L.hands=(x,y,s=1)=>g(x,y,s,`<path d="M-24 2 l14 -10 q4 -3 8 0 l6 4 q3 2 0 5 l-8 4z" fill="${SK}" stroke="${INK}" stroke-width="1"/><path d="M24 2 l-14 -10 q-4 -3 -8 1 l-5 5 q-2 3 2 4 l9 5z" fill="#c68b59" stroke="${INK}" stroke-width="1"/><rect x="-30" y="-2" width="9" height="10" fill="${C.blue}"/><rect x="21" y="-2" width="9" height="10" fill="${C.dark}"/>`);
L.chain=(x,y,s=1)=>g(x,y,s,`<rect x="-16" y="-5" width="18" height="10" rx="5" fill="none" stroke="#6b7280" stroke-width="3"/><rect x="-2" y="-5" width="18" height="10" rx="5" fill="none" stroke="#9ca3af" stroke-width="3"/>`);
L.puzzle=(x,y,s=1,c='purple')=>g(x,y,s,`<path d="M-10 -10 h6 a4 4 0 1 1 8 0 h6 v6 a4 4 0 1 1 0 8 v6 h-20z" fill="${col(c)}"/>`);
L.stairs=(x,y,s=1,c='teal')=>g(x,y,s,`<path d="M-24 0 v-8 h12 v-8 h12 v-8 h12 v-8 h12 V0z" fill="${col(c)}"/>`);
L.signpost=(x,y,s=1,t1='',t2='')=>g(x,y,s,`<rect x="-1.5" y="-40" width="3" height="40" fill="${C.brown}"/><path d="M0 -38 h22 l5 5 l-5 5 h-22z" fill="${C.green}"/><path d="M0 -24 h-22 l-5 5 l5 5 h22z" fill="${C.blue}"/>${L.text(12,-30.5,t1,6,'#fff')}${L.text(-12,-16.5,t2,6,'#fff')}`);
L.battery=(x,y,s=1,lvl=1,c='green')=>g(x,y,s,`<rect x="-14" y="-8" width="26" height="16" rx="2" fill="#fff" stroke="${INK}" stroke-width="2"/><rect x="12" y="-3" width="3" height="6" fill="${INK}"/><rect x="-12" y="-6" width="${22*lvl}" height="12" fill="${col(lvl<.3?'red':c)}"/>`);
L.wifi=(x,y,s=1,c='blue')=>g(x,y,s,`<circle cy="0" r="2" fill="${col(c)}"/><path d="M-6 -5 a8 8 0 0 1 12 0 M-11 -10 a15 15 0 0 1 22 0" stroke="${col(c)}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`);
L.camera=(x,y,s=1)=>g(x,y,s,`<rect x="-14" y="-10" width="28" height="20" rx="3" fill="${C.dark}"/><rect x="-6" y="-14" width="10" height="5" fill="${C.dark}"/><circle r="6.5" fill="#93c5fd" stroke="#fff" stroke-width="2"/>`);
L.eye=(x,y,s=1)=>g(x,y,s,`<path d="M-14 0 q14 -12 28 0 q-14 12 -28 0z" fill="#fff" stroke="${INK}" stroke-width="1.5"/><circle r="5" fill="#2563eb"/><circle r="2" fill="${INK}"/>`);
L.brain=(x,y,s=1)=>g(x,y,s,`<path d="M-12 4 q-6 -2 -4 -9 q-2 -8 6 -9 q2 -6 10 -3 q8 -3 10 4 q7 2 4 9 q3 6 -4 8 q-2 5 -9 3 q-6 4 -13 -3z" fill="#f9a8d4" stroke="#db2777" stroke-width="1.2"/><path d="M0 -14 v20 M-8 -4 q4 2 8 0 M2 0 q5 -2 8 1" stroke="#db2777" stroke-width="1" fill="none"/>`);
L.ghost=(x,y,s=1)=>g(x,y,s,`<path d="M-10 4 v-14 a10 10 0 0 1 20 0 v14 l-4 -3 l-3 3 l-3 -3 l-3 3 l-3 -3z" fill="#fff" stroke="${INK}" stroke-width="1"/><circle cx="-3.5" cy="-10" r="1.6" fill="${INK}"/><circle cx="3.5" cy="-10" r="1.6" fill="${INK}"/><ellipse cy="-4" rx="2" ry="2.6" fill="${INK}"/>`);
L.cup=(x,y,s=1,c='#ffffff',steam=true)=>g(x,y,s,`${steam?`<path d="M-4 -20 q-3 -4 0 -8 M3 -20 q-3 -4 0 -8" stroke="#9ca3af" stroke-width="1.5" fill="none"/>`:''}<path d="M-9 -16 h18 v10 q0 6 -9 6 q-9 0 -9 -6z" fill="${col(c)}" stroke="${INK}" stroke-width="1"/><path d="M9 -13 q6 0 6 4 q0 4 -6 4" stroke="${INK}" stroke-width="1.5" fill="none"/>`);
L.bottle=(x,y,s=1,c='red',t='')=>g(x,y,s,`<path d="M-3 -32 h6 v6 q6 3 6 10 v16 h-18 v-16 q0 -7 6 -10z" fill="${col(c)}"/><rect x="-4" y="-35" width="8" height="4" fill="#fff"/>${L.text(0,-8,t,6,'#fff')}`);
L.sofa=(x,y,s=1,c='purple')=>g(x,y,s,`<rect x="-24" y="-18" width="48" height="10" rx="4" fill="${col(c)}"/><rect x="-26" y="-10" width="52" height="10" rx="3" fill="${col(c)}" opacity=".85"/><rect x="-22" y="0" width="4" height="4" fill="${INK}"/><rect x="18" y="0" width="4" height="4" fill="${INK}"/>`);
L.wave=(x,y,s=1)=>g(x,y,s,`<path d="M-30 0 q10 -20 25 -12 q-8 2 -6 8 q4 6 12 2 q10 -6 29 2 v8 h-60z" fill="#3b82f6"/>`);
L.snow=(x,y,s=1)=>g(x,y,s,`<path d="M0 -8 V8 M-7 -4 L7 4 M-7 4 L7 -4" stroke="#7dd3fc" stroke-width="2" stroke-linecap="round"/>`);
L.bell=(x,y,s=1)=>g(x,y,s,`<path d="M-9 4 q1 -14 9 -16 q8 2 9 16z" fill="${C.gold}"/><rect x="-11" y="3" width="22" height="3" rx="1.5" fill="#a16207"/><circle cy="8" r="2" fill="#a16207"/>`);
L.kite=(x,y,s=1)=>g(x,y,s,`<path d="M0 -14 L9 0 L0 14 L-9 0z" fill="${C.pink}"/>`);
L.pyramid=(x,y,s=1,c='#e5b45f')=>g(x,y,s,`<path d="M-30 0 L0 -36 L30 0z" fill="${col(c)}"/><path d="M0 -36 L30 0 h-14z" fill="#000" opacity=".12"/>`);
L.tie=(x,y,s=1)=>g(x,y,s,`<path d="M-3 0 h6 l2 4 l-3 14 h-4 l-3 -14z" fill="${C.red}"/>`);
L.trash=(x,y,s=1)=>g(x,y,s,`<rect x="-9" y="-20" width="18" height="20" rx="2" fill="#6b7280"/><rect x="-11" y="-23" width="22" height="3" fill="#4b5563"/><path d="M-4 -16 v12 M0 -16 v12 M4 -16 v12" stroke="#d1d5db" stroke-width="1.4"/>`);
L.tag=(x,y,s=1,t='$',c='yellow')=>g(x,y,s,`<path d="M-14 -8 h20 l8 8 l-8 8 h-20z" fill="${col(c)}" stroke="${INK}" stroke-width="1"/><circle cx="7" cy="0" r="2" fill="#fff" stroke="${INK}" stroke-width=".8"/>${L.text(-4,3.5,t,9)}`);
L.ticket=(x,y,s=1,t='')=>g(x,y,s,`<rect x="-16" y="-9" width="32" height="18" rx="3" fill="${C.pink}"/><path d="M6 -9 v18" stroke="#fff" stroke-dasharray="2 2"/>${L.text(-4,3,t,7,'#fff')}`);
L.sword=(x,y,s=1)=>g(x,y,s,`<g transform="rotate(-35)"><rect x="-2" y="-34" width="4" height="30" fill="#cbd5e1"/><path d="M-2 -34 l2 -5 l2 5z" fill="#cbd5e1"/><rect x="-8" y="-5" width="16" height="3" fill="${C.brown}"/><rect x="-1.5" y="-2" width="3" height="8" fill="${C.brown}"/></g>`);
L.mic=(x,y,s=1)=>g(x,y,s,`<rect x="-4" y="-22" width="8" height="13" rx="4" fill="${C.dark}"/><path d="M-7 -14 q0 8 7 8 q7 0 7 -8 M0 -6 v6" stroke="${C.dark}" stroke-width="1.6" fill="none"/>`);
L.paw=(x,y,s=1)=>g(x,y,s,`<circle r="5" fill="${C.brown}"/>`);
L.road=(y=78)=>`<rect y="${y}" width="160" height="${100-y}" fill="#6b7280"/><path d="M0 ${y+11} H160" stroke="#fff" stroke-width="2" stroke-dasharray="10 8"/>`;
L.grid=(x,y,s=1)=>g(x,y,s,`<rect x="-20" y="-20" width="40" height="40" fill="#fff" stroke="${INK}" stroke-width="1"/><path d="M-20 -6 H20 M-20 7 H20 M-7 -20 V20 M6 -20 V20" stroke="#9ca3af" stroke-width="1"/>`);
L.nodes=(x,y,s=1)=>g(x,y,s,`<path d="M0 0 L-18 -12 M0 0 L18 -12 M0 0 L-16 14 M0 0 L16 14 M0 0 L0 -20" stroke="#6b7280" stroke-width="1.6"/><circle r="6" fill="${C.purple}"/><circle cx="-18" cy="-12" r="4" fill="${C.blue}"/><circle cx="18" cy="-12" r="4" fill="${C.teal}"/><circle cx="-16" cy="14" r="4" fill="${C.orange}"/><circle cx="16" cy="14" r="4" fill="${C.pink}"/><circle cy="-20" r="4" fill="${C.green}"/>`);
L.pie=(x,y,s=1)=>g(x,y,s,`<circle r="13" fill="${C.blue}"/><path d="M0 0 L0 -13 A13 13 0 0 1 12.4 4z" fill="${C.orange}"/><path d="M0 0 L12.4 4 A13 13 0 0 1 -4 12.4z" fill="${C.green}"/>`);
L.pin=(x,y,s=1,c='red')=>g(x,y,s,`<path d="M0 0 q-10 -12 -10 -18 a10 10 0 0 1 20 0 q0 6 -10 18z" fill="${col(c)}"/><circle cy="-18" r="4" fill="#fff"/>`);
L.map=(x,y,s=1)=>g(x,y,s,`<path d="M-24 -16 l16 -4 l16 4 l16 -4 v28 l-16 4 l-16 -4 l-16 4z" fill="#fef3c7" stroke="${INK}" stroke-width="1"/><path d="M-8 -20 v28 M8 -16 v28" stroke="${INK}" stroke-width=".8"/><path d="M-18 4 q8 -10 18 -2 q8 6 16 -6" stroke="${C.red}" stroke-width="1.6" stroke-dasharray="3 2" fill="none"/>`);
L.calendar=(x,y,s=1)=>g(x,y,s,`<rect x="-14" y="-14" width="28" height="26" rx="2" fill="#fff" stroke="${INK}" stroke-width="1"/><rect x="-14" y="-14" width="28" height="7" fill="${C.red}"/><path d="M-9 -2 h4 M-2 -2 h4 M5 -2 h4 M-9 5 h4 M-2 5 h4 M5 5 h4" stroke="#9ca3af" stroke-width="2.5"/>`);
L.seed=(x,y,s=1)=>g(x,y,s,`<path d="M0 0 v-14" stroke="${C.green}" stroke-width="2"/><path d="M0 -10 q-9 -2 -10 -10 q8 0 10 8z M0 -12 q8 -2 9 -10 q-8 0 -9 8z" fill="${C.green}"/><ellipse cy="1" rx="9" ry="3" fill="${C.brown}"/>`);
L.rocket=(x,y,s=1)=>g(x,y,s,`<path d="M0 -26 q8 8 8 20 v6 h-16 v-6 q0 -12 8 -20z" fill="#e5e7eb" stroke="${INK}" stroke-width="1"/><circle cy="-12" r="3.5" fill="#60a5fa"/><path d="M-8 -6 l-6 8 h6z M8 -6 l6 8 h-6z" fill="${C.red}"/><path d="M-4 1 q4 12 8 0z" fill="${C.orange}"/>`);
L.hammer=(x,y,s=1)=>g(x,y,s,`<g transform="rotate(-30)"><rect x="-2" y="-6" width="4" height="26" fill="${C.brown}"/><rect x="-10" y="-14" width="20" height="9" rx="1.5" fill="#6b7280"/></g>`);
L.lightning=L.bolt;
return {L,C};
})();
const C5T2SC={};(()=>{const P=(L,x,c,m,s)=>L.person(x,92,s||1.1,c,m);const T=(L,x,y,t,sz,c)=>L.text(x,y,t,sz||10,c||'purple');
const MOULD=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-26 -22 h52 l-8 30 h-36z" fill="#9ca3af" stroke="#4b5563" stroke-width="2"/><path d="M-16 -16 h32 l-5 20 h-22z" fill="#e5e7eb"/></g>`;
const BEAKER=(x,y,s=1,c='#60a5fa')=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-12 -30 h24 v6 l10 28 q2 8 -6 8 h-32 q-8 0 -6 -8 l10 -28z" fill="#f0f9ff" stroke="#64748b" stroke-width="2"/><path d="M-14 -4 h28 l6 18 q2 6 -5 6 h-30 q-7 0 -5 -6z" fill="${c}"/></g>`;
const PLASTIC=(x,y,s=1,c='#ef4444')=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-14" y="-20" width="28" height="30" rx="6" fill="${c}"/><rect x="-6" y="-30" width="12" height="10" fill="#fca5a5"/></g>`;
const EYES=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="-12" cy="0" rx="9" ry="6" fill="#fff" stroke="#374151"/><ellipse cx="12" cy="0" rx="9" ry="6" fill="#fff" stroke="#374151"/><circle cx="-12" cy="0" r="3" fill="#2563eb"/><circle cx="12" cy="0" r="3" fill="#2563eb"/></g>`;
Object.assign(C5T2SC,{
"mould":L=>L.bg('room')+MOULD(60,60,1.3)+L.arrow(95,55,115,55,'gray',2.5)+PLASTIC(130,62,.9),
"patent":L=>L.bg('plain')+L.bulb(55,45,1)+L.doc(105,70,1.3)+T(L,105,40,'PATENT',8,'navy')+L.check(125,35,.5),
"plastics":L=>L.bg('plain')+PLASTIC(45,70,1)+PLASTIC(80,70,1,'#3b82f6')+PLASTIC(115,70,1,'#22c55e'),
"semi-synthetic":L=>L.bg('plain')+L.tree(40,85,.8)+T(L,80,55,'+',18,'gray')+BEAKER(115,75,.9,'#a78bfa'),
"thermosetting":L=>L.bg('room')+L.fire(50,60,1)+MOULD(105,62,1)+L.lock(135,35,.6)+T(L,80,95,'fixed for ever',7,'red'),
"viscous state":L=>L.bg('plain')+`<path d="M50 30 q10 30 0 45 h40 q-10 -15 0 -45z" fill="#f59e0b"/><path d="M70 75 q0 15 -5 20" stroke="#f59e0b" stroke-width="6" fill="none"/>`+T(L,125,55,'sticky',9,'gray'),
"thermoplastic":L=>L.bg('room')+L.fire(45,60,.9)+L.arrow(65,55,90,55,'orange',2.5)+PLASTIC(120,65,1)+L.arrow(120,35,120,20,'green',2)+T(L,120,92,'reshape',8,'green'),
"impetus":L=>L.bg('plain')+L.rocket(75,55,1.1)+L.arrow(25,85,60,70,'orange',3)+L.bolt(120,35,.8),
"pragmatic need":L=>L.bg('plain')+L.hammer(55,55,1)+L.gear(105,60,.9)+L.check(130,30,.6)+T(L,80,95,'practical',8,'gray'),
"dwindling":L=>L.bg('plain')+L.coin(35,80,1)+L.coin(65,80,.8)+L.coin(90,82,.6)+L.coin(110,84,.4)+L.arrow(25,35,125,60,'red',2.5),
"tortoiseshell":L=>L.bg('sea')+`<ellipse cx="80" cy="60" rx="38" ry="24" fill="#a16207"/>`+[-18,0,18].map(x=>`<path d="M${80+x} 48 l8 6 v12 l-8 6 l-8 -6 v-12z" fill="#ca8a04" stroke="#713f12"/>`).join('')+`<circle cx="124" cy="62" r="8" fill="#65a30d"/>`,
"ivory":L=>L.bg('plain')+`<path d="M50 85 q-10 -50 35 -60 q-30 15 -15 60z" fill="#fef3c7" stroke="#d6c38a" stroke-width="2"/>`+`<path d="M110 85 q10 -50 -35 -60 q30 15 15 60z" fill="#fef3c7" stroke="#d6c38a" stroke-width="2"/>`+L.no(135,30,.5),
"fortune":L=>L.bg('gold')+L.moneybag(55,75,1.2)+L.coins(110,80,1)+L.star(120,30,.7),
"resin":L=>L.bg('plain')+L.tree(45,90,1)+L.drop(48,60,.8,'#f59e0b')+L.drop(52,75,.6,'#f59e0b')+BEAKER(115,75,.9,'#f59e0b'),
"a volatile fluid":L=>L.bg('plain')+BEAKER(60,75,1.1,'#fde047')+`<path d="M45 30 q-6 -8 0 -14 M60 30 q-6 -8 0 -14 M75 30 q-6 -8 0 -14" stroke="#9ca3af" stroke-width="2" fill="none"/>`+L.fire(125,70,.8)+L.no(125,25,.5),
"industrial scale":L=>L.bg('city')+L.building(40,95,1,'gray',50)+L.building(85,95,1.1,'gray',40)+L.smoke(40,40,.8)+L.truck(120,90,.7),
"vacuum":L=>L.bg('night')+`<circle cx="80" cy="52" r="32" fill="#111827" stroke="#9ca3af" stroke-width="3"/>`+L.no(80,52,.8)+T(L,80,98,'no air',8,'#e5e7eb'),
"egg-shaped kettle":L=>L.bg('room')+`<ellipse cx="80" cy="58" rx="28" ry="36" fill="#9ca3af" stroke="#4b5563" stroke-width="3"/><rect x="66" y="16" width="28" height="8" rx="3" fill="#6b7280"/>`+L.fire(80,95,.7),
"soluble":L=>L.bg('plain')+L.cup(55,75,1.1,'#bae6fd',false)+`<rect x="48" y="30" width="12" height="10" fill="#fff" stroke="#9ca3af" stroke-dasharray="3 2"/>`+L.arrow(60,42,60,55,'blue',2)+T(L,115,60,'dissolves',9,'blue'),
"malleable":L=>L.bg('room')+L.hammer(60,40,1)+`<path d="M30 80 h60 l-10 -14 h-40z" fill="#9ca3af"/><path d="M100 82 q20 -25 40 0z" fill="#facc15"/>`,
"shallow trays":L=>L.bg('room')+[0,1].map(i=>`<rect x="${30+i*55}" y="62" width="48" height="8" rx="2" fill="#9ca3af"/><rect x="${34+i*55}" y="58" width="40" height="5" fill="#fcd34d"/>`).join('')+T(L,80,90,'shallow',9,'gray'),
"powder":L=>L.bg('plain')+`<path d="M35 88 q45 -55 90 0z" fill="#e5e7eb" stroke="#9ca3af"/>`+[0,1,2,3,4].map(i=>`<circle cx="${60+i*10}" cy="${52+(i%2)*6}" r="1.5" fill="#9ca3af"/>`).join(''),
"woodflour":L=>L.bg('room')+L.tree(35,90,.9)+L.arrow(60,60,85,60,'gray',2)+`<path d="M95 88 q25 -35 50 0z" fill="#d6a86a"/>`,
"catalyst":L=>L.bg('plain')+BEAKER(50,75,1,'#a78bfa')+BEAKER(110,75,1,'#34d399')+L.bolt(80,45,1)+L.arrow(62,55,98,55,'purple',2),
"hexa":L=>L.bg('plain')+T(L,80,40,'NH₃',14,'navy')+T(L,80,62,'+',14,'gray')+T(L,80,85,'CH₂O',14,'navy'),
"pour into":L=>L.bg('room')+`<path d="M35 25 l30 5 l-8 14z" fill="#9ca3af"/>`+`<path d="M52 42 q30 15 40 38" stroke="#f59e0b" stroke-width="5" fill="none"/>`+MOULD(110,78,1),
"hollow mould":L=>L.bg('room')+`<path d="M45 40 h70 q10 40 -35 50 q-45 -10 -35 -50z" fill="#9ca3af" stroke="#4b5563" stroke-width="3"/><ellipse cx="80" cy="45" rx="26" ry="8" fill="#e5e7eb"/>`,
"moulding":L=>L.bg('room')+L.gear(40,50,.8)+MOULD(85,62,1.1)+L.arrow(115,55,135,55,'gray',2.5)+PLASTIC(145,65,.5),
"moulded in":L=>L.bg('room')+MOULD(45,60,.8)+MOULD(115,60,.8)+L.puzzle(80,70,.7)+T(L,80,95,'two pieces',8,'gray'),
"molten":L=>L.bg('red')+`<path d="M20 90 q60 -50 120 0z" fill="#f97316"/><path d="M45 85 q35 -30 70 0z" fill="#fde047"/>`+L.fire(80,40,.8),
"disdain":L=>L.bg('plain')+P(L,55,'purple','angry',1.2)+`<path d="M95 70 l10 -10 l10 10z" fill="#9ca3af"/>`+T(L,125,40,'meh',11,'gray'),
"heat-resistant":L=>L.bg('room')+L.fire(45,80,1)+`<rect x="70" y="55" width="34" height="30" rx="8" fill="#ef4444"/>`+L.shield(125,50,.8),
"germ-free":L=>L.bg('plain')+L.virus(55,55,.9)+L.cross(55,55,1)+L.hands(115,65,.8)+L.check(125,30,.5),
"sterilisable":L=>L.bg('room')+L.drop(50,45,.8)+`<path d="M95 45 q10 -18 20 0 q10 18 -20 38 q-30 -20 0 -38z" fill="#bae6fd"/>`+L.virus(130,70,.6)+L.no(130,70,.8),
"seize on":L=>L.bg('plain')+L.hands(60,65,1.2)+L.bulb(105,40,.9)+L.arrow(80,60,100,48,'red',2.5),
"insulating":L=>L.bg('room')+`<path d="M20 60 h120" stroke="#374151" stroke-width="10"/><path d="M20 60 h120" stroke="#facc15" stroke-width="5"/><rect x="60" y="48" width="40" height="24" rx="6" fill="#ef4444"/>`+L.bolt(30,35,.7)+L.no(120,30,.5),
"relish":L=>L.bg('plain')+P(L,55,'orange','happy',1.2)+L.cup(110,70,1)+L.heart(115,35,.6),
"dazzling array of shades":L=>L.bg('plain')+['#ef4444','#f97316','#facc15','#22c55e','#3b82f6','#8b5cf6'].map((c,i)=>`<rect x="${20+i*22}" y="35" width="18" height="50" rx="4" fill="${c}"/>`).join('')+L.star(135,25,.6),
"despise":L=>L.bg('plain')+L.trash(110,75,1.1)+PLASTIC(70,60,.8)+L.arrow(85,55,100,62,'gray',2)+P(L,35,'purple','angry',1),
// Reading 2
"punchline":L=>L.bg('plain')+L.mic(50,60,1.1)+L.bubble(105,35,'Ha!',40)+L.person(120,92,.9,'orange','happy'),
"pointless":L=>L.bg('plain')+L.target(80,52,1)+L.no(80,52,1)+T(L,80,95,'no purpose',8,'gray'),
"pedigree":L=>L.bg('plain')+L.text(80,55,'🐕',34)+L.crown(80,22,.5)+T(L,80,90,'long history',8,'brown'),
"psychic tension":L=>L.bg('plain')+L.person(80,92,1.2,'purple','shock')+L.bolt(40,40,.7)+L.bolt(120,40,.7)+L.brain(80,28,.5),
"ludicrousness":L=>L.bg('plain')+L.person(80,92,1.2,'orange','happy')+`<path d="M62 24 l36 0 l-8 16 h-20z" fill="#ef4444"/>`+T(L,125,50,'??',14,'red'),
"settle on":L=>L.bg('plain')+L.signpost(70,85,1)+L.check(115,50,.9)+L.pin(70,25,.6,'red'),
"incongruity":L=>L.bg('plain')+L.person(50,92,.9,'navy','ok')+L.tie(50,60,.6)+`<ellipse cx="115" cy="85" rx="16" ry="6" fill="#facc15"/>`+L.cross(115,55,.6),
"computational linguist":L=>L.bg('plain')+L.laptop(60,78,1.1)+L.text(115,45,'ABC',14)+L.arrow(95,60,105,55,'blue',2),
"conceptual shift":L=>L.bg('plain')+L.bulb(45,55,.9)+L.arrow(65,55,95,55,'green',3)+L.bulb(115,55,.9),
"apt":L=>L.bg('plain')+L.target(80,52,1)+L.dart(80,52,1)+L.check(125,30,.6),
"silly":L=>L.bg('plain')+L.person(80,92,1.3,'orange','happy')+`<path d="M62 32 l18 -22 l18 22z" fill="#8b5cf6"/>`+L.star(80,10,.5),
"angle":L=>L.bg('plain')+`<path d="M30 85 h100 M30 85 l80 -50" stroke="#374151" stroke-width="3" fill="none"/><path d="M60 85 a30 30 0 0 0 -8 -18" stroke="#ef4444" stroke-width="3" fill="none"/>`+L.eye(125,40,.7),
"sudden leap":L=>L.bg('sky')+`<path d="M30 85 q50 -90 100 0" stroke="#8b5cf6" stroke-width="3" fill="none" stroke-dasharray="5 4"/>`+P(L,30,'orange','happy',.8)+L.star(130,80,.7),
"appeasement":L=>L.bg('plain')+L.hands(55,60,1.1)+T(L,115,50,'🕊️',26)+L.heart(115,80,.6),
"ultrasonic squeaks":L=>L.bg('plain')+L.text(50,72,'🐀',30)+`<path d="M75 40 q12 10 0 20 M88 33 q18 17 0 34 M101 26 q24 24 0 48" stroke="#8b5cf6" stroke-width="2" fill="none"/>`,
"scuffle":L=>L.bg('plain')+P(L,50,'red','angry',1)+P(L,110,'blue','angry',1)+T(L,80,45,'💥',20),
"nasty":L=>L.bg('red')+L.person(80,92,1.3,'purple','angry')+L.bolt(35,35,.7)+L.bolt(125,35,.7),
"mutate into":L=>L.bg('plain')+L.text(40,68,'🐒',28)+L.arrow(65,55,95,55,'green',3)+T(L,125,60,'🙂',28),
"instinctual":L=>L.bg('plain')+L.text(80,70,'🐣',34)+L.brain(30,35,.6)+L.no(30,35,.6),
"fairground rides":L=>L.bg('sky')+`<circle cx="80" cy="52" r="32" fill="none" stroke="#ec4899" stroke-width="3"/>`+[0,1,2,3,4,5].map(i=>`<circle cx="${80+32*Math.cos(i*Math.PI/3)}" cy="${52+32*Math.sin(i*Math.PI/3)}" r="5" fill="#facc15"/>`).join('')+`<path d="M80 52 L60 94 M80 52 L100 94" stroke="#6b7280" stroke-width="3"/>`,
"tickled to":L=>L.bg('plain')+L.person(60,92,1.2,'orange','happy')+L.hands(105,60,.8)+T(L,120,35,'hee hee',9,'pink'),
"amused":L=>L.bg('plain')+P(L,80,'orange','happy',1.3)+T(L,35,35,'ha',12,'orange')+T(L,125,35,'ha',12,'orange'),
"circuits":L=>L.bg('plain')+L.nodes(80,52,1.3)+L.brain(125,30,.5),
"vocalisations":L=>L.bg('plain')+L.mic(55,62,1.1)+`<path d="M85 45 q10 7 0 14 M97 38 q16 14 0 28 M109 31 q22 21 0 42" stroke="#3b82f6" stroke-width="2.5" fill="none"/>`,
"magnetic fields":L=>L.bg('plain')+`<rect x="60" y="45" width="40" height="18" fill="#ef4444"/><rect x="80" y="45" width="20" height="18" fill="#3b82f6"/>`+`<ellipse cx="80" cy="54" rx="55" ry="32" fill="none" stroke="#9ca3af" stroke-dasharray="4 3"/>`,
"radio waves":L=>L.bg('plain')+L.wifi(80,70,1.4,'blue')+L.phone(130,60,.8),
"widespread mental shift":L=>L.bg('plain')+L.brain(80,52,1.4)+L.arrow(30,50,55,50,'green',2.5)+L.arrow(130,50,105,50,'green',2.5)+L.arrow(80,15,80,30,'green',2.5),
"light up":L=>L.bg('night')+L.brain(80,55,1.5)+L.bolt(45,30,.6)+L.bolt(115,30,.6)+L.star(80,18,.5),
"prefrontal":L=>L.bg('plain')+`<path d="M50 70 q-12 -40 30 -45 q35 0 30 40 q-5 15 -20 15 h-25z" fill="#fbcfe8" stroke="#9d174d" stroke-width="2"/><path d="M50 70 q-8 -25 18 -38 q-12 18 8 38z" fill="#f43f5e"/>`+L.arrow(25,40,48,50,'red',2),
"spring to life":L=>L.bg('plain')+L.brain(80,55,1.4)+L.bolt(40,30,.7)+L.bolt(120,30,.7)+T(L,80,95,'ON!',10,'green'),
"tucked behind":L=>L.bg('room')+`<rect x="40" y="25" width="80" height="55" fill="#fde68a" stroke="#b45309" stroke-width="3"/>`+`<rect x="100" y="52" width="26" height="8" fill="#9ca3af"/>`+L.key(122,58,.6),
"orbits":L=>L.bg('plain')+`<ellipse cx="80" cy="52" rx="55" ry="35" fill="#fff7ed" stroke="#9a3412" stroke-width="2" stroke-dasharray="5 3"/>`+EYES(80,52,1.2),
"arousal levels":L=>L.bg('plain')+L.battery(55,55,1.3,.7,'green')+L.cup(115,75,1)+L.bolt(115,35,.6),
"in the blink of an eye":L=>L.bg('plain')+EYES(80,45,1.4)+L.clock(125,80,.6)+T(L,50,90,'1 sec',8,'gray'),
"abrupt":L=>L.bg('plain')+L.road(80,70,1.2)+L.no(80,35,.8)+`<rect x="70" y="30" width="20" height="40" fill="#ef4444"/>`+T(L,125,50,'STOP!',9,'red'),
"apparatus":L=>L.bg('room')+L.gear(55,55,1)+BEAKER(105,75,.9)+L.magnifier(130,40,.6),
"arousal":L=>L.bg('plain')+L.bell(80,50,1.5)+L.bolt(45,30,.6)+L.bolt(115,30,.6),
"metabolic control":L=>L.bg('plain')+L.pie(55,58,1)+L.arrow(80,55,100,55,'orange',2.5)+L.bolt(120,50,.9)+L.gear(120,85,.5),
"sought-for":L=>L.bg('plain')+L.magnifier(70,55,1.3)+L.star(100,45,.8)+T(L,80,95,'wanted',9,'gray'),
"snap into":L=>L.bg('plain')+L.puzzle(60,60,1)+L.puzzle(100,60,1,'orange')+L.arrow(75,35,85,45,'green',2)+T(L,80,95,'click!',10,'green'),
"magnetism":L=>L.bg('plain')+`<path d="M60 75 v-30 a20 20 0 0 1 40 0 v30 h-12 v-30 a8 8 0 0 0 -16 0 v30z" fill="#ef4444"/><rect x="60" y="68" width="12" height="10" fill="#e5e7eb"/><rect x="88" y="68" width="12" height="10" fill="#e5e7eb"/>`+L.bolt(45,35,.5)+L.bolt(115,35,.5)+T(L,80,95,'N   S',9,'gray'),
"cartography":L=>L.bg('plain')+`<rect x="40" y="25" width="80" height="55" rx="4" fill="#fef3c7" stroke="#b45309" stroke-width="2"/><path d="M50 70 q15 -30 30 -10 t30 -25" fill="none" stroke="#2563eb" stroke-width="2" stroke-dasharray="4 3"/>`+L.pin(110,38,.7)+T(L,80,95,'MAP',9,'brown'),
"empirical scientific research":L=>L.bg('room')+BEAKER(55,75,1.1)+L.magnifier(105,50,1)+L.check(125,30,.6),
"publications":L=>L.bg('plain')+L.doc(55,65,1)+L.doc(80,60,1)+L.doc(105,65,1)+T(L,80,95,'journals',9,'navy'),
"encyclopaedias":L=>L.bg('room')+`<rect x="45" y="55" width="70" height="14" fill="#3b82f6"/><rect x="50" y="41" width="62" height="14" fill="#ef4444"/><rect x="42" y="69" width="76" height="14" fill="#22c55e"/>`+T(L,80,64,'A-Z',8,'white'),
"treatise":L=>L.bg('plain')+L.doc(80,60,1.8)+T(L,80,55,'Principia',8,'navy'),
"perversely":L=>L.bg('plain')+L.arrow(40,60,120,60,'green',3)+L.cross(110,60,.7)+L.arrow(120,85,50,85,'red',2.5)+T(L,80,30,'?!',16,'purple'),
"preliminary ideas":L=>L.bg('plain')+L.bulb(70,50,1.1)+`<rect x="95" y="35" width="40" height="45" fill="none" stroke="#6b7280" stroke-width="2" stroke-dasharray="4 3"/>`+T(L,115,62,'draft',8,'gray'),
"exploit":L=>L.bg('plain')+L.bulb(45,50,.9)+L.arrow(65,55,95,55,'red',3)+L.moneybag(120,60,1),
"humanist notion":L=>L.bg('plain')+L.heart(60,55,1.2)+L.brain(105,55,1),
"mathematicians":L=>L.bg('room')+`<rect x="30" y="22" width="100" height="55" rx="3" fill="#166534" stroke="#92400e" stroke-width="3"/>`+T(L,80,48,'∑ π √x',13,'white')+T(L,80,68,'a²+b²=c²',9,'white'),
"proofs":L=>L.bg('plain')+L.doc(60,60,1.3)+T(L,60,62,'A = B',8,'navy')+L.check(110,55,1.1),
"cipher":L=>L.bg('night')+T(L,70,45,'XJQ KZ',13,'white')+L.key(60,75,.8)+L.lock(110,70,.8),
"obscure":L=>L.bg('plain')+`<ellipse cx="80" cy="55" rx="55" ry="25" fill="#d1d5db" opacity=".8"/>`+L.eye(80,55,.8)+T(L,80,95,'? ? ?',10,'gray'),
"cling to":L=>L.bg('sky')+L.tree(80,92,1.3)+T(L,80,48,'🐨',24),
"hypothetical entities":L=>L.bg('plain')+`<circle cx="50" cy="55" r="18" fill="none" stroke="#8b5cf6" stroke-width="2" stroke-dasharray="4 3"/><circle cx="110" cy="55" r="18" fill="none" stroke="#8b5cf6" stroke-width="2" stroke-dasharray="4 3"/>`+T(L,50,62,'?',18,'purple')+T(L,110,62,'?',18,'purple'),
"curator":L=>L.bg('room')+L.building(60,65,1.1)+L.key(110,60,.8)+T(L,80,95,'museum',9,'brown'),
"inaugurate":L=>L.bg('gold')+`<rect x="35" y="55" width="90" height="10" fill="#ef4444"/>`+L.star(40,35,.7)+L.star(120,35,.7)+L.bolt(80,35,.7)+T(L,80,90,'OPEN!',12,'red'),
});})();

const C5T4SC={};(()=>{const T=(L,x,y,t,sz,c)=>L.text(x,y,t,sz||10,c||'purple');const E=(L,x,y,e,sz)=>L.text(x,y,e,sz||26,'black');
Object.assign(C5T4SC,{
"take on board":L=>L.bg('sea')+E(L,60,55,'🚢',34)+E(L,115,40,'💡',22)+L.arrow(112,50,95,60,'green',2.5),
"get to grips with":L=>L.bg('plain')+L.hands(80,60,1)+L.gear(120,40,.7)+T(L,80,95,'grasp it',9,'gray'),
"set back":L=>L.bg('plain')+L.road(80,70,1.2)+L.arrow(110,50,55,50,'red',3)+E(L,125,70,'🚗',22)+T(L,80,30,'delay',10,'red'),
"muddle":L=>L.bg('plain')+E(L,80,58,'🌀',36)+T(L,50,35,'?',16,'purple')+T(L,115,35,'?',16,'purple'),
"computer literate":L=>L.bg('room')+L.laptop(80,65,1.3)+L.check(115,35,.7)+T(L,80,95,'IT skills',9,'navy'),
"dissertation":L=>L.bg('plain')+E(L,60,60,'📘',34)+E(L,110,60,'🎓',30)+T(L,80,93,'10,000 words',8,'navy'),
"bibliography":L=>L.bg('plain')+L.doc(80,60,1.5)+T(L,80,45,'REFS',8,'navy')+E(L,120,40,'📚',20),
"stall":L=>L.bg('plain')+L.road(80,70,1.2)+E(L,80,60,'🚗',30)+L.no(80,60,.9)+T(L,80,30,'stuck',10,'red'),
"strike":L=>L.bg('plain')+E(L,45,60,'🪧',28)+E(L,80,62,'✊',30)+E(L,115,60,'🏭',28)+L.no(115,60,.9),
"colossal investment":L=>L.bg('gold')+L.moneybag(55,62,1.5)+E(L,115,60,'🏭',34)+L.arrow(78,60,95,60,'green',2.5)+T(L,80,95,'huge sum',9,'brown'),
"credit":L=>L.bg('gold')+E(L,60,58,'🎖️',30)+L.arrow(82,55,100,55,'green',2.5)+L.person(125,92,.9,'purple','happy'),
"bolder move":L=>L.bg('plain')+E(L,60,60,'♟️',32)+L.arrow(82,58,110,45,'red',3)+L.star(125,35,.7)+T(L,80,95,'daring step',9,'red'),
"back (sb) with":L=>L.bg('plain')+L.person(45,92,1,'navy','ok')+L.hands(90,60,.8)+L.moneybag(125,60,.9)+T(L,80,95,'back them',9,'gray'),
"debatable sources":L=>L.bg('plain')+E(L,55,55,'🌐',30)+L.person(115,92,.8,'orange','shock')+T(L,115,35,'?!',18,'red')+T(L,80,95,'not reliable',9,'gray'),
"intention":L=>L.bg('plain')+L.target(55,55,1)+L.arrow(80,55,105,55,'blue',2.5)+L.person(130,92,.8,'purple','ok')+T(L,80,95,'plan',10,'gray'),
"phase out":L=>L.bg('plain')+E(L,45,60,'📰',24)+E(L,80,60,'📰',20)+E(L,112,60,'📰',14)+T(L,80,92,'fading away',9,'gray'),
"restricted loan time":L=>L.bg('room')+E(L,55,60,'📚',28)+L.clock(105,55,1)+T(L,80,95,'3 days only',9,'red'),
"ordinary conversation":L=>L.bg('plain')+E(L,80,58,'🗣️',44)+L.star(30,30,.6)+T(L,80,92,'Everyday talk',9,'gray'),
"get off to":L=>L.bg('sky')+E(L,80,58,'🚦',44)+L.bolt(130,30,.6)+T(L,80,92,'Begin',9,'gray'),
"cross-section":L=>L.bg('room')+E(L,80,58,'🧑‍🤝‍🧑',44)+L.check(130,32,.6)+T(L,80,92,'Representative sample',9,'gray'),
"handicap":L=>L.bg('green')+E(L,80,58,'🩺',44)+L.heart(28,32,.5)+T(L,80,92,'Disability',9,'gray'),
"strides":L=>L.bg('gold')+E(L,80,58,'👣',44)+L.bulb(130,30,.6)+T(L,80,92,'Big progress',9,'gray'),
"along":L=>L.bg('plain')+E(L,80,58,'➡️',44)+L.gear(132,34,.5)+T(L,80,92,'Advanced',9,'gray'),
"fertile land":L=>L.bg('city')+E(L,80,58,'🌾',44)+L.star(30,30,.6)+T(L,80,92,'Rich soil',9,'gray'),
"Mediterranean":L=>L.bg('sea')+E(L,80,58,'🌊',44)+L.bolt(130,30,.6)+T(L,80,92,'Sea between Europe and',9,'gray'),
"astounding rate":L=>L.bg('plain')+E(L,80,58,'⚡',44)+L.check(130,32,.6)+T(L,80,92,'Amazing speed',9,'gray'),
"scour away from":L=>L.bg('sky')+E(L,80,58,'🌪️',44)+L.heart(28,32,.5)+T(L,80,92,'Wear away',9,'gray'),
"sediment":L=>L.bg('room')+E(L,80,58,'🟫',44)+L.bulb(130,30,.6)+T(L,80,92,'Silt layer',9,'gray'),
"delta":L=>L.bg('green')+E(L,80,58,'🏞️',44)+L.gear(132,34,.5)+T(L,80,92,'River mouth plain',9,'gray'),
"dam":L=>L.bg('gold')+E(L,80,58,'🚧',44)+L.star(30,30,.6)+T(L,80,92,'River barriers',9,'gray'),
"deposit":L=>L.bg('plain')+E(L,80,58,'🪣',44)+L.bolt(130,30,.6)+T(L,80,92,'Lay down',9,'gray'),
"silt":L=>L.bg('city')+E(L,80,58,'🟤',44)+L.check(130,32,.6)+T(L,80,92,'Fine mud',9,'gray'),
"wash away":L=>L.bg('sea')+E(L,80,58,'💦',44)+L.heart(28,32,.5)+T(L,80,92,'Sweep off',9,'gray'),
"dispense with":L=>L.bg('plain')+E(L,80,58,'🙅',44)+L.bulb(130,30,.6)+T(L,80,92,'Do without',9,'gray'),
"irrigation":L=>L.bg('sky')+E(L,80,58,'🚿',44)+L.gear(132,34,.5)+T(L,80,92,'Watering of fields',9,'gray'),
"river bed and banks":L=>L.bg('room')+E(L,80,58,'🏞️',44)+L.star(30,30,.6)+T(L,80,92,'Channel floor and side',9,'gray'),
"cubic":L=>L.bg('green')+E(L,80,58,'🧊',44)+L.bolt(130,30,.6)+T(L,80,92,'Volume unit',9,'gray'),
"ashamed":L=>L.bg('gold')+E(L,80,58,'😳',44)+L.check(130,32,.6)+T(L,80,92,'Embarrassed',9,'gray'),
"strike (sb)":L=>L.bg('plain')+E(L,80,58,'💡',44)+L.heart(28,32,.5)+T(L,80,92,'Occur to',9,'gray'),
"replenish":L=>L.bg('city')+E(L,80,58,'🔄',44)+L.bulb(130,30,.6)+T(L,80,92,'Refill',9,'gray'),
"trapped on":L=>L.bg('sea')+E(L,80,58,'🪤',44)+L.gear(132,34,.5)+T(L,80,92,'Stuck on',9,'gray'),
"irrigation canals":L=>L.bg('plain')+E(L,80,58,'🛶',44)+L.star(30,30,.6)+T(L,80,92,'Water channels',9,'gray'),
"lagoon":L=>L.bg('sky')+E(L,80,58,'🦀',44)+L.bolt(130,30,.6)+T(L,80,92,'Sea pool',9,'gray'),
"aquaculture":L=>L.bg('room')+E(L,80,58,'🐟',44)+L.check(130,32,.6)+T(L,80,92,'Fish farming',9,'gray'),
"laden":L=>L.bg('green')+E(L,80,58,'🚛',44)+L.heart(28,32,.5)+T(L,80,92,'Loaded',9,'gray'),
"municipal":L=>L.bg('gold')+E(L,80,58,'🏙️',44)+L.bulb(130,30,.6)+T(L,80,92,'Of the city',9,'gray'),
"concur":L=>L.bg('plain')+E(L,80,58,'🤝',44)+L.gear(132,34,.5)+T(L,80,92,'Agree',9,'gray'),
"mercury":L=>L.bg('city')+E(L,80,58,'🌡️',44)+L.star(30,30,.6)+T(L,80,92,'Quicksilver',9,'gray'),
"lead (metal)":L=>L.bg('sea')+E(L,80,58,'⚙️',44)+L.bolt(130,30,.6)+T(L,80,92,'Heavy metal',9,'gray'),
"leaded fuel":L=>L.bg('plain')+E(L,80,58,'⛽',44)+L.check(130,32,.6)+T(L,80,92,'Petrol with lead',9,'gray'),
"ecology":L=>L.bg('sky')+E(L,80,58,'🌱',44)+L.heart(28,32,.5)+T(L,80,92,'Environment balance',9,'gray'),
"flush out":L=>L.bg('room')+E(L,80,58,'🚰',44)+L.bulb(130,30,.6)+T(L,80,92,'Rinse through',9,'gray'),
"desalination":L=>L.bg('green')+E(L,80,58,'🧂',44)+L.gear(132,34,.5)+T(L,80,92,'Salt removal',9,'gray'),
"wilderness":L=>L.bg('gold')+E(L,80,58,'🏜️',44)+L.star(30,30,.6)+T(L,80,92,'Wasteland',9,'gray'),
"poised to":L=>L.bg('plain')+E(L,80,58,'🏃',44)+L.bolt(130,30,.6)+T(L,80,92,'Ready to',9,'gray'),
"vanish":L=>L.bg('city')+E(L,80,58,'🪄',44)+L.check(130,32,.6)+T(L,80,92,'Disappear',9,'gray'),
"ignite":L=>L.bg('sea')+E(L,80,58,'🔥',44)+L.heart(28,32,.5)+T(L,80,92,'Spark',9,'gray'),
"irony":L=>L.bg('plain')+E(L,80,58,'😏',44)+L.bulb(130,30,.6)+T(L,80,92,'Sarcasm',9,'gray'),
"inverted commas":L=>L.bg('sky')+E(L,80,58,'❝',44)+L.gear(132,34,.5)+T(L,80,92,'Quotation marks',9,'gray'),
"rehabilitation":L=>L.bg('room')+E(L,80,58,'🛠️',44)+L.star(30,30,.6)+T(L,80,92,'Restoration',9,'gray'),
"mimic":L=>L.bg('green')+E(L,80,58,'🦜',44)+L.bolt(130,30,.6)+T(L,80,92,'Imitate',9,'gray'),
"unify":L=>L.bg('gold')+E(L,80,58,'🔗',44)+L.check(130,32,.6)+T(L,80,92,'Bring together',9,'gray'),
"around the corner":L=>L.bg('plain')+E(L,80,58,'🔜',44)+L.heart(28,32,.5)+T(L,80,92,'Coming soon',9,'gray'),
"within a generation":L=>L.bg('city')+E(L,80,58,'👴',44)+L.bulb(130,30,.6)+T(L,80,92,'In ~30 years',9,'gray'),
"medical-diagnosis":L=>L.bg('sea')+E(L,80,58,'🩻',44)+L.gear(132,34,.5)+T(L,80,92,'Finding the illness',9,'gray'),
"false dawn":L=>L.bg('plain')+E(L,80,58,'🌄',44)+L.star(30,30,.6)+T(L,80,92,'Misleading hope',9,'gray'),
"materialise":L=>L.bg('sky')+E(L,80,58,'✨',44)+L.bolt(130,30,.6)+T(L,80,92,'Come true',9,'gray'),
"undue optimism":L=>L.bg('room')+E(L,80,58,'🌈',44)+L.check(130,32,.6)+T(L,80,92,'Excess hope',9,'gray'),
"retrenchment":L=>L.bg('green')+E(L,80,58,'✂️',44)+L.heart(28,32,.5)+T(L,80,92,'Cutting back',9,'gray'),
"mundane problem":L=>L.bg('gold')+E(L,80,58,'🔧',44)+L.bulb(130,30,.6)+T(L,80,92,'Ordinary issue',9,'gray'),
"make it onto":L=>L.bg('plain')+E(L,80,58,'🏁',44)+L.gear(132,34,.5)+T(L,80,92,'Reach',9,'gray'),
"fall well within":L=>L.bg('city')+E(L,80,58,'🎯',44)+L.star(30,30,.6)+T(L,80,92,'Lie inside',9,'gray'),
"cluster of":L=>L.bg('sea')+E(L,80,58,'✨',44)+L.bolt(130,30,.6)+T(L,80,92,'Group',9,'gray'),
"processors":L=>L.bg('plain')+E(L,80,58,'🖥️',44)+L.check(130,32,.6)+T(L,80,92,'CPUs',9,'gray'),
"encapsulate":L=>L.bg('sky')+E(L,80,58,'💊',44)+L.heart(28,32,.5)+T(L,80,92,'Sum up',9,'gray'),
"elusive":L=>L.bg('room')+E(L,80,58,'🦋',44)+L.bulb(130,30,.6)+T(L,80,92,'Hard to find',9,'gray'),
"a large pane":L=>L.bg('plain')+E(L,80,58,'🪟',44)+L.star(30,30,.6)+T(L,80,92,'Big sheet of glass',9,'gray'),
"toughened glass":L=>L.bg('sky')+E(L,80,58,'🔷',44)+L.bolt(130,30,.6)+T(L,80,92,'Tempered glass',9,'gray'),
"crystal":L=>L.bg('room')+E(L,80,58,'💎',44)+L.check(130,32,.6)+T(L,80,92,'Solid grains',9,'gray'),
"trapped":L=>L.bg('green')+E(L,80,58,'🪤',44)+L.heart(28,32,.5)+T(L,80,92,'Stuck',9,'gray'),
"insist":L=>L.bg('gold')+E(L,80,58,'☝️',44)+L.bulb(130,30,.6)+T(L,80,92,'Maintain',9,'gray'),
"few and far between":L=>L.bg('city')+E(L,80,58,'🌵',44)+L.gear(132,34,.5)+T(L,80,92,'Very rare',9,'gray'),
"bus shelter":L=>L.bg('plain')+E(L,80,58,'🚏',44)+L.star(30,30,.6)+T(L,80,92,'Bus stop cover',9,'gray'),
"razor-sharp shards":L=>L.bg('sky')+E(L,80,58,'🔪',44)+L.bolt(130,30,.6)+T(L,80,92,'Sharp fragments',9,'gray'),
"bolt together":L=>L.bg('room')+E(L,80,58,'🔩',44)+L.check(130,32,.6)+T(L,80,92,'Fasten',9,'gray'),
"solidify":L=>L.bg('green')+E(L,80,58,'🧊',44)+L.heart(28,32,.5)+T(L,80,92,'Harden',9,'gray'),
"shrink":L=>L.bg('gold')+E(L,80,58,'🧶',44)+L.bulb(130,30,.6)+T(L,80,92,'Contract',9,'gray'),
"tensile force":L=>L.bg('city')+E(L,80,58,'↔️',44)+L.gear(132,34,.5)+T(L,80,92,'Stretching force',9,'gray'),
"impurities":L=>L.bg('plain')+E(L,80,58,'🧪',44)+L.star(30,30,.6)+T(L,80,92,'Contaminants',9,'gray'),
"furnace":L=>L.bg('sky')+E(L,80,58,'🏭',44)+L.bolt(130,30,.6)+T(L,80,92,'Industrial oven',9,'gray'),
"coiled spring":L=>L.bg('room')+E(L,80,58,'🌀',44)+L.check(130,32,.6)+T(L,80,92,'Wound spring',9,'gray'),
"shatter":L=>L.bg('green')+E(L,80,58,'💥',44)+L.heart(28,32,.5)+T(L,80,92,'Smash',9,'gray'),
"elapse":L=>L.bg('gold')+E(L,80,58,'⏳',44)+L.bulb(130,30,.6)+T(L,80,92,'Pass',9,'gray'),
"batches":L=>L.bg('city')+E(L,80,58,'🍞',44)+L.gear(132,34,.5)+T(L,80,92,'Lots',9,'gray'),
"40-storey":L=>L.bg('plain')+E(L,80,58,'🏢',44)+L.star(30,30,.6)+T(L,80,92,'Forty-floor',9,'gray'),
"contamination":L=>L.bg('sky')+E(L,80,58,'☣️',44)+L.bolt(130,30,.6)+T(L,80,92,'Pollution',9,'gray'),
"a cradle":L=>L.bg('room')+E(L,80,58,'🧗',44)+L.check(130,32,.6)+T(L,80,92,'Hanging platform',9,'gray'),
"advert":L=>L.bg('plain')+E(L,80,58,'📢',44)+L.star(30,30,.6)+T(L,80,92,'Advertisement',9,'gray'),
"stereo":L=>L.bg('sky')+E(L,80,58,'📻',44)+L.bolt(130,30,.6)+T(L,80,92,'Sound system',9,'gray'),
"tyre":L=>L.bg('room')+E(L,80,58,'🛞',44)+L.check(130,32,.6)+T(L,80,92,'Wheel rubbers',9,'gray'),
"bracket":L=>L.bg('green')+E(L,80,58,'💲',44)+L.heart(28,32,.5)+T(L,80,92,'Range',9,'gray'),
"native trees":L=>L.bg('gold')+E(L,80,58,'🌳',44)+L.bulb(130,30,.6)+T(L,80,92,'Local trees',9,'gray'),
"crave":L=>L.bg('city')+E(L,80,58,'🤤',44)+L.gear(132,34,.5)+T(L,80,92,'Long for',9,'gray'),
"medication":L=>L.bg('sea')+E(L,80,58,'💊',44)+L.star(30,30,.6)+T(L,80,92,'Medicines',9,'gray'),
"real piece of luck":L=>L.bg('plain')+E(L,80,58,'🍀',44)+L.bolt(130,30,.6)+T(L,80,92,'Stroke of good fortune',9,'gray'),
"woodland":L=>L.bg('sky')+E(L,80,58,'🌲',44)+L.check(130,32,.6)+T(L,80,92,'Forest area',9,'gray'),
"therapeutic properties":L=>L.bg('room')+E(L,80,58,'🧴',44)+L.heart(28,32,.5)+T(L,80,92,'Healing qualities',9,'gray'),
"remedy":L=>L.bg('green')+E(L,80,58,'🌿',44)+L.bulb(130,30,.6)+T(L,80,92,'Cures',9,'gray'),
"tranquillity":L=>L.bg('gold')+E(L,80,58,'🏞️',44)+L.gear(132,34,.5)+T(L,80,92,'Calm',9,'gray'),
"sensory experience":L=>L.bg('city')+E(L,80,58,'👃',44)+L.star(30,30,.6)+T(L,80,92,'Feeling through the se',9,'gray'),
"local identity":L=>L.bg('sea')+E(L,80,58,'🏘️',44)+L.bolt(130,30,.6)+T(L,80,92,'Community character',9,'gray'),
"narratives":L=>L.bg('plain')+E(L,80,58,'📖',44)+L.check(130,32,.6)+T(L,80,92,'Stories',9,'gray'),
"wonder":L=>L.bg('sky')+E(L,80,58,'🌟',44)+L.heart(28,32,.5)+T(L,80,92,'Awe',9,'gray'),
"craftsmanship":L=>L.bg('room')+E(L,80,58,'🛠️',44)+L.bulb(130,30,.6)+T(L,80,92,'Handmade skill',9,'gray'),
"metropolitan property":L=>L.bg('green')+E(L,80,58,'🏙️',44)+L.gear(132,34,.5)+T(L,80,92,'City real estate',9,'gray'),
"moderate":L=>L.bg('gold')+E(L,80,58,'🌡️',44)+L.star(30,30,.6)+T(L,80,92,'Reduce',9,'gray'),
"pollination":L=>L.bg('city')+E(L,80,58,'🐝',44)+L.bolt(130,30,.6)+T(L,80,92,'Pollen transfer',9,'gray'),
"pollinators":L=>L.bg('sea')+E(L,80,58,'🦋',44)+L.check(130,32,.6)+T(L,80,92,'Pollen carriers',9,'gray'),
"sailing":L=>L.bg('plain')+E(L,80,58,'⛵',44)+L.heart(28,32,.5)+T(L,80,92,'Boating',9,'gray'),
"woodwork":L=>L.bg('sky')+E(L,80,58,'🪚',44)+L.bulb(130,30,.6)+T(L,80,92,'Carpentry',9,'gray'),
"apprentice":L=>L.bg('room')+E(L,80,58,'🧑‍🔧',44)+L.gear(132,34,.5)+T(L,80,92,'Trainee',9,'gray'),
"obscurity":L=>L.bg('green')+E(L,80,58,'🌫️',44)+L.star(30,30,.6)+T(L,80,92,'Anonymity',9,'gray'),
"medallist":L=>L.bg('gold')+E(L,80,58,'🥇',44)+L.bolt(130,30,.6)+T(L,80,92,'Medal winner',9,'gray'),
"a well-rounded":L=>L.bg('city')+E(L,80,58,'🔵',44)+L.check(130,32,.6)+T(L,80,92,'Balanced',9,'gray'),
"city squares":L=>L.bg('sea')+E(L,80,58,'⛲',44)+L.heart(28,32,.5)+T(L,80,92,'Town plazas',9,'gray'),
"geese":L=>L.bg('plain')+E(L,80,58,'🪿',44)+L.bulb(130,30,.6)+T(L,80,92,'Goose birds',9,'gray'),
"steel":L=>L.bg('sky')+E(L,80,58,'🏗️',44)+L.gear(132,34,.5)+T(L,80,92,'Strong alloy',9,'gray'),
"watershed":L=>L.bg('room')+E(L,80,58,'💧',44)+L.star(30,30,.6)+T(L,80,92,'Drainage areas',9,'gray'),
"archives":L=>L.bg('green')+E(L,80,58,'🗄️',44)+L.bolt(130,30,.6)+T(L,80,92,'Records collection',9,'gray'),
"aquifer":L=>L.bg('gold')+E(L,80,58,'🪨',44)+L.check(130,32,.6)+T(L,80,92,'Underground water laye',9,'gray'),
"annotated bibliography":L=>L.bg('city')+E(L,80,58,'📑',44)+L.heart(28,32,.5)+T(L,80,92,'Commented source list',9,'gray'),
"sign out":L=>L.bg('sea')+E(L,80,58,'✍️',44)+L.bulb(130,30,.6)+T(L,80,92,'Borrow officially',9,'gray'),
"precautions":L=>L.bg('plain')+E(L,80,58,'⚠️',44)+L.gear(132,34,.5)+T(L,80,92,'Safety measures',9,'gray'),
"ingest bacteria":L=>L.bg('sky')+E(L,80,58,'🦠',44)+L.star(30,30,.6)+T(L,80,92,'Swallow germs',9,'gray'),
"tummy upsets":L=>L.bg('room')+E(L,80,58,'🤢',44)+L.bolt(130,30,.6)+T(L,80,92,'Stomach troubles',9,'gray'),
"intact":L=>L.bg('green')+E(L,80,58,'🏺',44)+L.check(130,32,.6)+T(L,80,92,'Undamaged',9,'gray'),
"trace fossils":L=>L.bg('gold')+E(L,80,58,'🦶',44)+L.heart(28,32,.5)+T(L,80,92,'Footprint fossils',9,'gray'),
"petrifaction":L=>L.bg('city')+E(L,80,58,'🪨',44)+L.bulb(130,30,.6)+T(L,80,92,'Turning to stone',9,'gray'),
"mud":L=>L.bg('sea')+E(L,80,58,'🟤',44)+L.gear(132,34,.5)+T(L,80,92,'Wet earth',9,'gray'),
"geology":L=>L.bg('plain')+E(L,80,58,'⛰️',44)+L.star(30,30,.6)+T(L,80,92,'Rock science',9,'gray'),
"delicate fossils":L=>L.bg('sky')+E(L,80,58,'🦴',44)+L.bolt(130,30,.6)+T(L,80,92,'Fragile remains',9,'gray'),
"trowels":L=>L.bg('room')+E(L,80,58,'🥄',44)+L.check(130,32,.6)+T(L,80,92,'Small digging tools',9,'gray'),
"intriguing":L=>L.bg('green')+E(L,80,58,'🧐',44)+L.heart(28,32,.5)+T(L,80,92,'Fascinating',9,'gray'),
"scrutinize":L=>L.bg('gold')+E(L,80,58,'🔍',44)+L.bulb(130,30,.6)+T(L,80,92,'Examine closely',9,'gray'),
"tribespeople":L=>L.bg('city')+E(L,80,58,'🏹',44)+L.gear(132,34,.5)+T(L,80,92,'Members of a tribe',9,'gray'),
"striking uniformity":L=>L.bg('sea')+E(L,80,58,'📊',44)+L.star(30,30,.6)+T(L,80,92,'Remarkable sameness',9,'gray'),
"tropical latitudes":L=>L.bg('plain')+E(L,80,58,'🌴',44)+L.bolt(130,30,.6)+T(L,80,92,'Hot zones near the equ',9,'gray'),
"mood disorders":L=>L.bg('sky')+E(L,80,58,'😔',44)+L.check(130,32,.6)+T(L,80,92,'Emotional illnesses',9,'gray'),
"mental ailments":L=>L.bg('room')+E(L,80,58,'🧠',44)+L.heart(28,32,.5)+T(L,80,92,'Mind illnesses',9,'gray'),
"surge":L=>L.bg('green')+E(L,80,58,'📈',44)+L.bulb(130,30,.6)+T(L,80,92,'Shoot up',9,'gray'),
"speculate":L=>L.bg('gold')+E(L,80,58,'🤔',44)+L.gear(132,34,.5)+T(L,80,92,'Guess',9,'gray'),
"tribes":L=>L.bg('city')+E(L,80,58,'🛖',44)+L.star(30,30,.6)+T(L,80,92,'Clans',9,'gray'),
"ambient temperature":L=>L.bg('sea')+E(L,80,58,'🌡️',44)+L.bolt(130,30,.6)+T(L,80,92,'Surrounding temperatur',9,'gray'),
"disorders":L=>L.bg('plain')+E(L,80,58,'😴',44)+L.check(130,32,.6)+T(L,80,92,'Conditions',9,'gray'),
"roller coaster":L=>L.bg('sky')+E(L,80,58,'🎢',44)+L.heart(28,32,.5)+T(L,80,92,'Thrill ride',9,'gray'),
"exertion":L=>L.bg('room')+E(L,80,58,'💪',44)+L.bulb(130,30,.6)+T(L,80,92,'Effort',9,'gray'),
"the coaster train":L=>L.bg('green')+E(L,80,58,'🚃',44)+L.gear(132,34,.5)+T(L,80,92,'Ride train',9,'gray'),
"wound around":L=>L.bg('gold')+E(L,80,58,'🧵',44)+L.star(30,30,.6)+T(L,80,92,'Wrapped around',9,'gray'),
"conveyor belt":L=>L.bg('city')+E(L,80,58,'🧳',44)+L.bolt(130,30,.6)+T(L,80,92,'Moving belt',9,'gray'),
"grip onto":L=>L.bg('sea')+E(L,80,58,'🤲',44)+L.check(130,32,.6)+T(L,80,92,'Hold tightly',9,'gray'),
"descent":L=>L.bg('plain')+E(L,80,58,'📉',44)+L.heart(28,32,.5)+T(L,80,92,'Downward movement',9,'gray'),
"ascent":L=>L.bg('sky')+E(L,80,58,'🧗',44)+L.bulb(130,30,.6)+T(L,80,92,'Climb',9,'gray'),
"reservoir":L=>L.bg('room')+E(L,80,58,'🏞️',44)+L.gear(132,34,.5)+T(L,80,92,'Store',9,'gray'),
"coast down":L=>L.bg('green')+E(L,80,58,'🚴',44)+L.star(30,30,.6)+T(L,80,92,'Roll downhill',9,'gray'),
"sled":L=>L.bg('gold')+E(L,80,58,'🛷',44)+L.bolt(130,30,.6)+T(L,80,92,'Snow slides',9,'gray'),
"revitalise":L=>L.bg('city')+E(L,80,58,'🔋',44)+L.check(130,32,.6)+T(L,80,92,'Reinvigorate',9,'gray'),
"aeroplanes":L=>L.bg('sea')+E(L,80,58,'✈️',44)+L.heart(28,32,.5)+T(L,80,92,'Aircraft',9,'gray'),
"antiquity":L=>L.bg('plain')+E(L,80,58,'🏛️',44)+L.bulb(130,30,.6)+T(L,80,92,'Ancient times',9,'gray'),
"crude":L=>L.bg('sky')+E(L,80,58,'🪓',44)+L.gear(132,34,.5)+T(L,80,92,'Rough',9,'gray'),
"prosperous":L=>L.bg('room')+E(L,80,58,'💰',44)+L.star(30,30,.6)+T(L,80,92,'Wealthy',9,'gray'),
"conquest":L=>L.bg('green')+E(L,80,58,'⚔️',44)+L.bolt(130,30,.6)+T(L,80,92,'Capture',9,'gray'),
"profusion":L=>L.bg('gold')+E(L,80,58,'💐',44)+L.check(130,32,.6)+T(L,80,92,'Abundance',9,'gray'),
"excavations":L=>L.bg('city')+E(L,80,58,'⛏️',44)+L.heart(28,32,.5)+T(L,80,92,'Digs',9,'gray'),
"cottage":L=>L.bg('sea')+E(L,80,58,'🏡',44)+L.bulb(130,30,.6)+T(L,80,92,'Small country house',9,'gray'),
"peasant":L=>L.bg('plain')+E(L,80,58,'👨‍🌾',44)+L.gear(132,34,.5)+T(L,80,92,'Poor farmer',9,'gray'),
"pierce":L=>L.bg('sky')+E(L,80,58,'📌',44)+L.star(30,30,.6)+T(L,80,92,'Penetrate',9,'gray'),
"milieu of":L=>L.bg('room')+E(L,80,58,'🎭',44)+L.bolt(130,30,.6)+T(L,80,92,'Social setting of',9,'gray'),
"plot out":L=>L.bg('green')+E(L,80,58,'🗺️',44)+L.check(130,32,.6)+T(L,80,92,'Map out',9,'gray'),
"grandest tradition":L=>L.bg('plain')+E(L,80,58,'👑',44)+L.star(30,30,.6)+T(L,80,92,'Most splendid custom',9,'gray'),
"exclusively":L=>L.bg('sky')+E(L,80,58,'🔐',44)+L.bolt(130,30,.6)+T(L,80,92,'Solely',9,'gray'),
"tablecloths":L=>L.bg('room')+E(L,80,58,'🧺',44)+L.check(130,32,.6)+T(L,80,92,'Table covers',9,'gray'),
"renovate":L=>L.bg('green')+E(L,80,58,'🔨',44)+L.heart(28,32,.5)+T(L,80,92,'Refurbish',9,'gray'),
"bubblegum":L=>L.bg('gold')+E(L,80,58,'🫧',44)+L.bulb(130,30,.6)+T(L,80,92,'Pink chewing gum',9,'gray'),
"beehives":L=>L.bg('city')+E(L,80,58,'🐝',44)+L.gear(132,34,.5)+T(L,80,92,'Bee boxes',9,'gray'),
"raspberries":L=>L.bg('sea')+E(L,80,58,'🍓',44)+L.star(30,30,.6)+T(L,80,92,'Red berries',9,'gray'),
"oven":L=>L.bg('plain')+E(L,80,58,'♨️',44)+L.bolt(130,30,.6)+T(L,80,92,'Baking box',9,'gray'),
"scones":L=>L.bg('sky')+E(L,80,58,'🧁',44)+L.check(130,32,.6)+T(L,80,92,'Small tea cakes',9,'gray'),
"enthusiasm":L=>L.bg('room')+E(L,80,58,'🙌',44)+L.heart(28,32,.5)+T(L,80,92,'Eagerness',9,'gray'),
"beforehand":L=>L.bg('green')+E(L,80,58,'⏪',44)+L.bulb(130,30,.6)+T(L,80,92,'In advance',9,'gray'),
"prevalent":L=>L.bg('gold')+E(L,80,58,'🤧',44)+L.gear(132,34,.5)+T(L,80,92,'Widespread',9,'gray'),
"hypothesis":L=>L.bg('city')+E(L,80,58,'🧫',44)+L.star(30,30,.6)+T(L,80,92,'Theory to test',9,'gray'),
"shallow":L=>L.bg('sea')+E(L,80,58,'🏖️',44)+L.bolt(130,30,.6)+T(L,80,92,'Not deep',9,'gray'),
"a dumping ground for waste":L=>L.bg('plain')+E(L,80,58,'🗑️',44)+L.check(130,32,.6)+T(L,80,92,'Rubbish tip',9,'gray'),
"adjacent coastal areas":L=>L.bg('sky')+E(L,80,58,'🏖️',44)+L.heart(28,32,.5)+T(L,80,92,'Neighbouring coast',9,'gray'),
"a medium of exchange":L=>L.bg('room')+E(L,80,58,'🪙',44)+L.bulb(130,30,.6)+T(L,80,92,'Trade currency',9,'gray'),
"lenses":L=>L.bg('green')+E(L,80,58,'🔍',44)+L.gear(132,34,.5)+T(L,80,92,'Fresh-water layers',9,'gray'),
"uptake":L=>L.bg('gold')+E(L,80,58,'📊',44)+L.star(30,30,.6)+T(L,80,92,'Take-up',9,'gray'),
"subsistence":L=>L.bg('city')+E(L,80,58,'🌾',44)+L.bolt(130,30,.6)+T(L,80,92,'Bare survival',9,'gray'),
"diminishing":L=>L.bg('sea')+E(L,80,58,'📉',44)+L.check(130,32,.6)+T(L,80,92,'Shrinking',9,'gray'),
"reef degradation":L=>L.bg('plain')+E(L,80,58,'🪸',44)+L.heart(28,32,.5)+T(L,80,92,'Reef damage',9,'gray'),
"disturbance":L=>L.bg('sky')+E(L,80,58,'🛥️',44)+L.bulb(130,30,.6)+T(L,80,92,'Disruption',9,'gray'),
"lucrative markets":L=>L.bg('room')+E(L,80,58,'💵',44)+L.gear(132,34,.5)+T(L,80,92,'Profitable markets',9,'gray'),
"extraction regimes":L=>L.bg('green')+E(L,80,58,'⛏️',44)+L.star(30,30,.6)+T(L,80,92,'Harvesting systems',9,'gray'),
"degrade":L=>L.bg('gold')+E(L,80,58,'🏚️',44)+L.bolt(130,30,.6)+T(L,80,92,'Damage',9,'gray'),
"inland developments":L=>L.bg('city')+E(L,80,58,'🏗️',44)+L.check(130,32,.6)+T(L,80,92,'Construction away from',9,'gray'),
"outbreaks":L=>L.bg('sea')+E(L,80,58,'🦠',44)+L.heart(28,32,.5)+T(L,80,92,'Sudden epidemics',9,'gray'),
"dwellers":L=>L.bg('plain')+E(L,80,58,'🏘️',44)+L.bulb(130,30,.6)+T(L,80,92,'Residents',9,'gray'),
"compounded":L=>L.bg('sky')+E(L,80,58,'➕',44)+L.gear(132,34,.5)+T(L,80,92,'Worsened',9,'gray'),
"implausible":L=>L.bg('room')+E(L,80,58,'🤨',44)+L.star(30,30,.6)+T(L,80,92,'Unlikely',9,'gray'),
"unconscious inferences":L=>L.bg('green')+E(L,80,58,'🧠',44)+L.bolt(130,30,.6)+T(L,80,92,'Hidden conclusions',9,'gray'),
"precede":L=>L.bg('gold')+E(L,80,58,'⏮️',44)+L.check(130,32,.6)+T(L,80,92,'Come before',9,'gray'),
"derision":L=>L.bg('city')+E(L,80,58,'😆',44)+L.heart(28,32,.5)+T(L,80,92,'Mockery',9,'gray'),
"undermine":L=>L.bg('sea')+E(L,80,58,'⛏️',44)+L.bulb(130,30,.6)+T(L,80,92,'Weaken',9,'gray'),
"pre-eminently":L=>L.bg('plain')+E(L,80,58,'🥇',44)+L.gear(132,34,.5)+T(L,80,92,'Above all',9,'gray'),
"pale":L=>L.bg('sky')+E(L,80,58,'🤍',44)+L.star(30,30,.6)+T(L,80,92,'Faint',9,'gray'),
"skier":L=>L.bg('room')+E(L,80,58,'⛷️',44)+L.bolt(130,30,.6)+T(L,80,92,'Snow-sport athlete',9,'gray'),
"intimate":L=>L.bg('green')+E(L,80,58,'🤝',44)+L.check(130,32,.6)+T(L,80,92,'Close',9,'gray'),
"convex":L=>L.bg('gold')+E(L,80,58,'🔵',44)+L.heart(28,32,.5)+T(L,80,92,'Bulging out',9,'gray'),
"sticking out":L=>L.bg('city')+E(L,80,58,'📍',44)+L.bulb(130,30,.6)+T(L,80,92,'Protruding',9,'gray'),
"concave":L=>L.bg('sea')+E(L,80,58,'🥣',44)+L.gear(132,34,.5)+T(L,80,92,'Curving in',9,'gray'),
"hollow mask":L=>L.bg('plain')+E(L,80,58,'🎭',44)+L.star(30,30,.6)+T(L,80,92,'Empty face cover',9,'gray'),
"impairment":L=>L.bg('sky')+E(L,80,58,'🦻',44)+L.bolt(130,30,.6)+T(L,80,92,'Disability',9,'gray'),
"royal regalia":L=>L.bg('plain')+E(L,80,58,'👑',44)+L.star(30,30,.6)+T(L,80,92,'Crown jewels',9,'gray'),
"cathedral":L=>L.bg('sky')+E(L,80,58,'⛪',44)+L.bolt(130,30,.6)+T(L,80,92,'Great church',9,'gray'),
"stained":L=>L.bg('room')+E(L,80,58,'🌈',44)+L.check(130,32,.6)+T(L,80,92,'Coloured',9,'gray'),
"regal organ":L=>L.bg('green')+E(L,80,58,'🎹',44)+L.heart(28,32,.5)+T(L,80,92,'Grand church organ',9,'gray'),
"chapel":L=>L.bg('gold')+E(L,80,58,'🕍',44)+L.bulb(130,30,.6)+T(L,80,92,'Small church',9,'gray'),
"handicraft":L=>L.bg('city')+E(L,80,58,'🧶',44)+L.gear(132,34,.5)+T(L,80,92,'Handmade goods',9,'gray'),
"aquarium":L=>L.bg('sea')+E(L,80,58,'🐠',44)+L.star(30,30,.6)+T(L,80,92,'Fish display',9,'gray'),
"tour booklet":L=>L.bg('plain')+E(L,80,58,'📘',44)+L.bolt(130,30,.6)+T(L,80,92,'Visitor guide',9,'gray'),
"acrobatic troupe":L=>L.bg('sky')+E(L,80,58,'🤸',44)+L.check(130,32,.6)+T(L,80,92,'Circus group',9,'gray'),
"subsidies":L=>L.bg('room')+E(L,80,58,'🏦',44)+L.heart(28,32,.5)+T(L,80,92,'Government grants',9,'gray'),
"donors":L=>L.bg('green')+E(L,80,58,'🎁',44)+L.bulb(130,30,.6)+T(L,80,92,'Givers',9,'gray'),
"excavate":L=>L.bg('gold')+E(L,80,58,'⛏️',44)+L.gear(132,34,.5)+T(L,80,92,'Dig out',9,'gray'),
"roundabout":L=>L.bg('city')+E(L,80,58,'🔄',44)+L.star(30,30,.6)+T(L,80,92,'Traffic circle',9,'gray'),
"take the right fork":L=>L.bg('sea')+E(L,80,58,'🔱',44)+L.bolt(130,30,.6)+T(L,80,92,'Go right at the split',9,'gray'),
"junction":L=>L.bg('plain')+E(L,80,58,'🚦',44)+L.check(130,32,.6)+T(L,80,92,'Crossroads',9,'gray'),
"designate":L=>L.bg('sky')+E(L,80,58,'🏷️',44)+L.heart(28,32,.5)+T(L,80,92,'Officially name',9,'gray'),
"nature reserve":L=>L.bg('room')+E(L,80,58,'🦜',44)+L.bulb(130,30,.6)+T(L,80,92,'Wildlife park',9,'gray'),
"trial":L=>L.bg('green')+E(L,80,58,'🧪',44)+L.gear(132,34,.5)+T(L,80,92,'Test out',9,'gray'),
"sample itinerary":L=>L.bg('gold')+E(L,80,58,'🗓️',44)+L.star(30,30,.6)+T(L,80,92,'Example travel plan',9,'gray'),
"snorkelling apparatus":L=>L.bg('city')+E(L,80,58,'🤿',44)+L.bolt(130,30,.6)+T(L,80,92,'Snorkel equipment',9,'gray'),
"rangers":L=>L.bg('sea')+E(L,80,58,'🧑‍🌾',44)+L.check(130,32,.6)+T(L,80,92,'Park guards',9,'gray'),
"punctually":L=>L.bg('plain')+E(L,80,58,'⏰',44)+L.heart(28,32,.5)+T(L,80,92,'On time',9,'gray'),
"maple":L=>L.bg('sky')+E(L,80,58,'🍁',44)+L.bulb(130,30,.6)+T(L,80,92,'Syrup tree',9,'gray'),
"sap":L=>L.bg('room')+E(L,80,58,'💧',44)+L.gear(132,34,.5)+T(L,80,92,'Tree liquid',9,'gray'),
"trunk":L=>L.bg('green')+E(L,80,58,'🌳',44)+L.star(30,30,.6)+T(L,80,92,'Tree stem',9,'gray'),
"tomahawk":L=>L.bg('gold')+E(L,80,58,'🪓',44)+L.bolt(130,30,.6)+T(L,80,92,'Native American axe',9,'gray'),
"axe":L=>L.bg('city')+E(L,80,58,'🪓',44)+L.check(130,32,.6)+T(L,80,92,'Chopping tool',9,'gray'),
"boil meat":L=>L.bg('sea')+E(L,80,58,'🍖',44)+L.heart(28,32,.5)+T(L,80,92,'Cook in hot water',9,'gray'),
"hot stones":L=>L.bg('plain')+E(L,80,58,'🪨',44)+L.bulb(130,30,.6)+T(L,80,92,'Heated rocks',9,'gray'),
"buckets":L=>L.bg('sky')+E(L,80,58,'🪣',44)+L.gear(132,34,.5)+T(L,80,92,'Pails',9,'gray'),
"tonic":L=>L.bg('room')+E(L,80,58,'🍵',44)+L.star(30,30,.6)+T(L,80,92,'Health drink',9,'gray'),
"crystallise into":L=>L.bg('green')+E(L,80,58,'💎',44)+L.bolt(130,30,.6)+T(L,80,92,'Form crystals',9,'gray'),
"yeast":L=>L.bg('gold')+E(L,80,58,'🍞',44)+L.check(130,32,.6)+T(L,80,92,'Fermenting agent',9,'gray'),
"toffee-like candy":L=>L.bg('city')+E(L,80,58,'🍬',44)+L.heart(28,32,.5)+T(L,80,92,'Chewy sweet',9,'gray'),
"sugar cane":L=>L.bg('sea')+E(L,80,58,'🎋',44)+L.bulb(130,30,.6)+T(L,80,92,'Source of sugar',9,'gray'),
"invasive":L=>L.bg('plain')+E(L,80,58,'🐛',44)+L.gear(132,34,.5)+T(L,80,92,'Harmfully spreading',9,'gray'),
"antioxidants":L=>L.bg('sky')+E(L,80,58,'🫐',44)+L.star(30,30,.6)+T(L,80,92,'Cell protectors',9,'gray'),
"stalls":L=>L.bg('room')+E(L,80,58,'🛖',44)+L.bolt(130,30,.6)+T(L,80,92,'Market tables',9,'gray'),
"acrobats":L=>L.bg('green')+E(L,80,58,'🤸',44)+L.check(130,32,.6)+T(L,80,92,'Tumblers',9,'gray'),
"antique toys":L=>L.bg('gold')+E(L,80,58,'🧸',44)+L.heart(28,32,.5)+T(L,80,92,'Vintage toys',9,'gray'),
"stallholders":L=>L.bg('city')+E(L,80,58,'🧑‍🍳',44)+L.bulb(130,30,.6)+T(L,80,92,'Market traders',9,'gray'),
"spices":L=>L.bg('sea')+E(L,80,58,'🌶️',44)+L.gear(132,34,.5)+T(L,80,92,'Seasonings',9,'gray'),
"other way around":L=>L.bg('plain')+E(L,80,58,'↔️',44)+L.star(30,30,.6)+T(L,80,92,'The reverse',9,'gray'),
"out-of-school clubs":L=>L.bg('sky')+E(L,80,58,'🎻',44)+L.bolt(130,30,.6)+T(L,80,92,'After-school activitie',9,'gray'),
"knock-on effect on":L=>L.bg('room')+E(L,80,58,'🎳',44)+L.check(130,32,.6)+T(L,80,92,'Chain reaction on',9,'gray'),
"substantiate":L=>L.bg('green')+E(L,80,58,'🧾',44)+L.heart(28,32,.5)+T(L,80,92,'Prove',9,'gray'),
"improvised games":L=>L.bg('gold')+E(L,80,58,'🎲',44)+L.bulb(130,30,.6)+T(L,80,92,'Made-up games',9,'gray'),
"expenditure":L=>L.bg('city')+E(L,80,58,'💸',44)+L.gear(132,34,.5)+T(L,80,92,'Spending',9,'gray'),
"keep off":L=>L.bg('sea')+E(L,80,58,'🚷',44)+L.star(30,30,.6)+T(L,80,92,'Stay away from',9,'gray'),
"stipulate":L=>L.bg('plain')+E(L,80,58,'📜',44)+L.bolt(130,30,.6)+T(L,80,92,'Specify',9,'gray'),
"a sloping roof":L=>L.bg('sky')+E(L,80,58,'🏠',44)+L.check(130,32,.6)+T(L,80,92,'Slanted roof',9,'gray'),
"scatter it across":L=>L.bg('room')+E(L,80,58,'🌈',44)+L.heart(28,32,.5)+T(L,80,92,'Spread over',9,'gray'),
"subsurface":L=>L.bg('green')+E(L,80,58,'⬇️',44)+L.bulb(130,30,.6)+T(L,80,92,'Underground',9,'gray'),
"indigenous flora and fauna":L=>L.bg('gold')+E(L,80,58,'🦘',44)+L.gear(132,34,.5)+T(L,80,92,'Native plants and anim',9,'gray'),
"soundproofing":L=>L.bg('city')+E(L,80,58,'🔇',44)+L.star(30,30,.6)+T(L,80,92,'Noise insulation',9,'gray'),
"subterranean":L=>L.bg('sea')+E(L,80,58,'🕳️',44)+L.bolt(130,30,.6)+T(L,80,92,'Underground',9,'gray'),
"earth-sheltered":L=>L.bg('plain')+E(L,80,58,'🏡',44)+L.check(130,32,.6)+T(L,80,92,'Built into the ground',9,'gray'),
"claustrophobic":L=>L.bg('sky')+E(L,80,58,'😰',44)+L.heart(28,32,.5)+T(L,80,92,'Afraid of tight spaces',9,'gray'),
"drainage":L=>L.bg('room')+E(L,80,58,'🚰',44)+L.bulb(130,30,.6)+T(L,80,92,'Water removal',9,'gray'),
"barges":L=>L.bg('green')+E(L,80,58,'🚤',44)+L.gear(132,34,.5)+T(L,80,92,'River cargo boats',9,'gray'),
"murky water":L=>L.bg('gold')+E(L,80,58,'🌫️',44)+L.star(30,30,.6)+T(L,80,92,'Cloudy water',9,'gray'),
"jar":L=>L.bg('city')+E(L,80,58,'🫙',44)+L.bolt(130,30,.6)+T(L,80,92,'Pot',9,'gray'),
"amphora":L=>L.bg('sea')+E(L,80,58,'🏺',44)+L.check(130,32,.6)+T(L,80,92,'Ancient wine jar',9,'gray'),
"fish sauce":L=>L.bg('plain')+E(L,80,58,'🐟',44)+L.heart(28,32,.5)+T(L,80,92,'Fermented fish liquid',9,'gray'),
"barge":L=>L.bg('sky')+E(L,80,58,'🛶',44)+L.bulb(130,30,.6)+T(L,80,92,'Cargo boat',9,'gray'),
"dump":L=>L.bg('room')+E(L,80,58,'🗑️',44)+L.gear(132,34,.5)+T(L,80,92,'Rubbish site',9,'gray'),
"antiquities":L=>L.bg('green')+E(L,80,58,'🏛️',44)+L.star(30,30,.6)+T(L,80,92,'Ancient artefacts',9,'gray'),
"marble bust":L=>L.bg('gold')+E(L,80,58,'🗿',44)+L.bolt(130,30,.6)+T(L,80,92,'Stone head statue',9,'gray'),
"astonishing":L=>L.bg('city')+E(L,80,58,'😲',44)+L.check(130,32,.6)+T(L,80,92,'Amazing',9,'gray'),
"extract":L=>L.bg('sea')+E(L,80,58,'⛏️',44)+L.heart(28,32,.5)+T(L,80,92,'Remove',9,'gray'),
"including cooking utensils":L=>L.bg('plain')+E(L,80,58,'🍳',44)+L.bulb(130,30,.6)+T(L,80,92,'With kitchen tools',9,'gray'),
"wool":L=>L.bg('sky')+E(L,80,58,'🐑',44)+L.gear(132,34,.5)+T(L,80,92,'Sheep fibre',9,'gray'),
"affinity":L=>L.bg('room')+E(L,80,58,'💞',44)+L.star(30,30,.6)+T(L,80,92,'Natural bond',9,'gray'),
"improbable":L=>L.bg('green')+E(L,80,58,'🎲',44)+L.bolt(130,30,.6)+T(L,80,92,'Unlikely',9,'gray'),
"demise":L=>L.bg('gold')+E(L,80,58,'🪦',44)+L.check(130,32,.6)+T(L,80,92,'Downfall',9,'gray'),
"products of their age":L=>L.bg('city')+E(L,80,58,'⏳',44)+L.heart(28,32,.5)+T(L,80,92,'People of their time',9,'gray'),
"warfare":L=>L.bg('sea')+E(L,80,58,'⚔️',44)+L.bulb(130,30,.6)+T(L,80,92,'Combat',9,'gray'),
"exterminate":L=>L.bg('plain')+E(L,80,58,'☠️',44)+L.gear(132,34,.5)+T(L,80,92,'Wipe out',9,'gray'),
"eradication":L=>L.bg('sky')+E(L,80,58,'🧹',44)+L.star(30,30,.6)+T(L,80,92,'Total removal',9,'gray'),
"offshore islands":L=>L.bg('room')+E(L,80,58,'🏝️',44)+L.bolt(130,30,.6)+T(L,80,92,'Islands near the coast',9,'gray'),
"sanctuaries":L=>L.bg('green')+E(L,80,58,'🕊️',44)+L.check(130,32,.6)+T(L,80,92,'Safe havens',9,'gray'),
"liberate":L=>L.bg('gold')+E(L,80,58,'🔓',44)+L.heart(28,32,.5)+T(L,80,92,'Free',9,'gray'),
"trout":L=>L.bg('city')+E(L,80,58,'🎣',44)+L.bulb(130,30,.6)+T(L,80,92,'River fish',9,'gray'),
"devoid of":L=>L.bg('sea')+E(L,80,58,'🏜️',44)+L.gear(132,34,.5)+T(L,80,92,'Lacking',9,'gray'),
"biological wonders":L=>L.bg('plain')+E(L,80,58,'🦋',44)+L.star(30,30,.6)+T(L,80,92,'Natural marvels',9,'gray'),
"rights":L=>L.bg('sky')+E(L,80,58,'⚖️',44)+L.bolt(130,30,.6)+T(L,80,92,'Entitlements',9,'gray'),
"rudimentary":L=>L.bg('room')+E(L,80,58,'🔰',44)+L.check(130,32,.6)+T(L,80,92,'Basic',9,'gray'),
"radical":L=>L.bg('green')+E(L,80,58,'🔥',44)+L.heart(28,32,.5)+T(L,80,92,'Extreme',9,'gray'),
"lobbying":L=>L.bg('gold')+E(L,80,58,'📣',44)+L.bulb(130,30,.6)+T(L,80,92,'Campaigning',9,'gray'),
"welfare bill":L=>L.bg('city')+E(L,80,58,'📃',44)+L.gear(132,34,.5)+T(L,80,92,'Wellbeing law',9,'gray'),
"arbitrary discrimination":L=>L.bg('sea')+E(L,80,58,'🚫',44)+L.star(30,30,.6)+T(L,80,92,'Unfair random treatmen',9,'gray'),
"slippery slope":L=>L.bg('plain')+E(L,80,58,'⛷️',44)+L.bolt(130,30,.6)+T(L,80,92,'Risky first step',9,'gray'),
"captive":L=>L.bg('sky')+E(L,80,58,'🔒',44)+L.check(130,32,.6)+T(L,80,92,'Confined',9,'gray'),
"kidnap":L=>L.bg('room')+E(L,80,58,'🚨',44)+L.heart(28,32,.5)+T(L,80,92,'Abduct',9,'gray'),
"determinant":L=>L.bg('plain')+E(L,80,58,'🎯',44)+L.star(30,30,.6)+T(L,80,92,'Deciding factor',9,'gray'),
"indulgence":L=>L.bg('sky')+E(L,80,58,'🍰',44)+L.bolt(130,30,.6)+T(L,80,92,'Self-gratification',9,'gray'),
"restraint":L=>L.bg('room')+E(L,80,58,'🧘',44)+L.check(130,32,.6)+T(L,80,92,'Self-control',9,'gray'),
"extent":L=>L.bg('green')+E(L,80,58,'📏',44)+L.heart(28,32,.5)+T(L,80,92,'Degree',9,'gray'),
"affluent":L=>L.bg('gold')+E(L,80,58,'💎',44)+L.bulb(130,30,.6)+T(L,80,92,'Wealthy',9,'gray'),
"social stratification":L=>L.bg('city')+E(L,80,58,'🪜',44)+L.gear(132,34,.5)+T(L,80,92,'Class layering',9,'gray'),
"rungs":L=>L.bg('sea')+E(L,80,58,'🪜',44)+L.star(30,30,.6)+T(L,80,92,'Steps',9,'gray'),
"pervasive":L=>L.bg('plain')+E(L,80,58,'🌫️',44)+L.bolt(130,30,.6)+T(L,80,92,'Widespread',9,'gray'),
"economic stratum":L=>L.bg('sky')+E(L,80,58,'📊',44)+L.check(130,32,.6)+T(L,80,92,'Income level',9,'gray'),
"sanitation":L=>L.bg('room')+E(L,80,58,'🚽',44)+L.heart(28,32,.5)+T(L,80,92,'Hygiene systems',9,'gray'),
"street sweeper":L=>L.bg('green')+E(L,80,58,'🧹',44)+L.bulb(130,30,.6)+T(L,80,92,'Road cleaner',9,'gray'),
"meager":L=>L.bg('gold')+E(L,80,58,'🥄',44)+L.gear(132,34,.5)+T(L,80,92,'Scanty',9,'gray'),
"recession-proof":L=>L.bg('city')+E(L,80,58,'🛡️',44)+L.star(30,30,.6)+T(L,80,92,'Downturn-resistant',9,'gray'),
"strollers":L=>L.bg('sea')+E(L,80,58,'👶',44)+L.bolt(130,30,.6)+T(L,80,92,'Pushchairs',9,'gray'),
"kits":L=>L.bg('plain')+E(L,80,58,'🎁',44)+L.check(130,32,.6)+T(L,80,92,'Packs',9,'gray'),
"solicit":L=>L.bg('sky')+E(L,80,58,'📩',44)+L.heart(28,32,.5)+T(L,80,92,'Request',9,'gray'),
"their age and stage":L=>L.bg('room')+E(L,80,58,'🎂',44)+L.bulb(130,30,.6)+T(L,80,92,'Life phase',9,'gray'),
"occupation and economic circumstances":L=>L.bg('green')+E(L,80,58,'💼',44)+L.gear(132,34,.5)+T(L,80,92,'Job and finances',9,'gray'),
"personality and self-concept":L=>L.bg('gold')+E(L,80,58,'🪞',44)+L.star(30,30,.6)+T(L,80,92,'Character and self-ima',9,'gray'),
"lifestyle and values":L=>L.bg('city')+E(L,80,58,'🌿',44)+L.bolt(130,30,.6)+T(L,80,92,'Way of living and beli',9,'gray'),
"workmanship":L=>L.bg('sea')+E(L,80,58,'🪚',44)+L.check(130,32,.6)+T(L,80,92,'Craftsmanship',9,'gray'),
"others' self-concept":L=>L.bg('plain')+E(L,80,58,'👀',44)+L.heart(28,32,.5)+T(L,80,92,'Image in others\' eyes',9,'gray'),
"ideal self-concept":L=>L.bg('sky')+E(L,80,58,'🌟',44)+L.bulb(130,30,.6)+T(L,80,92,'Dream self-image',9,'gray'),
"orchestrate":L=>L.bg('room')+E(L,80,58,'🎼',44)+L.gear(132,34,.5)+T(L,80,92,'Arrange',9,'gray'),
"thrifty consumers":L=>L.bg('green')+E(L,80,58,'🪙',44)+L.star(30,30,.6)+T(L,80,92,'Careful spenders',9,'gray'),
"anti-aging":L=>L.bg('gold')+E(L,80,58,'🧴',44)+L.bolt(130,30,.6)+T(L,80,92,'Age-defying',9,'gray'),
"starving man":L=>L.bg('city')+E(L,80,58,'🍞',44)+L.check(130,32,.6)+T(L,80,92,'Hungry person',9,'gray'),
"razors":L=>L.bg('sea')+E(L,80,58,'🪒',44)+L.heart(28,32,.5)+T(L,80,92,'Shavers',9,'gray'),
"spring into":L=>L.bg('plain')+E(L,80,58,'⚡',44)+L.bulb(130,30,.6)+T(L,80,92,'Burst into',9,'gray'),
"probe":L=>L.bg('sky')+E(L,80,58,'🔍',44)+L.gear(132,34,.5)+T(L,80,92,'Investigate',9,'gray'),
"insincere":L=>L.bg('room')+E(L,80,58,'🎭',44)+L.star(30,30,.6)+T(L,80,92,'Fake',9,'gray'),
"selective attention":L=>L.bg('green')+E(L,80,58,'👁️',44)+L.bolt(130,30,.6)+T(L,80,92,'Filtered noticing',9,'gray'),
"deviations":L=>L.bg('gold')+E(L,80,58,'↗️',44)+L.check(130,32,.6)+T(L,80,92,'Departures',9,'gray'),
"selective distortion":L=>L.bg('city')+E(L,80,58,'🌀',44)+L.heart(28,32,.5)+T(L,80,92,'Biased interpretation',9,'gray'),
"selective retention":L=>L.bg('sea')+E(L,80,58,'🧠',44)+L.bulb(130,30,.6)+T(L,80,92,'Biased memory',9,'gray'),
"subliminal perception":L=>L.bg('plain')+E(L,80,58,'🫥',44)+L.gear(132,34,.5)+T(L,80,92,'Unconscious perception',9,'gray'),
"invariably":L=>L.bg('sky')+E(L,80,58,'🔁',44)+L.star(30,30,.6)+T(L,80,92,'Always',9,'gray'),
"spontaneously":L=>L.bg('room')+E(L,80,58,'🎉',44)+L.bolt(130,30,.6)+T(L,80,92,'Naturally',9,'gray'),
"sorrow":L=>L.bg('green')+E(L,80,58,'😢',44)+L.check(130,32,.6)+T(L,80,92,'Grief',9,'gray'),
"amusement":L=>L.bg('gold')+E(L,80,58,'😄',44)+L.heart(28,32,.5)+T(L,80,92,'Fun',9,'gray'),
"feminine-hygiene":L=>L.bg('city')+E(L,80,58,'🌸',44)+L.bulb(130,30,.6)+T(L,80,92,'Women\'s care',9,'gray'),
"resurrect":L=>L.bg('sea')+E(L,80,58,'🔄',44)+L.gear(132,34,.5)+T(L,80,92,'Revive',9,'gray'),
"elicit":L=>L.bg('plain')+E(L,80,58,'💬',44)+L.star(30,30,.6)+T(L,80,92,'Draw out',9,'gray'),
"consumer decision journey":L=>L.bg('sky')+E(L,80,58,'🗺️',44)+L.bolt(130,30,.6)+T(L,80,92,'Buying process',9,'gray'),
"contemplate":L=>L.bg('room')+E(L,80,58,'🤔',44)+L.check(130,32,.6)+T(L,80,92,'Consider',9,'gray'),
"arouse":L=>L.bg('green')+E(L,80,58,'🔔',44)+L.heart(28,32,.5)+T(L,80,92,'Stir up',9,'gray'),
"spark":L=>L.bg('gold')+E(L,80,58,'✨',44)+L.bulb(130,30,.6)+T(L,80,92,'Trigger',9,'gray'),
"heightened attention":L=>L.bg('city')+E(L,80,58,'🧐',44)+L.gear(132,34,.5)+T(L,80,92,'Increased alertness',9,'gray'),
"active information search":L=>L.bg('sea')+E(L,80,58,'🔎',44)+L.star(30,30,.6)+T(L,80,92,'Deliberate research',9,'gray'),
"legitimize":L=>L.bg('plain')+E(L,80,58,'✅',44)+L.bolt(130,30,.6)+T(L,80,92,'Validating',9,'gray'),
"market partitioning":L=>L.bg('sky')+E(L,80,58,'🧩',44)+L.check(130,32,.6)+T(L,80,92,'Market division',9,'gray'),
"brand-dominant hierarchy":L=>L.bg('room')+E(L,80,58,'🏷️',44)+L.heart(28,32,.5)+T(L,80,92,'Brand-first choice',9,'gray'),
"nation-dominant hierarchy":L=>L.bg('green')+E(L,80,58,'🌍',44)+L.bulb(130,30,.6)+T(L,80,92,'Country-first choice',9,'gray'),
"sophisticated":L=>L.bg('gold')+E(L,80,58,'🎩',44)+L.gear(132,34,.5)+T(L,80,92,'Experienced',9,'gray'),
"heuristics":L=>L.bg('city')+E(L,80,58,'⚡',44)+L.star(30,30,.6)+T(L,80,92,'Mental shortcuts',9,'gray'),
"non-compensatory":L=>L.bg('sea')+E(L,80,58,'⛔',44)+L.bolt(130,30,.6)+T(L,80,92,'No trade-off',9,'gray'),
"net out":L=>L.bg('plain')+E(L,80,58,'⚖️',44)+L.check(130,32,.6)+T(L,80,92,'Cancel out',9,'gray'),
"deliberate":L=>L.bg('sky')+E(L,80,58,'🕰️',44)+L.heart(28,32,.5)+T(L,80,92,'Think over',9,'gray'),
"nudge":L=>L.bg('room')+E(L,80,58,'👉',44)+L.bulb(130,30,.6)+T(L,80,92,'Gentle push',9,'gray'),
"elaboration":L=>L.bg('green')+E(L,80,58,'🧠',44)+L.gear(132,34,.5)+T(L,80,92,'Detailed thinking',9,'gray'),
"indulge":L=>L.bg('gold')+E(L,80,58,'🍦',44)+L.star(30,30,.6)+T(L,80,92,'Treat yourself',9,'gray'),
"impulse":L=>L.bg('city')+E(L,80,58,'🛒',44)+L.bolt(130,30,.6)+T(L,80,92,'Sudden urge',9,'gray'),
"asymmetric":L=>L.bg('sea')+E(L,80,58,'⚖️',44)+L.check(130,32,.6)+T(L,80,92,'Unbalanced',9,'gray'),
"disproportionately":L=>L.bg('plain')+E(L,80,58,'📐',44)+L.heart(28,32,.5)+T(L,80,92,'Unequally',9,'gray'),
"divert funds":L=>L.bg('sky')+E(L,80,58,'💸',44)+L.bulb(130,30,.6)+T(L,80,92,'Redirect money',9,'gray'),
"mystery shoppers":L=>L.bg('room')+E(L,80,58,'🕵️',44)+L.gear(132,34,.5)+T(L,80,92,'Secret evaluators',9,'gray'),
"American Customer Satisfaction Index (ACSI)":L=>L.bg('green')+E(L,80,58,'📈',44)+L.star(30,30,.6)+T(L,80,92,'US satisfaction score',9,'gray'),
"elicit empathy":L=>L.bg('gold')+E(L,80,58,'🤝',44)+L.bolt(130,30,.6)+T(L,80,92,'Arouse compassion',9,'gray'),
"plugged in":L=>L.bg('city')+E(L,80,58,'🔌',44)+L.check(130,32,.6)+T(L,80,92,'Connected',9,'gray'),
"superb":L=>L.bg('sea')+E(L,80,58,'🌟',44)+L.heart(28,32,.5)+T(L,80,92,'Excellent',9,'gray'),
"patronize":L=>L.bg('plain')+E(L,80,58,'🏪',44)+L.bulb(130,30,.6)+T(L,80,92,'Frequent',9,'gray'),
"financial burden":L=>L.bg('sky')+E(L,80,58,'🏋️',44)+L.gear(132,34,.5)+T(L,80,92,'Money strain',9,'gray'),
"elite":L=>L.bg('room')+E(L,80,58,'👑',44)+L.star(30,30,.6)+T(L,80,92,'Top-tier',9,'gray'),
"inaugurate":L=>L.bg('green')+E(L,80,58,'🎀',44)+L.bolt(130,30,.6)+T(L,80,92,'Launch',9,'gray'),
"trove":L=>L.bg('gold')+E(L,80,58,'💎',44)+L.check(130,32,.6)+T(L,80,92,'Treasure store',9,'gray'),
"substitute":L=>L.bg('city')+E(L,80,58,'🔄',44)+L.heart(28,32,.5)+T(L,80,92,'Replace',9,'gray'),
"powerhouses":L=>L.bg('sea')+E(L,80,58,'🏭',44)+L.bulb(130,30,.6)+T(L,80,92,'Giants',9,'gray'),
"throwback":L=>L.bg('plain')+E(L,80,58,'📻',44)+L.gear(132,34,.5)+T(L,80,92,'Return to the past',9,'gray'),
"complement":L=>L.bg('sky')+E(L,80,58,'🧩',44)+L.star(30,30,.6)+T(L,80,92,'Enhance',9,'gray'),
"roll out":L=>L.bg('room')+E(L,80,58,'🚀',44)+L.bolt(130,30,.6)+T(L,80,92,'Launch',9,'gray'),
"dispensing machine":L=>L.bg('green')+E(L,80,58,'🥤',44)+L.check(130,32,.6)+T(L,80,92,'Vending machine',9,'gray'),
"dispense":L=>L.bg('gold')+E(L,80,58,'🏧',44)+L.heart(28,32,.5)+T(L,80,92,'Give out',9,'gray'),
"sparkling":L=>L.bg('city')+E(L,80,58,'🫧',44)+L.bulb(130,30,.6)+T(L,80,92,'Fizzy',9,'gray'),
"transact":L=>L.bg('sea')+E(L,80,58,'💳',44)+L.gear(132,34,.5)+T(L,80,92,'Do business',9,'gray'),
"backfire":L=>L.bg('plain')+E(L,80,58,'💥',44)+L.star(30,30,.6)+T(L,80,92,'Go wrong',9,'gray'),
"customer empowerment":L=>L.bg('sky')+E(L,80,58,'💪',44)+L.bolt(130,30,.6)+T(L,80,92,'Consumer control',9,'gray'),
"evangelists":L=>L.bg('room')+E(L,80,58,'📣',44)+L.check(130,32,.6)+T(L,80,92,'Brand champions',9,'gray'),
"come into play":L=>L.bg('green')+E(L,80,58,'🎲',44)+L.heart(28,32,.5)+T(L,80,92,'Become relevant',9,'gray'),
"pragmatism":L=>L.bg('gold')+E(L,80,58,'🛠️',44)+L.bulb(130,30,.6)+T(L,80,92,'Practicality',9,'gray'),
"heightening mistrust":L=>L.bg('city')+E(L,80,58,'🤨',44)+L.gear(132,34,.5)+T(L,80,92,'Increasing suspicion',9,'gray'),
"pseudonym":L=>L.bg('sea')+E(L,80,58,'🎭',44)+L.star(30,30,.6)+T(L,80,92,'Alias',9,'gray'),
"device fingerprinting":L=>L.bg('plain')+E(L,80,58,'🖐️',44)+L.bolt(130,30,.6)+T(L,80,92,'Device identification',9,'gray'),
"fraud":L=>L.bg('sky')+E(L,80,58,'🚨',44)+L.check(130,32,.6)+T(L,80,92,'Deception',9,'gray'),
"besiege":L=>L.bg('room')+E(L,80,58,'📨',44)+L.heart(28,32,.5)+T(L,80,92,'Overwhelm',9,'gray'),
"tally complaints":L=>L.bg('green')+E(L,80,58,'🧮',44)+L.bulb(130,30,.6)+T(L,80,92,'Counting grievances',9,'gray'),
"gripes":L=>L.bg('gold')+E(L,80,58,'😤',44)+L.gear(132,34,.5)+T(L,80,92,'Moans',9,'gray'),
"exponentially":L=>L.bg('city')+E(L,80,58,'📈',44)+L.star(30,30,.6)+T(L,80,92,'Rapidly',9,'gray'),
"toll-free numbers":L=>L.bg('sea')+E(L,80,58,'☎️',44)+L.bolt(130,30,.6)+T(L,80,92,'Free hotlines',9,'gray'),
"aired":L=>L.bg('plain')+E(L,80,58,'📢',44)+L.check(130,32,.6)+T(L,80,92,'Voiced',9,'gray'),
"a folded bike":L=>L.bg('sky')+E(L,80,58,'🚲',44)+L.heart(28,32,.5)+T(L,80,92,'Collapsed bicycle',9,'gray'),
"goodwill":L=>L.bg('room')+E(L,80,58,'🤗',44)+L.bulb(130,30,.6)+T(L,80,92,'Good relations',9,'gray'),
"swiftly":L=>L.bg('green')+E(L,80,58,'💨',44)+L.gear(132,34,.5)+T(L,80,92,'Quickly',9,'gray'),
"deficiencies":L=>L.bg('gold')+E(L,80,58,'⚠️',44)+L.star(30,30,.6)+T(L,80,92,'Shortcomings',9,'gray'),
"transgressions":L=>L.bg('city')+E(L,80,58,'🚫',44)+L.bolt(130,30,.6)+T(L,80,92,'Wrongdoings',9,'gray'),
"allege":L=>L.bg('sea')+E(L,80,58,'🗣️',44)+L.check(130,32,.6)+T(L,80,92,'Claim',9,'gray'),
"leap into action":L=>L.bg('plain')+E(L,80,58,'🦸',44)+L.heart(28,32,.5)+T(L,80,92,'Acted at once',9,'gray'),
"cranky":L=>L.bg('sky')+E(L,80,58,'😠',44)+L.bulb(130,30,.6)+T(L,80,92,'Grumpy',9,'gray'),
"contend":L=>L.bg('room')+E(L,80,58,'🗨️',44)+L.gear(132,34,.5)+T(L,80,92,'Argue',9,'gray'),
"appall":L=>L.bg('green')+E(L,80,58,'😱',44)+L.star(30,30,.6)+T(L,80,92,'Shocked',9,'gray'),
"customer equity":L=>L.bg('gold')+E(L,80,58,'🏦',44)+L.bolt(130,30,.6)+T(L,80,92,'Customer lifetime valu',9,'gray'),
"clerical costs":L=>L.bg('city')+E(L,80,58,'🗂️',44)+L.check(130,32,.6)+T(L,80,92,'Admin costs',9,'gray'),
"bottom-line financial value":L=>L.bg('sea')+E(L,80,58,'💰',44)+L.heart(28,32,.5)+T(L,80,92,'Net profit value',9,'gray'),
"woo":L=>L.bg('plain')+E(L,80,58,'💐',44)+L.bulb(130,30,.6)+T(L,80,92,'Court',9,'gray'),
"stick around":L=>L.bg('sky')+E(L,80,58,'📌',44)+L.gear(132,34,.5)+T(L,80,92,'Stay',9,'gray'),
"cue balls":L=>L.bg('room')+E(L,80,58,'🎱',44)+L.star(30,30,.6)+T(L,80,92,'Billiard balls',9,'gray'),
"cologne":L=>L.bg('green')+E(L,80,58,'🧴',44)+L.bolt(130,30,.6)+T(L,80,92,'Fragrance',9,'gray'),
"subsidize":L=>L.bg('gold')+E(L,80,58,'🎟️',44)+L.check(130,32,.6)+T(L,80,92,'Funded',9,'gray'),
"exercise facilities":L=>L.bg('city')+E(L,80,58,'🏋️',44)+L.heart(28,32,.5)+T(L,80,92,'Gym amenities',9,'gray'),
"a premier restaurant or spa":L=>L.bg('sea')+E(L,80,58,'💆',44)+L.bulb(130,30,.6)+T(L,80,92,'Top dining or wellness',9,'gray'),
"diagnose":L=>L.bg('plain')+E(L,80,58,'🩺',44)+L.gear(132,34,.5)+T(L,80,92,'Identify',9,'gray'),
"salient":L=>L.bg('sky')+E(L,80,58,'🔆',44)+L.star(30,30,.6)+T(L,80,92,'Prominent',9,'gray'),
"move into":L=>L.bg('room')+E(L,80,58,'➡️',44)+L.bolt(130,30,.6)+T(L,80,92,'Shift into',9,'gray'),
"cavalier":L=>L.bg('green')+E(L,80,58,'🤷',44)+L.check(130,32,.6)+T(L,80,92,'Careless',9,'gray'),
"violations":L=>L.bg('gold')+E(L,80,58,'🚫',44)+L.heart(28,32,.5)+T(L,80,92,'Breaches',9,'gray'),
"subtract from":L=>L.bg('city')+E(L,80,58,'➖',44)+L.bulb(130,30,.6)+T(L,80,92,'Take away from',9,'gray'),
"tenure":L=>L.bg('sea')+E(L,80,58,'⏳',44)+L.gear(132,34,.5)+T(L,80,92,'Term',9,'gray'),
"endorse":L=>L.bg('plain')+E(L,80,58,'👍',44)+L.star(30,30,.6)+T(L,80,92,'Supporting',9,'gray'),
"constituents":L=>L.bg('sky')+E(L,80,58,'👥',44)+L.bolt(130,30,.6)+T(L,80,92,'Stakeholders',9,'gray'),
"ingrained":L=>L.bg('room')+E(L,80,58,'🌱',44)+L.check(130,32,.6)+T(L,80,92,'Deep-rooted',9,'gray'),
"affiliates":L=>L.bg('green')+E(L,80,58,'🔗',44)+L.heart(28,32,.5)+T(L,80,92,'Branches',9,'gray'),
"petition":L=>L.bg('gold')+E(L,80,58,'📝',44)+L.bulb(130,30,.6)+T(L,80,92,'Requested formally',9,'gray'),
"mudslides":L=>L.bg('city')+E(L,80,58,'⛰️',44)+L.gear(132,34,.5)+T(L,80,92,'Landslides',9,'gray'),
"tornadoes":L=>L.bg('sea')+E(L,80,58,'🌪️',44)+L.star(30,30,.6)+T(L,80,92,'Twisters',9,'gray'),
"adjunct":L=>L.bg('plain')+E(L,80,58,'➕',44)+L.bolt(130,30,.6)+T(L,80,92,'Add-on',9,'gray'),
"prosocial activities":L=>L.bg('sky')+E(L,80,58,'🤲',44)+L.check(130,32,.6)+T(L,80,92,'Helpful actions',9,'gray'),
"civic virtues":L=>L.bg('room')+E(L,80,58,'🏛️',44)+L.heart(28,32,.5)+T(L,80,92,'Good citizenship',9,'gray'),
"insistence":L=>L.bg('green')+E(L,80,58,'☝️',44)+L.bulb(130,30,.6)+T(L,80,92,'Demand',9,'gray'),
"abide":L=>L.bg('gold')+E(L,80,58,'📜',44)+L.gear(132,34,.5)+T(L,80,92,'Obey',9,'gray'),
"detergent":L=>L.bg('city')+E(L,80,58,'🧺',44)+L.star(30,30,.6)+T(L,80,92,'Washing powder',9,'gray'),
"perils":L=>L.bg('sea')+E(L,80,58,'⚠️',44)+L.bolt(130,30,.6)+T(L,80,92,'Dangers',9,'gray'),
"agribusiness":L=>L.bg('plain')+E(L,80,58,'🚜',44)+L.check(130,32,.6)+T(L,80,92,'Industrial farming',9,'gray'),
"antibiotics":L=>L.bg('sky')+E(L,80,58,'💊',44)+L.heart(28,32,.5)+T(L,80,92,'Bacteria-killing drugs',9,'gray'),
"reforestation":L=>L.bg('room')+E(L,80,58,'🌳',44)+L.bulb(130,30,.6)+T(L,80,92,'Replanting forests',9,'gray'),
"bottom line":L=>L.bg('green')+E(L,80,58,'📉',44)+L.gear(132,34,.5)+T(L,80,92,'Net result',9,'gray'),
"entities":L=>L.bg('gold')+E(L,80,58,'🏢',44)+L.star(30,30,.6)+T(L,80,92,'Bodies',9,'gray'),
"philanthropy":L=>L.bg('city')+E(L,80,58,'🎁',44)+L.bolt(130,30,.6)+T(L,80,92,'Charity',9,'gray'),
"wages":L=>L.bg('sea')+E(L,80,58,'💵',44)+L.check(130,32,.6)+T(L,80,92,'Pay',9,'gray'),
"compassionate":L=>L.bg('plain')+E(L,80,58,'💗',44)+L.heart(28,32,.5)+T(L,80,92,'Caring',9,'gray'),
"blameworthy":L=>L.bg('sky')+E(L,80,58,'👉',44)+L.bulb(130,30,.6)+T(L,80,92,'Culpable',9,'gray'),
"pose":L=>L.bg('room')+E(L,80,58,'❓',44)+L.gear(132,34,.5)+T(L,80,92,'Present',9,'gray'),
"deflect attention":L=>L.bg('green')+E(L,80,58,'↪️',44)+L.star(30,30,.6)+T(L,80,92,'Divert focus',9,'gray'),
"virtuous actions":L=>L.bg('gold')+E(L,80,58,'😇',44)+L.bolt(130,30,.6)+T(L,80,92,'Good deeds',9,'gray'),
"conventional wisdom":L=>L.bg('city')+E(L,80,58,'📚',44)+L.check(130,32,.6)+T(L,80,92,'Common belief',9,'gray'),
"bottom of the pyramid (BOP)":L=>L.bg('sea')+E(L,80,58,'🔺',44)+L.heart(28,32,.5)+T(L,80,92,'Poorest consumers',9,'gray'),
"sachet":L=>L.bg('plain')+E(L,80,58,'🧂',44)+L.bulb(130,30,.6)+T(L,80,92,'Small packet',9,'gray'),
"yield":L=>L.bg('sky')+E(L,80,58,'🌾',44)+L.gear(132,34,.5)+T(L,80,92,'Produced',9,'gray'),
"a flat fee":L=>L.bg('room')+E(L,80,58,'🏷️',44)+L.star(30,30,.6)+T(L,80,92,'Fixed charge',9,'gray'),
"mortality":L=>L.bg('green')+E(L,80,58,'📉',44)+L.bolt(130,30,.6)+T(L,80,92,'Death rate',9,'gray'),
"reverse innovation":L=>L.bg('gold')+E(L,80,58,'🔁',44)+L.check(130,32,.6)+T(L,80,92,'Innovation flowing bac',9,'gray'),
"infotainment":L=>L.bg('city')+E(L,80,58,'📺',44)+L.heart(28,32,.5)+T(L,80,92,'Edutainment',9,'gray'),
"conglomerate":L=>L.bg('sea')+E(L,80,58,'🏢',44)+L.bulb(130,30,.6)+T(L,80,92,'Large group',9,'gray'),
"stigma":L=>L.bg('plain')+E(L,80,58,'🏷️',44)+L.gear(132,34,.5)+T(L,80,92,'Disgrace',9,'gray'),
"intimidated":L=>L.bg('sky')+E(L,80,58,'😨',44)+L.star(30,30,.6)+T(L,80,92,'Scared',9,'gray'),
"cause marketing":L=>L.bg('room')+E(L,80,58,'🎗️',44)+L.bolt(130,30,.6)+T(L,80,92,'Cause-related marketin',9,'gray'),
"galvanize":L=>L.bg('green')+E(L,80,58,'⚡',44)+L.check(130,32,.6)+T(L,80,92,'Energize',9,'gray'),
"evoke":L=>L.bg('gold')+E(L,80,58,'💭',44)+L.heart(28,32,.5)+T(L,80,92,'Bring to mind',9,'gray'),
"residue":L=>L.bg('city')+E(L,80,58,'🫧',44)+L.bulb(130,30,.6)+T(L,80,92,'Remains',9,'gray'),
"diluted":L=>L.bg('sea')+E(L,80,58,'💧',44)+L.gear(132,34,.5)+T(L,80,92,'Weakened',9,'gray'),
"exploitive":L=>L.bg('plain')+E(L,80,58,'🪝',44)+L.star(30,30,.6)+T(L,80,92,'Exploitative',9,'gray'),
"abstinence":L=>L.bg('sky')+E(L,80,58,'🚫',44)+L.bolt(130,30,.6)+T(L,80,92,'Self-denial',9,'gray'),
"antismoking":L=>L.bg('room')+E(L,80,58,'🚭',44)+L.check(130,32,.6)+T(L,80,92,'Anti-tobacco',9,'gray'),
"recyclability":L=>L.bg('green')+E(L,80,58,'♻️',44)+L.heart(28,32,.5)+T(L,80,92,'Reusability',9,'gray'),
"municipal sites":L=>L.bg('gold')+E(L,80,58,'🏙️',44)+L.bulb(130,30,.6)+T(L,80,92,'City facilities',9,'gray'),
"shredded into flakes":L=>L.bg('city')+E(L,80,58,'✂️',44)+L.gear(132,34,.5)+T(L,80,92,'Chopped into bits',9,'gray'),
"insulted":L=>L.bg('sea')+E(L,80,58,'😤',44)+L.star(30,30,.6)+T(L,80,92,'Offended',9,'gray'),
"tout":L=>L.bg('plain')+E(L,80,58,'📢',44)+L.bolt(130,30,.6)+T(L,80,92,'Promotes',9,'gray'),
"allegedly":L=>L.bg('sky')+E(L,80,58,'🤔',44)+L.check(130,32,.6)+T(L,80,92,'Reportedly',9,'gray'),
"omit":L=>L.bg('room')+E(L,80,58,'✂️',44)+L.heart(28,32,.5)+T(L,80,92,'Leaving out',9,'gray'),
"await":L=>L.bg('green')+E(L,80,58,'🎁',44)+L.bulb(130,30,.6)+T(L,80,92,'Lie ahead',9,'gray'),
"bribery":L=>L.bg('gold')+E(L,80,58,'💰',44)+L.gear(132,34,.5)+T(L,80,92,'Corruption',9,'gray'),
"deceptive":L=>L.bg('city')+E(L,80,58,'🎭',44)+L.star(30,30,.6)+T(L,80,92,'Misleading',9,'gray'),
"discrimination":L=>L.bg('sea')+E(L,80,58,'⚖️',44)+L.bolt(130,30,.6)+T(L,80,92,'Prejudice',9,'gray'),
"espionage":L=>L.bg('plain')+E(L,80,58,'🕵️',44)+L.check(130,32,.6)+T(L,80,92,'Spying',9,'gray'),
"riddled with":L=>L.bg('sky')+E(L,80,58,'🕳️',44)+L.heart(28,32,.5)+T(L,80,92,'Full of',9,'gray'),
"deceive":L=>L.bg('room')+E(L,80,58,'🤥',44)+L.bulb(130,30,.6)+T(L,80,92,'Mislead',9,'gray'),
"pomegranate":L=>L.bg('green')+E(L,80,58,'🍎',44)+L.gear(132,34,.5)+T(L,80,92,'Red seed fruit',9,'gray'),
"oddly":L=>L.bg('gold')+E(L,80,58,'🤨',44)+L.star(30,30,.6)+T(L,80,92,'Strangely',9,'gray'),
"victory":L=>L.bg('city')+E(L,80,58,'🏆',44)+L.bolt(130,30,.6)+T(L,80,92,'Win',9,'gray'),
"run into trouble":L=>L.bg('sea')+E(L,80,58,'🚧',44)+L.check(130,32,.6)+T(L,80,92,'Hit problems',9,'gray'),
"obligated":L=>L.bg('plain')+E(L,80,58,'📜',44)+L.heart(28,32,.5)+T(L,80,92,'Bound',9,'gray'),
"pretenses":L=>L.bg('sky')+E(L,80,58,'🎭',44)+L.bulb(130,30,.6)+T(L,80,92,'False claims',9,'gray'),
"unsuspecting":L=>L.bg('room')+E(L,80,58,'😇',44)+L.gear(132,34,.5)+T(L,80,92,'Unaware',9,'gray'),
"trendspotting":L=>L.bg('green')+E(L,80,58,'🔭',44)+L.star(30,30,.6)+T(L,80,92,'Trend-watching',9,'gray'),
"take out":L=>L.bg('gold')+E(L,80,58,'📝',44)+L.bolt(130,30,.6)+T(L,80,92,'Arrange',9,'gray'),
"widespread":L=>L.bg('city')+E(L,80,58,'🌐',44)+L.check(130,32,.6)+T(L,80,92,'Common',9,'gray'),
"intrusions":L=>L.bg('sea')+E(L,80,58,'🚪',44)+L.heart(28,32,.5)+T(L,80,92,'Invasions',9,'gray'),
"brokerage firms":L=>L.bg('plain')+E(L,80,58,'📈',44)+L.bulb(130,30,.6)+T(L,80,92,'Stockbrokers',9,'gray'),
"a slew of":L=>L.bg('sky')+E(L,80,58,'📦',44)+L.gear(132,34,.5)+T(L,80,92,'Lots of',9,'gray'),
"unscented":L=>L.bg('room')+E(L,80,58,'🧼',44)+L.star(30,30,.6)+T(L,80,92,'Fragrance-free',9,'gray'),
});})();
const ART=(it)=>{const f=(it.st==='donut'&&typeof DSC!=='undefined'&&DSC[it.w])||(it.st==='retreat'&&typeof RSC!=='undefined'&&RSC[it.w])||(it.st==='stapler'&&typeof SSC!=='undefined'&&SSC[it.w])||(it.st==='cram'&&typeof CSC!=='undefined'&&CSC[it.w])||(it.st==='writing'&&typeof WSC!=='undefined'&&WSC[it.w])||(it.st==='listening'&&typeof LSC!=='undefined'&&LSC[it.w])||(it.st==='cam5'&&((typeof C5SC!=='undefined'&&C5SC[it.w])||(typeof LSC!=='undefined'&&LSC[it.w])))||(it.st==='cam5t2'&&typeof C5T2SC!=='undefined'&&C5T2SC[it.w])||((it.st==='cam5t4'||it.st==='cam5t3'||it.st==='kotler3'||/q12027$/.test(it.st))&&typeof C5T4SC!=='undefined'&&C5T4SC[it.w])||SCENES[it.w];if(!f)return '';try{return `<svg viewBox="0 0 160 100" class="art" role="img" aria-label="Picture for ${it.w.replace(/"/g,'')}"><defs><clipPath id="cp"><rect width="160" height="100" rx="10"/></clipPath></defs><g clip-path="url(#cp)">${f(A.L)}</g></svg>`;}catch(e){return '';}};

const SCENES={
"fleet":L=>L.bg('city')+L.road()+L.scooter(30,86,1.1)+L.scooter(65,86,1.1,'blue')+L.scooter(100,86,1.1,'orange')+L.scooter(135,86,1.1,'purple'),
"docking area":L=>L.bg('city')+`<rect x="20" y="60" width="120" height="28" rx="4" fill="#d1fae5" stroke="#22a565" stroke-width="2" stroke-dasharray="5 3"/>`+L.text(80,56,'P ⚡',12,'green')+L.scooter(50,86)+L.scooter(80,86,1,'blue')+L.scooter(110,86,1,'orange'),
"immensely":L=>L.bg('gold')+L.person(80,92,1.5,'pink','happy')+L.heart(40,30,1.6)+L.heart(120,26,1.9)+L.heart(60,14,1.1)+L.heart(105,58,1.2),
"speed up":L=>L.bg('sky')+L.road()+L.scooter(70,88,1.2)+`<path d="M20 70 h30 M15 78 h35 M25 62 h25" stroke="#9ca3af" stroke-width="3" stroke-linecap="round"/>`+L.text(130,40,'⏩',24),
"adoption":L=>L.bg('plain')+L.crowd(80,92,5,.85)+L.phone(80,40,1,'#1f2937','#bbf7d0',L.text(0,-15,'✓',14,'green')),
"logistical support":L=>L.bg('city')+L.road()+L.truck(55,88,1.1)+L.box(120,82,1.1)+L.box(120,62,1)+L.arrow(80,50,108,50,'blue'),
"state-of-the-art":L=>L.bg('night')+L.rocket(50,80,1.6)+L.star(110,30,1.2)+L.star(130,55,.8)+L.star(95,60,.7)+L.gear(120,80,1),
"harmonize":L=>L.bg('green')+L.person(45,92,1.1,'blue','happy')+L.person(115,92,1.1,'orange','happy')+L.text(80,40,'♪ ♫',20,'purple')+L.heart(80,62,1),
"substantially":L=>L.bg('plain')+L.chart(80,85,1.4,'up'),
"knockdown furniture":L=>L.bg('room')+L.box(40,92,1.4)+L.text(40,52,'flat',10)+L.arrow(62,70,88,70,'dark')+L.sofa(125,86,1),
"savvy":L=>L.bg('plain')+L.person(55,92,1.3,'teal','happy')+L.phone(85,70,.9,'#1f2937','#dbeafe',L.text(0,-15,'%',12,'red'))+L.bulb(118,38,1.4),
"superfluous":L=>L.bg('plain')+L.box(40,85)+L.box(64,85)+L.box(88,85)+L.box(112,85)+L.box(52,65)+L.box(76,65)+L.box(100,65)+L.cross(130,35,1.1)+L.text(130,58,'too many',8),
"swamped with":L=>L.bg('plain')+L.person(80,95,1.2,'blue','shock')+L.env(30,30)+L.env(60,18)+L.env(100,20)+L.env(130,35)+L.env(40,58)+L.env(122,62),
"merely":L=>L.bg('plain')+L.text(80,62,'only 1',22,'purple')+L.coin(80,82,1),
"stem from":L=>L.bg('green')+L.seed(40,85,1.6)+L.arrow(62,70,96,70,'green')+L.tree(125,88,1.6),
"ubiquitous":L=>L.bg('city')+L.phone(25,60,.7)+L.phone(55,40,.7)+L.phone(85,70,.7)+L.phone(115,45,.7)+L.phone(140,78,.7)+L.phone(40,95,.7),
"permeate":L=>L.bg('plain')+`<rect x="30" y="30" width="100" height="55" fill="#fde68a" stroke="#3a2a28"/>`+`<circle cx="80" cy="57" r="22" fill="#fb923c" opacity=".35"/><circle cx="80" cy="57" r="12" fill="#fb923c" opacity=".6"/>`+L.drop(80,52,1.2,'orange'),
"constitute":L=>L.bg('plain')+L.puzzle(62,55,1.5,'purple')+L.puzzle(95,55,1.5,'teal')+L.puzzle(62,85,1.5,'orange')+L.puzzle(95,85,1.5,'pink'),
"bag":L=>L.bg('gold')+L.person(70,92,1.2,'green','happy')+L.trophy(110,70,1.3)+L.star(110,22,1),
"mainstay":L=>L.bg('plain')+`<rect x="30" y="20" width="100" height="8" fill="#9ca3af"/>`+`<rect x="70" y="28" width="20" height="58" fill="#f59e0b"/><rect x="40" y="28" width="8" height="58" fill="#d1d5db"/><rect x="112" y="28" width="8" height="58" fill="#d1d5db"/>`+L.star(80,52,1,'white'),
"orchestrate":L=>L.bg('room')+L.person(80,92,1.2,'dark','happy')+`<path d="M92 50 l20 -18" stroke="#3a2a28" stroke-width="2"/>`+L.text(130,30,'♪',18,'purple')+L.text(35,40,'♫',18,'blue')+L.text(50,22,'♪',14,'red'),
"pirate":L=>L.bg('sea')+L.water(78)+L.person(80,90,1.3,'red','angry')+`<path d="M70 44 h20 l-4 -8 h-12z" fill="#111"/><circle cx="83" cy="49" r="2.5" fill="#111"/>`+L.sword(110,75,.9),
"haunted house":L=>L.bg('night')+L.house(70,88,1.6,'#6b7280')+L.ghost(125,45,1.3)+`<circle cx="30" cy="22" r="10" fill="#fef9c3"/>`,
"pirate ship":L=>L.bg('sea')+L.water(76)+L.ship(80,84,1.4,'brown',true),
"veteran":L=>L.bg('plain')+L.person(70,92,1.3,'navy','happy','#e8c39e')+`<path d="M60 44 q10 -6 20 0" stroke="#e5e7eb" stroke-width="3" fill="none"/>`+L.star(105,40,1.2)+L.text(118,72,'30 yrs',11),
"portray":L=>L.bg('room')+`<rect x="40" y="18" width="80" height="60" fill="#fff" stroke="#a16207" stroke-width="5"/>`+L.person(80,74,1,'pink','happy'),
"disseminate":L=>L.bg('plain')+L.mega(55,50,1.6)+L.env(115,25,.8)+L.env(130,50,.8)+L.env(115,78,.8)+L.arrow(80,45,100,30,'blue',2)+L.arrow(82,52,112,52,'blue',2)+L.arrow(80,58,100,74,'blue',2),
"grain market":L=>L.bg('sky')+`<path d="M20 85 q0 -18 15 -22 q15 4 15 22z" fill="#eab308"/><path d="M110 85 q0 -18 15 -22 q15 4 15 22z" fill="#eab308"/>`+L.person(80,92,1.1,'green','happy')+L.coins(80,40,2),
"intermediary markets":L=>L.bg('city')+L.building(25,88,.8,'gray',40)+L.arrow(42,62,58,62)+L.shop(80,88,.8,'orange','SHOP')+L.arrow(102,62,118,62)+L.person(135,92,1,'blue','happy'),
"interplay":L=>L.bg('plain')+L.gear(62,52,2,'blue')+L.gear(98,52,2,'orange')+L.arrow(70,85,90,85,'dark',2)+L.arrow(90,92,70,92,'dark',2),
"entity":L=>L.bg('city')+L.building(80,90,1.4,'navy',60)+L.text(80,22,'Co.',12),
"pillar":L=>L.bg('plain')+`<path d="M20 26 L80 10 L140 26z" fill="#d1d5db"/><rect x="30" y="28" width="12" height="58" fill="#e5e7eb"/><rect x="74" y="28" width="12" height="58" fill="#e5e7eb"/><rect x="118" y="28" width="12" height="58" fill="#e5e7eb"/><rect x="22" y="86" width="116" height="6" fill="#9ca3af"/>`,
"staggering":L=>L.bg('plain')+L.person(45,92,1.2,'blue','shock')+L.text(110,45,'10M!',22,'red')+L.chart(110,90,.7,'up'),
"holistic marketing":L=>L.bg('plain')+L.globe(80,50,1.6)+L.person(30,92,.8,'blue','happy')+L.person(130,92,.8,'green','happy')+L.building(55,92,.5,'gray',40)+L.building(105,92,.5,'gray',40)+`<circle cx="80" cy="50" r="38" fill="none" stroke="#8b5cf6" stroke-width="2" stroke-dasharray="4 3"/>`,
"marketing forces":L=>L.bg('sky')+L.shop(80,90,1,'green','BRAND')+L.arrow(20,30,55,45,'red')+L.arrow(140,30,105,45,'blue')+L.arrow(20,80,48,70,'purple')+L.arrow(140,80,112,70,'orange'),
"embrace":L=>L.bg('green')+L.person(70,92,1.3,'orange','happy')+L.phone(100,62,.8)+L.heart(98,30,1),
"coupled with":L=>L.bg('plain')+L.tag(50,55,1.4,'$','yellow')+L.text(80,60,'+',22,'dark')+L.truck(118,72,.7)+L.chain(80,85,1),
"object recognition":L=>L.bg('plain')+L.camera(45,55,1.3)+`<rect x="88" y="30" width="44" height="44" fill="none" stroke="#22a565" stroke-width="2.5" stroke-dasharray="5 3"/>`+L.text(110,62,'🍎',24),
"affective computing":L=>L.bg('plain')+L.laptop(60,80,1.4,L.text(0,-12,'😊',12))+L.person(125,92,1.1,'teal','happy')+L.heart(125,30,.9),
"notion":L=>L.bg('plain')+L.person(55,92,1.2,'purple','ok')+L.thought(110,35,L.bulb(110,38,.9),18),
"zap":L=>L.bg('night')+L.globe(80,52,1.8)+L.bolt(40,40,1.4)+L.bolt(122,62,1.4)+L.env(122,30,.7),
"superior products":L=>L.bg('gold')+L.box(55,85,1.2,'#d1d5db')+L.box(105,85,1.6,'#fbbf24')+L.star(105,36,1.4)+L.text(55,52,'ok',10),
"clout":L=>L.bg('plain')+L.person(80,92,1.4,'red','angry')+L.text(80,22,'💪',20)+L.mega(120,60,1),
"portable":L=>L.bg('sky')+L.person(70,92,1.2,'blue','happy')+`<rect x="84" y="62" width="16" height="12" rx="2" fill="#374151"/>`+L.battery(120,50,.8,.8),
"thermal":L=>L.bg('snow')+L.person(80,92,1.3,'red','happy')+`<rect x="70" y="47" width="20" height="5" fill="#2563eb"/>`+L.snow(30,30,1.4)+L.snow(130,25,1.2)+L.text(130,70,'🌡️',18),
"glacier":L=>L.bg('snow')+L.mountain(80,82,1.8,'#cfe8f7')+L.ice(80,92,1.4),
"polar ice caps":L=>L.bg('sea')+L.water(70)+L.ice(55,82,1.6)+L.ice(120,80,.9)+L.text(120,30,'🐧',18),
"entail":L=>L.bg('plain')+L.box(40,75,1.2)+L.chain(80,62,1.2)+L.doc(120,80,1.1),
"confined":L=>L.bg('plain')+`<rect x="45" y="25" width="70" height="60" fill="none" stroke="#3a2a28" stroke-width="3"/><path d="M57 25 v60 M69 25 v60 M81 25 v60 M93 25 v60 M105 25 v60" stroke="#3a2a28" stroke-width="2"/>`+L.virus(80,58,.9),
"avian influenza":L=>L.bg('green')+`<ellipse cx="65" cy="70" rx="18" ry="14" fill="#fff" stroke="#3a2a28"/><circle cx="80" cy="52" r="9" fill="#fff" stroke="#3a2a28"/><path d="M88 52 l7 2 l-7 2z" fill="#f59e0b"/><path d="M78 43 q2 -6 6 -2" fill="#ef4444"/>`+L.virus(120,40,1.1),
"swine flu":L=>L.bg('green')+`<ellipse cx="65" cy="68" rx="22" ry="15" fill="#f9a8d4"/><circle cx="85" cy="62" r="11" fill="#f9a8d4"/><ellipse cx="93" cy="64" rx="4" ry="3" fill="#ec4899"/>`+L.virus(125,38,1.1),
"paralyze":L=>L.bg('city')+L.road()+L.car(40,88,.9,'red')+L.car(85,88,.9,'blue')+L.car(130,88,.9,'green')+L.no(85,35,1.2),
"standstill":L=>L.bg('city')+L.road()+L.car(30,88,.8,'red')+L.car(75,88,.8,'yellow')+L.car(120,88,.8,'blue')+L.text(80,35,'⏸',22,'red'),
"magnify":L=>L.bg('plain')+L.magnifier(80,50,2.6)+L.virus(80,50,.9),
"commoditized":L=>L.bg('plain')+L.box(40,80,1,'#cbd5e1')+L.box(70,80,1,'#cbd5e1')+L.box(100,80,1,'#cbd5e1')+L.box(130,80,1,'#cbd5e1')+L.text(80,35,'= = =',18,'gray'),
"poverty":L=>L.bg('plain')+L.person(70,92,1.3,'gray','sad')+`<path d="M95 80 h20 v-12 h-20z" fill="#d6a86a"/>`+L.text(105,55,'$0',14,'red'),
"elevated":L=>L.bg('plain')+L.stairs(80,90,1.4)+L.arrow(30,80,30,30,'red',4),
"notable":L=>L.bg('plain')+L.person(80,92,1.3,'purple','happy')+L.star(55,35,1.2)+L.star(105,35,1.2)+`<path d="M60 92 h40 v-6 h-40z" fill="#fbbf24"/>`,
"ethical dilemma":L=>L.bg('plain')+L.person(80,95,1.1,'blue','shock')+L.signpost(80,48,.8,'$$','✓')+L.scale(30,90,.7,10),
"perplexing":L=>L.bg('plain')+L.person(70,92,1.3,'orange','shock')+L.text(110,35,'? ?',22,'purple')+L.text(115,65,'?',18,'red'),
"trade-off":L=>L.bg('plain')+L.scale(80,90,1.8,-12)+L.coin(42,62,1)+L.star(118,48,1),
"defy":L=>L.bg('plain')+L.person(80,92,1.3,'red','angry')+L.no(125,45,1)+`<path d="M90 60 l14 -6" stroke="#ef4444" stroke-width="3"/>`,
"sustainability":L=>L.bg('green')+L.globe(80,50,1.6)+L.seed(80,30,1)+L.text(130,85,'♻',22,'green'),
"scoff":L=>L.bg('plain')+L.person(45,92,1.1,'blue','happy')+L.person(75,92,1.1,'red','happy')+L.bubble(68,30,'Ha ha!',42)+L.car(130,88,.8,'green'),
"hybrid sedan":L=>L.bg('city')+L.road()+L.car(80,90,1.5,'teal')+L.bolt(125,40,1.1)+L.drop(40,40,1,'orange'),
"roominess":L=>L.bg('plain')+L.car(80,88,2,'blue')+L.arrow(30,40,130,40,'green',2.5)+L.arrow(130,40,30,40,'green',2.5),
"holistically":L=>L.bg('plain')+L.puzzle(55,45,1.3,'blue')+L.puzzle(80,45,1.3,'orange')+L.puzzle(105,45,1.3,'green')+L.puzzle(80,75,1.3,'purple')+`<circle cx="80" cy="55" r="40" fill="none" stroke="#8b5cf6" stroke-width="2" stroke-dasharray="4 3"/>`,
"constituent":L=>L.bg('plain')+L.building(80,70,.8,'navy',40)+L.person(30,92,.8,'blue','happy')+L.person(60,95,.8,'green','happy')+L.person(100,95,.8,'orange','happy')+L.person(130,92,.8,'pink','happy'),
"mobility":L=>L.bg('city')+L.road()+L.scooter(40,88)+L.person(40,80,.8,'teal','happy')+L.arrow(70,40,130,40,'green',3),
"aid":L=>L.bg('plain')+L.person(50,92,1.2,'green','happy')+L.person(105,92,1.2,'blue','sad')+`<path d="M62 62 h34" stroke="#f2c9a0" stroke-width="5" stroke-linecap="round"/>`+L.heart(80,35,1),
"at your fingertips":L=>L.bg('plain')+L.phone(80,90,1.8,'#1f2937','#dbeafe',L.text(0,-16,'🛴',12))+`<circle cx="100" cy="55" r="7" fill="#f2c9a0" stroke="#3a2a28"/>`,
"paramount importance":L=>L.bg('gold')+L.shield(80,52,2.6,'red')+L.text(80,92,'#1',14,'red'),
"integrate":L=>L.bg('plain')+L.phone(50,75,1)+L.laptop(110,80,.9)+L.arrow(62,55,92,55,'blue',2.5)+L.puzzle(80,30,1,'green'),
"tap into":L=>L.bg('plain')+`<rect x="30" y="50" width="70" height="10" fill="#9ca3af"/><rect x="95" y="45" width="10" height="25" fill="#6b7280"/>`+L.drop(100,85,1)+L.bulb(130,40,1),
"storefront":L=>L.bg('city')+L.shop(80,90,1.6,'red','OPEN'),
"bearing":L=>L.bg('plain')+L.sun(45,40,1.3)+L.arrow(62,50,95,62,'dark',2.5)+`<path d="M110 82 l8 -24 l8 24z" fill="#fde68a"/><circle cx="118" cy="55" r="7" fill="#f9a8d4"/>`,
"ketchup":L=>L.bg('plain')+L.bottle(60,88,1.6,'red','')+`<path d="M95 80 l6 -26 M103 80 l2 -28 M111 80 l-2 -26" stroke="#facc15" stroke-width="4"/><path d="M90 80 h28 l-4 12 h-20z" fill="#ef4444"/>`,
"fuller":L=>L.bg('plain')+L.puzzle(55,55,1.5,'blue')+L.puzzle(88,55,1.5,'orange')+L.puzzle(55,85,1.5,'green')+L.puzzle(88,85,1.5,'purple')+L.check(130,35,1),
"prospect":L=>L.bg('plain')+L.target(110,50,1.6)+L.person(110,95,.7,'blue','ok')+L.person(45,92,1.1,'green','happy'),
"derived from":L=>L.bg('plain')+L.doc(40,75,1.2)+L.arrow(60,60,95,60,'blue')+L.bulb(120,55,1.4),
"pinpoint":L=>L.bg('plain')+L.map(80,60,1.8)+L.pin(85,52,1.1),
"word-of-mouth":L=>L.bg('plain')+L.person(40,92,1.1,'blue','happy')+L.person(80,92,1.1,'green','happy')+L.person(120,92,1.1,'orange','happy')+L.bubble(55,28,'Try it!',38)+L.bubble(100,28,'Wow!',32),
"wane":L=>L.bg('night')+`<circle cx="40" cy="45" r="16" fill="#fef9c3"/><path d="M80 29 a16 16 0 1 1 0 32 a10 16 0 1 0 0 -32z" fill="#fef9c3"/><path d="M120 29 a16 16 0 1 1 0 32 a14 16 0 1 0 0 -32z" fill="#fef9c3"/>`,
"intranet":L=>L.bg('room')+L.building(80,92,1.3,'navy',52)+L.laptop(35,80,.7)+L.laptop(125,80,.7)+L.wifi(80,22,1),
"mundane":L=>L.bg('plain')+L.person(60,92,1.2,'gray','sad')+L.doc(105,80,1)+L.doc(112,72,1)+L.text(120,30,'zzz',14,'gray'),
"substantial":L=>L.bg('gold')+L.moneybag(55,88,1.6)+L.coins(110,85,5,1.1),
"auction":L=>L.bg('room')+L.hammer(60,62,1.6)+L.person(115,92,1,'blue','happy')+`<path d="M122 52 v-12" stroke="#3a2a28" stroke-width="2"/><rect x="116" y="30" width="14" height="10" fill="#fff" stroke="#3a2a28"/>`+L.text(123,38,'5',8),
"reap":L=>L.bg('green')+`<path d="M15 85 l5 -30 M25 85 l3 -32 M35 85 l2 -30" stroke="#eab308" stroke-width="3"/>`+L.person(80,92,1.2,'brown','happy')+`<path d="M110 85 h30 l-4 -14 h-22z" fill="#d6a86a"/><circle cx="118" cy="66" r="4" fill="#eab308"/><circle cx="128" cy="66" r="4" fill="#eab308"/>`,
"unleash":L=>L.bg('plain')+L.lock(45,60,1.6,true)+L.bolt(100,48,1.6)+L.star(130,30,1)+L.star(130,75,.8),
"deregulation":L=>L.bg('plain')+L.doc(55,75,1.4)+`<path d="M35 30 l40 50" stroke="#ef4444" stroke-width="4"/>`+L.text(115,55,'✂️',24),
"loosen":L=>L.bg('plain')+L.tie(80,30,2.2)+L.arrow(60,80,30,80,'green')+L.arrow(100,80,130,80,'green'),
"product assortment":L=>L.bg('room')+`<rect x="20" y="20" width="120" height="70" fill="#fff" stroke="#3a2a28"/><path d="M20 43 h120 M20 66 h120" stroke="#3a2a28"/>`+L.bottle(35,42,.5,'red')+L.box(60,42,.6)+L.cup(90,40,.7,'#fff',false)+L.book(120,40,.6)+L.bottle(40,65,.5,'green')+L.box(75,65,.6,'#93c5fd')+L.bottle(105,65,.5,'orange')+L.text(80,85,'🍫 🧃 🍪',10),
"disintermediation":L=>L.bg('plain')+L.building(25,90,.7,'gray',40)+L.arrow(42,60,118,60,'green',3)+L.person(135,92,1,'blue','happy')+L.shop(80,90,.6,'gray','')+`<path d="M62 50 l36 36 M98 50 l-36 36" stroke="#ef4444" stroke-width="3"/>`,
"contender":L=>L.bg('plain')+L.person(50,92,1.2,'red','angry')+L.person(110,92,1.2,'blue','angry')+L.trophy(80,40,1),
"intersection":L=>L.bg('grass')+`<rect x="0" y="45" width="160" height="22" fill="#6b7280"/><rect x="69" y="0" width="22" height="100" fill="#6b7280"/>`+L.star(80,56,1),
"converge":L=>L.bg('plain')+L.arrow(20,20,70,50,'blue')+L.arrow(140,20,90,50,'orange')+L.arrow(20,90,70,62,'green')+L.arrow(140,90,90,62,'purple')+L.phone(80,74,.7),
"consumer electronics":L=>L.bg('room')+`<rect x="20" y="30" width="50" height="34" rx="2" fill="#111827"/><rect x="40" y="64" width="10" height="8" fill="#374151"/>`+L.phone(95,80,.8)+L.watch(125,80,.9)+`<path d="M30 80 q0 -10 10 -10 q10 0 10 10" stroke="#374151" stroke-width="3" fill="none"/>`,
"wearable devices":L=>L.bg('plain')+L.person(65,92,1.4,'teal','happy')+L.watch(110,70,1.4),
"reconcile":L=>L.bg('plain')+L.puzzle(55,55,1.6,'blue')+L.puzzle(100,55,1.6,'orange')+L.hands(80,90,.9),
"schematic":L=>L.bg('plain')+`<rect x="20" y="25" width="30" height="18" rx="3" fill="#bfdbfe" stroke="#3a2a28"/><rect x="110" y="25" width="30" height="18" rx="3" fill="#fed7aa" stroke="#3a2a28"/><rect x="65" y="65" width="30" height="18" rx="3" fill="#bbf7d0" stroke="#3a2a28"/>`+L.arrow(50,34,108,34,'dark',2)+L.arrow(35,45,68,66,'dark',2)+L.arrow(125,45,92,66,'dark',2),
"strive":L=>L.bg('sky')+L.mountain(100,90,1.6,'#8a9bb3',true)+L.person(75,62,.9,'red','angry')+L.flag(100,22,.7),
"piecemeal":L=>L.bg('plain')+L.puzzle(30,40,1,'blue')+L.puzzle(90,30,1,'orange')+L.puzzle(55,80,1,'green')+L.puzzle(125,70,1,'purple')+L.text(80,95,'. . .',14,'gray'),
"prosperity":L=>L.bg('gold')+L.house(50,88,1.3,'yellow')+L.moneybag(110,88,1.3)+L.star(80,25,1.2)+L.sun(135,25,.8),
"prime":L=>L.bg('plain')+L.target(80,50,2)+L.text(80,92,'#1',14,'red'),
"emanate":L=>L.bg('night')+L.bulb(80,50,2)+`<circle cx="80" cy="45" r="32" fill="none" stroke="#fde68a" stroke-width="2" stroke-dasharray="3 4"/><circle cx="80" cy="45" r="44" fill="none" stroke="#fde68a" stroke-width="1.5" stroke-dasharray="3 5"/>`,
"cultivate":L=>L.bg('green')+L.person(55,92,1.2,'green','happy')+L.seed(110,85,1.6)+L.drop(98,42,.8)+L.drop(110,32,.8),
"tiered rewards":L=>L.bg('plain')+`<rect x="30" y="68" width="30" height="20" fill="#cd7f32"/><rect x="65" y="52" width="30" height="36" fill="#c0c0c0"/><rect x="100" y="36" width="30" height="52" fill="#eab308"/>`+L.star(45,58,.7)+L.star(80,42,.85)+L.star(115,24,1),
"accrue":L=>L.bg('plain')+L.coins(40,85,2)+L.coins(80,85,4)+L.coins(120,85,6),
"perk":L=>L.bg('gold')+`<rect x="55" y="45" width="50" height="40" fill="#ec4899"/><rect x="77" y="45" width="6" height="40" fill="#facc15"/><rect x="50" y="38" width="60" height="10" fill="#f472b6"/>`+L.star(80,25,1),
"revoke":L=>L.bg('plain')+`<rect x="40" y="35" width="80" height="45" rx="5" fill="#fbbf24"/>`+L.text(80,62,'MEMBER',10)+L.cross(115,35,1.2),
"survivor":L=>L.bg('sea')+L.water(70)+`<circle cx="80" cy="74" r="14" fill="none" stroke="#ef4444" stroke-width="7"/>`+L.person(80,78,.9,'blue','happy')+L.rain(40,25,.8),
"reinforce":L=>L.bg('plain')+`<rect x="35" y="70" width="90" height="16" fill="#f87171" stroke="#3a2a28"/><rect x="35" y="54" width="90" height="16" fill="#fb923c" stroke="#3a2a28"/><rect x="35" y="38" width="90" height="16" fill="#f87171" stroke="#3a2a28"/>`+L.shield(80,22,1),
"complement one another":L=>L.bg('plain')+L.puzzle(65,60,2,'blue')+L.puzzle(100,60,2,'orange')+L.heart(80,25,.9),
"pivot":L=>L.bg('plain')+`<path d="M30 80 h50 q20 0 20 -20 v-30" stroke="#3b82f6" stroke-width="5" fill="none"/>`+L.arrow(100,40,100,22,'blue',5)+L.person(40,75,.8,'teal','happy'),
"reeling":L=>L.bg('plain')+L.person(80,92,1.3,'gray','shock')+`<circle cx="80" cy="35" r="18" fill="none" stroke="#fbbf24" stroke-width="2" stroke-dasharray="3 3"/>`+L.star(60,28,.6)+L.star(100,30,.6),
"misfortune":L=>L.bg('plain')+L.rain(80,25,1.2)+L.person(80,92,1.2,'blue','sad'),
"dormant":L=>L.bg('night')+L.volcano(80,90,1.8)+L.text(125,30,'z z z',12,'white'),
"erupt":L=>L.bg('red')+L.volcano(80,92,1.8)+L.fire(80,28,1.4)+L.smoke(100,25,.8),
"plumes of ash":L=>L.bg('sky')+L.volcano(60,92,1.4)+L.smoke(75,40,1.3)+L.smoke(100,30,1)+L.plane(130,22,.6),
"plummet":L=>L.bg('plain')+L.chart(80,88,1.4,'down','red'),
"ensuing":L=>L.bg('plain')+L.calendar(35,55,1)+L.arrow(52,55,68,55,'dark',2)+L.calendar(85,55,1)+L.arrow(102,55,118,55,'dark',2)+L.calendar(135,55,1),
"relegate":L=>L.bg('plain')+L.stairs(80,90,1.4,'gray')+L.box(110,50,.8)+L.arrow(120,52,40,82,'red',2.5),
"interdepartmental":L=>L.bg('plain')+`<rect x="15" y="30" width="40" height="30" fill="#bfdbfe"/><rect x="105" y="30" width="40" height="30" fill="#fed7aa"/>`+L.text(35,50,'Sales',8)+L.text(125,50,'Finance',8)+L.arrow(58,40,102,40,'green',2)+L.arrow(102,52,58,52,'green',2)+L.hands(80,85,.8),
"customer acquisition":L=>L.bg('plain')+`<path d="M30 40 v20 a14 14 0 0 0 28 0 v-20 h-8 v20 a6 6 0 0 1 -12 0 v-20z" fill="#ef4444" transform="rotate(-90 44 50)"/>`+L.person(110,92,1.2,'blue','happy')+L.arrow(95,55,70,55,'dark',2),
"order fulfillment":L=>L.bg('city')+L.road()+L.box(30,80,1)+L.check(30,40,.8)+L.truck(85,90,.9)+L.house(140,88,.8),
"decimate":L=>L.bg('plain')+L.building(50,90,1,'gray',40)+`<path d="M90 90 l5 -12 l8 4 l6 -10 l10 8 l6 -6 l5 16z" fill="#9ca3af"/>`+L.fire(105,70,1),
"harness":L=>L.bg('sky')+L.sun(35,30,1.3)+L.arrow(50,40,82,58,'orange',2.5)+`<rect x="85" y="55" width="50" height="22" fill="#1e3a8a" transform="skewX(-15)"/>`+L.bolt(130,40,1),
"furnish":L=>L.bg('plain')+L.person(45,92,1.2,'green','happy')+L.moneybag(85,85,1)+L.arrow(100,60,125,60,'dark',2)+L.person(140,92,1,'blue','happy'),
"coalesce":L=>L.bg('plain')+`<circle cx="40" cy="40" r="10" fill="#3b82f6"/><circle cx="120" cy="40" r="10" fill="#fb923c"/><circle cx="40" cy="80" r="10" fill="#22a565"/><circle cx="120" cy="80" r="10" fill="#ec4899"/>`+L.arrow(50,45,70,55,'gray',2)+L.arrow(110,45,90,55,'gray',2)+`<circle cx="80" cy="60" r="12" fill="#8b5cf6"/>`,
"fare":L=>L.bg('city')+L.ticket(80,50,2,'$2')+L.scooter(80,92,.8),
"stymie":L=>L.bg('plain')+L.person(45,92,1.2,'blue','angry')+`<rect x="80" y="40" width="10" height="50" fill="#ef4444"/><rect x="95" y="40" width="10" height="50" fill="#fff"/><rect x="110" y="40" width="10" height="50" fill="#ef4444"/>`,
"enlist":L=>L.bg('plain')+L.person(40,92,1.2,'red','happy')+L.mega(70,48,1)+L.crowd(122,92,3,.8),
"mounting":L=>L.bg('plain')+L.coins(40,85,2)+L.coins(70,85,4)+L.coins(100,85,6)+L.coins(130,85,8)+L.text(80,20,'costs',10,'red'),
"bottom line":L=>L.bg('plain')+L.doc(70,85,2.2,4)+`<path d="M48 80 h45" stroke="#22a565" stroke-width="3"/>`+L.text(70,77,'+$',9,'green')+L.moneybag(130,85,.9),
"compile":L=>L.bg('plain')+L.doc(30,55,.8)+L.doc(55,70,.8)+L.doc(30,90,.8)+L.arrow(70,60,95,60,'dark',2)+L.book(125,70,1.6),
"reservations clerk":L=>L.bg('room')+`<rect x="40" y="62" width="80" height="26" fill="#a16207"/>`+L.person(80,64,1,'navy','happy')+`<path d="M92 40 q6 -6 10 0" stroke="#3a2a28" stroke-width="2" fill="none"/>`+L.calendar(125,40,.7),
"reinvigorate":L=>L.bg('green')+L.battery(80,50,2,1)+L.bolt(80,50,1)+L.star(130,25,.8),
"abreast":L=>L.bg('plain')+L.person(60,92,1.2,'blue','ok')+`<rect x="78" y="40" width="44" height="34" fill="#fff" stroke="#3a2a28"/>`+L.text(100,52,'NEWS',8)+`<path d="M84 58 h32 M84 64 h28 M84 70 h32" stroke="#9ca3af" stroke-width="2"/>`,
"scorecard":L=>L.bg('plain')+L.doc(80,88,2.2,0)+L.check(70,40,.6)+L.check(70,58,.6)+L.cross(70,76,.6)+`<path d="M80 40 h20 M80 58 h20 M80 76 h20" stroke="#9ca3af" stroke-width="3"/>`,
"wetsuit":L=>L.bg('sea')+L.water(75)+L.person(80,88,1.4,'#111827','happy')+L.wave(130,88,.8),
"inception":L=>L.bg('plain')+L.seed(50,85,1.4)+L.flag(100,85,1.6,'green')+L.text(100,95,'Day 1',8),
"acute":L=>L.bg('red')+L.text(80,60,'!',50,'red')+L.bolt(40,40,1.2,'red')+L.bolt(120,40,1.2,'red'),
"intellectual":L=>L.bg('plain')+L.brain(80,45,2.2)+L.book(80,90,1),
"overarching":L=>L.bg('sky')+`<path d="M15 85 q65 -100 130 0" stroke="#8b5cf6" stroke-width="8" fill="none"/>`+L.person(45,92,.8,'blue','happy')+L.person(80,92,.8,'green','happy')+L.person(115,92,.8,'orange','happy'),
"succumb":L=>L.bg('plain')+L.person(70,92,1.2,'gray','sad')+L.flag(105,88,1.4,'white'),
"better-mousetrap fallacy":L=>L.bg('plain')+`<rect x="40" y="70" width="60" height="10" fill="#d6a86a"/><path d="M45 70 q25 -30 50 0" stroke="#9ca3af" stroke-width="3" fill="none"/>`+L.star(70,40,1)+L.cross(125,40,1.2)+L.text(125,75,'no buyers',8),
"beat a path to someone's door":L=>L.bg('grass')+L.house(130,88,1.2)+L.crowd(60,92,5,.75)+L.arrow(95,70,112,70,'dark',2),
"unsought goods":L=>L.bg('plain')+L.shield(50,50,1.8,'blue')+`<path d="M95 85 v-30 a12 12 0 0 1 24 0 v30z" fill="#9ca3af"/>`+L.text(107,72,'RIP',7,'white')+L.person(140,92,.8,'gray','sad'),
"cemetery":L=>L.bg('green')+`<path d="M30 85 v-25 a10 10 0 0 1 20 0 v25z M70 85 v-30 a12 12 0 0 1 24 0 v30z M112 85 v-25 a10 10 0 0 1 20 0 v25z" fill="#9ca3af"/>`+L.tree(150,88,.8),
"coax into":L=>L.bg('plain')+L.person(45,92,1.2,'red','happy')+L.person(115,92,1.2,'blue','ok')+L.text(80,48,'🍬',18)+L.arrow(62,60,98,60,'pink',2),
"bad-mouth":L=>L.bg('plain')+L.person(50,92,1.2,'red','angry')+L.bubble(90,30,'#@!*',36,'#fee2e2')+L.shop(130,90,.6,'gray','BRAND'),
"breadth":L=>L.bg('plain')+L.arrow(15,50,145,50,'blue',4)+L.arrow(145,50,15,50,'blue',4)+L.box(40,85,.8)+L.box(65,85,.8,'#93c5fd')+L.box(90,85,.8,'#fca5a5')+L.box(115,85,.8,'#bbf7d0'),
"interdependency":L=>L.bg('plain')+L.chain(55,50,1.4)+L.chain(105,50,1.4)+L.gear(80,80,1),
"transmit":L=>L.bg('sky')+`<path d="M30 90 l10 -50 l10 50 M33 75 h14" stroke="#374151" stroke-width="3" fill="none"/>`+L.wifi(40,35,1.2)+L.arrow(60,40,110,40,'blue',2)+L.phone(130,70,.8),
"imply":L=>L.bg('plain')+L.person(60,92,1.3,'purple','ok')+L.thought(110,35,L.text(110,40,'$$$',10,'green'),16)+L.tag(30,40,.8,'$$$'),
"transient":L=>L.bg('plain')+L.hourglass(50,55,1.8)+`<circle cx="105" cy="55" r="16" fill="#bae6fd" opacity=".6"/><circle cx="125" cy="40" r="8" fill="#bae6fd" opacity=".4"/>`,
"endure":L=>L.bg('plain')+`<path d="M20 26 L80 10 L140 26z" fill="#d1d5db"/><rect x="40" y="28" width="12" height="58" fill="#e5e7eb"/><rect x="108" y="28" width="12" height="58" fill="#e5e7eb"/>`+L.clock(80,60,1.2),
"carriage":L=>L.bg('sky')+L.road()+`<rect x="60" y="50" width="45" height="30" rx="4" fill="#7c2d12"/><circle cx="70" cy="85" r="8" fill="none" stroke="#3a2a28" stroke-width="3"/><circle cx="98" cy="85" r="8" fill="none" stroke="#3a2a28" stroke-width="3"/>`+`<path d="M20 80 l5 -20 h18 l4 -10 h6 l-3 12 v18" stroke="#a16207" stroke-width="5" fill="none"/>`,
"quench your thirst":L=>L.bg('sky')+L.sun(130,25,1.1)+L.person(65,92,1.3,'orange','happy')+L.bottle(95,72,.8,'teal','')+L.drop(40,40,1.2),
"utmost":L=>L.bg('plain')+`<rect x="40" y="70" width="12" height="15" fill="#d1d5db"/><rect x="60" y="55" width="12" height="30" fill="#d1d5db"/><rect x="80" y="40" width="12" height="45" fill="#d1d5db"/><rect x="100" y="18" width="12" height="67" fill="#ef4444"/>`+L.star(106,12,.8),
"administrative simplicity":L=>L.bg('plain')+L.doc(55,80,1.4,3)+L.check(105,50,1.4)+L.text(105,85,'easy',10,'green'),
"supervise":L=>L.bg('plain')+L.person(45,92,1.3,'navy','ok')+L.eye(45,25,.7)+L.person(100,92,.9,'teal','happy')+L.person(130,92,.9,'orange','happy'),
"long-range plans":L=>L.bg('plain')+L.calendar(35,55,1.2)+`<path d="M55 55 h70" stroke="#9ca3af" stroke-width="3" stroke-dasharray="4 4"/>`+L.flag(132,70,1.2,'green')+L.text(90,45,'5 yrs',10),
"hub-and-spoke system":L=>L.bg('plain')+L.nodes(80,52,2),
"advocate":L=>L.bg('plain')+L.person(65,92,1.3,'green','happy')+L.mega(105,45,1.2)+L.heart(135,30,.8),
"aisle":L=>L.bg('room')+`<path d="M20 20 h30 v70 h-30z M110 20 h30 v70 h-30z" fill="#e5e7eb" stroke="#3a2a28"/><path d="M20 40 h30 M20 60 h30 M110 40 h30 M110 60 h30" stroke="#3a2a28"/>`+L.cart(80,92,1),
"encompass":L=>L.bg('plain')+`<circle cx="80" cy="55" r="38" fill="#ede9fe" stroke="#8b5cf6" stroke-width="2.5"/>`+L.box(65,70,.7)+L.bottle(95,72,.6,'red')+L.book(80,45,.7),
"dairy aisle":L=>L.bg('room')+`<rect x="20" y="25" width="120" height="65" fill="#e0f2fe" stroke="#3a2a28"/><path d="M20 48 h120 M20 70 h120" stroke="#3a2a28"/>`+L.bottle(40,46,.55,'white')+L.bottle(60,46,.55,'white')+L.bottle(80,46,.55,'white')+L.text(110,42,'🧀',12)+L.text(50,66,'🥛',12)+L.text(100,66,'🧈',12)+L.text(80,88,'🍦',10),
"aisle management":L=>L.bg('room')+`<path d="M20 25 h30 v65 h-30z M65 25 h30 v65 h-30z M110 25 h30 v65 h-30z" fill="#e5e7eb" stroke="#3a2a28"/>`+L.text(35,20,'🥛',10)+L.text(80,20,'🍞',10)+L.text(125,20,'🥚',10)+`<path d="M15 95 h130" stroke="#8b5cf6" stroke-width="3"/>`,
"prevail":L=>L.bg('gold')+L.person(80,92,1.3,'green','happy')+L.flag(110,50,1.4,'green')+L.crown(80,40,.9),
"reside":L=>L.bg('sky')+L.house(80,88,2,'teal')+L.heart(80,52,.8),
"exemplify":L=>L.bg('plain')+L.star(80,40,3)+L.text(80,90,'e.g.',14,'purple'),
"likewise":L=>L.bg('plain')+L.person(50,92,1.2,'blue','happy')+L.text(80,58,'=',22,'dark')+L.person(110,92,1.2,'blue','happy'),
"infuse":L=>L.bg('plain')+L.cup(60,88,2,'#fff',true)+`<path d="M90 30 l-14 30" stroke="#a16207" stroke-width="3"/><rect x="86" y="22" width="12" height="12" fill="#a16207"/>`+L.star(125,45,.9),
"persuasion":L=>L.bg('plain')+L.person(50,92,1.2,'orange','happy')+L.person(115,92,1.2,'blue','ok')+L.bubble(55,30,'Yes?',32)+L.check(115,32,.8),
"appoint":L=>L.bg('plain')+L.person(80,92,1.4,'navy','happy')+`<rect x="100" y="55" width="30" height="12" rx="2" fill="#fbbf24"/>`+L.text(115,64,'CMO',7)+L.star(80,22,.8),
"cross-disciplinary":L=>L.bg('plain')+L.person(35,92,1,'blue','happy')+L.person(80,92,1,'orange','happy')+L.person(125,92,1,'green','happy')+L.gear(35,30,.8)+L.text(80,32,'🎨',14)+L.text(125,32,'📊',14),
"dotted-line reporting":L=>L.bg('plain')+L.person(40,50,.8,'navy','ok')+L.person(120,50,.8,'red','ok')+L.person(80,95,.8,'teal','happy')+`<path d="M45 52 L75 68" stroke="#3a2a28" stroke-width="2.5"/><path d="M115 52 L85 68" stroke="#3a2a28" stroke-width="2" stroke-dasharray="3 3"/>`,
"brick-and-mortar":L=>L.bg('city')+`<rect x="35" y="30" width="90" height="58" fill="#b45309"/><path d="M35 40 h90 M35 50 h90 M35 60 h90 M35 70 h90 M35 80 h90" stroke="#7c2d12"/>`+`<rect x="65" y="55" width="30" height="33" fill="#cfefff"/>`,
"proliferation":L=>L.bg('plain')+L.phone(30,50,.5)+L.phone(55,35,.5)+L.phone(80,55,.5)+L.phone(105,30,.5)+L.phone(130,50,.5)+L.phone(45,85,.5)+L.phone(70,95,.5)+L.phone(95,85,.5)+L.phone(120,95,.5),
"re-envision":L=>L.bg('plain')+L.building(40,90,.9,'gray',40)+L.arrow(62,55,92,55,'purple',2.5)+L.cup(125,82,1.4,'#fff')+L.heart(125,40,.7),
"subtle":L=>L.bg('plain')+`<circle cx="55" cy="55" r="20" fill="#93c5fd"/><circle cx="105" cy="55" r="20" fill="#86b8f8"/>`+L.magnifier(130,82,.7),
"invent":L=>L.bg('plain')+L.person(50,92,1.2,'orange','happy')+L.bulb(110,40,1.6)+L.gear(120,80,.9),
"pyramid":L=>L.bg('sand')+L.pyramid(80,85,1.8)+L.sun(135,22,.8),
"obsolete":L=>L.bg('plain')+`<rect x="30" y="45" width="50" height="35" rx="3" fill="#6b7280"/><circle cx="45" cy="62" r="7" fill="#d1d5db"/><circle cx="65" cy="62" r="7" fill="#d1d5db"/>`+L.trash(115,85,1.6),
"delight":L=>L.bg('gold')+L.person(80,92,1.4,'pink','happy')+L.star(40,30,1)+L.star(120,30,1)+L.heart(80,20,.8),
"intermediary":L=>L.bg('plain')+L.building(25,90,.7,'gray',40)+L.person(80,92,1.2,'orange','happy')+L.person(135,92,1,'blue','happy')+L.arrow(42,55,62,55,'dark',2)+L.arrow(98,55,118,55,'dark',2),
"obsessed":L=>L.bg('plain')+L.person(80,92,1.3,'purple','shock')+`<circle cx="76" cy="47" r="3" fill="none" stroke="#ef4444"/><circle cx="84" cy="47" r="3" fill="none" stroke="#ef4444"/>`+L.heart(40,40,1)+L.heart(120,40,1)+L.heart(80,15,.8),
"telltale":L=>L.bg('plain')+L.magnifier(55,55,2)+`<path d="M95 80 l10 -15 l8 6 l12 -20" stroke="#ef4444" stroke-width="3" fill="none"/>`+L.flag(135,85,1,'red'),
"sin":L=>L.bg('red')+L.person(80,92,1.3,'red','angry')+`<path d="M70 41 l-4 -8 l7 5z M90 41 l4 -8 l-7 5z" fill="#b91c1c"/>`+L.cross(125,35,1),
"deficient":L=>L.bg('plain')+L.battery(80,55,2.4,.2),
"cult":L=>L.bg('plain')+L.text(80,40,'👟',30)+L.crowd(80,92,5,.75)+L.heart(40,25,.7)+L.heart(120,25,.7),
"deft":L=>L.bg('plain')+L.person(80,92,1.3,'teal','happy')+`<circle cx="55" cy="25" r="6" fill="#ef4444"/><circle cx="80" cy="15" r="6" fill="#3b82f6"/><circle cx="105" cy="25" r="6" fill="#22a565"/>`,
"spokesperson":L=>L.bg('plain')+L.person(80,92,1.4,'navy','happy')+L.mic(100,70,1.2)+L.text(130,30,'"..."',14),
"meteoric":L=>L.bg('night')+L.rocket(90,60,1.4)+`<path d="M20 95 L80 50" stroke="#fde68a" stroke-width="4" stroke-dasharray="2 4"/>`+L.star(130,20,.8),
"clamor":L=>L.bg('plain')+L.crowd(80,92,5,.85)+L.bubble(45,25,'Me!',28)+L.bubble(115,25,'Me!',28),
"swoosh":L=>L.bg('plain')+`<path d="M22 62 q-6 22 22 18 l100 -48 l-96 34 q-22 8 -26 -4z" fill="#111827"/>`+L.text(80,95,'👟',12),
"transcend":L=>L.bg('sky')+`<rect x="20" y="60" width="120" height="6" fill="#9ca3af"/>`+L.person(80,50,1,'orange','happy')+L.arrow(80,90,80,72,'green',3)+L.star(120,20,1),
"endorsement":L=>L.bg('gold')+L.person(55,92,1.3,'red','happy')+L.box(110,85,1.2)+L.star(110,40,1.3)+`<path d="M72 60 h20" stroke="#f2c9a0" stroke-width="5" stroke-linecap="round"/>`,
"smashing success":L=>L.bg('gold')+L.trophy(80,75,1.8)+L.star(40,30,1)+L.star(120,30,1)+L.text(80,95,'🎉',12),
"stumble":L=>L.bg('plain')+`<g transform="rotate(25 70 80)">${L.person(70,92,1.2,'blue','shock')}</g>`+`<rect x="90" y="82" width="20" height="8" fill="#9ca3af"/>`,
"renaissance":L=>L.bg('sky')+L.sun(80,62,2)+`<path d="M0 72 h160" stroke="#cfe9c0" stroke-width="20"/>`+L.seed(130,85,1),
"evaporate":L=>L.bg('sky')+L.sun(130,25,1.1)+`<ellipse cx="65" cy="85" rx="28" ry="5" fill="#60a5fa"/>`+`<path d="M55 70 q-4 -6 0 -12 q4 -6 0 -12 M70 70 q-4 -6 0 -12 q4 -6 0 -12" stroke="#93c5fd" stroke-width="2" fill="none"/>`,
"adherence":L=>L.bg('plain')+`<path d="M20 80 h120" stroke="#3a2a28" stroke-width="3"/>`+L.person(80,80,1.2,'green','happy')+L.doc(130,60,.7)+L.check(30,40,.8),
"steward":L=>L.bg('green')+L.person(70,92,1.3,'green','happy')+L.shield(110,55,1.6,'green')+L.seed(125,92,.7),
"unmet need":L=>L.bg('plain')+L.person(60,92,1.3,'blue','sad')+L.thought(115,35,L.text(115,41,'?',16,'red'),16)+L.puzzle(115,80,.9,'gray'),
"doughnut":L=>L.bg('plain')+`<circle cx="80" cy="55" r="28" fill="#f59e0b"/><circle cx="80" cy="55" r="22" fill="#f472b6"/><circle cx="80" cy="55" r="9" fill="#f4f1fa"/>`+`<path d="M66 44 l4 2 M90 40 l3 3 M95 60 l-3 3 M64 64 l4 -1" stroke="#fff" stroke-width="2"/>`,
"articulate":L=>L.bg('plain')+L.person(60,92,1.3,'purple','happy')+L.bubble(115,40,'1 · 2 · 3',52)+L.bulb(115,75,.7),
"cease":L=>L.bg('plain')+`<path d="M60 25 h40 l20 20 v30 l-20 20 h-40 l-20 -20 v-30z" fill="#ef4444"/>`+L.text(80,65,'STOP',14,'white'),
"inclusive":L=>L.bg('plain')+`<circle cx="80" cy="60" r="40" fill="#fce7f3" stroke="#ec4899" stroke-width="2"/>`+L.person(55,92,.9,'blue','happy','#f2c9a0')+L.person(80,92,.9,'green','happy','#8d5524')+L.person(105,92,.9,'orange','happy','#c68b59'),
"take pride in":L=>L.bg('gold')+L.person(70,92,1.3,'teal','happy')+L.star(110,45,1.3)+L.trophy(120,92,.7),
"strike a balance":L=>L.bg('plain')+L.scale(80,92,1.8,0)+L.text(42,62,'fun',9)+L.text(118,62,'work',9),
"assortment":L=>L.bg('plain')+`<path d="M30 55 h100 l-10 35 h-80z" fill="#fde68a" stroke="#3a2a28"/>`+`<circle cx="50" cy="52" r="7" fill="#ef4444"/><circle cx="68" cy="50" r="7" fill="#3b82f6"/><circle cx="86" cy="52" r="7" fill="#22a565"/><circle cx="104" cy="50" r="7" fill="#8b5cf6"/><rect x="58" y="38" width="10" height="8" fill="#fb923c"/>`,
"diversified portfolio":L=>L.bg('plain')+L.pie(55,55,1.6)+`<rect x="95" y="30" width="45" height="50" rx="3" fill="#fbbf24"/><rect x="95" y="25" width="20" height="8" rx="2" fill="#fbbf24"/>`,
"reliable":L=>L.bg('plain')+L.car(70,85,1.4,'gray')+L.shield(125,45,1.4,'green'),
"buzz":L=>L.bg('plain')+L.phone(60,85,1.3,'#1f2937','#dbeafe',L.text(0,-15,'NEW',8,'red'))+`<ellipse cx="115" cy="40" rx="9" ry="6" fill="#facc15"/><path d="M108 40 h14 M111 37 v6 M115 36 v8" stroke="#111" stroke-width="1.5"/><ellipse cx="113" cy="33" rx="5" ry="3" fill="#e0f2fe" opacity=".8"/>`+L.bubble(120,75,'OMG!',34),
"synergy":L=>L.bg('plain')+`<circle cx="62" cy="55" r="25" fill="#3b82f6" opacity=".6"/><circle cx="98" cy="55" r="25" fill="#fb923c" opacity=".6"/>`+L.star(80,55,1.2,'white'),
"draw cash from":L=>L.bg('plain')+L.shop(45,90,.9,'green','CAFÉ')+L.bill(85,40,1)+L.arrow(65,50,115,50,'green',2.5)+L.seed(130,90,1.2),
"stalwart":L=>L.bg('plain')+L.tree(80,92,2.2,'green')+L.shield(130,40,1,'blue'),
"dividend":L=>L.bg('gold')+L.pie(55,55,1.6)+L.coins(110,85,3)+L.arrow(78,55,98,70,'green',2),
"albeit":L=>L.bg('plain')+L.chart(60,85,1,'up')+L.text(125,55,'slowly',10)+`<path d="M105 70 q10 -6 20 0 q10 6 18 0" stroke="#9ca3af" stroke-width="2" fill="none"/>`+L.text(125,82,'🐢',14),
"repositioning":L=>L.bg('plain')+L.grid(80,55,1.8)+L.pin(60,62,.8,'gray')+L.arrow(64,55,95,35,'purple',2)+L.pin(100,40,.8,'red'),
"intertwined":L=>L.bg('plain')+`<path d="M20 30 q30 50 60 0 t60 0" stroke="#3b82f6" stroke-width="5" fill="none"/><path d="M20 80 q30 -50 60 0 t60 0" stroke="#fb923c" stroke-width="5" fill="none"/>`,
"complementary":L=>L.bg('plain')+L.scooter(55,88,1.3)+L.text(85,62,'+',20)+`<path d="M105 70 a14 14 0 0 1 28 0 v4 h-28z" fill="#ef4444"/>`,
"myopic":L=>L.bg('plain')+L.person(60,92,1.3,'gray','ok')+`<rect x="50" y="52" width="20" height="8" rx="3" fill="#111827" transform="translate(0 -9)"/>`+`<rect x="100" y="30" width="40" height="40" fill="#e5e7eb" opacity=".8"/>`+L.text(120,56,'?',16,'gray'),
"regulatory context":L=>L.bg('plain')+L.scale(55,90,1.3,0)+L.doc(120,85,1.3)+L.text(120,90,'LAW',7),
"initiation":L=>L.bg('plain')+L.rocket(60,88,1.5)+L.text(115,55,'3·2·1',14,'red'),
"incur":L=>L.bg('plain')+L.person(60,92,1.3,'blue','sad')+L.bill(115,40,1)+L.text(115,70,'-$',14,'red'),
"affinity":L=>L.bg('plain')+L.person(50,92,1.2,'pink','happy')+L.shop(115,90,.8,'red','LOCAL')+L.heart(82,40,1.2),
"compensation":L=>L.bg('plain')+L.person(50,92,1.2,'teal','happy')+L.moneybag(110,88,1.2)+L.arrow(95,60,70,60,'green',2),
"monetary payment":L=>L.bg('plain')+L.bill(55,55,1.6)+L.coins(115,80,3),
"market footprint":L=>L.bg('plain')+L.map(80,55,2)+`<ellipse cx="62" cy="48" rx="5" ry="7" fill="#3a2a28"/><ellipse cx="80" cy="60" rx="5" ry="7" fill="#3a2a28"/><ellipse cx="98" cy="48" rx="5" ry="7" fill="#3a2a28"/>`,
"commodity":L=>L.bg('plain')+`<path d="M30 85 q0 -22 22 -28 q22 6 22 28z" fill="#eab308"/>`+L.text(52,78,'rice',8)+L.text(110,72,'🛢️',28),
"apparel":L=>L.bg('plain')+`<path d="M50 30 l-15 10 l6 10 l8 -4 v34 h32 v-34 l8 4 l6 -10 l-15 -10 q-5 6 -15 6 q-10 0 -15 -6z" fill="#3b82f6"/>`+`<path d="M105 30 h25 l5 55 h-12 l-5 -40 l-5 40 h-12z" fill="#1e3a8a"/>`,
"entitle":L=>L.bg('plain')+L.ticket(60,55,1.6,'VIP')+L.check(120,55,1.3),
"appliance repair":L=>L.bg('room')+`<rect x="30" y="25" width="45" height="62" rx="3" fill="#e5e7eb" stroke="#3a2a28"/><circle cx="52" cy="58" r="14" fill="#bfdbfe" stroke="#3a2a28"/>`+L.person(115,92,1.2,'orange','happy')+L.gear(95,40,.7),
"medical procedure":L=>L.bg('plain')+`<rect x="25" y="65" width="80" height="10" fill="#cbd5e1"/>`+L.person(65,64,.7,'gray','ok')+L.pill(100,40,1)+L.person(125,92,1.2,'teal','ok')+`<path d="M116 52 h18 M125 43 v18" stroke="#ef4444" stroke-width="4" transform="translate(-60 -10)"/>`,
"optimal value proposition":L=>L.bg('gold')+`<path d="M80 20 l18 18 l-18 40 l-18 -40z" fill="#67e8f9" stroke="#0e7490" stroke-width="1.5"/>`+L.target(130,70,.8)+L.text(80,92,'fast · cheap · green',8),
"lease":L=>L.bg('plain')+L.scooter(50,88,1.3)+L.doc(110,80,1.3)+L.key(110,30,1)+L.text(110,95,'monthly',7),
"differentiate":L=>L.bg('plain')+`<circle cx="35" cy="55" r="12" fill="#9ca3af"/><circle cx="65" cy="55" r="12" fill="#9ca3af"/><circle cx="125" cy="55" r="12" fill="#9ca3af"/>`+L.star(95,55,1.5,'red'),
"evoke":L=>L.bg('plain')+L.person(55,92,1.3,'purple','happy')+L.thought(112,35,L.house(112,45,.4),18)+L.heart(130,75,.8),
"contest":L=>L.bg('gold')+L.camera(55,55,1.2)+L.trophy(115,75,1.3)+L.text(80,92,'#1',10,'red'),
"apprise":L=>L.bg('plain')+L.mega(50,50,1.4)+L.person(125,92,1.1,'blue','ok')+L.text(90,35,'ℹ️',18),
"come up short":L=>L.bg('plain')+`<path d="M110 90 V20" stroke="#22a565" stroke-width="3" stroke-dasharray="4 3"/>`+L.flag(110,30,1,'green')+L.arrow(25,60,85,60,'red',4)+L.cross(95,60,.8),
"comprise":L=>L.bg('plain')+`<rect x="30" y="25" width="100" height="65" rx="6" fill="#ede9fe" stroke="#8b5cf6" stroke-width="2"/>`+L.puzzle(55,50,1,'blue')+L.puzzle(80,50,1,'orange')+L.puzzle(105,50,1,'green')+L.puzzle(67,75,1,'pink')+L.puzzle(93,75,1,'teal'),
"discrete":L=>L.bg('plain')+`<rect x="20" y="40" width="25" height="25" fill="#3b82f6"/><rect x="55" y="40" width="25" height="25" fill="#fb923c"/><rect x="90" y="40" width="25" height="25" fill="#22a565"/><rect x="125" y="40" width="25" height="25" fill="#8b5cf6"/>`,
"obscure":L=>L.bg('plain')+L.text(80,62,'MESSAGE',16,'dark')+`<rect x="25" y="35" width="110" height="40" fill="#d1d5db" opacity=".85"/>`+L.cloud(70,55,1.2,'#e5e7eb'),
"map onto":L=>L.bg('plain')+`<circle cx="35" cy="30" r="7" fill="#3b82f6"/><circle cx="35" cy="55" r="7" fill="#3b82f6"/><circle cx="35" cy="80" r="7" fill="#3b82f6"/><circle cx="125" cy="30" r="7" fill="#fb923c"/><circle cx="125" cy="55" r="7" fill="#fb923c"/><circle cx="125" cy="80" r="7" fill="#fb923c"/>`+L.arrow(45,30,113,30,'gray',2)+L.arrow(45,55,113,55,'gray',2)+L.arrow(45,80,113,80,'gray',2),
"refined":L=>L.bg('plain')+`<path d="M30 70 l10 -20 l10 15 l10 -25 l10 30z" fill="#9ca3af"/>`+L.arrow(78,55,98,55,'purple',2.5)+`<path d="M115 40 l15 15 l-15 25 l-15 -25z" fill="#67e8f9" stroke="#0e7490"/>`,
"delineate":L=>L.bg('plain')+`<path d="M40 30 h80 v50 h-80z" fill="none" stroke="#3a2a28" stroke-width="2.5" stroke-dasharray="6 3"/>`+L.person(80,75,.9,'blue','happy')+`<path d="M120 80 l12 12" stroke="#a16207" stroke-width="4"/>`,
"intricately":L=>L.bg('plain')+`<path d="M30 55 q10 -30 25 0 t25 0 t25 0 t25 0 M30 55 q10 30 25 0 t25 0 t25 0 t25 0" stroke="#8b5cf6" stroke-width="2.5" fill="none"/><circle cx="80" cy="55" r="34" fill="none" stroke="#ec4899" stroke-width="1.5"/>`,
"encapsulate":L=>L.bg('plain')+L.pill(80,55,3)+L.text(80,92,'in short',9),
"lynchpin":L=>L.bg('plain')+`<rect x="20" y="58" width="120" height="8" fill="#a16207"/><circle cx="80" cy="62" r="12" fill="#6b7280"/><rect x="77" y="30" width="6" height="45" fill="#ef4444"/>`+L.star(80,25,.8),
"beacon":L=>L.bg('night')+L.water(80)+`<path d="M72 85 l4 -50 h8 l4 50z" fill="#fff"/><rect x="72" y="25" width="16" height="10" fill="#fde68a"/><path d="M88 30 L160 15 V45z M72 30 L0 15 V45z" fill="#fde68a" opacity=".45"/>`,
"traction":L=>L.bg('plain')+L.car(70,85,1.4,'green')+`<path d="M20 92 h120" stroke="#3a2a28" stroke-width="3"/>`+L.chart(130,50,.5,'up'),
"livelihood":L=>L.bg('green')+L.person(60,92,1.3,'brown','happy')+L.house(120,88,1)+L.bill(120,35,.8),
"underpin":L=>L.bg('plain')+L.house(80,60,1.5)+`<rect x="40" y="62" width="80" height="12" fill="#6b7280"/><rect x="45" y="74" width="10" height="16" fill="#9ca3af"/><rect x="105" y="74" width="10" height="16" fill="#9ca3af"/>`,
"temporal performance":L=>L.bg('plain')+L.calendar(40,55,1.3)+L.chart(110,82,1,'up'),
"in tandem":L=>L.bg('sky')+L.road()+`<circle cx="50" cy="84" r="8" fill="none" stroke="#3a2a28" stroke-width="3"/><circle cx="110" cy="84" r="8" fill="none" stroke="#3a2a28" stroke-width="3"/><path d="M50 84 L80 70 L110 84 M60 70 h45" stroke="#ef4444" stroke-width="3" fill="none"/>`+L.person(68,72,.8,'blue','happy')+L.person(96,72,.8,'orange','happy'),
"focal goal":L=>L.bg('plain')+L.target(80,55,2.2)+L.dart(30,20,78,53),
"fine-tune":L=>L.bg('plain')+`<rect x="30" y="35" width="100" height="40" rx="5" fill="#374151"/><circle cx="55" cy="55" r="9" fill="#d1d5db"/><circle cx="80" cy="55" r="9" fill="#d1d5db"/><circle cx="105" cy="55" r="9" fill="#d1d5db"/><path d="M55 55 v-8 M80 55 l6 -6 M105 55 l-6 -6" stroke="#ef4444" stroke-width="2"/>`,
"denote":L=>L.bg('plain')+L.arrow(25,55,75,55,'blue',3)+L.text(115,50,'= flow',12)+L.text(115,72,'of goods',10),
"embody":L=>L.bg('plain')+L.person(80,92,1.5,'red','happy')+L.star(80,58,.8,'white')+`<circle cx="80" cy="50" r="38" fill="none" stroke="#fde68a" stroke-width="3"/>`,
"inbound logistics":L=>L.bg('city')+L.road()+L.truck(45,90,.9)+L.arrow(80,60,105,60,'blue',2.5)+L.building(135,90,.8,'gray',45),
"procure":L=>L.bg('plain')+L.person(50,92,1.2,'navy','happy')+L.battery(110,60,1.2,1)+L.cart(110,92,.8),
"undergo":L=>L.bg('plain')+`<path d="M30 70 q50 -60 100 0" stroke="#8b5cf6" stroke-width="4" fill="none"/>`+L.arrow(120,55,130,70,'purple',4)+L.seed(30,85,.8)+L.tree(130,92,.8),
"agile":L=>L.bg('plain')+`<g transform="rotate(-15 80 60)">${L.person(80,92,1.3,'teal','happy')}</g>`+`<path d="M40 50 q10 -20 20 0" stroke="#9ca3af" stroke-width="2" fill="none"/>`+L.bolt(125,35,1),
"steer":L=>L.bg('plain')+`<circle cx="80" cy="55" r="28" fill="none" stroke="#374151" stroke-width="6"/><circle cx="80" cy="55" r="6" fill="#374151"/><path d="M80 55 L80 27 M80 55 L56 70 M80 55 L104 70" stroke="#374151" stroke-width="4"/>`,
"purchase intent":L=>L.bg('plain')+L.person(55,92,1.3,'pink','happy')+L.thought(110,35,L.cart(113,45,.6),18),
"share of shelf space":L=>L.bg('room')+`<rect x="20" y="30" width="120" height="50" fill="#fff" stroke="#3a2a28"/><rect x="22" y="34" width="70" height="42" fill="#fecaca"/>`+L.text(57,60,'60%',14,'red')+`<rect x="94" y="34" width="44" height="42" fill="#e5e7eb"/>`,
"impending":L=>L.bg('plain')+L.rain(110,30,1.3)+L.person(55,92,1.2,'blue','shock')+L.bolt(110,60,1),
"vigilant":L=>L.bg('night')+L.eye(80,40,2)+L.shield(80,85,1,'blue'),
"counteract":L=>L.bg('plain')+L.arrow(20,55,72,55,'red',5)+L.arrow(140,55,88,55,'blue',5)+L.shield(80,55,.9,'blue'),
"agility":L=>L.bg('grass')+`<path d="M30 60 q20 -30 40 0 q20 30 40 0 q20 -30 40 0" stroke="#9ca3af" stroke-width="2" stroke-dasharray="4 3" fill="none"/>`+L.text(130,58,'🐆',20),
"prerequisite":L=>L.bg('plain')+L.key(45,55,2)+L.arrow(70,55,95,55,'dark',2)+L.lock(120,62,1.4,true),
"viability":L=>L.bg('plain')+L.seed(55,85,1.3)+L.check(110,45,1.5),
"devise":L=>L.bg('plain')+L.person(50,92,1.2,'navy','ok')+L.doc(110,82,1.4)+L.bulb(110,25,.8),
"delineation":L=>L.bg('plain')+L.doc(80,90,2.4,6),
"pertinent":L=>L.bg('plain')+L.doc(55,80,1.3)+L.target(115,50,1.2)+L.arrow(70,60,100,52,'green',2),
"elucidate":L=>L.bg('plain')+L.bulb(80,40,1.8)+L.book(80,92,1.2),
"breed":L=>L.bg('plain')+`<ellipse cx="55" cy="68" rx="20" ry="12" fill="#a16207"/><circle cx="72" cy="55" r="9" fill="#a16207"/><ellipse cx="110" cy="70" rx="16" ry="10" fill="#e5e7eb" stroke="#3a2a28"/><circle cx="124" cy="60" r="8" fill="#e5e7eb" stroke="#3a2a28"/>`,
"tweak":L=>L.bg('plain')+L.gear(80,55,2.4)+`<path d="M110 80 l14 -14" stroke="#6b7280" stroke-width="5" stroke-linecap="round"/>`,
"inherent":L=>L.bg('plain')+`<circle cx="80" cy="55" r="30" fill="#fde68a" stroke="#a16207" stroke-width="2"/>`+L.bolt(80,55,1.2,'red'),
"explicitly":L=>L.bg('plain')+L.doc(80,90,2,0)+L.text(80,48,'RULE',10,'red')+L.text(80,64,'NO PHONES',8),
"augment":L=>L.bg('plain')+L.box(55,80,1.2)+L.text(85,62,'+',22,'green')+L.shield(120,55,1.2,'green'),
"retailer consolidation":L=>L.bg('city')+L.shop(25,92,.5,'gray','')+L.shop(55,92,.5,'gray','')+L.shop(25,60,.5,'gray','')+L.arrow(75,60,100,60,'dark',2)+L.building(130,92,1.1,'red',55),
"discern":L=>L.bg('plain')+L.magnifier(60,50,2)+L.eye(125,40,.9),
"soundness":L=>L.bg('plain')+L.house(80,85,2,'teal')+L.check(130,35,1),
"impartial":L=>L.bg('plain')+L.scale(80,92,1.8,0)+L.person(80,70,.6,'gray','ok'),
"preclude":L=>L.bg('plain')+L.person(45,92,1.2,'blue','ok')+`<rect x="80" y="40" width="10" height="50" fill="#ef4444"/>`+L.no(120,60,1),
"ubiquity":L=>L.bg('plain')+L.globe(80,55,2)+L.phone(40,40,.5)+L.phone(120,40,.5)+L.phone(40,85,.5)+L.phone(120,85,.5),
"cut":L=>L.bg('plain')+L.pie(70,55,2)+`<path d="M115 30 l-30 30" stroke="#6b7280" stroke-width="3"/><circle cx="118" cy="27" r="5" fill="none" stroke="#6b7280" stroke-width="2.5"/>`,
"resonate":L=>L.bg('plain')+L.bell(55,55,1.8)+`<path d="M85 45 q8 10 0 20 M95 38 q14 17 0 34" stroke="#facc15" stroke-width="3" fill="none"/>`+L.heart(125,55,1),
"peculiar":L=>L.bg('plain')+`<circle cx="45" cy="55" r="12" fill="#3b82f6"/><circle cx="80" cy="55" r="12" fill="#3b82f6"/><path d="M115 43 l12 12 l-12 12 l-12 -12z" fill="#ec4899"/>`+L.text(115,85,'?',14,'purple'),
"commuter":L=>L.bg('city')+L.road()+L.person(60,88,1.2,'navy','ok')+`<rect x="68" y="62" width="10" height="12" rx="2" fill="#374151"/>`+L.clock(120,35,1),
"refugee":L=>L.bg('plain')+L.person(60,92,1.2,'gray','sad')+L.person(85,92,.8,'orange','sad')+`<rect x="100" y="70" width="22" height="18" rx="3" fill="#a16207"/>`+L.arrow(25,40,135,40,'gray',2),
"dispatching technology":L=>L.bg('city')+L.map(80,55,1.8)+L.car(55,62,.5,'yellow')+L.car(110,45,.5,'yellow')+L.wifi(80,22,1),
};

Object.assign(SCENES,{
"fiction":L=>L.bg('plain')+L.book(55,80,1.6,'purple')+`<path d="M95 70 q10 -40 30 -45 q-5 20 10 25 q-20 0 -20 20z" fill="#f9a8d4"/>`+L.star(130,30,.8)+L.text(110,92,'not true',9,'gray'),
"gaffe":L=>L.bg('plain')+L.person(60,92,1.3,'red','shock')+L.bubble(110,30,'Oops!',40,'#fee2e2')+L.mic(100,75,1),
"spur":L=>L.bg('sky')+L.road()+L.scooter(70,88,1.3)+`<path d="M20 62 h30 M15 72 h35" stroke="#9ca3af" stroke-width="3" stroke-linecap="round"/>`+L.chart(130,55,.6,'up'),
"daring gambit":L=>L.bg('plain')+`<rect x="30" y="40" width="60" height="45" fill="#fff" stroke="#3a2a28"/><path d="M30 55 h60 M30 70 h60 M45 40 v45 M60 40 v45 M75 40 v45" stroke="#d1d5db"/>`+`<path d="M60 38 l-6 12 h12z M60 25 a5 5 0 1 1 0 .1" fill="#3a2a28"/>`+L.bolt(118,45,1.4,'red'),
"champion":L=>L.bg('gold')+L.person(70,92,1.3,'red','happy')+L.flag(100,62,1.2,'green')+L.mega(125,45,.8),
"syndicated research":L=>L.bg('plain')+L.doc(80,60,1.2)+L.arrow(92,50,120,30,'blue',2)+L.arrow(95,58,125,58,'blue',2)+L.arrow(92,66,120,86,'blue',2)+L.building(135,40,.35,'gray',40)+L.building(140,70,.35,'gray',40)+L.building(135,100,.35,'gray',40),
"chamber of commerce":L=>L.bg('city')+L.building(80,90,1.3,'#9ca3af',55)+`<path d="M55 35 L80 22 L105 35z" fill="#6b7280"/>`+L.hands(80,92,.6),
"Census Bureau":L=>L.bg('plain')+L.doc(45,80,1.3)+L.crowd(115,92,4,.65)+L.text(45,92,'1,2,3…',8),
"bursting":L=>L.bg('plain')+L.box(80,88,2.2)+`<path d="M55 40 l-10 -10 M80 32 v-14 M105 40 l10 -10" stroke="#ef4444" stroke-width="3"/>`+L.doc(60,30,.5)+L.doc(100,28,.5),
"superstore":L=>L.bg('city')+L.shop(80,90,2,'blue','SUPERSTORE')+L.cart(140,92,.6),
"ascertain":L=>L.bg('plain')+L.magnifier(60,50,2)+L.check(120,50,1.3),
"underlying":L=>L.bg('sea')+L.water(45)+L.ice(80,48,1.2)+`<path d="M50 50 l30 40 l30 -40z" fill="#bfe3f7" opacity=".9"/>`+L.text(80,80,'?',14,'blue'),
"causal":L=>L.bg('plain')+L.tag(40,55,1.2,'↓$','yellow')+L.arrow(62,55,98,55,'red',3)+L.chart(125,78,.6,'up'),
"suppose":L=>L.bg('plain')+L.person(55,92,1.3,'purple','ok')+L.thought(112,35,L.text(112,40,'what if?',8),18),
"ethnographic research":L=>L.bg('city')+L.person(40,92,1.1,'teal','ok')+L.eye(40,25,.6)+L.crowd(115,92,3,.8)+`<path d="M60 40 l40 20" stroke="#9ca3af" stroke-dasharray="3 3"/>`,
"unobtrusively":L=>L.bg('plain')+L.tree(35,92,1.4)+L.person(55,92,.9,'gray','ok')+L.text(70,40,'🤫',14)+L.cart(120,92,.8)+L.person(120,80,.8,'pink','happy'),
"anthropology":L=>L.bg('sand')+L.globe(55,50,1.4)+L.crowd(115,92,3,.7)+L.book(115,40,.8),
"embark on":L=>L.bg('sea')+L.water(75)+L.ship(80,82,1.3,'teal')+L.flag(130,60,.8,'green'),
"sagging sales":L=>L.bg('plain')+L.chart(70,85,1.3,'down','red')+L.shop(135,90,.5,'gray',''),
"nationwide":L=>L.bg('plain')+`<path d="M70 10 q14 8 10 22 q-6 12 6 22 q14 10 6 24 q-8 12 -14 20 q-4 -10 -10 -14 q4 -14 -4 -24 q-8 -12 2 -26 q2 -14 4 -24z" fill="#86efac" stroke="#15803d"/>`+L.pin(78,28,.6)+L.pin(70,55,.6)+L.pin(82,82,.6),
"tagline":L=>L.bg('plain')+L.tag(80,55,2.4,'','pink')+L.text(72,60,'Ride free!',10,'white'),
"clinician":L=>L.bg('plain')+L.person(70,92,1.4,'#ffffff','happy')+`<path d="M62 66 q8 10 16 0" stroke="#111827" stroke-width="2" fill="none"/>`+`<path d="M110 40 h18 M119 31 v18" stroke="#ef4444" stroke-width="5"/>`,
"propel":L=>L.bg('sky')+L.rocket(80,85,1.6)+L.arrow(80,98,80,85,'orange',2)+L.star(125,25,.8),
"broker":L=>L.bg('plain')+L.person(35,92,1,'blue','ok')+L.person(80,92,1.2,'navy','happy')+L.person(125,92,1,'orange','ok')+L.hands(80,40,.6),
"convene":L=>L.bg('room')+`<ellipse cx="80" cy="75" rx="45" ry="12" fill="#a16207"/>`+L.person(40,72,.8,'blue','happy')+L.person(65,66,.8,'red','happy')+L.person(95,66,.8,'green','happy')+L.person(120,72,.8,'orange','happy'),
"probe":L=>L.bg('plain')+L.person(45,92,1.2,'purple','ok')+L.bubble(85,30,'Why?',32)+L.person(125,92,1.1,'teal','ok')+L.magnifier(120,30,.6),
"contrived":L=>L.bg('plain')+`<rect x="30" y="25" width="100" height="60" fill="#fff" stroke="#3a2a28" stroke-dasharray="4 3"/>`+L.person(80,82,1,'pink','happy')+`<path d="M70 30 l20 0" stroke="#9ca3af"/>`+L.text(130,20,'🎭',14),
"omnibus survey":L=>L.bg('plain')+L.doc(80,85,2)+L.building(25,92,.4,'red',40)+L.building(135,92,.4,'blue',40)+L.building(25,55,.4,'green',40)+L.building(135,55,.4,'orange',40),
"mound":L=>L.bg('plain')+`<path d="M30 90 q50 -80 100 0z" fill="#fde68a" stroke="#a16207"/>`+L.doc(70,60,.5)+L.doc(90,52,.5)+L.doc(80,75,.5),
"extraneous factors":L=>L.bg('plain')+`<rect x="55" y="35" width="50" height="45" rx="6" fill="#ede9fe" stroke="#8b5cf6" stroke-width="2"/>`+L.text(80,62,'TEST',10,'purple')+L.rain(25,25,.6)+L.sun(140,25,.7)+L.calendar(30,80,.6)+L.no(130,75,.6),
"wrist":L=>L.bg('plain')+`<path d="M20 70 h70 q15 0 20 -10 l25 -10 q8 -2 6 6 l-20 14 q-10 8 -30 8 h-71z" fill="#f2c9a0" stroke="#3a2a28"/>`+L.watch(85,82,1),
"dichotomous":L=>L.bg('plain')+L.check(55,55,1.8)+L.cross(105,55,1.8)+L.text(80,92,'yes / no',10),
"gauge":L=>L.bg('plain')+`<path d="M35 80 a45 45 0 0 1 90 0" stroke="#e5e7eb" stroke-width="12" fill="none"/><path d="M35 80 a45 45 0 0 1 70 -35" stroke="#22a565" stroke-width="12" fill="none"/>`+`<path d="M80 80 L105 50" stroke="#3a2a28" stroke-width="3"/><circle cx="80" cy="80" r="5" fill="#3a2a28"/>`,
"cue":L=>L.bg('plain')+L.tag(50,55,1.4,'$$$','yellow')+L.arrow(75,55,100,55,'dark',2)+L.star(125,55,1.3),
"error-prone":L=>L.bg('plain')+L.doc(60,85,1.8)+L.cross(55,35,.7)+L.cross(75,55,.7)+L.text(125,60,'⚠️',22),
"versatile":L=>L.bg('plain')+`<rect x="45" y="40" width="70" height="40" rx="6" fill="#ef4444"/>`+L.gear(60,40,.6)+L.key(85,32,.8)+L.hammer(110,40,.8)+L.text(80,95,'many uses',8),
"intercept interview":L=>L.bg('city')+L.shop(30,90,.6,'orange','MALL')+L.person(80,92,1.1,'teal','happy')+L.mic(95,70,.8)+L.person(125,92,1.1,'pink','ok'),
"data mining":L=>L.bg('plain')+L.hammer(50,55,1.4)+`<rect x="75" y="40" width="60" height="45" fill="#374151" rx="4"/>`+L.text(105,60,'0101',9,'#22c55e')+L.star(105,75,.6),
"dispersion":L=>L.bg('plain')+`<circle cx="80" cy="55" r="3" fill="#3b82f6"/>`+[[30,30],[50,70],[110,35],[130,75],[70,25],[95,85],[40,50],[120,55]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4" fill="#3b82f6"/>`).join('')+L.arrow(80,55,30,30,'gray',1)+L.arrow(80,55,130,75,'gray',1),
"goodwill":L=>L.bg('gold')+L.person(50,92,1.2,'blue','happy')+L.person(110,92,1.2,'green','happy')+L.heart(80,40,1.3),
"predisposed":L=>L.bg('plain')+L.person(60,92,1.3,'pink','happy')+L.heart(105,40,1)+L.arrow(80,60,110,40,'pink',2),
"rigorously":L=>L.bg('plain')+L.doc(55,85,1.6)+L.check(45,40,.5)+L.check(45,55,.5)+L.check(45,70,.5)+L.magnifier(120,55,1.2),
"inclination":L=>L.bg('plain')+`<path d="M20 85 L140 40" stroke="#8b5cf6" stroke-width="5"/>`+L.person(70,70,.9,'teal','happy')+L.heart(130,30,.7),
"infinity":L=>L.bg('night')+L.text(80,72,'∞',60,'white')+L.star(30,25,.6)+L.star(130,20,.6),
"impractical":L=>L.bg('plain')+L.crowd(70,92,6,.55)+L.doc(130,80,.8)+L.cross(130,40,1),
"coincide":L=>L.bg('plain')+L.clock(55,55,1.6)+L.text(80,60,'=',20)+L.calendar(110,60,1.3),
"synthesis":L=>L.bg('plain')+L.doc(30,60,.7)+L.doc(30,95,.7)+L.mic(60,35,.8)+L.arrow(55,60,85,60,'purple',2)+L.book(120,70,1.4),
"aggregate data":L=>L.bg('plain')+L.person(25,40,.5,'blue','ok')+L.person(25,70,.5,'red','ok')+L.person(25,100,.5,'green','ok')+L.arrow(45,55,85,55,'gray',2)+L.chart(120,82,.9,'up'),
"offset the risks":L=>L.bg('plain')+L.scale(80,92,1.6,0)+L.bolt(42,58,.8,'red')+L.shield(118,58,.8,'green'),
"obfuscate":L=>L.bg('plain')+L.text(80,62,'KEY POINT',14)+L.cloud(60,55,1.3,'#d1d5db')+L.cloud(105,62,1.2,'#e5e7eb'),
"granular analysis":L=>L.bg('plain')+L.grid(60,55,1.6)+L.magnifier(110,55,1.4)+`<rect x="54" y="50" width="12" height="12" fill="#fde68a"/>`,
"roll out":L=>L.bg('city')+L.road()+`<rect x="20" y="75" width="100" height="10" fill="#ef4444"/>`+L.scooter(130,88,1)+L.scooter(60,72,.6)+L.flag(30,70,.8,'green'),
"put in the time":L=>L.bg('plain')+L.person(55,92,1.2,'navy','ok')+L.laptop(100,85,.9)+L.clock(130,30,1),
"beset":L=>L.bg('plain')+L.person(80,92,1.2,'gray','sad')+L.rain(80,20,1)+L.bolt(40,50,1)+L.bolt(125,50,1),
"predecessor":L=>L.bg('plain')+L.phone(50,80,1,'#9ca3af')+L.arrow(70,60,95,60,'dark',2)+L.phone(120,85,1.4,'#1f2937','#bbf7d0')+L.text(50,95,'old',8)+L.text(120,97,'new',8),
"sought-after":L=>L.bg('gold')+L.crowd(80,92,5,.7)+`<path d="M70 30 h20 l5 12 h-30z" fill="#111827"/>`+L.star(80,20,.8),
"churn out":L=>L.bg('plain')+`<rect x="20" y="40" width="40" height="45" fill="#6b7280"/>`+L.smoke(30,40,.5)+`<path d="M60 75 H150" stroke="#3a2a28" stroke-width="3"/>`+L.box(80,72,.6)+L.box(105,72,.6)+L.box(130,72,.6),
"gratification":L=>L.bg('gold')+L.person(70,92,1.3,'pink','happy')+L.box(115,85,.9,'#f472b6')+L.star(115,40,.9),
"revive":L=>L.bg('green')+`<path d="M40 85 q-2 -20 -12 -30" stroke="#a16207" stroke-width="3" fill="none"/><path d="M28 55 l-4 -8" stroke="#a16207" stroke-width="3"/>`+L.arrow(60,60,90,60,'green',2.5)+L.seed(120,85,1.8),
"rekindle":L=>L.bg('night')+`<rect x="70" y="60" width="20" height="30" fill="#fff"/>`+L.fire(80,58,.9)+L.heart(120,40,1),
"surpass":L=>L.bg('plain')+`<path d="M110 90 V20" stroke="#9ca3af" stroke-width="2" stroke-dasharray="4 3"/>`+L.chart(70,85,1.2,'up')+L.star(130,30,1),
"carve out":L=>L.bg('plain')+`<path d="M20 90 L50 40 L80 90z M60 90 L95 30 L130 90z" fill="#9ca3af"/>`+`<rect x="85" y="55" width="18" height="18" fill="#22a565"/>`+L.flag(94,55,.6,'red'),
"ease of use":L=>L.bg('plain')+L.phone(65,88,1.6,'#1f2937','#dbeafe',L.text(0,-14,'1 tap',7))+`<circle cx="85" cy="60" r="6" fill="#f2c9a0" stroke="#3a2a28"/>`+L.check(125,40,1),
"corresponding costs":L=>L.bg('plain')+L.star(45,50,1.3)+L.text(80,56,'↔',20)+L.tag(115,50,1.2,'$','yellow'),
"prevailing choice":L=>L.bg('city')+L.road()+[30,55,80,105,130].map(x=>L.scooter(x,88,.7,'red')).join('')+L.trophy(80,45,.9),
"attribute":L=>L.bg('plain')+L.box(50,85,1.4)+L.tag(110,35,.9,'$','yellow')+L.tag(110,60,.9,'★','pink')+L.tag(110,85,.9,'⚡','teal'),
"diverge":L=>L.bg('plain')+`<path d="M20 55 H70 L130 25 M70 55 L130 85" stroke="#3b82f6" stroke-width="5" fill="none"/>`+L.arrow(120,30,135,22,'blue',4)+L.arrow(120,80,135,88,'blue',4),
"instill":L=>L.bg('plain')+L.person(60,92,1.3,'blue','happy')+L.shield(105,40,1.1,'green')+L.arrow(95,50,75,55,'green',2),
"appeal":L=>L.bg('plain')+`<path d="M30 40 v20 a14 14 0 0 0 28 0 v-20 h-8 v20 a6 6 0 0 1 -12 0 v-20z" fill="#ef4444"/>`+L.heart(80,50,1)+L.person(125,92,1.1,'pink','happy'),
"accessories":L=>L.bg('plain')+L.scooter(50,88,1.3)+`<path d="M100 60 a14 14 0 0 1 28 0 v4 h-28z" fill="#ef4444"/>`+L.phone(135,95,.5),
"unobtainable":L=>L.bg('plain')+L.person(45,92,1.2,'blue','sad')+`<rect x="95" y="15" width="30" height="20" fill="#fbbf24"/>`+L.crown(110,15,.7)+`<path d="M60 45 l40 -15" stroke="#9ca3af" stroke-dasharray="3 3"/>`,
"convey":L=>L.bg('plain')+L.shop(45,90,.8,'teal','BRAND')+L.env(95,45,1)+L.arrow(70,50,82,47,'dark',2)+L.person(135,92,1,'pink','happy'),
"points of parity":L=>L.bg('plain')+L.scooter(45,80,1,'teal')+L.text(80,62,'=',22)+L.scooter(115,80,1,'red')+L.check(45,30,.6)+L.check(115,30,.6),
"financial payoff":L=>L.bg('gold')+L.target(50,55,1.3)+L.arrow(68,55,92,55,'green',2)+L.moneybag(120,82,1.1),
"enablement":L=>L.bg('plain')+L.person(55,92,1.2,'teal','happy')+L.laptop(110,85,.9)+L.gear(125,30,.7)+L.bolt(95,30,.8),
"sleek":L=>L.bg('plain')+`<path d="M25 70 q20 -25 70 -25 q30 0 45 25z" fill="#111827"/>`+`<path d="M40 60 q30 -12 60 -10" stroke="#9ca3af" stroke-width="2" fill="none"/>`+L.star(125,30,.7,'white'),
"biodegradable":L=>L.bg('green')+L.box(55,85,1.2,'#d6a86a')+L.arrow(78,70,98,70,'green',2)+L.seed(120,88,1.4),
"common denominator":L=>L.bg('plain')+L.crowd(80,92,4,.8)+L.shield(80,30,1,'green'),
"exemplar":L=>L.bg('gold')+L.car(80,85,1.6,'blue')+L.star(80,30,1.2)+L.text(130,55,'#1',12,'red'),
"straddle":L=>L.bg('plain')+`<rect x="15" y="40" width="55" height="50" fill="#bfdbfe"/><rect x="90" y="40" width="55" height="50" fill="#fed7aa"/>`+L.person(80,92,1.3,'purple','happy'),
"extra burden":L=>L.bg('plain')+L.person(70,92,1.2,'gray','sad')+L.box(70,45,1)+L.box(70,25,.8),
"overlay":L=>L.bg('plain')+L.map(80,60,1.6)+`<rect x="50" y="40" width="60" height="35" fill="#8b5cf6" opacity=".35"/>`,
"leverageable":L=>L.bg('plain')+`<path d="M20 80 L140 50" stroke="#a16207" stroke-width="5"/><path d="M60 82 l10 -15 l10 15z" fill="#3a2a28"/>`+L.box(130,48,.8)+L.arrow(30,60,30,78,'red',2),
"intuitive":L=>L.bg('plain')+L.phone(60,88,1.5)+L.bulb(115,45,1.4),
"in lieu of":L=>L.bg('plain')+L.bill(45,55,1.2)+L.arrow(68,55,92,55,'dark',2)+`<rect x="102" y="38" width="34" height="34" fill="#fff" stroke="#3a2a28"/><rect x="106" y="42" width="8" height="8" fill="#3a2a28"/><rect x="124" y="42" width="8" height="8" fill="#3a2a28"/><rect x="106" y="60" width="8" height="8" fill="#3a2a28"/>`,
"thermostat":L=>L.bg('room')+`<circle cx="80" cy="50" r="26" fill="#111827"/><circle cx="80" cy="50" r="20" fill="#1f2937" stroke="#fb923c" stroke-width="3"/>`+L.text(80,56,'22°',14,'#fb923c'),
"noteworthy":L=>L.bg('plain')+L.doc(60,85,1.5)+L.star(105,40,1.3)+L.eye(120,75,.7),
"cereal":L=>L.bg('room')+`<path d="M40 70 q40 30 80 0z" fill="#fff" stroke="#3a2a28"/>`+[50,62,74,86,98,110].map((x,i)=>`<circle cx="${x}" cy="${70-(i%2)*3}" r="4" fill="#f59e0b"/>`).join(''),
"non-prescription":L=>L.bg('plain')+L.pill(50,55,1.6)+L.cart(110,88,.9)+L.no(110,40,.6),
"pain relief":L=>L.bg('plain')+L.person(65,92,1.3,'teal','happy')+L.pill(115,45,1.2)+L.heart(115,80,.6),
"proclaim":L=>L.bg('plain')+L.person(55,92,1.3,'red','happy')+L.mega(95,55,1.2)+L.text(130,35,'#1!',12,'red'),
"presumably":L=>L.bg('plain')+L.person(60,92,1.3,'purple','ok')+L.thought(112,35,L.text(112,40,'probably',7),18),
"stake out":L=>L.bg('grass')+L.flag(80,85,1.8,'red')+`<path d="M30 90 h100" stroke="#a16207" stroke-width="2" stroke-dasharray="5 4"/>`,
"reassure":L=>L.bg('plain')+L.person(50,92,1.2,'green','happy')+L.person(110,92,1.2,'blue','ok')+L.bubble(80,30,'Don\'t worry',56),
"durability":L=>L.bg('plain')+L.shield(55,55,1.8,'blue')+L.hourglass(115,55,1.2),
"baked desserts":L=>L.bg('room')+`<path d="M35 75 h40 l-6 -20 h-28z" fill="#f59e0b"/><path d="M33 55 h44 q0 -12 -22 -12 q-22 0 -22 12z" fill="#f9a8d4"/><circle cx="110" cy="65" r="20" fill="#d97706"/><path d="M92 65 h36 M110 47 v36" stroke="#fde68a" stroke-width="2"/>`,
"wisdom":L=>L.bg('night')+`<ellipse cx="80" cy="60" rx="20" ry="24" fill="#a16207"/><circle cx="72" cy="52" r="7" fill="#fff"/><circle cx="88" cy="52" r="7" fill="#fff"/><circle cx="72" cy="52" r="3" fill="#111"/><circle cx="88" cy="52" r="3" fill="#111"/><path d="M77 60 l3 5 l3 -5z" fill="#f59e0b"/>`+L.book(80,92,.8),
"waterproof":L=>L.bg('sky')+L.rain(80,20,1)+L.shield(80,65,1.6,'blue'),
"biannual":L=>L.bg('plain')+L.calendar(50,55,1.3)+L.calendar(110,55,1.3)+L.text(80,95,'twice a year',8),
"metaphor":L=>L.bg('plain')+L.scooter(45,80,1.2)+L.text(80,60,'=',20)+L.person(120,92,1,'orange','happy')+L.heart(120,30,.7),
"unfold":L=>L.bg('plain')+`<rect x="20" y="35" width="30" height="40" fill="#fde68a" stroke="#3a2a28"/><rect x="55" y="35" width="30" height="40" fill="#fed7aa" stroke="#3a2a28"/><rect x="90" y="35" width="30" height="40" fill="#fecaca" stroke="#3a2a28"/>`+L.arrow(120,55,145,55,'dark',2),
"ritual":L=>L.bg('sky')+L.sun(30,25,.9)+L.cup(70,85,1.4)+L.scooter(120,88,1),
"deodorant":L=>L.bg('plain')+`<rect x="65" y="30" width="30" height="58" rx="8" fill="#3b82f6"/><rect x="68" y="22" width="24" height="12" rx="4" fill="#1e3a8a"/>`+`<path d="M105 40 q10 -5 15 2 M108 52 q10 -5 15 2" stroke="#93c5fd" stroke-width="2" fill="none"/>`,
"grooming brand":L=>L.bg('plain')+`<path d="M45 30 v40 M35 30 h20" stroke="#6b7280" stroke-width="5"/>`+`<rect x="85" y="35" width="30" height="50" rx="5" fill="#1e3a8a"/>`+L.text(100,62,'MEN',7,'white'),
"geek":L=>L.bg('plain')+L.person(65,92,1.3,'teal','happy')+`<circle cx="61" cy="46" r="4" fill="none" stroke="#111" stroke-width="1.5"/><circle cx="69" cy="46" r="4" fill="none" stroke="#111" stroke-width="1.5"/>`+L.laptop(115,85,.9),
"nerd":L=>L.bg('plain')+L.person(65,92,1.3,'orange','happy')+`<circle cx="61" cy="46" r="4" fill="none" stroke="#111" stroke-width="1.5"/><circle cx="69" cy="46" r="4" fill="none" stroke="#111" stroke-width="1.5"/>`+L.book(115,60,1)+L.book(115,80,1,'red'),
"masculinity":L=>L.bg('plain')+L.person(80,92,1.5,'navy','happy','#c68b59')+L.text(125,40,'💪',18),
"candid":L=>L.bg('plain')+L.person(55,92,1.3,'green','ok')+L.bubble(105,32,'Honestly…',52),
"harsh":L=>L.bg('snow')+L.person(80,92,1.3,'red','angry')+L.snow(30,30,1.2)+L.snow(130,30,1.2)+L.bubble(80,22,'Terrible!',50,'#fee2e2'),
"thought-provoking":L=>L.bg('plain')+L.person(60,92,1.3,'purple','ok')+L.thought(112,35,L.bulb(112,38,.8),18)+L.bolt(140,70,.7),
"unconventional":L=>L.bg('plain')+`<circle cx="35" cy="55" r="10" fill="#9ca3af"/><circle cx="60" cy="55" r="10" fill="#9ca3af"/><circle cx="85" cy="55" r="10" fill="#9ca3af"/>`+L.star(122,55,1.6,'pink'),
"provocative":L=>L.bg('red')+L.mega(60,50,1.6)+L.fire(115,75,1.2)+L.text(115,30,'!!',16,'red'),
"astronaut":L=>L.bg('night')+`<circle cx="125" cy="80" r="30" fill="#e5e7eb"/>`+L.person(70,80,1.3,'#ffffff','happy')+`<circle cx="70" cy="34" r="11" fill="none" stroke="#93c5fd" stroke-width="3"/>`+L.star(30,20,.6)+L.star(140,20,.5),
"extraordinary":L=>L.bg('gold')+L.star(80,50,3)+L.star(35,30,.8)+L.star(125,30,.8)+L.text(80,95,'WOW',12,'red'),
});

const DSC={
"confrontation":L=>L.bg('room')+L.person(50,92,1.3,'blue','angry')+L.person(110,92,1.3,'pink','angry')+L.bolt(80,40,1.3),
"fierce battle":L=>L.bg('red')+L.person(45,92,1.2,'blue','angry')+L.person(115,92,1.2,'pink','angry')+L.fire(80,60,1.4)+L.sword(80,40,.8),
"workplace bullying":L=>L.bg('room')+L.person(50,92,1.4,'dark','angry')+L.person(115,95,.9,'teal','sad')+`<path d="M66 58 l30 6" stroke="#f2c9a0" stroke-width="5" stroke-linecap="round"/>`,
"firsthand":L=>L.bg('plain')+L.person(50,92,1.3,'pink','shock')+L.eye(50,20,.6)+`<circle cx="115" cy="70" r="16" fill="#f59e0b"/><circle cx="115" cy="70" r="6" fill="#f4f1fa"/>`+`<path d="M60 35 l40 25" stroke="#9ca3af" stroke-dasharray="3 3"/>`,
"paralyzes":L=>L.bg('room')+L.person(40,92,1,'blue','shock')+L.person(80,92,1,'pink','shock')+L.person(120,92,1,'teal','shock')+L.snow(40,25,1)+L.snow(80,25,1)+L.snow(120,25,1),
"dysfunctional":L=>L.bg('room')+`<rect x="45" y="35" width="45" height="50" rx="4" fill="#6b7280"/><rect x="55" y="45" width="25" height="15" fill="#111827"/>`+L.cup(67,92,.6,'#fff',false)+L.smoke(100,40,.6)+L.cross(120,30,.8),
"simultaneous":L=>L.bg('room')+L.clock(50,40,1.2)+L.clock(110,40,1.2)+L.crowd(50,95,2,.6)+L.crowd(110,95,2,.6),
"compromise":L=>L.bg('plain')+`<circle cx="80" cy="60" r="22" fill="#f59e0b"/><circle cx="80" cy="60" r="8" fill="#f4f1fa"/><path d="M80 36 v48" stroke="#f4f1fa" stroke-width="3"/>`+L.person(30,92,.9,'blue','happy')+L.person(130,92,.9,'pink','happy'),
"mutually exclusive":L=>L.bg('plain')+`<circle cx="50" cy="55" r="24" fill="#93c5fd"/><circle cx="110" cy="55" r="24" fill="#f9a8d4"/>`+L.no(80,55,.7),
"unions":L=>L.bg('room')+L.crowd(45,92,3,.7)+L.crowd(115,92,3,.7)+L.flag(30,50,.9,'orange')+L.flag(130,50,.9,'pink'),
"acronym":L=>L.bg('plain')+L.text(80,50,'D.O.N.U.T.',20,'purple')+L.text(80,78,'= Dept Of Nobody…',9,'gray'),
"friction":L=>L.bg('plain')+`<rect x="30" y="50" width="50" height="20" fill="#93c5fd"/><rect x="80" y="50" width="50" height="20" fill="#f9a8d4"/>`+L.fire(80,48,.9)+L.arrow(25,80,70,80,'blue',2)+L.arrow(135,80,90,80,'pink',2),
"disruptive":L=>L.bg('room')+L.person(60,92,1.2,'gray','angry')+L.mega(100,50,1.2)+L.text(130,30,'!!!',14,'red'),
"overhaul":L=>L.bg('plain')+L.doc(50,82,1.4)+L.arrow(70,55,95,55,'purple',2.5)+L.gear(120,50,1.3)+L.text(50,95,'old rules',7),
"wrestling with":L=>L.bg('plain')+L.person(60,92,1.3,'orange','sad')+L.thought(112,35,L.text(112,40,'? !',12,'purple'),17),
"intrapersonal conflict":L=>L.bg('plain')+L.person(80,92,1.4,'orange','sad')+L.thought(40,30,L.text(40,35,'yes',8,'green'),13)+L.thought(120,30,L.text(120,35,'no',8,'red'),13),
"violence":L=>L.bg('red')+L.text(80,62,'💥',40)+L.no(130,30,.7),
"outright violence":L=>L.bg('red')+L.person(50,92,1.2,'blue','angry')+`<rect x="70" y="58" width="22" height="10" rx="2" fill="#6b7280"/>`+L.doc(120,85,1)+L.text(115,40,'STAPLE!',9,'red'),
"fluctuations":L=>L.bg('plain')+`<path d="M15 55 q15 -35 30 0 t30 0 t30 0 t30 0" stroke="#8b5cf6" stroke-width="4" fill="none"/>`+L.text(30,20,'😀',12)+L.text(60,92,'😡',12)+L.text(100,20,'😀',12),
"robust":L=>L.bg('plain')+L.crowd(80,92,4,.8)+L.shield(80,35,1.3,'green'),
"hinders":L=>L.bg('room')+`<rect x="25" y="20" width="110" height="45" fill="#fff" stroke="#3a2a28"/>`+L.text(80,40,'CONFLICT',10,'red')+L.text(80,56,'HINDERS WORK',9)+`<rect x="70" y="72" width="20" height="22" fill="#ef4444"/>`+L.person(40,95,.7,'blue','sad'),
"morale":L=>L.bg('plain')+L.battery(80,40,1.6,.15)+L.crowd(80,95,4,.7),
"demeaned":L=>L.bg('plain')+L.person(80,92,1.3,'blue','sad')+`<rect x="62" y="58" width="20" height="10" fill="#facc15"/>`+L.text(72,66,'DONUT COP',4)+L.person(30,92,.8,'red','happy')+L.person(130,92,.8,'green','happy'),
"defeated":L=>L.bg('plain')+L.person(80,92,1.3,'pink','sad')+L.flag(115,88,1.2,'white')+L.text(80,28,'2 – 14',12,'red'),
"massacre":L=>L.bg('plain')+`<rect x="30" y="35" width="40" height="55" fill="#22a565"/><rect x="90" y="80" width="40" height="10" fill="#ef4444"/>`+L.text(50,30,'14',12,'green')+L.text(110,75,'2',12,'red')+`<path d="M110 70 v-12 q-6 -10 0 -14 q6 4 0 14" stroke="#22a565" fill="#86efac"/>`,
"subtracted from":L=>L.bg('plain')+L.clock(55,55,1.6)+L.text(105,62,'– 30 min',14,'red'),
"expediting":L=>L.bg('plain')+L.phone(50,85,1.2)+L.text(50,58,'ORDER',6)+L.arrow(70,55,100,55,'green',2.5)+L.text(125,62,'⏩',22),
"transit":L=>L.bg('city')+L.road()+L.truck(70,88,1.1)+L.flag(130,70,.8,'pink')+L.crowd(130,92,2,.5),
"expedited":L=>L.bg('city')+L.road()+L.truck(80,88,1)+`<path d="M20 65 h25 M15 75 h30" stroke="#9ca3af" stroke-width="3"/>`+L.cross(130,40,1),
"reliance":L=>L.bg('city')+L.shop(55,90,.9,'pink','BAKERY')+L.chain(105,60,1.2)+L.person(135,92,.9,'navy','sad'),
"hazardous":L=>L.bg('plain')+`<path d="M80 18 L120 85 H40z" fill="#facc15" stroke="#3a2a28" stroke-width="2"/>`+L.text(80,75,'!',30,'dark'),
"suppressing":L=>L.bg('plain')+`<rect x="55" y="45" width="50" height="45" fill="#fde68a" stroke="#3a2a28"/>`+`<rect x="50" y="38" width="60" height="8" fill="#a16207"/>`+L.person(80,40,.8,'navy','angry')+L.fire(80,70,.6),
"middle-ground":L=>L.bg('plain')+L.person(25,92,.9,'blue','ok')+L.person(135,92,.9,'pink','ok')+`<circle cx="80" cy="65" r="16" fill="#f59e0b"/><circle cx="80" cy="65" r="6" fill="#f4f1fa"/>`+L.text(80,35,'1 each',10),
"perpetually":L=>L.bg('plain')+L.person(60,92,1.2,'blue','ok')+`<circle cx="105" cy="55" r="12" fill="#f59e0b"/><circle cx="105" cy="55" r="4" fill="#f4f1fa"/>`+L.text(125,35,'∞',20,'purple'),
"trivial":L=>L.bg('plain')+L.text(80,60,'small stuff',12,'gray')+`<circle cx="80" cy="78" r="4" fill="#f59e0b"/>`+L.magnifier(120,40,.8),
"exhibiting":L=>L.bg('plain')+L.person(80,92,1.3,'blue','angry')+L.text(45,40,'😤',16)+`<path d="M110 30 q5 -6 10 0 q5 6 10 0" stroke="#ef4444" stroke-width="2" fill="none"/>`,
"contention":L=>L.bg('plain')+L.person(40,92,1,'blue','angry')+L.person(120,92,1,'pink','angry')+L.person(80,95,.8,'teal','shock')+L.bubble(40,25,'Guilty!',36)+L.bubble(120,25,'Forgive!',40),
"sparingly":L=>L.bg('plain')+L.bottle(55,88,1.3,'orange','HUMOR')+L.drop(110,50,.9,'orange')+L.text(110,85,'just a bit',8),
"unites":L=>L.bg('green')+L.person(55,92,1.2,'blue','happy')+L.person(105,92,1.2,'pink','happy')+`<path d="M68 60 h24" stroke="#f2c9a0" stroke-width="5" stroke-linecap="round"/>`+L.heart(80,35,1),
"common enemy":L=>L.bg('plain')+L.crowd(45,92,3,.7)+L.arrow(75,55,100,45,'red',2.5)+`<rect x="105" y="25" width="40" height="30" rx="4" fill="#fbbf24"/>`+L.grid(125,40,.5),
"mitigated":L=>L.bg('plain')+L.fire(55,75,1.6)+L.arrow(80,55,100,55,'blue',2.5)+L.fire(125,80,.6),
"side by side":L=>L.bg('plain')+L.person(65,92,1.3,'blue','happy')+L.person(95,92,1.3,'pink','happy')+L.doc(80,35,.7),
"antagonists":L=>L.bg('plain')+L.person(45,92,1.2,'blue','angry')+L.person(115,92,1.2,'pink','angry')+L.text(80,50,'VS',18,'red'),
"originate from":L=>L.bg('plain')+L.seed(40,85,1.4)+L.arrow(60,70,95,70,'dark',2)+L.fire(125,85,1.2),
"incompatible goals":L=>L.bg('plain')+L.arrow(80,55,25,55,'blue',4)+L.arrow(80,55,135,55,'pink',4)+L.flag(20,85,.8,'blue')+L.flag(140,85,.8,'pink'),
"sealed envelope":L=>L.bg('plain')+L.env(80,55,2.2,'#fff7ed',true),
"grievance":L=>L.bg('plain')+L.person(50,92,1.2,'blue','angry')+L.doc(105,85,1.4)+L.text(105,40,'COMPLAINT',7,'red'),
"the third-party arbitrator":L=>L.bg('room')+L.person(40,92,.9,'blue','ok')+L.person(80,92,1.2,'gray','ok')+L.hammer(98,55,.8)+L.person(125,92,.9,'orange','ok'),
"impose":L=>L.bg('plain')+L.person(50,92,1.3,'orange','angry')+L.doc(105,75,1.2)+L.arrow(90,30,105,45,'red',3),
"mediation":L=>L.bg('room')+L.person(35,92,1,'blue','ok')+L.person(80,92,1.1,'green','happy')+L.person(125,92,1,'orange','ok')+L.bubble(80,25,'Let\'s talk',48),
"mediator":L=>L.bg('plain')+L.person(80,92,1.4,'green','happy')+L.arrow(60,60,30,60,'gray',2)+L.arrow(100,60,130,60,'gray',2),
"arbitration":L=>L.bg('room')+L.hammer(60,60,1.6)+L.doc(115,80,1.2)+L.text(115,90,'FINAL',7,'red'),
"stance":L=>L.bg('plain')+L.person(80,92,1.5,'orange','angry')+L.no(125,40,.7),
"adversarial":L=>L.bg('plain')+L.person(45,92,1.2,'blue','angry')+L.person(115,92,1.2,'orange','angry')+L.arrow(60,55,95,55,'red',2.5)+L.arrow(100,62,65,62,'red',2.5),
"scout":L=>L.bg('room')+L.person(45,92,1.1,'blue','ok')+`<path d="M52 52 h14" stroke="#3a2a28" stroke-width="4"/>`+`<rect x="95" y="50" width="40" height="30" rx="4" fill="#fbbf24"/>`+L.star(115,35,.8),
"reciprocity":L=>L.bg('plain')+L.cup(45,85,1.2)+L.arrow(65,50,95,50,'green',2)+L.arrow(95,65,65,65,'green',2)+L.grid(118,65,.7),
"prospect's":L=>L.bg('plain')+L.person(50,92,1.2,'pink','ok')+L.magnifier(85,50,1)+L.person(125,92,1.2,'gray','ok'),
"with nothing left to lose":L=>L.bg('plain')+L.person(70,92,1.3,'blue','angry')+L.moneybag(115,88,.8)+L.text(115,50,'$0',14,'red')+L.arrow(40,30,70,30,'green',2),
"fallen through":L=>L.bg('plain')+L.doc(80,55,1.4)+`<path d="M60 30 L100 80" stroke="#ef4444" stroke-width="4"/>`+`<path d="M55 90 h50" stroke="#3a2a28" stroke-width="2" stroke-dasharray="6 4"/>`,
"savviest":L=>L.bg('gold')+L.person(80,92,1.4,'teal','happy')+L.bulb(115,35,1)+L.star(45,35,1),
"rigidity":L=>L.bg('plain')+`<rect x="70" y="20" width="20" height="70" fill="#9ca3af"/>`+L.person(120,92,1,'teal','happy')+`<path d="M30 90 q10 -40 0 -70" stroke="#22a565" stroke-width="4" fill="none"/>`,
"allays":L=>L.bg('plain')+L.person(50,92,1.2,'teal','happy')+L.person(110,92,1.2,'orange','ok')+L.heart(80,40,.9)+L.text(110,35,'😌',14),
"bogged down":L=>L.bg('plain')+`<path d="M10 80 q70 -20 140 0 v20 h-140z" fill="#a16207"/>`+L.person(60,95,1,'blue','sad')+L.person(100,95,1,'orange','sad'),
"union-management":L=>L.bg('room')+L.crowd(40,92,2,.8)+L.text(80,60,'↔',20)+L.person(125,92,1,'navy','ok')+L.tie(125,60,.5),
"disputes":L=>L.bg('plain')+L.person(50,92,1.2,'blue','angry')+L.person(110,92,1.2,'orange','angry')+L.bubble(50,25,'No!',28)+L.bubble(110,25,'Yes!',30),
"bargaining":L=>L.bg('plain')+L.person(45,92,1.2,'pink','ok')+L.person(115,92,1.2,'orange','ok')+L.tag(80,40,1,'$?','yellow'),
"concessions":L=>L.bg('plain')+L.person(45,92,1.1,'blue','ok')+L.person(115,92,1.1,'orange','ok')+L.cup(80,50,.8)+L.arrow(60,40,100,40,'green',2),
"opponent":L=>L.bg('plain')+L.person(45,92,1.2,'blue','ok')+L.text(80,55,'VS',16,'red')+L.person(115,92,1.2,'orange','angry'),
"desperate":L=>L.bg('plain')+L.person(80,92,1.4,'orange','shock')+`<path d="M45 30 q-4 6 0 10 M115 30 q4 6 0 10" stroke="#60a5fa" stroke-width="2"/>`+L.text(80,20,'Please!',10),
"coined":L=>L.bg('plain')+L.person(55,92,1.2,'teal','happy')+L.bubble(108,35,'waffle diplomacy',70)+L.bulb(130,75,.6),
"groom him for future positions":L=>L.bg('plain')+L.person(45,92,1.2,'navy','happy')+L.person(105,92,1,'teal','happy')+L.stairs(130,92,.6)+L.star(140,30,.7),
"prestigious":L=>L.bg('gold')+L.person(80,92,1.3,'teal','happy')+L.crown(80,40,.9)+`<rect x="60" y="66" width="40" height="8" fill="#fbbf24"/>`+L.text(80,72,'CBO',6),
"concede":L=>L.bg('plain')+L.person(80,92,1.3,'orange','sad')+L.flag(110,88,1.2,'white')+`<rect x="30" y="50" width="25" height="20" rx="3" fill="#fbbf24"/>`,
"whereby":L=>L.bg('plain')+L.doc(55,85,1.5)+L.text(55,48,'DEAL',8)+L.arrow(75,55,95,55,'dark',2)+L.cup(120,70,1),
"attribution":L=>L.bg('plain')+L.person(50,92,1.2,'blue','angry')+L.arrow(66,50,100,50,'red',2.5)+L.person(120,92,1.2,'pink','shock')+L.text(85,35,'her fault!',8,'red'),
"reinterpretation":L=>L.bg('plain')+L.doc(45,80,1.2)+L.arrow(65,55,95,55,'purple',2)+L.thought(120,40,L.text(120,45,'new view',7),18),
"perpetuate":L=>L.bg('room')+L.person(40,92,.9,'blue','ok')+L.person(80,92,.9,'red','ok')+L.person(120,92,.9,'green','ok')+L.bubble(60,30,'psst…',30)+L.bubble(100,30,'psst…',30),
"focal object":L=>L.bg('room')+`<rect x="55" y="55" width="50" height="25" fill="#f9a8d4" stroke="#3a2a28"/>`+L.target(80,30,.8)+`<circle cx="80" cy="67" r="30" fill="none" stroke="#fbbf24" stroke-width="3" stroke-dasharray="4 3"/>`,
"neat":L=>L.bg('plain')+L.box(80,85,1.6,'#93c5fd')+`<path d="M60 52 h40" stroke="#ef4444" stroke-width="3"/>`+L.check(125,35,.8),
"testimony":L=>L.bg('room')+L.person(80,92,1.3,'green','ok')+L.mic(105,70,.9)+L.bubble(110,28,'I saw…',38),
"witness":L=>L.bg('room')+L.person(60,92,1.3,'gray','shock')+L.eye(110,40,1)+`<circle cx="120" cy="80" r="10" fill="#f59e0b"/>`,
"extrapolate":L=>L.bg('plain')+L.chart(55,85,1,'up')+`<path d="M80 45 l55 -25" stroke="#8b5cf6" stroke-width="3" stroke-dasharray="5 4"/>`+L.text(140,20,'?',14,'purple'),
"flat-out":L=>L.bg('plain')+L.person(70,92,1.3,'teal','angry')+L.bubble(115,30,'NO!',32,'#fee2e2')+L.cross(115,70,.8),
"glancing":L=>L.bg('plain')+L.person(50,92,1.2,'pink','ok')+`<path d="M60 40 L105 60" stroke="#9ca3af" stroke-dasharray="3 3"/>`+L.box(115,80,1,'#f9a8d4'),
"stimuli":L=>L.bg('plain')+L.brain(80,50,1.6)+L.bell(30,35,.8)+L.eye(130,35,.6)+L.bolt(30,80,.7)+L.text(130,85,'♪',16,'purple'),
"conducting":L=>L.bg('room')+L.person(50,92,1.2,'navy','ok')+L.magnifier(75,50,.7)+L.doc(120,80,1),
"to an outside observer":L=>L.bg('plain')+`<rect x="70" y="30" width="80" height="60" fill="#fde68a" stroke="#3a2a28"/>`+L.crowd(110,88,3,.6)+L.person(30,92,1.1,'gray','ok')+L.eye(30,25,.5),
"amateurs":L=>L.bg('plain')+L.person(55,92,1.2,'navy','shock')+L.magnifier(85,55,.8)+L.text(120,45,'L-plate',8)+`<rect x="108" y="55" width="24" height="24" fill="#fff" stroke="#ef4444" stroke-width="2"/>`+L.text(120,73,'L',16,'red'),
"enlists":L=>L.bg('plain')+L.person(45,92,1.2,'navy','happy')+L.person(110,92,1.3,'dark','ok')+`<path d="M60 60 h35" stroke="#f2c9a0" stroke-width="5" stroke-linecap="round"/>`+L.shield(110,35,.6),
"draw upon":L=>L.bg('plain')+L.person(55,92,1.3,'dark','happy')+L.book(110,80,1)+L.book(110,62,1,'red')+L.book(110,44,1,'green')+L.text(110,25,'20 yrs',9),
"conscientious":L=>L.bg('plain')+L.person(55,92,1.3,'dark','ok')+L.doc(110,82,1.2)+L.check(100,40,.6)+L.check(122,40,.6),
"impulsive":L=>L.bg('plain')+L.person(50,92,1.3,'blue','angry')+L.bolt(85,40,1)+`<rect x="100" y="40" width="30" height="50" rx="3" fill="#ef4444"/>`+L.text(115,60,'SNACK',6,'white'),
"immersion":L=>L.bg('sea')+L.water(45)+L.person(80,80,1.2,'dark','ok')+L.magnifier(110,55,.7),
"dilemma":L=>L.bg('plain')+L.person(80,95,1.1,'dark','shock')+L.camera(35,40,1)+L.heart(125,40,1)+L.text(80,35,'?',18,'purple'),
"life-or-death decisions":L=>L.bg('red')+L.fire(50,80,1.4)+L.person(110,92,1.2,'red','shock')+L.heart(110,30,.8),
"rescue operators":L=>L.bg('plain')+`<path d="M20 90 l10 -20 l15 8 l10 -15 l20 12 l10 -8 l15 23z" fill="#9ca3af"/>`+L.person(110,92,1.2,'orange','ok')+`<path d="M98 50 q12 -10 24 0z" fill="#facc15"/>`,
"novices":L=>L.bg('plain')+L.person(60,92,1.2,'teal','shock')+L.doc(105,85,1.2,6)+L.text(105,40,'step 1, 2, 3',8),
"high-stakes outcomes":L=>L.bg('plain')+L.scale(80,92,1.6,-15)+L.heart(42,62,.8)+L.text(118,45,'!',16,'red'),
"emerged":L=>L.bg('plain')+L.cup(70,85,1.6)+`<path d="M60 70 q8 -6 16 0" stroke="#ef4444" stroke-width="4" fill="none"/>`+L.magnifier(120,50,1),
"gourmet jam":L=>L.bg('plain')+`<rect x="60" y="40" width="40" height="45" rx="6" fill="#ef4444"/><rect x="58" y="33" width="44" height="10" rx="3" fill="#fbbf24"/>`+L.text(80,68,'🍓',14),
"ironically":L=>L.bg('plain')+L.person(80,92,1.3,'navy','shock')+L.magnifier(110,55,.7)+`<path d="M70 62 q8 6 16 0" stroke="#ef4444" stroke-width="3" fill="none"/>`+L.text(40,35,'🙃',18),
"attest":L=>L.bg('plain')+L.person(55,92,1.2,'green','happy')+L.doc(110,82,1.2)+L.check(110,45,.8),
"urges":L=>L.bg('plain')+L.person(55,92,1.3,'navy','shock')+L.thought(112,35,`<circle cx="112" cy="35" r="8" fill="#f59e0b"/><circle cx="112" cy="35" r="3" fill="#fff"/>`,16)+L.clock(130,85,.6),
"perceptual biases":L=>L.bg('plain')+L.person(60,92,1.3,'navy','ok')+`<rect x="48" y="44" width="24" height="7" rx="2" fill="#ef4444" opacity=".7"/>`+L.crowd(120,92,2,.7)+L.text(120,35,'??',12,'red'),
"deviate from":L=>L.bg('plain')+`<path d="M20 60 H80" stroke="#3b82f6" stroke-width="4"/><path d="M80 60 L130 30" stroke="#ef4444" stroke-width="4" stroke-dasharray="5 4"/>`+L.arrow(120,35,135,26,'red',3),
"the sake of another":L=>L.bg('plain')+L.person(50,92,1.2,'navy','happy')+`<circle cx="80" cy="60" r="12" fill="#f59e0b"/><circle cx="80" cy="60" r="4" fill="#fff"/>`+L.person(120,92,1.1,'teal','happy')+L.heart(100,30,.8),
"exhaustive":L=>L.bg('room')+L.magnifier(40,40,1)+L.magnifier(80,60,1)+L.magnifier(120,40,1)+L.check(130,80,.7),
"outset":L=>L.bg('plain')+L.flag(40,85,1.6,'green')+`<path d="M45 85 H140" stroke="#3a2a28" stroke-width="2" stroke-dasharray="5 4"/>`+L.text(95,60,'START',12,'green'),
"surcharge":L=>L.bg('plain')+`<circle cx="50" cy="60" r="20" fill="#f59e0b"/><circle cx="50" cy="60" r="7" fill="#fff"/>`+L.text(85,66,'+',20)+L.coin(115,60,1.4),
"correlation":L=>L.bg('plain')+L.grid(80,55,1.6)+[[55,70],[70,62],[85,52],[100,44],[110,36]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.5" fill="#ef4444"/>`).join('')+`<path d="M50 74 L115 32" stroke="#3b82f6" stroke-width="2"/>`,
"temporal order":L=>L.bg('plain')+L.text(40,60,'1',22,'blue')+L.arrow(55,55,85,55,'dark',2)+L.text(105,60,'2',22,'orange')+L.clock(140,30,.6),
"ruling out":L=>L.bg('plain')+L.doc(55,85,1.6,4)+`<path d="M40 60 h30 M40 70 h30" stroke="#ef4444" stroke-width="3"/>`+L.cross(115,50,1.2),
"the brink of bankruptcy":L=>L.bg('plain')+`<path d="M10 60 H95 V100" fill="none" stroke="#3a2a28" stroke-width="3"/><rect x="10" y="60" width="85" height="40" fill="#9ca3af"/>`+L.moneybag(85,58,.7)+L.text(125,85,'↓',20,'red'),
"touted":L=>L.bg('plain')+L.mega(55,50,1.4)+`<rect x="95" y="40" width="40" height="40" rx="4" fill="#fbbf24"/>`+L.grid(115,60,.5)+L.star(115,25,.8),
"provoking":L=>L.bg('plain')+L.person(60,92,1.3,'teal','happy')+L.bulb(110,40,1.3)+L.bolt(135,70,.7),
"exceptional work ethic":L=>L.bg('gold')+L.person(60,92,1.2,'teal','happy')+L.laptop(105,85,.8)+L.star(110,35,1)+L.trophy(140,92,.5),
"tempted":L=>L.bg('plain')+L.person(55,92,1.3,'navy','ok')+L.heart(100,40,.6)+`<circle cx="115" cy="60" r="12" fill="#f59e0b"/><circle cx="115" cy="60" r="4" fill="#fff"/>`+L.text(130,30,'😈',14),
"falls apart":L=>L.bg('plain')+L.puzzle(50,40,1,'blue')+L.puzzle(95,30,1,'orange')+L.puzzle(70,80,1,'green')+L.puzzle(125,75,1,'purple')+L.text(80,58,'💥',16),
"incurring":L=>L.bg('plain')+L.person(55,92,1.2,'blue','sad')+L.bill(105,40,.8)+L.bill(115,55,.8)+L.bill(125,70,.8),
"sunk":L=>L.bg('sea')+L.water(40)+L.coins(80,85,3)+`<circle cx="70" cy="55" r="3" fill="#fff" opacity=".7"/><circle cx="90" cy="48" r="2" fill="#fff" opacity=".7"/>`,
"fallacy":L=>L.bg('plain')+L.brain(55,50,1.3)+L.cross(115,50,1.4)+L.text(80,92,'wrong logic',9,'red'),
"auto accidents":L=>L.bg('city')+L.road()+L.car(55,88,1,'red')+`<g transform="rotate(-20 110 80)">${L.car(110,88,1,'blue')}</g>`+L.text(82,55,'💥',18),
"coroner":L=>L.bg('plain')+L.person(80,92,1.3,'#ffffff','ok')+L.doc(120,85,1)+L.magnifier(40,50,.8),
"declared":L=>L.bg('plain')+L.person(60,92,1.3,'blue','happy')+L.mega(95,50,1)+L.doc(130,82,.8),
"hindsight bias":L=>L.bg('plain')+L.crowd(70,92,4,.75)+L.bubble(80,25,'I knew it!',48)+L.arrow(140,60,120,60,'gray',2),
"anchoring":L=>L.bg('sea')+L.water(55)+`<path d="M80 30 v40 M70 38 h20 M62 62 q18 22 36 0" stroke="#374151" stroke-width="4" fill="none"/>`+L.tag(80,20,.8,'$5','yellow'),
"cognitive biases":L=>L.bg('plain')+L.brain(80,50,1.8)+L.scale(80,95,.6,15),
"flawed":L=>L.bg('plain')+L.doc(80,88,2,4)+`<path d="M60 40 l10 15 l-6 8 l12 14" stroke="#ef4444" stroke-width="3" fill="none"/>`,
"backlash":L=>L.bg('plain')+L.crowd(80,92,5,.7)+L.bubble(45,30,'No!',28,'#fee2e2')+L.bubble(115,30,'Boo!',30,'#fee2e2'),
"cracks":L=>L.bg('plain')+`<rect x="30" y="25" width="100" height="65" fill="#e5e7eb" stroke="#3a2a28"/><path d="M70 25 l-8 20 l12 10 l-10 18 l8 17" stroke="#3a2a28" stroke-width="2.5" fill="none"/>`,
"narrative":L=>L.bg('plain')+L.book(80,75,2)+L.crowd(80,40,3,.4),
"enact":L=>L.bg('plain')+L.doc(60,85,1.6)+L.check(100,45,1)+`<rect x="110" y="65" width="25" height="12" fill="#ef4444"/>`+L.text(122,74,'OK',7,'white'),
"grappling":L=>L.bg('plain')+L.person(55,92,1.2,'blue','sad')+L.person(105,92,1.2,'pink','sad')+L.gear(80,30,1),
"self-censorship":L=>L.bg('plain')+L.person(70,92,1.4,'pink','ok')+`<rect x="58" y="52" width="24" height="7" fill="#111827"/>`+L.thought(118,35,L.text(118,40,'bad coffee',6),18),
"attribute":L=>L.bg('gold')+L.crowd(60,92,3,.8)+L.arrow(85,55,110,55,'dark',2)+L.trophy(130,75,.9)+L.text(60,30,'us!',10),
};

const RSC={
"overbearing behavior":L=>L.bg('room')+L.person(55,95,1.6,'navy','angry')+L.person(120,95,.8,'orange','sad')+L.person(140,95,.8,'teal','sad')+L.mega(85,45,.9),
"momentum":L=>L.bg('sky')+L.road()+L.scooter(80,85,1.2,'teal')+`<path d="M20 60 h30 M15 70 h35 M25 80 h25" stroke="#9ca3af" stroke-width="3" stroke-linecap="round"/>`+L.arrow(110,40,145,40,'green',3),
"reluctant":L=>L.bg('sky')+L.person(50,92,1.2,'orange','sad')+L.arrow(70,60,55,60,'gray',2)+`<rect x="100" y="45" width="40" height="30" rx="5" fill="#fbbf24"/>`+L.text(120,64,'RETREAT',7)+L.text(80,30,'...ugh',10,'gray'),
"deemed":L=>L.bg('plain')+L.doc(55,80,1.5)+`<rect x="40" y="38" width="32" height="12" fill="none" stroke="#ef4444" stroke-width="2" transform="rotate(-12 56 44)"/>`+L.text(56,47,'MANDATORY',6,'red')+L.person(120,92,1.1,'navy','ok'),
"feuds":L=>L.bg('red')+L.person(45,92,1.2,'navy','angry')+L.person(115,92,1.2,'purple','angry')+L.bolt(80,45,1)+L.calendar(80,20,.6),
"predated":L=>L.bg('plain')+L.text(40,30,'2010',12,'purple')+L.text(120,30,'2020',12,'gray')+L.arrow(55,26,105,26,'gray',2)+L.bolt(40,60,.8)+L.building(120,90,.8,'gray',35),
"adversaries":L=>L.bg('plain')+L.person(45,92,1.2,'navy','angry')+L.text(80,60,'VS',14,'red')+L.person(115,92,1.2,'purple','angry'),
"defeat":L=>L.bg('night')+L.person(70,92,1.3,'navy','sad')+L.mic(110,80,1)+L.flag(130,88,1,'white'),
"obligation":L=>L.bg('room')+L.person(60,92,1.3,'orange','happy')+L.chain(110,60,1.2)+L.doc(130,88,.8),
"risk-averse":L=>L.bg('plain')+L.person(60,92,1.2,'orange','shock')+L.shield(30,55,1,'blue')+`<path d="M95 90 h50 v-6 h-50z" fill="#9ca3af"/>`+L.text(120,70,'⚠',22,'red'),
"stereotypes":L=>L.bg('plain')+L.crowd(80,95,5,.7)+L.tag(40,30,1,'all X',`yellow`)+L.tag(120,30,1,'all Y','pink'),
"leniency":L=>L.bg('room')+L.person(50,92,1.2,'navy','happy')+L.person(115,92,1,'orange','sad')+L.heart(80,40,.9)+L.scale(80,70,.5,0),
"trickle down into":L=>L.bg('plain')+L.drop(80,20,1)+L.drop(80,42,.8)+L.drop(80,62,.6)+`<path d="M80 30 v6 M80 52 v6" stroke="#60a5fa" stroke-width="2"/>`+L.crowd(80,98,4,.5),
"integrity":L=>L.bg('plain')+L.person(80,92,1.4,'orange','happy')+L.shield(80,30,1,'green')+L.check(80,30,.5,'white'),
"moral":L=>L.bg('plain')+L.scale(80,70,1.3,0)+L.check(50,35,.8)+L.cross(110,35,.8),
"publish":L=>L.bg('plain')+L.laptop(70,80,1.3)+L.arrow(95,55,125,35,'green',2.5)+L.globe(135,30,.8),
"desire (desirable)":L=>L.bg('room')+L.person(50,92,1.2,'orange','sad')+L.thought(115,35,`<rect x="102" y="30" width="26" height="12" fill="#fbbf24"/>`+L.text(115,39,'EXIT',7),20),
"prominent":L=>L.bg('room')+`<rect x="15" y="12" width="130" height="28" fill="#ef4444"/>`+L.text(80,31,'COMMUNICATE BETTER!',10,'white')+L.crowd(80,95,5,.6),
"accompanied":L=>L.bg('room')+`<rect x="20" y="20" width="60" height="40" fill="#fff" stroke="#3a2a28"/>`+L.chart(50,55,.6,'up')+L.person(115,92,1.1,'purple','happy')+L.text(100,15,'+',14,'purple'),
"premise":L=>L.bg('plain')+`<rect x="40" y="75" width="80" height="14" fill="#8b5cf6"/>`+L.text(80,86,'BASIC IDEA',8,'white')+`<rect x="55" y="55" width="50" height="18" fill="#c4b5fd"/><rect x="68" y="38" width="24" height="15" fill="#ddd6fe"/>`,
"compelling":L=>L.bg('room')+L.person(45,92,1.2,'purple','happy')+L.bubble(55,35,'So true!',40)+L.person(115,92,1,'orange','shock')+L.bulb(115,30,.8),
"explicitly":L=>L.bg('plain')+L.person(45,92,1.2,'purple','ok')+L.bubble(110,40,'50% = STRESS',62,'#fff',9),
"migraines":L=>L.bg('red')+L.person(80,95,1.5,'orange','sad')+L.bolt(60,30,.7,'red')+L.bolt(100,30,.7,'red'),
"contagious":L=>L.bg('plain')+L.person(30,92,.9,'gray','sad')+L.person(80,92,.9,'gray','sad')+L.person(130,92,.9,'orange','ok')+L.virus(55,40,.8)+L.virus(105,40,.8),
"chronically":L=>L.bg('plain')+L.calendar(45,55,1.2)+L.person(115,92,1.1,'orange','sad')+L.text(115,35,'zzz',10,'gray')+L.text(45,90,'every day',8,'gray'),
"compensate":L=>L.bg('room')+L.clock(40,45,1)+L.text(80,52,'→',16)+L.cup(120,72,1.4,'#fff',true),
"discrepancy":L=>L.bg('plain')+L.doc(45,75,1.3)+L.doc(115,75,1.3)+L.text(45,30,'8:00',10,'green')+L.text(115,30,'6:00',10,'red')+L.text(80,55,'≠',18,'red'),
"institute":L=>L.bg('room')+L.person(45,92,1.1,'purple','ok')+`<rect x="80" y="25" width="65" height="40" fill="#fff" stroke="#3a2a28"/>`+L.text(112,43,'NEW RULE:',8)+L.text(112,57,'no jargon',8,'red'),
"jargon":L=>L.bg('plain')+L.person(40,92,1.1,'navy','ok')+L.bubble(105,35,'synergize KPIs!',70)+L.person(125,95,.8,'orange','shock')+L.text(140,62,'?',14,'purple'),
"perception (cognitive)":L=>L.bg('plain')+L.eye(50,45,1.2)+L.text(80,52,'+',14)+L.brain(115,50,1),
"drained":L=>L.bg('plain')+L.person(60,95,1.3,'orange','sad')+L.battery(120,50,1.2,.08,'red'),
"pre-occupied":L=>L.bg('room')+L.person(50,92,1.2,'orange','sad')+L.thought(115,35,L.env(115,38,.7),20),
"diverted":L=>L.bg('plain')+L.person(45,92,1.1,'orange','ok')+`<path d="M60 55 q30 0 40 -25" stroke="#8b5cf6" stroke-width="2.5" fill="none" stroke-dasharray="4 3"/>`+L.star(115,25,1)+L.doc(120,85,.8),
"retention":L=>L.bg('room')+L.building(60,95,1,'gray',55)+L.crowd(60,95,3,.5)+L.lock(120,60,1.1),
"deliberately":L=>L.bg('plain')+L.person(70,92,1.3,'purple','ok')+L.target(125,45,.8)+L.check(125,15,.5),
"disregarding":L=>L.bg('room')+L.person(45,92,1.1,'orange','ok')+L.bubble(55,40,'Question?',46)+L.person(120,92,1.1,'purple','ok')+L.no(120,25,.6),
"justify":L=>L.bg('plain')+L.person(45,92,1.1,'purple','ok')+L.scale(115,70,1,-.15)+L.check(115,25,.6),
"rationalizing":L=>L.bg('plain')+L.person(45,92,1.1,'purple','happy')+L.thought(110,35,L.text(110,40,'because…',8,'purple'),22)+L.clock(130,80,.6),
"affiliation":L=>L.bg('plain')+L.nodes(80,50,1.4)+L.person(130,92,.8,'orange','happy'),
"referent":L=>L.bg('plain')+L.person(45,92,1,'orange','ok')+L.arrow(62,50,98,40,'gold',2.5)+L.person(120,92,1.2,'navy','happy')+L.star(120,22,.8),
"distaste":L=>L.bg('plain')+L.person(55,92,1.3,'teal','angry')+L.text(110,45,'🤢',24)+L.doc(125,88,.7),
"instrumentality":L=>L.bg('plain')+L.person(35,92,.9,'gray','ok')+L.gear(80,50,1.1)+L.arrow(95,50,120,50,'gray',2)+L.target(135,50,.7),
"mortgage":L=>L.bg('sky')+L.house(55,90,1.2,'orange')+L.calendar(110,35,.8)+L.text(120,85,'30 yrs',10,'navy'),
"devoted":L=>L.bg('plain')+L.person(55,92,1.2,'green','happy')+L.heart(85,40,1)+L.house(125,90,.8,'orange'),
"subordinates":L=>L.bg('plain')+L.person(80,60,1,'navy','ok')+L.person(40,98,.7,'teal','ok')+L.person(80,98,.7,'orange','ok')+L.person(120,98,.7,'green','ok')+`<path d="M80 62 V70 M40 70 H120 M40 70v-1 M120 70v-1" stroke="#3a2a28" stroke-width="1"/>`,
"discretionary":L=>L.bg('plain')+L.person(45,92,1.1,'orange','happy')+L.signpost(115,90,1,'A','B'),
"accumulate":L=>L.bg('plain')+[0,1,2,3,4,5].map(i=>`<rect x="${40+(i%3)*28}" y="${30+Math.floor(i/3)*28}" width="22" height="22" fill="${['#fde68a','#fbcfe8','#bfdbfe'][i%3]}" transform="rotate(${i*7-15} ${51+(i%3)*28} ${41+Math.floor(i/3)*28})"/>`).join('')+L.text(80,95,'17 sticky notes',8),
"accelerate":L=>L.bg('sky')+L.road()+L.car(80,84,1.2,'red')+`<path d="M20 62 h30 M15 72 h35" stroke="#9ca3af" stroke-width="3"/>`+L.text(130,40,'⏩',20),
"counterproductive":L=>L.bg('plain')+L.person(40,92,1,'orange','sad')+L.arrow(60,40,120,40,'green',2.5)+L.arrow(120,65,60,65,'red',2.5),
"contemporary":L=>L.bg('room')+`<rect x="40" y="20" width="80" height="55" fill="#fff" stroke="#3a2a28" stroke-width="3"/><circle cx="65" cy="45" r="12" fill="#ef4444"/><rect x="80" y="35" width="25" height="30" fill="#3b82f6"/><path d="M50 65 l60 -40" stroke="#facc15" stroke-width="4"/>`+L.text(80,92,'MODERN ART',8),
"recipients":L=>L.bg('room')+L.person(35,92,1,'orange','happy')+L.box(80,70,1)+L.arrow(95,60,115,60,'green',2)+L.person(130,92,1,'purple','shock'),
"beholder (observers)":L=>L.bg('room')+`<rect x="30" y="20" width="50" height="40" fill="#fff" stroke="#3a2a28" stroke-width="3"/>`+L.text(55,45,'?',16,'purple')+L.person(120,92,1.2,'purple','ok')+L.eye(120,22,.5),
"dictating roles":L=>L.bg('room')+L.person(40,92,1.2,'navy','angry')+L.text(55,30,'☝',16)+L.crowd(115,95,3,.7)+L.tag(115,45,.8,'role','yellow'),
"exceed":L=>L.bg('plain')+`<path d="M15 50 h130" stroke="#ef4444" stroke-width="2" stroke-dasharray="5 3"/>`+L.text(140,45,'limit',7,'red')+`<rect x="60" y="30" width="40" height="60" fill="#8b5cf6"/>`+L.arrow(80,30,80,12,'red',2),
"constitute":L=>L.bg('plain')+L.puzzle(55,45,.9,'blue')+L.puzzle(80,45,.9,'green')+L.puzzle(55,70,.9,'orange')+L.puzzle(80,70,.9,'purple')+L.text(130,62,'= 1',14),
"temptation":L=>L.bg('room')+L.person(45,92,1.1,'orange','ok')+L.sofa(115,90,1,'purple')+L.text(115,50,'zzz',12,'gray')+L.arrow(65,55,90,60,'pink',2),
"tension":L=>L.bg('red')+L.person(40,92,1.1,'navy','angry')+L.person(120,92,1.1,'purple','angry')+`<path d="M58 55 l8 -6 l8 6 l8 -6 l8 6 l8 -6 l6 4" stroke="#ef4444" stroke-width="2.5" fill="none"/>`,
"insomnia":L=>L.bg('night')+L.person(80,95,1.3,'orange','shock')+L.clock(130,30,.8)+`<circle cx="30" cy="25" r="10" fill="#fde68a"/><circle cx="35" cy="22" r="9" fill="#24304f"/>`,
"aching muscle":L=>L.bg('plain')+L.person(80,95,1.5,'orange','sad')+L.bolt(110,55,.7,'red')+L.text(125,40,'ouch!',9,'red'),
"drawn on (utilizes)":L=>L.bg('plain')+L.book(45,75,1.3,'blue')+L.arrow(70,60,100,60,'green',2.5)+L.person(125,92,1.1,'purple','happy'),
"endure (sustain)":L=>L.bg('plain')+L.person(80,95,1.3,'orange','angry')+`<rect x="40" y="22" width="80" height="14" fill="#6b7280"/>`+L.text(80,32,'100 kg',8,'white'),
"depletion (drained)":L=>L.bg('plain')+L.battery(45,50,1.2,1,'green')+L.arrow(70,50,95,50,'gray',2)+L.battery(120,50,1.2,.08,'red'),
"buffer (shield)":L=>L.bg('plain')+L.person(110,92,1.2,'orange','ok')+L.shield(70,50,1.3,'blue')+L.arrow(20,50,50,50,'red',2.5)+L.bolt(25,30,.6,'red'),
"inevitably (unavoidably)":L=>L.bg('plain')+L.domino?'' :'' ,
"prone (vulnerable)":L=>L.bg('plain')+L.person(60,95,1.3,'orange','sad')+L.virus(110,40,.8)+L.virus(125,65,.6)+L.arrow(100,50,80,55,'red',2),
"recession":L=>L.bg('plain')+L.chart(80,85,1.5,'down','red'),
"dignity":L=>L.bg('plain')+L.person(80,92,1.5,'teal','happy')+L.crown(80,22,.8)+L.star(40,40,.7)+L.star(120,40,.7),
"equity sensitivity":L=>L.bg('plain')+L.scale(80,75,1.4,.15)+L.text(48,40,'effort',8)+L.text(112,40,'reward',8)+L.eye(80,18,.5),
"procedural justice":L=>L.bg('plain')+L.text(30,55,'1',14,'purple')+L.arrow(40,50,60,50,'gray',2)+L.text(70,55,'2',14,'purple')+L.arrow(80,50,100,50,'gray',2)+L.text(110,55,'3',14,'purple')+L.scale(140,70,.6,0)+L.check(80,85,.6),
"job specialization":L=>L.bg('room')+L.person(30,92,.8,'blue','ok')+L.gear(30,38,.5)+L.person(80,92,.8,'pink','ok')+L.hammer(80,38,.5)+L.person(130,92,.8,'green','ok')+L.doc(130,45,.5),
"haphazardly (randomly)":L=>L.bg('plain')+`<path d="M20 70 q20 -50 35 -10 t30 -20 t25 30 t30 -40" stroke="#8b5cf6" stroke-width="3" fill="none"/>`+L.text(40,30,'?',14,'red')+L.text(120,85,'?',14,'red'),
"pave the way (establish)":L=>L.bg('sky')+L.road()+L.person(40,80,1,'orange','happy')+`<rect x="60" y="78" width="90" height="10" fill="#6b7280"/>`+L.arrow(70,60,140,60,'green',2.5),
"assembly lines":L=>L.bg('room')+`<rect x="10" y="70" width="140" height="8" fill="#6b7280"/>`+L.box(35,70,.7)+L.box(80,70,.7)+L.box(125,70,.7)+L.person(57,95,.7,'gray','sad')+L.person(103,95,.7,'gray','sad'),
"side effect":L=>L.bg('plain')+L.pill(50,55,1.4)+L.arrow(70,55,100,55,'gray',2)+L.person(125,92,1,'orange','shock')+L.text(140,40,'!',14,'red'),
"ripple effect":L=>L.bg('sea')+`<circle cx="80" cy="60" r="6" fill="none" stroke="#fff" stroke-width="2"/><circle cx="80" cy="60" r="16" fill="none" stroke="#fff" stroke-width="2"/><circle cx="80" cy="60" r="28" fill="none" stroke="#fff" stroke-width="2"/><circle cx="80" cy="60" r="42" fill="none" stroke="#fff" stroke-width="1.5"/>`+L.drop(80,25,.7),
"anticipate (expect)":L=>L.bg('sky')+L.person(45,92,1.1,'orange','ok')+L.cloud(115,30,1.2,'#9ca3af')+L.rain(115,45,.8)+L.thought(70,25,'',8),
"reframing":L=>L.bg('room')+`<rect x="25" y="25" width="45" height="40" fill="#fff" stroke="#ef4444" stroke-width="3"/>`+L.text(47,50,'😠',16)+L.arrow(75,45,90,45,'green',2)+`<rect x="95" y="25" width="45" height="40" fill="#fff" stroke="#22a565" stroke-width="3"/>`+L.text(117,50,'🙂',16),
"composition":L=>L.bg('plain')+L.pie(80,50,1.6)+L.crowd(80,98,4,.4),
"complementary":L=>L.bg('plain')+L.puzzle(65,55,1.4,'blue')+L.puzzle(95,55,1.4,'orange')+L.person(30,92,.8,'green','happy')+L.person(130,92,.8,'pink','happy'),
"reap":L=>L.bg('green')+L.seed(40,85,1)+L.arrow(55,70,85,70,'green',2)+L.tree(120,92,1.1,'green')+L.text(40,40,'sow',9)+L.text(120,30,'reap',9),
"remedy":L=>L.bg('plain')+L.pill(55,55,1.6)+L.check(110,50,1.2),
"encroaches":L=>L.bg('plain')+`<path d="M80 15 v80" stroke="#3a2a28" stroke-dasharray="4 3"/>`+L.person(50,92,1.1,'orange','angry')+L.person(95,92,1.1,'navy','ok')+L.arrow(110,50,80,50,'red',2),
"air-time":L=>L.bg('room')+L.mic(80,80,1.4)+L.person(40,92,1.1,'orange','happy')+L.clock(125,40,.9),
"manifestation":L=>L.bg('red')+L.person(40,92,1,'blue','angry')+L.person(120,92,1,'pink','angry')+L.smoke(80,40,1)+L.eye(80,85,.6),
"susceptible":L=>L.bg('plain')+L.crowd(60,95,4,.7)+L.arrow(95,60,130,50,'purple',2.5)+L.flag(140,60,.8,'purple'),
"sabbaticals":L=>L.bg('sea')+L.water(75)+L.sun(130,25,1)+L.person(60,80,1,'orange','happy')+L.calendar(25,30,.6),
"derail":L=>L.bg('sky')+`<path d="M10 85 h80" stroke="#6b7280" stroke-width="4"/>`+`<rect x="80" y="55" width="45" height="22" rx="4" fill="#ef4444" transform="rotate(25 100 66)"/>`+L.text(130,40,'!',16,'red'),
"sarcasm":L=>L.bg('plain')+L.person(50,92,1.2,'navy','happy')+L.bubble(105,40,'Oh, GREAT idea 🙄',75),
"irony":L=>L.bg('plain')+L.person(40,92,1,'blue','angry')+L.person(120,92,1,'pink','angry')+L.bubble(40,35,'A!',24)+L.bubble(120,35,'A!',24)+L.text(80,70,'= ?',12,'purple'),
"subtle":L=>L.bg('plain')+L.magnifier(80,50,1.4)+`<circle cx="76" cy="46" r="2" fill="#8b5cf6"/>`+L.text(80,92,'hard to notice',8,'gray'),
"disseminating":L=>L.bg('plain')+L.mega(50,50,1.2)+[[110,25],[130,50],[110,75]].map(([x,y])=>L.doc(x,y+10,.5)).join('')+L.arrow(70,50,100,30,'gray',1.5)+L.arrow(70,50,120,50,'gray',1.5)+L.arrow(70,50,100,70,'gray',1.5),
"volatile":L=>L.bg('red')+L.volcano(80,95,1.3)+L.person(130,92,.8,'orange','shock'),
"semantics":L=>L.bg('plain')+L.book(50,75,1.4,'purple')+L.magnifier(110,50,1.1)+L.text(110,92,'"word" = ?',8),
"likewise":L=>L.bg('plain')+L.person(40,92,1.1,'blue','angry')+L.bubble(40,30,'Wrong!',36)+L.person(120,92,1.1,'pink','angry')+L.bubble(120,30,'Likewise!',44),
"erroneous":L=>L.bg('plain')+`<rect x="40" y="25" width="80" height="50" fill="#fff" stroke="#3a2a28"/>`+L.text(80,48,'2+2=5',14,'red')+L.cross(115,30,.7),
"inevitable":L=>L.bg('plain')+[0,1,2,3,4].map(i=>`<rect x="${25+i*24}" y="40" width="9" height="45" fill="#8b5cf6" transform="rotate(${i*14} ${30+i*24} 85)"/>`).join('')+L.arrow(20,25,140,25,'red',2),
"grassroots":L=>L.bg('green')+`<path d="M10 92 q5 -15 10 0 q5 -15 10 0 q5 -15 10 0 q5 -15 10 0 q5 -15 10 0 q5 -15 10 0 q5 -15 10 0 q5 -15 10 0 q5 -15 10 0 q5 -15 10 0 q5 -15 10 0 q5 -15 10 0 q5 -15 10 0 q5 -15 10 0" fill="#22a565"/>`+L.crowd(80,82,5,.6)+L.flag(80,38,.8,'green'),
"vagueness":L=>L.bg('plain')+`<g opacity=".5" filter="blur(1px)">`+L.cloud(80,55,2.2,'#d1d5db')+`</g>`+L.text(80,58,'???',14,'gray'),
"salient":L=>L.bg('plain')+L.crowd(80,95,5,.6)+L.person(80,92,1.1,'red','happy')+`<circle cx="80" cy="60" r="28" fill="none" stroke="#facc15" stroke-width="3"/>`,
"pervasive (spread)":L=>L.bg('plain')+L.building(80,95,1.4,'gray',65)+[30,55,80,105,130].map((x,i)=>L.smoke(x,30+(i%2)*20,.5)).join(''),
"prescription":L=>L.bg('plain')+L.doc(55,80,1.5)+L.text(55,40,'Rx',12,'blue')+L.pill(115,55,1.2),
"anticipatory":L=>L.bg('plain')+L.person(50,92,1.2,'orange','shock')+L.calendar(115,40,.9)+L.text(115,80,'tomorrow…',8,'red'),
"rumination":L=>L.bg('plain')+L.person(60,92,1.2,'orange','sad')+`<path d="M100 40 a15 15 0 1 1 0.1 0" stroke="#8b5cf6" stroke-width="2.5" fill="none"/>`+L.arrow(114,32,112,42,'purple',2)+L.text(100,44,'?',10,'purple'),
"acronym":L=>L.bg('plain')+L.text(80,45,'K.P.I.',22,'purple')+L.text(80,75,'Key Performance Indicator',8,'gray'),
"abbreviation":L=>L.bg('plain')+L.text(55,50,'information',11,'gray')+L.arrow(95,47,115,47,'purple',2)+L.text(135,51,'info',13,'purple'),
"buzzword":L=>L.bg('plain')+L.person(40,92,1.1,'navy','happy')+L.bubble(105,30,'SYNERGY!',52)+L.text(100,70,'🐝',18),
"obstacle":L=>L.bg('sky')+L.road()+`<rect x="70" y="50" width="30" height="30" fill="#6b7280"/>`+L.person(35,92,1,'orange','sad')+L.arrow(130,65,105,65,'red',2),
"tune out":L=>L.bg('room')+L.person(60,92,1.3,'orange','ok')+L.text(60,30,'🎧',20)+L.bubble(125,40,'blah blah',46),
"abstract words":L=>L.bg('plain')+L.cloud(55,45,1.6,'#e9d5ff')+L.text(55,48,'synergy',8,'purple')+L.cloud(115,60,1.4,'#e9d5ff')+L.text(115,63,'paradigm',7,'purple'),
"defused":L=>L.bg('plain')+L.text(55,58,'💣',30)+L.person(115,92,1.1,'purple','happy')+`<path d="M70 40 l6 -6" stroke="#9ca3af" stroke-width="2"/>`+L.check(140,35,.6),
"wary (careful)":L=>L.bg('plain')+L.person(50,92,1.2,'orange','shock')+L.eye(50,20,.5)+`<path d="M90 85 h50" stroke="#3a2a28"/><path d="M110 85 l10 -15 l10 15z" fill="#facc15" stroke="#3a2a28"/>`+L.text(120,83,'!',8),
"bombard":L=>L.bg('room')+L.person(40,92,1.1,'purple','shock')+L.crowd(125,95,3,.6)+[[95,30],[85,50],[100,62]].map(([x,y])=>L.text(x,y,'?',14,'red')).join(''),
"infractions":L=>L.bg('plain')+L.doc(50,80,1.4)+L.text(50,40,'RULES',7)+L.person(115,92,1.1,'orange','shock')+L.cross(80,30,.7)+L.text(115,30,'!',14,'red'),
"commander":L=>L.bg('plain')+L.person(80,92,1.4,'navy','ok')+`<path d="M66 32 h28 l-4 -10 h-20z" fill="#3a5a40"/>`+L.star(80,26,.4,'gold')+L.crowd(30,95,2,.5)+L.crowd(130,95,2,.5),
"exacerbated":L=>L.bg('red')+L.fire(50,70,.8)+L.arrow(70,60,95,60,'red',2.5)+L.fire(125,70,1.6),
"formidable":L=>L.bg('plain')+L.person(80,92,1.5,'purple','happy')+L.trophy(130,50,.9)+L.star(35,40,1),
"fragment":L=>L.bg('plain')+`<path d="M30 30 h40 l-10 20 l15 15 l-10 20 h-35z" fill="#c4b5fd"/>`+`<path d="M95 40 l20 -5 l5 18 l-18 6z" fill="#c4b5fd"/>`+L.text(120,85,'piece',9,'purple'),
"mental acuity":L=>L.bg('plain')+L.brain(70,50,1.3)+L.bolt(110,35,.8)+L.star(120,70,.6),
"regulated":L=>L.bg('room')+L.clock(50,45,1.4)+L.person(115,92,1.1,'purple','ok')+L.doc(140,85,.6),
"simultaneously":L=>L.bg('plain')+L.person(80,92,1.3,'purple','happy')+L.shield(40,40,.8,'blue')+L.text(120,45,'😄',20)+L.clock(80,18,.5),
"trustworthy":L=>L.bg('plain')+L.person(60,92,1.3,'purple','happy')+L.hands(115,55,1)+L.check(130,25,.6),
"presumably":L=>L.bg('plain')+L.person(50,92,1.2,'orange','ok')+L.thought(110,35,L.text(110,40,'probably…',8,'purple'),22),
"short changed":L=>L.bg('plain')+L.person(50,92,1.2,'orange','angry')+L.coin(110,60,1)+L.text(110,40,'– $',12,'red'),
"flawed decision":L=>L.bg('room')+L.calendar(50,50,1.2)+L.text(50,85,'BUSY Q',8,'red')+L.person(115,92,1.1,'navy','sad')+L.cross(80,25,.7),
"awry":L=>L.bg('plain')+L.arrow(20,60,70,60,'green',2.5)+`<path d="M70 60 q20 0 25 25 q5 -40 30 -30 q20 10 10 -30" stroke="#ef4444" stroke-width="2.5" fill="none"/>`+L.text(140,90,'oops',8,'red'),
"milder":L=>L.bg('plain')+L.text(45,55,'🌶🌶🌶',13)+L.arrow(78,50,95,50,'gray',2)+L.text(120,55,'🌶',13),
"interior":L=>L.bg('plain')+L.person(80,92,1.5,'orange','ok')+L.heart(80,62,.6),
"diverge":L=>L.bg('sky')+`<path d="M80 95 v-30 l-45 -40 M80 65 l45 -40" stroke="#6b7280" stroke-width="8" fill="none"/>`+L.person(80,98,.6,'orange','ok'),
"rationale":L=>L.bg('plain')+L.person(45,92,1.1,'navy','ok')+L.doc(115,80,1.3)+L.text(115,40,'WHY',9,'purple'),
"simulate":L=>L.bg('room')+L.laptop(60,80,1.4)+L.text(60,58,'TEST',7,'green')+L.person(125,92,1,'navy','happy'),
"encompass":L=>L.bg('plain')+`<circle cx="80" cy="55" r="38" fill="none" stroke="#8b5cf6" stroke-width="3"/>`+L.hammer(65,50,.6)+L.doc(95,62,.6)+L.gear(80,72,.5),
"ramp-up":L=>L.bg('plain')+L.stairs(80,90,1.3,'teal')+L.arrow(40,80,130,25,'green',2),
"inhibit":L=>L.bg('plain')+L.person(50,92,1.2,'orange','sad')+L.bubble(105,40,'feedback',46)+L.no(105,40,.9),
"coalition":L=>L.bg('plain')+L.crowd(80,95,5,.7)+L.hands(80,38,1),
"assembling":L=>L.bg('room')+L.person(30,92,.8,'blue','happy')+L.person(130,92,.8,'pink','happy')+L.arrow(45,60,70,60,'gray',2)+L.arrow(115,60,90,60,'gray',2)+L.person(80,92,.8,'green','happy'),
"scarce":L=>L.bg('plain')+L.bottle(60,85,1.3,'blue','')+`<rect x="54" y="78" width="12" height="4" fill="#60a5fa"/>`+L.text(115,55,'almost',9,'red')+L.text(115,70,'empty',9,'red'),
"forgo":L=>L.bg('plain')+L.person(50,92,1.2,'orange','ok')+L.cup(110,70,1.3,'#fff',true)+L.no(110,58,.9),
"quotation":L=>L.bg('plain')+L.text(30,60,'“',40,'purple')+L.text(130,75,'”',40,'purple')+L.text(80,55,'Teamwork',11)+L.person(80,98,.6,'navy','ok'),
"jeopardize":L=>L.bg('plain')+`<rect x="30" y="80" width="100" height="6" fill="#6b7280"/>`+L.moneybag(80,62,1)+`<path d="M60 86 l10 -20" stroke="#ef4444" stroke-width="2"/>`+L.text(130,40,'⚠',18,'red'),
"remuneration":L=>L.bg('plain')+L.person(45,92,1.1,'orange','happy')+L.bill(105,55,1.3)+L.coins(125,85,3,.7),
};
RSC["inevitably (unavoidably)"]=L=>L.bg('plain')+L.person(35,92,1,'orange','sad')+L.arrow(55,55,95,55,'red',2.5)+L.battery(125,55,1.1,.05,'red')+L.text(80,30,'always',9,'red');

const STP=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-18" y="-4" width="36" height="6" rx="2" fill="#374151"/><path d="M-18 -5 h30 q6 0 6 -5 v-2 h-36z" fill="#ef4444"/><rect x="-16" y="2" width="32" height="3" fill="#9ca3af"/></g>`;
const SSC={
"futile":L=>L.bg('plain')+L.person(50,92,1.2,'navy','sad')+L.text(110,45,'✨ vibes ✨',10,'purple')+L.cross(110,75,.8),
"charismatic":L=>L.bg('room')+L.person(80,92,1.4,'blue','happy')+L.star(45,30,.8)+L.star(115,30,.8)+L.crowd(30,95,2,.5)+L.crowd(130,95,2,.5),
"magnetic":L=>L.bg('plain')+L.person(45,92,1.2,'blue','happy')+`<path d="M80 35 v20 a12 12 0 0 0 24 0 v-20 h-7 v20 a5 5 0 0 1 -10 0 v-20z" fill="#ef4444"/><rect x="80" y="35" width="7" height="6" fill="#d1d5db"/><rect x="97" y="35" width="7" height="6" fill="#d1d5db"/>`+L.person(135,92,.8,'teal','shock'),
"syndrome":L=>L.bg('plain')+L.person(50,92,1.2,'blue','happy')+L.doc(115,80,1.4)+L.text(115,40,'signs:',8)+L.check(105,58,.35)+L.check(105,70,.35),
"curvilinear":L=>L.bg('plain')+`<path d="M20 85 h125 M20 85 v-70" stroke="#3a2a28" stroke-width="1.5"/><path d="M25 80 Q60 10 90 30 T140 82" stroke="#8b5cf6" stroke-width="3" fill="none"/>`+L.text(62,20,'Mon',8)+L.text(135,75,'Tue',8),
"peaked":L=>L.bg('sky')+L.mountain(80,92,1.8)+L.flag(80,12,.7,'red')+L.person(80,22,.4,'blue','happy'),
"conscientiousness":L=>L.bg('room')+L.person(45,92,1.2,'pink','happy')+L.doc(110,80,1.3)+L.check(100,57,.3)+L.check(100,67,.3)+L.calendar(140,40,.6),
"take initiative":L=>L.bg('plain')+L.crowd(110,95,3,.6)+L.person(45,92,1.2,'pink','happy')+`<path d="M58 52 l6 -16" stroke="#f2c9a0" stroke-width="4" stroke-linecap="round"/>`+L.text(64,30,'Me!',9,'pink'),
"endeavors":L=>L.bg('sky')+L.mountain(110,92,1.6)+L.person(50,92,1,'pink','angry')+L.text(110,25,'🍩',14),
"emerge":L=>L.bg('plain')+L.crowd(80,98,5,.6)+L.person(80,72,1.1,'pink','happy')+L.arrow(80,22,80,10,'green',2),
"naïve":L=>L.bg('plain')+L.person(55,92,1.2,'teal','happy')+L.text(55,30,'✨',14)+L.bubble(115,40,'Sure!',34),
"submissive":L=>L.bg('room')+L.person(40,92,1.3,'navy','ok')+L.person(110,95,.8,'teal','sad')+L.bubble(130,45,'Yes…',28)+L.box(80,92,.6),
"aggregate":L=>L.bg('plain')+L.bubble(30,25,'A',18)+L.bubble(65,25,'B',18)+L.bubble(100,25,'C',18)+L.arrow(65,40,80,62,'gray',2)+L.text(80,88,'Σ total',14,'navy'),
"contingency":L=>L.bg('plain')+L.signpost(80,90,1.2,'If A','If B')+L.text(80,20,'it depends',9,'purple'),
"delegating":L=>L.bg('room')+L.person(40,92,1.2,'navy','ok')+L.doc(80,60,.8)+L.arrow(60,55,100,55,'green',2)+L.person(125,92,1,'teal','ok'),
"endured":L=>L.bg('red')+L.person(80,92,1.3,'pink','angry')+L.rain(80,15,1.1)+L.cloud(80,15,1.4,'#9ca3af'),
"roadblocks":L=>L.bg('sky')+L.road()+`<rect x="70" y="60" width="50" height="10" fill="#ef4444"/><rect x="70" y="60" width="10" height="10" fill="#fff"/><rect x="90" y="60" width="10" height="10" fill="#fff"/><rect x="110" y="60" width="10" height="10" fill="#fff"/><path d="M75 70 v12 M115 70 v12" stroke="#374151" stroke-width="3"/>`+L.person(35,92,1,'pink','sad'),
"along the way":L=>L.bg('sky')+`<path d="M15 90 q40 -10 60 -30 t70 -40" stroke="#d6a86a" stroke-width="7" fill="none"/>`+L.person(70,70,.8,'pink','ok')+L.flag(140,25,.7,'green')+L.star(45,55,.5)+L.star(105,35,.5),
"impairs":L=>L.bg('plain')+L.eye(55,50,1.6)+`<path d="M40 40 l30 20" stroke="#ef4444" stroke-width="3"/>`+L.chart(120,80,.8,'down','red'),
"destiny":L=>L.bg('night')+L.star(40,25,.7)+L.star(120,20,.7)+L.person(60,92,1.1,'pink','happy')+L.crown(120,60,.9),
"corresponding":L=>L.bg('plain')+`<rect x="25" y="25" width="25" height="15" fill="#93c5fd"/><rect x="25" y="60" width="25" height="15" fill="#f9a8d4"/><rect x="110" y="25" width="25" height="15" fill="#93c5fd"/><rect x="110" y="60" width="25" height="15" fill="#f9a8d4"/>`+L.arrow(55,32,105,32,'blue',2)+L.arrow(55,67,105,67,'pink',2),
"path down":L=>L.bg('plain')+`<circle cx="80" cy="15" r="6" fill="#8b5cf6"/><path d="M80 21 L50 50 M80 21 L110 50 M50 50 L35 80 M50 50 L65 80" stroke="#c4b5fd" stroke-width="2"/><path d="M80 21 L50 50 L65 80" stroke="#22a565" stroke-width="3.5" fill="none"/>`+[[50,50],[110,50],[35,80],[65,80]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5" fill="#8b5cf6"/>`).join('')+L.person(130,92,.8,'navy','ok'),
"funnel":L=>L.bg('plain')+`<path d="M35 20 h90 l-35 40 v25 h-20 v-25z" fill="#93c5fd" stroke="#3a2a28" stroke-width="1.5"/>`+L.text(80,35,'many options',8)+L.text(80,95,'1',10,'green'),
"likelihood":L=>L.bg('plain')+`<path d="M30 80 a50 50 0 0 1 100 0" stroke="#e5e7eb" stroke-width="12" fill="none"/><path d="M30 80 a50 50 0 0 1 92 -25" stroke="#ef4444" stroke-width="12" fill="none"/><path d="M80 80 l30 -35" stroke="#3a2a28" stroke-width="3"/>`+L.text(80,95,'90% chaos',9,'red'),
"normative":L=>L.bg('room')+L.doc(50,80,1.4)+L.text(50,40,'SHOULD',7,'navy')+L.person(115,92,1.1,'navy','ok')+L.check(80,30,.5),
"obtains":L=>L.bg('room')+L.person(40,92,1.1,'navy','happy')+L.bubble(95,30,'idea',28)+L.bubble(130,50,'idea',28)+L.arrow(85,55,60,60,'green',2),
"possession":L=>L.bg('room')+L.person(60,92,1.3,'blue','happy')+STP(105,60,1)+L.lock(135,50,.6),
"interference":L=>L.bg('plain')+L.person(45,92,1.1,'blue','angry')+L.doc(110,80,1.1)+L.text(110,40,'rules',8)+L.no(110,62,1),
"antecedents":L=>L.bg('plain')+L.text(40,55,'cause',10,'purple')+L.arrow(62,50,98,50,'purple',2.5)+L.text(125,55,'result',10,'green')+L.calendar(40,85,.5),
"witnessed":L=>L.bg('room')+L.person(40,92,1.1,'blue','shock')+L.eye(40,20,.5)+L.person(110,92,1,'gray','happy')+L.trophy(135,55,.6),
"flattery":L=>L.bg('room')+L.person(45,92,1,'gray','ok')+L.bubble(55,35,'You\'re SO smart!',72)+L.person(120,92,1.3,'navy','happy')+L.heart(140,40,.5),
"implies":L=>L.bg('plain')+L.person(45,92,1.1,'blue','happy')+L.bubble(55,35,'Nice tie, boss',62)+L.thought(125,50,L.text(125,55,'smart?',7),15),
"attest":L=>L.bg('room')+L.crowd(80,95,3,.8)+L.bubble(45,30,'True!',30)+L.bubble(115,30,'True!',30)+L.check(80,25,.6),
"embraces":L=>L.bg('plain')+L.person(60,92,1.3,'blue','happy')+L.heart(60,25,.6)+L.doc(110,80,1.1)+`<path d="M76 58 q20 -10 22 10" stroke="#f2c9a0" stroke-width="4" fill="none" stroke-linecap="round"/>`,
"derive":L=>L.bg('plain')+L.bubble(35,30,'Great!',34)+L.bubble(40,60,'Wow!',28)+L.arrow(65,45,100,55,'gold',2.5)+L.person(125,92,1.1,'blue','happy')+L.bolt(140,30,.6),
"introspective":L=>L.bg('plain')+L.person(80,92,1.3,'pink','ok')+L.thought(125,30,L.heart(125,30,.4),15)+L.magnifier(40,50,.8),
"imitate":L=>L.bg('plain')+L.person(45,92,1.1,'blue','angry')+L.person(115,92,1.1,'pink','angry')+L.text(80,40,'=',16)+L.no(115,25,.5),
"hostile":L=>L.bg('red')+L.person(50,92,1.3,'blue','angry')+L.bolt(85,40,.9,'red')+L.person(125,92,1,'pink','ok'),
"diverge":L=>L.bg('sky')+`<path d="M80 95 v-30 l-45 -40 M80 65 l45 -40" stroke="#6b7280" stroke-width="8" fill="none"/>`+L.person(35,40,.6,'blue','ok')+L.person(125,40,.6,'pink','ok'),
"competent":L=>L.bg('room')+L.person(55,92,1.3,'pink','happy')+L.gear(110,45,1)+L.check(130,75,.7),
"shortcomings":L=>L.bg('plain')+L.person(55,92,1.2,'pink','ok')+L.bubble(110,40,'I\'m not good at X',70)+L.cross(130,75,.5),
"humble":L=>L.bg('plain')+L.person(50,92,1.1,'pink','happy')+L.trophy(110,80,.7)+L.bubble(55,35,'Team effort!',56),
"masculine":L=>L.bg('plain')+L.person(80,92,1.5,'blue','angry')+`<path d="M60 50 q-8 -10 -2 -16 M100 50 q8 -10 2 -16" stroke="#f2c9a0" stroke-width="6" fill="none" stroke-linecap="round"/>`+L.text(30,40,'💪',16)+L.text(130,40,'💪',16),
"nuances":L=>L.bg('plain')+L.magnifier(80,50,1.4)+`<rect x="64" y="40" width="10" height="10" fill="#c4b5fd"/><rect x="76" y="40" width="10" height="10" fill="#a78bfa"/>`+L.text(80,92,'tiny differences',8,'gray'),
"succumb":L=>L.bg('plain')+L.person(70,95,1.2,'blue','happy')+L.crown(70,40,.7)+L.arrow(120,25,95,50,'purple',2.5),
"autocracy":L=>L.bg('room')+L.person(80,70,1.2,'blue','angry')+L.crown(80,18,.6)+`<rect x="60" y="72" width="40" height="8" fill="#b45309"/>`+L.crowd(30,98,2,.5)+L.crowd(130,98,2,.5),
"corrupt":L=>L.bg('red')+L.person(60,92,1.3,'blue','angry')+L.crown(60,40,.6)+L.moneybag(120,85,1),
"intoxicating":L=>L.bg('plain')+L.person(70,92,1.2,'blue','happy')+L.crown(70,40,.6)+L.text(110,45,'🌀',20)+L.text(40,40,'✨',12),
"offender":L=>L.bg('room')+L.person(60,92,1.2,'teal','shock')+`<circle cx="95" cy="60" r="10" fill="#b45309"/><circle cx="92" cy="57" r="1.5" fill="#3a2a28"/><circle cx="98" cy="63" r="1.5" fill="#3a2a28"/>`+L.text(125,40,'GUILTY',9,'red'),
"conformity":L=>L.bg('plain')+[30,55,80,105,130].map(x=>L.person(x,92,.8,'gray','ok')).join('')+L.tag(80,25,.9,'rules','yellow'),
"deviation":L=>L.bg('plain')+`<path d="M15 60 h100" stroke="#3a2a28" stroke-width="2"/>`+L.arrow(80,60,135,30,'red',2.5)+L.text(140,80,'off!',9,'red'),
"mercy":L=>L.bg('room')+L.person(45,92,1.2,'navy','happy')+L.heart(80,40,1)+L.person(120,95,.9,'teal','sad'),
"confederates":L=>L.bg('room')+L.person(30,92,1,'blue','happy')+L.person(85,92,.9,'gray','happy')+L.person(130,92,.9,'gray','happy')+L.text(108,40,'🤫',16),
"dissenting":L=>L.bg('plain')+[25,50,75,100].map(x=>L.person(x,92,.8,'gray','ok')).join('')+L.person(135,92,.9,'pink','angry')+L.bubble(135,35,'No!',24),
"substitutable":L=>L.bg('plain')+STP(45,60,1.1)+L.text(80,62,'=',16)+`<circle cx="120" cy="55" r="15" fill="#fde68a" stroke="#b45309" stroke-width="2"/><circle cx="120" cy="55" r="6" fill="#f4f1fa"/>`+L.text(120,88,'tape',8),
"legitimate":L=>L.bg('plain')+L.person(50,92,1.2,'navy','ok')+L.doc(115,80,1.3)+L.text(115,40,'OFFICIAL',7,'navy')+`<circle cx="122" cy="70" r="6" fill="#ef4444"/>`,
"coercive":L=>L.bg('red')+L.person(45,92,1.2,'blue','angry')+STP(80,55,.7)+L.person(125,95,.9,'teal','shock'),
"wield":L=>L.bg('plain')+L.person(70,92,1.3,'blue','angry')+STP(105,40,1)+`<path d="M86 58 l14 -14" stroke="#f2c9a0" stroke-width="4" stroke-linecap="round"/>`,
"infancy":L=>L.bg('plain')+`<rect x="60" y="55" width="40" height="30" rx="5" fill="#fbcfe8"/>`+L.person(80,92,.7,'blue','sad')+L.text(80,30,'🍼',16),
"tantrum":L=>L.bg('red')+L.person(80,95,1.2,'blue','angry')+L.text(45,40,'💢',14)+L.text(120,40,'💢',14)+`<path d="M60 92 l-8 -4 M100 92 l8 -4" stroke="#3a2a28" stroke-width="2"/>`,
"fallacies":L=>L.bg('plain')+L.brain(50,50,1.1)+L.cross(110,50,1.2)+L.text(80,92,'bad logic',9,'red'),
"Ad Hominem Argument":L=>L.bg('plain')+L.person(40,92,1.1,'blue','angry')+L.bubble(60,30,'Your sandwich stinks!',85)+L.person(125,92,1.1,'pink','sad')+L.text(140,55,'🥪',12),
"insulting":L=>L.bg('red')+L.person(45,92,1.2,'blue','angry')+L.bubble(70,35,'Ewww!',36)+L.person(120,92,1.1,'pink','sad'),
"bandwagon":L=>L.bg('sky')+L.road()+`<rect x="30" y="55" width="90" height="25" fill="#f59e0b"/><circle cx="50" cy="82" r="7" fill="#374151"/><circle cx="100" cy="82" r="7" fill="#374151"/>`+L.crowd(75,58,5,.5)+L.person(140,92,.8,'gray','shock'),
"appeal":L=>L.bg('plain')+L.person(50,92,1.2,'blue','happy')+L.bubble(105,35,'Please join!',58)+`<path d="M66 60 l14 -6" stroke="#f2c9a0" stroke-width="4" stroke-linecap="round"/>`,
"Circular Reasoning":L=>L.bg('plain')+`<circle cx="80" cy="50" r="30" fill="none" stroke="#8b5cf6" stroke-width="3"/>`+L.arrow(110,48,108,56,'purple',2.5)+L.text(80,30,'I\'m right',8)+L.text(80,75,'because I\'m right',7),
"logical fallacy":L=>L.bg('plain')+L.text(30,55,'A',16)+L.arrow(42,50,70,50,'gray',2)+L.text(80,55,'B',16)+L.arrow(92,50,120,50,'red',2)+L.text(135,55,'Z?!',14,'red'),
"Either/or Argument":L=>L.bg('plain')+L.signpost(80,92,1.2,'Vote me','Starve')+L.text(80,15,'only 2?',8,'red'),
"Moral Equivalence Argument":L=>L.bg('plain')+L.scale(80,70,1.3,0)+`<circle cx="48" cy="40" r="4" fill="#b45309"/>`+L.text(112,42,'💀',12)+L.text(80,92,'cookie = crime?',8,'red'),
"Red Herring Argument":L=>L.bg('sea')+`<path d="M50 55 q25 -18 50 0 q-25 18 -50 0z M100 55 l14 -10 v20z" fill="#ef4444"/><circle cx="62" cy="52" r="2" fill="#fff"/>`+L.person(135,90,.7,'pink','shock'),
"Slippery Slope Argument":L=>L.bg('snow')+`<path d="M10 25 L150 90 H10z" fill="#bfdbfe"/>`+L.person(40,45,.7,'blue','shock')+L.text(130,40,'DOOM',11,'red'),
"Straw Person Argument":L=>L.bg('green')+`<circle cx="110" cy="35" r="10" fill="#fde68a"/><path d="M110 45 v35 M95 55 h30 M110 80 l-8 12 M110 80 l8 12" stroke="#d6a86a" stroke-width="5"/>`+L.person(45,92,1.2,'blue','angry'),
"ingratiation":L=>L.bg('room')+L.person(45,92,1.1,'gray','happy')+L.cup(70,62,.6)+L.person(120,92,1.2,'navy','ok')+L.heart(95,35,.5)+L.heart(105,28,.4),
"coalitions":L=>L.bg('plain')+L.person(45,92,1.1,'pink','happy')+L.hands(80,50,.9)+L.crowd(120,95,3,.7),
"assert":L=>L.bg('room')+L.person(60,92,1.3,'pink','ok')+L.bubble(115,35,'I propose…',52)+L.check(140,70,.5),
"heeding":L=>L.bg('plain')+L.person(40,92,1.1,'navy','ok')+L.bubble(50,30,'Be patient',50)+L.person(120,92,1.1,'pink','happy')+L.check(140,30,.5),
"a last resort":L=>L.bg('plain')+`<rect x="40" y="25" width="80" height="55" fill="#fff" stroke="#ef4444" stroke-width="3"/>`+L.text(80,48,'BREAK',10,'red')+L.text(80,62,'IN EMERGENCY',8,'red')+L.hammer(130,70,.7),
"yield":L=>L.bg('plain')+L.person(45,92,1.1,'gray','ok')+L.flag(70,70,.8,'white')+L.person(120,92,1.1,'pink','happy'),
"confide":L=>L.bg('room')+L.person(55,92,1.1,'gray','ok')+L.person(105,92,1.1,'pink','happy')+L.text(78,45,'🤫',12)+L.lock(80,20,.5,false),
"demeanor":L=>L.bg('plain')+L.person(80,92,1.5,'pink','happy')+L.text(35,40,'calm',10,'teal')+L.wave(125,40,.6),
"complimenting":L=>L.bg('room')+L.person(45,92,1.1,'pink','happy')+L.bubble(55,30,'Great idea!',52)+L.person(120,92,1.1,'blue','shock')+L.star(140,40,.5),
"conforming":L=>L.bg('plain')+[35,65,95].map(x=>L.person(x,92,.9,'gray','ok')).join('')+L.person(130,92,.9,'gray','ok')+L.tag(80,25,.9,'rules','yellow')+L.check(130,35,.5),
"inspiring vision":L=>L.bg('gold')+L.person(45,92,1.2,'pink','happy')+L.thought(115,35,L.text(115,40,'🍎🍌🍇',10),22)+L.sun(140,80,.6),
"articulating":L=>L.bg('room')+L.person(50,92,1.2,'pink','happy')+L.mic(80,65,.7)+L.bubble(120,35,'Free Fruit Fridays!',70),
"destructively":L=>L.bg('red')+L.person(60,92,1.2,'blue','angry')+L.hammer(95,50,.8)+`<path d="M110 85 l10 -15 l8 12 l8 -18" stroke="#3a2a28" stroke-width="2" fill="none"/>`+L.box(125,92,.6),
"portrayed":L=>L.bg('plain')+`<rect x="30" y="18" width="100" height="70" fill="#fff" stroke="#3a2a28"/>`+L.text(80,32,'OFFICE NEWS',9)+L.person(80,82,.8,'blue','angry')+STP(105,55,.5),
"prospect":L=>L.bg('sky')+L.person(45,92,1.1,'blue','sad')+L.magnifier(85,45,.8)+L.cloud(125,30,1,'#9ca3af'),
"parochial politics":L=>L.bg('plain')+`<circle cx="50" cy="60" r="28" fill="#bfdbfe"/>`+L.crowd(50,80,3,.5)+L.text(50,30,'just us',8,'blue')+L.crowd(125,95,3,.6)+L.no(95,40,.5),
"retard":L=>L.bg('sky')+L.road()+L.car(80,85,1,'blue')+`<path d="M110 60 l10 15 h-20z" fill="#f59e0b"/>`+L.text(80,35,'🐌 slow',12,'gray'),
"stirs up":L=>L.bg('plain')+`<path d="M45 50 h70 l-8 40 h-54z" fill="#93c5fd"/>`+`<path d="M60 65 q20 -15 40 0" stroke="#3a2a28" stroke-width="2" fill="none"/>`+`<path d="M90 20 l-10 45" stroke="#6b7280" stroke-width="4"/>`+L.text(130,40,'drama!',9,'red'),
"flare up":L=>L.bg('room')+`<rect x="60" y="40" width="40" height="30" fill="#6b7280"/><rect x="65" y="45" width="25" height="20" fill="#111827"/>`+L.fire(80,32,1)+L.person(30,92,.9,'blue','angry')+L.person(130,92,.9,'pink','angry'),
"maneuvering":L=>L.bg('plain')+L.grid(80,50,1.2)+L.person(45,92,1,'blue','happy')+L.arrow(60,50,90,30,'purple',2)+L.arrow(90,30,120,45,'purple',2),
"sociometry":L=>L.bg('plain')+L.nodes(80,50,1.6)+L.text(80,95,'who talks to whom',8,'gray'),
"advent":L=>L.bg('gold')+L.laptop(80,80,1.4)+L.text(80,58,'NEW!',9,'green')+L.star(35,30,.8)+L.star(125,30,.8),
"nonintrusive":L=>L.bg('room')+L.person(45,92,1.1,'teal','happy')+L.laptop(85,80,.8)+L.phone(130,80,.8)+L.text(130,30,'quiet ✓',8,'green'),
"diffuse":L=>L.bg('plain')+L.person(80,92,1.1,'pink','happy')+L.text(80,35,'💡',14)+L.arrow(70,40,30,25,'green',2)+L.arrow(90,40,130,25,'green',2)+L.building(25,95,.5,'gray',30)+L.building(135,95,.5,'gray',30),
};

const CSC={};
(()=>{const P=(L,x,c,m,s)=>L.person(x,92,s||1.1,c,m);const B=(L,x,y,t,w)=>L.bubble(x,y,t,w||Math.max(26,t.length*5.4));const TH=(L,x,y,t,r)=>L.thought(x,y,L.text(x,y+4,t,8,'purple'),r||16);
const EX=(L,x,y,s=1)=>L.doc(x,y,s)+L.text(x,y-31*s,'EXAM',7*s,'red');
const D={
"assess":L=>L.bg('room')+P(L,45,'navy','ok',1.2)+L.magnifier(85,45,.8)+P(L,125,'blue','shock',.9)+L.doc(140,80,.5),
"assume":L=>L.bg('room')+P(L,50,'blue','happy',1.2)+TH(L,110,35,'just a joke!',24),
"baffle":L=>L.bg('plain')+P(L,55,'teal','shock',1.2)+L.text(105,40,'affect?',10,'purple')+L.text(120,62,'effect?',10,'purple'),
"biased":L=>L.bg('plain')+L.scale(80,75,1.3,-.25)+L.book(48,40,.7,'blue')+L.text(112,48,'😐',12),
"concentrate":L=>L.bg('room')+P(L,50,'pink','ok',1.2)+L.target(115,45,1)+L.book(110,88,.6,'purple'),
"consider":L=>L.bg('room')+P(L,55,'blue','ok',1.2)+TH(L,112,35,'fake a cold?',24),
"contemplate":L=>L.bg('sea')+L.water(70)+`<ellipse cx="115" cy="72" rx="28" ry="7" fill="#fde68a"/>`+L.tree(120,70,.6,'green')+P(L,40,'blue','ok',1)+L.thought(70,25,'',8),
"cynical":L=>L.bg('plain')+P(L,50,'blue','angry',1.2)+B(L,110,40,'It\'s a trick!')+L.text(130,75,'🙄',14),
"deduce":L=>L.bg('room')+P(L,45,'pink','ok',1.1)+L.magnifier(85,45,.8)+P(L,125,'blue','shock',1)+L.drop(118,45,.3),
"deliberate":L=>L.bg('room')+L.crowd(80,95,4,.8)+L.clock(80,25,.7)+L.text(125,30,'2 hrs',8),
"dilemma":L=>L.bg('plain')+P(L,80,'blue','sad',1.2)+L.signpost(80,92,1,'study','hide')+L.text(80,20,'?',14,'red'),
"discriminate":L=>L.bg('plain')+L.crowd(50,95,3,.7)+L.text(90,55,'≠',18,'red')+P(L,130,'gray','sad',.9),
"dubious":L=>L.bg('plain')+P(L,50,'pink','ok',1.1)+L.text(55,30,'🤨',16)+B(L,115,45,'smart = lucky?'),
"estimate":L=>L.bg('room')+P(L,45,'pink','ok',1.1)+L.text(110,45,'≈ 200 hrs',12,'purple')+L.clock(110,75,.5),
"faith":L=>L.bg('gold')+P(L,80,'pink','happy',1.3)+L.heart(45,35,.7)+L.star(120,30,.8),
"rarely":L=>L.bg('plain')+L.calendar(60,55,1.4)+`<circle cx="52" cy="58" r="4" fill="#ef4444"/>`+L.text(120,55,'1 / month',9,'red'),
"seldom":L=>L.bg('plain')+L.book(50,60,1.2,'blue')+L.text(110,55,'almost never',9,'gray')+L.smoke(50,30,.5),
"never":L=>L.bg('plain')+L.calendar(60,55,1.3)+L.no(115,50,1.2),
"nowadays":L=>L.bg('plain')+L.book(40,60,1,'brown')+L.arrow(60,55,90,55,'gray',2)+L.phone(120,75,1.1),
"generally":L=>L.bg('plain')+[25,45,65,85,105].map(x=>L.check(x,40,.45)).join('')+L.cross(130,40,.45)+L.text(80,80,'most cases',10,'green'),
"ponder":L=>L.bg('room')+P(L,55,'pink','ok',1.3)+L.thought(110,30,'',16)+L.clock(130,75,.5)+`<path d="M60 52 l-5 -8" stroke="#f2c9a0" stroke-width="4" stroke-linecap="round"/>`,
"gather":L=>L.bg('plain')+P(L,45,'pink','ok',1)+B(L,55,30,'I gather…')+L.text(125,60,'👂',20),
"grasp":L=>L.bg('plain')+P(L,50,'teal','happy',1.2)+L.bulb(105,40,1)+L.check(130,70,.5),
"genius":L=>L.bg('gold')+P(L,80,'pink','happy',1.3)+L.bulb(80,18,.8)+L.star(40,40,.7)+L.star(120,40,.7),
"guesswork":L=>L.bg('plain')+P(L,45,'blue','ok',1.1)+L.text(110,55,'🎲',22)+L.text(110,85,'??',10,'red'),
"currently":L=>L.bg('plain')+P(L,50,'pink','happy',1.2)+L.book(90,70,.7,'purple')+L.text(130,45,'NOW',12,'red'),
"for the time being":L=>L.bg('room')+L.sofa(60,90,1,'purple')+P(L,60,'blue','ok',.8)+L.hourglass(125,50,.9),
"hunch":L=>L.bg('plain')+P(L,55,'pink','ok',1.2)+L.text(100,40,'💭',16)+L.text(125,30,'?!',12,'purple'),
"ideology":L=>L.bg('plain')+L.book(55,70,1.3,'navy')+L.flag(110,80,1.2,'red')+L.text(55,30,'ideas',9),
"inspiration":L=>L.bg('gold')+P(L,60,'pink','happy',1.2)+L.bulb(105,30,1.1)+L.bolt(130,55,.6),
"ingenious":L=>L.bg('plain')+L.gear(55,50,1)+L.gear(85,62,.7)+L.bulb(120,40,.9)+L.star(120,80,.5),
"intuition":L=>L.bg('plain')+P(L,60,'pink','ok',1.2)+L.heart(60,62,.4)+L.text(115,50,'I just know',9,'purple'),
"justify":L=>L.bg('plain')+P(L,45,'blue','ok',1.1)+L.scale(115,70,1,-.15)+L.check(115,25,.6),
"naïve":L=>L.bg('plain')+P(L,55,'teal','happy',1.2)+L.text(55,30,'✨',14)+B(L,115,40,'Easy!'),
"notion":L=>L.bg('plain')+P(L,50,'blue','ok',1.1)+L.thought(110,35,L.bulb(110,38,.5),16),
"optimistic":L=>L.bg('sky')+L.sun(125,25,1.1)+P(L,60,'pink','happy',1.3)+L.text(60,25,'😀',12),
"pessimistic":L=>L.bg('plain')+L.cloud(110,25,1.4,'#9ca3af')+L.rain(110,40,.8)+P(L,55,'blue','sad',1.3),
"paradox":L=>L.bg('plain')+`<path d="M50 60 c0 -25 30 -25 30 0 s30 25 30 0 s-30 -25 -30 0 s-30 25 -30 0" stroke="#8b5cf6" stroke-width="4" fill="none"/>`+L.text(80,92,'true AND false?',9,'purple'),
"plausible":L=>L.bg('plain')+P(L,50,'pink','ok',1.1)+B(L,110,40,'makes sense')+L.check(130,75,.6),
"reflect":L=>L.bg('sea')+L.water(65)+P(L,80,'pink','ok',1)+`<g transform="translate(0 130) scale(1 -1)" opacity=".35">`+L.person(80,65,1,'pink','ok')+`</g>`,
"query":L=>L.bg('room')+P(L,50,'teal','ok',1.1)+`<path d="M62 52 l6 -16" stroke="#f2c9a0" stroke-width="4" stroke-linecap="round"/>`+L.text(110,50,'?',34,'purple'),
"presume":L=>L.bg('plain')+P(L,50,'blue','ok',1.1)+TH(L,112,35,'probably…',22),
"reckon":L=>L.bg('plain')+P(L,50,'blue','happy',1.1)+B(L,110,40,'I reckon so!'),
"prejudiced":L=>L.bg('plain')+P(L,45,'blue','angry',1.1)+L.tag(100,40,1,'bad','red')+P(L,130,'gray','sad',.9),
"sceptical / skeptical":L=>L.bg('plain')+P(L,55,'blue','ok',1.3)+L.text(55,26,'🤨',14)+L.text(115,55,'really?',11,'purple'),
"speculate":L=>L.bg('room')+P(L,45,'blue','ok',1)+P(L,115,'pink','ok',1)+L.text(80,35,'why? why?',9,'purple'),
"suppose":L=>L.bg('plain')+P(L,50,'pink','ok',1.1)+TH(L,112,35,'I suppose…',22),
"tuition":L=>L.bg('room')+`<rect x="25" y="20" width="60" height="38" fill="#1f5f3f" stroke="#8a6a2a" stroke-width="3"/>`+L.text(55,44,'ABC',10,'white')+P(L,110,'navy','happy',1.1)+L.coin(140,70,.6),
"intensive":L=>L.bg('red')+L.book(40,75,.8,'blue')+L.book(40,60,.8,'red')+L.book(40,45,.8,'green')+L.clock(110,40,.9)+L.text(110,80,'5 days!',10,'red'),
"seminar":L=>L.bg('room')+`<ellipse cx="80" cy="75" rx="45" ry="10" fill="#d6a86a"/>`+L.person(45,70,.7,'blue','ok')+L.person(80,64,.7,'pink','happy')+L.person(115,70,.7,'teal','ok'),
"curriculum":L=>L.bg('plain')+L.doc(55,82,1.6)+L.text(55,34,'SUBJECTS',7)+L.book(115,80,.8,'blue')+L.book(130,65,.8,'red'),
"conscientious":L=>L.bg('room')+P(L,45,'pink','happy',1.2)+L.doc(110,80,1.2)+L.check(100,58,.3)+L.check(100,68,.3),
"intellectual":L=>L.bg('plain')+P(L,55,'pink','ok',1.2)+`<circle cx="50" cy="45" r="4" fill="none" stroke="#3a2a28"/><circle cx="60" cy="45" r="4" fill="none" stroke="#3a2a28"/>`+L.brain(115,45,.9),
"graduate":L=>L.bg('plain')+P(L,80,'pink','happy',1.3)+`<path d="M62 30 l18 -8 l18 8 l-18 8z" fill="#1f2937"/><path d="M96 31 v10" stroke="#facc15" stroke-width="2"/>`+L.doc(125,85,.7),
"lecture":L=>L.bg('room')+`<rect x="20" y="15" width="70" height="40" fill="#fff" stroke="#3a2a28"/>`+L.text(55,38,'GRAMMAR',9)+P(L,115,'navy','ok',1)+L.crowd(55,100,4,.5),
"intelligent":L=>L.bg('plain')+L.brain(60,50,1.3)+L.bolt(100,35,.7)+L.star(120,60,.7),
"ignorant":L=>L.bg('plain')+P(L,60,'blue','shock',1.2)+L.text(110,45,'???',14,'gray')+L.book(120,85,.6,'blue'),
"inattentive":L=>L.bg('room')+P(L,50,'blue','ok',1.1)+L.text(50,25,'zzz',10,'gray')+L.book(105,85,.6)+L.text(125,50,'🦋',14),
"these days":L=>L.bg('plain')+L.calendar(50,55,1.2)+L.laptop(115,75,1)+L.text(50,90,'now',9),
"usually":L=>L.bg('plain')+[25,45,65,85,105].map((x,i)=>i<4?L.check(x,45,.45):L.cross(x,45,.45)).join('')+L.text(125,50,'☕',14),
"at present":L=>L.bg('plain')+L.clock(55,50,1.3)+L.text(115,55,'NOW',16,'red'),
"whenever":L=>L.bg('room')+L.bell(45,40,1)+L.arrow(65,45,95,45,'gray',2)+P(L,125,'blue','shock',1),
"sometimes":L=>L.bg('plain')+[25,45,65,85,105,125].map((x,i)=>i%3==0?L.check(x,50,.45):L.cross(x,50,.4)).join(''),
"often":L=>L.bg('plain')+[25,45,65,85,105,125].map((x,i)=>i!=3?L.check(x,50,.45):L.cross(x,50,.4)).join(''),
"knowledgeable":L=>L.bg('plain')+P(L,50,'pink','happy',1.2)+L.book(105,85,.8,'blue')+L.book(105,70,.8,'red')+L.book(105,55,.8,'green')+L.book(135,85,.8,'purple'),
"distance learning":L=>L.bg('room')+L.house(40,92,.9,'orange')+`<path d="M60 50 q20 -25 40 0" stroke="#9ca3af" stroke-dasharray="3 3" fill="none"/>`+L.laptop(120,85,1)+L.wifi(80,30,.6),
"tutorial":L=>L.bg('room')+P(L,40,'navy','happy',1)+L.person(90,92,.8,'pink','ok')+L.person(125,92,.8,'teal','ok')+L.book(108,60,.5,'blue'),
"special needs":L=>L.bg('plain')+`<circle cx="80" cy="75" r="14" fill="none" stroke="#3b82f6" stroke-width="4"/>`+L.person(80,72,.8,'teal','happy')+L.hands(125,55,.7)+L.heart(40,40,.6),
"academic":L=>L.bg('plain')+`<path d="M40 45 h80 M45 45 v40 M65 45 v40 M95 45 v40 M115 45 v40 M40 85 h80 M35 45 l45 -25 l45 25z" stroke="#6b7280" stroke-width="4" fill="#e5e7eb"/>`,
"plagiarise":L=>L.bg('plain')+L.doc(45,75,1.3)+L.arrow(65,55,95,55,'red',2)+L.doc(115,75,1.3)+L.text(80,25,'COPY',9,'red')+L.no(140,30,.5),
"self-study":L=>L.bg('night')+L.bulb(80,20,.6)+P(L,80,'pink','ok',1.2)+L.book(80,92,.8,'purple'),
"mock exam":L=>L.bg('room')+EX(L,55,82,1.4)+L.text(55,92,'practice',7)+P(L,120,'blue','sad',1),
"cram":L=>L.bg('red')+`<rect x="40" y="35" width="50" height="45" fill="#c4b5fd" stroke="#3a2a28"/>`+L.book(65,58,.7,'red')+L.book(55,72,.7,'blue')+L.book(78,72,.7,'green')+P(L,125,'blue','shock',1),
"face up to":L=>L.bg('plain')+P(L,45,'blue','angry',1.2)+EX(L,115,80,1.5),
"brush up (on)":L=>L.bg('plain')+L.book(60,75,1.4,'gray')+`<rect x="95" y="30" width="10" height="35" fill="#b45309"/><rect x="90" y="65" width="20" height="12" fill="#facc15"/>`+L.text(60,30,'✨',12),
"read up (on/about)":L=>L.bg('room')+P(L,50,'pink','ok',1.1)+L.book(105,85,.7,'blue')+L.book(105,70,.7,'red')+L.book(105,55,.7,'green')+L.arrow(130,80,130,45,'green',2),
"right now":L=>L.bg('plain')+L.watch?L.clock(55,50,1.2)+L.text(115,55,'RIGHT NOW!',11,'red'):'',
"at the moment":L=>L.bg('plain')+P(L,50,'blue','ok',1.1)+L.book(80,75,.6,'blue')+L.clock(125,45,.8),
"this week (month, year, etc)":L=>L.bg('plain')+L.calendar(80,50,1.6)+`<rect x="62" y="48" width="36" height="6" fill="#facc15" opacity=".7"/>`,
"every now and then":L=>L.bg('plain')+`<path d="M15 60 h130" stroke="#d1d5db" stroke-width="2"/>`+[30,75,125].map(x=>L.star(x,60,.5)).join(''),
"always":L=>L.bg('plain')+`<path d="M15 60 h130" stroke="#22a565" stroke-width="2"/>`+[25,45,65,85,105,125].map(x=>L.check(x,45,.4)).join('')+L.text(80,85,'∞',18,'purple'),
"for now":L=>L.bg('plain')+L.hourglass(60,50,1.2)+L.text(115,55,'for now…',10,'gray'),
"swot up (on)":L=>L.bg('night')+P(L,70,'pink','angry',1.2)+L.book(70,92,.8)+L.text(120,30,'🦉',20)+L.cup(130,85,.6),
"take in":L=>L.bg('plain')+L.book(40,60,1,'blue')+L.arrow(60,55,90,50,'green',2)+L.brain(118,50,1),
"figure out":L=>L.bg('plain')+P(L,50,'pink','ok',1.1)+L.puzzle(110,50,1,'blue')+L.check(130,25,.5),
"think over":L=>L.bg('plain')+P(L,50,'blue','ok',1.2)+L.thought(110,35,'',18)+L.doc(110,40,.4),
"think through":L=>L.bg('plain')+L.text(30,50,'1',12)+L.arrow(40,45,60,45,'gray',2)+L.text(70,50,'2',12)+L.arrow(80,45,100,45,'gray',2)+L.text(110,50,'3',12)+L.brain(80,80,.6),
"puzzle out":L=>L.bg('plain')+L.puzzle(45,45,.9,'blue')+L.puzzle(70,45,.9,'orange')+L.puzzle(45,70,.9,'green')+P(L,125,'pink','ok',1),
"mull over":L=>L.bg('room')+L.cup(55,80,1.3)+P(L,115,'blue','ok',1)+L.thought(80,30,'',10),
"piece together":L=>L.bg('plain')+L.doc(40,50,.7)+L.doc(60,85,.7)+L.arrow(70,50,95,55,'gray',2)+L.puzzle(120,55,1.2,'purple'),
"hit upon":L=>L.bg('gold')+P(L,60,'pink','shock',1.2)+L.bulb(100,30,1)+L.bolt(125,50,.6),
"come (a)round (to)":L=>L.bg('plain')+P(L,80,'blue','happy',1.2)+`<path d="M40 60 a40 40 0 0 1 80 0" stroke="#8b5cf6" stroke-width="2.5" fill="none"/>`+L.text(35,75,'no',9,'red')+L.text(125,75,'yes',9,'green'),
"come up with":L=>L.bg('plain')+P(L,55,'pink','happy',1.2)+L.bulb(100,35,1)+L.arrow(100,75,100,55,'green',2),
"think up":L=>L.bg('plain')+P(L,50,'blue','happy',1.2)+TH(L,110,35,'my dog ate it',26),
"make out":L=>L.bg('plain')+P(L,45,'blue','ok',1)+L.magnifier(85,45,.7)+`<g opacity=".4">`+L.text(125,55,'abc',12)+`</g>`,
"by all accounts":L=>L.bg('room')+L.crowd(80,95,4,.7)+L.bubble(40,30,'Yes!',24)+L.bubble(80,25,'True!',28)+L.bubble(120,30,'Yes!',24),
"today":L=>L.bg('plain')+L.calendar(80,55,1.6)+L.text(80,60,'TODAY',8,'red'),
"now":L=>L.bg('plain')+L.text(80,62,'NOW',30,'red'),
"take into account":L=>L.bg('plain')+L.scale(80,70,1.2,0)+L.doc(48,40,.5)+L.clock(112,40,.4)+P(L,140,'navy','ok',.6),
"associate sth with":L=>L.bg('plain')+L.text(45,55,'📚',22)+L.chain(80,50,.9)+L.text(120,55,'😰',22),
"hang in the balance":L=>L.bg('plain')+L.scale(80,75,1.4,0)+L.text(80,20,'?',14,'red')+L.doc(48,45,.5),
"on a daily basis":L=>L.bg('plain')+L.calendar(55,55,1.3)+[0,1,2,3].map(i=>L.check(100+i*12,55,.3)).join(''),
"contrary to popular belief":L=>L.bg('plain')+L.crowd(50,95,4,.6)+B(L,50,40,'A!')+L.arrow(75,45,100,45,'gray',2)+L.text(125,50,'B ✓',14,'green'),
"beyond belief":L=>L.bg('plain')+P(L,80,'blue','shock',1.4)+L.text(40,40,'!!',14,'red')+L.text(120,40,'!!',14,'red'),
"rack your brain(s)":L=>L.bg('plain')+P(L,60,'blue','angry',1.3)+L.brain(115,40,.8)+L.drop(40,40,.4)+L.text(120,75,'think!',8,'red'),
"brainchild (of)":L=>L.bg('gold')+P(L,55,'pink','happy',1.2)+L.heart(80,40,.4)+L.bulb(115,50,1),
"jump/leap to conclusions":L=>L.bg('plain')+L.person(50,70,1,'blue','shock')+`<path d="M40 85 q40 -50 80 0" stroke="#8b5cf6" stroke-dasharray="4 3" fill="none"/>`+L.flag(125,85,.8,'red'),
"foregone conclusion":L=>L.bg('plain')+L.trophy(55,55,1.1)+L.text(115,55,'100%',16,'green'),
"under consideration":L=>L.bg('room')+L.doc(60,80,1.4)+L.magnifier(80,45,.8)+P(L,130,'navy','ok',.9),
"out of consideration for":L=>L.bg('room')+P(L,50,'pink','happy',1.1)+L.heart(80,40,.6)+P(L,120,'teal','sad',.9)+L.text(80,80,'🤫',12),
"cast doubt on":L=>L.bg('plain')+L.doc(60,80,1.4)+L.cloud(80,30,1.3,'#9ca3af')+L.text(115,65,'?',18,'red'),
"without a doubt":L=>L.bg('plain')+P(L,50,'pink','happy',1.2)+L.check(115,50,1.4),
"focus on":L=>L.bg('plain')+L.target(80,50,1.6)+L.arrow(20,50,62,50,'red',2.5),
"main/primary focus":L=>L.bg('room')+`<path d="M80 5 l-30 85 h60z" fill="#fef08a" opacity=".7"/>`+L.book(80,80,1,'red')+L.text(80,30,'#1',10),
"under the impression that":L=>L.bg('plain')+P(L,50,'blue','happy',1.1)+TH(L,110,35,'exam = easy',24)+L.cross(140,75,.4),
"first impressions":L=>L.bg('room')+P(L,45,'pink','happy',1)+L.hands(80,60,.7)+P(L,115,'navy','ok',1)+L.text(80,25,'1st',10,'purple'),
"make a mental note":L=>L.bg('plain')+P(L,55,'pink','ok',1.2)+L.thought(110,35,`<rect x="102" y="28" width="16" height="14" fill="#fde68a"/>`,16),
"mental arithmetic":L=>L.bg('plain')+P(L,50,'pink','ok',1.2)+TH(L,112,35,'17×3=51',22),
"make up your mind":L=>L.bg('plain')+P(L,50,'blue','happy',1.1)+L.signpost(115,90,1,'A','B')+L.check(135,40,.5),
"slip/cross your mind":L=>L.bg('plain')+P(L,60,'blue','shock',1.2)+L.calendar(115,40,.7)+`<path d="M95 70 q15 10 30 0" stroke="#9ca3af" stroke-dasharray="3 3" fill="none"/>`+L.text(130,85,'oops',8,'red'),
"in two minds (about)":L=>L.bg('plain')+P(L,80,'blue','sad',1.2)+TH(L,40,30,'yes',14)+TH(L,120,30,'no',14),
"a one-track mind":L=>L.bg('plain')+`<path d="M10 75 h140" stroke="#6b7280" stroke-width="4"/><path d="M10 75 h140" stroke="#d6a86a" stroke-width="2" stroke-dasharray="2 6"/>`+L.text(80,50,'🍩 🍩 🍩',14),
"get/come straight to the point":L=>L.bg('plain')+P(L,40,'navy','ok',1.1)+L.arrow(60,50,120,50,'red',3)+L.target(135,50,.6),
"under the misapprehension that":L=>L.bg('plain')+P(L,50,'blue','happy',1.1)+TH(L,110,35,'Fri = Sat',20)+L.cross(140,75,.5),
"beyond your wildest dreams":L=>L.bg('night')+L.star(30,25,.6)+L.star(130,20,.7)+P(L,80,'pink','happy',1.3)+L.trophy(125,70,.7)+L.crown(80,25,.5),
"a dream come true":L=>L.bg('gold')+P(L,60,'pink','happy',1.3)+L.doc(115,80,1)+L.text(115,45,'C2 ✓',10,'green')+L.star(135,25,.6),
"put into perspective":L=>L.bg('sky')+L.mountain(110,92,1.5)+`<circle cx="45" cy="85" r="5" fill="#9ca3af"/>`+L.text(45,70,'tiny',8)+L.text(110,30,'big',9,'white'),
"a sense of perspective":L=>L.bg('plain')+L.scale(80,70,1.3,.15)+L.text(48,45,'small',7)+L.text(112,30,'BIG',8),
"beg the question":L=>L.bg('plain')+P(L,45,'blue','ok',1)+B(L,55,35,'I\'m best')+L.text(120,60,'why?',16,'purple'),
"in principle":L=>L.bg('plain')+L.doc(50,80,1.4)+L.text(50,40,'PLAN',8)+L.text(115,55,'✓ ?',16,'green'),
"a matter/an issue of principle":L=>L.bg('plain')+P(L,60,'pink','angry',1.2)+L.scale(120,70,.8,0)+L.heart(120,30,.5),
"out of the question":L=>L.bg('plain')+P(L,45,'navy','angry',1.1)+L.no(115,50,1.4),
"make sense (of)":L=>L.bg('plain')+L.text(45,55,'?!#',14,'red')+L.arrow(70,50,95,50,'gray',2)+L.check(120,50,1),
"from time to time":L=>L.bg('plain')+`<path d="M15 60 h130" stroke="#d1d5db" stroke-width="2"/>`+[35,100].map(x=>L.star(x,60,.5)).join('')+L.clock(130,30,.5),
"most/much of the time":L=>L.bg('plain')+L.pie(80,50,1.5),
"it's/that's the last time":L=>L.bg('plain')+P(L,50,'blue','angry',1.2)+B(L,110,40,'NEVER again!')+L.no(130,75,.4),
"come to your senses":L=>L.bg('plain')+P(L,70,'blue','shock',1.2)+L.bulb(115,40,.8)+L.text(30,40,'🌀',14),
"common sense":L=>L.bg('rain'==='x'?'sky':'sky')+P(L,60,'pink','happy',1.1)+L.rain(110,20,.6)+`<path d="M100 50 q15 -20 30 0z" fill="#ef4444"/><path d="M115 50 v25" stroke="#3a2a28" stroke-width="2"/>`,
"look on the bright side":L=>L.bg('plain')+L.cloud(50,30,1.2,'#9ca3af')+L.sun(115,30,1)+P(L,90,'pink','happy',1)+L.arrow(100,55,110,45,'gold',2),
"take sides":L=>L.bg('plain')+P(L,30,'blue','angry',.9)+P(L,130,'pink','angry',.9)+P(L,80,'teal','ok',.9)+L.arrow(90,40,115,40,'pink',2),
"set/put the record straight":L=>L.bg('plain')+P(L,45,'pink','ok',1.1)+L.doc(110,80,1.3)+L.cross(100,50,.3)+L.check(120,62,.4),
"take a dim/poor view of":L=>L.bg('night')+P(L,60,'navy','angry',1.2)+L.text(115,55,'👎',22),
"with a view to":L=>L.bg('plain')+P(L,40,'pink','ok',1)+L.stairs(90,90,.9,'teal')+L.target(135,30,.6),
"on balance":L=>L.bg('plain')+L.scale(80,70,1.4,.1)+L.text(48,42,'+++',10,'green')+L.text(112,52,'–',12,'red'),
"go to your head":L=>L.bg('plain')+P(L,80,'blue','happy',1.3)+L.crown(80,30,.8)+`<path d="M55 20 q25 -15 50 0" stroke="#8b5cf6" stroke-width="2" fill="none"/>`,
"have your wits about you":L=>L.bg('plain')+P(L,60,'pink','ok',1.2)+L.eye(60,18,.5)+L.brain(115,45,.8)+L.bolt(135,70,.5),
"in the dark (about)":L=>L.bg('night')+P(L,80,'teal','shock',1.2)+L.text(120,40,'?',14,'white'),
"know what's what":L=>L.bg('plain')+P(L,50,'pink','happy',1.2)+L.doc(105,80,1)+L.check(130,45,.6),
"not have a leg to stand on":L=>L.bg('plain')+P(L,60,'blue','sad',1.2)+`<rect x="100" y="80" width="40" height="5" fill="#d6a86a"/><path d="M110 85 l-6 10 M130 85 v10" stroke="#d6a86a" stroke-width="3"/>`+L.cross(120,50,.6),
"not see the wood for the trees":L=>L.bg('green')+[25,50,75,100,125].map(x=>L.tree(x,92,.8,'green')).join('')+L.person(80,98,.6,'blue','shock'),
"put two and two together":L=>L.bg('plain')+L.text(30,55,'2',18)+L.text(55,55,'+',16)+L.text(80,55,'2',18)+L.text(105,55,'=',16)+L.text(130,55,'4',18,'green'),
"slow on the uptake":L=>L.bg('plain')+P(L,50,'teal','ok',1.1)+L.text(115,55,'🐌',24)+L.text(115,85,'…huh?',8,'gray'),
"quick on the uptake":L=>L.bg('plain')+P(L,50,'pink','happy',1.1)+L.bolt(105,45,1)+L.check(130,70,.5),
"ring a bell":L=>L.bg('plain')+P(L,50,'blue','ok',1.1)+L.bell(110,45,1.1)+`<path d="M90 35 l-6 -4 M130 35 l6 -4" stroke="#facc15" stroke-width="2"/>`,
"round the bend":L=>L.bg('plain')+P(L,60,'blue','shock',1.2)+L.text(60,25,'🌀',16)+`<path d="M100 85 q30 0 30 -30 q0 -20 -20 -20" stroke="#6b7280" stroke-width="5" fill="none"/>`,
"split hairs":L=>L.bg('plain')+L.magnifier(70,50,1.3)+`<path d="M50 50 h40" stroke="#3a2a28" stroke-width="1"/><path d="M90 50 l10 -3 M90 50 l10 3" stroke="#3a2a28" stroke-width="1"/>`+L.text(125,80,'tiny!',9,'red'),
"take stock (of)":L=>L.bg('room')+L.box(40,90,.8)+L.box(65,90,.8)+L.box(52,70,.8)+L.doc(105,80,1)+P(L,140,'navy','ok',.8),
};
D["right now"]=L=>L.bg('plain')+L.clock(55,50,1.2)+L.text(115,55,'RIGHT NOW!',11,'red');
D["common sense"]=L=>L.bg('sky')+P(L,60,'pink','happy',1.1)+L.rain(110,20,.6)+`<path d="M98 50 q17 -22 34 0z" fill="#ef4444"/><path d="M115 50 v25" stroke="#3a2a28" stroke-width="2"/>`;
Object.assign(CSC,D);})();

const WSC={
"concrete plans":L=>L.bg('room')+L.person(45,92,1.1,'orange','sad')+L.doc(110,80,1.4)+L.text(110,52,'?',16,'red'),
"have jobs lined up":L=>L.bg('room')+L.person(40,92,1.1,'teal','happy')+L.tie(90,60,.7)+L.tie(112,60,.7)+L.tie(134,60,.7)+L.check(112,30,.6),
"rush into (doing sth)":L=>L.bg('plain')+L.person(60,92,1.2,'orange','shock')+`<path d="M15 55 h25 M10 65 h28 M18 75 h22" stroke="#9ca3af" stroke-width="3"/>`+L.doc(120,85,.8)+L.text(120,45,'!',14,'red'),
"need a change of scenery":L=>L.bg('room')+L.person(45,92,1.1,'orange','sad')+L.thought(110,35,L.mountain(110,48,.4)+L.sun(122,28,.3),22),
"buy (me) some time":L=>L.bg('plain')+L.person(45,92,1.1,'orange','happy')+L.hourglass(105,50,1)+L.text(135,50,'+',16,'green'),
"harm my job prospects":L=>L.bg('plain')+L.person(40,92,1,'orange','shock')+L.chart(110,85,1,'down','red')+L.tie(110,25,.5),
"scheme":L=>L.bg('plain')+L.doc(55,82,1.5)+L.text(55,36,'PROGRAMME',6,'navy')+L.globe(115,50,.9),
"right up my street":L=>L.bg('city')+L.person(60,92,1.2,'orange','happy')+L.signpost(120,92,1,'MY ST','')+L.heart(60,25,.5),
"pinch myself":L=>L.bg('night')+L.building(25,95,.7,'gray',60)+L.building(140,95,.7,'gray',70)+L.person(80,92,1.3,'orange','shock')+L.text(105,55,'🤏',14),
"start afresh":L=>L.bg('green')+L.seed(60,85,1.2)+L.person(115,92,1,'orange','happy')+L.sun(30,25,.6),
"broaden my horizons":L=>L.bg('sky')+L.person(80,92,1.1,'orange','happy')+L.arrow(60,45,15,45,'green',2.5)+L.arrow(100,45,145,45,'green',2.5)+L.globe(80,22,.5),
"plain sailing":L=>L.bg('sea')+L.water(72)+L.ship(80,72,1.2,'brown',true)+L.sun(130,25,.8),
"full of life":L=>L.bg('city')+L.crowd(80,95,5,.7)+L.text(40,30,'🎉',14)+L.text(120,30,'🎶',14),
"vibrant":L=>L.bg('night')+L.building(40,95,.9,'purple',60)+L.building(110,95,.9,'teal',70)+L.star(75,25,.6)+L.text(80,85,'✨',14),
"head overseas":L=>L.bg('sky')+L.person(40,92,1.1,'orange','happy')+L.plane(110,40,1)+L.arrow(75,70,140,60,'blue',2),
"turning to the other side of the argument":L=>L.bg('plain')+L.scale(80,70,1.3,0)+L.text(48,40,'+',14,'green')+L.text(112,40,'–',16,'red')+L.arrow(60,20,100,20,'purple',2),
"start a new life from scratch":L=>L.bg('plain')+L.box(55,90,1)+L.person(110,92,1.1,'orange','ok')+L.text(55,45,'0',20,'purple'),
"weigh up the pros and cons":L=>L.bg('plain')+L.person(30,92,.9,'orange','ok')+L.scale(100,70,1.2,.1)+L.text(72,40,'pros',8,'green')+L.text(128,48,'cons',8,'red'),
"it is a common sight to (see)":L=>L.bg('room')+L.eye(40,45,1)+L.crowd(110,95,4,.6)+L.text(110,40,'📺',14),
"spend hours on end (doing)":L=>L.bg('room')+L.sofa(70,90,1,'purple')+L.person(70,88,.8,'teal','ok')+`<rect x="110" y="45" width="35" height="25" fill="#1f2937"/>`+L.clock(30,30,.7),
"youngsters":L=>L.bg('sky')+L.person(45,92,.7,'teal','happy')+L.person(80,92,.75,'pink','happy')+L.person(115,92,.7,'blue','happy'),
"a way of attempting to (do sth)":L=>L.bg('city')+L.camera(55,50,1)+L.arrow(80,50,110,50,'gray',2)+L.target(130,50,.7),
"the sight of":L=>L.bg('room')+L.person(40,92,1.1,'orange','shock')+L.eye(40,20,.5)+L.camera(115,45,.9),
"part of daily life":L=>L.bg('plain')+L.calendar(50,55,1.1)+L.phone(105,80,1)+L.cup(140,85,.6),
"patrol city streets":L=>L.bg('city')+L.road()+L.person(60,80,1,'navy','ok')+`<path d="M46 40 h28 l-4 -8 h-20z" fill="#1e3a8a"/>`+L.building(130,78,.6,'gray',40),
"both ups and downs":L=>L.bg('sky')+`<path d="M10 80 q20 -60 40 -10 t40 -20 t40 10 t25 -40" stroke="#ef4444" stroke-width="4" fill="none"/>`+L.text(30,95,'😀😢',10),
"weigh up":L=>L.bg('room')+L.person(45,92,1.2,'orange','ok')+L.scale(115,70,1.1,-.1)+L.thought(80,25,'',8),
"the grass is not always greener on the other side":L=>L.bg('plain')+`<rect x="10" y="70" width="65" height="25" fill="#86efac"/><rect x="85" y="70" width="65" height="25" fill="#22a565"/><path d="M80 45 v50" stroke="#b45309" stroke-width="4"/>`+L.person(45,72,.8,'orange','sad')+L.text(118,55,'?',16,'purple'),
};

const LSC={};(()=>{
const COT=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-30" y="-30" width="60" height="26" fill="none" stroke="#b45309" stroke-width="3"/>${[-20,-10,0,10,20].map(v=>`<path d="M${v} -30 v26" stroke="#b45309" stroke-width="2"/>`).join('')}<path d="M-30 -4 v12 M30 -4 v12" stroke="#b45309" stroke-width="3"/></g>`;
const BIKE=(x,y,s=1,c='#3b82f6')=>`<g transform="translate(${x} ${y}) scale(${s})"><circle cx="-16" cy="0" r="10" fill="none" stroke="#374151" stroke-width="2.5"/><circle cx="16" cy="0" r="10" fill="none" stroke="#374151" stroke-width="2.5"/><path d="M-16 0 l10 -16 h16 l6 16 M-6 -16 l8 16 l14 -16 M22 -16 v-6 h-6" stroke="${c}" stroke-width="2.5" fill="none"/></g>`;
const ICE=(x,y,w=60,h=18)=>`<path d="M${x-w/2} ${y} l6 -${h} h${w-14} l8 ${h}z" fill="#e0f2fe" stroke="#7dd3fc" stroke-width="2"/>`;
const PEN=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="-10" rx="7" ry="11" fill="#111827"/><ellipse cx="0" cy="-8" rx="4.5" ry="8" fill="#fff"/><circle cx="0" cy="-19" r="5" fill="#111827"/><path d="M-1 -19 l4 1 l-4 1z" fill="#f59e0b"/></g>`;
Object.assign(LSC,{
"sharp edges":L=>L.bg('room')+COT(80,80,1.2)+`<path d="M44 44 l-8 -10 l10 4z" fill="#9ca3af"/>`+L.cross(120,30,.7)+L.text(40,25,'!',14,'red'),
"brakes":L=>L.bg('room')+COT(80,78,1.1)+`<circle cx="47" cy="90" r="5" fill="#374151"/><circle cx="113" cy="90" r="5" fill="#374151"/>`+L.no(135,35,.6)+L.text(135,62,'brake',7,'red'),
"drop down":L=>L.bg('room')+COT(70,85,1.1)+L.arrow(120,35,120,75,'blue',3)+L.person(140,92,.7,'pink','sad'),
"niggle":L=>L.bg('plain')+COT(60,80,1)+L.check(60,30,.6)+L.text(120,55,'😕',20)+L.text(120,85,'tiny problem',7,'gray'),
"prospectus":L=>L.bg('room')+L.book(55,70,1.4,'blue')+L.text(55,40,'DIPLOMA',7,'navy')+L.person(120,92,1,'teal','happy'),
"disturbing":L=>L.bg('plain')+L.person(50,92,1.2,'pink','shock')+L.moneybag(110,80,.8)+L.text(110,40,'😟',18),
"Pedal Power":L=>L.bg('sky')+BIKE(80,78,1.4)+L.heart(80,25,.6)+L.text(80,98,'PEDAL POWER',8,'green'),
"carpenters":L=>L.bg('room')+L.person(50,92,1.1,'orange','happy')+L.hammer(85,55,.8)+`<rect x="100" y="70" width="45" height="8" fill="#d6a86a"/>`,
"radius":L=>L.bg('plain')+`<circle cx="80" cy="52" r="38" fill="#dbeafe" stroke="#3b82f6" stroke-width="2" stroke-dasharray="4 3"/><path d="M80 52 h38" stroke="#ef4444" stroke-width="2"/>`+L.house(80,60,.5)+L.text(100,47,'3 km',8,'red'),
"secure":L=>L.bg('plain')+L.lock(60,55,1.4)+L.moneybag(115,75,.9),
"constant supply":L=>L.bg('plain')+BIKE(30,70,.7)+BIKE(70,70,.7)+BIKE(110,70,.7)+L.arrow(20,35,140,35,'green',2.5)+L.text(80,95,'never stops',8,'green'),
"strip it down":L=>L.bg('room')+`<circle cx="40" cy="70" r="12" fill="none" stroke="#374151" stroke-width="3"/>`+`<path d="M70 75 l25 -15 M100 80 h20" stroke="#3b82f6" stroke-width="3"/>`+L.gear(130,55,.6)+L.hammer(80,35,.6),
"spare parts":L=>L.bg('plain')+L.gear(45,50,.8)+`<circle cx="85" cy="55" r="12" fill="none" stroke="#374151" stroke-width="3"/>`+L.box(125,80,.8)+L.text(80,92,'replace',8,'gray'),
"consignment of":L=>L.bg('sea')+L.water(72)+L.ship(80,72,1.2,'brown',false)+L.box(70,52,.5)+L.box(90,52,.5),
"bring in funds":L=>L.bg('room')+L.crowd(50,95,3,.6)+L.arrow(80,55,110,55,'green',2.5)+L.moneybag(130,70,.9),
"Antarctica":L=>L.bg('snow')+L.mountain(55,80,1.2,'#e0f2fe')+PEN(110,85,1.2)+PEN(130,88,.9),
"uninhabited":L=>L.bg('snow')+ICE(80,80,120,20)+L.no(80,40,1),
"ice-cap":L=>L.bg('snow')+`<path d="M15 80 q65 -60 130 0z" fill="#e0f2fe" stroke="#7dd3fc" stroke-width="2"/>`+L.drop(80,60,.6),
"break off":L=>L.bg('sea')+L.water(70)+ICE(50,70,70,25)+`<path d="M100 72 l8 -22 h24 l4 22z" fill="#e0f2fe" stroke="#7dd3fc" stroke-width="2" transform="rotate(10 115 60)"/>`+L.arrow(90,45,105,50,'blue',2),
"freeze over":L=>L.bg('snow')+`<rect x="0" y="62" width="160" height="38" fill="#bae6fd"/>`+L.snow(40,30,.9)+L.snow(120,25,.9)+L.ice(80,75,.8),
"cost-effective way":L=>L.bg('plain')+L.coin(40,55,1)+L.arrow(60,50,95,50,'green',2.5)+L.trophy(120,60,.9),
"summers-only stations":L=>L.bg('snow')+L.sun(130,25,.9)+`<rect x="40" y="55" width="45" height="28" fill="#ef4444"/><path d="M38 55 l24 -14 l25 14z" fill="#991b1b"/>`+L.calendar(120,80,.5),
"be based (on/at)":L=>L.bg('snow')+`<rect x="60" y="50" width="55" height="32" fill="#3b82f6"/>`+L.pin(88,35,.9,'red')+L.person(35,92,.9,'orange','happy'),
"self-contained communities":L=>L.bg('snow')+`<rect x="25" y="40" width="110" height="45" rx="6" fill="#fff" stroke="#3a2a28"/>`+L.crowd(60,82,3,.5)+L.cup(105,78,.5)+L.bulb(120,55,.5),
"spare time":L=>L.bg('room')+L.sofa(80,90,1.1,'purple')+L.person(80,88,.8,'orange','happy')+L.clock(130,30,.6),
"satellite link":L=>L.bg('night')+`<rect x="95" y="15" width="20" height="10" fill="#9ca3af"/><rect x="80" y="17" width="12" height="6" fill="#3b82f6"/><rect x="118" y="17" width="12" height="6" fill="#3b82f6"/>`+`<path d="M60 75 L100 30" stroke="#facc15" stroke-dasharray="3 3"/>`+L.building(50,95,.6,'gray',30)+L.wifi(60,60,.5,'yellow'),
"ice-shelf":L=>L.bg('sea')+L.water(68)+`<path d="M0 50 h120 l10 20 h-130z" fill="#e0f2fe" stroke="#7dd3fc" stroke-width="2"/>`+`<rect x="40" y="35" width="30" height="15" fill="#ef4444"/>`,
"sledges":L=>L.bg('snow')+`<path d="M30 75 h90 q10 0 12 -8" stroke="#374151" stroke-width="3" fill="none"/><rect x="40" y="58" width="70" height="14" fill="#b45309"/>`+L.box(60,58,.5)+L.box(85,58,.5),
"build-ups":L=>L.bg('snow')+`<rect x="55" y="50" width="50" height="35" fill="#9ca3af"/><path d="M20 90 q40 -55 120 -10 v20 h-120z" fill="#fff" stroke="#bae6fd"/>`+L.snow(130,25,.7),
"crushed":L=>L.bg('snow')+`<path d="M45 85 l15 -12 l20 6 l18 -10 l17 16z" fill="#6b7280"/><path d="M20 70 q60 -50 120 0 v20 h-120z" fill="#fff" opacity=".9"/>`+L.text(80,30,'💥',16),
"platforms":L=>L.bg('snow')+`<rect x="45" y="35" width="70" height="25" fill="#ef4444"/><path d="M52 60 v28 M108 60 v28 M80 60 v28" stroke="#374151" stroke-width="4"/>`+L.arrow(135,85,135,45,'green',2),
"polar climate":L=>L.bg('snow')+L.snow(40,30,1)+L.snow(120,35,.8)+L.person(80,92,1.1,'navy','shock')+L.text(130,80,'-40°',10,'blue'),
"rations":L=>L.bg('snow')+L.box(45,85,.8)+L.box(75,85,.8)+L.box(60,65,.8)+L.person(125,92,.9,'orange','happy'),
"fieldwork":L=>L.bg('snow')+L.person(55,92,1,'orange','ok')+L.magnifier(90,55,.7)+`<path d="M115 90 v-30 l15 6 l-15 6" stroke="#374151" fill="#ef4444"/>`,
"compact":L=>L.bg('plain')+`<rect x="25" y="35" width="50" height="45" fill="#d6a86a"/>`+L.arrow(80,55,100,55,'gray',2)+`<rect x="110" y="48" width="22" height="18" fill="#d6a86a"/>`+L.check(121,35,.4),
"freeze-drying":L=>L.bg('plain')+L.snow(40,45,1)+L.text(75,52,'+',14)+L.sun(110,45,.7)+L.text(80,90,'light food',8,'gray'),
"marine biologist":L=>L.bg('sea')+L.water(60)+L.person(45,92,1,'teal','happy')+L.magnifier(85,50,.6)+L.text(125,80,'🐟',16),
"at the cutting edge of science":L=>L.bg('plain')+L.rocket(60,60,1)+L.brain(115,45,.7)+L.star(120,80,.6),
});})();

const C5SC={};(()=>{const P=(L,x,c,m,s)=>L.person(x,92,s||1.1,c,m);const B=(L,x,y,t,w)=>L.bubble(x,y,t,w||Math.max(26,t.length*5.6));const T=(L,x,y,t,sz,c)=>L.text(x,y,t,sz||10,c||'purple');
const DESK=(x,y,w=60)=>`<rect x="${x-w/2}" y="${y}" width="${w}" height="6" fill="#b45309"/><path d="M${x-w/2+4} ${y+6} v18 M${x+w/2-4} ${y+6} v18" stroke="#b45309" stroke-width="3"/>`;
const SHOCK=(x,y)=>`<rect x="${x-14}" y="${y-18}" width="28" height="20" rx="3" fill="#6b7280"/><circle cx="${x}" cy="${y-8}" r="5" fill="#facc15"/>`;
Object.assign(C5SC,{
// Reading 1
"compile":L=>L.bg('room')+L.doc(35,80,.8)+L.doc(55,85,.8)+L.arrow(70,60,100,60,'gray',2)+L.book(125,80,1.2,'navy'),
"make order out of chaos":L=>L.bg('plain')+`<path d="M15 40 l15 20 l-10 10 l20 -5 l-5 20" stroke="#ef4444" stroke-width="2" fill="none"/>`+L.arrow(60,55,90,55,'green',2.5)+[0,1,2].map(i=>`<rect x="100" y="${35+i*15}" width="40" height="10" fill="#93c5fd"/>`).join(''),
"circumscribe":L=>L.bg('plain')+`<circle cx="80" cy="52" r="36" fill="none" stroke="#8b5cf6" stroke-width="3" stroke-dasharray="6 4"/>`+L.crowd(80,72,3,.5)+L.no(135,25,.5),
"conquer":L=>L.bg('sky')+L.mountain(90,92,1.6)+L.flag(90,30,.8,'red')+P(L,35,'navy','happy',1),
"lexical":L=>L.bg('plain')+L.book(50,70,1.2,'navy')+T(L,115,45,'A–Z',16)+T(L,115,70,'words',10,'gray'),
"heyday":L=>L.bg('gold')+L.chart(70,85,1.2,'up')+L.star(120,30,1)+L.crown(120,65,.6),
"heights of genius":L=>L.bg('sky')+L.stairs(70,92,1.2,'teal')+P(L,115,'navy','happy',.9)+L.bulb(115,25,.6),
"instalments":L=>L.bg('plain')+[0,1,2,3].map(i=>L.coin(30+i*28,60,.8)).join('')+L.calendar(130,35,.5),
"garret":L=>L.bg('night')+`<path d="M20 90 L80 25 L140 90z" fill="#b45309"/><rect x="65" y="55" width="30" height="20" fill="#fde68a"/>`+L.person(80,88,.5,'navy','ok'),
"fitted up":L=>L.bg('room')+DESK(80,70,90)+L.doc(55,70,.5)+L.doc(80,70,.5)+L.doc(105,70,.5),
"clerk":L=>L.bg('room')+DESK(80,62,100)+L.person(50,92,.8,'gray','ok')+L.person(110,92,.8,'gray','ok')+L.doc(80,62,.5),
"stationed on":L=>L.bg('room')+L.pin(80,25,.8,'red')+`<rect x="62" y="65" width="36" height="6" fill="#b45309"/><path d="M66 71 v20 M94 71 v20" stroke="#b45309" stroke-width="3"/>`+L.person(80,72,.8,'navy','ok'),
"rickety":L=>L.bg('room')+`<rect x="58" y="55" width="40" height="6" fill="#b45309" transform="rotate(-8 78 58)"/><path d="M62 62 l-4 28 M95 58 l6 30 M78 60 l2 30" stroke="#b45309" stroke-width="3"/>`+T(L,125,40,'wobble!',9,'red'),
"whilst":L=>L.bg('plain')+L.clock(45,50,1)+T(L,80,55,'+',16)+P(L,120,'navy','ok',.9),
"drawn from":L=>L.bg('room')+L.book(40,75,1,'blue')+L.book(40,50,1,'red')+L.arrow(60,60,95,60,'green',2.5)+L.doc(120,80,1.2),
"heroic":L=>L.bg('gold')+P(L,80,'navy','happy',1.3)+`<path d="M70 50 l-25 35 h22z" fill="#ef4444"/>`+L.star(125,30,.8),
"rival":L=>L.bg('plain')+L.book(50,70,1.2,'navy')+T(L,80,62,'VS',14,'red')+L.book(110,70,1.2,'gray')+L.trophy(50,25,.5),
"vicissitudes":L=>L.bg('sky')+`<path d="M10 70 q20 -45 40 0 t40 0 t40 0 t25 -20" stroke="#ef4444" stroke-width="4" fill="none"/>`+L.book(140,90,.6,'navy'),
"patronage":L=>L.bg('room')+P(L,40,'gold','happy',1)+L.moneybag(80,75,.8)+L.arrow(95,60,115,60,'green',2)+P(L,135,'navy','happy',.9),
"obscurity":L=>L.bg('plain')+`<g opacity=".35">`+L.person(80,92,1.2,'gray','ok')+`</g>`+L.cloud(80,40,1.8,'#d1d5db'),
"shelter":L=>L.bg('sky')+L.rain(80,15,1)+`<path d="M40 55 q40 -40 80 0z" fill="#ef4444"/><path d="M80 55 v30" stroke="#374151" stroke-width="2"/>`+L.person(80,92,.8,'navy','happy'),
"bower":L=>L.bg('green')+L.tree(45,92,1.2)+L.tree(115,92,1.2)+`<path d="M45 40 q35 -25 70 0" stroke="#22a565" stroke-width="8" fill="none"/>`+L.book(80,88,.6,'navy'),
"amidst":L=>L.bg('plain')+L.crowd(80,95,5,.7)+L.person(80,92,1.1,'navy','ok')+`<circle cx="80" cy="60" r="20" fill="none" stroke="#facc15" stroke-width="2"/>`,
"sorrow":L=>L.bg('night')+P(L,80,'navy','sad',1.3)+L.drop(70,40,.3)+L.cloud(80,15,1,'#6b7280'),
"subtleties of meaning":L=>L.bg('plain')+L.magnifier(80,50,1.3)+T(L,72,48,'big',7)+T(L,95,58,'large',6)+T(L,80,92,'tiny differences',8,'gray'),
"masterpiece":L=>L.bg('room')+`<rect x="45" y="20" width="70" height="55" fill="#fde68a" stroke="#b45309" stroke-width="5"/>`+L.book(80,62,.8,'navy')+L.star(130,25,.6),
"analogy":L=>L.bg('plain')+L.heart(45,50,1)+T(L,80,55,'≈',18)+L.gear(115,50,1),
"cornerstone":L=>L.bg('sky')+[0,1,2].map(r=>[0,1,2].map(c=>`<rect x="${45+c*24}" y="${35+r*16}" width="22" height="14" fill="${r==2&&c==0?'#8b5cf6':'#d1d5db'}"/>`).join('')).join('')+L.arrow(25,85,43,80,'purple',2),
"confer":L=>L.bg('plain')+P(L,45,'navy','happy',1)+L.trophy(85,55,.7)+L.arrow(98,55,115,55,'gold',2)+L.globe(135,55,.6),
"folklore":L=>L.bg('night')+L.book(70,75,1.2,'brown')+L.star(40,30,.6)+L.ghost(120,50,.8),
// Reading 2
"behavioural psychology":L=>L.bg('plain')+L.brain(55,50,1.1)+L.arrow(80,50,105,50,'gray',2)+P(L,130,'teal','ok',.8),
"from all walks of life":L=>L.bg('city')+[['blue','ok'],['pink','happy'],['gray','ok'],['green','happy'],['orange','ok']].map(([c,m],i)=>L.person(20+i*30,92,.8,c,m)).join('')+L.tie(80,45,.3),
"administer":L=>L.bg('room')+P(L,40,'teal','ok',1)+SHOCK(85,65)+L.bolt(120,45,.8),
"govern":L=>L.bg('plain')+L.doc(55,80,1.4)+T(L,55,40,'RULES',7,'navy')+P(L,120,'teal','ok',.9),
"simulate":L=>L.bg('room')+P(L,80,'gray','shock',1.2)+L.text(120,40,'🎭',18)+L.bolt(45,40,.6),
"emit":L=>L.bg('plain')+P(L,50,'gray','shock',1.1)+`<path d="M75 50 q10 -6 0 -12 M85 55 q15 -12 0 -24 M95 60 q20 -18 0 -36" stroke="#8b5cf6" stroke-width="2.5" fill="none"/>`,
"groan":L=>L.bg('plain')+P(L,55,'gray','sad',1.2)+B(L,115,40,'Ohhh…'),
"scream":L=>L.bg('red')+P(L,55,'gray','shock',1.2)+B(L,115,40,'AAAH!'),
"writhings":L=>L.bg('red')+`<g transform="rotate(-15 70 70)">`+L.person(70,92,1,'gray','sad')+`</g>`+`<path d="M110 45 q8 -8 0 -16 q-8 -8 0 -16" stroke="#ef4444" stroke-width="2" fill="none"/>`,
"expletive":L=>L.bg('red')+P(L,50,'gray','angry',1.1)+B(L,110,40,'#@%&!'),
"denounce":L=>L.bg('red')+P(L,45,'gray','angry',1.1)+L.mega(80,45,.8)+L.text(125,55,'👎',18),
"unfold":L=>L.bg('plain')+L.doc(40,75,.8)+L.arrow(60,55,80,55,'gray',2)+`<rect x="90" y="30" width="55" height="50" fill="#fff" stroke="#3a2a28"/>`+T(L,117,58,'1→2→3',8),
"balk (at)":L=>L.bg('room')+P(L,55,'teal','shock',1.1)+L.no(110,50,1)+SHOCK(110,90),
"mercy":L=>L.bg('plain')+P(L,55,'gray','sad',1.1)+L.text(110,55,'🙏',22)+L.heart(110,25,.5),
"for the sake of":L=>L.bg('plain')+P(L,45,'navy','ok',1)+L.arrow(65,50,95,50,'gray',2)+L.book(120,70,1,'navy')+T(L,120,35,'science',8),
"revulsion":L=>L.bg('plain')+P(L,55,'teal','angry',1.2)+L.text(115,50,'🤢',24),
"psychiatrist":L=>L.bg('room')+P(L,45,'navy','ok',1)+L.sofa(115,90,.8,'purple')+L.brain(115,40,.5),
"overwhelming":L=>L.bg('plain')+L.crowd(65,95,6,.6)+L.person(140,92,.6,'gray','sad')+T(L,65,30,'99%',12,'green'),
"lunatic":L=>L.bg('plain')+P(L,70,'gray','shock',1.2)+L.text(115,35,'🌀',18)+L.text(120,70,'🤪',16),
"fringe":L=>L.bg('plain')+`<circle cx="70" cy="55" r="32" fill="#dbeafe"/>`+L.crowd(70,72,4,.45)+L.person(135,92,.6,'red','ok')+L.arrow(120,60,100,58,'gray',1.5),
"repetition":L=>L.bg('plain')+[0,1,2].map(i=>L.doc(40+i*40,80,.8)).join('')+T(L,80,25,'again & again',9),
"fluster":L=>L.bg('red')+P(L,80,'teal','shock',1.3)+L.drop(55,40,.4)+L.drop(105,38,.4)+T(L,80,22,'?!',12,'red'),
"inclination":L=>L.bg('plain')+P(L,55,'navy','ok',1.1)+L.arrow(80,60,120,35,'purple',2.5)+L.thought(30,25,'',8),
"instinct":L=>L.bg('green')+L.person(55,92,1.1,'brown','shock')+L.text(110,50,'🐾',24)+L.bolt(85,35,.5),
"discharge":L=>L.bg('plain')+L.bottle(55,85,1.2,'blue','')+`<path d="M60 30 q20 -10 40 5 t30 0" stroke="#8b5cf6" stroke-width="3" fill="none"/>`,
"pent-up":L=>L.bg('plain')+`<rect x="50" y="35" width="60" height="50" rx="6" fill="#fde68a" stroke="#b45309" stroke-width="2"/>`+L.bolt(80,60,.8,'red')+L.lock(80,30,.5),
"primal":L=>L.bg('sky')+L.mountain(110,92,1.2)+L.person(55,92,1,'brown','angry')+L.fire(85,88,.5),
"urge":L=>L.bg('plain')+P(L,50,'navy','shock',1.1)+L.bolt(85,40,.8)+L.cup(125,80,.8),
"sociobiologist":L=>L.bg('plain')+P(L,45,'teal','ok',1)+L.text(100,45,'🧬',18)+L.crowd(125,95,2,.5),
"survival value":L=>L.bg('snow')+L.shield(60,50,1.1,'green')+L.person(115,92,.9,'brown','happy'),
"the hardships of life":L=>L.bg('plain')+L.mountain(110,92,1.3)+P(L,45,'brown','sad',1)+L.rain(110,25,.6),
"plain":L=>L.bg('sky')+`<rect x="0" y="70" width="160" height="30" fill="#bef264"/>`+L.sun(130,25,.7)+L.tree(30,75,.5),
"benevolent":L=>L.bg('gold')+P(L,70,'navy','happy',1.2)+L.heart(110,40,.8)+L.hands(115,75,.6),
"legitimacy":L=>L.bg('plain')+L.doc(55,80,1.3)+`<circle cx="62" cy="70" r="6" fill="#ef4444"/>`+L.scale(115,70,.8,0),
"surrender":L=>L.bg('plain')+P(L,65,'teal','sad',1.2)+L.flag(100,85,1,'white'),
"malevolent":L=>L.bg('night')+P(L,80,'dark','angry',1.3)+L.text(125,35,'😈',18),
"radically":L=>L.bg('plain')+`<circle cx="45" cy="55" r="18" fill="#93c5fd"/>`+L.arrow(68,55,92,55,'red',3)+`<path d="M105 40 l15 30 l15 -30z" fill="#ef4444"/>`,
"polar":L=>L.bg('plain')+T(L,30,58,'N',18,'blue')+`<path d="M45 52 h70" stroke="#3a2a28" stroke-width="2"/>`+T(L,130,58,'S',18,'red')+L.arrow(80,75,40,75,'blue',2)+L.arrow(80,75,120,75,'red',2),
"plausible":L=>L.bg('plain')+P(L,50,'navy','ok',1)+B(L,110,40,'makes sense')+L.check(130,75,.6),
"sort out":L=>L.bg('room')+L.box(40,90,.8)+L.box(120,90,.8)+L.doc(70,60,.5)+L.doc(90,50,.5)+L.arrow(60,40,35,60,'gray',1.5)+L.arrow(100,40,125,60,'gray',1.5),
"hard-wired":L=>L.bg('plain')+L.brain(70,50,1.2)+`<path d="M95 50 h30 v25" stroke="#facc15" stroke-width="3" fill="none"/>`+L.bolt(125,80,.4),
"dictate":L=>L.bg('plain')+L.text(55,45,'🧬',20)+L.arrow(75,45,100,45,'purple',2.5)+P(L,125,'teal','ok',.9),
"elucidate":L=>L.bg('room')+P(L,45,'navy','happy',1)+L.bulb(95,40,1)+`<rect x="110" y="55" width="40" height="28" fill="#fff" stroke="#3a2a28"/>`,
// Reading 3
"starve":L=>L.bg('plain')+P(L,55,'gray','sad',1.2)+`<circle cx="115" cy="70" r="18" fill="#fff" stroke="#9ca3af" stroke-width="2"/>`+T(L,115,40,'empty',8,'red'),
"exaggerate":L=>L.bg('plain')+`<circle cx="45" cy="60" r="6" fill="#ef4444"/>`+L.arrow(60,60,85,60,'gray',2)+`<circle cx="120" cy="55" r="28" fill="#ef4444"/>`+T(L,120,60,'!!!',12,'white'),
"transient":L=>L.bg('sky')+L.cloud(70,40,1.4,'#d1d5db')+L.hourglass(125,60,.8)+T(L,70,85,'short time',8,'gray'),
"cure":L=>L.bg('plain')+L.pill(50,55,1.4)+L.arrow(70,55,95,55,'green',2)+L.check(120,55,1),
"disjunction":L=>L.bg('plain')+`<rect x="15" y="40" width="55" height="25" fill="#93c5fd"/><rect x="90" y="40" width="55" height="25" fill="#fca5a5"/>`+T(L,42,57,'belief',8)+T(L,117,57,'reality',8)+T(L,80,85,'gap',10,'red'),
"lopsidedness":L=>L.bg('plain')+`<path d="M80 90 v-55" stroke="#3a2a28" stroke-width="4"/><path d="M35 25 L125 55" stroke="#3a2a28" stroke-width="4"/><rect x="20" y="25" width="30" height="22" fill="#ef4444"/><rect x="115" y="55" width="16" height="10" fill="#93c5fd"/><path d="M60 90 h40" stroke="#3a2a28" stroke-width="4"/>`,
"built into":L=>L.bg('plain')+L.laptop(70,80,1.3)+L.shield(70,50,.5,'green')+T(L,130,50,'inside',9),
"overstate":L=>L.bg('plain')+P(L,45,'green','shock',1)+B(L,110,35,'ALL forests GONE!'),
"issue a press release":L=>L.bg('room')+P(L,40,'green','ok',1)+`<rect x="80" y="25" width="65" height="55" fill="#fff" stroke="#3a2a28"/>`+T(L,112,40,'PRESS',9,'navy')+L.doc(112,78,.5),
"entitle":L=>L.bg('plain')+`<rect x="40" y="20" width="80" height="65" fill="#fff" stroke="#3a2a28"/>`+`<rect x="48" y="28" width="64" height="12" fill="#ef4444"/>`+T(L,80,37,'TITLE',8,'white'),
"overwhelmingly":L=>L.bg('plain')+L.pie(80,50,1.5)+T(L,80,95,'mostly',8,'gray'),
"selfless":L=>L.bg('green')+P(L,55,'green','happy',1.1)+L.heart(95,45,.7)+L.tree(130,92,.8),
"folk":L=>L.bg('sky')+L.crowd(80,95,5,.75),
"lobby":L=>L.bg('city')+`<path d="M95 30 l25 -12 l25 12z M98 30 h44 v40 h-44z" fill="#e5e7eb" stroke="#6b7280"/>`+L.crowd(50,95,3,.6)+L.mega(70,50,.5),
"scepticism":L=>L.bg('plain')+P(L,55,'navy','ok',1.2)+L.text(55,25,'🤨',14)+T(L,115,55,'really?',12),
"altruistic":L=>L.bg('gold')+P(L,50,'green','happy',1)+L.box(85,80,.6)+L.arrow(95,70,115,70,'green',2)+P(L,135,'gray','happy',.8),
"broadcaster":L=>L.bg('room')+`<rect x="30" y="25" width="70" height="50" fill="#1f2937"/>`+L.person(65,72,.6,'navy','ok')+L.mic(125,80,1),
"distortion":L=>L.bg('plain')+`<rect x="55" y="20" width="50" height="65" rx="25" fill="#bae6fd" stroke="#3a2a28"/>`+`<g transform="translate(80 85) scale(1.4 .7) translate(-80 -85)">`+L.person(80,85,.8,'navy','ok')+`</g>`,
"accused of":L=>L.bg('plain')+L.text(45,55,'👉',22)+L.cloud(115,45,1.2,'#9ca3af')+T(L,115,48,'El Niño',8,'white'),
"wreck":L=>L.bg('plain')+`<path d="M40 85 l15 -25 l20 10 l15 -30 l25 45z" fill="#9ca3af"/>`+L.text(80,30,'💥',18),
"ski-slopes":L=>L.bg('snow')+`<path d="M10 90 L130 30 L150 90z" fill="#fff" stroke="#bae6fd" stroke-width="2"/>`+L.text(90,55,'⛷️',16),
"meltwaters":L=>L.bg('sky')+L.mountain(60,75,1.3)+`<path d="M60 75 q30 10 50 20 h40" stroke="#3b82f6" stroke-width="5" fill="none"/>`+L.sun(130,25,.7),
"dispose of waste":L=>L.bg('city')+L.trash(80,75,1.4)+L.arrow(40,40,70,55,'gray',2),
"take up":L=>L.bg('plain')+`<rect x="20" y="25" width="120" height="65" fill="#e5e7eb" stroke="#6b7280"/><rect x="20" y="25" width="10" height="10" fill="#b45309"/>`+T(L,90,62,'tiny space',9,'gray'),
"intuition":L=>L.bg('plain')+P(L,55,'navy','ok',1.1)+L.heart(55,62,.35)+T(L,115,50,'I feel…',10),
"pressing health problem":L=>L.bg('red')+L.text(55,55,'🚑',26)+L.clock(120,45,.8)+T(L,120,85,'URGENT',9,'red'),
"sanitation":L=>L.bg('plain')+L.drop(55,50,1.3)+L.text(115,55,'🚰',22),
"catastrophic impact":L=>L.bg('red')+L.volcano(80,95,1.2)+L.text(130,30,'💥',16),
});})();


// ---------- Test 19 (Reading-Q12027 Parts 10-12) Hand-Drawn SVG Illustrations ----------
(()=>{
const P=(L,x,c,m,s)=>L.person(x,92,s||1.1,c,m);
const T=(L,x,y,t,sz,c)=>L.text(x,y,t,sz||10,c||'purple');
const B=(L,x,y,t,w)=>L.bubble(x,y,t,w||Math.max(28,t.length*5.4));
const MAG=(x,y,s=1,rot=0)=>`<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M-14 -14 v16 a14 14 0 0 0 28 0 v-16 h-6 v16 a8 8 0 0 1 -16 0 v-16z" fill="#ef4444" stroke="#3a2a28" stroke-width="1.4"/><rect x="-14" y="-14" width="6" height="7" fill="#cbd5e1" stroke="#3a2a28" stroke-width="1"/><rect x="8" y="-14" width="6" height="7" fill="#cbd5e1" stroke="#3a2a28" stroke-width="1"/></g>`;
const NAIL=(x,y,rot=0)=>`<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="-1.5" y="-10" width="3" height="18" fill="#64748b" stroke="#3a2a28" stroke-width=".8"/><rect x="-5" y="-12" width="10" height="3" rx="1" fill="#94a3b8" stroke="#3a2a28" stroke-width=".8"/><polygon points="-1.5,8 1.5,8 0,13" fill="#475569"/></g>`;

Object.assign(C5T4SC, {
  // Part 10: William Gilbert and Magnetism (24 words)
  "eminent": L=>L.bg('plain')+`<rect x="52" y="72" width="56" height="20" rx="3" fill="#e2e8f0" stroke="#3a2a28" stroke-width="1.2"/>`+L.person(80,72,1,'navy','happy')+L.star(40,30,1,'gold')+L.star(120,30,1,'gold')+L.crown(80,26,.7),
  "accredited": L=>L.bg('room')+`<rect x="38" y="16" width="84" height="62" rx="5" fill="#fff" stroke="#3a2a28" stroke-width="1.5"/>`+`<rect x="48" y="26" width="44" height="5" rx="2" fill="#cbd5e1"/><rect x="48" y="36" width="54" height="4" rx="2" fill="#cbd5e1"/><rect x="48" y="45" width="38" height="4" rx="2" fill="#cbd5e1"/>`+L.check(106,62,1.1,'green')+T(L,80,92,'OFFICIAL CREDIT',8,'green'),
  "lodestone": L=>L.bg('sky')+`<path d="M50 78 L60 44 L86 36 L112 52 L106 80 L68 84z" fill="#475569" stroke="#1e293b" stroke-width="1.6"/>`+`<path d="M68 48 L88 44 L96 60 L74 64z" fill="#64748b"/>`+NAIL(34,56,60)+NAIL(128,54,-65)+`<path d="M40 58 q10 -6 16 -2 M122 56 q-10 -6 -16 -2" stroke="#ef4444" stroke-width="1.6" stroke-dasharray="3 2" fill="none"/>`,
  "rubbed": L=>L.bg('room')+`<ellipse cx="80" cy="64" rx="30" ry="13" fill="#f59e0b" stroke="#92400e" stroke-width="1.5"/>`+`<path d="M55 44 q12 -8 24 0 q12 8 24 0" stroke="#3b82f6" stroke-width="2.4" fill="none" stroke-linecap="round"/>`+L.arrow(58,36,102,36,'orange',2.2)+`<rect x="50" y="80" width="8" height="6" fill="#fff" stroke="#9ca3af" transform="rotate(-12 54 83)"/><rect x="76" y="82" width="8" height="6" fill="#fff" stroke="#9ca3af" transform="rotate(14 80 85)"/><rect x="102" y="80" width="8" height="6" fill="#fff" stroke="#9ca3af" transform="rotate(-8 106 83)"/>`,
  "settled in": L=>L.bg('sky')+L.house(88,78,1.3,'orange')+L.tree(134,80,1,'green')+L.person(44,86,.95,'blue','happy')+`<rect x="22" y="72" width="14" height="12" rx="2" fill="#8b5cf6" stroke="#3a2a28" stroke-width="1"/>`+L.heart(88,26,.7,'red'),
  "culminated": L=>L.bg('sky')+L.mountain(80,92,1.55,'#64748b',true)+L.flag(80,24,.9,'red')+L.trophy(126,78,.85)+L.arrow(32,84,68,34,'orange',2.5),
  "faithfully": L=>L.bg('room')+L.person(54,88,1.1,'purple','happy')+L.crown(54,40,.65)+L.person(108,88,1.05,'blue','happy')+L.heart(81,46,.85,'red')+L.shield(81,74,.65,'green'),
  "outlive": L=>L.bg('plain')+L.hourglass(46,54,1.2)+L.arrow(68,54,96,54,'green',2.5)+L.person(122,86,1.1,'teal','happy')+T(L,122,26,'+YEARS',8,'green'),
  "seafaring": L=>L.bg('sea')+L.sun(132,22,.8)+L.ship(78,76,1.25,'brown',true)+L.water(74,'#38bdf8')+L.cloud(36,24,.8),
  "settlement": L=>L.bg('sky')+L.house(40,78,.95,'orange')+L.house(82,78,1.05,'teal')+L.house(124,78,.95,'blue')+L.tree(16,80,.75,'green')+L.tree(146,80,.75,'green')+L.flag(82,36,.65,'red'),
  "yank out": L=>L.bg('plain')+`<rect x="22" y="64" width="116" height="22" rx="4" fill="#b45309" stroke="#3a2a28" stroke-width="1.3"/>`+NAIL(78,42,0)+L.arrow(78,56,78,16,'red',3.5)+`<path d="M62 28 l-8 -6 M94 28 l8 -6" stroke="#ef4444" stroke-width="2" stroke-linecap="round"/>`,
  "iron nails": L=>L.bg('plain')+`<rect x="24" y="66" width="112" height="18" rx="3" fill="#d97706" stroke="#3a2a28" stroke-width="1.2"/>`+NAIL(48,54,0)+NAIL(80,50,0)+NAIL(112,54,0)+T(L,80,22,'IRON NAILS',9,'dark'),
  "entangled with": L=>L.bg('plain')+`<path d="M26 52 C48 20, 68 84, 90 48 C108 18, 122 76, 138 46" stroke="#8b5cf6" stroke-width="4" fill="none" stroke-linecap="round"/>`+`<path d="M24 44 C46 82, 74 20, 96 58 C114 82, 126 24, 140 54" stroke="#ef4444" stroke-width="4" fill="none" stroke-linecap="round"/>`+`<circle cx="80" cy="52" r="16" fill="none" stroke="#f59e0b" stroke-width="2.5" stroke-dasharray="4 3"/>`,
  "superstitions": L=>L.bg('night')+L.ghost(48,66,1.1)+L.star(114,32,.9,'gold')+`<circle cx="114" cy="64" r="16" fill="#7c3aed" stroke="#c4b5fd" stroke-width="2"/><circle cx="109" cy="59" r="4" fill="#ede9fe" opacity=".7"/>`+T(L,80,22,'? ? ?',10,'yellow'),
  "garlic": L=>L.bg('room')+`<path d="M80 22 c-2 10 -6 14 -14 20 c-10 8 -14 22 -4 34 c8 8 28 8 36 0 c10 -12 6 -26 -4 -34 c-8 -6 -12 -10 -14 -20z" fill="#fef3c7" stroke="#92400e" stroke-width="1.8"/>`+`<path d="M80 34 c-6 14 -6 32 0 46 M80 34 c6 14 6 32 0 46" stroke="#d97706" stroke-width="1.2" fill="none"/>`+`<path d="M74 22 q6 -8 12 0" stroke="#15803d" stroke-width="2" fill="none"/>`,
  "helmsmen": L=>L.bg('sea')+L.water(78,'#38bdf8')+`<circle cx="96" cy="56" r="20" fill="none" stroke="#92400e" stroke-width="4.5"/><circle cx="96" cy="56" r="5" fill="#92400e"/>`+`<path d="M96 30 v52 M70 56 h52 M78 38 l36 36 M114 38 l-36 36" stroke="#92400e" stroke-width="2.8" stroke-linecap="round"/>`+L.person(46,84,1.1,'navy','ok'),
  "fur": L=>L.bg('plain')+`<path d="M36 74 q-8 -16 4 -30 q14 -14 40 -14 q26 0 40 14 q12 14 4 30 q-14 10 -44 10 q-30 0 -44 -10z" fill="#d97706" stroke="#78350f" stroke-width="1.6"/>`+`<path d="M52 46 l4 6 M68 42 l4 6 M86 42 l4 6 M104 48 l4 6 M60 62 l4 6 M80 60 l4 6 M98 62 l4 6" stroke="#fef3c7" stroke-width="2" stroke-linecap="round"/>`,
  "north pole": L=>L.bg('sky')+`<circle cx="80" cy="54" r="30" fill="#fff" stroke="#3a2a28" stroke-width="2.2"/>`+`<polygon points="80,28 73,54 87,54" fill="#ef4444"/><polygon points="80,80 73,54 87,54" fill="#3b82f6"/>`+`<circle cx="80" cy="54" r="3.5" fill="#3a2a28"/>`+T(L,80,20,'N',12,'red')+T(L,80,94,'NORTH POLE',8,'navy'),
  "repel": L=>L.bg('plain')+`<rect x="20" y="42" width="44" height="20" rx="3" fill="#ef4444" stroke="#3a2a28" stroke-width="1.4"/>`+T(L,52,56,'N',11,'white')+`<rect x="96" y="42" width="44" height="20" rx="3" fill="#ef4444" stroke="#3a2a28" stroke-width="1.4"/>`+T(L,108,56,'N',11,'white')+L.arrow(68,30,36,30,'blue',2.5)+L.arrow(92,30,124,30,'blue',2.5)+T(L,80,84,'PUSH AWAY',9,'red'),
  "magnet": L=>L.bg('plain')+MAG(80,50,1.65,0)+L.bolt(44,32,.7,'yellow')+L.bolt(116,32,.7,'yellow')+NAIL(44,68,30)+NAIL(116,68,-30),
  "equidistant from": L=>L.bg('plain')+`<circle cx="80" cy="52" r="10" fill="#3b82f6" stroke="#1e3a8a" stroke-width="1.5"/>`+`<circle cx="28" cy="52" r="7" fill="#facc15" stroke="#b45309" stroke-width="1.3"/><circle cx="132" cy="52" r="7" fill="#facc15" stroke="#b45309" stroke-width="1.3"/>`+`<path d="M38 52 H68 M92 52 H122" stroke="#3a2a28" stroke-width="2" stroke-dasharray="4 3"/>`+T(L,53,42,'d',11,'red')+T(L,107,42,'d',11,'red')+T(L,80,84,'EQUAL DISTANCE',8,'navy'),
  "orbit": L=>L.bg('night')+`<ellipse cx="80" cy="52" rx="54" ry="24" fill="none" stroke="#93c5fd" stroke-width="1.8" stroke-dasharray="5 3"/>`+`<circle cx="80" cy="52" r="14" fill="#facc15" stroke="#f59e0b" stroke-width="2"/>`+`<circle cx="128" cy="40" r="7" fill="#38bdf8" stroke="#fff" stroke-width="1.2"/>`+L.star(24,22,.5,'gold')+L.star(138,76,.5,'gold'),
  "analogy": L=>L.bg('plain')+L.globe(44,52,1.25)+MAG(116,52,1.2,0)+T(L,80,58,'≈',22,'purple')+T(L,80,88,'LIKE A MAGNET',8,'navy'),
  "wobble": L=>L.bg('night')+`<ellipse cx="80" cy="54" rx="22" ry="22" fill="#3b82f6" stroke="#93c5fd" stroke-width="1.8"/>`+`<line x1="70" y1="18" x2="90" y2="90" stroke="#facc15" stroke-width="2.4" stroke-dasharray="4 2"/>`+`<path d="M52 24 q14 -10 28 0" stroke="#ef4444" stroke-width="2" fill="none"/><path d="M80 24 q14 -10 28 0" stroke="#ef4444" stroke-width="2" fill="none"/>`+T(L,80,96,'TILT & SPIN',8,'yellow'),

  // Part 11: A new look for Talbot Park (12 words)
  "ghetto": L=>L.bg('city')+L.building(42,84,1,'#64748b',54)+L.building(82,84,1,'#475569',44)+L.building(120,84,1,'#64748b',50)+`<path d="M16 84 h128 M24 72 v12 M44 72 v12 M64 72 v12 M84 72 v12 M104 72 v12 M124 72 v12 M16 74 h128" stroke="#3a2a28" stroke-width="1.5"/>`+L.cloud(110,20,.9,'#9ca3af'),
  "deteriorating": L=>L.bg('city')+L.house(80,82,1.25,'#9ca3af')+`<path d="M72 48 l6 8 l-5 7 l6 9" stroke="#3a2a28" stroke-width="2" fill="none"/>`+L.arrow(126,28,126,68,'red',3)+T(L,126,84,'WORSE',8,'red'),
  "free-standing houses": L=>L.bg('sky')+L.house(42,80,1.05,'orange')+L.tree(80,82,.9,'green')+L.house(118,80,1.05,'teal')+L.sun(138,20,.7),
  "semi-detached": L=>L.bg('sky')+`<rect x="34" y="46" width="46" height="34" fill="#fb923c" stroke="#3a2a28" stroke-width="1.3"/><rect x="80" y="46" width="46" height="34" fill="#60a5fa" stroke="#3a2a28" stroke-width="1.3"/>`+`<polygon points="28,46 80,22 132,46" fill="#ef4444" stroke="#3a2a28" stroke-width="1.3"/>`+`<line x1="80" y1="22" x2="80" y2="80" stroke="#3a2a28" stroke-width="2.4"/>`+`<rect x="50" y="62" width="12" height="18" fill="#78350f"/><rect x="98" y="62" width="12" height="18" fill="#78350f"/>`,
  "amenity": L=>L.bg('sky')+L.tree(34,78,1,'green')+`<rect x="54" y="64" width="32" height="7" rx="2" fill="#b45309"/><path d="M58 71 v9 M82 71 v9" stroke="#78350f" stroke-width="2.5"/>`+L.shop(120,80,.85,'teal','CAFE')+L.sun(24,20,.7),
  "enclosed": L=>L.bg('sky')+L.house(80,76,.95,'orange')+`<rect x="26" y="42" width="108" height="44" fill="none" stroke="#78350f" stroke-width="4.5" rx="3"/>`+`<path d="M44 42 v44 M62 42 v44 M98 42 v44 M116 42 v44" stroke="#78350f" stroke-width="1.5" opacity=".45"/>`,
  "density": L=>L.bg('city')+L.building(30,84,.85,'blue',56)+L.building(55,84,.85,'teal',64)+L.building(80,84,.85,'orange',52)+L.building(105,84,.85,'purple',66)+L.building(130,84,.85,'red',58),
  "suburbs": L=>L.bg('sky')+L.building(24,74,.65,'gray',44)+L.arrow(42,46,66,46,'green',2.2)+L.house(94,80,.9,'orange')+L.house(130,80,.9,'teal')+L.tree(112,82,.75,'green'),
  "hung over": L=>L.bg('sky')+`<line x1="20" y1="42" x2="140" y2="42" stroke="#3a2a28" stroke-width="3.5"/>`+`<path d="M44 42 h28 v30 h-28z" fill="#60a5fa" stroke="#1e40af" stroke-width="1.3"/><path d="M88 42 h26 v26 h-26z" fill="#f472b6" stroke="#9d174d" stroke-width="1.3"/>`+`<rect x="52" y="38" width="12" height="5" rx="1" fill="#1e40af"/><rect x="95" y="38" width="12" height="5" rx="1" fill="#9d174d"/>`,
  "balcony rails": L=>L.bg('sky')+`<rect x="24" y="20" width="112" height="68" fill="#fef3c7" stroke="#3a2a28" stroke-width="1.4"/>`+`<rect x="24" y="50" width="112" height="38" fill="none" stroke="#374151" stroke-width="3.5"/>`+`<path d="M40 50 v38 M56 50 v38 M72 50 v38 M88 50 v38 M104 50 v38 M120 50 v38" stroke="#374151" stroke-width="2.5"/>`,
  "mow lawns": L=>L.bg('sky')+`<rect x="0" y="72" width="160" height="28" fill="#4ade80"/>`+`<path d="M18 72 l3 -10 l3 10 M30 72 l3 -12 l3 12 M44 72 l3 -10 l3 10" stroke="#15803d" stroke-width="2.2" fill="none"/>`+`<rect x="66" y="60" width="30" height="14" rx="4" fill="#ef4444" stroke="#3a2a28" stroke-width="1.3"/><circle cx="72" cy="75" r="5" fill="#1f2937"/><circle cx="92" cy="75" r="5" fill="#1f2937"/><path d="M96 62 L116 38" stroke="#3a2a28" stroke-width="3" stroke-linecap="round"/>`+L.person(124,80,.9,'blue','happy'),
  "tidy": L=>L.bg('room')+`<rect x="28" y="62" width="104" height="8" rx="2" fill="#b45309"/>`+`<rect x="38" y="42" width="14" height="20" rx="2" fill="#3b82f6"/><rect x="54" y="42" width="14" height="20" rx="2" fill="#10b981"/><rect x="70" y="42" width="14" height="20" rx="2" fill="#f59e0b"/>`+L.check(114,48,1.1,'green')+L.star(46,24,.6,'gold')+L.star(92,26,.55,'gold'),

  // Part 12: Robert Louis Stevenson (18 words)
  "biography": L=>L.bg('room')+L.book(80,66,2,'blue')+L.person(64,62,.45,'navy','happy')+`<rect x="86" y="40" width="16" height="3" fill="#9ca3af"/><rect x="86" y="46" width="14" height="3" fill="#9ca3af"/><rect x="86" y="52" width="16" height="3" fill="#9ca3af"/>`+T(L,80,90,'LIFE STORY',9,'navy'),
  "literary critic": L=>L.bg('room')+L.person(52,88,1.1,'purple','ok')+L.book(106,72,1.2,'red')+L.magnifier(114,48,1.1)+L.star(96,24,.65,'gold')+L.star(114,24,.65,'gold'),
  "absurdly": L=>L.bg('plain')+P(L,44,'orange','shock',1.1)+L.scale(112,84,1.1,-22)+T(L,112,24,'SILLY!',10,'red'),
  "charlatan": L=>L.bg('plain')+L.person(76,88,1.15,'purple','happy')+`<ellipse cx="76" cy="40" rx="18" ry="4" fill="#1f2937"/><rect x="65" y="20" width="22" height="20" rx="2" fill="#1f2937"/>`+B(L,122,34,'FAKE!',42),
  "overawed": L=>L.bg('night')+L.person(48,90,1.05,'blue','shock')+L.star(110,44,2.1,'gold')+L.star(84,26,.65,'gold')+L.star(134,64,.65,'gold'),
  "absurdity": L=>L.bg('plain')+`<g transform="translate(80 54) rotate(180)">`+L.house(0,22,1.15,'orange')+`</g>`+T(L,30,36,'?!',14,'red')+T(L,130,36,'?!',14,'red'),
  "collides": L=>L.bg('plain')+L.arrow(16,52,66,52,'blue',4)+L.arrow(144,52,94,52,'red',4)+L.bolt(80,48,1.35,'yellow')+`<circle cx="80" cy="52" r="14" fill="none" stroke="#ef4444" stroke-width="2" stroke-dasharray="4 3"/>`,
  "camouflaged": L=>L.bg('sky')+L.tree(44,82,1.3,'#16a34a')+L.tree(80,82,1.35,'#15803d')+L.tree(116,82,1.3,'#16a34a')+`<circle cx="80" cy="52" r="8" fill="#15803d" stroke="#86efac" stroke-width="1.5" stroke-dasharray="3 2"/>`+T(L,80,92,'HIDDEN IN PLAIN SIGHT',7.5,'green'),
  "obscured": L=>L.bg('sky')+L.sun(80,44,1.25)+L.cloud(68,54,1.5,'#6b7280')+L.cloud(98,58,1.35,'#9ca3af')+T(L,80,90,'BLOCKED VIEW',8,'dark'),
  "globe-trotting": L=>L.bg('sky')+L.globe(80,56,1.65)+L.plane(124,26,.85,'#ef4444')+`<path d="M36 36 q44 -26 84 -10" stroke="#ef4444" stroke-width="2" stroke-dasharray="4 3" fill="none"/>`,
  "devise": L=>L.bg('room')+L.bulb(52,48,1.35,true)+L.gear(104,46,1,'blue')+L.gear(122,64,.75,'orange')+L.doc(106,86,.75),
  "throat": L=>L.bg('plain')+L.person(64,92,1.35,'teal','sad')+L.arrow(114,56,82,62,'red',2.8)+`<circle cx="64" cy="64" r="5" fill="#ef4444" opacity=".8"/>`+T(L,116,44,'HARD TO',8,'red')+T(L,116,74,'SWALLOW',8,'red'),
  "spit him out": L=>L.bg('plain')+P(L,48,'red','angry',1.1)+L.arrow(68,54,108,54,'red',3)+L.cross(126,54,1.1,'red')+T(L,106,82,'REJECT',9,'red'),
  "repay": L=>L.bg('plain')+L.book(44,68,1.25,'blue')+L.arrow(68,56,96,56,'green',2.8)+L.coins(118,68,4,1.05)+T(L,80,90,'WORTH THE EFFORT',8,'green'),
  "cross the ages": L=>L.bg('sky')+L.hourglass(36,54,1.05)+L.arrow(56,54,106,54,'purple',3)+L.clock(126,54,1.15)+T(L,36,88,'1890',8,'brown')+T(L,126,88,'TODAY',8,'navy'),
  "magical realism": L=>L.bg('night')+L.house(52,82,1.05,'orange')+L.book(112,74,1.2,'purple')+L.star(96,28,1.1,'gold')+L.star(126,38,.75,'yellow')+L.star(76,36,.6,'gold'),
  "tragedy": L=>L.bg('night')+`<circle cx="64" cy="52" r="20" fill="#e2e8f0" stroke="#3a2a28" stroke-width="1.6"/>`+`<circle cx="57" cy="47" r="2.2" fill="#3a2a28"/><circle cx="71" cy="47" r="2.2" fill="#3a2a28"/><path d="M56 62 q8 -7 16 0" stroke="#3a2a28" stroke-width="2.2" fill="none"/>`+L.drop(75,56,.6,'blue')+`<circle cx="104" cy="56" r="16" fill="#cbd5e1" stroke="#3a2a28" stroke-width="1.4" opacity=".75"/>`,
  "reassess": L=>L.bg('plain')+L.doc(56,74,1.25)+L.magnifier(72,54,1.15)+`<path d="M104 38 a16 16 0 1 1 -10 28" stroke="#15803d" stroke-width="3" fill="none" stroke-linecap="round"/><polygon points="94,34 106,38 98,46" fill="#15803d"/>`+T(L,112,86,'LOOK AGAIN',8,'green')
});
})();


// ---------- Test 22 (Listening-Q12027 Part 19) Hand-Drawn SVG Illustrations ----------
(()=>{
const P=(L,x,c,m,s)=>L.person(x,92,s||1.1,c,m);
const T=(L,x,y,t,sz,c)=>L.text(x,y,t,sz||10,c||'purple');
const B=(L,x,y,t,w)=>L.bubble(x,y,t,w||Math.max(28,t.length*5.4));
Object.assign(C5T4SC, {
  "envisage": L=>L.bg('sky')+P(L,44,'blue','happy',1.1)+L.thought(108,42,L.globe(108,42,.75)+L.star(92,26,.45,'gold'),24)+T(L,108,82,'+50 YEARS',8,'navy'),
  "discipline": L=>L.bg('room')+`<rect x="18" y="22" width="38" height="52" rx="6" fill="#dbeafe" stroke="#2563eb" stroke-width="1.5"/>`+L.laptop(37,62,.55)+`<rect x="61" y="22" width="38" height="52" rx="6" fill="#fce7f3" stroke="#db2777" stroke-width="1.5"/>`+L.brain(80,48,.75)+`<rect x="104" y="22" width="38" height="52" rx="6" fill="#dcfce7" stroke="#16a34a" stroke-width="1.5"/>`+L.tree(123,64,.75,'green')+T(L,80,90,'FIELDS OF STUDY',8,'navy'),
  "bound to": L=>L.bg('plain')+L.target(116,52,1.35)+L.arrow(26,52,102,52,'red',3.2)+L.check(48,26,.85,'green')+T(L,64,86,'100% CERTAIN',8.5,'red'),
  "enormous leap": L=>L.bg('sky')+`<rect x="14" y="66" width="36" height="34" fill="#94a3b8" stroke="#3a2a28" stroke-width="1.2"/><rect x="110" y="66" width="36" height="34" fill="#22a565" stroke="#3a2a28" stroke-width="1.2"/>`+`<path d="M34 62 Q80 6 126 56" stroke="#ef4444" stroke-width="3" stroke-dasharray="5 3" fill="none"/>`+L.person(80,44,.75,'blue','happy')+L.star(124,26,.7,'gold'),
  "foreground": L=>L.bg('city')+L.building(34,76,.75,'#cbd5e1',44)+L.building(126,76,.75,'#cbd5e1',44)+`<rect x="52" y="18" width="56" height="68" rx="8" fill="#fff" stroke="#be185d" stroke-width="2.6"/>`+L.laptop(80,68,.95)+T(L,80,32,'IN FRONT',8.5,'red'),
  "elegant": L=>L.bg('room')+`<path d="M40 72 C56 26, 104 26, 120 72" stroke="#be185d" stroke-width="2.6" fill="none"/>`+`<circle cx="80" cy="48" r="16" fill="#fce7f3" stroke="#be185d" stroke-width="2"/>`+L.star(80,48,.85,'gold')+L.star(46,32,.55,'gold')+L.star(114,32,.55,'gold')+T(L,80,88,'GRACEFUL & SIMPLE',8,'purple'),
  "intensify": L=>L.bg('plain')+`<rect x="26" y="60" width="16" height="20" rx="2" fill="#fde047"/><rect x="50" y="48" width="16" height="32" rx="2" fill="#fb923c"/><rect x="74" y="34" width="16" height="46" rx="2" fill="#f97316"/><rect x="98" y="20" width="16" height="60" rx="2" fill="#ef4444"/>`+L.arrow(24,52,118,16,'red',2.8)+L.fire(136,78,1.15),
  "zoology": L=>L.bg('sky')+L.tree(28,80,1.1,'green')+`<ellipse cx="82" cy="64" rx="20" ry="13" fill="#d97706" stroke="#78350f" stroke-width="1.4"/><circle cx="104" cy="54" r="10" fill="#f59e0b" stroke="#78350f" stroke-width="1.4"/><circle cx="107" cy="52" r="1.8" fill="#1f2937"/><path d="M68 74 v10 M76 74 v10 M90 74 v10 M96 74 v10" stroke="#78350f" stroke-width="3" stroke-linecap="round"/>`+L.magnifier(126,42,.95),
  "supposedly": L=>L.bg('plain')+P(L,48,'purple','ok',1.1)+B(L,108,36,'"Progress?"',62)+T(L,108,74,'DOUBTFUL CLAIM',8,'red'),
  "short-sightedness": L=>L.bg('sky')+P(L,38,'navy','ok',1.05)+`<path d="M54 54 L82 40 L82 68z" fill="#fde68a" opacity=".75"/><rect x="84" y="26" width="5" height="58" fill="#64748b"/>`+L.tree(124,78,1,'green')+L.fire(116,80,.75)+T(L,120,24,'FUTURE?',8,'red'),
  "rectify": L=>L.bg('plain')+`<path d="M36 68 L62 42" stroke="#64748b" stroke-width="7" stroke-linecap="round"/><circle cx="64" cy="40" r="9" fill="none" stroke="#64748b" stroke-width="4"/>`+L.arrow(78,54,104,54,'green',2.8)+L.check(124,54,1.35,'green')+T(L,80,88,'FIX & MAKE RIGHT',8.5,'green')
});
})();

// ---- SVG safety net: an <img> only renders well-formed XML. Repair what we can, reject the rest (instead of a broken image) ----
window.__svgFix=(function(){
  const memo=new Map();
  const ok=(c)=>{
    try{
      const d=new DOMParser().parseFromString(c,'image/svg+xml');
      return !d.getElementsByTagName('parsererror').length && d.documentElement && String(d.documentElement.nodeName).toLowerCase()==='svg';
    }catch(e){ return false; }
  };
  return function(code){
    code=String(code||'').trim();
    if(!code) return null;
    if(memo.has(code)) return memo.get(code);
    let out=null;
    if(ok(code)) out=code;
    else{
      const fixed=code.replace(/&nbsp;/g,'&#160;').replace(/&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-f]+);)/gi,'&amp;').replace(/<br\s*>/gi,'');
      if(ok(fixed)) out=fixed;
    }
    if(memo.size>400) memo.clear();
    memo.set(code,out);
    return out;
  };
})();

const renderSavedSvgImg=(entry, altWord)=>{
  if(!entry) return '';
  let code = '';
  let dataUrl = '';
  let alt = altWord || '';
  if(typeof entry === 'string'){
    const s = entry.trim();
    if(/^data:image\/(webp|jpeg|jpg|png);base64,/i.test(s)) dataUrl = s;
    else code = s;
  } else if(typeof entry === 'object'){
    if(entry.scene) alt = String(entry.scene);
    if(entry.type === 'img' && typeof entry.dataUrl === 'string' && /^data:image\/(webp|jpeg|jpg|png);base64,/i.test(entry.dataUrl.trim())){
      dataUrl = entry.dataUrl.trim();
    } else if(entry.type === 'svg' && typeof entry.code === 'string'){
      code = entry.code.trim();
    }
  }
  if(dataUrl){
    const cr=(entry&&typeof entry==='object'&&entry.credit)?`<div class="art-credit" style="font-size:10px;opacity:.7;text-align:center;margin-top:2px">${entry.page&&/^https:\/\/commons\.wikimedia\.org\//.test(entry.page)?`<a href="${esc(entry.page)}" target="_blank" rel="noopener">${esc(entry.credit)}</a>`:esc(entry.credit)}</div>`:'';
    return `<img class="art-svg-img" src="${dataUrl}" alt="${esc(alt)}" loading="lazy">${cr}`;
  }
  if(!code || !/^<svg\b/i.test(code) || /<script|on\w+\s*=|javascript:|<foreignObject/i.test(code)) return '';
  code = window.__svgFix(code);
  if(!code) return '';
  if(!/\bxmlns=/i.test(code)) code = code.replace(/^<svg\b/i, '<svg xmlns="http://www.w3.org/2000/svg"');
  return `<img class="art-svg-img" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(code)}" alt="${esc(alt)}" loading="lazy">`;
};
const pic=(it,sm)=>{const csv=it&&(CUSTOM_SVGS[String(it.id)]||CUSTOM_SVGS[WKEY(it.w)]);if(csv){const imgHtml=renderSavedSvgImg(csv, it.w);if(imgHtml)return `<div class="artbox${sm?' sm':''}">${imgHtml}</div>`;}if(it&&it.noImg)return '';const a=(it.st==='kotler'||it.st==='kotler2'||it.st==='donut'||it.st==='retreat'||it.st==='stapler'||it.st==='cram'||it.st==='writing'||it.st==='listening'||it.st==='cam5'||it.st==='cam5t2'||it.st==='cam5t4'||it.st==='cam5t3'||it.st==='kotler3'||/q12027$/.test(it.st))?ART(it):'';return a?`<div class="artbox${sm?' sm':''}">${a}</div>`:pic0(it,sm);};
const pic0=(it,sm)=>it.photo?`<figure class="photo${sm?' sm':''}"><img src="${it.photo.d}" alt="Photo for ${esc(it.w)}" loading="lazy"><figcaption><a href="${esc(it.photo.page)}" target="_blank" rel="noopener">${esc(it.photo.cr)} · Wikimedia Commons</a></figcaption></figure>`:it.img?`<div class="pic${sm?' sm':''}" role="img" aria-label="Picture clue for ${esc(it.w)}">${it.img}</div>`:'';
const markAns=(s,a)=>esc(s).replace('____',`<mark>${esc(a)}</mark>`);
const exBlock=it=>{const ex=[];
  if(it.s&&it.ans) ex.push([it.st==='mine'?'My sentence':SBY[it.st]?.list?'In marketing':'In the story', it.s, it.ans]);
  if(it.mx&&it.mxa) ex.push(['In marketing', it.mx, it.mxa]);
  if(it.rs&&it.ra) ex.push(['In real life', it.rs, it.ra]);
  return ex.length?`<div class="exs">${ex.map(([lab,s,a])=>`<div class="exrow">${spk(s.replace('____',a),'Listen to the example',true)}<div><span class="exlab">${lab}</span> ${markAns(s,a)}</div></div>`).join('')}</div>`:'';};
const fmtM = s=>esc(s).split(/ (?=\d\. )/).join('<br>');
const cap = s=>s.charAt(0).toUpperCase()+s.slice(1);

// per-viewer progress
const store = {
  get(k,d){return dwRead('dw_'+k,d)},
  set(k,v){dwWrite('dw_'+k,v); if(k==='ticks'||k==='mastered'||k==='missed'||k==='theme'||k==='type_sound'||k==='readStory') window.__queueSync&&window.__queueSync();}
};
// shared progress: the same word in several stories shares one set of ticks
const WKEY=w=>String(w).toLowerCase().replace(/\s*\(.*?\)\s*/g,' ').replace(/\s+/g,' ').trim();
const CANON=new Map();{const first=new Map();ITEMS.forEach(x=>{const k=WKEY(x.w);if(!first.has(k))first.set(k,x.id);CANON.set(x.id,first.get(k));});}
const cid=id=>{const c=CANON.get(+id);return c==null?+id:c;};
const UNIQ=ITEMS.filter(x=>cid(x.id)===x.id);
class CSet extends Set{add(v){return super.add(cid(v))}has(v){return super.has(cid(v))}delete(v){return super.delete(cid(v))}}
let mastered = new CSet(store.get('mastered',[]));
let missed = new CSet(store.get('missed',[]));
let best = store.get('best',null);
function save(){store.set('mastered',[...mastered]);store.set('missed',[...missed]);store.set('best',best);stats()}
function stats(){const mastN=(typeof tickStats==='function'&&typeof UNIQ!=='undefined')?tickStats(UNIQ).done:mastered.size;$('#stMast').textContent=mastN;$('#stMiss').textContent=missed.size;$('#stBest').textContent=best==null?'–':best+'%'}
function addTick(id){if(tk(id)<TICK_MAX)ticks[id]=tk(id)+1;store.set('ticks',{...ticks});if(tk(id)>=TICK_MAX)mastered.add(id);missed.delete(id);save();return `<span class="tickgain">+1 tick · ${tk(id)}/${TICK_MAX}${tk(id)>=TICK_MAX?' ✓ remembered':''}</span>`}
function miss(id){missed.add(id);mastered.delete(id);save()}
function hit(id){missed.delete(id);save()}

// scope
const sel = $('#scopeSel');
const buildScope=()=>{const cur=sel.value;sel.innerHTML = `<option value="all">All stories (${ITEMS.length} words)</option>` +
  STORIES.map(S=>`<optgroup label="${esc(S.title)}"><option value="${S.id}:all">${S.list?'All words':'Whole story'} (${S.items.length})</option>`+
    S.days.map((d,i)=>`<option value="${S.id}:${i+1}">${esc(d)} (${S.items.filter(x=>x.day===i+1).length})</option>`).join('')+`</optgroup>`).join('') +
  `<optgroup label="My progress"><option value="miss">My review pile</option><option value="new">Not mastered yet</option></optgroup>`;if(cur){sel.value=cur;if(!sel.value)sel.value='all'}};buildScope();
{ let v=String(store.get('scope','all')); if(/^\d$/.test(v)) v='donut:'+v; sel.value=v; if(!sel.value) sel.value='all'; }
// collapsible "Words from" picker (keeps the hidden select as the source of truth)
const SDD=(()=>{sel.classList.add('vh');sel.tabIndex=-1;
  const box=document.createElement('div');box.className='sdd';
  box.innerHTML='<button type="button" class="sddbtn" id="scopeBtn" aria-haspopup="true" aria-expanded="false"><span></span><b aria-hidden="true">▾</b></button><div class="sddpanel" hidden></div>';
  sel.insertAdjacentElement('afterend',box);document.querySelector('label[for="scopeSel"]').setAttribute('for','scopeBtn');
  const btn=box.querySelector('.sddbtn'),pan=box.querySelector('.sddpanel');const open=new Set();
  const optHTML=o=>`<button type="button" class="sddopt${o.value===sel.value?' on':''}" data-v="${esc(o.value)}">${esc(o.textContent)}</button>`;
  function build(){let h='';[...sel.children].forEach((c,gi)=>{
      if(c.tagName==='OPTION'){h+=optHTML(c);return}
      const opts=[...c.children],has=opts.some(o=>o.value===sel.value),isOpen=open.has(gi),m=(opts[0]&&opts[0].textContent.match(/\((\d+)\)\s*$/));
      const whole=opts.find(o=>/:all$/.test(o.value)),parts=opts.filter(o=>o!==whole);
      const nm=whole?`<button type="button" class="sddopt sddname${whole.value===sel.value?' on':''}" data-v="${esc(whole.value)}" title="Show all words in ${esc(c.label)}">${esc(c.label)}${has&&whole.value!==sel.value?'<i class="dot" title="Current selection"></i>':''}<span class="cnt">${m?m[1]+' words':''}</span></button>`:`<span class="sddname plain">${esc(c.label)}</span>`;
      h+=`<div class="sddrow"><button type="button" class="sddgrp" data-g="${gi}" aria-expanded="${isOpen}" aria-label="${isOpen?'Hide':'Show'} parts of ${esc(c.label)}"><span class="car">▸</span></button>${nm}</div><div class="sddsub"${isOpen?'':' hidden'}>${parts.map(optHTML).join('')}</div>`;});
    pan.innerHTML=h;}
  function label(){const o=sel.selectedOptions[0];if(!o)return;const grp=o.parentElement.tagName==='OPTGROUP'?o.parentElement.label:'';btn.querySelector('span').textContent=/:all$/.test(o.value)?`${grp} (${(o.textContent.match(/\((\d+)\)/)||[,''])[1]} words)`:(grp?grp+' › ':'')+o.textContent;}
  function show(v){pan.hidden=!v;btn.setAttribute('aria-expanded',v);if(v){open.clear();build();}}
  btn.onclick=()=>show(pan.hidden);
  pan.addEventListener('click',e=>{e.stopPropagation();const g=e.target.closest('.sddgrp');if(g){const i=+g.dataset.g;open.has(i)?open.delete(i):open.add(i);const sc=pan.scrollTop;build();pan.scrollTop=sc;pan.querySelector(`.sddgrp[data-g="${i}"]`).focus();return}
    const o=e.target.closest('.sddopt');if(o){sel.value=o.dataset.v;show(false);label();btn.focus();sel.dispatchEvent(new Event('change'));}});
  document.addEventListener('click',e=>{if(!pan.hidden&&!box.contains(e.target))show(false)});
  box.addEventListener('keydown',e=>{if(e.key==='Escape'&&!pan.hidden){e.stopPropagation();show(false);btn.focus();}});
  label();return{label};})();
function pool(){
  const v=sel.value;
  if(v==='all') return ITEMS;
  if(v==='miss') return ITEMS.filter(x=>missed.has(x.id));
  if(v==='new') return ITEMS.filter(x=>!mastered.has(x.id));
  const [s,d]=v.split(':');
  return ITEMS.filter(x=>x.st===s&&(d==='all'||x.day===+d));
}
// ---------- Sound (browser text-to-speech) ----------
const TTS = 'speechSynthesis' in window;
const ICON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
const accSel=$('#accSel'), rateSel=$('#rateSel');
accSel.value=store.get('acc','en-US'); rateSel.value=String(store.get('rate','0.9')); if(!rateSel.value)rateSel.value='0.9';
accSel.onchange=()=>store.set('acc',accSel.value); rateSel.onchange=()=>store.set('rate',rateSel.value);
let VOICES=[]; const loadV=()=>{try{VOICES=speechSynthesis.getVoices()}catch(e){}};
if(TTS){loadV(); speechSynthesis.onvoiceschanged=loadV;}
const spoken = w => w.replace(/\s*\((.*?)\)/,', $1').replace(/'s$/,"'s");
function say(text,btn,rate){
  if(!TTS){return}
  try{
    speechSynthesis.cancel();
    const u=new SpeechSynthesisUtterance(text); const lang=accSel.value;
    const v=VOICES.find(v=>v.lang.replace('_','-')===lang&&/Google|Samantha|Daniel|Natural|Online/i.test(v.name))||VOICES.find(v=>v.lang.replace('_','-')===lang)||VOICES.find(v=>/^en/i.test(v.lang));
    u.lang=lang; if(v)u.voice=v; u.rate=rate||+rateSel.value;
    document.querySelectorAll('.spk.playing').forEach(x=>x.classList.remove('playing'));
    if(btn){btn.classList.add('playing');u.onend=u.onerror=()=>btn.classList.remove('playing')}
    speechSynthesis.speak(u);
  }catch(e){}
}
const spk=(text,label='Listen',sm=false)=>TTS?`<button type="button" class="spk${sm?' sm':''}" data-say="${esc(text)}" aria-label="${esc(label)}" title="${esc(label)}">${ICON}</button>`:'';
const spkWord=it=>spk(spoken(it.w),'Listen to the word');
const fullSentence=it=>it.s.replace('____',it.ans);
document.addEventListener('click',e=>{const b=e.target.closest('.spk');if(!b)return;e.stopPropagation();e.preventDefault();say(b.dataset.say,b)},true);
if(!TTS) document.querySelector('.scope').insertAdjacentHTML('beforeend','<span class="nosound">This browser has no speech voice, so sound is off.</span>');

const where = it => it.st==='mine'?'My Cards':(SBY[it.st]?`${SBY[it.st].short} · ${SBY[it.st].unit||'Day'} ${it.day}`:`Part ${it.day||1}`);
const updCounts=()=>{$('#nStories').textContent=STORIES.length-(MINE.items.length?0:1); $('#nWords').textContent=$('#nWords2').textContent=UNIQ.length;};updCounts();
if($('#storyList'))$('#storyList').innerHTML=STORIES.map((s,i)=>(i&&i===STORIES.length-1?'and ':'')+'<b>'+esc(s.title)+'</b>').join(STORIES.length>2?', ':' ');
sel.addEventListener('change',()=>{store.set('scope',sel.value);start(mode)});

let mode = store.get('mode','home'); if(!['home','read','cards','fill','dash','add','fam','search','syn'].includes(mode)) mode='home';
document.querySelectorAll('nav.modes button').forEach(b=>b.addEventListener('click',()=>start(b.dataset.mode)));
let cardFilter=null;
function start(m,keepFilter){
  if(window.__stopPronCheck) window.__stopPronCheck();
  if(!keepFilter)cardFilter=null;
  SDD.label();
  mode=m;store.set('mode',m);
  document.querySelectorAll('nav.modes button').forEach(b=>b.setAttribute('aria-selected',b.dataset.mode===m));
  document.querySelector('.scope').hidden=(m==='home'||m==='dash'||m==='add'||m==='fam'||m==='search'||m==='syn');
  const pb=$('#practiceBar'); if(pb) pb.hidden=(m!=='fill');
  const mainEl=$('#mainWrap'); if(mainEl){
    mainEl.classList.toggle('wide', m==='home'||m==='read'||m==='cards'||m==='fill'||m==='fam'||m==='add'||m==='dash'||m==='syn'||m==='search');
  }
  if(m==='home'){Library();return}
  if(m==='dash'){Dashboard();return}
  if(m==='add'){AddCard();return}
  if(m==='fam'){Family();return}
  if(m==='search'){Search();return}
  if(m==='syn'){Synonym();return}
  if(m==='read'){Read();return}
  const p=((m==='cards'||m==='fill')&&cardFilter)?cardFilter.items:pool();
  if(!p.length){$('#panel').innerHTML=`<div class="card empty">${sel.value==='miss'?'Your review pile is empty. Words you get wrong will show up here.':'No words here yet. Pick another set above.'}</div>`;return}
  if(m==='fill'){renderPracticeBar(p); Fill(p); return}
  ({cards:Cards,quiz:Quiz,fill:Fill,match:Match,speak:Speak,syn:Synonym})[m](p);
}
function others(item,n,field,from=ITEMS.filter(x=>x.st===item.st)){
  const seen=new Set([String(item[field]).toLowerCase()]);const out=[];
  for(const x of shuffle(from)){const v=String(x[field]).toLowerCase();if(!seen.has(v)){seen.add(v);out.push(x)}if(out.length===n)break}
  return out;
}
const exampleHTML = it => esc(it.s).replace('____',`<mark>${esc(it.ans)}</mark>`);


// ---------- Pronunciation check (speech recognition) ----------
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const pronBest = store.get('pronBest', {});
const targetsOf = it => {
  const base = it.w.replace(/\s*\(.*?\)/g, ' ').replace(/\bsth\b/g, 'something').replace(/\bsb\b/g, 'somebody');
  const opts = new Set();
  base.split(/\s*\/\s*/).forEach(x => x.trim() && opts.add(x.trim()));
  // "jump/leap to conclusions" style: first option + rest
  const m = it.w.match(/^(\S+)\/(\S+)(.*)$/); if (m) { opts.add((m[1] + m[3]).replace(/\(.*?\)/g, '')); opts.add((m[2] + m[3]).replace(/\(.*?\)/g, '')); }
  if (it.ans) opts.add(it.ans);
  return [...opts].map(s => s.trim()).filter(Boolean);
};
const normTxt = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’']/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
const phon = s => normTxt(s).replace(/ /g, '')
  .replace(/tion|sion/g, 'shn').replace(/ph/g, 'f').replace(/ck/g, 'k').replace(/c(?=[eiy])/g, 's').replace(/c/g, 'k')
  .replace(/q/g, 'k').replace(/x/g, 'ks').replace(/z/g, 's').replace(/dg/g, 'j').replace(/gh/g, '').replace(/^kn/, 'n').replace(/^wr/, 'r')
  .replace(/wh/g, 'w').replace(/th/g, '0').replace(/[aeiouy]+/g, 'a').replace(/(.)\1+/g, '$1');
const lev = (a, b) => { const m = a.length, n = b.length; if (!m) return n; if (!n) return m; let p = Array.from({length: n + 1}, (_, j) => j);
  for (let i = 1; i <= m; i++) { const c = [i]; for (let j = 1; j <= n; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return p[n]; };
const sim = (a, b) => { const L = Math.max(a.length, b.length); return L ? 1 - lev(a, b) / L : 1; };
function pronScore(heard, it) {
  let best = 0;
  for (const h of heard) for (const t of targetsOf(it)) {
    const a = normTxt(h), b = normTxt(t);
    if (!a) continue;
    let s = a === b ? 1 : 0.6 * sim(a, b) + 0.4 * sim(phon(a), phon(b));
    if (a !== b && (` ${a} `).includes(` ${b} `)) s = Math.max(s, 0.9); // said the word inside a longer phrase
    best = Math.max(best, s);
  }
  return Math.round(best * 100);
}
const verdict = p => p >= 90 ? ['Excellent!', 'ok'] : p >= 75 ? ['Very close. Try once more to make it perfect.', 'ok'] : p >= 50 ? ['Getting there. Listen again, then repeat slowly.', 'mid'] : ['Not recognised yet. Listen, then try again.', 'no'];
let recActive = null, micReady = false, micPermState = 'unknown';
try { if (sessionStorage.getItem('vs_mic_granted') === '1') { micReady = true; micPermState = 'granted'; } } catch (e) {}
async function queryMicPermission() {
  if (navigator.permissions && navigator.permissions.query) {
    try {
      const st = await navigator.permissions.query({ name: 'microphone' });
      micPermState = st.state;
      if (st.state === 'granted') { micReady = true; try { sessionStorage.setItem('vs_mic_granted', '1'); } catch (e) {} }
      else if (st.state === 'denied') { micReady = false; try { sessionStorage.removeItem('vs_mic_granted'); } catch (e) {} }
      st.onchange = () => {
        micPermState = st.state;
        micReady = st.state === 'granted';
        try { if (micReady) sessionStorage.setItem('vs_mic_granted', '1'); else sessionStorage.removeItem('vs_mic_granted'); } catch (e) {}
      };
      return st.state;
    } catch (e) {}
  }
  return micReady ? 'granted' : micPermState;
}
async function ensureMic() {
  // Check existing permission first; request once per session and cache it.
  const state = await queryMicPermission();
  if (state === 'granted' || micReady) { micReady = true; return true; }
  if (state === 'denied') return false;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return false;
  try {
    const s = await navigator.mediaDevices.getUserMedia({audio: true});
    s.getTracks().forEach(tr => tr.stop());
    micReady = true; micPermState = 'granted';
    try { sessionStorage.setItem('vs_mic_granted', '1'); } catch (e) {}
    return true;
  } catch (e) {
    if (e && (e.name === 'NotAllowedError' || e.name === 'PermissionDeniedError')) micPermState = 'denied';
    return false;
  }
}
async function listenFor(it, out, btn, retry = 0) {
  if (!SR) { out.innerHTML = `<div class="pronbox no">This browser can't check pronunciation. Please use <b>Chrome</b> or <b>Edge</b>.</div>`; return; }
  if (recActive) { try { recActive.abort(); } catch (e) {} recActive = null; }
  try { speechSynthesis.cancel(); } catch (e) {}
  if (!(await ensureMic())) { out.innerHTML = `<div class="pronbox no">The microphone is blocked. Click the microphone or lock icon in the address bar, choose <b>Allow</b>, then try again.</div>`; return; }
  const r = new SR(); recActive = r;
  r.lang = accSel.value; r.interimResults = false; r.maxAlternatives = 5; r.continuous = false;
  btn.classList.add('rec'); btn.innerHTML = '🎙️ Listening… say the word';
  out.innerHTML = '';
  let got = false;
  r.onresult = e => {
    got = true;
    const alts = [...e.results[0]].map(a => a.transcript);
    const p = pronScore(alts, it);
    const prev = pronBest[it.id] || 0; if (p > prev) { pronBest[it.id] = p; store.set('pronBest', pronBest); }
    const [msg, cls] = verdict(p);
    out.innerHTML = `<div class="pronbox ${cls}"><div class="pronpct">${p}%</div><div><div><b>${msg}</b></div><div class="pr">I heard: “${esc(alts[0])}”${pronBest[it.id] ? ` · your best: ${pronBest[it.id]}%` : ''}</div></div></div>`;
    if (p >= 75) hit(it.id); else if (p < 50) miss(it.id);
  };
  r.onerror = e => {
    got = true;
    if ((e.error === 'aborted' || e.error === 'audio-capture') && retry < 2) { r.onend = null; btn.classList.remove('rec'); setTimeout(() => listenFor(it, out, btn, retry + 1), 400); return; }
    const blocked = e.error === 'not-allowed' || e.error === 'service-not-allowed';
    out.innerHTML = `<div class="pronbox no">${blocked
      ? 'The microphone is blocked here. Open the downloaded copy of this page (<b>Vocabulary_Gym.html</b>) in Chrome or Edge and allow the microphone.'
      : e.error === 'aborted' || e.error === 'audio-capture' ? 'The microphone could not start. Close other apps or tabs that use the microphone (Zoom, Teams, Meet), then try again.' : e.error === 'no-speech' ? 'I didn\'t hear anything. Tap the button and speak a little louder.' : e.error === 'network' ? 'Speech checking needs an internet connection.' : 'Something went wrong: ' + esc(e.error) + '. Please try again.'}</div>`;
  };
  r.onend = () => { btn.classList.remove('rec'); btn.innerHTML = '🎤 Check my pronunciation'; recActive = null; if (!got) out.innerHTML = `<div class="pronbox mid">I didn't catch that. Tap and try again.</div>`; };
  try { r.start(); } catch (e) { out.innerHTML = `<div class="pronbox no">Could not start the microphone.</div>`; btn.classList.remove('rec'); }
}
const micUI_unused = it => `<div class="micwrap"><button type="button" class="micbtn" data-mic="${it.id}">🎤 Check my pronunciation</button><div class="pronout" id="po${it.id}"></div></div>`;
document.addEventListener('click', e => { const b = e.target.closest('.micbtn'); if (!b) return; e.stopPropagation(); e.preventDefault();
  const it = BYID.get(+b.dataset.mic); const out = b.parentElement.querySelector('.pronout'); listenFor(it, out, b); }, true);

// ---------- Speak mode ----------
function Speak(p) {
  keyHandler = null;
  const deck = shuffle(p); let i = 0; const scores = {};
  function draw() {
    if (i >= deck.length) {
      const vals = Object.values(scores); const avg = vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0;
      const weak = deck.filter(x => scores[x.id] != null && scores[x.id] < 75);
      $('#panel').innerHTML = `<div class="card result"><div class="score">${avg}%</div><p>average pronunciation score for ${vals.length} word${vals.length === 1 ? '' : 's'}.</p>
        ${weak.length ? `<ul class="misslist">${weak.map(x => `<li><b>${esc(cap(x.w))}</b> ${esc(x.ipa)} · ${scores[x.id]}%</li>`).join('')}</ul>` : ''}
        <div class="row" style="justify-content:center"><button class="btn" id="again">Practise again</button></div></div>`;
      $('#again').onclick = () => Speak(pool()); return;
    }
    const it = deck[i];
    $('#panel').innerHTML = `<div class="card speakcard">
      <div class="meta"><span>Word ${i + 1} of ${deck.length}</span><span>${where(it)}</span></div>
      <div class="bar"><i style="width:${i / deck.length * 100}%"></i></div>
      ${pic(it, true)}
      <div class="wordline"><span class="big" style="font-family:var(--display);font-weight:800;font-size:clamp(26px,7vw,36px)">${esc(cap(it.w))}</span>${spkWord(it)}</div>
      <div class="pr" style="text-align:center;color:var(--muted)">${esc([it.p,it.ipa].filter(Boolean).join(' · '))}</div>
      <p class="clue" style="text-align:center">1. Tap the speaker and listen. 2. Tap the microphone and say the word.</p>
      
      <div class="row" style="justify-content:space-between"><button class="btn ghost" id="prev" ${i ? '' : 'disabled'}>Back</button><button class="btn" id="next">Next word</button></div></div>`;
    const out = $('#po' + it.id);
    const obs = new MutationObserver(() => { const m = out.querySelector('.pronpct'); if (m) scores[it.id] = Math.max(scores[it.id] || 0, parseInt(m.textContent)); });
    obs.observe(out, {childList: true, subtree: true});
    $('#next').onclick = () => { i++; draw(); }; $('#prev').onclick = () => { if (i) { i--; draw(); } };
  }
  draw();
}

// ---------- Remember ticks (max 10) ----------
const TICK_MAX = 30;
let ticks = (()=>{const raw=store.get('ticks',{}),t={};Object.entries(raw).forEach(([k,n])=>{const c=cid(k);if((t[c]||0)<n)t[c]=n;});
  const isId=k=>typeof k==='string'&&/^\d+$/.test(k);
  return new Proxy(t,{get(o,k){return isId(k)?o[cid(k)]:o[k]},set(o,k,v){if(isId(k))o[cid(k)]=v;else o[k]=v;return true},has(o,k){return isId(k)?(cid(k) in o):(k in o)},deleteProperty(o,k){delete o[isId(k)?cid(k):k];return true}});})();
try{dwWrite('dw_ticks',({...ticks}));dwWrite('dw_mastered',([...mastered]));dwWrite('dw_missed',([...missed]));}catch(e){}
const tk = id => ticks[id] || 0;
const vwExtra = id => { const n = tk(id); return n >= TICK_MAX ? ' done' : ''; };
const vwBadge = id => { const n = tk(id); return n > 0 && n < TICK_MAX ? `<sup class="tkb">${n}</sup>` : n >= TICK_MAX ? '<sup class="tkb">✓</sup>' : ''; };
const tickProgress = it => { const n = tk(it.id);
  return `<div class="tickrow" data-tid="${it.id}" data-mode-prog="1"><span class="tdots">${Array.from({length: TICK_MAX}, (_, k) => `<i class="${k < n ? 'on' : ''}"></i>`).join('')}</span><span class="tcount">${n >= TICK_MAX ? '🎉 Remembered' : n + '/' + TICK_MAX + ' ticks'}</span>${n ? `<button type="button" class="untick" data-untick="${it.id}">Undo</button>` : ''}</div>`; };
const tickUI = it => { const n = tk(it.id);
  return `<div class="tickrow" data-tid="${it.id}"><button type="button" class="tickbtn${n >= TICK_MAX ? ' full' : ''}" data-tick="${it.id}">${n >= TICK_MAX ? '🎉 Remembered' : '✓ I remembered it'}</button>
    <span class="tdots">${Array.from({length: TICK_MAX}, (_, k) => `<i class="${k < n ? 'on' : ''}"></i>`).join('')}</span><span class="tcount">${n}/${TICK_MAX}</span>
    ${n ? `<button type="button" class="untick" data-untick="${it.id}">Undo</button>` : ''}</div>`; };
function refreshWord(id) {
  document.querySelectorAll(`.vw[data-id="${id}"]`).forEach(b => {
    b.classList.toggle('done', tk(id) >= TICK_MAX);
    b.querySelectorAll('.tkb').forEach(x => x.remove()); b.insertAdjacentHTML('beforeend', vwBadge(id)); });
  document.querySelectorAll(`.tickrow[data-tid="${id}"]`).forEach(r => r.outerHTML = r.dataset.modeProg ? tickProgress(BYID.get(id)) : tickUI(BYID.get(id)));
  const kc=document.querySelector('#know .kcount'); if(kc) kc.textContent=Math.min(tk(id)+1,TICK_MAX)+'/'+TICK_MAX;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-tick],[data-untick]'); if (!b) return;
  e.stopPropagation(); e.preventDefault();
  const id = +(b.dataset.tick || b.dataset.untick);
  if (b.dataset.tick) { if (tk(id) < TICK_MAX) ticks[id] = tk(id) + 1; if (tk(id) >= TICK_MAX) { mastered.add(id); missed.delete(id); } }
  else { ticks[id] = Math.max(0, tk(id) - 1); if (tk(id) < TICK_MAX) mastered.delete(id); }
  store.set('ticks', ticks); save(); refreshWord(id);
}, true);

// ---------- Dashboard ----------
function tickStats(items){
  const hist=Array(TICK_MAX+1).fill(0); let sum=0;
  items.forEach(x=>{const n=Math.min(tk(x.id),TICK_MAX);hist[n]++;sum+=n;});
  const N=items.length, done=hist[TICK_MAX], started=N-hist[0]-done;
  return {N,hist,sum,done,started,none:hist[0],pct:N?Math.round(sum/(N*TICK_MAX)*100):0,donePct:N?Math.round(done/N*100):0};
}
const segBar=s=>`<div class="segbar" role="img" aria-label="${s.done} remembered, ${s.started} in progress, ${s.none} not started">
  <i class="sg done" style="width:${s.N?s.done/s.N*100:0}%"></i><i class="sg prog" style="width:${s.N?s.started/s.N*100:0}%"></i></div>`;
const histTable=(rows,sid)=>`<div class="tblwrap"><table class="htbl"><thead><tr><th scope="col">Part</th><th scope="col">Words</th>${Array.from({length:TICK_MAX+1},(_,k)=>`<th scope="col" class="${k===TICK_MAX?'c10':k===0?'c0':''}">${k===TICK_MAX?TICK_MAX+' ✓':k}</th>`).join('')}</tr></thead>
  <tbody>${rows.map(r=>`<tr${r.total?' class="tot"':''}><th scope="row">${esc(r.label)}</th><td>${r.s.N}</td>${r.s.hist.map((c,k)=>`<td class="${c?(k===TICK_MAX?'c10 has':k?'has':'c0'):'zero'}">${c?`<button type="button" class="hc" data-cf="${r.sid||sid}|${r.day}|${k}" title="Practise these ${c} flashcards">${c}</button>`:'·'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
function Dashboard(){
  keyHandler=null;
  const all=tickStats(UNIQ);
  if(!UNIQ.length){
    $('#panel').innerHTML=`<section class="card dsum">
      <div class="dstats">
        <div><b>0</b><span>words remembered</span></div>
        <div><b>0</b><span>in progress</span></div>
        <div><b>0</b><span>ticks given</span></div>
        <div><b>0%</b><span>overall tick progress</span></div>
      </div>${segBar(all)}
      <p class="dnote">A word is remembered after ${TICK_MAX} ticks. Start by uploading a story or creating your first flashcard.</p></section>
      <div class="card prof-empty-card">
        <div class="prof-empty-icon" aria-hidden="true">📊</div>
        <h3 style="margin:0;font-family:var(--display);font-size:21px">Your Dashboard is ready</h3>
        <p class="clue" style="margin:0;max-width:46ch">Once you upload a story or add custom flashcards, your per-story progress, tick breakdown, and review stats will appear here.</p>
        <div class="row" style="justify-content:center;margin-top:4px">
          <button type="button" class="btn" id="dashEmptyUpload">📄 Upload First Story</button>
          <button type="button" class="btn ghost" id="dashEmptyCard">＋ Add First Card</button>
        </div>
      </div>`;
    if($('#dashEmptyUpload')) $('#dashEmptyUpload').onclick=()=>window.__openUploadDoc&&window.__openUploadDoc('');
    if($('#dashEmptyCard')) $('#dashEmptyCard').onclick=()=>start('add');
    return;
  }
  const cards=STORIES.filter(S=>!S.list||S.items.length>0).map(S=>{
    const its=ITEMS.filter(x=>x.st===S.id), s=tickStats(its);
    const rows=S.days.map((d,i)=>({label:d.replace(/\s*·.*$/,''),day:i+1,s:tickStats(its.filter(x=>x.day===i+1))}));
    if(rows.length>1) rows.push({label:'Total',day:'all',s,total:true}); else rows[0].day='all';
    return `<section class="card dcard">
      <div class="dhead"><h3>${esc(S.title)}</h3><div class="dbig"><b>${s.done}</b>/${s.N}<span>remembered</span></div></div>
      ${segBar(s)}
      <div class="dlegend"><span><i class="sw done"></i>Remembered (${TICK_MAX} ticks): <b>${s.done}</b></span><span><i class="sw prog"></i>In progress (1–${TICK_MAX-1}): <b>${s.started}</b></span><span><i class="sw none"></i>Not started: <b>${s.none}</b></span><span>Tick progress: <b>${s.pct}%</b></span></div>
      <details${s.sum?' open':''}><summary>Ticks per word, by part</summary>
        <p class="dnote">Each number is how many words have that many ticks. Example: under <b>1</b> = words ticked once; under <b>${TICK_MAX} ✓</b> = words remembered. <b>Tap a number</b> to practise those words as Flashcards, Fill in Blank, Listen and Type, or Give sentences.</p>
        ${histTable(rows,S.id)}</details></section>`;}).join('');
  $('#panel').innerHTML=`<section class="card dsum">
      <div class="dstats">
        <div><b>${all.done}</b><span>words remembered</span></div>
        <div><b>${all.started}</b><span>in progress</span></div>
        <div><b>${all.sum}</b><span>ticks given</span></div>
        <div><b>${all.pct}%</b><span>overall tick progress</span></div>
      </div>${segBar(all)}
      <p class="dnote">A word is remembered after ${TICK_MAX} ticks. Tick words in Read or Flashcards.</p></section>
    <section class="card dcard"><div class="dhead"><h3>All stories · summary</h3><div class="dbig"><b>${all.N-all.done}</b>/${all.N}<span>not remembered yet</span></div></div>
      <div class="row" style="margin:4px 0 10px"><button type="button" class="btn" data-cf="ALL|all|nr">Practise all ${all.N-all.done} words I haven't remembered</button></div>
      <p class="dnote">Each story's totals in one table. <b>Tap a number</b> to practise those words as Flashcards, Fill in Blank, Listen and Type, or Give sentences.</p>
      ${histTable([...STORIES.filter(S=>!S.list||S.items.length>0).map(S=>({label:S.title,sid:S.id,day:'all',s:tickStats(ITEMS.filter(x=>x.st===S.id))})),{label:'All stories',sid:'ALL',day:'all',s:all,total:true}],'ALL')}</section>${cards}`;
  document.querySelectorAll('[data-cf]').forEach(b=>b.onclick=()=>{const [st,d,k]=b.dataset.cf.split('|');const S=st==='ALL'?{title:'All stories'}:SBY[st];
    const its=(st==='ALL'?UNIQ:ITEMS).filter(x=>(st==='ALL'||x.st===st)&&(d==='all'||x.day===+d)&&(k==='nr'?tk(x.id)<TICK_MAX:Math.min(tk(x.id),TICK_MAX)===+k));
    const part=d==='all'?(st==='ALL'?'':' · all parts'):' · '+S.days[+d-1].replace(/\s*·.*$/,'');
    const label=`${S.title}${part} · ${k==='nr'?'words not remembered yet':'words with '+(+k===TICK_MAX?TICK_MAX+' ticks ✓':k+' tick'+(+k===1?'':'s'))}`;
    practiceMenu(b,its,label);});
}

function practiceMenu(anchor,its,label){
  document.getElementById('pmenu')?.remove();
  if(!its.length)return;
  const m=document.createElement('div');m.id='pmenu';m.className='pmenu';m.setAttribute('role','menu');
  m.innerHTML=`<div class="pmh">Practise <b>${its.length}</b> word${its.length===1?'':'s'} as…</div>
    <button type="button" role="menuitem" data-pm="cards">🃏 Flashcards</button>
    <button type="button" role="menuitem" data-pm="fill">✏️ Fill in Blank</button>
    <button type="button" role="menuitem" data-pm="listen">🎧 Listen and Type</button>
    <button type="button" role="menuitem" data-pm="sent">✍️ Give sentences</button>`;
  document.body.appendChild(m);
  const r=anchor.getBoundingClientRect();const w=m.offsetWidth,hh=m.offsetHeight;
  let x=r.left+window.scrollX+r.width/2-w/2;x=Math.max(8+window.scrollX,Math.min(x,window.scrollX+document.documentElement.clientWidth-w-8));
  let y=r.bottom+window.scrollY+6;if(r.bottom+hh+12>window.innerHeight&&r.top>hh+12)y=r.top+window.scrollY-hh-6;
  m.style.left=x+'px';m.style.top=y+'px';
  m.querySelector('button').focus();
  m.onclick=e=>{const b=e.target.closest('[data-pm]');if(!b)return;const t=b.dataset.pm;m.remove();
    cardFilter={items:its,label};
    if(t==='cards')start('cards',true);else{exType=t;store.set('exType',exType);start('fill',true);}
    window.scrollTo({top:0,behavior:'smooth'});};
  setTimeout(()=>{const off=e=>{if(!m.contains(e.target)){m.remove();document.removeEventListener('click',off,true)}};document.addEventListener('click',off,true);
    m.addEventListener('keydown',e=>{if(e.key==='Escape'){m.remove();anchor.focus()}});},0);
}
window.__cfClear=()=>start('fill');

// ---------- Read the story ----------
let readStory=store.get('readStory','donut');
let activeReadWordId=null, activeReadStoryId='';
function Read(){
  keyHandler=null;SDD.label();
  const readableStories=STORIES.filter(x=>!x.list||x.items.length>0);
  if(!readableStories.length){
    $('#panel').innerHTML=`<div class="card prof-empty-card">
      <div class="prof-empty-icon" aria-hidden="true">📖</div>
      <h2 style="margin:0;font-family:var(--display)">No reading stories yet</h2>
      <p class="clue" style="margin:0;max-width:46ch">Upload a Word (.docx) or PDF file to start reading and highlighting vocabulary in your profile, or add custom flashcards first.</p>
      <div class="row" style="justify-content:center;margin-top:4px">
        <button type="button" class="btn" id="readEmptyUpload">📄 Upload Doc / PDF</button>
        <button type="button" class="btn ghost" id="readEmptyYtImport">▶️ Import YouTube</button>
        <button type="button" class="btn ghost edit-stories-btn" id="readEmptyEdit">✏️ Edit Stories</button>
        <button type="button" class="btn ghost" id="readEmptyCard">＋ Add New Card</button>
      </div>
    </div>`;
    if($('#readEmptyUpload')) $('#readEmptyUpload').onclick=()=>window.__openUploadDoc&&window.__openUploadDoc('');
    if($('#readEmptyYtImport')) $('#readEmptyYtImport').onclick=()=>window.__openImportYouTube&&window.__openImportYouTube();
    if($('#readEmptyEdit')) $('#readEmptyEdit').onclick=()=>window.__openEditStories&&window.__openEditStories('', 0);
    if($('#readEmptyCard')) $('#readEmptyCard').onclick=()=>start('add');
    return;
  }
  const v=sel.value; let sid=v.includes(':')?v.split(':')[0]:readStory; if(!SBY[sid]||(SBY[sid].list&&!SBY[sid].items.length)) sid=readableStories[0].id;
  const dayF=v.includes(':')&&v.split(':')[1]!=='all'?+v.split(':')[1]:null;
  const S=SBY[sid]; readStory=sid; store.set('readStory',sid);
  const sStats=tickStats(S.items);
  // Ensure every non-removed vocabulary item in this story is bolded in its part text so highlights never go missing
  if(!S.list && Array.isArray(S.text)){
    S.items.forEach(x=>{
      if(!x || REMOVED.has(x.id)) return;
      const pIdx=Math.max(0, Math.min((x.day||1)-1, S.text.length-1));
      if(!boldInPart(S, pIdx, x.ans) && x.w && x.w!==x.ans) boldInPart(S, pIdx, x.w);
    });
  }
  const storyLookup=new Map();
  const partLookups=new Map();
  const addKey=(mp, raw, id)=>{const k=normHlKey(raw);if(k&&!mp.has(k))mp.set(k,id);};
  S.items.forEach(x=>{
    if(!x || REMOVED.has(x.id)) return;
    const d=x.day||1;
    let pm=partLookups.get(d); if(!pm){pm=new Map();partLookups.set(d,pm);}
    addKey(pm, x.ans, x.id); addKey(pm, x.w, x.id); addKey(pm, WKEY(x.w), x.id);
    addKey(storyLookup, x.ans, x.id); addKey(storyLookup, x.w, x.id); addKey(storyLookup, WKEY(x.w), x.id);
  });
  const globalLookup=new Map();
  ITEMS.forEach(x=>{if(!x||REMOVED.has(x.id))return;addKey(globalLookup,x.ans,x.id);addKey(globalLookup,x.w,x.id);});
  const paraHTML=(t, partDay)=>esc(t).replace(/\*\*(.+?)\*\*/g,(_,w)=>{
    const k=normHlKey(w);
    const pm=partLookups.get(partDay);
    const id=(pm&&pm.get(k))??storyLookup.get(k)??globalLookup.get(k)??null;
    return id==null?`<b>${w}</b>`:`<button type="button" class="vw${missed.has(id)?' m':''}${vwExtra(id)}" data-id="${id}">${w}${vwBadge(id)}</button>`;
  });
  const partChips=S.days.length>1?`<div class="part-filter">
    <label for="partSel">${esc(S.unit||'Part')}</label>
    <select id="partSel" aria-label="Filter story parts">
      <option value="all"${!dayF?' selected':''}>All parts (${S.days.length})</option>
      ${S.days.map((d,i)=>{const u=S.unit||'Part';const lbl=new RegExp('^'+u+'\b','i').test(d)?d:`${u} ${i+1} · ${d}`;return `<option value="${i+1}"${dayF===i+1?' selected':''}>${esc(lbl)}</option>`;}).join('')}
    </select>
  </div>`:'';
  if(typeof window.__ytMiniPlayerCleanup === 'function') { try { window.__ytMiniPlayerCleanup(); } catch(e){} }
  const prevYtFrame=$('#readYtIframe');
  if(prevYtFrame) { try { prevYtFrame.src=''; } catch(e){} }
  const ytId = (S && typeof S.youtubeId === 'string' && /^[A-Za-z0-9_-]{11}$/.test(S.youtubeId)) ? S.youtubeId : '';
  const canEmbedYt = /^https?:$/i.test(window.location.protocol) && window.location.origin && window.location.origin !== 'null';
  const ytPlayerHTML = ytId ? `<div class="read-yt-wrap" id="readYtWrap">
          <div class="read-yt-bar">
            <span class="read-yt-label">▶️ YouTube Video</span>
            <button type="button" class="btn ghost sm-btn" id="readYtToggleBtn" aria-expanded="true">Hide Video</button>
          </div>
          <div class="video-slot" id="readYtFrameBox">
            <div class="video-float-box" id="readYtFloatBox">
              <div class="float-bar" id="readYtFloatBar">
                <span class="float-bar-title">🎬 Mini Player</span>
                <div class="float-bar-actions">
                  <button type="button" class="float-bar-btn" id="readYtScrollBackBtn" title="Scroll back to video" aria-label="Scroll back to video">⬆</button>
                  <button type="button" class="float-bar-btn" id="readYtDismissBtn" title="Close mini player" aria-label="Close mini player">✕</button>
                </div>
              </div>
              <div class="video-aspect">
                ${canEmbedYt
                  ? `<iframe id="readYtIframe" src="https://www.youtube.com/embed/${esc(ytId)}?rel=0" title="${esc(S.title)} — YouTube video" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe>`
                  : `<a class="yt-thumb-fallback" href="https://www.youtube.com/watch?v=${esc(ytId)}" target="_blank" rel="noopener noreferrer"><img src="https://i.ytimg.com/vi/${esc(ytId)}/hqdefault.jpg" alt="${esc(S.title)}"><span class="yt-thumb-play">▶ Watch on YouTube</span><span class="yt-thumb-note">Inline YouTube player activates on localhost / Vercel (blocked in sandbox preview)</span></a>`}
              </div>
            </div>
          </div>
        </div>` : '';
  $('#panel').innerHTML=`<div class="read-studio">
    <div class="read-main">
      <div class="read-toolbar">
        ${partChips}
        <div class="read-actions">
          <button type="button" class="btn sm-btn" id="readUploadBtn">📄 Upload Doc / PDF</button>
          <button type="button" class="btn ghost sm-btn" id="readYtImportBtn">▶️ Import YouTube</button>
          <button type="button" class="btn ghost sm-btn edit-stories-btn" id="readEditStoriesBtn">✏️ Edit Stories</button>
          <button type="button" class="btn ghost sm-btn" id="readToCards">🃏 Flashcards</button>
          <button type="button" class="btn ghost sm-btn" id="readToEx">✏️ Practice</button>
          ${dayF && S.days.length>1 ? `<button type="button" class="btn ghost sm-btn read-del-btn" id="readDelPartBtn" title="Delete this part and its flashcards">🗑️ Delete Part</button>` : ''}
          <button type="button" class="btn ghost sm-btn read-del-btn" id="readDelStoryBtn" title="Delete this entire story and its flashcards">🗑️ Delete Story</button>
        </div>
      </div>
      <article class="story card">
        <div class="story-header">
          <div>
            ${S.chapters?`<div class="story-kicker">${esc(S.chapters)}</div>`:''}
            <h2>${esc(S.title)}</h2>
          </div>
          <div class="story-mini-stat"><b>${sStats.done}</b>/${sStats.N} remembered</div>
        </div>
        ${ytPlayerHTML}
        <p class="clue" style="margin:0 0 12px">Tap any highlighted word to inspect its meaning and ticks (30 ticks = mastered). <b>Select any plain word or phrase</b> in the text below to highlight it and auto-add it to Flashcards.</p>
        ${S.list?S.days.map((d,i)=>dayF&&dayF!==i+1?'':`<h3>${esc(d)}</h3><div class="wlist">${S.items.filter(x=>x.day===i+1).map(x=>`<button type="button" class="vw${missed.has(x.id)?' m':''}${vwExtra(x.id)}" data-id="${x.id}">${esc(x.w)}${vwBadge(x.id)}</button>`).join('')}</div>`).join(''):S.days.map((d,i)=>dayF&&dayF!==i+1?'':`<div class="story-part" data-part-idx="${i}"><div class="read-part-head"><h3>${esc(d)}</h3>${S.days.length>1?`<button type="button" class="icon-del-btn" data-read-del-part="${i}" title="Delete this part and its flashcards" aria-label="Delete ${esc(d)}">🗑️</button>`:''}</div><p>${paraHTML(S.text[i], i+1).replace(/\n\n/g,'</p><p style="margin-top:14px">')}</p></div>`).join('')}
      </article>
    </div>
    <aside class="read-inspector" id="readInspector" aria-label="Word inspector">
      <div class="card inspector-empty">
        <div class="inspector-icon" aria-hidden="true">📖</div>
        <h3>Word Inspector</h3>
        <p>Tap any highlighted word in <b>${esc(S.title)}</b> to view its hand-drawn illustration, audio pronunciation, Vietnamese &amp; English meanings, and mastery ticks.</p>
        <div class="inspector-progress">${segBar(sStats)}<div class="dlegend" style="margin-top:8px"><span><i class="sw done"></i><b>${sStats.done}</b> mastered</span><span><i class="sw prog"></i><b>${sStats.started}</b> learning</span><span><i class="sw none"></i><b>${sStats.none}</b> new</span></div></div>
      </div>
    </aside>
  </div>
  <div class="sheet" id="sheet" hidden></div><button type="button" class="hl-pop" id="hlPopBtn" hidden>✨ Highlight &amp; Add Flashcard</button>`;
  const upBtn=$('#readUploadBtn'); if(upBtn) upBtn.onclick=()=>window.__openUploadDoc&&window.__openUploadDoc(sid);
  const ytImpBtn=$('#readYtImportBtn'); if(ytImpBtn) ytImpBtn.onclick=()=>window.__openImportYouTube&&window.__openImportYouTube();
  const ytToggle=$('#readYtToggleBtn'), ytBox=$('#readYtFrameBox');
  if(ytToggle && ytBox){
    ytToggle.onclick=()=>{
      const collapsed = !ytBox.hidden;
      ytBox.hidden = collapsed;
      ytToggle.textContent = collapsed ? 'Show Video' : 'Hide Video';
      ytToggle.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
      if(collapsed && typeof window.__ytMiniPlayerUnfloat === 'function') window.__ytMiniPlayerUnfloat(true);
    };
  }
  if(ytBox && typeof window.__initYtMiniPlayer === 'function') window.__initYtMiniPlayer();
  const editStoriesBtn=$('#readEditStoriesBtn'); if(editStoriesBtn) editStoriesBtn.onclick=()=>window.__openEditStories&&window.__openEditStories(sid, dayF ? dayF-1 : 0);
  const delStoryBtn=$('#readDelStoryBtn'); if(delStoryBtn) delStoryBtn.onclick=()=>window.__confirmDeleteStory&&window.__confirmDeleteStory(sid);
  const delPartBtn=$('#readDelPartBtn'); if(delPartBtn && dayF) delPartBtn.onclick=()=>window.__confirmDeletePart&&window.__confirmDeletePart(sid, dayF-1);
  document.querySelectorAll('[data-read-del-part]').forEach(b=>b.onclick=(e)=>{e.stopPropagation();window.__confirmDeletePart&&window.__confirmDeletePart(sid, +b.dataset.readDelPart);});
  $('#readToCards').onclick=()=>{sel.value=sid+(dayF?':'+dayF:':all');store.set('scope',sel.value);start('cards')};
  $('#readToEx').onclick=()=>{sel.value=sid+(dayF?':'+dayF:':all');store.set('scope',sel.value);start('fill')};
  const pSel=$('#partSel');
  if(pSel) pSel.onchange=e=>{
    sel.value=sid+':'+e.target.value; store.set('scope',sel.value); Read();
  };
  const sheet=$('#sheet'), insp=$('#readInspector');
  const isDesktop=()=>window.matchMedia('(min-width: 1024px)').matches;
  const openWordBtn=(b, speakWord=true)=>{
    if(!b) return;
    document.querySelectorAll('.vw.on').forEach(x=>x.classList.remove('on'));b.classList.add('on');
    const it=BYID.get(+b.dataset.id);
    if(!it) return;
    activeReadWordId=it.id; activeReadStoryId=sid;
    const inPile=()=>missed.has(it.id);
    const cardHTML=(closeBtn)=>`${pic(it,true)}<div class="sh-top"><div><div class="wordline" style="justify-content:flex-start"><span class="big2">${esc(cap(it.w))}</span>${spkWord(it)}${spk(fullSentence(it),"Listen to the sentence",true)}</div><div class="pr">${esc([it.p,it.ipa].filter(Boolean).join(' · '))}</div></div>${closeBtn?'<button type="button" class="x" id="shx" aria-label="Close">×</button>':''}</div>
      <div class="def-en">${fmtM(it.m)}</div>
      <div class="vi-row"><div class="vi" data-vi-text="1">${fmtM(getEffectiveMeaning(it.w,it.vi).replace(/; (?=\d\. )/g,' '))}</div><button type="button" class="vi-edit-btn" data-vi-edit="1" title="Edit Vietnamese meaning" aria-label="Edit Vietnamese meaning">✏️</button></div>
      <div class="vi-editor" data-vi-editor="1" hidden>
        <textarea class="vi-input" data-vi-input="1" rows="2" placeholder="Leave empty to revert to default meaning…"></textarea>
        <div class="vi-editor-actions">
          <button type="button" class="btn sm-btn" data-vi-save="1">Save</button>
          <button type="button" class="btn ghost sm-btn" data-vi-cancel="1">Cancel</button>
        </div>
      </div>${it.syn?`<div class="pr">Synonym: <b>${esc(it.syn)}</b></div>`:''}${tickUI(it)}${exBlock(it)}
      <div class="row" style="margin-top:10px">
        <button type="button" class="btn ${inPile()?'ghost':''}" data-pile-toggle="1">${inPile()?'Remove from review pile':'Add to review pile'}</button>
        <button type="button" class="btn ghost delbtn sm-btn" data-rm-ask="1">🗑️ Remove word</button>
      </div>
      <div class="row" data-rm-confirm="1" hidden style="margin-top:8px">
        <button type="button" class="btn delbtn armed sm-btn" data-rm-yes="1">Confirm remove from Read &amp; Flashcards</button>
        <button type="button" class="btn ghost sm-btn" data-rm-no="1">Cancel</button>
      </div>`;
    const wireRemove=(host)=>{
      const rmAsk=host.querySelector('[data-rm-ask]'), rmRow=host.querySelector('[data-rm-confirm]');
      const rmYes=host.querySelector('[data-rm-yes]'), rmNo=host.querySelector('[data-rm-no]');
      if(rmAsk && rmRow) rmAsk.onclick=()=>{rmRow.hidden=false;};
      if(rmNo && rmRow) rmNo.onclick=()=>{rmRow.hidden=true;};
      if(rmYes) rmYes.onclick=()=>{removeWord(it.id);sheet.hidden=true;const st=document.querySelector('.story');if(st)st.style.paddingBottom='';Read();};
      const edBtn=host.querySelector('[data-vi-edit]'), edBox=host.querySelector('[data-vi-editor]');
      const edIn=host.querySelector('[data-vi-input]'), edSave=host.querySelector('[data-vi-save]'), edCancel=host.querySelector('[data-vi-cancel]');
      if(edBox) edBox.onclick=e=>e.stopPropagation();
      if(edBtn && edBox && edIn){
        edBtn.onclick=e=>{
          e.stopPropagation(); e.preventDefault();
          const opening=edBox.hidden;
          edBox.hidden=!opening;
          if(opening){ edIn.value=getEffectiveMeaning(it.w,it.vi); edIn.focus(); edIn.select(); }
        };
        const doSave=e=>{
          if(e){ e.stopPropagation(); e.preventDefault(); }
          saveCustomMeaning(it.w, edIn.value);
          paint();
        };
        const doCancel=e=>{
          if(e){ e.stopPropagation(); e.preventDefault(); }
          edBox.hidden=true;
        };
        if(edSave) edSave.onclick=doSave;
        if(edCancel) edCancel.onclick=doCancel;
        edIn.onkeydown=e=>{
          e.stopPropagation();
          if(e.key==='Enter'&&!e.shiftKey){ doSave(e); }
          else if(e.key==='Escape'){ doCancel(e); }
        };
      }
    };
    const paint=()=>{
      if(isDesktop()){
        sheet.hidden=true;
        insp.innerHTML=`<div class="card inspector-card">${cardHTML(false)}</div>`;
        const pt=insp.querySelector('[data-pile-toggle]');
        if(pt) pt.onclick=()=>{if(inPile())missed.delete(it.id);else missed.add(it.id);save();document.querySelectorAll(`.vw[data-id="${it.id}"]`).forEach(x=>x.classList.toggle('m',inPile()));paint()};
        wireRemove(insp);
      } else {
        sheet.innerHTML=`<div class="sh-in">${cardHTML(true)}</div>`;
        const xBtn=sheet.querySelector('#shx');
        if(xBtn) xBtn.onclick=()=>{sheet.hidden=true;b.classList.remove('on');activeReadWordId=null;const st=document.querySelector('.story');if(st)st.style.paddingBottom='';};
        const pt=sheet.querySelector('[data-pile-toggle]');
        if(pt) pt.onclick=()=>{if(inPile())missed.delete(it.id);else missed.add(it.id);save();document.querySelectorAll(`.vw[data-id="${it.id}"]`).forEach(x=>x.classList.toggle('m',inPile()));paint()};
        wireRemove(sheet);
        sheet.hidden=false;
        requestAnimationFrame(()=>{const h=sheet.getBoundingClientRect().height, st=document.querySelector('.story');
          if(st) st.style.paddingBottom=(h+32)+'px';
          const r=b.getBoundingClientRect(), limit=window.innerHeight-h-16;
          if(r.bottom>limit) window.scrollBy({top:r.bottom-limit+8,behavior:'smooth'});
          else if(r.top<70) window.scrollBy({top:r.top-80,behavior:'smooth'});});
      }
    };
    paint(); if(speakWord) say(spoken(it.w));
    if((it.vi==='Từ vựng đã đánh dấu trong bài đọc'||it.vi==='Từ vựng nổi bật trong tài liệu'||!it.vi) && window.__translateEnToVi){
      const posM=(String(it.m||'').match(/^\((n|v|adj|adv)\b/i)||[])[1]||'';
      window.__translateEnToVi(it.w, it.m, posM.toLowerCase()).then(nv=>{
        if(nv){
          it.vi=nv;
          const sIt=S.items.find(x=>x.id===it.id); if(sIt) sIt.vi=nv;
          const hl=READ_HLS.find(x=>x.id===it.id);
          if(hl){ hl.vi=nv; hl.u=Date.now(); dwWrite('dw_read_hl', READ_HLS); }
          USER_DOCS.forEach(d=>{const di=(d&&d.items||[]).find(x=>x.id===it.id);if(di){di.vi=nv;d.u=Date.now();dwWrite('dw_user_docs',USER_DOCS);}});
          if(window.__queueSync) window.__queueSync();
          paint();
        }
      });
    }
  };
  document.querySelectorAll('.vw').forEach(b=>b.onclick=()=>openWordBtn(b, true));
  if(activeReadWordId!=null && activeReadStoryId===sid){
    const curBtn=document.querySelector(`.vw[data-id="${activeReadWordId}"]`);
    if(curBtn) openWordBtn(curBtn, false);
  }
  // Select-to-highlight any word/phrase in Read -> auto-generate meaning (no image) & add to Flashcards
  const hlBtn=$('#hlPopBtn');
  let pendingSel=null;
  const hideHl=()=>{if(hlBtn)hlBtn.hidden=true;pendingSel=null;};
  const checkSel=()=>{
    if(!hlBtn||S.list) return;
    const selObj=window.getSelection&&window.getSelection();
    if(!selObj||selObj.isCollapsed||!selObj.rangeCount){hideHl();return;}
    const range=selObj.getRangeAt(0);
    const anc=range.commonAncestorContainer;
    const el=anc.nodeType===1?anc:anc.parentElement;
    const partEl=el&&el.closest&&el.closest('.story-part[data-part-idx]');
    if(!partEl||el.closest('.vw')){hideHl();return;}
    const raw=selObj.toString().replace(/[\u200B-\u200D\uFEFF\u00AD]/g,'').replace(/[\s\u00A0]+/g,' ').trim().replace(/^[.,;:!?"'()\[\]“”‘’]+|[.,;:!?"'()\[\]“”‘’]+$/g,'');
    if(!raw||raw.length<2||raw.length>45||!/[A-Za-z]/.test(raw)){hideHl();return;}
    const rect=range.getBoundingClientRect();
    if(!rect||(!rect.width&&!rect.height)){hideHl();return;}
    // Compute exact 0-based occurrence index of the selected word inside this story part
    let occIdx=0;
    try{
      const getCleanText=(node)=>{let out='';const walk=n=>{if(n.nodeType===3)out+=n.nodeValue;else if(n.nodeType===1&&n.tagName!=='SUP')n.childNodes.forEach(walk);};walk(node);return out;};
      const pEl=el.closest('p');
      const paras=[...partEl.querySelectorAll('p')];
      let preText='';
      for(const p of paras){
        if(p===pEl){
          const pr=document.createRange(); pr.setStart(p,0); pr.setEnd(range.startContainer,range.startOffset);
          preText+=getCleanText(pr.cloneContents());
          break;
        }
        preText+=getCleanText(p)+'\n\n';
      }
      const reCnt=new RegExp('(^|[^A-Za-z0-9])('+makeFlexTermRegex(raw)+')(?=$|[^A-Za-z0-9])','gi');
      let mCnt; while((mCnt=reCnt.exec(preText))!==null){ occIdx++; if(reCnt.lastIndex===mCnt.index) reCnt.lastIndex++; }
    }catch(e){ occIdx=0; }
    pendingSel={term:raw, partIdx:+partEl.dataset.partIdx, occIdx};
    hlBtn.textContent=`✨ Highlight “${raw.length>22?raw.slice(0,22)+'…':raw}”`;
    hlBtn.style.left=Math.max(90,Math.min(window.innerWidth-90,rect.left+rect.width/2))+'px';
    hlBtn.style.top=Math.max(56,rect.top-8)+'px';
    hlBtn.hidden=false;
  };
  if(window.__readSelCleanup) window.__readSelCleanup();
  const onDocMouseUp=e=>{if(e.target&&e.target.closest&&e.target.closest('#hlPopBtn'))return;setTimeout(checkSel,10);};
  const onDocTouchEnd=e=>{if(e.target&&e.target.closest&&e.target.closest('#hlPopBtn'))return;setTimeout(checkSel,60);};
  document.addEventListener('mouseup', onDocMouseUp);
  document.addEventListener('touchend', onDocTouchEnd);
  window.__readSelCleanup=()=>{document.removeEventListener('mouseup',onDocMouseUp);document.removeEventListener('touchend',onDocTouchEnd);};
  if(hlBtn) hlBtn.onmousedown=e=>e.preventDefault();
  if(hlBtn) hlBtn.onclick=async()=>{
    if(!pendingSel) return;
    const {term, partIdx, occIdx}=pendingSel;
    hideHl();
    try{window.getSelection&&window.getSelection().removeAllRanges();}catch(e){}
    const skelHTML=`<div class="read-gen-skeleton"><div class="read-gen-title"><span class="auth-spinner" aria-hidden="true"></span><span>Generating meaning for <b>${esc(term)}</b>…</span></div><div class="read-gen-bar w90"></div><div class="read-gen-bar w70"></div><div class="read-gen-bar w50"></div></div>`;
    if(isDesktop()){
      insp.innerHTML=`<div class="card inspector-card">${skelHTML}</div>`;
    } else if(sheet){
      sheet.innerHTML=`<div class="sh-in">${skelHTML}</div>`;
      sheet.hidden=false;
    }
    if(window.__highlightReadWord){
      const newId=await window.__highlightReadWord(S, partIdx, term, occIdx);
      if(newId!=null){ activeReadWordId=newId; activeReadStoryId=S.id; }
      // Surgical in-place update of ONLY the highlighted part (preserves YouTube playback & avoids full DOM rebuild)
      const partEl=document.querySelector(`.story-part[data-part-idx="${partIdx}"]`);
      if(partEl && !S.list && S.text && S.text[partIdx]!=null){
        const dNum=partIdx+1;
        const newItem=newId!=null?BYID.get(newId):null;
        if(newItem){
          let pm=partLookups.get(dNum); if(!pm){pm=new Map();partLookups.set(dNum,pm);}
          addKey(pm, newItem.ans, newItem.id); addKey(pm, newItem.w, newItem.id); addKey(pm, WKEY(newItem.w), newItem.id);
          addKey(storyLookup, newItem.ans, newItem.id); addKey(storyLookup, newItem.w, newItem.id); addKey(storyLookup, WKEY(newItem.w), newItem.id);
          addKey(globalLookup, newItem.ans, newItem.id); addKey(globalLookup, newItem.w, newItem.id);
        }
        const headEl=partEl.querySelector('.read-part-head');
        const headClone=headEl?headEl.cloneNode(true):null;
        partEl.innerHTML=`<p>${paraHTML(S.text[partIdx], dNum).replace(/\n\n/g,'</p><p style="margin-top:14px">')}</p>`;
        if(headClone){
          partEl.insertBefore(headClone, partEl.firstChild);
          const delBtn=partEl.querySelector('[data-read-del-part]');
          if(delBtn) delBtn.onclick=(e)=>{e.stopPropagation();window.__confirmDeletePart&&window.__confirmDeletePart(sid, +delBtn.dataset.readDelPart);};
        }
        partEl.querySelectorAll('.vw').forEach(b=>b.onclick=()=>openWordBtn(b, true));
        const miniStat=document.querySelector('.story-mini-stat');
        if(miniStat){ const ns=tickStats(S.items); miniStat.innerHTML=`<b>${ns.done}</b>/${ns.N} remembered`; }
        if(newId!=null){
          const btns=[...partEl.querySelectorAll(`.vw[data-id="${newId}"]`)];
          const nb=btns[btns.length-1]||document.querySelector(`.vw[data-id="${newId}"]`);
          if(nb) openWordBtn(nb, true);
        }
      } else {
        Read();
        if(newId!=null){
          const btns=[...document.querySelectorAll(`.vw[data-id="${newId}"]`)];
          const nb=btns[btns.length-1]||null;
          if(nb) nb.click();
        }
      }
    }
  };
}

// ---------- Flashcards ----------
// story order = the order words appear when you read
const STORY_POS=(()=>{const m=new Map();STORIES.forEach((S,si)=>{ITEMS.filter(x=>x.st===S.id).forEach(x=>{
  const txt=(S.text&&S.text[x.day-1])||'';let p=txt.indexOf('**'+x.ans+'**');if(p<0)p=txt.toLowerCase().indexOf('**'+String(x.ans).toLowerCase()+'**');
  m.set(x.id,si*1e9+x.day*1e7+(p<0?9e6:p));});});return m;})();
const storyOrder=a=>a.slice().sort((x,y)=>(STORY_POS.get(x.id)??0)-(STORY_POS.get(y.id)??0));
function Cards(p){
  keyHandler=null;
  let order=store.get('cardOrder','story');
  if(!['story','random','noimg'].includes(order))order='story';
  let deck=order==='random'?shuffle(p):storyOrder(p), i=0, flipped=false, typed='', typeRes=null, typedFor=-1; const undoStack=[];
  if(window.__micResumeCard){
    const mr=window.__micResumeCard; window.__micResumeCard=null;
    const byId=mr.cardId!=null?deck.findIndex(x=>x.id===mr.cardId):-1;
    if(byId>=0) i=byId;
    else if(typeof mr.idx==='number'&&mr.idx>=0&&mr.idx<deck.length) i=mr.idx;
    if(typeof mr.scrollY==='number') setTimeout(()=>window.scrollTo(0,mr.scrollY),40);
  }
  const norm=s=>String(s).toLowerCase().replace(/[\u200B-\u200D\uFEFF\u00AD]/g,'').replace(/[’‘]/g,"'").replace(/[“”]/g,'"').replace(/[\u2010-\u2015]/g,'-').replace(/\s+/g,' ').replace(/[.,!?;:]+$/,'').trim();
  const targets=it=>[...new Set([it.w,it.w.replace(/\s*\(.*?\)\s*/g,' ').trim(),it.ans].concat(it.w.includes('/')?it.w.split(/\s*\/\s*/):[]).map(norm).filter(Boolean))];
  const shown=it=>it.w.replace(/\s*\(.*?\)\s*/g,' ').trim();
  function typeFeedback(it){if(!typeRes)return '';const t=norm(typed);
    if(typeRes==='ok')return `<span class="ok">✓ Correct! “${esc(cap(shown(it)))}”</span>`;
    const goal=norm(shown(it));let h='';for(let k=0;k<Math.max(t.length,goal.length);k++){const c=t[k]??'';h+=c?`<i class="${c===goal[k]?'g':'r'}">${c===' '?'&nbsp;':esc(c)}</i>`:'';}
    return `<span class="bad">✗ Not quite.</span> You typed: <span class="lt">${h||'—'}</span><br>Correct: <b class="lt">${esc(cap(shown(it)))}</b> · type it again to practise.`;}
  const imgState=new Map();
  const flashCardPic=(it,sm)=>{
    const st=imgState.get(it.id);
    if(st&&st.status==='loading'){
      return `<div class="artbox art-state${sm?' sm':''}" role="status" aria-live="polite"><div class="art-spin" aria-hidden="true"></div><span>Generating illustration…</span></div>`;
    }
    if(st&&st.status==='error'){
      return `<div class="artbox art-state art-error${sm?' sm':''}" role="alert"><span>${esc(st.msg||'Could not generate image.')}</span><button type="button" class="btn ghost sm-btn" id="retryImgBtn">🔄 Retry</button></div>`;
    }
    const cached=window.__getCardImageSync?window.__getCardImageSync(it):(CUSTOM_SVGS[String(it.id)]||CUSTOM_SVGS[WKEY(it.w)]||null);
    if(cached){
      const imgHtml=renderSavedSvgImg(cached, it.w);
      if(imgHtml) return `<div class="artbox${sm?' sm':''}">${imgHtml}</div>`;
    }
    if(it&&it.noImg) return '';
    const a=(it.st==='kotler'||it.st==='kotler2'||it.st==='donut'||it.st==='retreat'||it.st==='stapler'||it.st==='cram'||it.st==='writing'||it.st==='listening'||it.st==='cam5'||it.st==='cam5t2'||it.st==='cam5t4'||it.st==='cam5t3'||it.st==='kotler3'||/q12027$/.test(it.st))?ART(it):'';
    if(a) return `<div class="artbox${sm?' sm':''}">${a}</div>`;
    if(it&&it.photo) return `<figure class="photo${sm?' sm':''}"><img src="${it.photo.d}" alt="Photo for ${esc(it.w)}" loading="lazy"><figcaption><a href="${esc(it.photo.page)}" target="_blank" rel="noopener">${esc(it.photo.cr)} · Wikimedia Commons</a></figcaption></figure>`;
    return '';
  };
  const cpic=(it,sm)=>order==='noimg'?'':flashCardPic(it,sm);
  function snap(it,pushed){undoStack.push({i,id:it.id,t:tk(it.id),m:mastered.has(it.id),x:missed.has(it.id),pushed});if(undoStack.length>200)undoStack.shift()}
  function undo(){const u=undoStack.pop();if(!u)return false;
    if(u.t)ticks[u.id]=u.t;else delete ticks[u.id];store.set('ticks',{...ticks});
    u.m?mastered.add(u.id):mastered.delete(u.id);u.x?missed.add(u.id):missed.delete(u.id);save();
    if(u.pushed)deck.pop();i=u.i;flipped=false;draw();return true}
  function draw(){
    if(window.__stopPronCheck) window.__stopPronCheck();
    if(i>=deck.length){$('#panel').innerHTML=`<div class="card result"><div class="score">${deck.filter(x=>mastered.has(x.id)).length}/${deck.length}</div><p>cards marked “I know it” in this set.</p><div class="row" style="justify-content:center"><button class="btn ghost" id="back">‹ Back</button><button class="btn ghost" id="undoE"${undoStack.length?'':' disabled'}>↶ Undo <kbd class="kk">⌫</kbd></button><button class="btn" id="again">${order==='random'?'Shuffle and go again':'Start again'}</button>${cardFilter?'<button class="btn ghost" id="dashb">Back to Dashboard</button>':''}</div></div>`;$('#again').onclick=()=>Cards(p);$('#undoE').onclick=()=>undo();$('#back').onclick=()=>{i=deck.length-1;flipped=false;draw()};if($('#dashb'))$('#dashb').onclick=()=>start('dash');keyHandler=e=>{if(e.key==='ArrowLeft'){i=deck.length-1;flipped=false;draw()}else if(e.key==='Backspace'){e.preventDefault();undo()}};return}
    const it=deck[i];
    if(typedFor!==i){typed='';typeRes=null;typedFor=i;}
    $('#panel').innerHTML=`
      <div class="srcpick" role="group" aria-label="Card order" style="align-items:center">
        <button type="button" class="chip ${order==='story'?'on':''}" data-order="story">Default · story order</button>
        <button type="button" class="chip ${order==='random'?'on':''}" data-order="random">Random · test myself</button>
        <button type="button" class="chip ${order==='noimg'?'on':''}" data-order="noimg">Without images</button>
        <button type="button" class="btn ghost sm-btn" id="genStoryImgs" style="margin-left:auto" title="Generate hand-drawn illustrations for all cards in the selected story or part">🎨 Generate Story Images</button>
      </div>
      <div class="cmsg ok" id="imgGenMsg" role="status" style="margin:0 0 8px"></div>
      <details id="flashGroqKeyBox" style="margin:0 0 8px;font-size:12.5px;color:var(--muted)">
        <summary style="cursor:pointer;user-select:none">⚙️ Groq fallback key (Admin only · shared with all accounts)</summary>
        <div style="display:flex;gap:6px;align-items:center;margin-top:6px;flex-wrap:wrap">
          <input id="flashGroqKeyIn" type="password" autocomplete="off" placeholder="Paste free Groq API key (gsk_...)" style="flex:1;min-width:200px;padding:6px 10px;border:1px solid var(--line);border-radius:8px;font-size:12.5px;background:var(--surface);color:var(--fg)">
          <button type="button" class="btn ghost sm-btn" id="flashGroqKeySave">Save Groq Key</button>
        </div>
      </details>
      ${cardFilter?`<div class="cfband"><span>Practising: <b>${esc(cardFilter.label)}</b> (${p.length})</span><button type="button" id="cfx">Back to all cards</button></div>`:''}
      <div class="navrow"><button type="button" class="arw" id="prev" aria-label="Previous card" ${i===0?'disabled':''}>‹</button><div class="meta"><span>Card ${i+1} of ${deck.length}</span><span>${where(it)}</span></div><button type="button" class="arw" id="next" aria-label="Next card">›</button></div>
      <div class="bar"><i style="width:${i/deck.length*100}%"></i></div>
      <div class="flip" id="flip" tabindex="0" role="button" aria-label="Flip card">
        ${flipped?`
          ${flashCardPic(it,true)}<div class="wordline"><span class="big" style="font-size:24px">${esc(cap(it.w))}</span>${spkWord(it)}</div>${tickProgress(it)}
          <div class="pr">${esc([it.p,it.ipa].filter(Boolean).join(' · '))}</div>
          <div style="text-align:left">${fmtM(it.m)}</div>
          <div class="vi">${fmtM(getEffectiveMeaning(it.w,it.vi).replace(/; (?=\d\. )/g,' '))}</div>
          <div class="pr">Synonym: <b>${esc(it.syn)}</b></div>
          <div class="ex">${spk(fullSentence(it),"Listen to the sentence",true)} ${exampleHTML(it)}</div>`
        :`${cpic(it)}<div class="wordline"><span class="big">${esc(cap(it.w))}</span>${spkWord(it)}</div><div class="pr">${esc(it.p)}</div>${tickProgress(it)}<div class="hint">Listen, say it out loud, then tap the card or press Space to flip</div>`}
      </div>
      <div class="pron-panel" id="pronPanel">
        <div class="pron-head">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
            <button type="button" class="btn sm-btn pron-btn" id="pronChkBtn">🎤 Check Pronunciation</button>
            <button type="button" class="btn ghost sm-btn" id="pronHearBtn">🔊 Hear real pronunciation</button>
          </div>
          <span class="pr" style="margin:0">${pronBest[it.id]?`Best match: <b>${pronBest[it.id]}%</b>`:esc([it.p,it.ipa].filter(Boolean).join(" · ")||"Tap mic and speak")}</span>
        </div>
        <div id="pronResult" aria-live="polite"></div>
      </div>
      <div class="typebox"><label for="typeIn">✍️ Type the word to practise its spelling <kbd class="kk">\</kbd></label>
        <div class="typerow"><input id="typeIn" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Type the vocabulary here…" value="${esc(typed)}"><button type="button" class="btn" id="typeChk">Check</button></div>
        <div class="typefb" id="typeFb" aria-live="polite">${typeFeedback(it)}</div></div>
      <div class="row">
        <button class="btn ghost" id="undo" title="Undo the last mark (Backspace)"${undoStack.length?'':' disabled'}>↶ Undo <kbd class="kk">⌫</kbd></button><button type="button" class="btn ghost" id="genImgBtn" title="Generate a hand-drawn illustration for this vocabulary word">🎨 Generate image</button><button class="btn ghost mapbtn" id="mapw" title="Map a synonym to another card">🔗 Map synonym</button><button class="btn ghost delbtn" id="delw" title="Remove this word from every page">🗑 Delete</button>
        <button class="btn ghost" id="again" title="Shortcut: [">Still learning <kbd class="kk">[</kbd></button>
        <button class="btn" id="know">✓ I know it <kbd class="kk">]</kbd> <span class="kcount">${Math.min(tk(it.id)+1,TICK_MAX)}/${TICK_MAX}</span></button>
      </div>`;
    document.querySelectorAll('[data-order]').forEach(b=>b.onclick=()=>{order=b.dataset.order;store.set('cardOrder',order);deck=order==='random'?shuffle(p):storyOrder(p);i=0;flipped=false;draw();});
    const f=$('#flip');if(!document.querySelector('.sddpanel:not([hidden])'))f.focus({preventScroll:true});f.onclick=e=>{if(e.target.closest('a, #retryImgBtn'))return;flipped=!flipped;draw();if(flipped)say(spoken(it.w));$('#flip').focus()};
    f.onkeydown=e=>{if(isKeySpace(e)||e.key==='Enter'){e.preventDefault();f.click()}};
    const tin=$('#typeIn');
    tin.oninput=()=>{typed=tin.value;tin.dataset.ok='';if(typeRes){typeRes=null;$('#typeFb').innerHTML='';}};
    const check=()=>{typed=tin.value;if(!norm(typed)){tin.focus();return}typeRes=targets(it).includes(norm(typed))?'ok':'bad';tin.dataset.ok=typeRes==='ok'?'1':'';$('#typeFb').innerHTML=typeFeedback(it);if(typeRes==='ok'){say(spoken(it.w));tin.blur();$('#flip').focus({preventScroll:true});}else{tin.select();}};
    $('#typeChk').onclick=check;
    const markKnow=()=>{snap(it,false);if(tk(it.id)<TICK_MAX)ticks[it.id]=tk(it.id)+1;store.set('ticks',{...ticks});if(tk(it.id)>=TICK_MAX)mastered.add(it.id);missed.delete(it.id);save();window.dispatchEvent(new CustomEvent('vocab:activity',{detail:{type:'flashcard',profileId:ACTIVE_PROFILE_ID,cardId:it.id}}));i++;flipped=false;draw()};
    const markAgain=()=>{snap(it,true);missed.add(it.id);mastered.delete(it.id);save();deck.push(it);window.dispatchEvent(new CustomEvent('vocab:activity',{detail:{type:'flashcard',profileId:ACTIVE_PROFILE_ID,cardId:it.id}}));i++;flipped=false;draw()};
    tin.onkeydown=e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;if(isKeyBSlash(e)){e.preventDefault();e.stopPropagation();tin.select();return}if(isKeyLBrack(e)){e.preventDefault();e.stopPropagation();if(!e.repeat)markAgain();return}if(isKeyRBrack(e)){e.preventDefault();e.stopPropagation();if(!e.repeat)markKnow();return}if(e.key==='Escape'){e.preventDefault();e.stopPropagation();tin.blur();const fl=$('#flip');if(fl)fl.focus({preventScroll:true});return}if(!((e.key==='ArrowLeft'||e.key==='ArrowRight')&&(!tin.value||typeRes==='ok')))e.stopPropagation();if(e.key==='Enter'){e.preventDefault();check();}};
    const go=d=>{i=Math.max(0,i+d);flipped=false;draw();};
    $('#prev').onclick=()=>{if(i>0)go(-1)}; $('#next').onclick=()=>go(1);
    keyHandler=e=>{if(e.key==='ArrowLeft'&&i>0){e.preventDefault();go(-1)}else if(e.key==='ArrowRight'){e.preventDefault();go(1)}
      else if(isKeyBSlash(e)&&!e.repeat){e.preventDefault();const t=$('#typeIn');if(t){t.focus();t.select();}}
      else if(isKeyRBrack(e)&&!e.repeat){e.preventDefault();markKnow();}
      else if(isKeyLBrack(e)&&!e.repeat){e.preventDefault();markAgain();}
      else if(e.key==='Backspace'&&!e.repeat){e.preventDefault();undo()}
      else if((e.key==='Enter'||isKeySpace(e))&&!e.repeat&&!(e.target.closest&&e.target.closest('#flip,button,a,input,select,textarea,.sddpanel'))){e.preventDefault();flipped=!flipped;draw();if(flipped)say(spoken(it.w));}};
    if($('#cfx'))$('#cfx').onclick=()=>start('cards');
    $('#undo').onclick=()=>undo();
    const pChk=$('#pronChkBtn'), pHear=$('#pronHearBtn'), pOut=$('#pronResult');
    if(pHear) pHear.onclick=()=>say(spoken(it.w));
    if(pChk) pChk.onclick=e=>{if(e){e.preventDefault();e.stopPropagation();}window.__checkFlashPron&&window.__checkFlashPron(it, pChk, pOut, {cardId:it.id, idx:i, scrollY:window.scrollY});};
    const gOne=$('#genImgBtn'), gAll=$('#genStoryImgs'), gMsg=$('#imgGenMsg'), rBtn=$('#retryImgBtn');
    if(order!=='noimg' && window.__preloadArt) window.__preloadArt(it); // current card only
    const curImgSt=imgState.get(it.id);
    if(gOne && curImgSt && curImgSt.status==='loading'){
      gOne.disabled=true; gOne.textContent='🎨 Generating…';
    }
    const runGenOne=async(ev)=>{
      if(ev){ ev.preventDefault(); ev.stopPropagation(); }
      if(!window.__genWordSvg) return;
      const target=it;
      if(order==='noimg'){ order='story'; store.set('cardOrder',order); }
      imgState.set(target.id, { status: 'loading' });
      draw();
      const say2=(cls,txt)=>{ const m=$('#imgGenMsg'); if(m){ m.className='cmsg '+cls; m.textContent=txt; } };
      try{
        const hasSaved=window.__cardHasSavedImage?await window.__cardHasSavedImage(target):false;
        let wantArt=!hasSaved;           // 1st click: draw the meaning-based art (SVG)
        let note='';
        for(let guard=0; guard<4; guard++){
          if(wantArt){
            say2('ok',`Drawing an illustration for “${target.w}”…`);
            try{
              const ver=await window.__genWordSvg(target, true, false, hasSaved);
              imgState.delete(target.id); draw();
              say2('ok',`Illustration created for “${target.w}”${ver>1?' (v'+ver+')':''}. Click again to choose from free photos.`);
              return;
            }catch(e){
              // AI busy / no key: fall through to the photo picker so the learner still gets a picture
              note=((e&&e.message)||'Could not draw the illustration')+' Choose a photo instead.';
              wantArt=false;
            }
          }
          say2('ok',note||`Finding free pictures for “${target.w}”…`);
          imgState.delete(target.id); draw();
          const r=await window.__pickFreeImage(target);
          if(r&&r.art){ imgState.set(target.id,{status:'loading'}); draw(); wantArt=true; note=''; continue; }
          imgState.delete(target.id); draw();
          say2('ok', r&&r.cancelled?'No picture chosen.':`Picture saved for “${target.w}”.`);
          return;
        }
      }catch(e){
        const errMsg=(e&&e.message)||'Could not generate image right now.';
        imgState.set(target.id, { status: 'error', msg: errMsg });
        draw();
        const m2=$('#imgGenMsg');
        if(m2){ m2.className='cmsg bad'; m2.textContent=errMsg; }
      }
    };
    if(gOne) gOne.onclick=runGenOne;
    if(rBtn) rBtn.onclick=runGenOne;
    if(gAll) gAll.onclick=async()=>{
      if(!window.__genStorySvgs) return;
      gAll.disabled=true;
      if(order==='noimg'){ order='story'; store.set('cardOrder',order); }
      const scopeLabel=(sel.options[sel.selectedIndex]&&sel.options[sel.selectedIndex].textContent)||'this set';
      try{
        const res=await window.__genStorySvgs(p, (done,total,isRegen,curItem,status,errMsg)=>{
          const btn=$('#genStoryImgs'), msg=$('#imgGenMsg');
          if(btn) btn.textContent=`🎨 ${isRegen?'Regenerating':'Generating'} ${done}/${total}…`;
          if(msg){ msg.className='cmsg ok'; msg.textContent=`${isRegen?'Regenerating':'Generating'} illustrations for ${scopeLabel} (${done}/${total})…`; }
          if(curItem){
            if(status==='loading') imgState.set(curItem.id, { status: 'loading' });
            else if(status==='ok') imgState.delete(curItem.id);
            else if(status==='error') imgState.set(curItem.id, { status: 'error', msg: errMsg||'Generation failed.' });
            if(deck[i] && deck[i].id===curItem.id) draw();
          }
        });
        draw();
        const m2=$('#imgGenMsg');
        if(m2){
          const okN=(res&&res.count)||0, failN=(res&&res.failed)||0;
          if(okN>0){
            m2.className='cmsg ok';
            m2.textContent=`${res.regen?'Regenerated':'Generated'} ${okN} illustration${okN>1?'s':''} for ${scopeLabel}${failN?` (${failN} failed — tap Retry on those cards)`:''}!`;
          }else if(failN>0){
            m2.className='cmsg bad';
            m2.textContent=(res&&res.lastError)||`Could not generate illustrations for ${scopeLabel}. Tap Retry to try again.`;
          }else if(res&&res.upToDate){
            m2.className='cmsg ok';
            m2.textContent=`Every word in ${scopeLabel} already has a picture. Use “Generate image” on a card to choose a different one.`;
          }else{
            m2.className='cmsg ok';
            m2.textContent=`No words found in ${scopeLabel}.`;
          }
        }
      }catch(e){
        const m2=$('#imgGenMsg');
        if(m2){ m2.className='cmsg bad'; m2.textContent=(e&&e.message)||'Could not complete batch image generation.'; }
        const btn=$('#genStoryImgs');
        if(btn){ btn.disabled=false; btn.textContent='🎨 Generate Story Images'; }
      }
    };
    const gkIn=$('#flashGroqKeyIn'), gkBtn=$('#flashGroqKeySave');
    if(gkIn){
      try{ gkIn.value=(localStorage.getItem('dw_groq_key')||'').trim(); }catch(e){}
      gkIn.addEventListener('keydown', e=>e.stopPropagation());
    }
    if(gkBtn && gkIn){
      gkBtn.onclick=async()=>{
        const v=gkIn.value.trim();
        try{ if(v) localStorage.setItem('dw_groq_key', v); else localStorage.removeItem('dw_groq_key'); }catch(e){}
        const synced=window.__syncSharedGroqKey ? await window.__syncSharedGroqKey(v) : false;
        const m2=$('#imgGenMsg');
        if(m2){
          m2.className='cmsg ok';
          m2.textContent=v ? (synced ? 'Saved & shared Groq fallback key for all accounts!' : 'Saved Groq fallback key locally.') : 'Cleared Groq fallback key.';
        }
      };
    }
    if(window.__lazyLoadCardImage && order!=='noimg'){
      const curId=it.id;
      window.__lazyLoadCardImage(it, deck[i+1]||null, ()=>{
        if(deck[i] && deck[i].id===curId) draw();
      });
    }

    {const mb=$('#mapw');mb.onclick=()=>{
      let box=document.getElementById('mapbox');if(box){box.remove();return}
      const uniq=[];const seen=new Set();ITEMS.forEach(x=>{const k=String(x.w).toLowerCase();if(k!==String(it.w).toLowerCase()&&!seen.has(k)){seen.add(k);uniq.push(x)}});
      uniq.sort((a,b)=>a.w.localeCompare(b.w));
      box=document.createElement('div');box.id='mapbox';box.className='mapbox';
      box.innerHTML=`<div class="maptitle">Map <b>${esc(it.w)}</b> to a synonym</div><div class="mapsearch"><input type="search" id="mapq" placeholder="Click to search ${uniq.length} words…" autocomplete="off"><div class="maplist" id="maplist" role="listbox" hidden></div></div><div class="maprow"><span id="mapsel" class="muted">Choose a word</span><button type="button" class="btn" id="mapgo" disabled>Map</button></div><div class="mapok" id="mapok" hidden></div>`;
      mb.parentElement.insertAdjacentElement('afterend',box);
      let pick=null;const normS=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').toLowerCase();
      const render=()=>{const q=normS($('#mapq').value.trim());const R=(q?uniq.filter(x=>normS([x.w,getEffectiveMeaning(x.w,x.vi),x.m].join(' ')).includes(q)):uniq).slice(0,60);
        $('#maplist').innerHTML=R.length?R.map(x=>`<button type="button" class="mapopt${pick&&pick.id===x.id?' on':''}" data-id="${x.id}" role="option"><b>${esc(x.w)}</b><small>${esc(getEffectiveMeaning(x.w,x.vi))} · ${esc((SBY[x.st]||{}).short||'')}</small></button>`).join(''):'<div class="snone">No match</div>'};
      const showL=()=>{$('#maplist').hidden=false;render()};
      $('#mapq').addEventListener('focus',showL);$('#mapq').addEventListener('click',showL);
      $('#mapq').addEventListener('input',showL);
      document.addEventListener('click',function off(e){const bx=document.getElementById('mapbox');if(!bx){document.removeEventListener('click',off);return}if(!e.target.closest('.mapsearch'))$('#maplist').hidden=true});$('#mapq').addEventListener('keydown',e=>e.stopPropagation());
      $('#maplist').onclick=e=>{const o=e.target.closest('.mapopt');if(!o)return;pick=BYID.get(+o.dataset.id);$('#mapsel').innerHTML='Selected: <b>'+esc(pick.w)+'</b>';$('#mapgo').disabled=false;$('#mapq').value=pick.w;$('#maplist').hidden=true};
      $('#mapgo').onclick=()=>{if(!pick)return;const ok=synMap(it.w,pick.w);const m=$('#mapok');m.hidden=false;m.textContent=ok?`✓ Mapped: ${it.w} → ${pick.w}. See it on the Synonym tab.`:`Already mapped: ${it.w} → ${pick.w}`;pick=null;$('#mapsel').textContent='Choose another word';$('#mapgo').disabled=true;$('#mapq').value=''};
      }}
    {const db=$('#delw');let armed=false,tm=null;db.onclick=()=>{
      if(!armed){armed=true;db.textContent='Click again to delete';db.classList.add('armed');tm=setTimeout(()=>{armed=false;db.textContent='🗑 Delete';db.classList.remove('armed')},3500);return}
      clearTimeout(tm);const id=it.id;removeWord(id);undoStack.length=0;deck.splice(i,1);flipped=false;draw();}}
    $('#know').onclick=markKnow;
    $('#again').onclick=markAgain;
  }
  draw();
}

// ---------- Mixed quiz ----------
function makeQ(it){
  const types=['m2w','w2m','vi2w','syn','fill'];
  const t=types[Math.floor(Math.random()*types.length)];
  const d=others(it,3, t==='w2m'?'m':t==='syn'?'syn':'w');
  let q,opts;
  if(t==='m2w'){q=`<span class="kind">Which word means…</span>${fmtM(it.m)}`;opts=[it,...d].map(x=>({id:x.id,t:cap(x.w)}))}
  if(t==='w2m'){q=`<span class="kind">What does it mean?</span><span class="wordline"><span class="term">${esc(cap(it.w))}</span>${spkWord(it)}</span>`;opts=[it,...d].map(x=>({id:x.id,t:x.m}))}
  if(t==='vi2w'){q=`<span class="kind">Tiếng Việt → English</span><span class="term">${esc(getEffectiveMeaning(it.w,it.vi))}</span>`;opts=[it,...d].map(x=>({id:x.id,t:cap(x.w)}))}
  if(t==='syn'){q=`<span class="kind">Closest synonym</span><span class="wordline"><span class="term">${esc(cap(it.w))}</span>${spkWord(it)}</span>`;opts=[it,...d].map(x=>({id:x.id,t:x.syn}))}
  if(t==='fill'){q=`<span class="kind">Complete the story</span>${esc(it.s).replace('____','<span style="border-bottom:2px solid var(--accent);padding:0 30px"></span>')}`;opts=[it,...d].map(x=>({id:x.id,t:x.ans}))}
  return {it,q,opts:shuffle(opts)};
}
function Quiz(p){
  const n=Math.min(15,p.length); const qs=shuffle(p).slice(0,n).map(makeQ);
  let i=0,score=0,wrong=[];
  function draw(){
    if(i>=n){
      const pct=Math.round(score/n*100); if(n>=10&&(best==null||pct>best)){best=pct;save()}
      $('#panel').innerHTML=`<div class="card result"><div class="score">${score}/${n}</div><p>${pct>=90?'Excellent. Linda would give you a waffle.':pct>=70?'Good work. Review the misses and try again.':'Keep going. Flashcards first, then try again.'}</p>
      ${wrong.length?`<ul class="misslist">${wrong.map(x=>`<li><b>${esc(cap(x.w))}</b>: ${esc(x.m)} · <i>${esc(getEffectiveMeaning(x.w,x.vi))}</i></li>`).join('')}</ul>`:''}
      <div class="row" style="justify-content:center"><button class="btn" id="again">New quiz</button>${wrong.length?'<button class="btn ghost" id="rev">Drill my review pile</button>':''}</div></div>`;
      $('#again').onclick=()=>Quiz(pool()); if(wrong.length) $('#rev').onclick=()=>{sel.value='miss';store.set('scope','miss');start('quiz')};
      keyHandler=null;
      return;
    }
    const Q=qs[i];
    $('#panel').innerHTML=`<div class="card">
      <div class="meta"><span>Question ${i+1} of ${n}</span><span>Score ${score}</span></div>
      <div class="bar"><i style="width:${i/n*100}%"></i></div>
      <p class="q">${Q.q}</p>
      <div class="opts">${Q.opts.map((o,k)=>`<button class="opt" data-id="${o.id}"><span class="k">${k+1}</span><span>${esc(o.t)}</span></button>`).join('')}</div>
      <div id="fb"></div></div>`;
    const btns=[...document.querySelectorAll('.opt')];
    btns.forEach(b=>b.onclick=()=>answer(b));
    function answer(b){
      if(btns[0].disabled) return;
      const ok=+b.dataset.id===Q.it.id; btns.forEach(x=>{x.disabled=true;if(+x.dataset.id===Q.it.id)x.classList.add('right')});
      if(ok){score++;hit(Q.it.id)}else{b.classList.add('wrong');wrong.push(Q.it);miss(Q.it.id)}
      $('#fb').innerHTML=`<div class="feedback"><span class="${ok?'ok':'no'}">${ok?'Correct.':'Not quite.'}</span> ${spk(spoken(Q.it.w),'Listen to the word',true)} <b>${esc(cap(Q.it.w))}</b> ${esc(Q.it.ipa)}: ${esc(Q.it.m)} <i>(${esc(getEffectiveMeaning(Q.it.w,Q.it.vi))})</i></div><div class="row"><button class="btn" id="next">${i+1<n?'Next question':'See my score'}</button></div>`;
      $('#next').focus(); $('#next').onclick=()=>{i++;draw()};
    }
    keyHandler=e=>{if(btns[0]&&btns[0].disabled&&(e.key==='Enter'||isKeySpace(e))&&!(e.target.closest&&e.target.closest('button,a,input,select,textarea'))){e.preventDefault();const nx=$('#next');if(nx)nx.click();return}const cm=(e.code||'').match(/^Digit([1-9])$/);const k=(+e.key)||(cm?+cm[1]:0);if(k>=1&&k<=btns.length){e.preventDefault();answer(btns[k-1]);}};
  }
  draw();
}
const isKeyLBrack=e=>e.key==='['||(!e.shiftKey&&(e.code==='BracketLeft'||(!e.code&&(e.keyCode===219||e.which===219))));
const isKeyRBrack=e=>e.key===']'||(!e.shiftKey&&(e.code==='BracketRight'||(!e.code&&(e.keyCode===221||e.which===221))));
const isKeyBSlash=e=>e.key==='\\'||(!e.shiftKey&&e.code==='Backslash');
const isKeySlash=e=>e.key==='/'||(!e.shiftKey&&e.code==='Slash');
const isKeySpace=e=>e.key===' '||e.code==='Space';
let keyHandler=null;
document.addEventListener('keydown',e=>{
  if(document.querySelector('.modal-backdrop:not([hidden]), .prof-gate:not([hidden]), .aisum-modal-backdrop:not([hidden]), .vstour-overlay:not([hidden])'))return;
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  const t=(e.target&&e.target.tagName)||'';
  if(isKeySlash(e)&&t!=='INPUT'&&t!=='TEXTAREA'&&t!=='SELECT'){e.preventDefault();if(mode!=='search')start('search');setTimeout(()=>{const q=document.getElementById('sq');q&&q.focus()},30);return}
  if(t==='TEXTAREA')return;
  if(t==='INPUT'&&!(e.target.id==='typeIn'&&(isKeyLBrack(e)||isKeyRBrack(e)||((!e.target.value||e.target.dataset.ok==='1')&&(e.key==='ArrowLeft'||e.key==='ArrowRight')))))return;
  if(t==='SELECT'&&!(mode==='cards'&&(e.key==='ArrowLeft'||e.key==='ArrowRight'||isKeyLBrack(e)||isKeyRBrack(e)||isKeyBSlash(e))))return;
  if(e.target&&e.target.closest&&e.target.closest('.sddpanel:not([hidden])'))return;
  if(keyHandler)keyHandler(e)});

// ---------- Fill the story (typing) ----------
const norm=s=>s.toLowerCase().replace(/[’']/g,"'").replace(/[^a-z' -]/g,'').replace(/\s+/g,' ').trim();
let exType=store.get('exType','fill');
const exTabs=()=>'';
const wireEx=()=>{};
function renderPracticeBar(p){
  const pb=$('#practiceBar'); if(!pb) return;
  const cf=(mode==='fill'&&cardFilter)?`<div class="cfband"><span>Practising: <b>${esc(cardFilter.label)}</b> (${cardFilter.items.length})</span><button type="button" id="cfClearBtn">Back to all words</button></div>`:'';
  pb.innerHTML=`${cf}<div class="srcpick extabs" role="group" aria-label="Practice mode">
    <button type="button" class="chip ${exType==='fill'?'on':''}" data-ex="fill">✏️ Fill in Blank</button>
    <button type="button" class="chip ${exType==='listen'?'on':''}" data-ex="listen">🎧 Listen &amp; Type</button>
    <button type="button" class="chip ${exType==='sent'?'on':''}" data-ex="sent">✍️ Give sentences</button>
    <button type="button" class="chip ${exType==='quiz'?'on':''}" data-ex="quiz">🎯 Multiple Choice Quiz</button>
    <button type="button" class="chip ${exType==='match'?'on':''}" data-ex="match">🧩 Match Pairs</button>
  </div>`;
  const clr=$('#cfClearBtn'); if(clr) clr.onclick=()=>start('fill');
  pb.querySelectorAll('[data-ex]').forEach(b=>b.onclick=()=>{
    if(exType===b.dataset.ex) return;
    exType=b.dataset.ex; store.set('exType',exType);
    renderPracticeBar(p); Fill(p);
  });
}
function Fill(p){
  if(exType==='listen') return ListenType(p);
  if(exType==='sent') return GiveSentences(p);
  if(exType==='quiz') return Quiz(p);
  if(exType==='match') return Match(p);
  return FillBlank(p);
}

function GiveSentences(p){
  keyHandler=null;
  const learnedOnly=p.filter(x=>tk(x.id)>0);
  let useLearned=cardFilter ? false : store.get('gsLearned', true);
  if(useLearned && !learnedOnly.length) useLearned=false;
  let deck=shuffle(useLearned ? learnedOnly : p);
  let i=0, score=0;
  const GEM_KEY='dw_gemini_key';
  const getGemKey=()=>{try{return localStorage.getItem(GEM_KEY)||''}catch(e){return''}};
  const cleanW=w=>String(w||'').replace(/\s*\(.*?\)\s*/g,' ').replace(/\s+/g,' ').trim();
  const hasTargetWord=(sent, it)=>{
    const sLow=sent.toLowerCase().replace(/[’‘]/g,"'");
    const cands=[cleanW(it.w), cleanW(it.ans), cleanW(it.ra)].filter(Boolean);
    for(const raw of cands){
      const base=raw.toLowerCase().replace(/[’‘]/g,"'");
      const escR=base.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
      if(new RegExp('(^|[^a-z])'+escR+'(s|es|ed|d|ing|er|est|ly)?([^a-z]|$)','i').test(sLow)) return true;
      if(base.length>=5 && base.endsWith('e')){
        const stem=base.slice(0,-1).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
        if(new RegExp('(^|[^a-z])'+stem+'(ing|ed|er|est|s)([^a-z]|$)','i').test(sLow)) return true;
      }
      if(base.length>=4 && base.endsWith('y')){
        const stem=base.slice(0,-1).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
        if(new RegExp('(^|[^a-z])'+stem+'(ies|ied|ier|iest)([^a-z]|$)','i').test(sLow)) return true;
      }
    }
    return false;
  };
  const fetchJsonT=async(url,opts,ms=10000)=>{
    const ctrl=typeof AbortController!=='undefined'?new AbortController():null;
    const t=ctrl?setTimeout(()=>ctrl.abort(),ms):null;
    try{const r=await fetch(url,{...(opts||{}),signal:ctrl?ctrl.signal:undefined});if(!r.ok)throw new Error('HTTP '+r.status);return await r.json();}
    finally{if(t)clearTimeout(t);}
  };

  function draw(){
    if(!deck.length){
      $('#panel').innerHTML=`<div class="card result"><p>No words available in this selection yet.</p><div class="row" style="justify-content:center"><button type="button" class="btn" id="gsAllBtn">Use all words in scope</button></div></div>`;
      const ab=$('#gsAllBtn'); if(ab) ab.onclick=()=>{useLearned=false;store.set('gsLearned',false);deck=shuffle(p);i=0;draw();};
      return;
    }
    if(i>=deck.length){
      $('#panel').innerHTML=`<div class="card result"><div class="score">${score}/${deck.length}</div><p>sentences evaluated as correct.</p><div class="row" style="justify-content:center"><button type="button" class="btn" id="again">Start over</button></div></div>`;
      $('#again').onclick=()=>{deck=shuffle(useLearned&&learnedOnly.length?learnedOnly:p);i=0;score=0;draw();};
      return;
    }
    const it=deck[i], W=cleanW(it.w);
    let ticked=false;
    const refSent=it.rs?it.rs.replace('____',it.ra||W):(it.s?it.s.replace('____',it.ans||W):'');
    $('#panel').innerHTML=`<div class="card">
      <div class="srcpick" role="group" aria-label="Word source">
        <button type="button" class="chip ${useLearned?'on':''}" data-gsrc="learned" ${learnedOnly.length?'':'disabled title="Tick at least one word in this scope first"'}>Learned words (${learnedOnly.length})</button>
        <button type="button" class="chip ${!useLearned?'on':''}" data-gsrc="all">All words in scope (${p.length})</button>
      </div>
      <div class="meta"><span>Word ${i+1} of ${deck.length}</span><span>${where(it)} · Score ${score}</span></div>
      <div class="bar"><i style="width:${i/deck.length*100}%"></i></div>
      <div class="gs-wordbox">
        ${pic(it,true)}
        <div style="flex:1;min-width:0">
          <div class="wordline" style="justify-content:flex-start"><span class="big2">${esc(cap(it.w))}</span>${spkWord(it)}</div>
          <div class="pr">${esc([it.p,it.ipa].filter(Boolean).join(' · '))} · ${tk(it.id)}/${TICK_MAX} ticks</div>
          <div style="margin-top:4px">${fmtM(it.m)}</div>
          <div class="vi">${fmtM(getEffectiveMeaning(it.w,it.vi))}</div>
          ${it.syn&&it.syn!=='–'?`<div class="pr" style="margin-top:2px">Synonym: <b>${esc(it.syn)}</b></div>`:''}
        </div>
      </div>
      <label for="sentIn" style="display:block;font:700 13.5px var(--body);margin-bottom:6px">Write your own English sentence using <b>${esc(W)}</b>:</label>
      <textarea class="gs-textarea" id="sentIn" placeholder="Write a complete sentence using “${esc(W)}”…"></textarea>
      <div class="row" style="margin-top:10px">
        <button type="button" class="btn" id="gsEvalBtn">✨ Evaluate with AI</button>
        <button type="button" class="btn ghost" id="gsCorrBtn">🛠️ Correct Sentences</button>
        <button type="button" class="btn ghost" id="gsExBtn">Example</button>
        <button type="button" class="btn ghost" id="gsNextBtn">Next word →</button>
      </div>
      <div id="gsExBox" class="clue" hidden style="margin-top:10px"></div>
      <div id="gsFb"></div>
      <p class="pr" style="text-align:center;margin-top:10px">Tip: Press <kbd class="kk">Ctrl</kbd>+<kbd class="kk">Enter</kbd> to evaluate with AI.</p>
      <details id="gsGemDetails" style="margin-top:10px;font-size:13px;color:var(--muted)">
        <summary style="cursor:pointer;font-weight:700;color:var(--accent)">🔑 Connect your Google Gemini AI account <span id="gsGemStatus" class="sync-pill ${getGemKey()?'ok':''}" style="margin-left:6px">${getGemKey()?'Connected':'Not connected'}</span></summary>
        <div style="margin-top:8px;display:grid;gap:6px">
          <span>Paste a free Gemini API key from <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener" style="color:var(--accent);font-weight:700">Google AI Studio</a> to let Gemini AI on your account evaluate and list detailed grammar &amp; vocabulary corrections. (Without a key, built-in grammar &amp; word checking still runs automatically.)</span>
          <div class="typein"><input type="password" id="gsGemKeyIn" placeholder="Paste Gemini API key (saved on this device only)" autocomplete="off"><button type="button" class="btn ghost sm-btn" id="gsGemKeySave">Save key</button></div>
        </div>
      </details>
    </div>`;

    const ta=$('#sentIn'), evalBtn=$('#gsEvalBtn'), corrBtn=$('#gsCorrBtn'), exBtn=$('#gsExBtn'), exBox=$('#gsExBox'), fb=$('#gsFb');
    const gIn=$('#gsGemKeyIn'), gSave=$('#gsGemKeySave'), gSt=$('#gsGemStatus'), gDet=$('#gsGemDetails');
    if(gIn) gIn.value=getGemKey();
    if(gSave) gSave.onclick=()=>{
      const k=(gIn&&gIn.value||'').trim();
      try{if(k)localStorage.setItem(GEM_KEY,k);else localStorage.removeItem(GEM_KEY);}catch(e){}
      if(gSt){gSt.textContent=k?'Connected':'Not connected';gSt.className='sync-pill'+(k?' ok':'');}
      fb.innerHTML=`<div class="gs-eval ok"><span class="ok">${k?'Connected! Gemini AI on your account will now correct and explain your sentences.':'Gemini API key cleared (using built-in grammar & vocabulary checker).'}</span></div>`;
    };
    const renderCorrectionLists=(gramList, vocabList)=>{
      const fmtItem=x=>{
        if(typeof x==='string') return `<li>${esc(x)}</li>`;
        const w=x.wrong?`<span class="gs-bad">${esc(x.wrong)}</span>`:'';
        const f=x.fix?`<span class="gs-fix">${esc(x.fix)}</span>`:'';
        const arrow=(w&&f)?' → ':'';
        const reason=x.reason?` — ${esc(x.reason)}`:'';
        return `<li>${w}${arrow}${f}${reason}</li>`;
      };
      let html='';
      if(gramList&&gramList.length) html+=`<div class="gs-sec"><div class="gs-sec-title">Grammar issues &amp; corrections</div><ul class="gs-list">${gramList.map(fmtItem).join('')}</ul></div>`;
      if(vocabList&&vocabList.length) html+=`<div class="gs-sec"><div class="gs-sec-title">Vocabulary &amp; word usage</div><ul class="gs-list">${vocabList.map(fmtItem).join('')}</ul></div>`;
      return html;
    };
    if(corrBtn) corrBtn.onclick=async()=>{
      const sent=ta.value.trim();
      if(!sent){fb.innerHTML=`<div class="gs-eval fix"><span class="no">Please write your example sentence first before clicking Correct Sentences.</span></div>`;ta.focus();return;}
      corrBtn.disabled=true; evalBtn.disabled=true; corrBtn.textContent='🛠️ Correcting…';
      fb.innerHTML=`<div class="gs-eval"><span class="pr">Reading your sentence and checking grammar &amp; vocabulary details…</span></div>`;
      try{
        let res=null, usedGemini=false;
        const gKey=getGemKey();
        if(gKey){
          const prompt=`You are an expert IELTS English tutor correcting a learner's example sentence.
Target vocabulary: "${W}" (${it.m})
Learner's sentence: "${sent}"
Carefully read the sentence and identify EVERY grammar mistake (missing articles/prepositions, tense, subject-verb agreement, punctuation, sentence structure) and EVERY vocabulary mistake (missing or misused target word "${W}", wrong word form/part of speech, unnatural collocation, spelling).
Return ONLY valid JSON with exact keys:
{
  "is_correct": true or false,
  "verdict": short 3-8 word summary,
  "corrected_sentence": natural grammatically correct version using "${W}",
  "grammar_issues": [{"wrong": "original or (missing ...)", "fix": "corrected form", "reason": "brief explanation"}],
  "vocab_issues": [{"wrong": "original or (missing target word)", "fix": "better word/form", "reason": "brief explanation"}],
  "tip": "1 concise IELTS improvement tip"
}
If there are no grammar issues, return [] for grammar_issues. If there are no vocabulary issues, return [] for vocab_issues.`;
          try{
            const resp=await fetchJsonT('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key='+encodeURIComponent(gKey),{
              method:'POST',headers:{'Content-Type':'application/json'},
              body:JSON.stringify({contents:[{parts:[{text:prompt}]}],generationConfig:{responseMimeType:'application/json',temperature:0.2}})
            },12000);
            const raw=resp&&resp.candidates&&resp.candidates[0]&&resp.candidates[0].content&&resp.candidates[0].content.parts&&resp.candidates[0].content.parts[0]&&resp.candidates[0].content.parts[0].text;
            if(raw){ res=JSON.parse(raw.replace(/^```json\s*|```$/g,'').trim()); usedGemini=true; }
          }catch(ge){console.warn('Gemini correct fallback:',ge);}
        }
        if(!res){
          const usesWord=hasTargetWord(sent, it);
          const wordCount=sent.split(/\s+/).filter(Boolean).length;
          const grammar_issues=[], vocab_issues=[];
          let corrected=sent;
          if(!usesWord) vocab_issues.push({wrong:`(missing “${W}”)`, fix:W, reason:`Include the target vocabulary “${W}” (or a valid inflected form) in your sentence.`});
          if(wordCount<4) grammar_issues.push({wrong:sent, fix:'Write a complete clause (4+ words)', reason:'Add subject, verb, and context so it forms a full sentence.'});
          let ltMatches=[];
          try{
            const body=new URLSearchParams({text:sent,language:'en-US'});
            const lt=await fetchJsonT('https://api.languagetool.org/v2/check',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:body.toString()},9000);
            ltMatches=(lt&&lt.matches)||[];
          }catch(le){
            if(!/^[A-Z]/.test(sent)){ grammar_issues.push({wrong:sent.charAt(0), fix:sent.charAt(0).toUpperCase(), reason:'Capitalize the first letter of the sentence.'}); corrected=corrected.charAt(0).toUpperCase()+corrected.slice(1); }
            if(!/[.!?]$/.test(sent)){ grammar_issues.push({wrong:'(missing punctuation)', fix:'.', reason:'End the sentence with a period, question mark, or exclamation mark.'}); corrected=corrected+'.'; }
          }
          if(ltMatches.length){
            const sorted=[...ltMatches].sort((a,b)=>b.offset-a.offset);
            let lastEnd=Infinity;
            for(const mt of sorted){
              const rep=mt.replacements&&mt.replacements[0]&&mt.replacements[0].value;
              if(rep!=null && mt.offset+mt.length<=lastEnd){
                corrected=corrected.slice(0,mt.offset)+rep+corrected.slice(mt.offset+mt.length);
                lastEnd=mt.offset;
              }
            }
            ltMatches.forEach(mt=>{
              const bad=sent.slice(mt.offset,mt.offset+mt.length);
              const rep=mt.replacements&&mt.replacements[0]&&mt.replacements[0].value;
              const cat=(mt.rule&&mt.rule.category&&mt.rule.category.id||'').toUpperCase();
              const entry={wrong:bad||'(missing)', fix:rep||'', reason:mt.message};
              if(/TYPOS|SPELLING|CONFUSED|REDUNDANCY|STYLE|COLLOCATIONS/.test(cat)) vocab_issues.push(entry);
              else grammar_issues.push(entry);
            });
          }
          if(!/[.!?]$/.test(corrected.trim())) corrected=corrected.trim()+'.';
          if(/^[a-z]/.test(corrected)) corrected=corrected.charAt(0).toUpperCase()+corrected.slice(1);
          if(!usesWord && refSent) corrected=refSent;
          const isOk=usesWord && wordCount>=4 && grammar_issues.length===0 && vocab_issues.length===0;
          res={
            is_correct: isOk,
            verdict: isOk ? 'No grammar or vocabulary errors found!' : 'Detailed corrections found',
            corrected_sentence: isOk ? corrected : corrected,
            grammar_issues,
            vocab_issues,
            tip: isOk ? 'Your sentence is clear and accurate.' : 'Review each grammar and vocabulary item above, then edit your sentence and re-check.'
          };
        }
        let gain='';
        if(res.is_correct && !ticked){ ticked=true; score++; gain=addTick(it.id); }
        const corrText=res.corrected_sentence||'';
        const listsHtml=renderCorrectionLists(res.grammar_issues, res.vocab_issues);
        const keyHint=!usedGemini?`<div class="pr" style="font-size:12.5px">Showing built-in grammar &amp; vocabulary analysis. <button type="button" class="footer-link" id="gsOpenKeyLink">Connect your Google Gemini API key</button> for full AI semantic &amp; collocation correction on your account.</div>`:'';
        fb.innerHTML=`<div class="gs-eval ${res.is_correct?'ok':'fix'}">
          <div><span class="${res.is_correct?'ok':'no'}" style="font-weight:800">${res.is_correct?'✓ ':'🛠️ '}${esc(res.verdict||'Correction complete')}</span> ${gain}</div>
          ${corrText?`<div class="gs-corr"><div class="pr" style="margin-bottom:3px"><b>${res.is_correct?'Your sentence (verified):':'Corrected sentence:'}</b></div><div>${esc(corrText)} ${spk(corrText,'Listen to corrected sentence',true)}</div></div>`:''}
          ${listsHtml || '<div class="pr">No missing or incorrect grammar or vocabulary items detected.</div>'}
          ${res.tip?`<div class="pr"><b>Tip:</b> ${esc(res.tip)}</div>`:''}
          ${keyHint}
          <div class="row" style="margin-top:4px">
            ${(!res.is_correct&&corrText)?'<button type="button" class="btn ghost sm-btn" id="gsUseCorrBtn">Copy corrected into box</button>':''}
            <button type="button" class="btn sm-btn" id="gsNext3Btn">Next word →</button>
          </div>
        </div>`;
        const uc=$('#gsUseCorrBtn'); if(uc) uc.onclick=()=>{ta.value=corrText;ta.focus();};
        const n3=$('#gsNext3Btn'); if(n3) n3.onclick=()=>{i++;draw();};
        const okLink=$('#gsOpenKeyLink'); if(okLink) okLink.onclick=()=>{if(gDet){gDet.open=true;gDet.scrollIntoView({behavior:'smooth',block:'center'});}if(gIn)gIn.focus();};
      }catch(err){
        fb.innerHTML=`<div class="gs-eval fix"><span class="no">Could not correct right now. Please try again.</span></div>`;
      }finally{
        corrBtn.disabled=false; evalBtn.disabled=false; corrBtn.textContent='🛠️ Correct Sentences';
      }
    };
    document.querySelectorAll('[data-gsrc]').forEach(b=>b.onclick=()=>{
      const next=b.dataset.gsrc==='learned';
      if(next && !learnedOnly.length) return;
      if(next===useLearned) return;
      useLearned=next; store.set('gsLearned',useLearned);
      deck=shuffle(useLearned?learnedOnly:p); i=0; score=0; draw();
    });
    if(exBtn) exBtn.onclick=()=>{
      if(!exBox) return;
      exBox.hidden=!exBox.hidden;
      if(!exBox.hidden) exBox.innerHTML=refSent?`<b>Model example:</b> ${esc(refSent)} ${spk(refSent,'Listen to example',true)}`:'No sample sentence available for this card.';
    };
    $('#gsNextBtn').onclick=()=>{i++;draw();};
    ta.focus();
    ta.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();evalBtn.click();}});

    evalBtn.onclick=async()=>{
      const sent=ta.value.trim();
      if(!sent){fb.innerHTML=`<div class="gs-eval fix"><span class="no">Please write a sentence first.</span></div>`;ta.focus();return;}
      evalBtn.disabled=true; evalBtn.textContent='✨ Evaluating…';
      fb.innerHTML=`<div class="gs-eval"><span class="pr">Checking grammar, spelling, and vocabulary usage…</span></div>`;
      try{
        let res=null;
        const gKey=getGemKey();
        if(gKey){
          const prompt=`You are an IELTS English tutor evaluating a learner's sentence.
Target vocabulary: "${W}" (${it.m})
Learner's sentence: "${sent}"
Check: (1) Did they use "${W}" (or a valid inflected form) accurately with its intended meaning and natural collocation? (2) Are grammar, spelling, and punctuation correct?
Return ONLY valid JSON with exact keys:
{"is_correct": true or false, "verdict": short 3-8 word summary, "explanation": clear 1-2 sentence feedback, "corrected_sentence": corrected natural sentence if incorrect, or an even more natural IELTS Band 8 version if correct}`;
          try{
            const resp=await fetchJsonT('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key='+encodeURIComponent(gKey),{
              method:'POST',headers:{'Content-Type':'application/json'},
              body:JSON.stringify({contents:[{parts:[{text:prompt}]}],generationConfig:{responseMimeType:'application/json',temperature:0.2}})
            },12000);
            const raw=resp&&resp.candidates&&resp.candidates[0]&&resp.candidates[0].content&&resp.candidates[0].content.parts&&resp.candidates[0].content.parts[0]&&resp.candidates[0].content.parts[0].text;
            if(raw) res=JSON.parse(raw.replace(/^```json\s*|```$/g,'').trim());
          }catch(ge){console.warn('Gemini eval fallback:',ge);}
        }
        if(!res){
          // Built-in free evaluator: target word check + LanguageTool grammar/spelling API
          const usesWord=hasTargetWord(sent, it);
          const wordCount=sent.split(/\s+/).filter(Boolean).length;
          const issues=[];
          let corrected=sent;
          if(!usesWord) issues.push(`Your sentence does not include the target word “${W}” (or a matching form).`);
          if(wordCount<4) issues.push('Write a fuller sentence (at least 4 words) to show clear context.');
          let ltMatches=[];
          try{
            const body=new URLSearchParams({text:sent,language:'en-US'});
            const lt=await fetchJsonT('https://api.languagetool.org/v2/check',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:body.toString()},9000);
            ltMatches=(lt&&lt.matches)||[];
          }catch(le){
            // Offline/network fallback structural checks
            if(!/^[A-Z]/.test(sent)) { issues.push('Start the sentence with a capital letter.'); corrected=corrected.charAt(0).toUpperCase()+corrected.slice(1); }
            if(!/[.!?]$/.test(sent)) { issues.push('End the sentence with a period, question mark, or exclamation mark.'); corrected=corrected+'.'; }
          }
          if(ltMatches.length){
            // Apply non-overlapping top replacements from right to left to build corrected sentence
            const sorted=[...ltMatches].sort((a,b)=>b.offset-a.offset);
            let lastEnd=Infinity;
            for(const mt of sorted){
              const rep=mt.replacements&&mt.replacements[0]&&mt.replacements[0].value;
              if(rep!=null && mt.offset+mt.length<=lastEnd){
                corrected=corrected.slice(0,mt.offset)+rep+corrected.slice(mt.offset+mt.length);
                lastEnd=mt.offset;
              }
            }
            ltMatches.slice(0,4).forEach(mt=>{
              const bad=sent.slice(mt.offset,mt.offset+mt.length);
              const rep=mt.replacements&&mt.replacements[0]&&mt.replacements[0].value;
              issues.push(mt.message+(bad&&rep?` (“${bad}” → “${rep}”)`:''));
            });
          }
          if(!/[.!?]$/.test(corrected.trim())) corrected=corrected.trim()+'.';
          if(/^[a-z]/.test(corrected)) corrected=corrected.charAt(0).toUpperCase()+corrected.slice(1);
          if(!usesWord && refSent) corrected=refSent;
          const isOk=usesWord && wordCount>=4 && ltMatches.length===0 && issues.length===0;
          res={
            is_correct: isOk,
            verdict: isOk ? 'Great sentence! Correct grammar & word usage.' : 'Needs a quick fix',
            explanation: isOk ? `You used “${W}” cleanly in a grammatically correct sentence.` : issues.join(' '),
            corrected_sentence: isOk ? (refSent || corrected) : corrected
          };
        }
        let gain='';
        if(res.is_correct && !ticked){ ticked=true; score++; gain=addTick(it.id); }
        const corrLabel=res.is_correct ? (getGemKey()?'Polished IELTS version:':'Model reference:') : 'Corrected sentence:';
        const corrText=res.corrected_sentence||'';
        fb.innerHTML=`<div class="gs-eval ${res.is_correct?'ok':'fix'}">
          <div><span class="${res.is_correct?'ok':'no'}" style="font-weight:800">${res.is_correct?'✓ ':'✗ '}${esc(res.verdict||(res.is_correct?'Correct!':'Incorrect'))}</span> ${gain}</div>
          <div style="font-size:14.5px;line-height:1.55">${esc(res.explanation||'')}</div>
          ${corrText?`<div class="gs-corr"><div class="pr" style="margin-bottom:3px"><b>${corrLabel}</b></div><div>${esc(corrText)} ${spk(corrText,'Listen to corrected sentence',true)}</div></div>`:''}
          <div class="row" style="margin-top:4px">
            ${!res.is_correct?'<button type="button" class="btn ghost sm-btn" id="gsRetryBtn">Edit &amp; try again</button>':''}
            <button type="button" class="btn sm-btn" id="gsNext2Btn">Next word →</button>
          </div>
        </div>`;
        const rb=$('#gsRetryBtn'); if(rb) rb.onclick=()=>{ta.focus();};
        const nb=$('#gsNext2Btn'); if(nb) nb.onclick=()=>{i++;draw();};
      }catch(err){
        fb.innerHTML=`<div class="gs-eval fix"><span class="no">Could not evaluate right now. Please try again.</span></div>`;
      }finally{
        evalBtn.disabled=false; evalBtn.textContent='✨ Evaluate with AI';
      }
    };
  }
  draw();
}
function ListenType(p){
  keyHandler=null;
  const deck=shuffle(p); let i=0,score=0,tries=0,hintLv=0,done=false;
  const clean=w=>w.replace(/\s*\(.*?\)\s*/g,' ').replace(/\s+/g,' ').trim();
  const nz=s=>String(s).toLowerCase().replace(/[’‘]/g,"'").replace(/[.,!?;:"]+/g,'').replace(/\s+/g,' ').trim();
  function draw(){
    if(i>=deck.length){$('#panel').innerHTML=`${exTabs()}<div class="card result"><div class="score">${score}/${deck.length}</div><p>words typed correctly on the first try.</p><div class="row" style="justify-content:center"><button class="btn" id="again">Start over</button></div></div>`;wireEx(p);$('#again').onclick=()=>ListenType(pool());keyHandler=null;return}
    const it=deck[i], W=clean(it.w), goals=[...new Set([W,it.w,it.ans].concat(it.w.includes('/')?it.w.split(/\s*\/\s*/):[]).map(nz))];
    tries=0;hintLv=0;done=false;let revealed=false;
    $('#panel').innerHTML=`${exTabs()}<div class="card lt">
      <div class="meta"><span>Word ${i+1} of ${deck.length}</span><span>${where(it)} · Score ${score}</span></div>
      <div class="bar"><i style="width:${i/deck.length*100}%"></i></div>
      <div class="ltplay"><button type="button" class="btn ltbig" id="play" aria-label="Play the word again">🔊 Play <kbd class="kk">Space</kbd></button><button type="button" class="btn ghost" id="slow">🐢 Slow</button></div>
      <p class="clue" style="text-align:center">Listen, then type what you hear. <span class="pr">(${W.split(' ').length>1?W.split(' ').length+' words · ':''}${W.replace(/[^ ]/g,'').length+W.replace(/ /g,'').length} characters)</span></p>
      <form class="typein" id="f"><input id="ans" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Type the word you hear"><button class="btn">Check</button></form>
      <div class="row"><button type="button" class="btn ghost" id="hint">Hint <kbd class="kk">[</kbd></button><button type="button" class="btn ghost" id="show">Show answer <kbd class="kk">]</kbd></button></div>
      <div id="clue2" class="clue"></div><div id="fb"></div>
      <p class="pr" style="text-align:center;margin-top:10px">Keys: <kbd class="kk">Enter</kbd> check / next · <kbd class="kk">Space</kbd> / <kbd class="kk">\\</kbd> play again · <kbd class="kk">[</kbd> hint · <kbd class="kk">]</kbd> show answer</p></div>`;
    wireEx(p);
    const inp=$('#ans'); inp.focus();
    const play=r=>say(W,null,r);
    setTimeout(()=>play(),250);
    $('#play').onclick=()=>{play();inp.focus()}; $('#slow').onclick=()=>{play(.6);inp.focus()};
    const onPracticeKey=e=>{
      if(e.ctrlKey||e.metaKey||e.altKey)return;
      if(isKeyBSlash(e)){e.preventDefault();e.stopPropagation();play();}
      else if(isKeySpace(e)){
        const inBox=e.target===inp;
        if(!inBox||done||!inp.value.trim()||!W.includes(' ')){e.preventDefault();e.stopPropagation();play();}
      }
      else if(isKeyLBrack(e)){e.preventDefault();e.stopPropagation();if(!done)$('#hint').click();}
      else if(isKeyRBrack(e)){e.preventDefault();e.stopPropagation();if(!done)$('#show').click();}
      else if(e.key==='Enter'&&done&&e.target!==inp&&!(e.target.closest&&e.target.closest('button,a,input,select,textarea'))){e.preventDefault();i++;draw();}
    };
    inp.addEventListener('keydown',onPracticeKey);
    keyHandler=onPracticeKey;
    $('#hint').onclick=()=>{if(done)return;hintLv++;const parts=[];parts.push('Meaning: '+fmtM(it.m));if(hintLv>=2)parts.push('Starts with <b>'+esc(W.slice(0,hintLv-1))+'</b>…');if(hintLv>=1)parts.push(esc(getEffectiveMeaning(it.w,it.vi)));$('#clue2').innerHTML=parts.join('<br>');inp.focus()};
    const revealCard=()=>`<div class="ltreveal">${pic(it,true)}<div><div class="wordline" style="justify-content:flex-start"><span class="big2">${esc(cap(it.w))}</span>${spkWord(it)}</div>
        <div class="pr">${esc([it.p,it.ipa].filter(Boolean).join(' · '))}</div><div>${fmtM(it.m)}</div><div class="vi">${fmtM(getEffectiveMeaning(it.w,it.vi))}</div></div></div>
        <div class="row"><button type="button" class="btn" id="next">Next word ↵</button></div>`;
    const renderReveal=(headerHtml)=>{$('#fb').innerHTML=headerHtml+revealCard();$('#next').onclick=()=>{i++;draw()};};
    $('#show').onclick=()=>{if(done)return;if(!revealed){revealed=true;miss(it.id);}
      renderReveal(`<div class="feedback"><span class="no">Answer:</span> <span class="pr">You can still type it above to practice, or click Next word.</span></div>`);
      inp.readOnly=false;inp.focus();inp.select();};
    const diff=(t)=>{const g=nz(W);let h='';for(let k=0;k<Math.max(t.length,g.length);k++){const c=t[k];if(c==null)continue;h+=`<i class="${c===g[k]?'g':'r'}">${c===' '?'&nbsp;':esc(c)}</i>`}return h};
    $('#f').onsubmit=e=>{e.preventDefault();if(done){i++;draw();return}const v=inp.value;if(!v.trim()){if(revealed){i++;draw();}return}tries++;
      if(goals.includes(nz(v)))finish(true);else{inp.classList.add('tile','shake');setTimeout(()=>inp.classList.remove('tile','shake'),320);
        const errHtml=`<div class="feedback typefb"><span class="no">Not quite.</span> <span class="lt">${diff(nz(v))}</span> · listen again and fix it.</div>`;
        if(revealed)renderReveal(errHtml);else $('#fb').innerHTML=errHtml;
        inp.select();play();}};
    function finish(ok){done=true;inp.readOnly=true;
      let gain='';if(ok&&!revealed&&tries===1&&hintLv===0){score++;gain=addTick(it.id)}
      renderReveal(`<div class="feedback"><span class="ok">${revealed?'✓ Spelled correctly!':'✓ Correct!'}</span> ${gain}</div>`);
      inp.focus();
    }
  }
  draw();
}
function FillBlank(p){
  keyHandler=null;
  const deck=shuffle(p); let i=0,score=0,hintLv=0;
  let src=store.get('fillSrc','real');
  function draw(){
    if(i>=deck.length){$('#panel').innerHTML=`${exTabs()}<div class="card result"><div class="score">${score}/${deck.length}</div><p>sentences completed without showing the answer.</p><div class="row" style="justify-content:center"><button class="btn" id="again">Start over</button></div></div>`;wireEx(p);$('#again').onclick=()=>Fill(pool());keyHandler=null;return}
    const it=deck[i]; hintLv=0; let wrong=0, done=false, revealed=false;
    const SENT=src==='real'?it.rs:it.s, ANS=src==='real'?it.ra:it.ans, FULL=SENT.replace('____',ANS);
    $('#panel').innerHTML=`${exTabs()}<div class="card">
      <div class="srcpick" role="group" aria-label="Sentence type"><button type="button" class="chip ${src==='real'?'on':''}" data-src="real">Real-world sentences</button><button type="button" class="chip ${src==='story'?'on':''}" data-src="story">Story sentences</button></div>
      <div class="meta"><span>Sentence ${i+1} of ${deck.length}</span><span>${where(it)} · Score ${score}</span></div>
      <div class="bar"><i style="width:${i/deck.length*100}%"></i></div>
      <p class="sent">${esc(SENT).replace('____','<span class="gap" id="gap">?</span>')}</p>
      <div style="display:flex;gap:12px;align-items:flex-start;margin-bottom:12px">${pic(it,true)}<div class="clue" id="clue" style="margin:0">Clue: ${fmtM(it.m)}</div></div>
      <form class="typein" id="f"><input id="ans" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Type the missing word"><button class="btn">Check</button></form>
      <div class="row"><button type="button" class="btn ghost" id="hint">Hint <kbd class="kk">[</kbd></button><button type="button" class="btn ghost" id="show">Show answer <kbd class="kk">]</kbd></button></div>
      <div id="fb"></div>
      <p class="pr" style="text-align:center;margin-top:10px">Keys: <kbd class="kk">Enter</kbd> check / next · <kbd class="kk">[</kbd> hint · <kbd class="kk">]</kbd> show answer</p></div>`;
    wireEx(p);
    document.querySelectorAll('[data-src]').forEach(b=>b.onclick=()=>{src=b.dataset.src;store.set('fillSrc',src);draw()});
    const inp=$('#ans'); inp.focus();
    const onFillKey=e=>{
      if(e.ctrlKey||e.metaKey||e.altKey)return;
      if(isKeyLBrack(e)){e.preventDefault();e.stopPropagation();if(!done)$('#hint').click();}
      else if(isKeyRBrack(e)){e.preventDefault();e.stopPropagation();if(!done)$('#show').click();}
      else if(e.key==='Enter'&&done&&e.target!==inp&&!(e.target.closest&&e.target.closest('button,a,input,select,textarea'))){e.preventDefault();i++;draw();}
    };
    inp.addEventListener('keydown',onFillKey);
    keyHandler=onFillKey;
    const renderFillReveal=(prefixHtml)=>{
      $('#fb').innerHTML=`${prefixHtml}<div class="feedback">${spk(ANS,'Listen to the word',true)} ${spk(FULL,'Listen to the sentence',true)} <b>${esc(ANS)}</b> ${esc(it.ipa)} · ${esc(getEffectiveMeaning(it.w,it.vi))} · synonym: ${esc(it.syn)}</div><div class="row"><button type="button" class="btn" id="next">Next sentence ↵</button></div>`;
      $('#next').onclick=()=>{i++;draw()};
    };
    $('#hint').onclick=()=>{if(done)return;hintLv++;const a=ANS;const shown=a.slice(0,Math.min(hintLv,a.length));$('#clue').innerHTML=`Clue: ${fmtM(it.m)}<br>Starts with <b>${esc(shown)}</b>… (${a.replace(/[^ ]/g,'_').length} characters) · ${esc(getEffectiveMeaning(it.w,it.vi))}`;inp.focus()};
    $('#show').onclick=()=>{if(done)return;if(!revealed){revealed=true;miss(it.id);}
      $('#gap').textContent=ANS;
      renderFillReveal(`<div class="feedback"><span class="no">Answer:</span> <span class="pr">You can still type it above to practice, or click Next sentence.</span></div>`);
      inp.disabled=false;inp.focus();inp.select();};
    $('#f').onsubmit=e=>{e.preventDefault(); if(done){i++;draw();return} if(!inp.value.trim()){if(revealed){i++;draw();}return} const ok=norm(inp.value)===norm(ANS); if(ok)finish(true); else{inp.classList.add('tile','shake');setTimeout(()=>inp.classList.remove('tile','shake'),320);const errHtml=`<div class="feedback"><span class="no">Try again.</span> Check the spelling and the word form, or take a hint.</div>`;if(revealed)renderFillReveal(errHtml);else $('#fb').innerHTML=errHtml;wrong++;if(!revealed)miss(it.id);inp.select();}};
    function finish(ok){
      done=true; $('#gap').textContent=ANS; inp.readOnly=true;
      let gain='';if(ok&&!revealed&&hintLv===0){score++;if(wrong===0)gain=addTick(it.id);else hit(it.id)}
      renderFillReveal(`<div class="feedback"><span class="ok">${revealed?'✓ Spelled correctly!':'✓ Correct!'}</span> ${gain}</div>`);
      inp.focus();
    }
  }
  draw();
}

// ---------- Match ----------
function Match(p){
  keyHandler=null;
  const rounds=[];const deck=shuffle(p);for(let k=0;k<deck.length;k+=6)rounds.push(deck.slice(k,k+6));
  if(rounds.length>1&&rounds[rounds.length-1].length<3){const last=rounds.pop();rounds[rounds.length-1].push(...last)}
  let r=0,mistakes=0;
  function draw(){
    if(r>=rounds.length){$('#panel').innerHTML=`<div class="card result"><div class="score">${mistakes}</div><p>wrong matches across ${rounds.length} round${rounds.length>1?'s':''}.</p><div class="row" style="justify-content:center"><button class="btn" id="again">Play again</button></div></div>`;$('#again').onclick=()=>Match(pool());return}
    const set=rounds[r]; let pickW=null,pickV=null,done=0;
    const right=shuffle(set);
    $('#panel').innerHTML=`<div class="card">
      <div class="meta"><span>Round ${r+1} of ${rounds.length}</span><span>Wrong matches ${mistakes}</span></div>
      <div class="bar"><i style="width:${r/rounds.length*100}%"></i></div>
      <p class="q" style="font-size:16px;color:var(--muted)">Tap an English word, then its Vietnamese meaning.</p>
      <div class="match"><div class="col">${set.map(x=>`<button class="tile w" data-id="${x.id}">${esc(cap(x.w))}</button>`).join('')}</div>
      <div class="col">${right.map(x=>`<button class="tile v" data-id="${x.id}">${esc(getEffectiveMeaning(x.w,x.vi))}</button>`).join('')}</div></div></div>`;
    const tiles=[...document.querySelectorAll('.tile')];
    tiles.forEach(t=>t.onclick=()=>{
      if(t.classList.contains('done'))return;
      const isW=t.classList.contains('w'); if(isW) say(spoken(BYID.get(+t.dataset.id).w));
      tiles.filter(x=>x.classList.contains(isW?'w':'v')).forEach(x=>x.classList.remove('sel'));
      t.classList.add('sel'); if(isW)pickW=t;else pickV=t;
      if(pickW&&pickV){
        if(pickW.dataset.id===pickV.dataset.id){[pickW,pickV].forEach(x=>{x.classList.remove('sel');x.classList.add('done');x.disabled=true});hit(+pickW.dataset.id);done++;
          if(done===set.length)setTimeout(()=>{r++;draw()},500);}
        else{mistakes++;miss(+pickW.dataset.id);[pickW,pickV].forEach(x=>{x.classList.add('shake');setTimeout(()=>x.classList.remove('shake','sel'),320)});}
        pickW=pickV=null;
      }
    });
  }
  draw();
}


// ---------- Word Family tab (independent of the other tabs) ----------
const FAMS=(()=>{const a=dwRead('dw_families',[]);return Array.isArray(a)?a:[]})();
const POSN={v:'verb',n:'noun',adj:'adjective',adv:'adverb'}, POSO=['v','n','adj','adv'];
let famBusy=false,famMsg='',famDel=null;
function persistFams(){dwWrite('dw_families',FAMS); window.__queueSync&&window.__queueSync();}
function putFam(f,fromCloud){const i=FAMS.findIndex(x=>x.id===f.id);if(i>=0)FAMS[i]=f;else FAMS.push(f);persistFams();
  if(fromCloud&&mode==='fam'&&!famBusy&&!document.activeElement.closest?.('#panel'))Family();}
const famLive=()=>FAMS.filter(f=>!f.del).slice().sort((a,b)=>b.u-a.u);
const escRe=t=>String(t).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const famRe=w=>new RegExp('(^|[^A-Za-z])('+escRe(w)+')(?![A-Za-z])','i');
const famBlank=x=>x.ex&&famRe(x.w).test(x.ex)?x.ex.replace(famRe(x.w),(a,p)=>p+'____'):'';
const famBold=x=>x.ex&&famRe(x.w).test(x.ex)?escH(x.ex).replace(famRe(escH(x.w)),(a,p,m)=>p+'<b>'+m+'</b>'):escH(x.ex||'');
async function genFam(word){
  const prompt=`You are an English vocabulary teacher for a Vietnamese learner (IELTS / MBA level).
Give the WORD FAMILY of: "${word}"
Reply with ONLY one JSON object:
{"base":"the root word in its basic form",
 "forms":[{"pos":"v"|"n"|"adj"|"adv","w":"the word form","ipa":"/IPA/","vi":"short Vietnamese meaning","ex":"one natural sentence that contains this exact form"}]}
Rules: include the base word itself; include only real, common forms (verb, noun, adjective, adverb, and a second noun such as the person or the negative adjective only if it is common); at most 7 forms; every "ex" must contain the exact "w" with the same spelling; do not repeat a form.`;
  const d=await SAMPLE.json(prompt,{modelTier:'quick'});
  if(!d||typeof d!=='object'||!Array.isArray(d.forms))throw {code:'invalid_json'};
  const seen=new Set(),forms=[];
  d.forms.forEach(x=>{if(!x||!POSN[x.pos]||typeof x.w!=='string'||!x.w.trim())return;const w=x.w.trim(),k=x.pos+'|'+w.toLowerCase();if(seen.has(k))return;seen.add(k);
    let ex=typeof x.ex==='string'?x.ex.trim():'';if(ex&&!famRe(w).test(ex))ex='';
    forms.push({pos:x.pos,w,ipa:String(x.ipa||'').trim(),vi:String(x.vi||'').trim(),ex})});
  forms.sort((a,b)=>POSO.indexOf(a.pos)-POSO.indexOf(b.pos));
  if(forms.length<2)throw {code:'invalid_json'};
  return {base:String(d.base||word).trim()||word,forms:forms.slice(0,8)};
}


// ---------- Synonym tab ----------
const SYNU=(()=>{const o=dwRead('dw_syns',{});return o&&typeof o==='object'&&!Array.isArray(o)?o:{}})();
function synSave(){dwWrite('dw_syns',SYNU); window.__queueSync&&window.__queueSync();}
const SYNBASE=[["People", ["Individuals", "the public"]], ["Important", ["Crucial", "vital"]], ["Good", ["Beneficial", "positive"]], ["Develop", ["Cultivate", "foster"]], ["Increase", ["Boost", "raise"]], ["Government", ["The authorities", "the state"]], ["Society", ["The community", "the general populace"]], ["Technology", ["Innovation", "digital tools"]], ["Environment", ["Natural world", "ecosystems", "the planet"]], ["Children", ["Youngsters", "youth/young people", "minors"]], ["Students", ["Learners", "pupils", "scholars"]], ["Improve", ["Enhance", "ameliorate"]], ["Effective", ["Productive", "potent"]], ["Necessary", ["Essential", "imperative"]], ["Different", ["Various", "diverse"]], ["Work", ["Employment", "career"]], ["Companies", ["Corporations", "businesses"]], ["Individual", ["Person", "citizen"]], ["Global", ["Worldwide", "international"]], ["Modern", ["Contemporary", "present-day"]], ["Many", ["Numerous", "a large number of"]], ["Help", ["Assist", "aid"]], ["Provide", ["Supply", "offer"]], ["Believe", ["Argue", "contend"]], ["Create", ["Generate", "establish"]], ["Education", ["Schooling", "learning"]], ["Health", ["Well-being", "physical condition"]], ["Family", ["Household", "domestic unit"]], ["Teachers", ["Educators", "tutors", "instructors"]], ["Adults", ["Grown-ups", "mature individuals"]], ["Social", ["Communal", "societal", "public"]], ["Public", ["State-funded/state-run", "civic"]], ["Local", ["Community-based", "neighborhood"]], ["Time", ["Leisure hours", "eras"]], ["Life", ["Existence", "lifestyles"]], ["Experience", ["Practical knowledge", "expertise"]], ["Skills", ["Ability/abilities", "competencies", "prowess"]], ["Information", ["Data", "knowledge"]], ["Community", ["Society", "populace"]], ["Economic", ["Financial", "monetary"]], ["Personal", ["Individual", "private"]], ["National", ["Nationwide", "domestic"]], ["Significant", ["Substantial", "considerable"]], ["Possible", ["Feasible", "viable"]], ["Available", ["Accessible", "obtainable"]], ["Successful", ["Fruitful", "prosperous"]], ["Popular", ["Widespread", "prevalent"]], ["Common", ["Widespread", "ubiquitous", "frequent"]], ["General", ["Overall", "broadly"]], ["More", ["Greater", "additional"]]];
const SYNW=(()=>{const o=dwRead('dw_synw',{});return o&&typeof o==='object'&&!Array.isArray(o)?o:{}})();
const SYNBASEKEYS=new Set(SYNBASE.map(e=>'w:'+e[0].toLowerCase()));
const SYNROWS=()=>SYNBASE.concat(Object.keys(SYNW).filter(k=>!SYNBASEKEYS.has(k)&&(SYNU[k]||[]).length).map(k=>[SYNW[k],[]]));
function synSaveW(){dwWrite('dw_synw',SYNW);synSave()}
function synMap(fromW,toW){
  const k='w:'+String(fromW).toLowerCase();const base=SYNBASE.find(e=>'w:'+e[0].toLowerCase()===k);
  const cur=SYNU[k]||(SYNU[k]=[]);
  const all=(base?base[1]:[]).concat(cur).map(x=>x.toLowerCase());
  if(String(fromW).toLowerCase()===String(toW).toLowerCase()||all.includes(String(toW).toLowerCase())){if(!cur.length)delete SYNU[k];return false}
  cur.push(String(toW));if(!base)SYNW[k]=fromW;synSaveW();return true}

const synKey=w=>'w:'+String(w).toLowerCase();
const synList=ix=>{const e=SYNROWS()[ix];const a=e[1].map(t=>({t,b:1}));(SYNU[synKey(e[0])]||[]).forEach((t,j)=>a.push({t,b:0,j}));return a};
let synState={shown:new Set(),page:0,adding:null,order:null};
function Synonym(){
  keyHandler=null;
  const PER=20;if(!synState.order||synState.order.length!==SYNROWS().length)synState.order=SYNROWS().map((_,i)=>i);
  let list=synState.order;
  if(synState.page*PER>=list.length)synState.page=0;
  function row(ix){const e=SYNROWS()[ix];const syn=synList(ix);
    const chips=syn.map((s,i)=>{const k=ix+':'+i;const on=synState.shown.has(k);
      return `<button type="button" class="sych${on?'':' hid'}" ${on?'style="background:#fff;color:#831843;border:1px solid #fbcfe8;border-radius:12px;padding:10px 14px;min-height:44px;cursor:pointer;font-weight:700"':'style="background:linear-gradient(135deg,#fce7f3,#fbcfe8);color:#9d174d;border:1px solid #f9a8d4;border-radius:12px;padding:10px 14px;min-height:44px;cursor:pointer;font-weight:700;box-shadow:0 2px 0 #f9a8d4"'} data-k="${k}" aria-label="${on?esc(s.t):'Hidden synonym, tap to reveal'}">${on?`<span class="sytx">${esc(s.t)}</span>`+(s.b?'':`<span class="sx" data-rm="${ix}:${s.j}" title="Remove">×</span>`):`<span class="syq">• • •</span><span class="sylb">Synonym ${i+1}</span>`}</button>`}).join('');
    const add=synState.adding===ix?`<span class="synew"><input type="text" id="synin" placeholder="New synonym…" maxlength="60" autocomplete="off"><button type="button" class="btn" data-ok="${ix}">Add</button><button type="button" class="btn ghost" data-no="1">✕</button></span>`:`<button type="button" class="syadd" style="background:#fff;color:#db2777;border:1px dashed #f9a8d4;border-radius:12px;padding:4px 10px;min-height:44px;cursor:pointer;font-weight:800" data-add="${ix}" title="Add a synonym"><span>＋</span><small>Add</small></button>`;
    return `<div class="syrow"><div class="syw"><span class="syn">${ix+1}</span><b>${esc(e[0])}</b></div><div class="syc">${chips}${add}</div></div>`}
  function draw(){
    const pages=Math.max(1,Math.ceil(list.length/PER));const slice=list.slice(synState.page*PER,synState.page*PER+PER);
    $('#panel').innerHTML=`<div class="card"><div class="sytools"><button type="button" class="chip" id="syall">Reveal all</button><button type="button" class="chip" id="synone">Hide all</button><button type="button" class="chip" id="syshuf">Shuffle</button><button type="button" class="chip" id="syord">Original order</button><span class="muted">${list.length} words · tap a hidden card to reveal</span></div>
      <div class="syhead"><span>Word</span><span>Synonyms · tap a pink card to reveal</span></div>${slice.map(row).join('')}
      ${pages>1?`<div class="sypg"><button type="button" class="btn ghost" id="sypv"${synState.page?'':' disabled'}>‹ Prev</button><span class="muted">Page ${synState.page+1} / ${pages}</span><button type="button" class="btn ghost" id="synx"${synState.page<pages-1?'':' disabled'}>Next ›</button></div>`:''}</div>`;
    const keys=()=>slice.flatMap(ix=>synList(ix).map((_,i)=>ix+':'+i));
    $('#syall').onclick=()=>{keys().forEach(k=>synState.shown.add(k));draw()};
    $('#synone').onclick=()=>{keys().forEach(k=>synState.shown.delete(k));draw()};
    $('#syshuf').onclick=()=>{synState.order=list=shuffle(list.slice());synState.page=0;draw()};
    $('#syord').onclick=()=>{synState.order=list=SYNROWS().map((_,i)=>i);synState.page=0;draw()};
    const pv=$('#sypv'),nx=$('#synx');if(pv)pv.onclick=()=>{synState.page--;draw();scrollTo(0,0)};if(nx)nx.onclick=()=>{synState.page++;draw();scrollTo(0,0)};
    const inp=$('#synin');if(inp){inp.focus();inp.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')submit(+synState.adding);else if(e.key==='Escape'){synState.adding=null;draw()}})}
  }
  function submit(ix){const v=($('#synin').value||'').trim();if(!v){synState.adding=null;draw();return}
    const k=synKey(SYNROWS()[ix][0]);const cur=SYNU[k]||(SYNU[k]=[]);
    if(!synList(ix).some(s=>s.t.toLowerCase()===v.toLowerCase())){cur.push(v);synSave();}
    synState.adding=null;const idx=synList(ix).findIndex(s=>s.t.toLowerCase()===v.toLowerCase());if(idx>=0)synState.shown.add(ix+':'+idx);draw()}
  $('#panel').onclick=e=>{
    const rm=e.target.closest('[data-rm]');if(rm){e.stopPropagation();const [ix,j]=rm.dataset.rm.split(':').map(Number);const k=synKey(SYNROWS()[ix][0]);(SYNU[k]||[]).splice(j,1);if(!(SYNU[k]||[]).length){delete SYNU[k];delete SYNW[k];synState.shown.clear();}synSave();[...synState.shown].filter(x=>x.startsWith(ix+':')).forEach(x=>synState.shown.delete(x));draw();return}
    const ok=e.target.closest('[data-ok]');if(ok){submit(+ok.dataset.ok);return}
    if(e.target.closest('[data-no]')){synState.adding=null;draw();return}
    const ad=e.target.closest('[data-add]');if(ad){synState.adding=+ad.dataset.add;draw();return}
    const ch=e.target.closest('.sych');if(ch){const k=ch.dataset.k;synState.shown.has(k)?synState.shown.delete(k):synState.shown.add(k);draw()}};
  draw();
}

// ---------- Search learned vocabulary ----------
let SQ={q:'',f:'all'};
function Search(){
  keyHandler=null;
  const isL=it=>tk(it.id)>0||mastered.has(it.id);
  const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').toLowerCase();
  $('#panel').innerHTML=`<div class="card"><div class="sq"><input id="sq" type="search" placeholder="Search a word, meaning, Vietnamese… (press / anywhere)" autocomplete="off" value="${esc(SQ.q)}"></div>
  <div class="sfil" role="group" aria-label="Filter">${[['learned','Learned'],['all','All words'],['new','Not learned yet']].map(([k,l])=>`<button type="button" class="chip" data-f="${k}" aria-pressed="${SQ.f===k}">${l}</button>`).join('')}</div>
  <div id="sinfo" class="muted" style="margin-bottom:8px"></div><div class="sres" id="sres"></div></div>`;
  const hl=(t,q)=>{t=esc(t);if(!q)return t;try{return t.replace(new RegExp('('+q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','ig'),'<mark>$1</mark>')}catch(e){return t}};
  function run(){
    const q=SQ.q.trim(),nq=norm(q);
    let L=ITEMS.filter(it=>SQ.f==='all'||(SQ.f==='learned')===isL(it));
    const hay=it=>norm([it.w,it.ans,it.m,getEffectiveMeaning(it.w,it.vi),it.syn,it.s].join(' | '));
    let R=nq?L.filter(it=>hay(it).includes(nq)):L;
    if(nq)R.sort((a,b)=>{const s=it=>norm(it.w).startsWith(nq)?0:norm(it.w).includes(nq)?1:2;return s(a)-s(b)||a.w.localeCompare(b.w)});
    else R=R.slice().sort((a,b)=>a.w.localeCompare(b.w));
    const tot=R.length;R=R.slice(0,80);
    $('#sinfo').textContent=tot+' word'+(tot===1?'':'s')+(tot>80?' (showing first 80 — type to narrow)':'');
    $('#sres').innerHTML=R.length?R.map(it=>{const n=tk(it.id);return `<button type="button" class="sr" data-id="${it.id}"><span class="sp">${pic(it,true)}</span><span style="flex:1;min-width:0"><b>${hl(it.w,q)}</b> <small>${esc(it.p||it.ipa||'')}</small><br><span>${hl(getEffectiveMeaning(it.w,it.vi),q)}</span><br><small>${esc((SBY[it.st]||{}).short||'')} · ${n>=TICK_MAX?'🎉 remembered':n+'/'+TICK_MAX+' ticks'}</small></span></button>`}).join(''):`<div class="snone">${SQ.f==='learned'&&!nq?'Nothing learned yet — tick words in Flashcards or Exercise.':'No match. Try “All words”.'}</div>`;
  }
  run();
  const inp=$('#sq');inp.addEventListener('input',()=>{SQ.q=inp.value;run()});
  document.querySelectorAll('.sfil .chip').forEach(b=>b.addEventListener('click',()=>{SQ.f=b.dataset.f;document.querySelectorAll('.sfil .chip').forEach(x=>x.setAttribute('aria-pressed',x===b));run()}));
  $('#sres').addEventListener('click',e=>{const b=e.target.closest('.sr');if(!b)return;
    const ex=b.querySelector('.sdet');if(ex){ex.remove();b.classList.remove('open');return}
    const it=ITEMS.find(x=>String(x.id)===b.dataset.id);b.classList.add('open');
    b.insertAdjacentHTML('beforeend',`<div class="sdet"><div>${esc(it.m||'')}</div>${it.syn?`<div><small>≈ ${esc(it.syn)}</small></div>`:''}<div style="margin-top:4px">${exampleHTML(it)}</div></div>`)});
  if(matchMedia('(pointer:fine)').matches)inp.focus();
}
const DEFAULT_FAMS=[
  {id:1,u:1,base:"assess",forms:[
    {pos:"v",w:"assess",ipa:"/əˈses/",vi:"đánh giá",ex:"Managers assess every proposal before approving the budget."},
    {pos:"n",w:"assessment",ipa:"/əˈsesmənt/",vi:"sự đánh giá",ex:"The annual assessment helped the team identify skill gaps."},
    {pos:"n",w:"assessor",ipa:"/əˈsesər/",vi:"người đánh giá",ex:"An independent assessor reviewed the safety standards."}
  ]},
  {id:2,u:2,base:"analyze",forms:[
    {pos:"v",w:"analyze",ipa:"/ˈænəlaɪz/",vi:"phân tích",ex:"We need to analyze customer feedback before launching."},
    {pos:"n",w:"analysis",ipa:"/əˈnæləsɪs/",vi:"bài phân tích",ex:"Her market analysis revealed a growing niche in Da Nang."},
    {pos:"n",w:"analyst",ipa:"/ˈænəlɪst/",vi:"nhà phân tích",ex:"The financial analyst forecast steady growth this quarter."},
    {pos:"adj",w:"analytical",ipa:"/ˌænəˈlɪtɪkl/",vi:"mang tính phân tích",ex:"Strong analytical skills are essential for product managers."}
  ]},
  {id:3,u:3,base:"consume",forms:[
    {pos:"v",w:"consume",ipa:"/kənˈsjuːm/",vi:"tiêu thụ",ex:"Electric scooters consume far less energy than petrol bikes."},
    {pos:"n",w:"consumer",ipa:"/kənˈsjuːmər/",vi:"người tiêu dùng",ex:"Modern consumers compare prices online before buying."},
    {pos:"n",w:"consumption",ipa:"/kənˈsʌmpʃn/",vi:"sự tiêu thụ",ex:"Urban energy consumption rises sharply during summer."}
  ]},
  {id:4,u:4,base:"create",forms:[
    {pos:"v",w:"create",ipa:"/kriˈeɪt/",vi:"tạo ra",ex:"Good stories create memorable hooks for new vocabulary."},
    {pos:"n",w:"creation",ipa:"/kriˈeɪʃn/",vi:"sự sáng tạo",ex:"The creation of a clear brand identity takes time."},
    {pos:"adj",w:"creative",ipa:"/kriˈeɪtɪv/",vi:"sáng tạo",ex:"The design team pitched a creative campaign for the launch."},
    {pos:"adv",w:"creatively",ipa:"/kriˈeɪtɪvli/",vi:"một cách sáng tạo",ex:"They solved the logistics bottleneck creatively."}
  ]},
  {id:5,u:5,base:"decide",forms:[
    {pos:"v",w:"decide",ipa:"/dɪˈsaɪd/",vi:"quyết định",ex:"The committee will decide the final schedule on Friday."},
    {pos:"n",w:"decision",ipa:"/dɪˈsɪʒn/",vi:"quyết định",ex:"Expanding to a second city was a bold strategic decision."},
    {pos:"adj",w:"decisive",ipa:"/dɪˈsaɪsɪv/",vi:"quyết đoán, mang tính quyết định",ex:"Quick, decisive leadership calmed the office debate."},
    {pos:"adv",w:"decisively",ipa:"/dɪˈsaɪsɪvli/",vi:"một cách quyết đoán",ex:"She acted decisively when the supplier missed the deadline."}
  ]},
  {id:6,u:6,base:"develop",forms:[
    {pos:"v",w:"develop",ipa:"/dɪˈveləp/",vi:"phát triển",ex:"Students develop fluency faster when reading in context."},
    {pos:"n",w:"development",ipa:"/dɪˈveləpmənt/",vi:"sự phát triển",ex:"Rapid urban development reshaped the city skyline."},
    {pos:"adj",w:"developed",ipa:"/dɪˈveləpt/",vi:"phát triển",ex:"The product entered several developed markets in Europe."}
  ]},
  {id:7,u:7,base:"economy",forms:[
    {pos:"n",w:"economy",ipa:"/ɪˈkɒnəmi/",vi:"nền kinh tế",ex:"Small businesses form the backbone of the local economy."},
    {pos:"adj",w:"economic",ipa:"/ˌiːkəˈnɒmɪk/",vi:"thuộc kinh tế",ex:"Economic growth lifted demand for sustainable transport."},
    {pos:"adj",w:"economical",ipa:"/ˌiːkəˈnɒmɪkl/",vi:"tiết kiệm",ex:"Sharing rides is an economical way to commute daily."},
    {pos:"adv",w:"economically",ipa:"/ˌiːkəˈnɒmɪkli/",vi:"về mặt kinh tế",ex:"The new factory operates much more economically."}
  ]},
  {id:8,u:8,base:"innovate",forms:[
    {pos:"v",w:"innovate",ipa:"/ˈɪnəveɪt/",vi:"đổi mới",ex:"Companies must innovate continuously to stay competitive."},
    {pos:"n",w:"innovation",ipa:"/ˌɪnəˈveɪʃn/",vi:"sự đổi mới",ex:"Battery-swapping stations were a breakthrough innovation."},
    {pos:"adj",w:"innovative",ipa:"/ˈɪnəvətɪv/",vi:"mang tính đổi mới",ex:"Her innovative approach cut onboarding time in half."}
  ]},
  {id:9,u:9,base:"motivate",forms:[
    {pos:"v",w:"motivate",ipa:"/ˈməʊtɪveɪt/",vi:"thúc đẩy, tạo động lực",ex:"Clear milestones motivate learners to practise every day."},
    {pos:"n",w:"motivation",ipa:"/ˌməʊtɪˈveɪʃn/",vi:"động lực",ex:"Internal motivation matters more than short-term rewards."},
    {pos:"adj",w:"motivated",ipa:"/ˈməʊtɪveɪtɪd/",vi:"có động lực",ex:"A motivated team can overcome tight deadlines."}
  ]},
  {id:10,u:10,base:"persuade",forms:[
    {pos:"v",w:"persuade",ipa:"/pəˈsweɪd/",vi:"thuyết phục",ex:"Clear data helped persuade the investors to fund the pilot."},
    {pos:"n",w:"persuasion",ipa:"/pəˈsweɪʒn/",vi:"sự thuyết phục",ex:"It took gentle persuasion to win over the hesitant buyers."},
    {pos:"adj",w:"persuasive",ipa:"/pəˈsweɪsɪv/",vi:"có sức thuyết phục",ex:"She delivered a persuasive presentation on brand loyalty."},
    {pos:"adv",w:"persuasively",ipa:"/pəˈsweɪsɪvli/",vi:"một cách thuyết phục",ex:"He argued persuasively for flexible remote hours."}
  ]},
  {id:11,u:11,base:"produce",forms:[
    {pos:"v",w:"produce",ipa:"/prəˈdjuːs/",vi:"sản xuất",ex:"The plant can produce two thousand units per week."},
    {pos:"n",w:"production",ipa:"/prəˈdʌkʃn/",vi:"sự sản xuất",ex:"Production costs fell once the supply chain stabilized."},
    {pos:"adj",w:"productive",ipa:"/prəˈdʌktɪv/",vi:"năng suất, hiệu quả",ex:"Short focused sprints made the retreat surprisingly productive."},
    {pos:"adv",w:"productively",ipa:"/prəˈdʌktɪvli/",vi:"một cách hiệu quả",ex:"They used the extra hour productively to review notes."}
  ]},
  {id:12,u:12,base:"sustain",forms:[
    {pos:"v",w:"sustain",ipa:"/səˈsteɪn/",vi:"duy trì",ex:"Daily habits sustain vocabulary growth over the long term."},
    {pos:"n",w:"sustainability",ipa:"/səˌsteɪnəˈbɪləti/",vi:"tính bền vững",ex:"Sustainability is now central to modern marketing strategy."},
    {pos:"adj",w:"sustainable",ipa:"/səˈsteɪnəbl/",vi:"bền vững",ex:"Consumers increasingly prefer sustainable packaging."},
    {pos:"adv",w:"sustainably",ipa:"/səˈsteɪnəbli/",vi:"một cách bền vững",ex:"The farm grows all its coffee sustainably."}
  ]}
];
if(!FAMS.length){DEFAULT_FAMS.forEach(f=>FAMS.push(f));}
let famFormOpen=false;
function Family(){
  keyHandler=null;
  const live=famLive();
  $('#panel').innerHTML=`<div class="card">
    <div class="famhead">
      <div><h2 style="margin:0 0 4px">Word Families</h2><p class="clue" style="margin:0">Master verb, noun, adjective, and adverb forms together. Practise word formation in context or add your own custom families.</p></div>
      <div class="row" style="margin:0">
        ${live.length?`<button type="button" class="btn" id="pwf">✏️ Word Formation</button><button type="button" class="btn ghost" id="pcf">🧩 Complete Family</button>`:''}
        <button type="button" class="btn ghost" id="ftoggle">${famFormOpen?'Close Form':'＋ Add Family'}</button>
      </div>
    </div>
    <div class="cmsg ${famMsg.startsWith('!')?'err':'ok'}" id="fmsg" role="status">${escH(famMsg.replace(/^!/,''))}</div>
    ${famFormOpen?`<form class="cform fam-add-form" id="ff" style="margin-top:14px;padding-top:14px;border-top:1px solid var(--line)">
      <label for="fbase">Base / Root Word *</label>
      <input id="fbase" required placeholder="e.g. innovate">
      <div class="fam-grid-inputs">
        ${POSO.map(p=>`<div class="fam-pos-box"><span class="posb">${POSN[p]}</span>
          <input data-fw="${p}" placeholder="Word form (e.g. ${p==='v'?'innovate':p==='n'?'innovation':p==='adj'?'innovative':'innovatively'})">
          <input data-fvi="${p}" placeholder="Vietnamese meaning (optional)">
          <input data-fex="${p}" placeholder="Example sentence containing this exact word (optional)">
        </div>`).join('')}
      </div>
      <div class="row"><button type="submit" class="btn">Save Word Family</button><button type="button" class="btn ghost" id="fcancel">Cancel</button></div>
    </form>`:''}
  </div>
  <div class="fam-cards-grid">
  ${live.map(f=>`<div class="card fam-card"><div class="famhead"><h3 style="margin:0">${escH(cap(f.base))}</h3><div class="row" style="margin:0">${famDel===f.id?`<button type="button" class="btn" data-fd2="${f.id}">Yes, delete</button><button type="button" class="btn ghost" data-fno="1">No</button>`:`<button type="button" class="btn ghost sm-btn" data-fd="${f.id}">Delete</button>`}</div></div>
    <table class="famtbl"><thead><tr><th>POS</th><th>Word</th><th class="hideS">Meaning</th><th>Example</th></tr></thead><tbody>${f.forms.map(x=>`<tr><td><span class="posb">${x.pos}</span></td><td><span class="fw">${escH(x.w)}</span> ${spk(x.w,'Listen',true)}<div class="pr">${escH(x.ipa||'')}</div></td><td class="hideS">${escH(getEffectiveMeaning(x.w,x.vi))}</td><td class="exs">${famBold(x)}${x.ex?' '+spk(x.ex,'Listen to the sentence',true):''}</td></tr>`).join('')}</tbody></table></div>`).join('')}
  </div>`;
  famMsg='';
  $('#ftoggle').onclick=()=>{famFormOpen=!famFormOpen;Family()};
  if($('#fcancel')) $('#fcancel').onclick=()=>{famFormOpen=false;Family()};
  if($('#ff')) $('#ff').onsubmit=e=>{
    e.preventDefault();
    const base=$('#fbase').value.trim();
    if(!base){famMsg='!Please enter a base word.';Family();return}
    const forms=[];
    POSO.forEach(p=>{
      const w=document.querySelector(`[data-fw="${p}"]`).value.trim();
      const vi=document.querySelector(`[data-fvi="${p}"]`).value.trim();
      const ex=document.querySelector(`[data-fex="${p}"]`).value.trim();
      if(w) forms.push({pos:p,w,ipa:'',vi,ex});
    });
    if(forms.length<2){famMsg='!Please fill in at least 2 word forms.';Family();return}
    putFam({id:Date.now(),base,forms,u:Date.now()});
    famFormOpen=false; famMsg='Saved the word family for “'+base+'”.'; Family();
  };
  document.querySelectorAll('[data-fd]').forEach(b=>b.onclick=()=>{famDel=+b.dataset.fd;Family()});
  document.querySelectorAll('[data-fno]').forEach(b=>b.onclick=()=>{famDel=null;Family()});
  document.querySelectorAll('[data-fd2]').forEach(b=>b.onclick=()=>{putFam({id:+b.dataset.fd2,del:true,u:Date.now()});famDel=null;Family()});
  if($('#pwf'))$('#pwf').onclick=()=>FamWF(live);
  if($('#pcf'))$('#pcf').onclick=()=>FamComplete(live);
}
const nzf=t=>String(t).toLowerCase().replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim();
function FamWF(live){
  const qs=shuffle(live.flatMap(f=>f.forms.filter(famBlank).map(x=>({f,x}))));
  if(!qs.length){famMsg='!These families have no sentences yet. Tap Regenerate on one.';Family();return}
  let i=0,score=0,tries=0,done=false;
  const top=()=>`<div class="srcpick"><button type="button" class="chip" id="fback">‹ Word families</button></div>`;
  function draw(){
    if(i>=qs.length){$('#panel').innerHTML=`${top()}<div class="card result"><div class="score">${score}/${qs.length}</div><p>forms written correctly on the first try.</p><div class="row" style="justify-content:center"><button class="btn" id="again">Start again</button></div></div>`;$('#fback').onclick=Family;$('#again').onclick=()=>FamWF(live);return}
    const {f,x}=qs[i];tries=0;done=false;
    $('#panel').innerHTML=`${top()}<div class="card famq"><div class="meta"><span>Question ${i+1} of ${qs.length}</span><span>Score ${score}</span></div><div class="bar"><i style="width:${i/qs.length*100}%"></i></div>
      <p class="sent">${escH(famBlank(x))}</p><p class="clue">Write the <b>${POSN[x.pos]}</b> form of <b>${escH(f.base.toUpperCase())}</b> · ${escH(getEffectiveMeaning(x.w,x.vi))}</p>
      <form class="typein" id="f"><input id="ans" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Type the ${POSN[x.pos]}"><button class="btn">Check</button></form>
      <div class="row"><button type="button" class="btn ghost" id="show">Show answer</button></div><div id="fb"></div></div>`;
    $('#fback').onclick=Family;const inp=$('#ans');inp.focus();
    const fin=ok=>{done=true;inp.readOnly=true;if(ok&&tries===1)score++;
      $('#fb').innerHTML=`<div class="feedback"><span class="${ok?'ok':'no'}">${ok?'✓ Correct!':'Answer:'}</span> <b>${escH(x.w)}</b> ${spk(x.ex,'Listen to the sentence',true)}</div><div class="row"><button type="button" class="btn" id="next">Next ↵</button></div>`;
      $('#next').onclick=()=>{i++;draw()};$('#next').focus()};
    $('#show').onclick=()=>fin(false);
    $('#f').onsubmit=e=>{e.preventDefault();if(done){i++;draw();return}if(!inp.value.trim())return;tries++;
      if(nzf(inp.value)===nzf(x.w))fin(true);else{inp.classList.add('tile','shake');setTimeout(()=>inp.classList.remove('tile','shake'),320);$('#fb').innerHTML='<div class="feedback"><span class="no">Not quite.</span> Check the word form and spelling, or tap Show answer.</div>';inp.select()}};
  }
  draw();
}
function FamComplete(live){
  const fs=shuffle(live.filter(f=>f.forms.length>=2));
  if(!fs.length){famMsg='!Generate a family first.';Family();return}
  let i=0,score=0;
  const top=()=>`<div class="srcpick"><button type="button" class="chip" id="fback">‹ Word families</button></div>`;
  function draw(){
    if(i>=fs.length){$('#panel').innerHTML=`${top()}<div class="card result"><div class="score">${score}/${fs.length}</div><p>families completed with every form right.</p><div class="row" style="justify-content:center"><button class="btn" id="again">Start again</button></div></div>`;$('#fback').onclick=Family;$('#again').onclick=()=>FamComplete(live);return}
    const f=fs[i],give=f.forms.find(x=>nzf(x.w)===nzf(f.base))||f.forms[0],rest=f.forms.filter(x=>x!==give);let checked=false;
    $('#panel').innerHTML=`${top()}<div class="card famq"><div class="meta"><span>Family ${i+1} of ${fs.length}</span><span>Score ${score}</span></div><div class="bar"><i style="width:${i/fs.length*100}%"></i></div>
      <p class="clue">Given: <span class="posb">${give.pos}</span> <b style="font-size:20px">${escH(give.w)}</b> ${spk(give.w,'Listen',true)} · ${escH(getEffectiveMeaning(give.w,give.vi))}</p>
      <form id="f">${rest.map((x,k)=>`<div class="famin"><span class="posb">${x.pos}</span><input data-k="${k}" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${POSN[x.pos]}" aria-label="${POSN[x.pos]} form"></div>`).join('')}
      <div class="row"><button class="btn" id="chk">Check</button><button type="button" class="btn ghost" id="shw">Show answers</button></div></form><div id="fb"></div></div>`;
    $('#fback').onclick=Family;const ins=[...document.querySelectorAll('.famin input')];ins[0].focus();
    const reveal=ok=>{checked=true;ins.forEach((inp,k)=>{inp.readOnly=true;if(!ok||nzf(inp.value)!==nzf(rest[k].w)){inp.classList.add(nzf(inp.value)===nzf(rest[k].w)?'good':'bad');if(nzf(inp.value)!==nzf(rest[k].w))inp.value=(inp.value?inp.value+' → ':'')+rest[k].w}else inp.classList.add('good')});
      $('#fb').innerHTML=`<div class="row"><button type="button" class="btn" id="next">Next ↵</button></div>`;$('#next').onclick=()=>{i++;draw()};$('#next').focus()};
    $('#shw').onclick=()=>{if(!checked)reveal(false)};
    $('#f').onsubmit=e=>{e.preventDefault();if(checked){i++;draw();return}
      const allOk=ins.every((inp,k)=>nzf(inp.value)===nzf(rest[k].w));ins.forEach((inp,k)=>inp.classList.toggle('good',nzf(inp.value)===nzf(rest[k].w)));
      if(allOk){score++;reveal(true)}else{const bad=ins.filter((inp,k)=>nzf(inp.value)!==nzf(rest[k].w));bad.forEach(x=>{x.classList.add('bad');setTimeout(()=>x.classList.remove('bad'),700)});
        $('#fb').innerHTML='<div class="feedback"><span class="no">Some forms are not right yet.</span> Fix them, or tap Show answers.</div>';bad[0].focus()}};
  }
  draw();
}

// ---------- New card tab ----------
function removeWord(id,silent){
  id=+id;const it=BYID.get(id);if(!it)return false;
  if(it.st==='mine'){putCard({id,del:true,u:Date.now()},!!silent)}
  else{REMOVED.add(id);dwWrite('dw_removed',[...REMOVED]);
    const hlRec=READ_HLS.find(x=>x.id===id);
    if(hlRec){hlRec.del=true;hlRec.u=Date.now();dwWrite('dw_read_hl', READ_HLS);}
    const S=SBY[it.st];if(S){unboldIn(S,it);S.items=S.items.filter(x=>x.id!==id)}}
  const k=ITEMS.findIndex(x=>x.id===id);if(k>=0)ITEMS.splice(k,1);BYID.delete(id);
  const oldC=cid(id);
  try{rebuildCanon()}catch(e){}
  if(!ITEMS.some(x=>cid(x.id)===oldC)){delete ticks[id];mastered.delete(id);missed.delete(id);}
  try{save()}catch(e){} try{stats()}catch(e){} try{updCounts()}catch(e){} try{buildScope()}catch(e){} try{SDD.label()}catch(e){}
  if(!silent){if(window.__pushCloudNow)window.__pushCloudNow();else if(window.__queueSync)window.__queueSync();}
  return true}
function rebuildCanon(){const first=new Map();CANON.clear();UNIQ.length=0;ITEMS.forEach(x=>{const k=WKEY(x.w);if(!first.has(k))first.set(k,x.id);CANON.set(x.id,first.get(k));if(first.get(k)===x.id)UNIQ.push(x)});}
function persistCards(){dwWrite('dw_mycards',MYCARDS); window.__queueSync&&window.__queueSync();}
// add / update / remove one card record (also used when cards arrive from your account)
function putCard(c,fromCloud){
  const i=MYCARDS.findIndex(x=>x.id===c.id); if(i>=0)MYCARDS[i]=c; else MYCARDS.push(c);
  const old=BYID.get(c.id);
  if(c.del){ if(old){[MINE.items,ITEMS,UNIQ].forEach(a=>{const k=a.indexOf(old);if(k>=0)a.splice(k,1)});BYID.delete(c.id);
      if(cid(c.id)===c.id&&!ITEMS.some(x=>x!==old&&cid(x.id)===c.id)){delete ticks[c.id];mastered.delete(c.id);missed.delete(c.id)}}}
  else{const it=cardItem(c);if(old)Object.assign(old,it);else{MINE.items.push(it);ITEMS.push(it);BYID.set(it.id,it)}}
  rebuildCanon();persistCards();updCounts();buildScope();SDD.label();save();
  if(fromCloud&&typeof mode!=='undefined'&&mode==='add'&&!document.activeElement.closest?.('.cform'))AddCard();
}
let editingCard=null,delAsk=null,cardMsg='';
let SAMPLE=null;
const AI_ERR={not_granted:'AI auto-fill was not allowed for this page, so please type the fields yourself.',sampling_disabled:'AI is not available on this account.',rate_limited:'Too many AI requests just now. Wait a moment and try again.',invalid_json:'The AI reply could not be read. Please try once more.',session_expired:'Please sign in again, then try once more.',refused:'The AI could not fill this word. Please type the fields yourself.'};
function AddCard(){
  keyHandler=null;
  const ed=editingCard!=null?MYCARDS.find(c=>c.id===editingCard&&!c.del):null; if(!ed)editingCard=null;
  const v=ed||{pos:'',w:'',ipa:'',m:'',vi:'',syn:'',ex:'',em:''};
  const POS=[['','—'],['n','noun (n)'],['v','verb (v)'],['adj','adjective (adj)'],['adv','adverb (adv)'],['phr v','phrasal verb (phr v)'],['phr','phrase / idiom']];
  const mine=MYCARDS.filter(c=>!c.del).slice().reverse();
  $('#panel').innerHTML=`<div class="card"><h2 style="margin-top:0">${ed?'Edit card':'Create a new card'}</h2>
    <p class="clue" style="margin:0 0 6px">Your cards go into <b>My Cards</b>. They work in Flashcards, Exercise, Read and the Dashboard, and count ticks like every other word.</p>
    <form class="cform" id="cf" autocomplete="off">
      <div class="g2"><div><label for="cw">Word or phrase *</label><input id="cw" required value="${escH(v.w)}" placeholder="e.g. fleet"></div>
      <div><label for="cpos">Part of speech</label><select id="cpos">${POS.map(([a,b])=>`<option value="${a}"${a===(v.pos||'')?' selected':''}>${b}</option>`).join('')}</select></div></div>
      <div class="row" style="margin-top:8px;align-items:center">
        <button type="button" class="btn" id="cai">✨ Generate by AI</button>
        <span class="pr" style="margin:0">Type a word above, then click to auto-fill all fields below.</span>
      </div>
      <label for="cipa">Pronunciation <small>(optional, e.g. /fliːt/)</small></label><input id="cipa" value="${escH(v.ipa||'')}">
      <label for="cm">Meaning in English *</label><textarea id="cm" required placeholder="a group of vehicles owned by one company">${escH(v.m||'')}</textarea>
      <label for="cvi">Vietnamese meaning</label><input id="cvi" value="${escH(v.vi||'')}" placeholder="đội xe">
      <label for="csyn">Synonym <small>(optional)</small></label><input id="csyn" value="${escH(v.syn||'')}">
      <label for="cex">Example sentence <small>(optional · write the word in it and it becomes the blank in Fill in Blank. For another form, put it in [brackets]: She [ran] home.)</small></label><textarea id="cex">${escH(v.ex||'')}</textarea>
      <label for="cem">Picture <small>(optional · paste one or a few emoji, e.g. 🚕🚕🚕)</small></label><input id="cem" value="${escH(v.em||'')}">
      <div class="row"><button class="btn" id="csave">${ed?'Save changes':'Save card'}</button>${ed?'<button type="button" class="btn ghost" id="ccancel">Cancel</button>':''}</div>
      <div class="cmsg ${cardMsg.startsWith('!')?'err':'ok'}" id="cmsg" role="status">${escH(cardMsg.replace(/^!/,''))}</div>
      <details style="margin-top:12px;font-size:13px;color:var(--muted)">
        <summary style="cursor:pointer;font-weight:700;color:var(--accent)">⚙️ Optional: Gemini API Key (for idioms &amp; custom AI examples)</summary>
        <div style="margin-top:8px;display:grid;gap:6px">
          <span>Works automatically without a key using free dictionary &amp; translation services. Add a free Google AI Studio key here if you want full Gemini AI generation for idioms and phrases.</span>
          <div class="typein"><input type="password" id="gemKeyIn" placeholder="Paste Gemini API key (saved on this device only)" autocomplete="off"><button type="button" class="btn ghost sm-btn" id="gemKeySave">Save key</button></div>
        </div>
      </details>
    </form></div>
    <div class="card" style="margin-top:16px"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><h3 style="margin:0">My cards (${mine.length})</h3>${mine.length?'<div class="row" style="margin:0"><button class="btn" id="cprac">Practise my cards</button></div>':''}</div>
    ${mine.length?`<div class="mylist">${mine.map(c=>{const it=BYID.get(c.id)||cardItem(c);return `<div class="myrow"><div class="em">${it.img||'📝'}</div><div class="mw"><b>${escH(c.w)}</b><span>${escH(it.m)}</span></div><span class="pr">${tk(c.id)}/${TICK_MAX}</span>
      <button class="btn ghost" data-ed="${c.id}">Edit</button>${delAsk===c.id?`<button class="btn" data-del2="${c.id}">Yes, delete</button><button class="btn ghost" data-dno="1">No</button>`:`<button class="btn ghost" data-del="${c.id}">Delete</button>`}</div>`}).join('')}</div>`:'<p class="clue">No cards yet. Fill in the form above to make your first one.</p>'}</div>`;
  cardMsg='';
  const f=$('#cf');
  const GEM_KEY='dw_gemini_key';
  const getGemKey=()=>{try{return localStorage.getItem(GEM_KEY)||''}catch(e){return''}};
  const gemIn=$('#gemKeyIn'), gemSave=$('#gemKeySave');
  if(gemIn) gemIn.value=getGemKey();
  if(gemSave) gemSave.onclick=()=>{
    const k=(gemIn&&gemIn.value||'').trim();
    try{if(k)localStorage.setItem(GEM_KEY,k);else localStorage.removeItem(GEM_KEY);}catch(e){}
    const el=$('#cmsg'); if(el){el.className='cmsg ok';el.textContent=k?'Gemini API key saved on this device.':'Gemini API key cleared (using built-in free auto-fill).';}
  };
  const aiBtn=$('#cai');
  const fetchJsonT=async(url,opts,ms=8000)=>{
    const ctrl=typeof AbortController!=='undefined'?new AbortController():null;
    const t=ctrl?setTimeout(()=>ctrl.abort(),ms):null;
    try{const r=await fetch(url,{...(opts||{}),signal:ctrl?ctrl.signal:undefined});if(!r.ok)throw new Error('HTTP '+r.status);return await r.json();}
    finally{if(t)clearTimeout(t);}
  };
  const pickEmoji=(w,m,pos)=>{
    const txt=(w+' '+m).toLowerCase();
    const rules=[
      [/money|price|cost|budget|profit|pay|bank|econom|financ|market|tax|invest|sale|wealth/, '💰'],
      [/speak|talk|say|word|language|speech|discuss|argu|convers|voice|tell|phrase|term/, '💬'],
      [/book|read|study|learn|school|exam|educat|research|knowledge|theor|write|essay/, '📖'],
      [/work|office|job|career|business|compan|manag|team|lead|meeting|employ|project/, '💼'],
      [/car|bus|train|plane|ship|travel|trip|road|drive|flight|vehicle|fleet|move|journey/, '🚗'],
      [/time|clock|hour|day|year|schedule|fast|quick|slow|delay|wait|period|future|past/, '⏱️'],
      [/food|eat|drink|cook|meal|taste|hungry|diet|restaurant|fruit|coffee/, '🍽️'],
      [/health|medic|doctor|sick|pain|hospital|body|mind|sleep|stress|exercise|mental/, '🩺'],
      [/law|legal|rule|court|crime|polic|right|govern|policy|contract|ban|forbid/, '⚖️'],
      [/happy|joy|love|smile|laugh|celebrat|cheer|delight|glad|pleasant|fun/, '😊'],
      [/sad|angry|fear|worry|anxious|cry|hurt|danger|risk|threat|war|fight|conflict/, '⚠️'],
      [/tree|plant|nature|water|sea|river|earth|climate|weather|animal|bird|environment/, '🌿'],
      [/tech|computer|data|digital|internet|phone|code|software|machine|robot|ai/, '💻'],
      [/house|home|room|build|city|street|place|space|door|wall/, '🏠'],
      [/idea|think|plan|smart|clever|creative|solve|goal|target|success|win|achieve/, '💡'],
      [/people|person|friend|family|group|social|crowd|community|public|human/, '👥']
    ];
    for(const [re,em] of rules) if(re.test(txt)) return em;
    return pos==='v'?'⚡':pos==='adj'?'✨':'📝';
  };
  const mapPos=p=>{
    const x=String(p||'').toLowerCase();
    if(x.includes('noun'))return 'n';
    if(x.includes('verb'))return 'v';
    if(x.includes('adjective')||x==='adj')return 'adj';
    if(x.includes('adverb')||x==='adv')return 'adv';
    return '';
  };
  if(aiBtn)aiBtn.onclick=async()=>{
    const msg=(t,c)=>{const el=$('#cmsg');el.className='cmsg '+c;el.textContent=t};
    const w=$('#cw').value.trim(); if(!w){msg('Type the word or phrase first.','err');$('#cw').focus();return}
    const ids={pos:'cpos',ipa:'cipa',m:'cm',vi:'cvi',syn:'csyn',ex:'cex',em:'cem'};
    const empty=Object.keys(ids).filter(k=>!$('#'+ids[k]).value.trim());
    if(!empty.length){msg('All fields are already filled. Clear any field you want to regenerate.','ok');return}
    aiBtn.disabled=true;aiBtn.textContent='✨ Generating…';msg('Generating details for “'+w+'”…','ok');
    const applyResult=(d)=>{
      const put=(k,val)=>{const el=$('#'+ids[k]);if(!el||el.value.trim()||val==null||String(val).trim()==='')return false;
        if(k==='pos'&&![...el.options].some(o=>o.value===String(val)))return false;
        el.value=String(val).trim();el.style.background='var(--accent-soft)';return true};
      return empty.filter(k=>put(k,d[k]));
    };
    try{
      let d={};
      // 1) If user saved a Gemini API key, use Gemini 2.5 Flash for full IELTS/MBA card generation
      const gKey=getGemKey();
      if(gKey){
        const known=Object.keys(ids).filter(k=>$('#'+ids[k]).value.trim()).map(k=>k+': '+$('#'+ids[k]).value.trim()).join('\n');
        const prompt=`You are helping an English learner in Vietnam (IELTS / MBA level) build a vocabulary flashcard.
Word or phrase: "${w}"
${known?'Fields already filled (keep consistent):\n'+known+'\n':''}
Return ONLY a JSON object with exact keys:
{"pos": one of "n","v","adj","adv","phr v","phr",
 "ipa": IPA with slashes e.g. "/fliːt/",
 "m": short clear English definition without using the word itself or a POS prefix,
 "vi": short natural Vietnamese meaning (2-8 words),
 "syn": 1-3 English synonyms separated by commas,
 "ex": ONE natural example sentence containing "${w}" (if inflected, wrap the changed form in [square brackets] like She [ran] home),
 "em": 1-2 emoji depicting the meaning}`;
        try{
          const resp=await fetchJsonT('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key='+encodeURIComponent(gKey),{
            method:'POST',headers:{'Content-Type':'application/json'},
            body:JSON.stringify({contents:[{parts:[{text:prompt}]}],generationConfig:{responseMimeType:'application/json',temperature:0.3}})
          },12000);
          const raw=resp&&resp.candidates&&resp.candidates[0]&&resp.candidates[0].content&&resp.candidates[0].content.parts&&resp.candidates[0].content.parts[0]&&resp.candidates[0].content.parts[0].text;
          if(raw){
            const cleaned=raw.replace(/^```json\s*|```$/g,'').trim();
            d=JSON.parse(cleaned)||{};
          }
        }catch(ge){console.warn('Gemini key fallback:',ge);}
      }
      // 2) Check built-in VocabStories library for exact match
      if(!d.m){
        const local=ITEMS.find(x=>WKEY(x.w)===WKEY(w));
        if(local){
          const pm=String(local.m||'').match(/^\(([^)]+)\)\s*(.*)$/);
          d={
            pos:d.pos||(pm&&['n','v','adj','adv','phr v','phr'].includes(pm[1])?pm[1]:''),
            ipa:d.ipa||local.ipa||'',
            m:d.m||(pm?pm[2]:local.m)||'',
            vi:d.vi||local.vi||'',
            syn:d.syn||(local.syn&&local.syn!=='–'?local.syn:''),
            ex:d.ex||(local.rs?local.rs.replace('____',local.ra||w):''),
            em:d.em||pickEmoji(w,local.m||'',pm?pm[1]:'')
          };
        }
      }
      // 3) Free public Dictionary + Datamuse + MyMemory Translation APIs (no API key needed)
      const needAny=empty.some(k=>!d[k]);
      if(needAny){
        const isPhrase=w.includes(' ');
        const [dictRes,viRes,synRes]=await Promise.all([
          fetchJsonT('https://api.dictionaryapi.dev/api/v2/entries/en/'+encodeURIComponent(w)).catch(()=>null),
          fetchJsonT('https://api.mymemory.translated.net/get?q='+encodeURIComponent(w)+'&langpair=en|vi').catch(()=>null),
          fetchJsonT('https://api.datamuse.com/words?ml='+encodeURIComponent(w)+'&max=6').catch(()=>null)
        ]);
        if(Array.isArray(dictRes)&&dictRes[0]){
          const entry=dictRes[0];
          const phon=entry.phonetic||(entry.phonetics||[]).map(x=>x.text).find(Boolean)||'';
          if(!d.ipa&&phon) d.ipa=phon.startsWith('/')?phon:'/'+phon.replace(/^\/|\/$/g,'')+'/';
          const meanings=entry.meanings||[];
          const curPos=$('#cpos').value;
          const mObj=(curPos&&meanings.find(x=>mapPos(x.partOfSpeech)===curPos))||meanings[0];
          if(mObj){
            if(!d.pos) d.pos=mapPos(mObj.partOfSpeech)||(isPhrase?'phr':'');
            const defs=mObj.definitions||[];
            const defWithEx=defs.find(x=>x.example)||defs[0];
            if(!d.m&&defs[0]&&defs[0].definition) d.m=defs[0].definition.replace(/\.$/,'');
            const syns=[...(mObj.synonyms||[]),...defs.flatMap(x=>x.synonyms||[])].filter(x=>x&&x.toLowerCase()!==w.toLowerCase());
            if(!d.syn&&syns.length) d.syn=[...new Set(syns)].slice(0,3).join(', ');
            if(!d.ex&&defWithEx&&defWithEx.example){
              const exRaw=defWithEx.example;
              const probe=cardItem({id:0,w,m:d.m||'',ex:exRaw});
              if(!/^The word that means/.test(probe.s)) d.ex=exRaw;
            }
          }
        }
        if(!d.pos&&isPhrase) d.pos='phr';
        if(!d.vi&&viRes&&viRes.responseData&&viRes.responseData.translatedText){
          const tr=String(viRes.responseData.translatedText).trim();
          if(tr&&tr.toLowerCase()!==w.toLowerCase()&&!/MYMEMORY WARNING/i.test(tr)) d.vi=tr.toLowerCase();
        }
        if(!d.syn&&Array.isArray(synRes)&&synRes.length){
          const sy=synRes.map(x=>x.word).filter(x=>x&&x.toLowerCase()!==w.toLowerCase()).slice(0,3);
          if(sy.length) d.syn=sy.join(', ');
        }
        if(!d.m&&d.vi){
          const enBack=await fetchJsonT('https://api.mymemory.translated.net/get?q='+encodeURIComponent(d.vi)+'&langpair=vi|en').catch(()=>null);
          if(enBack&&enBack.responseData&&enBack.responseData.translatedText){
            const bt=String(enBack.responseData.translatedText).trim();
            if(bt&&bt.toLowerCase()!==w.toLowerCase()) d.m=bt;
          }
        }
        if(!d.ex&&(d.m||d.vi)){
          const pVal=d.pos||$('#cpos').value;
          if(pVal==='v') d.ex=`In daily conversation, people often use [${w}] to express this action.`;
          else if(pVal==='adj') d.ex=`The presentation was remarkably [${w}] and easy to follow.`;
          else if(pVal==='adv') d.ex=`She handled the situation [${w}] despite the tight deadline.`;
          else d.ex=`Understanding the term [${w}] is very useful in academic and workplace English.`;
        }
        if(!d.em) d.em=pickEmoji(w,d.m||'',d.pos||$('#cpos').value);
      }
      const got=applyResult(d);
      msg(got.length?'Auto-filled '+got.length+' field'+(got.length>1?'s':'')+'. Review them, then click Save card.':'Could not find details for “'+w+'”. Try checking the spelling or fill them manually.','ok');
    }catch(e){msg('Could not auto-fill right now. Please check your connection or fill the fields manually.','err')}
    finally{aiBtn.disabled=false;aiBtn.textContent='✨ Generate by AI'}
  };
  f.onsubmit=e=>{e.preventDefault();
    const w=$('#cw').value.trim(),m=$('#cm').value.trim(),ex=$('#cex').value.trim();
    const err=t=>{const el=$('#cmsg');el.className='cmsg err';el.textContent=t};
    if(!w)return err('Please type the word.'); if(!m)return err('Please add the English meaning.');
    const probe=cardItem({id:0,w,m,ex});
    if(ex&&/^The word that means/.test(probe.s))return err('The sentence should contain the word. If it appears in another form, put that form in [brackets], like: She [ran] home.');
    const rec={id:ed?ed.id:Math.max(100000,...MYCARDS.map(c=>c.id))+1,w,pos:$('#cpos').value,ipa:$('#cipa').value.trim(),m,vi:$('#cvi').value.trim(),syn:$('#csyn').value.trim(),ex,em:$('#cem').value.trim(),u:Date.now()};
    const dup=ITEMS.find(x=>x.id!==rec.id&&WKEY(x.w)===WKEY(w));
    putCard(rec); editingCard=null;
    cardMsg=`Saved “${w}”.`+(dup?` It is also in ${SBY[dup.st].title}, so the two share their ticks.`:''); AddCard();
    $('#cw').focus();
  };
  if($('#ccancel'))$('#ccancel').onclick=()=>{editingCard=null;AddCard()};
  if($('#cprac'))$('#cprac').onclick=()=>{sel.value='mine:all';store.set('scope',sel.value);start('cards')};
  document.querySelectorAll('[data-ed]').forEach(b=>b.onclick=()=>{editingCard=+b.dataset.ed;AddCard();$('#cw').scrollIntoView({block:'center'});$('#cw').focus()});
  document.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{delAsk=+b.dataset.del;AddCard()});
  document.querySelectorAll('[data-dno]').forEach(b=>b.onclick=()=>{delAsk=null;AddCard()});
  document.querySelectorAll('[data-del2]').forEach(b=>b.onclick=()=>{const c=MYCARDS.find(x=>x.id===+b.dataset.del2);delAsk=null;if(c){putCard({id:c.id,del:true,u:Date.now()})}if(editingCard===c.id)editingCard=null;if(sel.value.startsWith('mine'))sel.value='all';AddCard()});
}



// ---------- Website Enhancements: Story Library, Theme Toggle, Backup/Restore ----------
const STORY_CATS = {
  donut: {cat:'Office Comedy', color:'#e11d48', icon:'🍩'},
  retreat: {cat:'Office Comedy', color:'#e11d48', icon:'🏕️'},
  stapler: {cat:'Office Comedy', color:'#e11d48', icon:'📎'},
  cram: {cat:'Office Comedy', color:'#e11d48', icon:'📚'},
  kotler: {cat:'Marketing · Kotler', color:'#7c3aed', icon:'🛵'},
  kotler2: {cat:'Marketing · Kotler', color:'#7c3aed', icon:'📊'},
  kotler3: {cat:'Marketing · Kotler', color:'#7c3aed', icon:'🌏'},
  writing: {cat:'IELTS Writing', color:'#0284c7', icon:'✍️'},
  cam5: {cat:'Cambridge IELTS 5', color:'#059669', icon:'📘'},
  cam5t2: {cat:'Cambridge IELTS 5', color:'#059669', icon:'📗'},
  cam5t3: {cat:'Cambridge IELTS 5', color:'#059669', icon:'📙'},
  cam5t4: {cat:'Cambridge IELTS 5', color:'#059669', icon:'📕'},
  'listening-q12027': {cat:'IELTS Q1/2027', color:'#d97706', icon:'🎧'},
  'reading-q12027': {cat:'IELTS Q1/2027', color:'#d97706', icon:'📰'},
  mine: {cat:'My Cards', color:'#be185d', icon:'⭐'}
};
let libCat = 'All';
const expandedLibParts = new Set();

function Library(){
  keyHandler=null;
  const all = tickStats(UNIQ);
  const visibleStories = STORIES.filter(S => S.id !== 'mine' || S.items.length > 0);
  const cats = ['All', ...new Set(visibleStories.map(S => (STORY_CATS[S.id]||{cat:'Other'}).cat))];
  if(!cats.includes(libCat)) libCat = 'All';
  const filtered = libCat === 'All' ? visibleStories : visibleStories.filter(S => (STORY_CATS[S.id]||{cat:'Other'}).cat === libCat);
  const lastS = SBY[readStory] || visibleStories[0] || null;
  const ap = getActiveProfile();
  const storyCount = visibleStories.length;

  $('#panel').innerHTML = `
    <section class="hero-banner">
      <div class="hero-copy">
        <div class="hero-eyebrow">${esc(ap ? ap.avatar + ' ' + ap.name : 'VocabStories')} · ${storyCount} ${storyCount===1?'Story':'Stories'}</div>
        <h1>${UNIQ.length ? `Master <span class="hero-num">${UNIQ.length.toLocaleString()}</span> English words through stories that stick.` : `Welcome, <span class="hero-num">${esc(ap ? ap.name : 'Learner')}</span>!`}</h1>
        <p class="hero-sub">${UNIQ.length ? 'Read engaging stories and IELTS passages with illustrations, US/UK pronunciation, Vietnamese definitions, and 30-tick mastery tracking.' : 'Your personal library starts completely fresh. Upload your first Word or PDF story, or create custom flashcards to start tracking your mastery.'}</p>
        <div class="hero-actions">
          ${lastS ? `<button type="button" class="btn hero-btn" id="heroContinue">📖 Continue: ${esc(lastS.short || lastS.title)}</button>
          <button type="button" class="btn ghost" id="heroCards">🃏 Study Flashcards</button>
          <button type="button" class="btn ghost" id="heroQuiz">🎯 Quick Quiz</button>` : `<button type="button" class="btn hero-btn" id="heroUploadFirst">📄 Upload First Story (Word / PDF)</button>
          <button type="button" class="btn ghost" id="heroAddFirst">＋ Add First Card</button>`}
        </div>
      </div>
      <div class="hero-stats-card">
        <div class="hero-stat-head">
          <span>Overall Mastery</span>
          <b>${all.pct}%</b>
        </div>
        ${segBar(all)}
        <div class="hero-kpi-grid">
          <div><b>${all.done}</b><span>Remembered</span></div>
          <div><b>${all.started}</b><span>In Progress</span></div>
          <div><b>${missed.size}</b><span>Review Pile</span></div>
          <div><b>${all.sum}</b><span>Total Ticks</span></div>
        </div>
      </div>
    </section>

    <section class="lib-section">
      <div class="lib-head">
        <div>
          <h2>Story Library</h2>
          <p class="clue" style="margin:2px 0 0">Pick any story to read with tap-to-inspect vocabulary, flip flashcards, or launch exercises.</p>
        </div>
        <div class="lib-cats" role="tablist" aria-label="Filter stories by category">
          ${cats.map(c=>`<button type="button" class="chip${libCat===c?' on':''}" data-cat="${esc(c)}">${esc(c)}</button>`).join('')}
        </div>
      </div>

      ${filtered.length ? `<div class="story-grid">
        ${filtered.map(S => {
          const meta = STORY_CATS[S.id] || {cat:'Story', color:'#be185d', icon:'📖'};
          const st = tickStats(S.items);
          const hasParts = S.days.length > 1;
          const isOpen = hasParts && expandedLibParts.has(S.id);
          return `<article class="story-card" style="--cat-color:${meta.color}">
            <div class="sc-top">
              <span class="sc-cat"><span aria-hidden="true">${meta.icon}</span> ${esc(meta.cat)}</span>
              <div class="sc-top-right">
                <span class="sc-count">${S.items.length} words · ${S.days.length} ${esc((S.unit||'part').toLowerCase())}${S.days.length===1?'':'s'}</span>
                <button type="button" class="icon-del-btn" data-del-story="${esc(S.id)}" title="Delete ${esc(S.title)}" aria-label="Delete ${esc(S.title)}">🗑️</button>
              </div>
            </div>
            <h3 class="sc-title">${esc(S.title)}</h3>
            ${S.chapters?`<p class="sc-sub">${esc(S.chapters)}</p>`:'<p class="sc-sub">Personal vocabulary collection</p>'}
            <div class="sc-prog">
              ${segBar(st)}
              <div class="sc-prog-meta">
                <span><b>${st.done}</b>/${st.N} remembered</span>
                <span>${st.pct}%</span>
              </div>
            </div>
            <div class="sc-actions">
              <button type="button" class="btn sm-btn" data-open-story="${S.id}" data-open-mode="read">Read</button>
              <button type="button" class="btn ghost sm-btn" data-open-story="${S.id}" data-open-mode="cards">Flashcards</button>
              <button type="button" class="btn ghost sm-btn" data-open-story="${S.id}" data-open-mode="fill">Practice</button>
            </div>
            ${hasParts ? `<button type="button" class="sc-parts-toggle" data-toggle-parts="${esc(S.id)}" aria-expanded="${isOpen}"><span>Manage Parts (${S.days.length})</span><span aria-hidden="true">${isOpen ? '▴' : '▾'}</span></button>
            ${isOpen ? `<div class="sc-parts-drawer">${S.days.map((d, idx) => {
              const pCnt = S.items.filter(x => x.day === idx + 1).length;
              return `<div class="sc-part-row">
                <button type="button" class="sc-part-name" data-open-part="${esc(S.id)}:${idx+1}" title="Open ${esc(d)} in Read">${esc(d)}</button>
                <span class="sc-part-meta">${pCnt} word${pCnt===1?'':'s'}</span>
                <button type="button" class="icon-del-btn" data-del-part="${esc(S.id)}|${idx}" title="Delete ${esc(d)}" aria-label="Delete ${esc(d)}" style="width:26px;height:26px;font-size:13px">🗑️</button>
              </div>`;
            }).join('')}</div>` : ''}` : ''}
          </article>`;
        }).join('')}
      </div>` : `<div class="card prof-empty-card">
        <div class="prof-empty-icon" aria-hidden="true">📚</div>
        <h3 style="margin:0;font-family:var(--display);font-size:21px">No stories or cards yet</h3>
        <p class="clue" style="margin:0;max-width:46ch">Your profile starts completely empty and separate. Upload a Word (.docx) or PDF reading passage (yellow-highlighted words automatically become flashcards) or add your first custom card.</p>
        <div class="row" style="justify-content:center;margin-top:4px">
          <button type="button" class="btn" id="emptyLibUpload">📄 Upload Word / PDF Story</button>
          <button type="button" class="btn ghost" id="emptyLibCard">＋ Create First Card</button>
        </div>
      </div>`}
    </section>
  `;

  if($('#heroUploadFirst')) $('#heroUploadFirst').onclick = () => window.__openUploadDoc && window.__openUploadDoc('');
  if($('#heroAddFirst')) $('#heroAddFirst').onclick = () => start('add');
  if($('#emptyLibUpload')) $('#emptyLibUpload').onclick = () => window.__openUploadDoc && window.__openUploadDoc('');
  if($('#emptyLibCard')) $('#emptyLibCard').onclick = () => start('add');
  if($('#heroContinue') && lastS) $('#heroContinue').onclick = () => { sel.value = lastS.id + ':all'; store.set('scope', sel.value); start('read'); };
  if($('#heroCards')) $('#heroCards').onclick = () => start('cards');
  if($('#heroQuiz')) $('#heroQuiz').onclick = () => { exType = 'quiz'; store.set('exType', 'quiz'); start('fill'); };
  document.querySelectorAll('.lib-cats [data-cat]').forEach(b => b.onclick = () => { libCat = b.dataset.cat; Library(); });
  document.querySelectorAll('[data-open-story]').forEach(b => b.onclick = () => {
    const sid = b.dataset.openStory, m = b.dataset.openMode;
    readStory = sid; store.set('readStory', sid);
    sel.value = sid + ':all'; store.set('scope', sel.value);
    start(m);
    window.scrollTo({top:0, behavior:'smooth'});
  });
  document.querySelectorAll('[data-del-story]').forEach(b => b.onclick = (e) => {
    e.stopPropagation();
    window.__confirmDeleteStory && window.__confirmDeleteStory(b.dataset.delStory);
  });
  document.querySelectorAll('[data-toggle-parts]').forEach(b => b.onclick = (e) => {
    e.stopPropagation();
    const sid = b.dataset.toggleParts;
    if(expandedLibParts.has(sid)) expandedLibParts.delete(sid); else expandedLibParts.add(sid);
    Library();
  });
  document.querySelectorAll('[data-open-part]').forEach(b => b.onclick = (e) => {
    e.stopPropagation();
    const [sid, day] = b.dataset.openPart.split(':');
    readStory = sid; store.set('readStory', sid);
    sel.value = sid + ':' + day; store.set('scope', sel.value);
    start('read');
    window.scrollTo({top:0, behavior:'smooth'});
  });
  document.querySelectorAll('[data-del-part]').forEach(b => b.onclick = (e) => {
    e.stopPropagation();
    const [sid, idx] = b.dataset.delPart.split('|');
    window.__confirmDeletePart && window.__confirmDeletePart(sid, +idx);
  });
}

// Theme toggle
(function initTheme(){
  const btn = $('#themeToggle');
  const apply = t => {
    document.documentElement.setAttribute('data-theme', t);
    if(btn){
      btn.setAttribute('aria-label', t==='dark' ? 'Switch to light mode' : 'Switch to dark mode');
      btn.textContent = t==='dark' ? '☀️' : '🌙';
    }
  };
  window.__applyProfileTheme = () => {
    let saved = store.get('theme', null);
    if(!saved) saved = (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
    apply(saved);
  };
  window.__applyProfileTheme();
  if(btn) btn.onclick = () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    store.set('theme', next);
    apply(next);
  };
})();

// Typing Sound Toggle (On / Off) using extracted keystrokes from uploaded audio
(function initTypingSound(){
  const btn = $('#typeSoundToggle'), label = $('#typeSoundLabel');
  if(!btn) return;
  const CLIPS = ["SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjU5LjI3LjEwMAAAAAAAAAAAAAAA//tQwAAAAAAAAAAAAAAAAAAAAAAASW5mbwAAAA8AAAAGAAAFtQBISEhISEhISEhISEhISEhIbW1tbW1tbW1tbW1tbW1tbW2SkpKSkpKSkpKSkpKSkpKStra2tra2tra2tra2tra2trbb29vb29vb29vb29vb29vb2/////////////////////8AAAAATGF2YzU5LjM3AAAAAAAAAAAAAAAAJATxAAAAAAAABbUjXEa5AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/7UMQAAAnkgyIUl4ABeRquNx6gAv7nOc9UFbagUBAMMWKzoZJWeycNBUH+EcByC4GRBOcnaFrgeshaFwj8JwThGH+JoOBUN6vV88B4r2fdKU/o/fgQEHcTxP7///////rD5c/qpIiQAAAASEhGMxYAAoIqrDP072IQZZkH6ZhyHA1M004FMAuKoung1heCwAOECPTckEWPyckNNXwvCRkMXp8kFs997Go/7khjGGNofNN/sfUfk48DEVd+OBPRCuXAioIiQAAAApMAKcW9Mlb/+1LEBoEL0NFFvPWAAXQbZyj2DkkWJSqw9TRSxPUoxKJSKklA/gwA+MR8BCJbwdFQGQTTAdxOZKqRzRp7YVlu9ra4trWtq+9qLaSdFxXf/fDnyw5t/rqu2u2mqIbNlfU03LPOppmlpQAUrQDmJ+chejqPImyheHyxFsLccwkzMjDySjKU8hNVwBuGAIQAIHR0JZHDpc8/E4ppGZmn3khuevoTZp04xw0/y9Xth/sUzBMGoUiAE4JEKpk4XyHrmkF/+fnKJgAAAWgM0nxnGsvHGv/7UsQGgYvUxy8nmHYBUhPlYPYOiBCrYDhRpno8sh/gwj0SJqNxtk6EfLoUIuZ1IEbwllsmSlrAUU6Q82nNIETorvkpt07ByzAYq0vJUK+v9Y/y8t3MEAg+4UDh4FVrYj0+z////0gwIVgLEsz8PMySXJ4/1yaSpViGIJCSugC3BIySFeAdjGEWDeLadJkjpIKEYkk8/WMrytAutdNZXheyhgolKR60EtZhVL0KOoqsgDoxLZIsL3wk2STVCEAAASEcIHWjbLmePO+stk7OXZeS//tSxAqBDCTJJywkdEFzEyRY9hqAXu/WhENLyXwQAZuycqiQ8TdXeiSgKoI49Q8JARkkTJ49Ba6+JGZO2XBqdzdLqx5mTQ8ipyuRSl9y84LJoKGg2CR1xE9+zq0Ud///9BABCIO0Iyjyfp45CFPmI8EKYkcp1zHRKgRhHiME0N9YAagcqHmCdJtESCw9PGxj8g7kjwsybKZvL/6rz3zUPtnBmbMNk0S26MOCRc8gqDojSw7T0X7a/d+kY//LVBwi/0wYu06W5WqGebFlSl+P+VH/+1LECYMLxIUcDDxpwOmII0jDMGiJ46iXDeCaLYS0BGRJUg30OSjK+OpOsRpODcnnK13HNtVDK2SmjC9lqhhSnRWeOhpqyIoDrBEp4oPCbhE8WhpXGPb757+tyx3xTfUXQ3gWAcfGVzOMRUDJFErkjCYmIgmpKMnjkpgRNTpUGsqASJUBA1JHQ6VKu8sn69Xu+/1/zsiW/R/hqgARoKlEbD2WUMCcZlYKCBg0NYahgdSxyNQwjBMyCwuZ7AELRfULCtICFxUV+oXT/8Vb//4VFv/7UsQbA8gASOBEjGRAAAA0gAAABBZBrgUVJP8VZa9MQU1FMy4xMDCqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq", "SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjU5LjI3LjEwMAAAAAAAAAAAAAAA//tQwAAAAAAAAAAAAAAAAAAAAAAASW5mbwAAAA8AAAAGAAAFtQBISEhISEhISEhISEhISEhIbW1tbW1tbW1tbW1tbW1tbW2SkpKSkpKSkpKSkpKSkpKStra2tra2tra2tra2tra2trbb29vb29vb29vb29vb29vb2/////////////////////8AAAAATGF2YzU5LjM3AAAAAAAAAAAAAAAAJATxAAAAAAAABbXpx4PkAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/7UMQAAAp4gx4U94ABdZDsJxmAAPSlNQ38dgNNVsCgil/FvLGiAU4N8l7MXwTQQw4CfgGgGAsC7IOPWS9bTg9ZC1W2FsIIQhGH+GoFwRjGaZpqOdgOtRzwHkTN8P458QBgSHP2l31wf64wAAAAw888AsSLhVQ2LBMHsD6HxwBwKABmlqActnBLi41UkwEhAAtpDFgtWmyZIoOxN13RnrtnH/9lkOWLf6ppVjV///8KenzlmFm3wQMoCQNLO8HygYP4i/KfyyoC1AAAAEt3ANz/+1LEBIELoM9BvPQAAW2XpmWHjTBWiziAk4ElJ49TKKEmJMhRBi9HsXY6gkUWEIGwfOHIeSLECwchWXZCkIu7qFZr4OHqUwxrtVW+GuVqdmhVW+/6t+J7/6jpijdoV50GkUmg0pq1IW4JkArwgovcIRNKdpysYIdZyTxVpunKaEhgHMfShMtEoBXBDi6FAEdcLNEM/nrkwSqmKzYCCrw9g2oMY4CXReBztlOxhTa34FuWpdDCohGABp1w8s7XEpESqFaNNQIeszNAJBJbEo9FJf/7UsQGAAuE1SgsJHSBYxNk5YeM+D65YzI2xNzkD7SxvEzGHOtA6vWRMyYWgJTsQ2a9eE7IcQHyAVkLkoSbMpffNZnHD7jqAhvJEYrdQiLmuJ6ZUrmc9ihQyzJcVyab/v/7+//0BMoAAJAYh1C97EHcgB8YwrUIThysp5mi9T6MRCGi7ULE5Asj/GYOAbq6rAZWZnVr4WPd1WHYpQYWh1Tbkzhul2O5sKFhYREEOE8reIrDBY8GF2er/7fyfD4GbAAFoQQQ7gJs4ifm6eyl3FSp//tSxAmACrCJJyeYdEGalqOVh5j41qovmlM/Wi5HMnY5xEyMg2UoZxOSVMRAynAzk7XuQ8k1cvaRoKJ+kW1Ek61rQC1giaxzVnJg2q6c9Tlf2fskaamekIAYsyB9o0UaaY8TZWbktRBcm2IrXx/oSkIhORJCkKOOhQlQYpCUNUITC+xOMifZTwavZ7l0NnSL/th6TbiXN7I6+5GRbtuM2z513uTlEohaGWXCXCMLIsXQT62nuca0NNpsyUGJ5dUAGgAWmtsKGplQmdDlsD3bzKP/+1LECQAKnHEhLDDFwTmI4YDzJFAgiLdATL1S2BXrodEc1AajHEKZxAKSZySb4S2JqDXynZEtwbEpBsPHxGwvqLiZQ3ERuW0O9YomwkvGBVkjoh3q1urcSJBEpQkwKEoywWNYmCJLGJCZInx9kKoBjZmSbJE8OA0BQ6RWGQ0elQE9hYkOPQVgqGisqGhQChqVEtquHSv1A0WHldYbU+WtDvJS3/1FVQAFJEcWQBRUUND2Cos9mh4qKknoBkUFvU2LkXVCqTISF2UhIV4oh6xUWP/7UsQVA8hUANsAhGcAAAA0gAAABNPWKNQaCrf6hUzFhdkyLCv9YtrFG4q3WKJMQU1FMy4xMDCqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq", "SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjU5LjI3LjEwMAAAAAAAAAAAAAAA//tQwAAAAAAAAAAAAAAAAAAAAAAASW5mbwAAAA8AAAAGAAAFtQBISEhISEhISEhISEhISEhIbW1tbW1tbW1tbW1tbW1tbW2SkpKSkpKSkpKSkpKSkpKStra2tra2tra2tra2tra2trbb29vb29vb29vb29vb29vb2/////////////////////8AAAAATGF2YzU5LjM3AAAAAAAAAAAAAAAAJATxAAAAAAAABbVs3zCcAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/7UMQAAAnUgyQ0l4ABgxGs9xjwAAQhnmjRo26RyIBQwRgHE5Qg5CzrjH4LYIYXgn4CwBgLAvkHE3FzR5+BHxDzjbC2E4LgqFOPQXB0xoezz016Upq7+Ph+/PggGBIcJ3EP8PxmuIgAAAAACIWiwWiAYSHwNcjDwEC+JZysEAKBwT/g9Ym883yWMQweg7ntvbnAS9D1Xd+hqG//oRE+KQmZirr//sjPe7JT5evfcHwQCINMDvLwfAhyEgaJf5zrWGv8uH3KAACMAZ0mYSRIouH/+1LEBYGL7Hk0fYeAAW4Upmaw8ABKGBRqXu0ismspsXKQWbsspyi7OB7RHBmjuA7C8p5qUTC9frUNweUpeEookaC1Ro98K5mxI+hWjWEoCiIOQaBprREDQFJmAuGfEQdqfRLPn/lQEVLB6Xg3OGgqRncOQSxOISyEO43jMYLlcvbE1o4Vg50WsqoW5WIglLgrsK8/obuJWa1p4s9oUsWvxvePrPxCxvWde9851rHtn2+vmEaC5WEwJjw2OUFgZDTdkVd109ZtLHo81rRbrdcBgP/7UsQGAAu8xXW49oARfpJo656wAKAKQO6uQfGIbCwDjjR7RE4W9UchPIYZSTLyR8+w3jmJFlMxfTXEuHsWDn+pk05SKxLCMQu1TMt3UibEqbFqDP9m+TyRNDIvHWf+ZAIc/+mKiZ3+BAhCK/RtgjKBOAm54oTW5IjTUFifI5nupgOgImrHEodUk1yqKNcokk2XlrdqJrf/DnOa1vJ01prp49rTWyQKug08XMLxqQaEYBCfaIix5brGrMYl1nYNHQa/1A0DQVUCEAAGep83RBSX//tSxAUAC2DdLywwpcFUGuX09I1gAibEU4DRFIQhgxHIOBMF6Nsdj4mlctFwxO3VRVLljGC0PcXc6VlScixYzXEXf85AFyFO6kOynXq2iKiOl6koPZKDJYLL96BwkNen76/6qKPrAMRJIAJSUTayzixGmVjWdBfnAgpJlGCJ4QAWERAYLERmJEWXHDKZgwLULH1k4e0uvVq7wEZT+g6qQ8mj9Nrf7cjLOH5V9mzwg8XGHKNHp/1o6v/X6gaYAWqqzeAyBdolDiXM5PTpSRy85Az/+1LECwAKBIcpJ7BrAWyQ4kj2DWCpMTA+iXnbZNH2xbm59ZlSAYLu1ZQw6nDeBSq1Vzi+VxIKHjozSeFEip0cFUD30d1F3spjNlFn9P20kQE0wVQdU8E5VC4qZSCbHktpCSSzUrA2Mj5cOQHi+AKOyVTYKMGFNgKATYYCP6pMxq1QCoCvs4CgNA1lVgrj3RKRLFct6zs9zxVxU8kkeU/XqiHK4lGA02FUiVUwAcCUtC9Dw1YqKCR8WYiKijVVCpmLC7P1ilHmgqz+FfFmf/WKf//7UsQTA8YUAOlAhGJAAAA0gAAABIuyMFmYr4t/+KiiTEFNRTMuMTAwqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq", "SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjU5LjI3LjEwMAAAAAAAAAAAAAAA//tQwAAAAAAAAAAAAAAAAAAAAAAASW5mbwAAAA8AAAAGAAAFtQBISEhISEhISEhISEhISEhIbW1tbW1tbW1tbW1tbW1tbW2SkpKSkpKSkpKSkpKSkpKStra2tra2tra2tra2tra2trbb29vb29vb29vb29vb29vb2/////////////////////8AAAAATGF2YzU5LjM3AAAAAAAAAAAAAAAAJATxAAAAAAAABbXB7gWlAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/7UMQAAAl83ywUYwABlhTsFx+AACCGXd7ZMABGHk09MIAMBgNNjCBBC/BAgQj2QQx7u9YnetEf+IjP/////f93+0R7IIZd3etetGe793etBCLIEME4fu5R3b///WH1+D8+AAEimIMU5W67O8Ti6hQ1ZEPwV9XViyPAVEGCxqJ8MoTEBj0Tmv5fxtIw/ksLgtykTcf7r5+pOS/rSnGp6am////p6ftvOm3UjX5f///93rC+cCriXwdD4EQlRVH5/uFDygp+neoDAAAADJQEcGj/+1LEBIELFLM9XPQAAWKOJeT2GoAPEnxpHMW8trxOlhJUhxMhMkOM5VHgRFhGzThHBWC0KKUGzZth42uVh5FTYu2sVWVmdjvbhsav6rs9V8JwaMOEgMhY21KZFAdM6WnT2pORSAsABQC5iHARjJNppMjTCok2rTNOlDDqKBSEtMg+lCYynDhIOb4312olUWweiHcygRNLI1uPqMFAyW74KAo0oAVGwSzKhcNUA09BVjmAEBrpGDorc4NG0/oqLkAAAGgh8qjX4/sNvKzJ+39dZv/7UsQJgQzYtS8sMHRBZZUlJPSOkOTuuIwNpEEy98IsWsRTZQ4CKKo1OlLn6Zayp0SUAkFigFac8QykVVx7jYkjQXCIGnkK7lvtiqanAaOTk4GAAYQDCOIDn24HTBp67Hvqp7z2Lfr0oJpASgDWF2LGSZ64oFYRcU+ldDO0cKNL6dAwTgJeUoxF4Kk/h8sxl1V42hIkyg4wVggHEbe8nUVSyFxkwYZcmZ9D+daZQ6RBwyhkLiwAAQM46q5zyv/////11QWUABgetFjQTqNclVo4//tSxAcADAipJxT3gAF7E2c3H4AAlcdR9qhAzGUr28y2BOF+PcoUuUSTMA6zkboumKE26ZYK85l9ZVc5aozO85rvdpa1zJGtn29fa+fG1/7/GbZguJli0caAnA6R0N//93V66bZdRcqNKNMhIOCWOMggAAACE4qqjODYiRGTnAAUNyENSrDXAtzEWo6plCQEi0jylNBLQVw6AQnyigs5xirZxX+nXNRSV3a2HzmNTP1MIOl9PW33W+fvHLDPCxRW8LBiS9IetlkZRSSDYu0ttED/+1LEBYAL0KlduYeAERUOJB+YgAAAAAeFBZua7fZqWZnWEMBmmNJWGA0diFPLTxEKs8xsA1AdTINJm3/xci7F7ZZN3e//pltL49VxzWbt1rbFtQ21qrrMGuZN/f+v2BqUas1HCAjJ/rDAyYk0pJeAkj4rA2EYdi8PxJMRJOASAkDYBURckVNhig5FYY4aOY7hmZmZqVVX+FFQFeFQVOlQVfDU7v/7P/94d7P/0bkAAFgU3NdCwsSAooLB4exD6Qmk6gVR606Gdd1vV/ijf//Z/f/7UsQRg8UYAP1AiGAAAAA0gAAABFGIjEi3oUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV", "SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjU5LjI3LjEwMAAAAAAAAAAAAAAA//tQwAAAAAAAAAAAAAAAAAAAAAAASW5mbwAAAA8AAAAGAAAFtQBISEhISEhISEhISEhISEhIbW1tbW1tbW1tbW1tbW1tbW2SkpKSkpKSkpKSkpKSkpKStra2tra2tra2tra2tra2trbb29vb29vb29vb29vb29vb2/////////////////////8AAAAATGF2YzU5LjM3AAAAAAAAAAAAAAAAJATxAAAAAAAABbXhPDJgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/7UMQAAAkEgyhUlIABihGrgzGQAAArWGTn4IGLQMLisEwTDZtQEw22ogQIMmgxdHIgBAMRBAMMWjFYrbIANht6BBk26Ro5+EIZNAwND/4Ib1+GP/y/2Q/8Mf//D+n0gNQJosDQI5gUSyOGoLZW873H1EgfuRqHo6mhXMSVCuhh8YUbvADixGWy9IhMRkheVDJXV/mPPYPasRuNxKeq7y3//8/LKTmH97VpQVd/HhqUQj/PeD/rLCynt/63/gJoqupYpGQnHHdsJCehIlyXFUn/+1LECAAMLPtdvPKAIX8Wp0mHmPismqJNDWVQvTmTzey4DBMgdKnRDiIdMHmGIRDCzoYPCws76mNmEhKKiRmSpbo9jFZEX7rQylL1Sa8pW6t0XWZRUQuhzxKy+QNUfPSpGO0epKHAAMlIXhGFp0JXTylLcjOIhCFOZhXgXg9o9UOasm4Wgmq5VNliZ5CczqN5ualSYaThMLPiVIRbTlfGhj/jAsx++5/9Xr/c3zNtvRBgLAHChcVZdWuGnHHaavO7Or2bP/RVt9zSQAESTkBVHv/7UsQFAAuw+0enpGkpbhDmsYYZWEDNQQgTkQgsI5TKDQqbXDoiJl540YGi12SFGD0YU0fgQ+YwILVhGzlf6vdDzlfPuS0Kf02B+7GW/UVZ0iQtmb/X++OrOG7O/Z+nDIAqJ/5SXJO10iFAAAAAVF9nYqZ2qVtIutGGmZMlk58wgmI5EapAVLIgcDU/OG3TqBRyPCItdCVIw/ue77r9/EPGG4rkSwmUbVcfBoVEJkUeSDBakbbs49FjaFBK1zFZfP7f/+sNAwAAKTItgNMDgnpi//tSxAaBC9i3LyekcoFVEKXk9I5Q5Iw4UOH0gorWLSnSkhVlUj1DxvzvmygpQRMAgfJTywapCeRSkH0FBhTcqntPsB4P3LtyVHBsd+1DeAwr02g2TKAAJKSt+5h2pLXE1RKjdqd0qBoAVpEQUgatAktQ5yHpOeCYtrkhL6fhyoZSAxJswE1HWVBt7ZARu+L2tq6k08i0MMfS9uyqSDgDCppSgWY4mguDM2I1NUFHhmUYwsx08zP1ctf//+kAJEwAAgwo5iZAsirQ1ND5bFaZLcn/+1LECoAKhG8ph6RuwUKOYwj2GHhoL0uScJqpuo2NBWZIR4q26gtVoUqCrKJNW626sZBQ0KB0qBXA1iIkaUWKtasY0LFhhZjlhIkmpXo+jd0f/pS0AjIkTUaQVyoJiiJJiSid87x0TnsOmySEoBTXSOydYTFbNUl5kjF086bjkc8kTr0yxIRBwRA1UdBoSkRNlan5WVd5WSLPTyX4aDshqnSUtnkR4t5aGUaKKU7IH2pOLQSIijA5E4uFyc9FME1VDuViSWu6Kqkq3asipEsaKf/7UsQWA8nUNOIHvMCIAAA0gAAABFf/LK///+ksz/RExLv7qlUGrV///////+1aS0/6Kqq3aVSaTEFNRTMuMTAwqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq", "SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjU5LjI3LjEwMAAAAAAAAAAAAAAA//tQwAAAAAAAAAAAAAAAAAAAAAAASW5mbwAAAA8AAAAGAAAFtQBISEhISEhISEhISEhISEhIbW1tbW1tbW1tbW1tbW1tbW2SkpKSkpKSkpKSkpKSkpKStra2tra2tra2tra2tra2trbb29vb29vb29vb29vb29vb2/////////////////////8AAAAATGF2YzU5LjM3AAAAAAAAAAAAAAAAJATxAAAAAAAABbXl4fq7AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/7UMQAAAmkiyIUN4ABghkvNx6AAkSu7u/oiIiEHZGst5c1cK4A6ByGGABAAwHIskrCPg5yTl0AWwT5xqQnBcFBVjQxkqr0PV7/cB/HgPIkrG/kT6vj4gPAwJAxKODH5d4P7VONslAAAJBuSC26gQNQki4AxJhRaViJUqlP00FQhJ0yIaLi5paDTwWA0FW18wPz7Wf/w8rhIFhb//MF3veZWf5v88yvSil2+P/88+CADeNCQdLW8oA3gghQNYlFv/+WegXwAAITlwajUD5cUqf/+1LEBoELxItHXPWAAXgaJuT0jsgr0uJks5uN6lOFWvVSzB+FY0JKompuH0dIwLB6H41KSSaoOtqNQ3One5bMXXzO51s/hIEQVgZBgDBQSmDoagEqDJ1l/K0rbqW7XJu8HSwl5siCQALUF2C+D6MtDlCe66UCrgqEoS8gpTwfJZgeqtyRp+lkdzwTslJpINVm4xqp6yEQGiJpNxxq8ohyPjOmzhhu8MMwkSRkTmUXbPZV4flfsyOj4ffFXJ7OeZktf0KN1QZQAAFsFIOMeZWtCP/7UsQGAQuUsTMnsHKBW5IlVPMOyFIXAZDFaH15S8KBieqmM5PjvSEEmw9iAIQTB8Th0OfMmT5e7dapWd7RkFpBREGa34wOAKbUpzhlP64iBnByCKQqGWuEqdMQnEtap7X0////ScBgcYhJDBtSmgqESllScz5Io0fqQS9EOIOTg4iDnGJEHUBhTwpZaE3O9I7ZzpV4XXCgo05klpHv15TvrgxoC+FRHBjiFDSBBgTdXGlx86VJj9KK9Poh5QI40wASinGkbpwnAQw3y7lE10HE//tSxAoAC5DHMaewZ8F1EGShh4z4UQoVBcO7JMQki87E4wYA8RR6LZIHpUzF9bV4qNTowuq6kS0zqN9MZiG13/jlnIaPVEFUJTZcUDaEnUn3grSmvL3NQfW3/T/+sFoAAIbsDRCFcZgRpzS4SnjcTDNHL82LCvs9VaEHSnS4FPYn7IgRHBGSmfPW1juhjQU4kQTuJDRYYIFSGBrdxIMwYadYIlqAbAC6DiHgs1bhQUT/r0/X+rXVFlu1qQCWACggYdZAjzRFJno5CgKWVyUfTkT/+1LECwALGH8jB7DHwQoMI8jxmOCEEySmRm6YioCQagBlQGz0BhGW1605KSAkgOQVU8x9kjc4l8fliNAKkQKVF0GDCA0sQuWWNx40jQx698tlvd6PW7+gGm9N0W0sMKE+fPgJWPqgKl7MUS00iWAQCiwMAgqoSeZau+ycPh0s8kHRMBXFqg7UerOiINRLJ9/9X6wVR/63Z3+IlQCBhIg9BNW5JxZAcARSaJpiaJIuHYq1HLniYKgsMD5KtNkKhg0KiMBeLgJo+tjvAoMiQCsAQv/7UsQbA8ksVOwjGSXAAAA0gAAABO7+0BEh/7AE1//Wx3wKSf/+00KqTEFNRTMuMTAwqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq"];
  let enabled = store.get('type_sound', 'off') === 'on';
  window.__applyProfileSound = () => { enabled = store.get('type_sound', 'off') === 'on'; updateUI(); };
  let ctx = null, buffers = [], loading = false, lastPlay = 0;

  const updateUI = () => {
    btn.setAttribute('aria-pressed', enabled ? 'true' : 'false');
    btn.classList.toggle('on', enabled);
    if(label) label.textContent = enabled ? 'On' : 'Off';
    btn.title = enabled ? 'Typing sound: On (click to turn Off)' : 'Typing sound: Off (click to turn On)';
  };

  const ensureAudio = async () => {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if(!AC) return null;
      if(!ctx) ctx = new AC();
      if(ctx.state === 'suspended') await ctx.resume();
      if(!buffers.length && !loading) {
        loading = true;
        const decoded = [];
        for(const b64 of CLIPS) {
          try {
            const bin = atob(b64);
            const arr = new Uint8Array(bin.length);
            for(let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
            const buf = await ctx.decodeAudioData(arr.buffer.slice(0));
            decoded.push(buf);
          } catch(e) {}
        }
        buffers = decoded;
        loading = false;
      }
      return ctx;
    } catch(e) { return null; }
  };

  const playKey = () => {
    if(!enabled) return;
    const now = performance.now();
    if(now - lastPlay < 38) return;
    lastPlay = now;
    if(!ctx || !buffers.length) {
      ensureAudio().then(() => {
        if(ctx && buffers.length) triggerBuffer();
      });
      return;
    }
    if(ctx.state === 'suspended') ctx.resume().catch(() => {});
    triggerBuffer();
  };

  const triggerBuffer = () => {
    try {
      const buf = buffers[Math.floor(Math.random() * buffers.length)];
      const src = ctx.createBufferSource();
      const gain = ctx.createGain();
      src.buffer = buf;
      src.playbackRate.value = 0.96 + Math.random() * 0.08;
      gain.gain.value = 0.85;
      src.connect(gain);
      gain.connect(ctx.destination);
      src.start(0);
    } catch(e) {}
  };

  btn.onclick = async () => {
    enabled = !enabled;
    store.set('type_sound', enabled ? 'on' : 'off');
    updateUI();
    if(enabled) {
      await ensureAudio();
      lastPlay = 0;
      playKey();
    }
  };

  document.addEventListener('keydown', e => {
    if(!enabled) return;
    if(e.ctrlKey || e.metaKey || e.altKey) return;
    const el = e.target;
    const tag = el && el.tagName;
    if(tag !== 'TEXTAREA' && !(tag === 'INPUT' && !['checkbox','radio','file','button','submit','range'].includes((el.type||'').toLowerCase()))) return;
    if(['Shift','Control','Alt','Meta','CapsLock','Tab','Escape','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)) return;
    playKey();
  }, true);

  // Mobile / virtual keyboard fallback (when keydown reports Unidentified)
  document.addEventListener('input', e => {
    if(!enabled) return;
    const t = e.target && e.target.tagName;
    if(t === 'INPUT' || t === 'TEXTAREA') playKey();
  }, true);

  // Unlock WebAudio on first iPhone/iPad touch when typing sound is already enabled
  const unlockTouch = () => {
    if(enabled) ensureAudio();
    document.removeEventListener('touchstart', unlockTouch);
    document.removeEventListener('pointerdown', unlockTouch);
  };
  document.addEventListener('touchstart', unlockTouch, { passive: true });
  document.addEventListener('pointerdown', unlockTouch, { passive: true });

  updateUI();
})();

// Sync, Backup & Restore Modal
(function initBackup(){
  const openBtn = $('#backupBtn'), modal = $('#backupModal'), closeBtn = $('#backupClose');
  const expHtmlBtn = $('#exportHtmlBtn'), expBtn = $('#exportJsonBtn'), impInput = $('#importJsonInput'), statusEl = $('#backupStatus');
  const resetBtn = $('#resetProgBtn'), resetConfirm = $('#resetConfirmRow'), resetYes = $('#resetYesBtn'), resetNo = $('#resetNoBtn');
  const dbUrlIn = $('#cloudDbUrl'), syncKeyIn = $('#cloudSyncKey'), connectBtn = $('#cloudConnectBtn'), disconnectBtn = $('#cloudDisconnectBtn');
  const syncPill = $('#cloudSyncPill'), syncBtnLabel = $('#syncBtnLabel');
  if(!openBtn || !modal) return;

  const setStatus = (t, ok) => { if(statusEl){ statusEl.textContent = t; statusEl.className = 'cmsg ' + (ok?'ok':'err'); } };
  const setSyncBadge = (text, cls, btnText) => {
    if(syncPill){ syncPill.textContent = text; syncPill.className = 'sync-pill' + (cls ? ' ' + cls : ''); }
    if(syncBtnLabel && btnText) syncBtnLabel.textContent = btnText;
  };
  const compactTicks = (src) => {
    const out = {};
    for (const k in src) {
      const v = Number(src[k]);
      if (v > 0) out[k] = v;
    }
    return out;
  };
  const compactCustomSvgs = (src) => {
    const out = {};
    for (const k in src) {
      const v = src[k];
      if (!v) continue;
      // Keep only lightweight inline SVGs in legacy node; bulky base64 raster images live in cardImages/{cardId}
      if (typeof v === 'object' && v.type === 'img' && typeof v.dataUrl === 'string' && v.dataUrl.length > 4096) continue;
      out[k] = v;
    }
    return out;
  };
  const buildSnapshot = () => {
    const prof = getActiveProfile();
    const leanSvgs = compactCustomSvgs(CUSTOM_SVGS);
    const snap = {
      profileId: ACTIVE_PROFILE_ID,
      profileName: prof ? prof.name : ACTIVE_PROFILE_ID,
      cards: MYCARDS, families: FAMS, mastered: [...mastered], missed: [...missed],
      removed: [...REMOVED], syns: SYNU, synw: SYNW, ticks: compactTicks(ticks),
      userDocs: USER_DOCS, readHls: READ_HLS, customMeanings: {...CUSTOM_MEANINGS}, pronBest: pronBest,
      delStories: [...DELETED_STORIES], delParts: DELETED_PARTS, storyEdits: STORY_EDITS,
      prefs: {
        theme: store.get('theme', 'light'),
        type_sound: store.get('type_sound', 'off'),
        readStory: readStory
      },
      updated: Date.now(), v: 2
    };
    if (Object.keys(leanSvgs).length > 0) snap.customSvgs = leanSvgs;
    return snap;
  };
  const mergeProgress = d => {
    if(!d || typeof d !== 'object') return;
    Object.entries(d.ticks || {}).forEach(([id, n]) => { if((ticks[id]||0) < n) ticks[id] = n; });
    (d.mastered || []).forEach(id => mastered.add(+id));
    (d.missed || []).forEach(id => { if(!mastered.has(+id)) missed.add(+id); });
    if(Array.isArray(d.removed)) {
      d.removed.forEach(id => {
        if(!REMOVED.has(+id) && BYID.has(+id)) removeWord(+id, true);
        else REMOVED.add(+id);
      });
      dwWrite('dw_removed',[...REMOVED]);
    }
    if(Array.isArray(d.families)) d.families.forEach(f => { const l=FAMS.find(x=>x.id===f.id); if(!l||(f.u||0)>(l.u||0)) putFam(f, true); });
    if(Array.isArray(d.cards)) d.cards.forEach(c => { const l=MYCARDS.find(x=>x.id===c.id); if(!l||(c.u||0)>(l.u||0)) putCard(c, true); });
    if(d.syns && typeof d.syns === 'object') Object.entries(d.syns).forEach(([k,a])=>{ const cur=SYNU[k]||(SYNU[k]=[]); (a||[]).forEach(t=>{ if(!cur.some(x=>x.toLowerCase()===String(t).toLowerCase())) cur.push(t); }); });
    if(d.synw && typeof d.synw === 'object') Object.assign(SYNW, d.synw);
    const uDocsList = Array.isArray(d.userDocs) ? d.userDocs : (d.userDocs && typeof d.userDocs==='object' ? Object.values(d.userDocs).filter(Boolean) : []);
    if(uDocsList.length && window.__mergeUserDocs) window.__mergeUserDocs(uDocsList);
    let catDelChanged = false;
    if(Array.isArray(d.delStories)){
      d.delStories.forEach(sid => {
        const s = String(sid);
        if(!DELETED_STORIES.has(s)){ DELETED_STORIES.add(s); catDelChanged = true; }
      });
      if(catDelChanged) dwWrite('dw_del_stories', [...DELETED_STORIES]);
    }
    if(d.delParts && typeof d.delParts === 'object' && !Array.isArray(d.delParts)){
      Object.entries(d.delParts).forEach(([sid, arr]) => {
        if(!Array.isArray(arr) || !arr.length) return;
        const cur = new Set((DELETED_PARTS[sid] || []).map(String));
        let added = false;
        arr.forEach(pk => { if(!cur.has(String(pk))){ cur.add(String(pk)); added = true; } });
        if(added){ DELETED_PARTS[sid] = [...cur]; catDelChanged = true; }
      });
      if(catDelChanged) dwWrite('dw_del_parts', DELETED_PARTS);
    }
    if(catDelChanged && window.__applyRemoteCatalogDeletions) window.__applyRemoteCatalogDeletions();
    const rHlsList = Array.isArray(d.readHls) ? d.readHls : (d.readHls && typeof d.readHls==='object' ? Object.values(d.readHls).filter(Boolean) : []);
    if(rHlsList.length && window.__mergeReadHls) window.__mergeReadHls(rHlsList);
    if(d.customSvgs && typeof d.customSvgs==='object' && window.__mergeCustomSvgs) window.__mergeCustomSvgs(d.customSvgs);
    if(d.customMeanings && typeof d.customMeanings==='object' && !Array.isArray(d.customMeanings)){
      let cmChanged=false;
      Object.entries(d.customMeanings).forEach(([k,v])=>{ if(typeof v==='string'&&v.trim()&&CUSTOM_MEANINGS[k]!==v.trim()){ CUSTOM_MEANINGS[k]=v.trim(); cmChanged=true; } });
      if(cmChanged) dwWrite('dw_custom_meanings', CUSTOM_MEANINGS);
    }
    if(d.pronBest && typeof d.pronBest==='object'){ Object.entries(d.pronBest).forEach(([id,v])=>{ if((pronBest[id]||0)<+v) pronBest[id]=+v; }); store.set('pronBest', pronBest); }
    if(d.storyEdits && typeof d.storyEdits === 'object' && !Array.isArray(d.storyEdits)){
      let edChanged = false;
      Object.entries(d.storyEdits).forEach(([sid, ed]) => {
        if(!ed || typeof ed !== 'object') return;
        const cur = STORY_EDITS[sid];
        if(!cur || (ed.u || 0) >= (cur.u || 0)){
          STORY_EDITS[sid] = ed;
          edChanged = true;
        }
      });
      if(edChanged){
        dwWrite('dw_story_edits', STORY_EDITS);
        applyStoryEdits();
        buildScope(); SDD.label();
      }
    }
    if(d.prefs && typeof d.prefs === 'object'){
      if(d.prefs.theme){ store.set('theme', d.prefs.theme); if(window.__applyProfileTheme) window.__applyProfileTheme(); }
      if(d.prefs.type_sound){ store.set('type_sound', d.prefs.type_sound); if(window.__applyProfileSound) window.__applyProfileSound(); }
      if(d.prefs.readStory && SBY[d.prefs.readStory]){ readStory = d.prefs.readStory; store.set('readStory', readStory); }
    }
    store.set('ticks', ticks); save(); synSaveW();
  };

  // Firebase Realtime Database Cloud Sync (Per-Profile Isolation + Real-Time Listener)
  const DEFAULT_CLOUD_CFG = {
    url: 'https://vocabstories-a46c2-default-rtdb.asia-southeast1.firebasedatabase.app',
    key: 'hue-vocabstories'
  };
  const CFG_KEY = 'dw_cloud_cfg', OFF_KEY = 'dw_cloud_off';
  let memCfg = null, memOff = false;
  const loadCfg = () => {
    if(memOff) return null;
    try {
      if(localStorage.getItem(OFF_KEY) === '1') return null;
      const raw = localStorage.getItem(CFG_KEY);
      if(raw) return JSON.parse(raw);
    } catch(e){}
    return memCfg || DEFAULT_CLOUD_CFG;
  };
  const saveCfg = c => {
    if(c){
      memOff = false; memCfg = c;
      try { localStorage.removeItem(OFF_KEY); localStorage.setItem(CFG_KEY, JSON.stringify(c)); } catch(e){}
    } else {
      memOff = true; memCfg = null;
      try { localStorage.setItem(OFF_KEY, '1'); localStorage.removeItem(CFG_KEY); } catch(e){}
    }
  };
  const baseUrlOf = c => {
    if(!c || !c.url) return null;
    const base = String(c.url).trim().replace(/\/+$/, '');
    return /^https:\/\//i.test(base) ? base : null;
  };
  const safeProfileId = pid => safeUserId(pid || ACTIVE_PROFILE_ID);
  const profileLabel = pid => {
    const p = getActiveProfile();
    return (p && p.id === pid && p.name) ? p.name : (safeProfileId(pid) || 'account');
  };
  // All authenticated user data is strictly scoped under users/{uid}/... via getUserDbUrl
  const profileEndpoint = (c, pid) => getUserDbUrl(pid || ACTIVE_PROFILE_ID, 'data', baseUrlOf(c));
  const userProfileMetaEndpoint = (c, pid) => getUserDbUrl(pid || ACTIVE_PROFILE_ID, 'profile', baseUrlOf(c));
  const metaLastUpdatedEndpoint = (c, pid) => getUserDbUrl(pid || ACTIVE_PROFILE_ID, 'metadata/lastUpdated', baseUrlOf(c));
  const userRootPatchEndpoint = (c, pid) => getUserDbUrl(pid || ACTIVE_PROFILE_ID, '', baseUrlOf(c));

  // Read-only legacy endpoints used strictly for one-time migration
  const legacyProfileEndpoint = (c, legacyPid) => {
    const base = baseUrlOf(c); if(!base || !legacyPid) return null;
    return `${base}/vocabstories/profiles/${safeUserId(legacyPid)}.json`;
  };
  const legacyEndpoint = c => {
    const base = baseUrlOf(c); if(!base) return null;
    const key = (String((c && c.key) || 'hue-vocabstories').trim().replace(/[^a-zA-Z0-9_-]/g, '') || 'hue-vocabstories');
    return `${base}/vocabstories/${key}.json`;
  };
  const legacyStreakEndpoint = (c, legacyPid) => {
    const base = baseUrlOf(c); if(!base || !legacyPid) return null;
    return `${base}/streaks/${safeUserId(legacyPid)}.json`;
  };
  const endpointFor = c => profileEndpoint(c, ACTIVE_PROFILE_ID);

  // Per-user cache helpers (Cache-First + Timestamp-Gated Smart Sync)
  const cacheDataKey = pid => 'vocabstories_data_' + safeProfileId(pid);
  const cacheTsKey = pid => 'vocabstories_lastUpdated_' + safeProfileId(pid);
  const dirtyKey = pid => 'vocabstories_dirty_' + safeProfileId(pid);
  const isLocalDirty = pid => {
    const sid = safeProfileId(pid);
    if(!sid) return false;
    try { return localStorage.getItem(dirtyKey(sid)) === '1'; } catch(e){ return false; }
  };
  const setLocalDirty = (pid, dirty) => {
    const sid = safeProfileId(pid);
    if(!sid) return;
    try {
      if(dirty) localStorage.setItem(dirtyKey(sid), '1');
      else localStorage.removeItem(dirtyKey(sid));
    } catch(e){}
  };
  const readLocalCache = pid => {
    let ts = 0, hasData = false;
    const sid = safeProfileId(pid);
    if(!sid) return { ts: 0, hasData: false };
    try {
      ts = Number(localStorage.getItem(cacheTsKey(sid)) || 0) || 0;
      hasData = localStorage.getItem(cacheDataKey(sid)) !== null;
    } catch(e){}
    return { ts, hasData };
  };
  const writeLocalCache = (pid, data, ts) => {
    const sid = safeProfileId(pid);
    if(!sid) return;
    const numTs = Number(ts) || Date.now();
    try { localStorage.setItem(cacheTsKey(sid), String(numTs)); } catch(e){}
    try { if(data && typeof data === 'object') localStorage.setItem(cacheDataKey(sid), '1'); } catch(e){}
  };
  const snapshotSig = (pid, body) => JSON.stringify([
    pid, body.ticks, body.mastered, body.missed, body.cards, body.families, body.removed,
    body.syns, body.synw, body.userDocs, body.readHls, body.customSvgs, body.customMeanings, body.pronBest,
    body.delStories, body.delParts, body.storyEdits, body.prefs
  ]);

  let syncTimer = null, syncBusy = false, syncAgain = false, lastSent = '', lastSentTs = 0;
  let lastSentPid = '', lastSentFields = null, lastSentTicks = null;
  let rtSource = null, rtProfileId = null, isApplyingRemote = false, fetchInFlight = false;
  let rtPendingTs = 0, rtTimer = null; // coalesced remote-change fetches (saves Firebase downloads)
  const DELTA_FIELDS = [
    'profileId', 'profileName', 'cards', 'families', 'mastered', 'missed', 'removed',
    'syns', 'synw', 'ticks', 'userDocs', 'readHls', 'customSvgs', 'customMeanings',
    'pronBest', 'delStories', 'delParts', 'storyEdits', 'prefs', 'v'
  ];
  const recordSentBaseline = (pid, body) => {
    lastSentPid = pid;
    lastSentFields = {};
    DELTA_FIELDS.forEach(k => { lastSentFields[k] = JSON.stringify(body[k] === undefined ? null : body[k]); });
    lastSentTicks = { ...(body.ticks || {}) };
  };

  const detachRealtime = () => {
    if(rtSource){ try{ rtSource.close(); }catch(e){} rtSource = null; }
    clearTimeout(rtTimer); rtTimer = null; rtPendingTs = 0;
    rtProfileId = null;
  };
  window.__detachRealtime = detachRealtime;
  window.__resetSyncSession = () => {
    clearTimeout(syncTimer);
    syncTimer = null;
    syncBusy = false;
    syncAgain = false;
    lastSent = '';
    lastSentTs = 0;
    lastSentPid = '';
    lastSentFields = null;
    lastSentTicks = null;
    fetchInFlight = false;
    detachRealtime();
  };

  async function fetchFreshProfile(pid, serverTs, refreshAllModes){
    if(!pid || fetchInFlight || pid !== ACTIVE_PROFILE_ID) return null;
    const cfg = loadCfg(), ep = profileEndpoint(cfg, pid);
    if(!ep) return null;
    fetchInFlight = true;
    try {
      const authEp = await window.__withAuthToken(ep);
      const res = await fetch(authEp);
      if(!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      if(pid !== ACTIVE_PROFILE_ID) return null;
      if(data && typeof data === 'object'){
        const effTs = Number(serverTs) || Number(data.updated) || Date.now();
        isApplyingRemote = true;
        try { mergeProgress(data); } finally { isApplyingRemote = false; }
        writeLocalCache(pid, data, effTs);
        const snapNow = buildSnapshot();
        lastSent = snapshotSig(pid, snapNow);
        recordSentBaseline(pid, snapNow);
        stats();
        if(refreshAllModes || mode==='home' || mode==='dash' || mode==='read') start(mode);
        console.log(`[Sync - ${profileLabel(pid)}] Fetched fresh data from Firebase (lastUpdated=${effTs})`);
      }
      return data;
    } finally {
      fetchInFlight = false;
    }
  }

  // Remote change -> download the profile ONCE after a quiet period, never while the tab is hidden.
  // (Before: every remote write triggered an immediate full download in every open tab/device.)
  const scheduleRemoteFetch = (pid, serverTs) => {
    rtPendingTs = Math.max(rtPendingTs, Number(serverTs) || 0);
    if(document.hidden) return;
    clearTimeout(rtTimer);
    rtTimer = setTimeout(async function run(){
      if(pid !== ACTIVE_PROFILE_ID || document.hidden) return;
      if(fetchInFlight){ rtTimer = setTimeout(run, 2000); return; }
      const ts = rtPendingTs; rtPendingTs = 0;
      if(!ts || ts <= readLocalCache(pid).ts) return;
      try { await fetchFreshProfile(pid, ts, false); } catch(e){}
    }, 5000);
  };
  document.addEventListener('visibilitychange', () => {
    if(document.hidden || !rtPendingTs || !rtProfileId) return;
    scheduleRemoteFetch(rtProfileId, rtPendingTs);
  });

  // Subscribe ONLY to lightweight users/{uid}/metadata/lastUpdated (~15 bytes)
  const attachRealtime = async (pid) => {
    detachRealtime();
    if(!pid || pid !== ACTIVE_PROFILE_ID) return;
    const cfg = loadCfg(), metaEp = metaLastUpdatedEndpoint(cfg, pid);
    if(!metaEp || typeof EventSource === 'undefined') return;
    try {
      const authMetaEp = await window.__withAuthToken(metaEp);
      if(pid !== ACTIVE_PROFILE_ID) return;
      const es = new EventSource(authMetaEp);
      rtSource = es;
      rtProfileId = pid;
      const handleEvent = ev => {
        if(pid !== ACTIVE_PROFILE_ID) return;
        try {
          const msg = JSON.parse(ev.data || 'null');
          if(!msg) return;
          const rawTs = (msg.path === '/' && typeof msg.data === 'number')
            ? msg.data
            : (msg.data && typeof msg.data === 'object' ? msg.data.lastUpdated : Number(msg.data));
          const serverTs = Number(rawTs) || 0;
          if(!serverTs) return;
          if(serverTs === lastSentTs) return;
          const localTs = readLocalCache(pid).ts;
          if(serverTs <= localTs) return;
          scheduleRemoteFetch(pid, serverTs);
        } catch(e){}
      };
      es.addEventListener('put', handleEvent);
      es.addEventListener('patch', handleEvent);
      es.onerror = () => {};
    } catch(e){}
  };

  window.__syncProfilesMeta = async () => {};

  // Store lightweight account metadata under users/{uid}/profile on login
  window.__syncUserProfileMeta = async (user, extraMeta) => {
    if(!user || !user.uid) return;
    const cfg = loadCfg(), ep = userProfileMetaEndpoint(cfg, user.uid);
    if(!ep) return;
    try {
      const payload = {
        email: user.email || '',
        displayName: user.displayName || '',
        photoURL: user.photoURL || '',
        lastActiveAt: Date.now(),
        ...(extraMeta && typeof extraMeta === 'object' ? extraMeta : {})
      };
      const authEp = await window.__withAuthToken(ep, { silent: true });
      await fetch(authEp, { method: 'PATCH', headers: {'Content-Type':'application/json'}, body: JSON.stringify(payload) });
    } catch(e){}
  };

  // Read any unsynced localStorage data from a legacy profile ID (non-destructive)
  function readLegacyLocalSnapshot(legacyPid){
    const readK = (k, d) => {
      try {
        const v = localStorage.getItem('dw_p_' + legacyPid + '_' + String(k).replace(/^dw_/, ''));
        if(v !== null) return JSON.parse(v);
        if(legacyPid === 'hue_nguyen'){
          const leg = localStorage.getItem(k);
          if(leg !== null) return JSON.parse(leg);
        }
      } catch(e){}
      return d;
    };
    const ticksL = readK('dw_ticks', {});
    const masteredL = readK('dw_mastered', []);
    const missedL = readK('dw_missed', []);
    const cardsL = readK('dw_mycards', []);
    const familiesL = readK('dw_families', []);
    const removedL = readK('dw_removed', []);
    const synsL = readK('dw_syns', {});
    const synwL = readK('dw_synw', {});
    const userDocsL = readK('dw_user_docs', []);
    const readHlsL = readK('dw_read_hl', []);
    const customSvgsL = readK('dw_custom_svg', {});
    const customMeaningsL = readK('dw_custom_meanings', {});
    const pronBestL = readK('dw_pronBest', {});
    const delStoriesL = readK('dw_del_stories', []);
    const delPartsL = readK('dw_del_parts', {});
    const storyEditsL = readK('dw_story_edits', {});
    const hasLocal = Object.keys(ticksL).length > 0 || masteredL.length > 0 || missedL.length > 0 ||
      cardsL.length > 0 || userDocsL.length > 0 || readHlsL.length > 0 ||
      Object.keys(customMeaningsL).length > 0 || Object.keys(storyEditsL).length > 0;
    if(!hasLocal) return null;
    return {
      v: 2,
      updated: Date.now(),
      ticks: ticksL, mastered: masteredL, missed: missedL, cards: cardsL,
      families: familiesL, removed: removedL, syns: synsL, synw: synwL,
      userDocs: userDocsL, readHls: readHlsL, customSvgs: customSvgsL,
      customMeanings: customMeaningsL, pronBest: pronBestL,
      delStories: delStoriesL, delParts: delPartsL, storyEdits: storyEditsL
    };
  }

  // Safe One-Time Multi-Account Legacy Migration (Hue Nguyen & Huyen Nguyen)
  window.__runLegacyMigrationIfNeeded = async (user) => {
    if(!user || !user.uid || !user.email) return false;
    const email = String(user.email).trim().toLowerCase();
    const legacyName = LEGACY_MIGRATION_MAP[email];
    if(!legacyName) return false;
    const legacyPid = LEGACY_NAME_TO_ID[legacyName];
    if(!legacyPid) return false;

    const uid = user.uid;
    const cfg = loadCfg();
    const userDataEp = profileEndpoint(cfg, uid);
    const userMetaEp = userProfileMetaEndpoint(cfg, uid);
    const userRootEp = userRootPatchEndpoint(cfg, uid);
    if(!userDataEp || !userRootEp) return false;

    const migFlagKey = 'vocabstories_migrated_' + safeUserId(uid);
    try { if(localStorage.getItem(migFlagKey) === '1') return false; } catch(e){}

    try {
      // 1. Lightweight check via shallow=true (~120 bytes instead of downloading full users/{uid}/data.json!)
      const migFromEp = getUserDbUrl(uid, 'profile/migratedFrom', baseUrlOf(cfg));
      const [existingDataRes, existingMigRes] = await Promise.all([
        fetch(await window.__withAuthToken(userDataEp, { shallow: true })),
        migFromEp ? fetch(await window.__withAuthToken(migFromEp)) : Promise.resolve(null)
      ]);
      const existingData = (existingDataRes && existingDataRes.ok) ? await existingDataRes.json() : null;
      const existingMig = (existingMigRes && existingMigRes.ok) ? await existingMigRes.json() : null;
      if(existingMig || (existingData && typeof existingData === 'object' && Object.keys(existingData).length > 0)){
        try { localStorage.setItem(migFlagKey, '1'); } catch(e){}
        return false;
      }

      // 2. Fetch legacy profile data from Firebase RTDB (non-destructive read)
      let legData = null;
      const legProfEp = legacyProfileEndpoint(cfg, legacyPid);
      if(legProfEp){
        const r = await fetch(await window.__withAuthToken(legProfEp));
        if(r.ok){
          const d = await r.json();
          if(d && typeof d === 'object' && Object.keys(d).length > 0) legData = d;
        }
      }
      if(!legData && legacyPid === 'hue_nguyen'){
        const oldHueEp = legacyEndpoint(cfg);
        if(oldHueEp){
          const r = await fetch(await window.__withAuthToken(oldHueEp));
          if(r.ok){
            const d = await r.json();
            if(d && typeof d === 'object' && Object.keys(d).length > 0) legData = d;
          }
        }
      }
      if(!legData){
        legData = readLegacyLocalSnapshot(legacyPid);
      }
      if(!legData && legacyPid === 'hue_nguyen' && typeof PROGRESS_SNAPSHOT === 'object'){
        legData = { ...PROGRESS_SNAPSHOT, v: 2 };
      }

      // 3. Fetch legacy streak data from Firebase RTDB and/or localStorage
      let legStreak = null;
      const legStreakEp = legacyStreakEndpoint(cfg, legacyPid);
      if(legStreakEp){
        try {
          const sr = await fetch(await window.__withAuthToken(legStreakEp));
          if(sr.ok){
            const sd = await sr.json();
            if(sd && typeof sd === 'object' && Object.keys(sd).length > 0) legStreak = sd;
          }
        } catch(e){}
      }
      try {
        const localStrRaw = localStorage.getItem('vocabstories_streak_' + legacyPid);
        if(localStrRaw){
          const localStr = JSON.parse(localStrRaw);
          if(localStr && typeof localStr === 'object'){
            if(!legStreak || (Number(localStr.updated) || 0) > (Number(legStreak.updated) || 0)) {
              legStreak = localStr;
            }
          }
        }
      } catch(e){}

      // 4. Copy legacy AI summary cache in localStorage if present (non-destructive)
      try {
        const aiOld = localStorage.getItem('vocabstories_ai_summary_' + legacyPid);
        if(aiOld && !localStorage.getItem('vocabstories_ai_summary_' + uid)){
          localStorage.setItem('vocabstories_ai_summary_' + uid, aiOld);
        }
      } catch(e){}

      // 5. Atomically copy exact inner schema into users/{uid}/ (legacy nodes stay untouched as backup!)
      const migTs = Date.now();
      const patchBody = {
        profile: {
          email: user.email || '',
          displayName: user.displayName || legacyName,
          photoURL: user.photoURL || '',
          lastActiveAt: migTs,
          migratedFrom: legacyPid,
          migratedAt: migTs
        }
      };
      if(legData && typeof legData === 'object'){
        const migratedData = {
          ...legData,
          profileId: uid,
          profileName: user.displayName || legacyName,
          migratedFrom: legacyPid,
          migratedAt: migTs,
          updated: Number(legData.updated) || migTs,
          v: legData.v || 2
        };
        patchBody.data = migratedData;
        patchBody['metadata/lastUpdated'] = migTs;
        // Seed local cache for this UID immediately
        writeLocalCache(uid, migratedData, migTs);
      }
      if(legStreak && typeof legStreak === 'object'){
        patchBody.streak = legStreak;
        try { localStorage.setItem('vocabstories_streak_' + uid, JSON.stringify(legStreak)); } catch(e){}
      }

      const patchRes = await fetch(await window.__withAuthToken(userRootEp, { silent: true }), {
        method: 'PATCH',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify(patchBody)
      });
      if(patchRes.ok){
        try { localStorage.setItem(migFlagKey, '1'); } catch(e){}
        if(patchBody.data){
          isApplyingRemote = true;
          try { mergeProgress(patchBody.data); } finally { isApplyingRemote = false; }
        }
        console.log(`[Migration] Safely migrated legacy "${legacyName}" (${legacyPid}) -> users/${uid}`);
        if(typeof window.__showToast === 'function'){
          window.__showToast(`Welcome back! Your ${legacyName} data has been migrated to your Google account.`);
        }
        return true;
      }
    } catch(err) {
      console.warn('[Migration] Error during legacy migration:', err);
    }
    return false;
  };

  async function pushCloud(manual, overridePid){
    const pid = overridePid || ACTIVE_PROFILE_ID;
    if(!pid) return;
    const cfg = loadCfg(), ep = profileEndpoint(cfg, pid);
    const metaEp = metaLastUpdatedEndpoint(cfg, pid), patchEp = userRootPatchEndpoint(cfg, pid);
    if(!ep) return;
    if(syncBusy){ syncAgain = true; return; }
    syncBusy = true;
    setSyncBadge('Saving…', '', 'Saving…');
    try {
      const body = buildSnapshot();
      body.profileId = pid;
      const sig = snapshotSig(pid, body);
      if(manual || sig !== lastSent) {
        const ts = Number(body.updated) || Date.now();
        body.updated = ts;
        lastSentTs = ts;
        let ok = false;
        let usedDelta = false;
        if(patchEp){
          let atomicPatch = null;
          if(!manual && lastSentFields && lastSentPid === pid){
            const delta = {};
            let diffCount = 0;
            DELTA_FIELDS.forEach(k => {
              const curVal = body[k] === undefined ? null : body[k];
              const curStr = JSON.stringify(curVal);
              if(curStr !== lastSentFields[k]){
                if(k === 'ticks' && lastSentTicks && curVal && typeof curVal === 'object'){
                  const tickDiffs = {};
                  let tDiffCount = 0;
                  const allKeys = new Set([...Object.keys(lastSentTicks), ...Object.keys(curVal)]);
                  allKeys.forEach(tk => {
                    if((curVal[tk] || 0) !== (lastSentTicks[tk] || 0)){
                      tickDiffs['data/ticks/' + tk] = curVal[tk] > 0 ? curVal[tk] : null;
                      tDiffCount++;
                    }
                  });
                  if(tDiffCount > 0 && tDiffCount <= 25){
                    Object.assign(delta, tickDiffs);
                    diffCount += tDiffCount;
                  } else if(tDiffCount > 25){
                    delta['data/ticks'] = curVal;
                    diffCount++;
                  }
                } else {
                  delta['data/' + k] = curVal;
                  diffCount++;
                }
              }
            });
            if(diffCount > 0){
              delta['data/updated'] = ts;
              delta['metadata/lastUpdated'] = ts;
              atomicPatch = delta;
              usedDelta = true;
            }
          }
          if(!atomicPatch){
            atomicPatch = {
              data: body,
              'metadata/lastUpdated': ts
            };
          }
          const res = await fetch(await window.__withAuthToken(patchEp, { silent: true }), { method: 'PATCH', headers: {'Content-Type':'application/json'}, body: JSON.stringify(atomicPatch) });
          ok = res.ok;
        }
        if(!ok){
          const res = await fetch(await window.__withAuthToken(ep, { silent: true }), { method: 'PUT', headers: {'Content-Type':'application/json'}, body: JSON.stringify(body) });
          if(!res.ok) throw new Error('HTTP ' + res.status);
          if(metaEp){
            await fetch(await window.__withAuthToken(metaEp, { silent: true }), { method: 'PUT', headers: {'Content-Type':'application/json'}, body: JSON.stringify(ts) }).catch(() => {});
          }
        }
        lastSent = sig;
        recordSentBaseline(pid, body);
        writeLocalCache(pid, body, ts);
        setLocalDirty(pid, false);
        console.log(`[Sync - ${profileLabel(pid)}] ${usedDelta ? 'Delta' : 'Full'} update saved to Firebase (lastUpdated=${ts}, 0 B echo)`);
      } else {
        setLocalDirty(pid, false);
      }
      setSyncBadge('Synced', 'ok', 'Synced');
      if(manual) setStatus('Connected! Your Google account is now synced in real time.', true);
    } catch(err) {
      const isLocalPrev = !!(window.__CURRENT_AUTH_USER && window.__CURRENT_AUTH_USER.isLocalPreview);
      setSyncBadge(isLocalPrev ? 'Local preview' : 'Offline (local)', isLocalPrev ? '' : 'warn', isLocalPrev ? 'Local preview' : 'Cloud Sync');
      if(manual && !isLocalPrev) setStatus('Could not reach that cloud URL. Check the URL and database rules (saved locally for now).', false);
    }
    syncBusy = false;
    if(syncAgain){ syncAgain = false; pushCloud(false); }
  }
  async function pullAndSync(manual){
    const cfg = loadCfg(), pid = ACTIVE_PROFILE_ID, ep = profileEndpoint(cfg, pid);
    const metaEp = metaLastUpdatedEndpoint(cfg, pid);
    if(!pid || !ep) { detachRealtime(); setSyncBadge('Device only', '', 'Cloud Sync'); if(disconnectBtn) disconnectBtn.hidden = true; return; }
    if(disconnectBtn) disconnectBtn.hidden = false;
    const label = profileLabel(pid);
    const localCache = readLocalCache(pid);
    if(!manual && localCache.hasData && localCache.ts > 0){
      console.log(`[Sync - ${label}] Loaded from localStorage (0 KB)`);
    }
    setSyncBadge('Syncing…', '', 'Syncing…');
    try {
      let serverTs = 0;
      if(metaEp){
        const mRes = await fetch(await window.__withAuthToken(metaEp));
        if(mRes.ok) serverTs = Number(await mRes.json()) || 0;
      }
      if(pid !== ACTIVE_PROFILE_ID) return;
      const localDirty = isLocalDirty(pid);
      if(!manual && !localDirty && serverTs > 0 && localCache.hasData && localCache.ts > 0 && serverTs <= localCache.ts){
        const snapNow = buildSnapshot();
        lastSent = snapshotSig(pid, snapNow);
        recordSentBaseline(pid, snapNow);
        setSyncBadge('Synced', 'ok', 'Synced');
        console.log(`[Sync - ${label}] Cache is up to date (lastUpdated=${serverTs}, 0 KB downloaded)`);
        attachRealtime(pid);
        return;
      }
      const data = await fetchFreshProfile(pid, serverTs, true);
      if(pid !== ACTIVE_PROFILE_ID) return;
      const hasAnyData = Object.keys(ticks).length > 0 || MYCARDS.length > 0 || missed.size > 0 || READ_HLS.length > 0 || USER_DOCS.length > 0;
      const remoteDocIds = new Set(
        (data && Array.isArray(data.userDocs) ? data.userDocs : (data && data.userDocs && typeof data.userDocs === 'object' ? Object.values(data.userDocs) : []))
          .filter(Boolean).map(d => d.id)
      );
      const hasUnsyncedLocalDocs = USER_DOCS.some(d => d && !d.del && d.id && !remoteDocIds.has(d.id));
      if(manual){
        await pushCloud(true, pid);
      } else if(localDirty || hasUnsyncedLocalDocs){
        await pushCloud(true, pid);
      } else if(data && typeof data === 'object'){
        if(!serverTs && metaEp){
          const seedTs = Number(data.updated) || Date.now();
          fetch(await window.__withAuthToken(metaEp, { silent: true }), { method: 'PUT', headers: {'Content-Type':'application/json'}, body: JSON.stringify(seedTs) }).catch(() => {});
          writeLocalCache(pid, data, seedTs);
        }
        setSyncBadge('Synced', 'ok', 'Synced');
      } else if(hasAnyData){
        await pushCloud(false, pid);
      } else {
        writeLocalCache(pid, buildSnapshot(), serverTs || Date.now());
        setSyncBadge('Synced', 'ok', 'Synced');
      }
      attachRealtime(pid);
    } catch(err) {
      const isLocalPrev = !!(window.__CURRENT_AUTH_USER && window.__CURRENT_AUTH_USER.isLocalPreview);
      setSyncBadge(isLocalPrev ? 'Local preview' : 'Offline (local)', isLocalPrev ? '' : 'warn', isLocalPrev ? 'Local preview' : 'Cloud Sync');
      if(manual && !isLocalPrev) setStatus('Could not connect to that cloud URL. Check the URL and database rules.', false);
    }
  }
  window.__attachProfileSync = (pid) => { lastSent = ''; pullAndSync(false); };
  window.__queueSync = () => {
    if(!ACTIVE_PROFILE_ID || isApplyingRemote || !endpointFor(loadCfg())) return;
    setLocalDirty(ACTIVE_PROFILE_ID, true);
    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => pushCloud(false), 1500);
  };
  const flushDirtyOnHide = () => {
    if(syncTimer && ACTIVE_PROFILE_ID && !syncBusy){
      clearTimeout(syncTimer);
      syncTimer = null;
      pushCloud(false);
    }
  };
  document.addEventListener('visibilitychange', () => { if(document.visibilityState === 'hidden') flushDirtyOnHide(); });
  window.addEventListener('pagehide', flushDirtyOnHide);
  window.__pushCloudNow = () => {
    if(!ACTIVE_PROFILE_ID || isApplyingRemote || !endpointFor(loadCfg())) return Promise.resolve();
    setLocalDirty(ACTIVE_PROFILE_ID, true);
    clearTimeout(syncTimer);
    return pushCloud(false);
  };
  const initCfg = loadCfg();
  if(initCfg){
    if(dbUrlIn) dbUrlIn.value = initCfg.url || '';
    if(syncKeyIn) syncKeyIn.value = initCfg.key || 'hue-vocabstories';
  }

  if(connectBtn) connectBtn.onclick = () => {
    const url = (dbUrlIn && dbUrlIn.value || '').trim();
    const key = (syncKeyIn && syncKeyIn.value || 'my-vocab').trim() || 'my-vocab';
    if(!/^https:\/\//i.test(url)) { setStatus('Please enter a valid https:// Firebase Realtime Database URL.', false); return; }
    saveCfg({url, key});
    pullAndSync(true);
  };
  if(disconnectBtn) disconnectBtn.onclick = () => {
    saveCfg(null);
    lastSent = '';
    setSyncBadge('Device only', '', 'Cloud Sync');
    disconnectBtn.hidden = true;
    setStatus('Cloud sync disconnected. Progress still saves locally on this device.', true);
  };

  const cloudOpenBtn = $('#cloudSyncOpenBtn');
  const openSyncModal = (focusCloud) => {
    if (!isAdminUser()) return;
    setStatus('', true);
    if(resetConfirm) resetConfirm.hidden = true;
    const c = loadCfg();
    if(dbUrlIn && c) dbUrlIn.value = c.url || '';
    if(syncKeyIn && c) syncKeyIn.value = c.key || 'my-vocab';
    if(disconnectBtn) disconnectBtn.hidden = !c;
    const bp = $('#backupProfileBadge'), ap = getActiveProfile();
    if(bp && ap) bp.textContent = `${ap.avatar} Active profile: ${ap.name}`;
    modal.hidden = false;
    if(focusCloud && dbUrlIn) { setTimeout(() => { dbUrlIn.scrollIntoView({behavior:'smooth', block:'center'}); dbUrlIn.focus(); }, 60); }
  };
  if(cloudOpenBtn) cloudOpenBtn.onclick = () => openSyncModal(true);
  openBtn.onclick = () => { openSyncModal(false); return;
    setStatus('', true);
    if(resetConfirm) resetConfirm.hidden = true;
    const c = loadCfg();
    if(dbUrlIn && c) dbUrlIn.value = c.url || '';
    if(syncKeyIn && c) syncKeyIn.value = c.key || 'my-vocab';
    if(disconnectBtn) disconnectBtn.hidden = !c;
    modal.hidden = false;
  };
  closeBtn.onclick = () => { modal.hidden = true; };
  modal.addEventListener('click', e => { if(e.target === modal) modal.hidden = true; });
  document.addEventListener('keydown', e => { if(e.key === 'Escape' && !modal.hidden) modal.hidden = true; });

  if(expHtmlBtn) expHtmlBtn.onclick = () => {
    try {
      const snap = buildSnapshot();
      const clone = document.documentElement.cloneNode(true);
      const pEl = clone.querySelector('#panel'); if(pEl) pEl.innerHTML = '';
      const pbEl = clone.querySelector('#practiceBar'); if(pbEl) pbEl.innerHTML = '';
      clone.querySelectorAll('.sdd').forEach(el => el.remove());
      const scEl = clone.querySelector('#scopeSel'); if(scEl){ scEl.classList.remove('vh'); scEl.removeAttribute('tabindex'); }
      const mEl = clone.querySelector('#backupModal'); if(mEl) mEl.hidden = true;
      const upEl = clone.querySelector('#uploadDocModal'); if(upEl) upEl.hidden = true;
      const prEl = clone.querySelector('#profileModal'); if(prEl) prEl.hidden = true;
      const shEl = clone.querySelector('#sheet'); if(shEl) shEl.hidden = true;
      let html = '<!DOCTYPE html>\n' + clone.outerHTML;
      const markerRe = /\/\*__SNAP_START__\*\/[\s\S]*?\/\*__SNAP_END__\*\//;
      const replacement = '/*__SNAP_START__*/const PROGRESS_SNAPSHOT = ' + JSON.stringify(snap) + ';/*__SNAP_END__*/';
      if(markerRe.test(html)) html = html.replace(markerRe, () => replacement);
      const blob = new Blob([html], {type: 'text/html;charset=utf-8'});
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = 'VocabStories-' + new Date().toISOString().slice(0,10) + '.html';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setStatus('Portable website downloaded with all your latest progress baked in!', true);
    } catch(err) {
      setStatus('Could not export HTML file.', false);
    }
  };

  expBtn.onclick = () => {
    try {
      const payload = {
        app: 'VocabStories', version: 1, exportedAt: new Date().toISOString(),
        ...buildSnapshot()
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], {type: 'application/json'});
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const profSlug = (getActiveProfile().name || ACTIVE_PROFILE_ID).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'') || 'profile';
      a.href = url; a.download = 'vocabstories-' + profSlug + '.json';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setStatus('Backup downloaded! Keep this JSON file safe to restore your progress anywhere.', true);
    } catch(err) {
      setStatus('Could not export backup file.', false);
    }
  };

  impInput.onchange = e => {
    const file = e.target.files && e.target.files[0];
    if(!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const d = JSON.parse(String(reader.result || '{}'));
        if(typeof d !== 'object' || !d) throw new Error('Invalid');
        mergeProgress(d);
        setStatus('Progress restored successfully! Refreshing view…', true);
        start(mode);
      } catch(err) {
        setStatus('That file is not a valid VocabStories JSON backup.', false);
      }
      impInput.value = '';
    };
    reader.readAsText(file);
  };

  resetBtn.onclick = () => { resetConfirm.hidden = false; };
  resetNo.onclick = () => { resetConfirm.hidden = true; };
  resetYes.onclick = () => {
    Object.keys(ticks).forEach(k => delete ticks[k]);
    mastered.clear(); missed.clear(); best = null;
    store.set('ticks', {}); save();
    if(window.__pushCloudNow) window.__pushCloudNow();
    resetConfirm.hidden = true;
    setStatus(`All ticks and review progress for ${getActiveProfile().name} have been reset.`, true);
    start(mode);
  };
})();



// Brand home link
const brandHome = $('#brandHome');
if(brandHome) brandHome.onclick = () => start('home');

// Footer backup link
const footerBackup = $('#footerBackup');
if(footerBackup) footerBackup.onclick = () => { const b=$('#backupBtn'); if(b) b.click(); };


// ---------- Upload Document (Word .docx / PDF .pdf) into Read + Yellow-Highlight Flashcards ----------
(function initUploadDoc(){
  const modal = $('#uploadDocModal'), closeBtn = $('#uploadDocClose');
  const mStoryBtn = $('#upModeStory'), mSubBtn = $('#upModeSub');
  const storyFields = $('#upStoryFields'), subFields = $('#upSubFields');
  const storyTitleIn = $('#upStoryTitle'), storySubIn = $('#upStorySub');
  const targetSel = $('#upTargetStory'), partTitleIn = $('#upPartTitle');
  const fileIn = $('#docFileInput'), fileLabel = $('#docFileLabel'), statusEl = $('#uploadDocStatus');
  const docsWrap = $('#uploadedDocsWrap'), docsList = $('#uploadedDocsList');
  if(!modal || !fileIn) return;

  let upMode = 'story';
  const setSt = (t, ok) => { if(statusEl){ statusEl.textContent = t; statusEl.className = 'cmsg ' + (ok?'ok':'err'); } };
  const persistUserDocs = () => {
    dwWrite('dw_user_docs', USER_DOCS);
    if(window.__pushCloudNow) window.__pushCloudNow(); else if(window.__queueSync) window.__queueSync();
  };
  const registerStoryMeta = (doc) => {
    if(doc.kind==='story' && !STORY_CATS[doc.storyId]){
      STORY_CATS[doc.storyId] = doc.sourceType==='youtube'
        ? {cat:'YouTube Videos', color:'#dc2626', icon:'▶️'}
        : {cat:'Uploaded Docs', color:'#0284c7', icon:'📄'};
    }
  };
  USER_DOCS.forEach(registerStoryMeta);

  const registerDocLive = (doc) => {
    registerStoryMeta(doc);
    applyUserDocToStories(doc);
    const stObj = doc.kind==='story' ? STORIES.find(x=>x.id===doc.storyId) : STORIES.find(x=>x.id===doc.targetStory);
    if(stObj){
      SBY[stObj.id] = stObj;
      const dayNum = doc.kind==='story' ? 1 : stObj.days.length;
      (doc.items||[]).forEach(raw=>{
        const full = {...raw, st: stObj.id, day: dayNum};
        if(!BYID.has(full.id)){ ITEMS.push(full); BYID.set(full.id, full); }
      });
    }
    rebuildCanon(); updCounts(); buildScope(); SDD.label(); save();
  };

  window.__addUserDocLive = (doc) => {
    if(!doc || !doc.id) return;
    USER_DOCS.push(doc);
    registerDocLive(doc);
    persistUserDocs();
  };

  window.__mergeUserDocs = (docs) => {
    let changed = false;
    (docs||[]).forEach(doc=>{
      if(!doc || !doc.id) return;
      if(doc.del){
        const ex=USER_DOCS.find(x=>x.id===doc.id);
        if(ex && !ex.del){ ex.del=true; ex.u=doc.u||Date.now(); changed=true; }
        return;
      }
      if(!USER_DOCS.some(x=>x.id===doc.id)){
        USER_DOCS.push(doc);
        registerDocLive(doc);
        changed = true;
      }
    });
    if(changed) persistUserDocs();
  };

  const renderUploadedList = () => {
    const active = USER_DOCS.filter(d=>!d.del);
    if(!active.length){ docsWrap.hidden = true; return; }
    docsWrap.hidden = false;
    docsList.innerHTML = active.slice().reverse().map(d=>{
      const fc = (d.items||[]).length;
      const badge = d.kind==='story' ? 'Story' : 'Sub-story';
      return `<div class="up-item"><span><b>${esc(d.partTitle||d.title)}</b> · ${badge}${fc?` · ${fc} flashcards`:' · read only'}</span>
        <button type="button" class="btn ghost sm-btn" data-upopen="${esc(d.id)}" style="padding:4px 9px;font-size:12px">Open</button>
        <button type="button" class="btn ghost delbtn sm-btn" data-updel="${esc(d.id)}" style="padding:4px 9px;font-size:12px">Delete</button></div>`;
    }).join('');
    docsList.querySelectorAll('[data-updel]').forEach(b=>b.onclick=()=>{
      if(b.dataset.armed!=='1'){ b.dataset.armed='1'; b.textContent='Confirm'; b.classList.add('armed'); return; }
      const d = USER_DOCS.find(x=>x.id===b.dataset.updel);
      if(!d) return;
      d.del = true; d.u = Date.now();
      (d.items||[]).forEach(it=>{
        const idx=ITEMS.findIndex(x=>x.id===it.id); if(idx>=0) ITEMS.splice(idx,1);
        BYID.delete(it.id); delete ticks[it.id]; mastered.delete(it.id); missed.delete(it.id);
      });
      if(d.kind==='story'){
        const si=STORIES.findIndex(x=>x.id===d.storyId); if(si>=0) STORIES.splice(si,1);
        delete SBY[d.storyId];
        if(readStory===d.storyId){ readStory='donut'; store.set('readStory','donut'); }
        if(sel.value.startsWith(d.storyId+':')){ sel.value='all'; store.set('scope','all'); }
      } else if(d.kind==='sub'){
        const tgt=STORIES.find(x=>x.id===d.targetStory);
        if(tgt){
          const pIdx=tgt.days.indexOf(d.partTitle||d.title);
          if(pIdx>=0){
            const rmDay=pIdx+1;
            tgt.days.splice(pIdx,1); tgt.text.splice(pIdx,1);
            tgt.items=tgt.items.filter(x=>x.day!==rmDay);
            tgt.items.forEach(x=>{ if(x.day>rmDay) x.day--; });
            ITEMS.forEach(x=>{ if(x.st===tgt.id && x.day>rmDay) x.day--; });
          }
        }
        if(sel.value.startsWith(d.targetStory+':')){ sel.value=d.targetStory+':all'; store.set('scope',sel.value); }
      }
      rebuildCanon(); updCounts(); buildScope(); SDD.label(); save(); persistUserDocs();
      setSt(`Removed “${d.partTitle||d.title}” from Read and Flashcards.`, true);
      renderUploadedList();
      if(mode==='read'||mode==='home'||mode==='dash') start(mode);
    });
    docsList.querySelectorAll('[data-upopen]').forEach(b=>b.onclick=()=>{
      const d = USER_DOCS.find(x=>x.id===b.dataset.upopen);
      if(!d) return;
      const sid = d.kind==='story' ? d.storyId : d.targetStory;
      readStory = sid; store.set('readStory', sid);
      const stObj = SBY[sid];
      const partIdx = (d.kind==='sub' && stObj) ? stObj.days.indexOf(d.partTitle||d.title)+1 : 0;
      sel.value = sid + (partIdx>0 ? ':'+partIdx : ':all');
      store.set('scope', sel.value);
      modal.hidden = true;
      start('read');
    });
  };

  const setUpMode = (m) => {
    upMode = m;
    mStoryBtn.classList.toggle('on', m==='story');
    mSubBtn.classList.toggle('on', m==='sub');
    storyFields.hidden = m!=='story';
    subFields.hidden = m!=='sub';
  };
  mStoryBtn.onclick = () => setUpMode('story');
  mSubBtn.onclick = () => setUpMode('sub');

  window.__openUploadDoc = (currentSid) => {
    setSt('', true);
    const nonList = STORIES.filter(x=>!x.list);
    targetSel.innerHTML = nonList.length
      ? nonList.map(x=>`<option value="${esc(x.id)}"${x.id===currentSid?' selected':''}>${esc(x.title)} (${x.days.length} parts)</option>`).join('')
      : '<option value="">No existing stories yet — create a New Story first</option>';
    mSubBtn.disabled = !nonList.length;
    if(!nonList.length) setUpMode('story');
    if(storyTitleIn) storyTitleIn.value = '';
    if(storySubIn) storySubIn.value = '';
    if(partTitleIn) partTitleIn.value = '';
    renderUploadedList();
    modal.hidden = false;
  };
  closeBtn.onclick = () => { modal.hidden = true; };
  modal.addEventListener('click', e => { if(e.target===modal) modal.hidden = true; });
  document.addEventListener('keydown', e => { if(e.key==='Escape' && !modal.hidden) modal.hidden = true; });

  const isYellowHex = hex => {
    const h = String(hex||'').replace('#','').trim();
    if(h.length!==6) return false;
    const r=parseInt(h.slice(0,2),16), g=parseInt(h.slice(2,4),16), b=parseInt(h.slice(4,6),16);
    return r>=200 && g>=180 && b<=140;
  };
  const isYellowRgb = arr => {
    if(!Array.isArray(arr) || arr.length<3) return false;
    const [r,g,b] = arr.map(v=>v<=1 ? v*255 : v);
    return r>=190 && g>=170 && b<=145;
  };
  const wrapHighlighted = (raw) => {
    const m = raw.match(/^([\s"'(“‘\[]*)(.*?)([\s"',.;:!?)"”’\]]*)$/);
    if(!m || !m[2].trim()) return {out: raw, term: ''};
    const term = m[2].replace(/\s+/g,' ').trim();
    return {out: `${m[1]}**${term}**${m[3]}`, term};
  };

  const __scriptLoads = {};
  const loadScriptOnce = (src) => {
    if(__scriptLoads[src]) return __scriptLoads[src];
    __scriptLoads[src] = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src; s.async = true;
      s.onload = () => resolve(true);
      s.onerror = () => { delete __scriptLoads[src]; reject(new Error('Failed to load ' + src)); };
      document.head.appendChild(s);
    });
    return __scriptLoads[src];
  };
  async function parseDocx(buf){
    if(typeof JSZip==='undefined'){
      try{ await loadScriptOnce('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js'); }catch(e){}
    }
    if(typeof JSZip==='undefined') throw new Error('Word parser library could not load. Check your internet connection and try again.');
    const zip = await JSZip.loadAsync(buf);
    const xmlFile = zip.file('word/document.xml');
    if(!xmlFile) throw new Error('Invalid Word (.docx) file.');
    const xmlStr = await xmlFile.async('string');
    const doc = new DOMParser().parseFromString(xmlStr, 'application/xml');
    const WNS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
    const paras = [...doc.getElementsByTagNameNS(WNS, 'p')];
    const outParas = [];
    const terms = [];
    const seen = new Set();
    for(const pEl of paras){
      const runs = [...pEl.childNodes].filter(n=>n.nodeType===1 && n.localName==='r');
      let pOut = '', curHL = '';
      const flushHL = () => {
        if(!curHL) return;
        const {out, term} = wrapHighlighted(curHL);
        pOut += out;
        if(term && term.length>=2 && term.length<=60){
          const k = term.toLowerCase();
          if(!seen.has(k)){ seen.add(k); terms.push(term); }
        }
        curHL = '';
      };
      for(const r of runs){
        const rPr = [...r.childNodes].find(n=>n.nodeType===1 && n.localName==='rPr');
        let isY = false;
        if(rPr){
          const hl = [...rPr.childNodes].find(n=>n.nodeType===1 && n.localName==='highlight');
          if(hl){
            const val = (hl.getAttributeNS(WNS,'val') || hl.getAttribute('w:val') || '').toLowerCase();
            if(val && val!=='none' && (val.includes('yellow') || val==='gold')) isY = true;
          }
          if(!isY){
            const shd = [...rPr.childNodes].find(n=>n.nodeType===1 && n.localName==='shd');
            if(shd){
              const fill = shd.getAttributeNS(WNS,'fill') || shd.getAttribute('w:fill') || '';
              if(isYellowHex(fill)) isY = true;
            }
          }
        }
        let txt = '';
        for(const ch of r.childNodes){
          if(ch.nodeType!==1) continue;
          if(ch.localName==='t') txt += ch.textContent || '';
          else if(ch.localName==='tab') txt += ' ';
          else if(ch.localName==='br') txt += '\n';
        }
        if(!txt) continue;
        if(isY){ curHL += txt; }
        else { flushHL(); pOut += txt; }
      }
      flushHL();
      const cleaned = pOut.replace(/[ \t]+/g,' ').trim();
      if(cleaned) outParas.push(cleaned);
    }
    return {text: outParas.join('\n\n'), terms};
  }

  async function parsePdf(buf){
    if(typeof pdfjsLib==='undefined'){
      try{ await loadScriptOnce('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js'); }catch(e){}
    }
    if(typeof pdfjsLib==='undefined') throw new Error('PDF parser library could not load. Check your internet connection and try again.');
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    const pdf = await pdfjsLib.getDocument({data: new Uint8Array(buf)}).promise;
    const outParas = [];
    const terms = [];
    const seen = new Set();
    for(let pn=1; pn<=pdf.numPages; pn++){
      const page = await pdf.getPage(pn);
      const tc = await page.getTextContent();
      const annots = await page.getAnnotations().catch(()=>[]);
      const hlBoxes = [];
      annots.forEach(a=>{
        if(a.subtype==='Highlight' && (!a.color || isYellowRgb(a.color))){
          if(Array.isArray(a.quadPoints) && a.quadPoints.length>=8){
            for(let q=0; q+7<a.quadPoints.length; q+=8){
              const xs=[a.quadPoints[q],a.quadPoints[q+2],a.quadPoints[q+4],a.quadPoints[q+6]];
              const ys=[a.quadPoints[q+1],a.quadPoints[q+3],a.quadPoints[q+5],a.quadPoints[q+7]];
              hlBoxes.push([Math.min(...xs)-2, Math.min(...ys)-2, Math.max(...xs)+2, Math.max(...ys)+2]);
            }
          } else if(Array.isArray(a.rect) && a.rect.length===4){
            hlBoxes.push([a.rect[0]-2, a.rect[1]-2, a.rect[2]+2, a.rect[3]+2]);
          }
        }
      });
      const inHL = (item) => {
        if(!hlBoxes.length || !item.transform) return false;
        const x = item.transform[4], y = item.transform[5];
        const cx = x + (item.width||0)*0.5, cy = y + (item.height||8)*0.4;
        return hlBoxes.some(([x1,y1,x2,y2])=>cx>=x1 && cx<=x2 && cy>=y1 && cy<=y2);
      };
      let pageTxt = '', curHL = '', prevY = null;
      const flushHL = () => {
        if(!curHL) return;
        const {out, term} = wrapHighlighted(curHL);
        pageTxt += out;
        if(term && term.length>=2 && term.length<=60){
          const k = term.toLowerCase();
          if(!seen.has(k)){ seen.add(k); terms.push(term); }
        }
        curHL = '';
      };
      for(const it of tc.items){
        const str = it.str || '';
        if(!str) continue;
        const y = it.transform ? it.transform[5] : prevY;
        if(prevY!==null && Math.abs(y-prevY)>18){ flushHL(); pageTxt += '\n\n'; }
        else if(prevY!==null && Math.abs(y-prevY)>5){ if(curHL) curHL += ' '; else pageTxt += ' '; }
        prevY = y;
        if(inHL(it)){ curHL += str; }
        else { flushHL(); pageTxt += str; }
      }
      flushHL();
      const cleaned = pageTxt.replace(/[ \t]+/g,' ').replace(/\n{3,}/g,'\n\n').trim();
      if(cleaned) outParas.push(cleaned);
    }
    return {text: outParas.join('\n\n'), terms};
  }

  const fetchJsonT = async (url, ms=7000) => {
    const ctrl = typeof AbortController!=='undefined' ? new AbortController() : null;
    const t = ctrl ? setTimeout(()=>ctrl.abort(), ms) : null;
    try{ const r = await fetch(url, {signal: ctrl?ctrl.signal:undefined}); if(!r.ok) return null; return await r.json(); }
    catch(e){ return null; }
    finally{ if(t) clearTimeout(t); }
  };

  const findContextSent = (fullText, term) => {
    const plain = fullText.replace(/\*\*/g,'');
    const escR = term.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
    const sents = plain.split(/(?<=[.!?])\s+|\n+/);
    const hit = sents.find(s=>new RegExp(escR,'i').test(s));
    if(hit){
      const blanked = hit.trim().replace(new RegExp(escR,'i'),'____');
      if(blanked.includes('____')) return blanked;
    }
    return `In the uploaded passage, the term ____ is highlighted for review.`;
  };

  async function enrichTerm(term, fullText, nextId){
    const existing = ITEMS.find(x=>WKEY(x.w)===WKEY(term));
    const storySent = findContextSent(fullText, term);
    if(existing){
      return {id:nextId, w:term, ans:term, p:existing.p||'', ipa:existing.ipa||'', m:existing.m, vi:existing.vi, syn:existing.syn||'–', img:existing.img||'📘', rs:existing.rs||storySent, ra:existing.ra||term, s:storySent};
    }
    const [dictRes, viFast, synRes] = await Promise.all([
      fetchJsonT('https://api.dictionaryapi.dev/api/v2/entries/en/'+encodeURIComponent(term), 3500),
      window.__translateEnToVi ? window.__translateEnToVi(term, '', '') : Promise.resolve(''),
      fetchJsonT('https://api.datamuse.com/words?ml='+encodeURIComponent(term)+'&max=4', 2500)
    ]);
    let pos='', ipa='', m='', vi=viFast||'', syn='', rs='';
    if(Array.isArray(dictRes) && dictRes[0]){
      const e = dictRes[0];
      ipa = e.phonetic || (e.phonetics||[]).map(x=>x.text).find(Boolean) || '';
      const mo = (e.meanings||[])[0];
      if(mo){
        const pMap={noun:'n',verb:'v',adjective:'adj',adverb:'adv'};
        pos = pMap[mo.partOfSpeech] || '';
        const defs = mo.definitions||[];
        if(defs[0] && defs[0].definition) m = (pos?`(${pos}) `:'') + defs[0].definition;
        const exD = defs.find(x=>x.example);
        if(exD && exD.example){
          const escR = term.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
          const bl = exD.example.replace(new RegExp(escR,'i'),'____');
          if(bl.includes('____')) rs = bl;
        }
        const syns = [...(mo.synonyms||[]),...defs.flatMap(x=>x.synonyms||[])].filter(x=>x&&x.toLowerCase()!==term.toLowerCase());
        if(syns.length) syn = [...new Set(syns)].slice(0,2).join(', ');
      }
    }
    if(!vi && m && window.__translateEnToVi) vi = await window.__translateEnToVi(term, m, pos);
    if(!syn && Array.isArray(synRes) && synRes.length){
      syn = synRes.map(x=>x.word).filter(x=>x&&x.toLowerCase()!==term.toLowerCase()).slice(0,2).join(', ');
    }
    if(!m) m = (term.includes(' ')?'(phr) ':'') + 'Highlighted vocabulary from your uploaded document.';
    if(!rs) rs = storySent;
    return {id:nextId, w:term, ans:term, p:ipa, ipa:'', m, vi:vi||'Từ vựng nổi bật trong tài liệu', syn:syn||'–', img:'📘', rs, ra:term, s:storySent};
  }

  fileIn.onchange = async (e) => {
    const file = e.target.files && e.target.files[0];
    if(!file) return;
    const ext = (file.name.split('.').pop()||'').toLowerCase();
    if(ext!=='docx' && ext!=='pdf'){
      setSt('Please select a Word (.docx) or PDF (.pdf) file.', false);
      fileIn.value = '';
      return;
    }
    const baseName = file.name.replace(/\.(docx|pdf)$/i,'').replace(/[_-]+/g,' ').trim();
    fileLabel.textContent = '⏳ Reading ' + file.name + '…';
    setSt('Reading document content and checking for yellow highlights…', true);
    try{
      const buf = await file.arrayBuffer();
      const parsed = ext==='docx' ? await parseDocx(buf) : await parsePdf(buf);
      if(!parsed.text || !parsed.text.trim()) throw new Error('No readable text was found in this file.');

      const items = [];
      if(parsed.terms.length){
        let nextId = Math.max(200000, ...ITEMS.map(x=>x.id), ...USER_DOCS.flatMap(d=>(d.items||[]).map(x=>x.id))) + 1;
        const CONC = 4;
        let doneCnt = 0;
        const results = new Array(parsed.terms.length);
        for(let startIdx=0; startIdx<parsed.terms.length; startIdx+=CONC){
          const batch = parsed.terms.slice(startIdx, startIdx + CONC);
          await Promise.all(batch.map(async (t, bi) => {
            const i = startIdx + bi;
            results[i] = await enrichTerm(t, parsed.text, nextId + i);
            doneCnt++;
            setSt(`Found ${parsed.terms.length} yellow-highlighted word${parsed.terms.length>1?'s':''} — building flashcards (${doneCnt}/${parsed.terms.length})…`, true);
          }));
        }
        results.forEach(it => { if(it) items.push(it); });
      }

      const docId = 'udoc_' + Date.now();
      let newDoc;
      if(upMode==='story'){
        const title = (storyTitleIn && storyTitleIn.value.trim()) || baseName || 'Uploaded Story';
        const sub = (storySubIn && storySubIn.value.trim()) || ('Uploaded ' + ext.toUpperCase());
        newDoc = {id:docId, kind:'story', storyId:'user-' + Date.now(), title, partTitle:title, sub, text:parsed.text, items, u:Date.now()};
      } else {
        const tgtId = (targetSel && targetSel.value) || readStory;
        const pTitle = (partTitleIn && partTitleIn.value.trim()) || baseName || 'Uploaded Part';
        newDoc = {id:docId, kind:'sub', targetStory:tgtId, title:pTitle, partTitle:pTitle, text:parsed.text, items, u:Date.now()};
      }

      USER_DOCS.push(newDoc);
      registerDocLive(newDoc);
      persistUserDocs();

      const destSid = newDoc.kind==='story' ? newDoc.storyId : newDoc.targetStory;
      const destStory = SBY[destSid];
      readStory = destSid; store.set('readStory', destSid);
      sel.value = destSid + (newDoc.kind==='sub' && destStory ? ':' + destStory.days.length : ':all');
      store.set('scope', sel.value);

      const fcMsg = items.length
        ? `Added ${items.length} flashcard${items.length>1?'s':''} from yellow highlights and highlighted them in Read!`
        : 'No yellow highlights found — loaded cleanly into Read without adding new flashcards.';
      setSt(`Imported “${newDoc.partTitle||newDoc.title}”! ${fcMsg}`, true);
      renderUploadedList();
      start('read');
      setTimeout(()=>{ modal.hidden = true; }, 1100);
    }catch(err){
      setSt(err && err.message ? err.message : 'Could not read that file. Please try another .docx or .pdf file.', false);
    }finally{
      fileLabel.textContent = '📄 Choose Word (.docx) or PDF (.pdf) file';
      fileIn.value = '';
    }
  };
})();


// ---------- Accurate English -> Vietnamese Translator (Offline Curated Dict + Lemmatized Google Translate + Lingva + MyMemory) ----------
const __getBuiltInViDict = (() => {
  let cache = null;
  return () => {
    if(cache) return cache;
    cache = new Map();
    try {
      const base = JSON.parse(BASE_STORIES_JSON);
      base.forEach(S => (S.items || []).forEach(it => {
        if(!it || !it.vi || /Từ vựng đã đánh dấu|Từ vựng nổi bật/i.test(it.vi)) return;
        const k1 = WKEY(it.w), k2 = WKEY(it.ans);
        if(k1 && !cache.has(k1)) cache.set(k1, it.vi);
        if(k2 && !cache.has(k2)) cache.set(k2, it.vi);
      }));
    } catch(e){}
    // Common academic / business / IELTS stems fallback
    const extra = {
      conclude:'kết luận, kết thúc', compile:'biên soạn, tổng hợp', refine:'tinh chỉnh, hoàn thiện',
      analysis:'sự phân tích', analyze:'phân tích', analyse:'phân tích', organizational:'thuộc về tổ chức',
      organization:'tổ chức', behavior:'hành vi, cách ứng xử', behaviour:'hành vi, cách ứng xử',
      assessment:'sự đánh giá', assess:'đánh giá', diagnose:'chẩn đoán, xác định nguyên nhân',
      motivation:'động lực', conflict:'xung đột, mâu thuẫn', ethics:'đạo đức', ethical:'thuộc đạo đức',
      solution:'giải pháp', turnover:'tỷ lệ nghỉ việc, doanh thu', defeat:'đánh bại, thất bại',
      renewal:'sự gia hạn, sự đổi mới', renew:'gia hạn, làm mới', strategy:'chiến lược', strategic:'mang tính chiến lược',
      recommendation:'khuyến nghị, đề xuất', recommend:'đề xuất, khuyến nghị', leadership:'khả năng lãnh đạo',
      centralized:'tập trung hóa', consultant:'chuyên viên tư vấn', implement:'triển khai, thực hiện',
      significant:'đáng kể, quan trọng', significance:'tầm quan trọng, ý nghĩa', resign:'từ chức, nghỉ việc'
    };
    Object.entries(extra).forEach(([k,v]) => { if(!cache.has(k)) cache.set(k, v); });
    return cache;
  };
})();

const __lemmaCandidates = (raw) => {
  const w = String(raw||'').toLowerCase().trim();
  const out = [w];
  if(!w || w.includes(' ')) return out;
  if(w.endsWith('ies') && w.length > 4) out.push(w.slice(0,-3)+'y');
  if(w.endsWith('ses') && w.length > 4) out.push(w.slice(0,-2)+'is', w.slice(0,-1), w.slice(0,-2));
  if(w.endsWith('es') && w.length > 3) out.push(w.slice(0,-1), w.slice(0,-2));
  if(w.endsWith('s') && !w.endsWith('ss') && w.length > 3) out.push(w.slice(0,-1));
  if(w.endsWith('ied') && w.length > 4) out.push(w.slice(0,-3)+'y');
  if(w.endsWith('ed') && w.length > 4) out.push(w.slice(0,-1), w.slice(0,-2));
  if(w.endsWith('ing') && w.length > 5) out.push(w.slice(0,-3), w.slice(0,-3)+'e');
  return [...new Set(out.filter(x => x.length >= 2))];
};

const __VI_TRANS_CACHE = new Map();
window.__translateEnToVi = async function(term, defEn, pos){
  const cleanTerm = String(term||'').trim();
  if(!cleanTerm) return '';
  const cands = __lemmaCandidates(cleanTerm);
  const cacheKey = cands[0] + '|' + (pos||'');
  if(__VI_TRANS_CACHE.has(cacheKey)) return __VI_TRANS_CACHE.get(cacheKey);

  // Tier 0: Built-in curated Vietnamese dictionary (0ms offline)
  const dict = __getBuiltInViDict();
  for(const c of cands){
    if(dict.has(c)){ const hit = dict.get(c); __VI_TRANS_CACHE.set(cacheKey, hit); return hit; }
  }

  const fetchJ = async (url, ms=3200) => {
    const ctrl = typeof AbortController!=='undefined' ? new AbortController() : null;
    const t = ctrl ? setTimeout(()=>ctrl.abort(), ms) : null;
    try{ const r = await fetch(url, {signal: ctrl?ctrl.signal:undefined}); if(!r.ok) return null; return await r.json(); }
    catch(e){ return null; }
    finally{ if(t) clearTimeout(t); }
  };
  const posName = {n:'noun',v:'verb',adj:'adjective',adv:'adverb'}[pos] || '';
  const goodVi = (txt) => {
    const v = String(txt||'').trim();
    if(!v || /MYMEMORY WARNING|QUERY LENGTH LIMIT/i.test(v)) return false;
    return !cands.includes(v.toLowerCase()) && v.toLowerCase() !== cleanTerm.toLowerCase();
  };
  const remember = (val) => { if(val) __VI_TRANS_CACHE.set(cacheKey, val); return val; };

  const qPrimary = cands.length > 1 ? cands[1] : cleanTerm;

  // Tier 1: Google Translate (single fast request, 3.2s timeout)
  const gUrl = 'https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=vi&dt=t&dt=bd&q=' + encodeURIComponent(qPrimary);
  const gData = await fetchJ(gUrl, 3200);
  if(Array.isArray(gData)){
    if(Array.isArray(gData[1]) && gData[1].length){
      const matchGrp = (posName && gData[1].find(g=>String(g[0]||'').toLowerCase()===posName)) || gData[1][0];
      if(matchGrp && Array.isArray(matchGrp[1]) && matchGrp[1].length){
        const picks = matchGrp[1].filter(goodVi).slice(0, 3);
        if(picks.length) return remember(picks.join(', '));
      }
    }
    if(Array.isArray(gData[0])){
      const joined = gData[0].map(seg=>seg&&seg[0]||'').join('').trim();
      if(goodVi(joined)) return remember(joined.toLowerCase());
    }
  }

  // Tier 2: Parallel fallback between MyMemory & Lingva (3s cap — dead mirror never adds extra wait)
  const [mm, lv] = await Promise.all([
    fetchJ('https://api.mymemory.translated.net/get?q=' + encodeURIComponent(qPrimary) + '&langpair=en|vi', 3000),
    fetchJ('https://lingva.ml/api/v1/en/vi/' + encodeURIComponent(qPrimary), 2500)
  ]);
  if(lv && goodVi(lv.translation)) return remember(String(lv.translation).trim().toLowerCase());
  if(mm && mm.responseData && goodVi(mm.responseData.translatedText)){
    return remember(String(mm.responseData.translatedText).trim().toLowerCase());
  }

  // Tier 3: Translate the short English definition if bare word failed
  const cleanDef = String(defEn||'').replace(/^\([^)]*\)\s*/,'').trim();
  if(cleanDef && cleanDef.length >= 4){
    const gDef = await fetchJ('https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=vi&dt=t&q=' + encodeURIComponent(cleanDef), 3000);
    if(Array.isArray(gDef) && Array.isArray(gDef[0])){
      const jd = gDef[0].map(seg=>seg&&seg[0]||'').join('').trim();
      if(jd && jd.toLowerCase() !== cleanDef.toLowerCase()) return remember(jd);
    }
  }
  return '';
};

// ---------- Read Section Highlight -> Auto-Generate Meaning (No Image) & Add Flashcard ----------
(function initReadHighlight(){
  const __READ_VOCAB_CACHE = new Map();
  const persistHls=()=>{
    dwWrite('dw_read_hl', READ_HLS);
    // Non-blocking debounced cloud sync so highlighting never stalls waiting on Firebase upload
    if(window.__queueSync) window.__queueSync();
  };
  const fetchJsonT=async(url,opts,ms=4500)=>{
    const ctrl=typeof AbortController!=='undefined'?new AbortController():null;
    const t=ctrl?setTimeout(()=>ctrl.abort(),ms):null;
    try{const r=await fetch(url,{...(opts||{}),signal:ctrl?ctrl.signal:undefined});if(!r.ok)return null;return await r.json();}
    catch(e){return null;}
    finally{if(t)clearTimeout(t);}
  };
  const extractSent=(text, term)=>{
    const plain=String(text||'').replace(/\*\*/g,'');
    const escR=term.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
    const parts=plain.split(/(?<=[.!?])\s+|\n+/);
    const hit=parts.find(x=>new RegExp(escR,'i').test(x));
    if(hit){
      const b=hit.trim().replace(new RegExp(escR,'i'),'____');
      if(b.includes('____')) return b;
    }
    return 'In this passage, the word ____ appears in context.';
  };
  const isPlaceholderVi=v=>!v||/Từ vựng đã đánh dấu|Từ vựng nổi bật/i.test(String(v));
  window.__highlightReadWord=async(S, partIdx, term, occIdx=null)=>{
    const dayNum=partIdx+1;
    const wKey=WKEY(term);
    const exist=S.items.find(x=>x.day===dayNum && (WKEY(x.w)===wKey||WKEY(x.ans)===wKey));
    if(exist){
      REMOVED.delete(exist.id);
      if(!boldInPart(S, partIdx, term, occIdx)) boldInPart(S, partIdx, exist.ans||term, occIdx);
      const hlRec=READ_HLS.find(x=>x.id===exist.id);
      if(hlRec && occIdx!=null){
        const set=new Set(Array.isArray(hlRec.occs)?hlRec.occs:(hlRec.occ!=null?[hlRec.occ]:[]));
        set.add(occIdx); hlRec.occs=[...set]; hlRec.u=Date.now();
        persistHls();
      }
      return exist.id;
    }
    const storySent=extractSent(S.text[partIdx]||'', term);
    let pos='', ipa='', m='', vi='', syn='', rs='';

    // 1. Instant 0ms local lookup (session cache + existing vocabulary across all stories)
    const cached=__READ_VOCAB_CACHE.get(wKey);
    if(cached){
      ({pos, ipa, m, vi, syn, rs}=cached);
    } else {
      const local=ITEMS.find(x=>WKEY(x.w)===wKey && x.m && !/^(\(phr\) )?Highlighted vocabulary/i.test(x.m));
      if(local){
        ipa=local.p||local.ipa||''; m=local.m||''; vi=isPlaceholderVi(local.vi)?'':local.vi;
        syn=local.syn&&local.syn!=='–'?local.syn:''; rs=local.rs||'';
      }
    }

    // 2. (AI removed) No Gemini/Groq: meanings come from dictionary + translation APIs below

    // 3. Parallel dictionary + synonyms + Vietnamese translation (single concurrent round-trip, no AI)
    if(!m || !vi){
      const [dictRes, synRes, viParallel]=await Promise.all([
        !m ? fetchJsonT('https://api.dictionaryapi.dev/api/v2/entries/en/'+encodeURIComponent(term), null, 3500) : Promise.resolve(null),
        !syn ? fetchJsonT('https://api.datamuse.com/words?ml='+encodeURIComponent(term)+'&max=4', null, 2500) : Promise.resolve(null),
        (!vi && window.__translateEnToVi) ? window.__translateEnToVi(term, m, pos) : Promise.resolve('')
      ]);
      if(viParallel) vi=viParallel;
      if(Array.isArray(dictRes)&&dictRes[0]){
        const e=dictRes[0];
        if(!ipa) ipa=e.phonetic||(e.phonetics||[]).map(x=>x.text).find(Boolean)||'';
        const mo=(e.meanings||[])[0];
        if(mo){
          const pm={noun:'n',verb:'v',adjective:'adj',adverb:'adv'};
          pos=pos||pm[mo.partOfSpeech]||'';
          const defs=mo.definitions||[];
          if(!m&&defs[0]&&defs[0].definition) m=(pos?`(${pos}) `:'')+defs[0].definition;
          const exD=defs.find(x=>x.example&&x.example.split(/\s+/).length>=5&&/[.!?]$/.test(x.example.trim()))||defs.find(x=>x.example);
          if(!rs&&exD&&exD.example){
            const escR=term.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
            const bl=exD.example.replace(new RegExp(escR,'i'),'____');
            if(bl.includes('____')) rs=bl;
          }
          const syns=[...(mo.synonyms||[]),...defs.flatMap(x=>x.synonyms||[])].filter(x=>x&&x.toLowerCase()!==term.toLowerCase());
          if(!syn&&syns.length) syn=[...new Set(syns)].slice(0,2).join(', ');
        }
      }
      if(!vi && m && window.__translateEnToVi){
        vi = await window.__translateEnToVi(term, m, pos);
      }
      if(!syn&&Array.isArray(synRes)&&synRes.length){
        syn=synRes.map(x=>x.word).filter(x=>x&&x.toLowerCase()!==term.toLowerCase()).slice(0,2).join(', ');
      }
    }

    if(m && !isPlaceholderVi(vi)){
      __READ_VOCAB_CACHE.set(wKey, {pos, ipa, m, vi, syn, rs});
    }
    if(!m) m=(term.includes(' ')?'(phr) ':'')+'Highlighted vocabulary from '+S.title+'.';
    if(!vi) vi='Từ vựng đã đánh dấu trong bài đọc';
    if(!rs) rs=storySent;
    let nextId=Math.max(300000,...ITEMS.map(x=>x.id),...READ_HLS.map(x=>x.id||0),...[...REMOVED])+1;
    while(BYID.has(nextId)||REMOVED.has(nextId)) nextId++;
    const rec={id:nextId, st:S.id, day:dayNum, w:term, ans:term, p:ipa, m, vi, syn:syn||'–', noImg:true, rs, ra:term, s:storySent, u:Date.now()};
    if(occIdx!=null) rec.occs=[occIdx];
    REMOVED.delete(rec.id);
    READ_HLS.push(rec);
    applyReadHl(rec);
    ITEMS.push(rec);
    BYID.set(rec.id, rec);
    {const tx=(S.text&&S.text[partIdx])||'';let pos=tx.toLowerCase().indexOf('**'+term.toLowerCase()+'**');STORY_POS.set(rec.id, (STORIES.indexOf(S))*1e9 + dayNum*1e7 + (pos<0?9e6:pos));}
    rebuildCanon(); updCounts(); buildScope(); SDD.label(); save();
    persistHls();
    return rec.id;
  };
  window.__mergeReadHls=(list)=>{
    let changed=false;
    (list||[]).forEach(raw=>{
      if(!raw||!raw.id) return;
      const hl={...raw, id:+raw.id, day:+(raw.day||1), noImg:(raw.noImg!==false)};
      if(hl.del){
        if(BYID.has(hl.id)) removeWord(hl.id, true);
        return;
      }
      const hasStory=!!(SBY[hl.st] && !DELETED_STORIES.has(hl.st));
      const curIdx=READ_HLS.findIndex(x=>+x.id===hl.id);
      if(curIdx<0 && !REMOVED.has(hl.id)){
        READ_HLS.push(hl);
        if(hasStory){
          applyReadHl(hl);
          if(!BYID.has(hl.id)){ ITEMS.push(hl); BYID.set(hl.id, hl); }
          const stIdx=STORIES.findIndex(x=>x.id===hl.st);
          if(stIdx>=0){
            const S=STORIES[stIdx], tx=(S.text&&S.text[hl.day-1])||'';
            const pos=tx.toLowerCase().indexOf('**'+String(hl.ans||hl.w).toLowerCase()+'**');
            STORY_POS.set(hl.id, stIdx*1e9 + hl.day*1e7 + (pos<0?9e6:pos));
          }
        }
        changed=true;
      } else if(curIdx>=0 && (hl.u||0)>(READ_HLS[curIdx].u||0)){
        READ_HLS[curIdx]=hl;
        const it=BYID.get(hl.id); if(it) Object.assign(it, hl);
        changed=true;
      }
      // Safety net: ensure any active READ_HLS item belonging to an existing story is present in ITEMS, BYID, and S.items
      if(!hl.del && !REMOVED.has(hl.id) && hasStory){
        applyReadHl(hl);
        if(!BYID.has(hl.id)){ ITEMS.push(hl); BYID.set(hl.id, hl); changed=true; }
      }
    });
    // Prune any orphaned items whose parent story no longer exists
    for(let k=ITEMS.length-1;k>=0;k--){
      if(ITEMS[k].st!=='mine' && !SBY[ITEMS[k].st]){
        BYID.delete(ITEMS[k].id);
        ITEMS.splice(k, 1);
        changed=true;
      }
    }
    if(changed){ dwWrite('dw_read_hl', READ_HLS); rebuildCanon(); updCounts(); buildScope(); SDD.label(); save(); }
  };
})();


// ---------- Hand-Drawn SVG Illustration Generator (Single Word + Story / Sub-story Batch) ----------
(function initSvgGenerator(){
  const persistSvgs=()=>{
    dwWrite('dw_custom_svg', CUSTOM_SVGS);
    if(window.__pushCloudNow) window.__pushCloudNow(); else if(window.__queueSync) window.__queueSync();
  };
  const hasBuiltInArt=(it)=>{
    if(!it || it.noImg) return false;
    if(CUSTOM_SVGS[String(it.id)] || CUSTOM_SVGS[WKEY(it.w)]) return true;
    return !!ART(it);
  };
  const wrapSvg=(inner, label)=>`<svg viewBox="0 0 160 100" class="art" role="img" aria-label="Illustration for ${String(label||'word').replace(/"/g,'')}"><defs><clipPath id="cp"><rect width="160" height="100" rx="10"/></clipPath></defs><g clip-path="url(#cp)">${inner}</g></svg>`;

  // Extract a crisp 1-3 word visual cue from synonym or core English meaning (not just repeating the word)
  const extractCue=(it)=>{
    const syn=String(it.syn||'').replace(/[–—]/g,'').split(/[;,/]/)[0].trim();
    if(syn && syn.length>=3 && syn.length<=18 && syn.toLowerCase()!==String(it.w||'').toLowerCase()) return syn.toUpperCase();
    const m=String(it.m||'').replace(/^\([^)]*\)\s*/,'').replace(/^(to |a |an |the |being |having |something |someone |the act of |the state of |in a |very )/i,'').split(/[.;,]/)[0].trim();
    const words=m.split(/\s+/).filter(Boolean).slice(0,3).join(' ');
    return (words||String(it.w||'')).toUpperCase().slice(0,18);
  };

  const composeHandDrawn=(it, attempt=0)=>{
    const L=A.L;
    const w=String(it.w||'').trim();
    const coreTxt=(w+' '+(it.m||'')+' '+(it.syn||'')).toLowerCase();
    const viTxt=String(it.vi||'').toLowerCase();
    const exTxt=((it.rs||'')+' '+(it.s||'')).toLowerCase();
    const cue=extractCue(it);
    const hHash=[...w].reduce((a,c)=>((a*31)+c.charCodeAt(0))|0, 0);
    const P=(x,c,m,s)=>L.person(x,92,s||1.05,c,m);
    const badge=(label,col='navy')=>`<rect x="18" y="81" width="124" height="15" rx="7.5" fill="rgba(255,255,255,0.88)" stroke="#e2e8f0" stroke-width="0.9"/>`+L.text(80,91.5,label.slice(0,18),7.6,col,700);

    // Weighted semantic domains with 3 meaning-accurate visual variations each
    const domains=[
      {
        re:/\b(money|price|cost|budget|profit|pay|bank|econom|financ|market|tax|invest|sale|wealth|fund|fee|salary|rich|afford|costly|cheap|debt|loan|revenue|wage|subsid|equity|tiền|giá|tài chính|lợi nhuận|ngân sách)/g,
        variants:[
          ()=>L.bg('gold')+L.coins(46,72,4,1.15)+L.chart(112,78,1,'up','green')+L.bill(48,30,1)+badge(cue,'#78350f'),
          ()=>L.bg('room')+L.moneybag(54,74,1.25)+L.arrow(78,52,102,52,'green',2.6)+L.coins(122,74,3,1.1)+badge(cue,'green'),
          ()=>L.bg('plain')+L.bill(52,44,1.3)+L.bill(62,56,1.2)+L.chart(114,76,1.05,'up','blue')+badge(cue,'navy')
        ]
      },
      {
        re:/\b(speak|talk|say|word|language|speech|discuss|argu|convers|voice|tell|phrase|term|claim|announc|debate|critic|persuad|alleg|contend|boast|whisper|shout|nói|giao tiếp|tranh luận|phát biểu|từ ngữ)/g,
        variants:[
          ()=>L.bg('plain')+P(44,'blue','happy',1.05)+L.bubble(108,34,cue.slice(0,12),Math.max(48,cue.slice(0,12).length*5.4))+L.mega(116,70,.75)+badge(cue,'navy'),
          ()=>L.bg('sky')+P(42,'purple','ok',1)+P(118,'teal','happy',1)+L.bubble(80,26,'“ ”',34)+L.arrow(62,54,98,54,'orange',2.2)+badge(cue,'purple'),
          ()=>L.bg('room')+L.mega(54,54,1.15)+L.star(114,34,.8,'gold')+L.bubble(112,60,cue.slice(0,10),52)+badge(cue,'red')
        ]
      },
      {
        re:/\b(book|read|study|learn|school|exam|educat|research|knowledge|theor|write|essay|novel|author|story|literar|biograph|scholar|dissert|bibliograph|academ|sách|học|nghiên cứu|văn học|viết)/g,
        variants:[
          ()=>L.bg('room')+L.book(56,68,1.55,'blue')+L.magnifier(114,46,1.15)+L.star(114,22,.6,'gold')+badge(cue,'navy'),
          ()=>L.bg('plain')+L.book(50,68,1.35,'purple')+L.doc(110,68,1.2)+L.bulb(82,28,.95,true)+badge(cue,'purple'),
          ()=>L.bg('sky')+P(44,'navy','happy',1)+L.book(106,68,1.45,'red')+L.star(126,24,.7,'gold')+badge(cue,'navy')
        ]
      },
      {
        re:/\b(work|office|job|career|business|compan|manag|team|lead|meeting|employ|project|organiz|corporat|industry|firm|client|custom|brand|marketing|công ty|kinh doanh|quản lý|văn phòng|nhân viên)/g,
        variants:[
          ()=>L.bg('city')+L.building(40,78,.9,'blue',52)+P(90,'navy','happy',1)+L.laptop(126,78,.8)+badge(cue,'navy'),
          ()=>L.bg('room')+L.laptop(56,74,1.15)+L.chart(116,76,.95,'up','teal')+L.star(84,22,.65,'gold')+badge(cue,'teal'),
          ()=>L.bg('city')+L.shop(54,78,1.05,'orange','BIZ')+P(114,'blue','happy',1.05)+badge(cue,'navy')
        ]
      },
      {
        re:/\b(ship|sea|ocean|sail|port|voyage|seafar|marin|river|lake|water|flood|wave|coast|island|coral|reef|fish|barge|biển|sông|nước|tàu|đảo)/g,
        variants:[
          ()=>L.bg('sea')+L.ship(78,68,1.15,'brown',true)+L.water(68,'#38bdf8')+L.sun(132,22,.7)+badge(cue,'navy'),
          ()=>L.bg('sea')+L.water(62,'#0284c7')+L.sun(36,24,.8)+L.cloud(112,24,.85)+badge(cue,'navy'),
          ()=>L.bg('sky')+L.ship(58,70,1.05,'teal',true)+L.water(70,'#60a5fa')+L.flag(122,64,.9,'red')+badge(cue,'navy')
        ]
      },
      {
        re:/\b(car|bus|train|plane|travel|trip|road|drive|flight|vehicle|fleet|journey|commut|traffic|transport|highway|airport|xe|du lịch|chuyến đi|giao thông)/g,
        variants:[
          ()=>L.bg('sky')+L.car(58,76,1.1,'red')+L.plane(118,26,.8,'#ffffff')+L.cloud(40,22,.8)+badge(cue,'navy'),
          ()=>L.bg('city')+L.truck(74,76,1.05,'orange')+L.building(128,76,.8,'gray',44)+badge(cue,'navy'),
          ()=>L.bg('sky')+L.globe(52,50,1.15)+L.plane(114,34,.9,'#ffffff')+L.arrow(74,50,104,42,'blue',2.2)+badge(cue,'navy')
        ]
      },
      {
        re:/\b(time|clock|hour|day|year|schedule|fast|quick|slow|delay|wait|period|future|past|century|age|decade|deadline|punctual|elaps|temporary|transient|ancient|thời gian|nhanh|chậm|tương lai|quá khứ)/g,
        variants:[
          ()=>L.bg('sky')+L.hourglass(46,50,1.1)+L.arrow(68,50,92,50,'purple',2.4)+L.clock(118,50,1.15)+badge(cue,'purple'),
          ()=>L.bg('plain')+L.clock(56,48,1.25)+L.watch(116,66,1.2)+badge(cue,'navy'),
          ()=>L.bg('room')+L.hourglass(80,48,1.3)+L.star(38,28,.7,'gold')+L.star(122,28,.7,'gold')+badge(cue,'navy')
        ]
      },
      {
        re:/\b(food|eat|drink|cook|meal|taste|hungry|diet|restaurant|fruit|coffee|tea|nutrition|bread|sugar|sweet|flavor|flavour|kitchen|bake|ăn|uống|thức ăn|nấu|trà|cà phê)/g,
        variants:[
          ()=>L.bg('room')+L.cup(54,68,1.4,'#f59e0b',true)+L.bottle(112,72,1.2,'green','')+L.star(84,24,.65,'gold')+badge(cue,'#92400e'),
          ()=>L.bg('gold')+L.cup(80,68,1.5,'#db2777',true)+L.heart(42,32,.75,'red')+L.star(120,30,.75,'gold')+badge(cue,'red'),
          ()=>L.bg('room')+L.shop(54,76,1,'orange','CAFE')+L.cup(118,70,1.25,'#f59e0b',true)+badge(cue,'#92400e')
        ]
      },
      {
        re:/\b(health|medic|doctor|sick|pain|hospital|body|mind|sleep|stress|exercise|mental|brain|psycholog|dna|gene|cure|remedy|therap|disease|illness|antibiot|sức khỏe|bệnh|bác sĩ|não|tâm lý|chữa)/g,
        variants:[
          ()=>L.bg('plain')+L.brain(54,48,1.3)+L.pill(114,42,1.1)+L.heart(114,68,.85,'red')+badge(cue,'red'),
          ()=>L.bg('green')+L.heart(54,48,1.35,'red')+L.check(114,48,1.2,'green')+badge(cue,'green'),
          ()=>L.bg('plain')+L.pill(52,50,1.25)+L.arrow(74,50,96,50,'green',2.4)+P(120,'teal','happy',1)+badge(cue,'teal')
        ]
      },
      {
        re:/\b(law|legal|rule|court|crime|polic|right|govern|policy|contract|ban|forbid|justice|fair|equal|judg|welfare|bill|regul|stipulat|luật|quy định|chính phủ|công bằng|quyền)/g,
        variants:[
          ()=>L.bg('room')+L.scale(60,76,1.15,0)+L.shield(118,50,1.25,'blue')+badge(cue,'navy'),
          ()=>L.bg('plain')+L.doc(56,68,1.3)+L.scale(112,76,1.05,0)+badge(cue,'navy'),
          ()=>L.bg('city')+L.building(50,76,.9,'navy',52)+L.shield(112,52,1.3,'blue')+badge(cue,'navy')
        ]
      },
      {
        re:/\b(happy|joy|love|smile|laugh|celebrat|cheer|delight|glad|pleasant|fun|success|win|achieve|award|prize|fame|victory|superb|eminent|glory|vui|hạnh phúc|thành công|chiến thắng|giải thưởng)/g,
        variants:[
          ()=>L.bg('sky')+L.trophy(56,76,1.2)+P(108,'teal','happy',1.05)+L.star(34,24,.75,'gold')+L.star(128,24,.75,'gold')+badge(cue,'#b45309'),
          ()=>L.bg('gold')+L.trophy(80,76,1.35)+L.star(40,34,.9,'gold')+L.star(120,34,.9,'gold')+badge(cue,'#b45309'),
          ()=>L.bg('sky')+P(52,'pink','happy',1.05)+L.heart(108,44,1.25,'red')+L.star(108,20,.6,'gold')+badge(cue,'red')
        ]
      },
      {
        re:/\b(sad|angry|fear|worry|anxious|cry|hurt|danger|risk|threat|war|fight|conflict|attack|problem|crisis|damage|harm|fail|wreck|catastroph|tragedy|fraud|peril|buồn|giận|nguy hiểm|rủi ro|xung đột|thất bại)/g,
        variants:[
          ()=>L.bg('red')+P(46,'red','sad',1.05)+L.bolt(94,44,1.25,'yellow')+L.cross(126,52,1.05,'red')+badge(cue,'red'),
          ()=>L.bg('plain')+L.fire(56,74,1.25)+L.bolt(110,46,1.3,'orange')+badge(cue,'red'),
          ()=>L.bg('red')+L.cross(54,48,1.25,'red')+P(112,'dark','angry',1.05)+badge(cue,'red')
        ]
      },
      {
        re:/\b(tree|plant|nature|forest|woodland|earth|climate|weather|animal|bird|wildlife|environment|ecology|zoolog|garden|park|farm|crop|harvest|pollina|cây|rừng|thiên nhiên|động vật|môi trường|nông nghiệp)/g,
        variants:[
          ()=>L.bg('sky')+L.tree(36,76,1.15,'green')+L.mountain(94,76,1.15,'#64748b',true)+L.sun(132,20,.8)+badge(cue,'green'),
          ()=>L.bg('green')+L.tree(46,76,1.25,'green')+L.tree(114,76,1.1,'teal')+L.sun(80,22,.85)+badge(cue,'green'),
          ()=>L.bg('sky')+L.globe(56,48,1.2)+L.tree(118,76,1.15,'green')+L.cloud(104,22,.75)+badge(cue,'green')
        ]
      },
      {
        re:/\b(tech|computer|data|digital|internet|phone|code|software|machine|robot|ai|science|experiment|magnet|electric|space|planet|orbit|processor|satellite|công nghệ|máy tính|khoa học|điện|vũ trụ)/g,
        variants:[
          ()=>L.bg('night')+L.laptop(54,74,1.05)+L.gear(114,40,1,'orange')+L.bolt(114,68,.9,'yellow')+L.star(30,20,.5,'gold')+badge(cue,'navy'),
          ()=>L.bg('night')+L.globe(54,48,1.15)+L.gear(114,50,1.2,'teal')+L.star(128,20,.6,'gold')+badge(cue,'navy'),
          ()=>L.bg('plain')+L.phone(54,74,1.15)+L.arrow(74,48,96,48,'blue',2.4)+L.laptop(120,74,.9)+badge(cue,'navy')
        ]
      },
      {
        re:/\b(house|home|room|build|city|street|place|door|wall|urban|suburb|apartment|village|housing|estate|balcony|roof|shelter|cathedral|nhà|thành phố|xây dựng|căn hộ|ngoại ô)/g,
        variants:[
          ()=>L.bg('sky')+L.house(48,76,1.1,'orange')+L.building(112,76,.9,'teal',50)+L.tree(80,76,.8,'green')+badge(cue,'navy'),
          ()=>L.bg('city')+L.building(44,76,.9,'blue',48)+L.building(82,76,.95,'purple',56)+L.building(118,76,.85,'teal',42)+badge(cue,'navy'),
          ()=>L.bg('sky')+L.house(80,76,1.3,'orange')+L.sun(128,22,.8)+L.tree(36,76,1,'green')+badge(cue,'#9a3412')
        ]
      },
      {
        re:/\b(idea|think|plan|smart|clever|creative|solve|goal|target|invent|design|strategy|vision|focus|discover|envisag|devis|insight|ý tưởng|suy nghĩ|kế hoạch|sáng tạo|mục tiêu|phát minh)/g,
        variants:[
          ()=>L.bg('room')+L.bulb(50,48,1.35,true)+L.target(116,50,1.2)+L.arrow(70,48,100,48,'orange',2.4)+badge(cue,'#b45309'),
          ()=>L.bg('plain')+L.brain(52,48,1.2)+L.bulb(114,48,1.3,true)+L.star(84,22,.7,'gold')+badge(cue,'purple'),
          ()=>L.bg('sky')+L.target(56,50,1.25)+L.flag(116,74,1.15,'red')+L.arrow(76,50,102,50,'green',2.4)+badge(cue,'green')
        ]
      },
      {
        re:/\b(grow|increase|rise|improve|boost|expand|surge|intensif|develop|progress|advance|upgrade|leap|stride|escalat|tăng|phát triển|cải thiện|tiến bộ|bùng nổ)/g,
        variants:[
          ()=>L.bg('green')+L.chart(60,76,1.2,'up','green')+L.stairs(120,76,.8,'teal')+L.star(126,22,.7,'gold')+badge(cue,'green'),
          ()=>L.bg('plain')+L.stairs(58,76,1,'green')+L.arrow(88,68,122,26,'green',3)+L.star(128,22,.75,'gold')+badge(cue,'green'),
          ()=>L.bg('sky')+L.chart(80,76,1.3,'up','blue')+L.star(36,28,.75,'gold')+L.star(124,24,.75,'gold')+badge(cue,'navy')
        ]
      },
      {
        re:/\b(drop|fall|decline|reduce|decrease|shrink|loss|deteriorat|less|cut|weak|short|dwindl|diminish|degrad|giảm|suy thoái|mất|thu nhỏ|yếu|xuống cấp)/g,
        variants:[
          ()=>L.bg('red')+L.chart(60,76,1.2,'down','red')+L.arrow(116,24,116,68,'red',3)+badge(cue,'red'),
          ()=>L.bg('plain')+L.arrow(44,28,116,68,'red',3.2)+L.cross(122,30,.9,'red')+badge(cue,'red'),
          ()=>L.bg('red')+L.chart(80,76,1.25,'down','orange')+L.cloud(40,24,.8,'#9ca3af')+badge(cue,'red')
        ]
      },
      {
        re:/\b(hide|secret|lock|protect|safe|guard|private|secure|camouflag|obscur|enclos|trap|captiv|cipher|giấu|bí mật|bảo vệ|an toàn|khóa|che giấu)/g,
        variants:[
          ()=>L.bg('plain')+L.lock(56,56,1.3,false)+L.shield(112,52,1.25,'green')+badge(cue,'green'),
          ()=>L.bg('room')+L.key(52,56,1.2)+L.lock(112,56,1.25,false)+badge(cue,'navy'),
          ()=>L.bg('plain')+L.shield(80,50,1.45,'blue')+L.check(80,50,.95,'white')+badge(cue,'navy')
        ]
      },
      {
        re:/\b(compare|balance|differ|similar|match|connect|link|analog|ratio|scale|trade|combin|blend|mix|unif|so sánh|cân bằng|kết nối|tương đồng|kết hợp)/g,
        variants:[
          ()=>L.bg('plain')+L.puzzle(54,48,1.25,'purple')+L.puzzle(106,48,1.25,'teal')+L.chain(80,48,.9)+badge(cue,'purple'),
          ()=>L.bg('room')+L.scale(80,76,1.25,0)+L.star(38,28,.65,'gold')+L.star(122,28,.65,'gold')+badge(cue,'navy'),
          ()=>L.bg('plain')+L.chain(80,48,1.35)+L.puzzle(38,48,.95,'blue')+L.puzzle(122,48,.95,'orange')+badge(cue,'navy')
        ]
      },
      {
        re:/\b(move|push|pull|repel|attract|bounce|jump|run|walk|flow|spread|scatter|shift|turn|rotat|wobbl|di chuyển|đẩy|kéo|lan rộng|chuyển động)/g,
        variants:[
          ()=>L.bg('sky')+L.arrow(30,48,74,48,'blue',3)+L.arrow(130,48,86,48,'red',3)+L.bolt(80,26,.85,'yellow')+badge(cue,'navy'),
          ()=>L.bg('plain')+P(46,'teal','happy',1.05)+L.arrow(70,50,126,50,'orange',3)+L.star(126,30,.7,'gold')+badge(cue,'#c2410c'),
          ()=>L.bg('sky')+L.arrow(34,62,126,30,'purple',3)+L.cloud(48,26,.75)+badge(cue,'purple')
        ]
      },
      {
        re:/\b(clean|tidy|fix|repair|rectif|restor|renew|renovat|rehabilit|polish|neat|wash|dọn|sửa|khắc phục|làm sạch|gọn gàng|cải tạo)/g,
        variants:[
          ()=>L.bg('green')+L.gear(54,48,1.15,'blue')+L.arrow(78,48,100,48,'green',2.4)+L.check(120,48,1.2,'green')+badge(cue,'green'),
          ()=>L.bg('sky')+L.house(56,74,1.1,'teal')+L.star(114,34,.9,'gold')+L.check(114,62,1,'green')+badge(cue,'teal'),
          ()=>L.bg('plain')+L.check(80,48,1.45,'green')+L.star(38,30,.75,'gold')+L.star(122,30,.75,'gold')+badge(cue,'green')
        ]
      },
      {
        re:/\b(people|person|friend|family|group|social|crowd|community|public|human|culture|society|neighbour|citizen|tribe|folk|người|bạn|gia đình|cộng đồng|xã hội)/g,
        variants:[
          ()=>L.bg('sky')+L.crowd(80,80,4,.9)+L.heart(80,22,.8,'red')+badge(cue,'navy'),
          ()=>L.bg('room')+P(52,'blue','happy',1.05)+P(108,'pink','happy',1.05)+L.heart(80,34,.85,'red')+badge(cue,'red'),
          ()=>L.bg('sky')+L.crowd(80,80,3,1)+L.globe(80,24,.55)+badge(cue,'teal')
        ]
      }
    ];

    // Score every domain using weighted matches (core meaning 3x, Vietnamese 2x, example 1x)
    const scored=domains.map((d, idx)=>{
      const mCore=(coreTxt.match(d.re)||[]).length;
      const mVi=(viTxt.match(d.re)||[]).length;
      const mEx=(exTxt.match(d.re)||[]).length;
      return {d, idx, score: mCore*3 + mVi*2 + mEx};
    }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score);

    if(scored.length){
      // Cycle across variations of the top matching domain(s) so EVERY regenerate click stays accurate AND visibly fresh!
      const pool=[];
      scored.slice(0,2).forEach(s=>s.d.variants.forEach(v=>pool.push(v)));
      const fn=pool[Math.abs(attempt) % pool.length];
      return wrapSvg(fn(), w);
    }

    // Smart meaning-cued fallbacks when no specific domain keyword matches
    const fallbacks=[
      ()=>L.bg('sky')+L.bulb(50,48,1.3,true)+L.book(108,66,1.35,'blue')+L.star(80,22,.7,'gold')+badge(cue,'navy'),
      ()=>L.bg('room')+P(48,'teal','happy',1.05)+L.doc(108,68,1.2)+L.magnifier(116,48,1)+badge(cue,'purple'),
      ()=>L.bg('plain')+L.globe(54,48,1.2)+L.arrow(78,48,100,48,'orange',2.4)+L.star(120,48,1.25,'gold')+badge(cue,'navy'),
      ()=>L.bg('sky')+L.flag(46,74,1.2,'red')+L.stairs(108,76,.95,'teal')+L.sun(132,20,.75)+badge(cue,'navy')
    ];
    return wrapSvg(fallbacks[Math.abs(hHash + attempt) % fallbacks.length](), w);
  };

  // ---------- Dedicated Per-Card Image Store (IndexedDB + Lazy Firebase users/{uid}/cardImages/{cardId}) ----------
  const IDB_NAME='vocabstories_card_images_v1';
  const IDB_STORE='images';
  const CARD_IMG_MEM=new Map(); // `${uid}::${safeId}` -> visual object | '__none__'
  const CARD_IMG_INFLIGHT=new Map(); // `${uid}::${safeId}` -> Promise
  let idbPromise=null;

  const safeCardKey=(id)=>String(id==null?'':id).replace(/[.#$\[\]\/]/g,'_');
  const getImgUid=()=>String((typeof ACTIVE_PROFILE_ID!=='undefined' && ACTIVE_PROFILE_ID) || 'local');
  const memKey=(uid, id)=>`${uid}::${safeCardKey(id)}`;

  const openCardImgDb=()=>{
    if(idbPromise) return idbPromise;
    if(typeof indexedDB==='undefined') return Promise.resolve(null);
    idbPromise=new Promise(resolve=>{
      try{
        const req=indexedDB.open(IDB_NAME, 1);
        req.onupgradeneeded=()=>{
          try{
            const db=req.result;
            if(!db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE);
          }catch(e){}
        };
        req.onsuccess=()=>resolve(req.result);
        req.onerror=()=>resolve(null);
      }catch(e){ resolve(null); }
    });
    return idbPromise;
  };

  const idbGet=async(key)=>{
    const db=await openCardImgDb();
    if(!db) return undefined;
    return new Promise(resolve=>{
      try{
        const tx=db.transaction(IDB_STORE, 'readonly');
        const req=tx.objectStore(IDB_STORE).get(key);
        req.onsuccess=()=>resolve(req.result);
        req.onerror=()=>resolve(undefined);
      }catch(e){ resolve(undefined); }
    });
  };

  const idbPut=async(key, val)=>{
    const db=await openCardImgDb();
    if(!db) return false;
    return new Promise(resolve=>{
      try{
        const tx=db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).put(val, key);
        tx.oncomplete=()=>resolve(true);
        tx.onerror=()=>resolve(false);
      }catch(e){ resolve(false); }
    });
  };

  // Compress any Base64 raster image to <=256x256px WebP (fallback JPEG 0.7) (~10-25KB)
  const compressRasterDataUrl=(dataUrl, maxDim=256, quality=0.7)=>new Promise(resolve=>{
    try{
      if(!dataUrl || !/^data:image\/(?!svg)/i.test(dataUrl)) return resolve(dataUrl);
      const img=new Image();
      img.onload=()=>{
        try{
          const w=img.naturalWidth||img.width||maxDim;
          const h=img.naturalHeight||img.height||maxDim;
          const scale=Math.min(1, maxDim/Math.max(w, h, 1));
          const tw=Math.max(1, Math.round(w*scale));
          const th=Math.max(1, Math.round(h*scale));
          const cv=document.createElement('canvas');
          cv.width=tw; cv.height=th;
          const ctx=cv.getContext('2d');
          ctx.drawImage(img, 0, 0, tw, th);
          let out='';
          try{ out=cv.toDataURL('image/webp', quality); }catch(e){}
          if(!out || !out.startsWith('data:image/webp')) out=cv.toDataURL('image/jpeg', quality);
          resolve(out || dataUrl);
        }catch(e){ resolve(dataUrl); }
      };
      img.onerror=()=>resolve(dataUrl);
      img.src=dataUrl;
    }catch(e){ resolve(dataUrl); }
  });
  window.__compressCardImage=compressRasterDataUrl;

  const isValidVisualEntry=(v)=>{
    if(!v) return false;
    if(typeof v==='string'){
      const s=v.trim();
      return (/^<svg\b/i.test(s) && !!(window.__svgFix && window.__svgFix(s))) || /^data:image\/(webp|jpeg|jpg|png);base64,/i.test(s);
    }
    if(typeof v==='object'){
      if(v.type==='svg' && typeof v.code==='string' && /^<svg\b/i.test(v.code.trim())) return !!(window.__svgFix && window.__svgFix(v.code));
      if(v.type==='img' && typeof v.dataUrl==='string' && /^data:image\/(webp|jpeg|jpg|png);base64,/i.test(v.dataUrl.trim())) return true;
    }
    return false;
  };

  window.__getCardImageSync=(it)=>{
    if(!it) return null;
    const mk=memKey(getImgUid(), it.id);
    const cached=CARD_IMG_MEM.get(mk);
    if(cached && cached!=='__none__') return cached;
    // Read-only fallback to any legacy CUSTOM_SVGS already present in local memory
    const legacy=CUSTOM_SVGS[String(it.id)] || CUSTOM_SVGS[WKEY(it.w)] || null;
    return isValidVisualEntry(legacy) ? legacy : null;
  };

  const fetchSingleCardImageFromFirebase=async(uid, cardId)=>{
    const u=window.__CURRENT_AUTH_USER;
    if(!u || u.isLocalPreview) return null;
    if(typeof window.getUserDbUrl!=='function') return null;
    const ep=window.getUserDbUrl(uid, 'cardImages/' + safeCardKey(cardId));
    if(!ep) return null;
    try{
      const authEp=(typeof window.__withAuthToken==='function') ? await window.__withAuthToken(ep) : ep;
      const res=await fetch(authEp);
      if(!res.ok) return null;
      const data=await res.json();
      return isValidVisualEntry(data) ? data : null;
    }catch(e){ return null; }
  };

  const saveCardImageIncremental=async(cardId, visual)=>{
    const uid=getImgUid();
    const mk=memKey(uid, cardId);
    let payload=visual;
    if(payload && payload.type==='img' && typeof payload.dataUrl==='string'){
      const compressed=await compressRasterDataUrl(payload.dataUrl, 240, 0.6);
      payload={ ...payload, dataUrl: compressed, updatedAt: Date.now() };
    } else if(payload && typeof payload==='object'){
      payload={ ...payload, updatedAt: Date.now() };
    }
    CARD_IMG_MEM.set(mk, payload);
    await idbPut(mk, payload);
    // Incremental write ONLY to users/{uid}/cardImages/{cardId}.json (never touches users/{uid}/data)
    const u=window.__CURRENT_AUTH_USER;
    if(u && !u.isLocalPreview && typeof window.getUserDbUrl==='function'){
      const ep=window.getUserDbUrl(uid, 'cardImages/' + safeCardKey(cardId));
      if(ep){
        try{
          const authEp=(typeof window.__withAuthToken==='function') ? await window.__withAuthToken(ep, { silent: true }) : ep;
          await fetch(authEp, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });
        }catch(e){}
      }
    }
    return payload;
  };

  const loadOneCardLazy=async(it)=>{
    if(!it) return null;
    const uid=getImgUid();
    const mk=memKey(uid, it.id);
    if(CARD_IMG_MEM.has(mk)){
      const v=CARD_IMG_MEM.get(mk);
      return v==='__none__' ? null : v;
    }
    if(CARD_IMG_INFLIGHT.has(mk)) return CARD_IMG_INFLIGHT.get(mk);
    const job=(async()=>{
      try{
        // 1. Check IndexedDB browser cache first (0 Firebase reads, including 24h negative cache)
        const cached=await idbGet(mk);
        if(isValidVisualEntry(cached)){
          CARD_IMG_MEM.set(mk, cached);
          return cached;
        }
        if(cached && cached.__none__ && (Date.now() - (cached.ts || 0)) < 86400000){
          CARD_IMG_MEM.set(mk, '__none__');
          return null;
        }
        // 2. Lazy single-card read from Firebase users/{uid}/cardImages/{cardId}
        const remote=await fetchSingleCardImageFromFirebase(uid, it.id);
        if(isValidVisualEntry(remote)){
          CARD_IMG_MEM.set(mk, remote);
          await idbPut(mk, remote);
          return remote;
        }
        CARD_IMG_MEM.set(mk, '__none__');
        idbPut(mk, { __none__: true, ts: Date.now() }).catch(()=>{});
        return null;
      }finally{
        CARD_IMG_INFLIGHT.delete(mk);
      }
    })();
    CARD_IMG_INFLIGHT.set(mk, job);
    return job;
  };

  window.__lazyLoadCardImage=(it, nextIt, onLoaded)=>{
    if(it){
      const hadSync=!!window.__getCardImageSync(it);
      loadOneCardLazy(it).then(found=>{
        if(found && !hadSync && typeof onLoaded==='function') onLoaded(found);
      }).catch(()=>{});
    }
    // Optionally prefetch ONLY the next 1 card in the background
    if(nextIt){
      loadOneCardLazy(nextIt).catch(()=>{});
    }
  };

  const sanitizeSvgCode=(rawSvg, defaultViewBox='0 0 240 140')=>{
    const m=String(rawSvg||'').match(/<svg[\s\S]*?<\/svg>/i);
    if(!m) return null;
    let code=m[0];
    if(/<script|<foreignObject|<image|on\w+\s*=|javascript:/i.test(code)) return null;
    // Enforce zero text labels inside SVG illustrations
    code=code.replace(/<text\b[\s\S]*?<\/text>/gi, '').replace(/<tspan\b[\s\S]*?<\/tspan>/gi, '');
    const vbMatch=code.match(/viewBox=["']([^"']+)["']/i);
    const vb=vbMatch ? vbMatch[1].trim() : defaultViewBox;
    code=code.replace(/<svg\b[^>]*>/i, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">`);
    return window.__svgFix(code.trim());   // null when the drawing is not well-formed XML -> next model is tried
  };

  const getContextSentence=(it)=>{
    if(!it) return '';
    const ans=it.ans || it.w || '';
    if(it.s) return String(it.s).replace(/____/g, ans).trim();
    if(it.rs) return String(it.rs).replace(/____/g, it.ra || ans).trim();
    if(it.mx) return String(it.mx).replace(/____/g, it.mxa || ans).trim();
    return '';
  };

  const tryGroqSvg=async(prompt, temp, signal)=>{
    let qKey='';
    try{ qKey=(localStorage.getItem('dw_groq_key') || '').trim(); }catch(e){}
    if(!qKey && typeof window.__ensureSharedGroqKey==='function'){
      try{ qKey=(await window.__ensureSharedGroqKey(false) || '').trim(); }catch(e){}
    }
    if(!qKey) return null;
    const groqModels=['llama-3.3-70b-versatile', 'llama-3.1-8b-instant'];
    let lastErr='';
    for(const mdl of groqModels){
      const r=await fetch('https://api.groq.com/openai/v1/chat/completions',{
        method:'POST',
        headers:{'Content-Type':'application/json','Authorization':'Bearer '+qKey},
        signal,
        body:JSON.stringify({
          model: mdl,
          temperature: temp,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: 'You output ONLY valid JSON with keys "visualScene" and "svgCode". Never include <text> or <tspan> in SVG.' },
            { role: 'user', content: prompt }
          ]
        })
      });
      if(r.ok){
        const gd=await r.json();
        const raw=gd&&gd.choices&&gd.choices[0]&&gd.choices[0].message&&gd.choices[0].message.content;
        if(raw) return raw;
      }else{
        try{ const ej=await r.json(); if(ej&&ej.error&&ej.error.message) lastErr=ej.error.message.slice(0,120); }catch(e){}
      }
    }
    if(lastErr) throw new Error(lastErr);
    return null;
  };

  const tryGeminiSvg=async(it, attempt=0, prevScene='')=>{
    let gKey='';
    try{ gKey=(localStorage.getItem('dw_gemini_key') || localStorage.getItem('vocabstories_gemini_api_key') || '').trim(); }catch(e){}
    if(!gKey && typeof window.__ensureSharedGeminiKey==='function'){
      try{ gKey=(await window.__ensureSharedGeminiKey(false) || '').trim(); }catch(e){}
    }
    const ctrl=typeof AbortController!=='undefined'?new AbortController():null;
    const t=ctrl?setTimeout(()=>ctrl.abort(),22000):null;
    try{
      const ctxSent=getContextSentence(it);
      const viMeaning=typeof getEffectiveMeaning==='function'?getEffectiveMeaning(it.w, it.vi):(it.vi||'');
      const regenBlock=prevScene
        ? `
Previous visual concept to AVOID repeating: "${prevScene}"
CRITICAL: Create a NEW, distinctly different, clearer visual concept and scene than the previous one.`
        : (attempt>0 ? `
CRITICAL: This is regeneration #${attempt+1}; invent a fresh, distinctly different visual concept and color palette.` : '');
      const prompt=`You are designing a meaning-focused flashcard illustration for a Vietnamese learner studying English.
English word: "${it.w}"
Vietnamese meaning: ${viMeaning || '(not provided)'}
English definition: ${it.m || '(not provided)'}${it.syn && it.syn !== '–' ? `
Synonym: ${it.syn}` : ''}${ctxSent ? `
Example / story context: "${ctxSent}"` : ''}${regenBlock}

Return ONLY valid JSON with exact keys in this order:
{
  "visualScene": "One concise English sentence describing a concrete, immediately recognizable scene or memorable visual metaphor that accurately conveys the word's meaning in this context.",
  "svgCode": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 240 140\">...</svg>"
}

Strict visual accuracy rules:
1. Always ground the illustration in the COMBINED context (English word + Vietnamese meaning + story/example sentence), never just the isolated word.
2. Concrete words (nouns, objects, physical actions): depict the exact object or action directly and unmistakably.
3. Abstract words or time-related concepts (e.g. "Monday", "honest", "mitigate"): depict an intuitive, memorable visual metaphor (e.g. for "Monday", draw a desk calendar with the first column highlighted next to a steaming morning coffee mug and a ringing alarm clock; for "honest", draw a clear crystal or balanced scale with a warm open hand; for "mitigate", draw a curved shield softening storm waves).
4. STRICT NO-TEXT RULE: ABSOLUTELY NO text, NO letters, NO words, NO digits, NO <text> or <tspan> tags anywhere inside the SVG so the image never gives away the answer.
5. Clean, flat minimalist vector art with viewBox="0 0 240 140", a soft pastel background <rect width="240" height="140" .../>, and at most 12 clean vector shapes (<rect>, <circle>, <ellipse>, <path>, <polygon>, <line>).
6. No external URLs, no <script>, no <image>, no Base64 data.
7. Keep svgCode COMPACT (under about 1800 characters): no gradients, no filters, short path data, minimal decimals.`;

      const temp=(prevScene || attempt>0)?0.85:0.45;
      const race=ctrl||new AbortController();
      // Gemini and Groq run IN PARALLEL; the first valid illustration wins (no more waiting for 503s one by one)
      const toSvg=(rawTxt)=>{
        try{
          const parsed=JSON.parse(String(rawTxt||'').replace(/^```json\s*|```$/gi,'').trim());
          const code=sanitizeSvgCode(parsed && parsed.svgCode, '0 0 240 140');
          if(!code) return null;
          return { type:'svg', scene:String(parsed.visualScene||'').trim().slice(0,220) || `Illustration for ${it.w}`, code };
        }catch(e){ return null; }
      };
      const fetchTO=async(url, opts, ms)=>{
        const c=new AbortController();
        const timer=setTimeout(()=>c.abort(), ms);
        const onAbort=()=>c.abort();
        if(race.signal.aborted) c.abort(); else race.signal.addEventListener('abort', onAbort, {once:true});
        try{ return await fetch(url, {...opts, signal:c.signal}); }
        finally{ clearTimeout(timer); race.signal.removeEventListener('abort', onAbort); }
      };
      let lastErr='Image service is busy. Please retry.';
      const geminiJob=async()=>{
        if(!gKey) return null;
        const models=['gemini-3.5-flash-lite', 'gemini-3.6-flash', 'gemini-3.1-flash-lite'];
        for(const mdl of models){
          try{
            const callG=(fast)=>fetchTO(`https://generativelanguage.googleapis.com/v1beta/models/${mdl}:generateContent?key=`+encodeURIComponent(gKey),{
              method:'POST', headers:{'Content-Type':'application/json'},
              body:JSON.stringify({contents:[{parts:[{text:prompt}]}], generationConfig:{responseMimeType:'application/json', temperature:temp, ...(fast?{thinkingConfig:{thinkingLevel:'minimal'}}:{})}})
            }, 9000);
            // Minimal thinking = much faster for a simple drawing task; fall back if this model rejects the field
            let r=await callG(true);
            if(r.status===400) r=await callG(false);
            if(r.ok){
              const d=await r.json();
              const txt=d&&d.candidates&&d.candidates[0]&&d.candidates[0].content&&d.candidates[0].content.parts&&d.candidates[0].content.parts[0]&&d.candidates[0].content.parts[0].text;
              const v=toSvg(txt); if(v) return v;
            }else{
              lastErr=`Image service error (${r.status}).`;
              if(r.status===400||r.status===401||r.status===403) return null; // key/request problem: other models won't help
            }
          }catch(e){ if(race.signal.aborted) return null; }
        }
        return null;
      };
      const groqJob=async()=>{
        let qKey='';
        try{ qKey=(localStorage.getItem('dw_groq_key')||'').trim(); }catch(e){}
        if(!qKey && typeof window.__ensureSharedGroqKey==='function'){
          try{ qKey=(await window.__ensureSharedGroqKey(false)||'').trim(); }catch(e){}
        }
        if(!qKey) return null;
        const sys='You output ONLY valid JSON with keys "visualScene" and "svgCode". Never include <text> or <tspan> in SVG.';
        // Current Groq models (the old llama-3.x ones were shut down on 2026-08-16)
        for(const mdl of ['openai/gpt-oss-120b','openai/gpt-oss-20b']){
          for(const rich of [true,false]){
            try{
              const body={model:mdl, temperature:temp, max_tokens:4000, messages:[{role:'system',content:sys},{role:'user',content:prompt}]};
              if(rich){ body.response_format={type:'json_object'}; body.reasoning_effort='low'; }
              const r=await fetchTO('https://api.groq.com/openai/v1/chat/completions',{
                method:'POST', headers:{'Content-Type':'application/json','Authorization':'Bearer '+qKey}, body:JSON.stringify(body)
              }, 14000);
              if(r.ok){
                const gd=await r.json();
                const v=toSvg(gd&&gd.choices&&gd.choices[0]&&gd.choices[0].message&&gd.choices[0].message.content);
                if(v) return v;
                break; // got an answer but unusable: try next model
              }
              if(r.status!==400) break; // only retry "bad request" without the optional params
            }catch(e){ if(race.signal.aborted) return null; break; }
          }
        }
        return null;
      };
      const first=await new Promise(resolve=>{
        let pending=2, done=false;
        const fin=(v)=>{ if(done) return; if(v){ done=true; resolve(v); } else if(--pending===0){ done=true; resolve(null); } };
        geminiJob().then(fin).catch(()=>fin(null));
        groqJob().then(fin).catch(()=>fin(null));
      });
      race.abort(); // stop whichever job is still running
      if(!first) throw new Error(lastErr);
      return first;
    }catch(e){
      if(e && e.name==='AbortError') throw new Error('Image generation timed out. Please retry.');
      throw (e instanceof Error ? e : new Error('Could not generate image right now.'));
    }
    finally{ if(t) clearTimeout(t); }
  };

  const clearNoImg=(id)=>{
    const it=BYID.get(+id); if(it) it.noImg=false;
    STORIES.forEach(S=>{const si=S.items.find(x=>x.id===+id); if(si) si.noImg=false;});
  };

  // ---- No-AI picture finder: free photos from Wikimedia Commons ----
  const fetchT=async(url, ms)=>{
    const ctrl=typeof AbortController!=='undefined'?new AbortController():null;
    const t=ctrl?setTimeout(()=>ctrl.abort(), ms):null;
    try{ return await fetch(url, {signal: ctrl?ctrl.signal:undefined}); }
    finally{ if(t) clearTimeout(t); }
  };
  const findFreeImage=async(it, attempt=0)=>{
    const term=String(it.w||'').replace(/\s*\(.*?\)\s*/g,' ').replace(/^to\s+/i,'').trim();
    if(!term) throw new Error('No word to search for.');
    const api='https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrlimit=15'
      +'&gsrsearch='+encodeURIComponent(term+' filetype:bitmap')+'&prop=imageinfo&iiprop=url|extmetadata|mime&iiurlwidth=480';
    let pages=[];
    try{
      const r=await fetchT(api, 8000);
      if(!r.ok) throw new Error('search failed');
      const j=await r.json();
      pages=Object.values((j&&j.query&&j.query.pages)||{})
        .sort((a,b)=>(a.index||0)-(b.index||0))
        .filter(p=>{const ii=p.imageinfo&&p.imageinfo[0];return ii&&ii.thumburl&&/^image\/(jpeg|png|webp)$/i.test(ii.mime||'');});
    }catch(e){
      throw new Error('Could not reach Wikimedia Commons. Please retry.');
    }
    if(!pages.length) throw new Error('No free picture found for “'+term+'”. You can add an emoji by editing the card.');
    const info=pages[attempt % pages.length].imageinfo[0];
    let dataUrl='';
    try{
      const ir=await fetchT(info.thumburl, 10000);
      if(!ir.ok) throw new Error('img');
      const blob=await ir.blob();
      dataUrl=await new Promise((res,rej)=>{const fr=new FileReader();fr.onload=()=>res(String(fr.result||''));fr.onerror=rej;fr.readAsDataURL(blob);});
    }catch(e){ throw new Error('Could not download the picture. Please retry.'); }
    if(!/^data:image\/(webp|jpeg|jpg|png);base64,/i.test(dataUrl)) throw new Error('Unsupported picture format. Click again for another one.');
    const md=info.extmetadata||{};
    const strip=h=>String(h||'').replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim();
    const credit=[strip(md.Artist&&md.Artist.value)||'Wikimedia Commons', strip(md.LicenseShortName&&md.LicenseShortName.value)].filter(Boolean).join(' · ').slice(0,120);
    return { type:'img', dataUrl, scene:'Photo for '+term, credit, page: info.descriptionurl||'' };
  };

  // ---- Background pre-generation: art for the CURRENT card is drawn while the learner looks at it, so the click is fast ----
  const PRELOAD=new Map(); // cardId -> {status:'loading'|'ready'|'error', promise, visual, ts}
  const PRELOAD_MAX=6, PRELOAD_RETRY_MS=60000;
  const hasAiKey=()=>{ try{ return !!((localStorage.getItem('dw_groq_key')||localStorage.getItem('dw_gemini_key')||localStorage.getItem('vocabstories_gemini_api_key')||'').trim()); }catch(e){ return false; } };
  // Pre-drawn art is kept ONLY in this browser's IndexedDB (key 'pre:'...), never in Firebase, until the learner clicks Generate.
  const preKey=(it)=>'pre:'+memKey(getImgUid(), it.id);
  const PRE_TTL_MS=30*24*3600*1000;
  const idbDelPre=async(key)=>{
    try{
      const db=await openCardImgDb(); if(!db) return;
      await new Promise(res=>{ try{ const tx=db.transaction(IDB_STORE,'readwrite'); tx.objectStore(IDB_STORE).delete(key); tx.oncomplete=()=>res(); tx.onerror=()=>res(); }catch(e){ res(); } });
    }catch(e){}
  };
  const startPreload=(it)=>{
    const cur=PRELOAD.get(it.id);
    if(cur && (cur.status!=='error' || Date.now()-cur.ts<PRELOAD_RETRY_MS)) return;
    while(PRELOAD.size>=PRELOAD_MAX){ PRELOAD.delete(PRELOAD.keys().next().value); }
    const e={status:'loading', visual:null, promise:null, ts:Date.now()};
    const pk=preKey(it);
    e.promise=(async()=>{
      // 1) Already drawn earlier (this card was opened before)? Reuse it: NO new AI call.
      const saved=await idbGet(pk);
      if(saved && saved.visual && saved.visual.type==='svg' && isValidVisualEntry(saved.visual) && (Date.now()-(saved.ts||0))<PRE_TTL_MS) return saved.visual;
      // 2) Otherwise draw once and remember it
      const v=await tryGeminiSvg(it, 0, '');
      idbPut(pk, { visual:v, ts:Date.now() }).catch(()=>{});
      return v;
    })().then(v=>{ e.status='ready'; e.visual=v; }).catch(()=>{ e.status='error'; e.ts=Date.now(); });
    PRELOAD.set(it.id, e);
  };
  window.__preloadArt=async(...items)=>{
    try{
      if(!hasAiKey()) return;
      for(const it of items){
        if(!it) continue;
        if(await window.__cardHasSavedImage(it)) continue;   // already has a picture
        startPreload(it);
      }
    }catch(e){}
  };

  const genCount=new Map();
  window.__genWordSvg=async(it, allowAi=true, deferSync=false, forceNew=false)=>{
    const prev=genCount.get(it.id)||0;
    const existing=window.__getCardImageSync ? window.__getCardImageSync(it) : null;
    const prevScene=(existing && typeof existing==='object' && typeof existing.scene==='string') ? existing.scene.trim() : '';
    const attempt=(prev===0 && !!existing && forceNew) ? 1 : prev;
    genCount.set(it.id, attempt+1);
    let visual=null;
    const pre0=PRELOAD.get(it.id);
    if(!forceNew && pre0){           // first picture of this card: use the art prepared in the background
      if(pre0.status==='loading') await pre0.promise;
      if(pre0.status==='ready') visual=pre0.visual;
      PRELOAD.delete(it.id);
    }
    if(!forceNew && !visual){            // not in memory: maybe drawn in an earlier visit (kept in IndexedDB)
      try{
        const sv=await idbGet(preKey(it));
        if(sv && sv.visual && sv.visual.type==='svg' && isValidVisualEntry(sv.visual) && (Date.now()-(sv.ts||0))<PRE_TTL_MS) visual=sv.visual;
      }catch(e){}
    }
    if(!visual) visual=await tryGeminiSvg(it, attempt, forceNew ? prevScene : '');
    await saveCardImageIncremental(it.id, visual);
    idbDelPre(preKey(it));               // the drawing now lives in the real card image; drop the temporary copy
    it.noImg=false;
    clearNoImg(it.id);
    return attempt+1;
  };

  // ---- Picture picker: choose one of several free Wikimedia photos ----
  const searchFreeImages=async(term)=>{
    const api='https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrlimit=24'
      +'&gsrsearch='+encodeURIComponent(term+' filetype:bitmap')+'&prop=imageinfo&iiprop=url|extmetadata|mime&iiurlwidth=480';
    const r=await fetchT(api, 8000);
    if(!r.ok) throw new Error('search failed');
    const j=await r.json();
    const strip=h=>String(h||'').replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim();
    return Object.values((j&&j.query&&j.query.pages)||{})
      .sort((a,b)=>(a.index||0)-(b.index||0))
      .map(p=>p.imageinfo&&p.imageinfo[0])
      .filter(ii=>ii&&ii.thumburl&&/^image\/(jpeg|png|webp)$/i.test(ii.mime||''))
      .map(ii=>{const md=ii.extmetadata||{};return {
        thumb: ii.thumburl, page: ii.descriptionurl||'',
        credit: [strip(md.Artist&&md.Artist.value)||'Wikimedia Commons', strip(md.LicenseShortName&&md.LicenseShortName.value)].filter(Boolean).join(' · ').slice(0,120)
      };});
  };
  const thumbToVisual=async(c, term)=>{
    const ir=await fetchT(c.thumb, 10000);
    if(!ir.ok) throw new Error('Could not download the picture. Please retry.');
    const blob=await ir.blob();
    const dataUrl=await new Promise((res,rej)=>{const fr=new FileReader();fr.onload=()=>res(String(fr.result||''));fr.onerror=rej;fr.readAsDataURL(blob);});
    if(!/^data:image\/(webp|jpeg|jpg|png);base64,/i.test(dataUrl)) throw new Error('Unsupported picture format. Pick another one.');
    return { type:'img', dataUrl, scene:'Photo for '+term, credit:c.credit, page:c.page };
  };
  // Resolves {picked:true,ver} or {cancelled:true}; throws if the search fails or finds nothing
  window.__pickFreeImage=async(it)=>{
    const term=String(it.w||'').replace(/\s*\(.*?\)\s*/g,' ').replace(/^to\s+/i,'').trim();
    if(!term) throw new Error('No word to search for.');
    let list;
    try{ list=await searchFreeImages(term); }
    catch(e){ throw new Error('Could not reach Wikimedia Commons. Please retry.'); }
    if(!list.length) throw new Error('No free picture found for “'+term+'”. You can add an emoji by editing the card.');
    const PER=6; let page=0;
    return new Promise(resolve=>{
      const ov=document.createElement('div');
      ov.setAttribute('role','dialog'); ov.setAttribute('aria-modal','true'); ov.setAttribute('aria-label','Choose a picture');
      ov.style.cssText='position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;padding:16px';
      const box=document.createElement('div');
      box.style.cssText='background:var(--surface,#fff);color:var(--fg,#222);border:1px solid var(--line,#ddd);border-radius:14px;max-width:640px;width:100%;max-height:90vh;overflow:auto;padding:16px';
      ov.appendChild(box);
      let done=false;
      const close=(res)=>{ if(done) return; done=true; document.removeEventListener('keydown',onKey); ov.remove(); resolve(res); };
      const onKey=e=>{ if(e.key==='Escape'){ e.stopPropagation(); close({cancelled:true}); } };
      document.addEventListener('keydown',onKey);
      ov.addEventListener('mousedown',e=>{ if(e.target===ov) close({cancelled:true}); });
      const render=()=>{
        const start=(page*PER)%list.length;
        const items=[]; for(let k=0;k<Math.min(PER,list.length);k++) items.push(list[(start+k)%list.length]);
        box.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px"><b>Pick a picture for “${esc(term)}”</b><span style="font-size:12px;opacity:.7">${list.length} found</span></div>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px">
          ${items.map((c,idx)=>`<button type="button" data-pick="${idx}" style="padding:0;border:1px solid var(--line,#ddd);border-radius:10px;background:var(--bg-subtle,#f6f6f6);cursor:pointer;overflow:hidden;text-align:left">
            <img src="${esc(c.thumb)}" alt="Option ${idx+1}" loading="lazy" referrerpolicy="no-referrer" style="display:block;width:100%;height:110px;object-fit:cover">
            <span style="display:block;font-size:10px;padding:4px 6px;opacity:.75;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(c.credit)}</span></button>`).join('')}
          </div>
          <div id="pickMsg" style="font-size:12px;min-height:16px;margin-top:8px"></div>
          <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:6px">
            <button type="button" class="btn ghost" data-art>🎨 New art drawing</button>
            ${list.length>PER?'<button type="button" class="btn ghost" data-more>🔄 More pictures</button>':''}
            <button type="button" class="btn ghost" data-cancel>Cancel</button></div>`;
        box.querySelectorAll('[data-pick]').forEach(b=>b.onclick=async()=>{
          const c=items[+b.dataset.pick];
          box.querySelectorAll('button').forEach(x=>x.disabled=true);
          const pm=box.querySelector('#pickMsg'); if(pm) pm.textContent='Saving…';
          try{
            const visual=await thumbToVisual(c, term);
            const attempt=genCount.get(it.id)||0;
            genCount.set(it.id, attempt+1);
            await saveCardImageIncremental(it.id, visual);
            it.noImg=false; clearNoImg(it.id);
            close({picked:true, ver:attempt+1});
          }catch(e){
            box.querySelectorAll('button').forEach(x=>x.disabled=false);
            const pm2=box.querySelector('#pickMsg'); if(pm2) pm2.textContent=(e&&e.message)||'Could not save this picture.';
          }
        });
        const more=box.querySelector('[data-more]'); if(more) more.onclick=()=>{ page++; render(); };
        const cn=box.querySelector('[data-cancel]'); if(cn) cn.onclick=()=>close({cancelled:true});
        const ar=box.querySelector('[data-art]'); if(ar) ar.onclick=()=>close({art:true});
      };
      render();
      document.body.appendChild(ov);
    });
  };

  // True if this card already has ANY saved picture (memory, IndexedDB or legacy SVG)
  window.__cardHasSavedImage=async(it)=>{
    if(!it) return false;
    if(window.__getCardImageSync && window.__getCardImageSync(it)) return true;
    try{
      // Same lookup the card view uses: memory -> IndexedDB -> in-flight request -> Firebase (single card, cached)
      const found=await loadOneCardLazy(it);
      return !!(found && isValidVisualEntry(found));
    }catch(e){}
    return false;
  };

  const hasFlashCardArt=async(it)=>{
    if(!it) return false;
    if(window.__getCardImageSync && window.__getCardImageSync(it)) return true;
    if(!it.noImg && ART(it)) return true;
    // Same lookup as the card view: memory -> IndexedDB -> Firebase (one small read per card, then cached)
    try{
      const found=await loadOneCardLazy(it);
      return !!(found && isValidVisualEntry(found));
    }catch(e){ return false; }
  };

  window.__genStorySvgs=async(items, onProgress)=>{
    if(!items||!items.length) return {count:0, failed:0, regen:false};
    const missing=[];
    for(const it of items){
      if(!(await hasFlashCardArt(it))) missing.push(it);
    }
    const targets=missing;
    const isRegen=false;
    if(!targets.length) return {count:0, failed:0, regen:false, upToDate:true};
    let done=0, okCount=0, failCount=0, lastError='';
    for(const it of targets){
      done++;
      if(onProgress) onProgress(done, targets.length, isRegen, it, 'loading');
      try{
        await window.__genWordSvg(it, true, false, isRegen);
        okCount++;
        if(onProgress) onProgress(done, targets.length, isRegen, it, 'ok');
      }catch(e){
        failCount++;
        lastError=(e&&e.message)||'Could not generate image.';
        if(onProgress) onProgress(done, targets.length, isRegen, it, 'error', lastError);
      }
      await new Promise(r=>setTimeout(r, 700)); // be gentle with Wikimedia
    }
    return {count:okCount, failed:failCount, regen:isRegen, lastError};
  };

  window.__mergeCustomSvgs=(obj)=>{
    let changed=false;
    Object.entries(obj||{}).forEach(([k,v])=>{
      if(typeof v==='string' && v.startsWith('<svg')){
        if(CUSTOM_SVGS[k]!==v){ CUSTOM_SVGS[k]=v; changed=true; }
        clearNoImg(k);
      } else if(v && typeof v==='object' && v.type==='svg' && typeof v.code==='string' && /^<svg\b/i.test(v.code.trim())){
        const cur=CUSTOM_SVGS[k];
        const same=cur && typeof cur==='object' && cur.type==='svg' && cur.code===v.code && cur.scene===v.scene;
        if(!same){ CUSTOM_SVGS[k]={ type: 'svg', scene: String(v.scene||''), code: v.code }; changed=true; }
        clearNoImg(k);
      }
    });
    if(changed){
      dwWrite('dw_custom_svg', CUSTOM_SVGS);
    }
  };
})();


// ---------- Flashcard AI + Phoneme Pronunciation Checker ----------
(function initFlashPronChecker(){
  let activeRec = null, activeStream = null, sessionStream = null, activeTimer = null;

  const hasLiveStream = st => !!(st && st.getAudioTracks && st.getAudioTracks().some(t => t.readyState === 'live'));
  const muteStream = (st, muted) => { if(st && st.getAudioTracks) st.getAudioTracks().forEach(t => { try{ t.enabled = !muted; }catch(e){} }); };
  const releaseSessionStream = () => {
    if(sessionStream){ try{ sessionStream.getTracks().forEach(t=>t.stop()); }catch(e){} sessionStream = null; }
  };
  window.addEventListener('beforeunload', releaseSessionStream);

  const saveMicCheckpoint = (ctx) => {
    try {
      sessionStorage.setItem('vs_mic_resume', JSON.stringify({
        profileId: ACTIVE_PROFILE_ID,
        mode: mode,
        cardId: ctx && ctx.cardId != null ? ctx.cardId : null,
        idx: ctx && typeof ctx.idx === 'number' ? ctx.idx : 0,
        scrollY: ctx && typeof ctx.scrollY === 'number' ? ctx.scrollY : window.scrollY,
        ts: Date.now()
      }));
    } catch(e){}
  };
  const clearMicCheckpoint = () => {
    try { sessionStorage.removeItem('vs_mic_resume'); } catch(e){}
  };

  const stopActive = () => {
    if(activeTimer){ clearTimeout(activeTimer); activeTimer = null; }
    if(activeRec){ try{ activeRec.stop(); }catch(e){ try{ activeRec.abort(); }catch(e2){} } activeRec = null; }
    if(activeStream){ muteStream(activeStream, true); activeStream = null; }
  };
  window.__stopPronCheck = stopActive;

  // Align target string vs heard string to pinpoint mismatched sounds/letters
  const buildSoundDiff = (target, heard) => {
    const t = normTxt(target), h = normTxt(heard);
    const m = t.length, n = h.length;
    const dp = Array.from({length: m+1}, () => Array(n+1).fill(0));
    for(let i=0;i<=m;i++) dp[i][0] = i;
    for(let j=0;j<=n;j++) dp[0][j] = j;
    for(let i=1;i<=m;i++){
      for(let j=1;j<=n;j++){
        dp[i][j] = Math.min(dp[i-1][j]+1, dp[i][j-1]+1, dp[i-1][j-1]+(t[i-1]===h[j-1]?0:1));
      }
    }
    let i=m, j=n, chars=[];
    while(i>0 || j>0){
      if(i>0 && j>0 && t[i-1]===h[j-1]){ chars.push({c:t[i-1], ok:true}); i--; j--; }
      else if(i>0 && (j===0 || dp[i][j]===dp[i-1][j]+1)){ chars.push({c:t[i-1], ok:false, miss:true}); i--; }
      else if(i>0 && j>0 && dp[i][j]===dp[i-1][j-1]+1){ chars.push({c:t[i-1], ok:false, got:h[j-1]}); i--; j--; }
      else { j--; }
    }
    chars.reverse();
    const html = chars.map(x=>`<span class="${x.ok?'g':'r'}">${x.c===' '?'&nbsp;':esc(x.c)}</span>`).join('');
    // Group contiguous missed/mismatched chunks into readable sound issues
    const issues = [];
    let cur = '', startIdx = -1;
    const flush = (endIdx) => {
      if(!cur.trim()) { cur=''; return; }
      const seg = cur.trim();
      let tip = `Check the “${seg}” sound — listen carefully and repeat slowly.`;
      if(endIdx >= t.length - 2 && /(s|z|t|d|k|p|ed|es)$/.test(seg)) tip = `Ending sound “-${seg}” was dropped or too soft — pronounce the final consonant clearly.`;
      else if(/th/.test(seg)) tip = `“th” sound (/θ/ or /ð/) — place your tongue gently between your teeth.`;
      else if(/[rl]/.test(seg) && seg.length<=2) tip = `Check the “${seg}” consonant clarity (avoid blending /r/ and /l/).`;
      else if(/^[aeiouy]+$/.test(seg)) tip = `Vowel sound “${seg}” differed from the native pronunciation — match the vowel length and stress.`;
      else if(startIdx === 0) tip = `Opening sound “${seg}-” wasn't clear — emphasize the start of the word.`;
      issues.push({sound: seg, tip});
      cur = '';
    };
    chars.forEach((x, idx)=>{
      if(!x.ok){ if(!cur) startIdx = idx; cur += x.c; }
      else { flush(idx-1); }
    });
    flush(chars.length-1);
    return {html, issues};
  };

  const renderResult = (out, it, res) => {
    const pct = Math.max(0, Math.min(100, Math.round(res.percent || 0)));
    const prev = pronBest[it.id] || 0;
    if(pct > prev){ pronBest[it.id] = pct; store.set('pronBest', pronBest); if(window.__queueSync) window.__queueSync(); }
    const cls = pct >= 80 ? 'ok' : pct >= 55 ? 'mid' : 'no';
    const ipaTxt = [it.p, it.ipa].filter(Boolean).join(' · ');
    const targetClean = it.w.replace(/\s*\(.*?\)\s*/g,' ').trim();
    const issuesHtml = (res.issues && res.issues.length)
      ? `<div class="gs-sec"><div class="gs-sec-title">Sounds to improve</div><ul class="pron-issues">${res.issues.map(x=>`<li><b>${esc(x.sound)}</b>: ${esc(x.tip)}</li>`).join('')}</ul></div>`
      : `<div class="pr" style="color:var(--good);font-weight:700">✓ All sounds matched cleanly!</div>`;
    out.innerHTML = `<div class="pron-card ${cls}">
      <div class="pron-score-row">
        <div class="pron-pct-badge">${pct}%</div>
        <div style="flex:1;min-width:0">
          <div style="font-weight:800;font-size:15px">${esc(res.verdict || (pct>=80?'Great pronunciation!':pct>=55?'Close — refine the highlighted sounds':'Try listening again and speaking clearly'))}</div>
          <div class="pr">Target: <b>${esc(targetClean)}</b> ${ipaTxt?`(${esc(ipaTxt)})`:''} · Best: <b>${pronBest[it.id]||pct}%</b>${res.aiPowered?' · ✨ Gemini AI Audio':''}</div>
        </div>
      </div>
      <div class="bar" style="margin:0"><i style="width:${pct}%;background:${cls==='ok'?'var(--good)':cls==='mid'?'#D97706':'var(--bad)'}"></i></div>
      ${res.heard ? `<div class="pr">You said: <b>“${esc(res.heard)}”</b></div>` : ''}
      ${res.diffHtml ? `<div><span class="pr">Sound match: </span><span class="pron-diff">${res.diffHtml}</span></div>` : ''}
      ${issuesHtml}
    </div>`;
    if(pct >= 80) hit(it.id);
  };

  const evalWithGeminiAudio = async (it, blob, gKey) => {
    const b64 = await new Promise((resolve, reject) => {
      const fr = new FileReader();
      fr.onload = () => resolve(String(fr.result||'').split(',')[1] || '');
      fr.onerror = reject;
      fr.readAsDataURL(blob);
    });
    const targetClean = it.w.replace(/\s*\(.*?\)\s*/g,' ').trim();
    const ipaTxt = [it.p, it.ipa].filter(Boolean).join(' / ');
    const prompt = `You are an expert English pronunciation coach evaluating a learner's audio recording.
Target word/phrase: "${targetClean}" ${ipaTxt ? `(IPA: ${ipaTxt})` : ''}
Accent target: ${accSel && accSel.value === 'en-GB' ? 'British English' : 'American English'}.
Listen closely to the audio and compare it to native pronunciation.
Return ONLY valid JSON with exact keys:
{
  "percent": integer 0 to 100 representing pronunciation accuracy match,
  "heard": what the user actually sounded like,
  "verdict": short 3-8 word summary,
  "issues": [{"sound": "specific syllable/phoneme e.g. /θ/ or ending -t or stress", "tip": "clear 1-sentence correction tip"}]
}
If pronunciation is accurate (>=90%), return [] for issues.`;
    const cleanMime = String(blob.type || 'audio/webm').split(';')[0].trim() || 'audio/webm';
    const resp = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=' + encodeURIComponent(gKey), {
      method: 'POST', headers: {'Content-Type':'application/json'},
      body: JSON.stringify({
        contents: [{parts: [{inlineData: {mimeType: cleanMime, data: b64}}, {text: prompt}]}],
        generationConfig: {responseMimeType: 'application/json', temperature: 0.2}
      })
    });
    if(!resp.ok) throw new Error('Gemini audio HTTP ' + resp.status);
    const data = await resp.json();
    const raw = data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts && data.candidates[0].content.parts[0] && data.candidates[0].content.parts[0].text;
    if(!raw) throw new Error('Empty Gemini response');
    const parsed = JSON.parse(raw.replace(/^```json\s*|```$/g,'').trim());
    const diff = parsed.heard ? buildSoundDiff(targetClean, parsed.heard) : {html:''};
    return {
      percent: Number(parsed.percent) || 0,
      heard: parsed.heard || '',
      verdict: parsed.verdict || '',
      diffHtml: diff.html,
      issues: Array.isArray(parsed.issues) ? parsed.issues : [],
      aiPowered: true
    };
  };

  window.__checkFlashPron = async (it, btn, out, cardCtx) => {
    if(btn.classList.contains('rec')){ stopActive(); return; }
    stopActive();
    try{ speechSynthesis.cancel(); }catch(e){}
    let gKey = ''; try{ gKey = localStorage.getItem('dw_gemini_key') || ''; }catch(e){}

    // Path A: If user connected Gemini API key and MediaRecorder is supported -> True Audio AI evaluation!
    if(gKey && typeof MediaRecorder !== 'undefined' && navigator.mediaDevices && navigator.mediaDevices.getUserMedia){
      const perm = await queryMicPermission();
      if(perm === 'denied'){
        out.innerHTML = `<div class="pron-card no"><span class="no">Microphone access is blocked. Allow microphone permission in your browser's address bar and try again.</span></div>`;
        return;
      }
      try{
        let stream = hasLiveStream(sessionStream) ? sessionStream : null;
        if(!stream){
          saveMicCheckpoint(cardCtx);
          try{
            stream = await navigator.mediaDevices.getUserMedia({audio: true});
            sessionStream = stream;
            micReady = true; micPermState = 'granted';
            try{ sessionStorage.setItem('vs_mic_granted', '1'); }catch(e){}
          } finally { clearMicCheckpoint(); }
        }
        muteStream(stream, false);
        activeStream = stream;
        const mime = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : (MediaRecorder.isTypeSupported('audio/mp4') ? 'audio/mp4' : '');
        const mr = mime ? new MediaRecorder(stream, {mimeType: mime}) : new MediaRecorder(stream);
        activeRec = mr;
        const chunks = [];
        mr.ondataavailable = e => { if(e.data && e.data.size) chunks.push(e.data); };
        mr.onstop = async () => {
          btn.classList.remove('rec');
          btn.disabled = true; btn.textContent = '✨ Analyzing pronunciation…';
          if(activeStream){ muteStream(activeStream, true); activeStream = null; }
          activeRec = null;
          try{
            const blob = new Blob(chunks, {type: mr.mimeType || 'audio/webm'});
            const res = await evalWithGeminiAudio(it, blob, gKey);
            renderResult(out, it, res);
          }catch(err){
            out.innerHTML = `<div class="pron-card no"><span class="no">Could not analyze audio with Gemini right now. Please try again.</span></div>`;
          }finally{
            btn.disabled = false; btn.textContent = '🎤 Check Pronunciation';
          }
        };
        btn.classList.add('rec');
        btn.textContent = '⏹️ Recording… speak now (tap to stop)';
        out.innerHTML = `<div class="pr">Listening for up to 4 seconds… say <b>${esc(it.w.replace(/\s*\(.*?\)\s*/g,' ').trim())}</b> clearly.</div>`;
        mr.start();
        activeTimer = setTimeout(() => { if(mr.state === 'recording') mr.stop(); }, 4200);
        return;
      }catch(e){
        if(e && (e.name === 'NotAllowedError' || e.name === 'PermissionDeniedError')){
          micPermState = 'denied';
          out.innerHTML = `<div class="pron-card no"><span class="no">Microphone access was denied. Allow microphone permission in your browser settings and try again.</span></div>`;
          return;
        }
        /* fall through to Web SpeechRecognition */
      }
    }

    // Path B: Built-in Web SpeechRecognition + phoneme/sound alignment (works with zero API key!)
    if(!SR){
      out.innerHTML = `<div class="pron-card no"><span class="no">Your browser does not support Speech Recognition. Use Chrome, Edge, or Safari (or connect a Gemini API key in Practice → Give sentences to use audio recording).</span></div>`;
      return;
    }
    releaseSessionStream();
    saveMicCheckpoint(cardCtx);
    let micOk = false;
    try{ micOk = await ensureMic(); } finally { clearMicCheckpoint(); }
    if(!micOk){
      out.innerHTML = `<div class="pron-card no"><span class="no">Microphone access is blocked. Allow microphone permission in your browser's address bar and try again.</span></div>`;
      return;
    }
    const r = new SR();
    activeRec = r;
    r.lang = (accSel && accSel.value) || 'en-US';
    r.interimResults = false;
    r.maxAlternatives = 5;
    r.continuous = false;
    btn.classList.add('rec');
    btn.textContent = '🎙️ Listening… speak now';
    out.innerHTML = `<div class="pr">Speak <b>${esc(it.w.replace(/\s*\(.*?\)\s*/g,' ').trim())}</b> clearly into your microphone…</div>`;
    let got = false;
    r.onresult = e => {
      got = true;
      const alts = [...e.results[0]].map(a => a.transcript);
      const pct = pronScore(alts, it);
      const targetClean = it.w.replace(/\s*\(.*?\)\s*/g,' ').trim();
      // Pick the alternative closest to target
      let bestAlt = alts[0] || '';
      let bestS = -1;
      for(const a of alts){
        const sc = pronScore([a], it);
        if(sc > bestS){ bestS = sc; bestAlt = a; }
      }
      const diff = buildSoundDiff(targetClean, bestAlt);
      const [vMsg] = verdict(pct);
      renderResult(out, it, {
        percent: pct,
        heard: bestAlt,
        verdict: vMsg,
        diffHtml: diff.html,
        issues: pct >= 95 ? [] : diff.issues,
        aiPowered: false
      });
    };
    r.onerror = e => {
      got = true;
      const blocked = e.error === 'not-allowed' || e.error === 'service-not-allowed';
      const msg = blocked ? 'Microphone is blocked. Allow mic permission in your browser settings and try again.'
        : e.error === 'no-speech' ? 'No speech detected. Tap Check Pronunciation and speak a little louder.'
        : e.error === 'network' ? 'Speech recognition requires an internet connection.'
        : 'Could not start speech check (' + esc(e.error) + '). Please try again.';
      out.innerHTML = `<div class="pron-card no"><span class="no">${msg}</span></div>`;
    };
    r.onend = () => {
      btn.classList.remove('rec');
      btn.textContent = '🎤 Check Pronunciation';
      activeRec = null;
      if(!got) out.innerHTML = `<div class="pron-card mid"><span class="pr">Didn't catch any audio. Tap <b>Check Pronunciation</b> and try again.</span></div>`;
    };
    try{ r.start(); }
    catch(e){ btn.classList.remove('rec'); btn.textContent = '🎤 Check Pronunciation'; out.innerHTML = `<div class="pron-card no"><span class="no">Could not start microphone.</span></div>`; }
  };
})();


// ---------- Firebase Google Authentication & Clean Session Isolation Engine ----------
(function initGoogleAuth(){
  const pillBtn = $('#profileSwitchBtn'), pillAv = $('#profPillAv'), pillImg = $('#profPillImg'), pillName = $('#profPillName');
  const acctWrap = $('#accountMenuWrap'), acctMenu = $('#accountMenu');
  const acctMenuImg = $('#acctMenuImg'), acctMenuAv = $('#acctMenuAv');
  const acctMenuName = $('#acctMenuName'), acctMenuEmail = $('#acctMenuEmail'), signOutBtn = $('#signOutBtn');
  const modal = $('#profileModal'), loadingBox = $('#authLoadingBox'), googleBtn = $('#googleSignInBtn'), googleLbl = $('#googleSignInLabel');
  const iabBox = $('#openInBrowserBox'), openSafariBtn = $('#openInSafariBtn'), openSafariLbl = $('#openInSafariLabel');
  const statusEl = $('#profileStatus');
  if(!modal || !googleBtn) return;

  const ua = navigator.userAgent || '';
  const isIOS = /iPhone|iPad|iPod/i.test(ua);
  const isAndroid = /Android/i.test(ua);
  const isInAppBrowser = /Zalo|FBAN|FBAV|FB_IAB|Instagram|Line\/|Messenger|MicroMessenger/i.test(ua);

  if(isInAppBrowser && iabBox){
    const isMetaIab = /FBAN|FBAV|FB_IAB|Messenger|Instagram/i.test(ua);
    const copyLinkSilent = (url) => {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).catch(() => {});
          return;
        }
      } catch (e) {}
      try {
        const ta = document.createElement('textarea');
        ta.value = url;
        ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
        document.body.appendChild(ta);
        ta.select();
        ta.setSelectionRange(0, url.length);
        document.execCommand('copy');
        document.body.removeChild(ta);
      } catch (e) {}
    };
    const showIabGuide = (msg) => {
      if (statusEl) {
        statusEl.textContent = msg;
        statusEl.className = 'cmsg ok';
      }
    };
    if(openSafariLbl) openSafariLbl.textContent = isAndroid ? 'Mở bằng Chrome' : 'Mở bằng Safari';
    if(openSafariBtn){
      openSafariBtn.onclick = () => {
        const href = window.location.href;
        if(isIOS && isMetaIab){
          // Meta iOS WKWebView (Messenger/Facebook/Instagram) shows a blank white page on x-safari-https://
          copyLinkSilent(href);
          showIabGuide('Đã sao chép link! Hãy bấm ••• (góc trên phải) → "Mở trong trình duyệt ngoài", hoặc dán link vào Safari.');
          try {
            if (typeof navigator.share === 'function') {
              navigator.share({ title: 'VocabStories', url: href }).catch(() => {});
            }
          } catch (e) {}
          return;
        }

        let leftPage = false;
        const markLeft = () => { leftPage = true; };
        const onVis = () => { if (document.hidden) markLeft(); };
        document.addEventListener('visibilitychange', onVis);
        window.addEventListener('pagehide', markLeft, { once: true });
        const cleanupWatch = () => {
          document.removeEventListener('visibilitychange', onVis);
          window.removeEventListener('pagehide', markLeft);
        };

        if(isIOS){
          const safariUrl = href.replace(/^https:\/\//i, 'x-safari-https://').replace(/^http:\/\//i, 'x-safari-http://');
          window.location.href = safariUrl;
          setTimeout(() => {
            cleanupWatch();
            if (!leftPage && !document.hidden) {
              copyLinkSilent(href);
              showIabGuide('Đã sao chép link! Hãy bấm ••• hoặc biểu tượng Chia sẻ ở góc màn hình → "Mở bằng Safari".');
            }
          }, 750);
        } else if(isAndroid){
          const noProto = href.replace(/^https?:\/\//i, '');
          const scheme = /^http:\/\//i.test(href) ? 'http' : 'https';
          window.location.href = `intent://${noProto}#Intent;scheme=${scheme};package=com.android.chrome;end`;
          setTimeout(() => {
            cleanupWatch();
            if (!leftPage && !document.hidden) {
              copyLinkSilent(href);
              showIabGuide('Đã sao chép link! Hãy bấm ⋮ ở góc trên phải → "Mở trong Chrome", hoặc dán link vào Chrome.');
            }
          }, 750);
        } else {
          cleanupWatch();
          window.open(href, '_blank', 'noopener');
        }
      };
    }
  }

  let fbAuth = null, authUnsub = null, isSigningIn = false;

  const setSt = (t, ok) => {
    if(statusEl){
      statusEl.textContent = t || '';
      statusEl.className = 'cmsg ' + (t ? (ok ? 'ok' : 'err') : '');
    }
  };

  const closeAcctMenu = () => {
    if(acctMenu) acctMenu.hidden = true;
    if(pillBtn) pillBtn.setAttribute('aria-expanded', 'false');
  };

  const renderProfilePill = () => {
    const p = getActiveProfile();
    if(!p) return;
    const hasPhoto = !!(p.photoURL && /^https?:\/\//i.test(p.photoURL));
    if(pillImg && pillAv){
      if(hasPhoto){
        pillImg.src = p.photoURL;
        pillImg.hidden = false;
        pillAv.hidden = true;
        pillImg.onerror = () => { pillImg.hidden = true; pillAv.hidden = false; };
      } else {
        pillImg.hidden = true;
        pillAv.hidden = false;
        pillAv.textContent = p.initials || 'VS';
        pillAv.style.background = p.color || '#BE185D';
      }
    }
    if(pillName) pillName.textContent = p.name || 'Account';
    if(pillBtn) pillBtn.title = p.email ? `${p.name} (${p.email})` : 'Account menu';

    if(acctMenuImg && acctMenuAv){
      if(hasPhoto){
        acctMenuImg.src = p.photoURL;
        acctMenuImg.hidden = false;
        acctMenuAv.hidden = true;
        acctMenuImg.onerror = () => { acctMenuImg.hidden = true; acctMenuAv.hidden = false; };
      } else {
        acctMenuImg.hidden = true;
        acctMenuAv.hidden = false;
        acctMenuAv.textContent = p.initials || 'VS';
      }
    }
    if(acctMenuName) acctMenuName.textContent = p.name || 'Signed out';
    if(acctMenuEmail) acctMenuEmail.textContent = p.email || 'Sign in with Google';
  };
  window.__renderProfilePill = renderProfilePill;

  // Complete in-memory state hydration for the authenticated UID (ZERO cross-account leakage!)
  const hydrateUserSession = (uid) => {
    if(window.__clearProfileMem) window.__clearProfileMem();
    ACTIVE_PROFILE_ID = uid;

    STORIES.length = 0;
    if(isPrimaryProfile(uid)){
      const freshStories = JSON.parse(BASE_STORIES_JSON);
      freshStories.forEach(st => { ensurePartIds(st); STORIES.push(st); });
    }

    const loadArr = (k) => { const a = dwRead(k, []); return Array.isArray(a) ? a : (a && typeof a==='object' ? Object.values(a).filter(Boolean) : []); };
    const loadObj = (k) => { const o = dwRead(k, {}); return (o && typeof o==='object' && !Array.isArray(o)) ? o : {}; };

    MYCARDS.length = 0; loadArr('dw_mycards').forEach(c => MYCARDS.push(c));
    MINE.items = MYCARDS.filter(c => !c.del).map(cardItem);
    STORIES.push(MINE);

    USER_DOCS.length = 0; loadArr('dw_user_docs').forEach(d => USER_DOCS.push(d));
    USER_DOCS.forEach(d => {
      if(d && !d.del && d.kind==='story' && !STORY_CATS[d.storyId]) STORY_CATS[d.storyId] = d.sourceType==='youtube' ? {cat:'YouTube Videos', color:'#dc2626', icon:'▶️'} : {cat:'Uploaded Docs', color:'#0284c7', icon:'📄'};
      applyUserDocToStories(d);
    });

    DELETED_STORIES.clear(); loadArr('dw_del_stories').forEach(sid => DELETED_STORIES.add(String(sid)));
    Object.keys(DELETED_PARTS).forEach(k => delete DELETED_PARTS[k]);
    Object.assign(DELETED_PARTS, loadObj('dw_del_parts'));
    applyDeletedCatalog();
    Object.keys(STORY_EDITS).forEach(k => delete STORY_EDITS[k]);
    Object.assign(STORY_EDITS, loadObj('dw_story_edits'));
    applyStoryEdits();
    expandedLibParts.clear();

    READ_HLS.length = 0; loadArr('dw_read_hl').forEach(h => READ_HLS.push(h));
    READ_HLS.forEach(applyReadHl);

    Object.keys(CUSTOM_SVGS).forEach(k => delete CUSTOM_SVGS[k]);
    Object.assign(CUSTOM_SVGS, loadObj('dw_custom_svg'));
    Object.keys(CUSTOM_MEANINGS).forEach(k => delete CUSTOM_MEANINGS[k]);
    Object.assign(CUSTOM_MEANINGS, loadObj('dw_custom_meanings'));
    Object.keys(CUSTOM_SVGS).forEach(k => { const it = STORIES.flatMap(x=>x.items).find(x=>String(x.id)===k); if(it) it.noImg=false; });

    REMOVED.clear();
    loadArr('dw_removed').forEach(id => REMOVED.add(+id));
    if(REMOVED.size) STORIES.forEach(S => {
      if(S.id==='mine') return;
      S.items.filter(x => REMOVED.has(x.id)).forEach(x => unboldIn(S, x));
      S.items = S.items.filter(x => !REMOVED.has(x.id));
    });

    ITEMS.length = 0;
    STORIES.forEach(S => S.items.forEach(x => ITEMS.push({...x, st: S.id})));
    BYID.clear(); ITEMS.forEach(x => BYID.set(x.id, x));
    Object.keys(SBY).forEach(k => delete SBY[k]);
    STORIES.forEach(S => { SBY[S.id] = S; });
    STORY_POS.clear();
    STORIES.forEach((S, si) => {
      ITEMS.filter(x => x.st === S.id).forEach(x => {
        const tx = (S.text && S.text[x.day - 1]) || '';
        let pos = tx.indexOf('**' + x.ans + '**');
        if(pos < 0) pos = tx.toLowerCase().indexOf('**' + String(x.ans).toLowerCase() + '**');
        STORY_POS.set(x.id, si * 1e9 + x.day * 1e7 + (pos < 0 ? 9e6 : pos));
      });
    });
    rebuildCanon();

    Object.keys(ticks).forEach(k => delete ticks[k]);
    Object.assign(ticks, loadObj('dw_ticks'));
    mastered.clear(); loadArr('dw_mastered').forEach(id => mastered.add(+id));
    missed.clear(); loadArr('dw_missed').forEach(id => missed.add(+id));
    best = store.get('best', null);

    Object.keys(pronBest).forEach(k => delete pronBest[k]);
    Object.assign(pronBest, loadObj('dw_pronBest'));

    FAMS.length = 0; loadArr('dw_families').forEach(f => FAMS.push(f));
    Object.keys(SYNU).forEach(k => delete SYNU[k]); Object.assign(SYNU, loadObj('dw_syns'));
    Object.keys(SYNW).forEach(k => delete SYNW[k]); Object.assign(SYNW, loadObj('dw_synw'));

    readStory = store.get('readStory', isPrimaryProfile(uid) ? 'donut' : '');
    if(!SBY[readStory]) { const firstReal = STORIES.find(x => !x.list) || STORIES[0]; readStory = firstReal ? firstReal.id : ''; }
    if(window.__applyProfileTheme) window.__applyProfileTheme();
    if(window.__applyProfileSound) window.__applyProfileSound();

    updCounts(); buildScope();
    const sc = String(store.get('scope', 'all'));
    sel.value = sc; if(!sel.value) sel.value = 'all';
    SDD.label(); stats(); renderProfilePill();
    cardFilter = null;
  };

  // Cleanly detach listeners and clear all in-memory user state on sign-out
  const clearUserSessionState = () => {
    closeAcctMenu();
    if(window.__resetSyncSession) window.__resetSyncSession();
    else if(window.__detachRealtime) window.__detachRealtime();
    if(window.__stopPronCheck) window.__stopPronCheck();
    if(window.__clearProfileMem) window.__clearProfileMem();

    window.__CURRENT_AUTH_USER = null;
    ACTIVE_PROFILE_ID = '';
    syncAdminBodyClass();

    STORIES.length = 0;
    MYCARDS.length = 0;
    MINE.items = [];
    USER_DOCS.length = 0;
    DELETED_STORIES.clear();
    Object.keys(DELETED_PARTS).forEach(k => delete DELETED_PARTS[k]);
    Object.keys(STORY_EDITS).forEach(k => delete STORY_EDITS[k]);
    expandedLibParts.clear();
    READ_HLS.length = 0;
    Object.keys(CUSTOM_SVGS).forEach(k => delete CUSTOM_SVGS[k]);
    Object.keys(CUSTOM_MEANINGS).forEach(k => delete CUSTOM_MEANINGS[k]);
    REMOVED.clear();
    ITEMS.length = 0;
    BYID.clear();
    Object.keys(SBY).forEach(k => delete SBY[k]);
    STORY_POS.clear();
    Object.keys(ticks).forEach(k => delete ticks[k]);
    mastered.clear();
    missed.clear();
    best = null;
    Object.keys(pronBest).forEach(k => delete pronBest[k]);
    FAMS.length = 0;
    Object.keys(SYNU).forEach(k => delete SYNU[k]);
    Object.keys(SYNW).forEach(k => delete SYNW[k]);
    readStory = '';
    cardFilter = null;

    updCounts();
    stats();
    renderProfilePill();
    window.dispatchEvent(new CustomEvent('vocab:auth-signout'));
  };

  // Header account menu toggle
  if(pillBtn && acctMenu){
    pillBtn.onclick = (e) => {
      e.stopPropagation();
      if(!window.__CURRENT_AUTH_USER){ modal.hidden = false; return; }
      const willOpen = acctMenu.hidden;
      acctMenu.hidden = !willOpen;
      pillBtn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    };
    document.addEventListener('click', (e) => {
      if(!acctMenu.hidden && acctWrap && !acctWrap.contains(e.target)) closeAcctMenu();
    });
    document.addEventListener('keydown', (e) => {
      if(e.key === 'Escape' && !acctMenu.hidden) closeAcctMenu();
    });
  }

  // Sign out handler
  if(signOutBtn){
    signOutBtn.onclick = async () => {
      closeAcctMenu();
      signOutBtn.disabled = true;
      try {
        if(window.__pushCloudNow) await window.__pushCloudNow();
        clearUserSessionState();
        if(fbAuth) await fbAuth.signOut();
      } catch(err) {
        console.warn('[Auth] Sign-out error:', err);
      } finally {
        signOutBtn.disabled = false;
        loadingBox.hidden = true;
        if(isInAppBrowser && iabBox){
          googleBtn.hidden = true;
          iabBox.hidden = false;
        } else {
          if(iabBox) iabBox.hidden = true;
          googleBtn.hidden = false;
        }
        setSt('You have been signed out.', true);
        modal.hidden = false;
      }
    };
  }

  const formatAuthError = (err) => {
    const code = (err && err.code) || '';
    if(code === 'auth/popup-closed-by-user') return 'Sign-in window was closed. Click "Continue with Google" to try again.';
    if(code === 'auth/popup-blocked') return 'Popup was blocked by your browser. Switching to Google redirect sign-in…';
    if(code === 'auth/unauthorized-domain') return 'This domain is not authorized in Firebase Auth. Add this domain under Firebase Console → Authentication → Settings → Authorized domains.';
    if(code === 'auth/operation-not-supported-in-this-environment') return 'Google sign-in requires serving this file over http(s):// (e.g. localhost or Firebase Hosting) rather than file://.';
    if(code === 'auth/invalid-api-key') return 'Invalid Firebase Web API Key in firebaseConfig.';
    if(code === 'auth/network-request-failed') return 'Network error while contacting Google. Check your internet connection and try again.';
    return (err && err.message) ? err.message : 'Could not sign in with Google. Please try again.';
  };

  // Initialize Firebase Auth directly using hardcoded firebaseConfig
  const initFirebaseAuthInstance = () => {
    if(authUnsub){ try{ authUnsub(); }catch(e){} authUnsub = null; }

    if(typeof firebase === 'undefined' || !firebase.auth){
      loadingBox.hidden = true;
      googleBtn.hidden = false;
      setSt('Firebase Auth SDK failed to load. Please check your internet connection and reload.', false);
      return;
    }

    try {
      const app = firebase.apps.length ? firebase.app() : firebase.initializeApp(firebaseConfig);
      fbAuth = app.auth();

      // Resolve any pending mobile/popup-blocked redirect sign-in
      fbAuth.getRedirectResult().catch(err => {
        if(err && err.code) setSt(formatAuthError(err), false);
      });

      authUnsub = fbAuth.onAuthStateChanged(async (user) => {
        loadingBox.hidden = true;
        if(user && user.uid){
          window.__CURRENT_AUTH_USER = user;
          ACTIVE_PROFILE_ID = user.uid;
          syncAdminBodyClass();
          setSt('Loading your workspace…', true);
          googleBtn.hidden = true;

          // Hydrate cached local state immediately, then run one-time migration & cloud sync
          hydrateUserSession(user.uid);
          if(window.__runLegacyMigrationIfNeeded){
            const migrated = await window.__runLegacyMigrationIfNeeded(user);
            if(migrated) hydrateUserSession(user.uid);
          }
          if(window.__syncUserProfileMeta) window.__syncUserProfileMeta(user);
          if(window.__ensureSharedGeminiKey) window.__ensureSharedGeminiKey();

          // Restore pronunciation check resume state if returning from mic permission prompt
          try {
            const rawRes = sessionStorage.getItem('vs_mic_resume');
            if(rawRes){
              sessionStorage.removeItem('vs_mic_resume');
              const r = JSON.parse(rawRes);
              if(r && (Date.now() - (r.ts || 0)) < 30000 && r.profileId === user.uid){
                if(r.mode) mode = r.mode;
                window.__micResumeCard = { cardId: r.cardId, idx: r.idx, scrollY: r.scrollY };
              }
            }
          } catch(e){}

          modal.hidden = true;
          setSt('', true);
          start(mode);
          if(window.__attachProfileSync) window.__attachProfileSync(user.uid);
          window.dispatchEvent(new CustomEvent('vocab:profile-changed', { detail: { profileId: user.uid } }));
        } else {
          if(ACTIVE_PROFILE_ID || window.__CURRENT_AUTH_USER){
            clearUserSessionState();
          }
          syncAdminBodyClass();
          if(isInAppBrowser && iabBox){
            googleBtn.hidden = true;
            iabBox.hidden = false;
          } else {
            if(iabBox) iabBox.hidden = true;
            googleBtn.hidden = false;
            googleBtn.disabled = false;
            if(googleLbl) googleLbl.textContent = 'Continue with Google';
          }
          modal.hidden = false;
        }
      });
    } catch(err) {
      loadingBox.hidden = true;
      googleBtn.hidden = false;
      setSt(formatAuthError(err), false);
    }
  };

  // Synchronous signInWithPopup on click with graceful signInWithRedirect fallback
  googleBtn.onclick = () => {
    if(isSigningIn) return;
    if(!fbAuth){
      setSt('Firebase Authentication is not ready. Please check your internet connection and reload.', false);
      return;
    }
    isSigningIn = true;
    googleBtn.disabled = true;
    if(googleLbl) googleLbl.textContent = 'Signing in…';
    setSt('', true);

    const provider = new firebase.auth.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });

    // Invoke signInWithPopup synchronously inside click handler to avoid popup blockers
    fbAuth.signInWithPopup(provider).then(() => {
      isSigningIn = false;
    }).catch((err) => {
      isSigningIn = false;
      const code = (err && err.code) || '';
      if(code === 'auth/popup-blocked' || code === 'auth/cancelled-popup-request'){
        setSt(formatAuthError(err), true);
        fbAuth.signInWithRedirect(provider).catch((rErr) => {
          googleBtn.disabled = false;
          if(googleLbl) googleLbl.textContent = 'Continue with Google';
          setSt(formatAuthError(rErr), false);
        });
        return;
      }
      googleBtn.disabled = false;
      if(googleLbl) googleLbl.textContent = 'Continue with Google';
      setSt(formatAuthError(err), false);
    });
  };

  // Auto-Login Mode for Local / Preview Testing ONLY (never bypasses deployed https:// production domains)
  const isLocalPreviewEnv = () => {
    try {
      const proto = String(window.location.protocol || '');
      const host = String(window.location.hostname || '').toLowerCase();
      const href = String(window.location.href || '');
      if (proto === 'file:' || proto === 'about:' || proto === 'blob:' || proto === 'data:' || proto === 'http:' || href.startsWith('about:srcdoc')) return true;
      if (host === 'localhost' || host === '127.0.0.1' || host === '' || host === '0.0.0.0' || host === 'unused.url') return true;
      if (window.self !== window.top && host !== 'vocabularystories.vercel.app') return true;
    } catch (e) {
      return true;
    }
    return false;
  };

  syncAdminBodyClass();
  renderProfilePill();
  if (isLocalPreviewEnv()) {
    window.__CURRENT_AUTH_USER = {
      uid: 'hue_nguyen',
      email: 'huenguyen6111999@gmail.com',
      displayName: 'Hue Nguyen',
      photoURL: '',
      isLocalPreview: true
    };
    ACTIVE_PROFILE_ID = 'hue_nguyen';
    syncAdminBodyClass();
    hydrateUserSession('hue_nguyen');
    modal.hidden = true;
    start(mode);
    if (window.__attachProfileSync) window.__attachProfileSync('hue_nguyen');
    window.dispatchEvent(new CustomEvent('vocab:profile-changed', { detail: { profileId: 'hue_nguyen' } }));
  } else {
    modal.hidden = false;
    initFirebaseAuthInstance();
  }
})();

stats();
start(mode);


// ---------- Unified Story & Substory Deletion + Cascading Flashcard Cleanup ----------
(function initStoryDeleteEngine(){
  const modal = $('#deleteConfirmModal');
  const titleEl = $('#delConfirmTitle');
  const bodyEl = $('#delConfirmBody');
  const okBtn = $('#delConfirmOk');
  const cancelBtn = $('#delConfirmCancel');
  const closeBtn = $('#delConfirmClose');
  let pendingAction = null;

  const closeModal = () => {
    pendingAction = null;
    if(modal) modal.hidden = true;
  };
  if(cancelBtn) cancelBtn.onclick = closeModal;
  if(closeBtn) closeBtn.onclick = closeModal;
  if(modal) modal.onclick = (e) => { if(e.target === modal) closeModal(); };
  document.addEventListener('keydown', (e) => {
    if(e.key === 'Escape' && modal && !modal.hidden){ e.stopImmediatePropagation(); closeModal(); }
  });
  if(okBtn) okBtn.onclick = () => {
    const fn = pendingAction;
    closeModal();
    if(typeof fn === 'function') fn();
  };

  const rebuildStoryPositions = () => {
    STORY_POS.clear();
    STORIES.forEach((S, si) => {
      ITEMS.filter(x => x.st === S.id).forEach(x => {
        const tx = (S.text && S.text[x.day - 1]) || '';
        let pos = tx.indexOf('**' + x.ans + '**');
        if(pos < 0) pos = tx.toLowerCase().indexOf('**' + String(x.ans).toLowerCase() + '**');
        STORY_POS.set(x.id, si * 1e9 + x.day * 1e7 + (pos < 0 ? 9e6 : pos));
      });
    });
  };

  const cascadeRemoveItems = (toDelete) => {
    if(!Array.isArray(toDelete) || !toDelete.length){
      rebuildStoryPositions();
      rebuildCanon();
      return;
    }
    const delIds = new Set(toDelete.map(x => x.id));
    const oldCanonMap = new Map();
    const deletedWordKeys = new Set();
    toDelete.forEach(x => {
      oldCanonMap.set(x.id, cid(x.id));
      deletedWordKeys.add(WKEY(x.w));
    });

    // Remove deleted items from ITEMS and BYID
    for(let i = ITEMS.length - 1; i >= 0; i--){
      if(delIds.has(ITEMS[i].id)) ITEMS.splice(i, 1);
    }
    delIds.forEach(id => BYID.delete(id));

    // Rebuild canonical index and story order
    rebuildStoryPositions();
    rebuildCanon();

    // Update ticks, mastered, missed, pronBest, customSvgs, synonyms, and custom word families
    let synChanged = false, famChanged = false, svgChanged = false, pronChanged = false;
    toDelete.forEach(x => {
      const wk = WKEY(x.w);
      const oldC = oldCanonMap.get(x.id);
      const surv = ITEMS.find(it => WKEY(it.w) === wk);
      if(surv){
        const newC = cid(surv.id);
        if(oldC !== newC){
          const prevT = ticks[oldC] || 0;
          if(prevT > (ticks[newC] || 0)) ticks[newC] = prevT;
          if(mastered.has(oldC)) mastered.add(newC);
          if(missed.has(oldC)) missed.add(newC);
          delete ticks[oldC];
        }
        if(x.id !== newC){
          delete ticks[x.id];
          if(x.id in pronBest){ delete pronBest[x.id]; pronChanged = true; }
          if(String(x.id) in CUSTOM_SVGS){ delete CUSTOM_SVGS[String(x.id)]; svgChanged = true; }
        }
      } else {
        delete ticks[x.id];
        if(oldC != null) delete ticks[oldC];
        if(x.id in pronBest){ delete pronBest[x.id]; pronChanged = true; }
        if(String(x.id) in CUSTOM_SVGS){ delete CUSTOM_SVGS[String(x.id)]; svgChanged = true; }
        if(wk in CUSTOM_SVGS){ delete CUSTOM_SVGS[wk]; svgChanged = true; }
        const sk = 'w:' + wk;
        if(!SYNBASEKEYS.has(sk) && (sk in SYNW || sk in SYNU)){
          delete SYNW[sk]; delete SYNU[sk]; synChanged = true;
        }
      }
    });

    // Remove orphaned custom word families whose base word was exclusively in the deleted story/part
    const survivingWords = new Set(ITEMS.map(it => WKEY(it.w)));
    const defaultFamIds = new Set((typeof DEFAULT_FAMS !== 'undefined' ? DEFAULT_FAMS : []).map(f => f.id));
    deletedWordKeys.forEach(wk => {
      if(survivingWords.has(wk)) return;
      FAMS.forEach(f => {
        if(!f || f.del || defaultFamIds.has(f.id)) return;
        if(WKEY(f.base) === wk){
          f.del = true; f.u = Date.now(); famChanged = true;
        }
      });
    });

    // Prune mastered and missed sets so no orphaned IDs remain in header/dashboard/review pile
    const validCanonIds = new Set(UNIQ.map(x => cid(x.id)));
    [...mastered].forEach(id => { if(!validCanonIds.has(id)) mastered.delete(id); });
    [...missed].forEach(id => { if(!validCanonIds.has(id)) missed.delete(id); });

    // Reset synonym pagination/order safely
    synState.order = null;
    synState.page = 0;

    store.set('ticks', {...ticks});
    if(pronChanged) store.set('pronBest', pronBest);
    if(svgChanged) dwWrite('dw_custom_svg', CUSTOM_SVGS);
    if(synChanged) synSaveW();
    if(famChanged) dwWrite('dw_families', FAMS);
  };

  const finishDeletion = () => {
    cardFilter = null;
    if(!SBY[readStory] || (SBY[readStory].list && !SBY[readStory].items.length)){
      const nextS = STORIES.find(x => !x.list || x.items.length > 0);
      readStory = nextS ? nextS.id : '';
      store.set('readStory', readStory);
    }
    updCounts();
    buildScope();
    if(!sel.value) sel.value = 'all';
    store.set('scope', sel.value);
    SDD.label();
    save();
    stats();
    if(window.__pushCloudNow) window.__pushCloudNow();
    else if(window.__queueSync) window.__queueSync();
    start(mode);
    if(window.__refreshEditStories) window.__refreshEditStories();
  };
  window.__cascadeRemoveItems = cascadeRemoveItems;
  window.__finishCatalogUpdate = finishDeletion;
  window.__showToast = (msg) => {
    const el = $('#vsToast');
    if(!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(window.__toastTimer);
    window.__toastTimer = setTimeout(() => el.classList.remove('show'), 3200);
  };
  window.__openConfirmDialog = ({title, bodyHtml, okLabel, onConfirm}) => {
    if(!modal) return;
    titleEl.textContent = title || 'Are you sure?';
    bodyEl.innerHTML = bodyHtml || '';
    if(okBtn) okBtn.textContent = okLabel || 'Confirm';
    pendingAction = onConfirm;
    modal.hidden = false;
    if(cancelBtn) cancelBtn.focus();
  };

  const executeDeleteStory = (storyId) => {
    const S = SBY[storyId];
    if(!S) return;
    const deletedTitle = S.title;
    const toDelete = ITEMS.filter(x => x.st === storyId);

    if(storyId === 'mine'){
      const now = Date.now();
      MYCARDS.forEach(c => { if(!c.del){ c.del = true; c.u = now; } });
      MINE.items = [];
      dwWrite('dw_mycards', MYCARDS);
    } else {
      DELETED_STORIES.add(storyId);
      delete DELETED_PARTS[storyId];
      dwWrite('dw_del_stories', [...DELETED_STORIES]);
      dwWrite('dw_del_parts', DELETED_PARTS);

      const now = Date.now();
      let docChanged = false;
      USER_DOCS.forEach(d => {
        if(d && !d.del && (d.storyId === storyId || d.targetStory === storyId)){
          d.del = true; d.u = now; docChanged = true;
        }
      });
      if(docChanged) dwWrite('dw_user_docs', USER_DOCS);

      let hlChanged = false;
      READ_HLS.forEach(hl => {
        if(hl && !hl.del && hl.st === storyId){
          hl.del = true; hl.u = now; hlChanged = true;
        }
      });
      if(hlChanged) dwWrite('dw_read_hl', READ_HLS);

      const si = STORIES.findIndex(x => x.id === storyId);
      if(si >= 0) STORIES.splice(si, 1);
      delete SBY[storyId];
      expandedLibParts.delete(storyId);
    }

    cascadeRemoveItems(toDelete);

    if(readStory === storyId){
      const nextS = STORIES.find(x => !x.list || x.items.length > 0);
      readStory = nextS ? nextS.id : '';
      store.set('readStory', readStory);
    }
    if(sel.value === storyId || sel.value.startsWith(storyId + ':')){
      sel.value = readStory ? (readStory + ':all') : 'all';
    }
    finishDeletion();
    if(window.__showToast) window.__showToast(`Deleted story “${deletedTitle}” (${toDelete.length} ${toDelete.length===1?'flashcard':'flashcards'} removed).`);
  };

  const executeDeletePart = (storyId, partIdx) => {
    const S = SBY[storyId];
    if(!S || partIdx < 0 || partIdx >= S.days.length) return;
    if(S.days.length <= 1){
      executeDeleteStory(storyId);
      return;
    }

    ensurePartIds(S);
    const deletedPartTitle = S.days[partIdx];
    const rmDay = partIdx + 1;
    const partKey = String(S._partIds[partIdx] || ('b:' + rmDay));
    const curDel = new Set((DELETED_PARTS[storyId] || []).map(String));
    curDel.add(partKey);
    DELETED_PARTS[storyId] = [...curDel];
    dwWrite('dw_del_parts', DELETED_PARTS);

    if(partKey.startsWith('u:')){
      const docId = partKey.slice(2);
      const doc = USER_DOCS.find(d => d && d.id === docId);
      if(doc && doc.kind === 'sub' && !doc.del){
        doc.del = true; doc.u = Date.now();
        dwWrite('dw_user_docs', USER_DOCS);
      }
    }

    const toDelete = ITEMS.filter(x => x.st === storyId && x.day === rmDay);

    let hlChanged = false;
    const now = Date.now();
    READ_HLS.forEach(hl => {
      if(!hl || hl.del || hl.st !== storyId) return;
      if(hl.day === rmDay){ hl.del = true; hl.u = now; hlChanged = true; }
      else if(hl.day > rmDay){ hl.day = hl.day - 1; hl.u = now; hlChanged = true; }
    });
    if(hlChanged) dwWrite('dw_read_hl', READ_HLS);

    S.days.splice(partIdx, 1);
    if(Array.isArray(S.text)) S.text.splice(partIdx, 1);
    S._partIds.splice(partIdx, 1);
    S.items = S.items.filter(x => x.day !== rmDay);
    S.items.forEach(x => { if(x.day > rmDay) x.day--; });
    ITEMS.forEach(x => { if(x.st === storyId && x.day > rmDay) x.day--; });

    cascadeRemoveItems(toDelete);

    if(S.days.length <= 1) expandedLibParts.delete(storyId);

    if(sel.value.startsWith(storyId + ':')){
      const partVal = sel.value.split(':')[1];
      if(partVal !== 'all'){
        const curDay = +partVal;
        if(curDay === rmDay){
          sel.value = storyId + ':' + Math.min(rmDay, S.days.length);
        } else if(curDay > rmDay){
          sel.value = storyId + ':' + (curDay - 1);
        }
      }
    }
    finishDeletion();
    if(window.__showToast) window.__showToast(`Deleted “${deletedPartTitle}” (${toDelete.length} ${toDelete.length===1?'flashcard':'flashcards'} removed).`);
  };

  window.__confirmDeleteStory = (storyId) => {
    const S = SBY[storyId];
    if(!S || !modal) return;
    const cardCount = ITEMS.filter(x => x.st === storyId).length;
    const partNote = S.days.length > 1 ? ` (including all ${S.days.length} parts)` : '';
    titleEl.textContent = `Are you sure you want to delete “${S.title}”?`;
    bodyEl.innerHTML = cardCount > 0
      ? `This will also permanently delete <b>${cardCount} ${cardCount===1?'flashcard':'flashcards'}</b> and their mastery progress from your deck${partNote}.`
      : `This story${partNote} will be permanently removed from your library.`;
    if(okBtn) okBtn.textContent = '🗑️ Delete Permanently';
    pendingAction = () => executeDeleteStory(storyId);
    modal.hidden = false;
    if(cancelBtn) cancelBtn.focus();
  };

  window.__confirmDeletePart = (storyId, partIdx) => {
    const S = SBY[storyId];
    if(!S || partIdx < 0 || partIdx >= S.days.length || !modal) return;
    const partName = S.days[partIdx];
    const rmDay = partIdx + 1;
    const cardCount = ITEMS.filter(x => x.st === storyId && x.day === rmDay).length;
    const isLast = S.days.length <= 1;
    titleEl.textContent = `Are you sure you want to delete “${partName}”?`;
    bodyEl.innerHTML = (cardCount > 0
      ? `This will also permanently delete <b>${cardCount} ${cardCount===1?'flashcard':'flashcards'}</b> and their mastery progress from your deck.`
      : `This part will be permanently removed from <b>${esc(S.title)}</b>.`)
      + (isLast ? `<br><br>Since this is the only remaining part, the parent story <b>${esc(S.title)}</b> will also be removed.` : '');
    if(okBtn) okBtn.textContent = '🗑️ Delete Permanently';
    pendingAction = () => executeDeletePart(storyId, partIdx);
    modal.hidden = false;
    if(cancelBtn) cancelBtn.focus();
  };

  window.__applyRemoteCatalogDeletions = () => {
    const beforeIds = new Set(ITEMS.map(x => x.id));
    applyDeletedCatalog();
    const keepIds = new Set(STORIES.flatMap(S => S.items.map(x => x.id)));
    const removedItems = ITEMS.filter(x => beforeIds.has(x.id) && !keepIds.has(x.id));
    Object.keys(SBY).forEach(k => delete SBY[k]);
    STORIES.forEach(S => { SBY[S.id] = S; });
    if(removedItems.length) cascadeRemoveItems(removedItems);
    else { rebuildStoryPositions(); rebuildCanon(); }
    if(!SBY[readStory] || (SBY[readStory].list && !SBY[readStory].items.length)){
      const nextS = STORIES.find(x => !x.list || x.items.length > 0);
      readStory = nextS ? nextS.id : '';
      store.set('readStory', readStory);
    }
    updCounts(); buildScope(); SDD.label(); stats();
  };
})();


// ---------- Edit Stories Modal (Online Story/Substory Editor + Cascade Sync) ----------
(function initEditStoriesModal(){
  const modal = $('#editStoriesModal');
  const closeBtn = $('#esCloseBtn');
  const treeEl = $('#esTree');
  const paneEl = $('#esEditorPane');
  const newStoryBtn = $('#esNewStoryBtn');
  const newSubBtn = $('#esNewSubBtn');
  const uploadDocBtn = $('#esUploadDocBtn');
  if(!modal || !treeEl || !paneEl) return;

  let viewMode = 'edit'; // 'edit' | 'new_story' | 'new_sub'
  let curSid = '';
  let curPartIdx = 0;
  let isDirty = false;

  const editableStories = () => STORIES.filter(S => S.id !== 'mine' && !S.list);

  const escReg = s => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  // Check whether a highlighted item still exists as an actual **highlighted** word in the updated text
  // (Never match plain unhighlighted words elsewhere in the passage when the highlighted section was deleted)
  const wordExistsInText = (text, item) => {
    const raw = String(text || '');
    const boldMatches = raw.match(/\*\*[^*]+\*\*/g);
    if(!boldMatches || !boldMatches.length) return false;
    const boldSet = new Set(boldMatches.map(m => normHlKey(m.slice(2, -2))));
    const candidates = [item.ans, item.w, WKEY(item.w)].filter(Boolean).map(normHlKey).filter(Boolean);
    return candidates.some(c => boldSet.has(c));
  };

  // Surviving highlighted words already retain their **...** markers in the edited text
  const preserveHighlights = (text) => String(text || '');

  const guardUnsaved = (nextAction) => {
    if(!isDirty){ nextAction(); return; }
    if(window.__openConfirmDialog){
      window.__openConfirmDialog({
        title: 'Discard unsaved changes?',
        bodyHtml: 'You have unsaved edits in the story editor. If you leave now, those changes will be lost.',
        okLabel: 'Discard Changes',
        onConfirm: () => { isDirty = false; nextAction(); }
      });
    } else {
      isDirty = false; nextAction();
    }
  };

  const closeEditor = () => {
    guardUnsaved(() => {
      modal.hidden = true;
      isDirty = false;
    });
  };

  if(closeBtn) closeBtn.onclick = closeEditor;
  modal.onclick = (e) => { if(e.target === modal) closeEditor(); };
  document.addEventListener('keydown', (e) => {
    const delMod = $('#deleteConfirmModal');
    if(e.key === 'Escape' && !modal.hidden && (!delMod || delMod.hidden)){
      e.stopPropagation();
      closeEditor();
    }
  });

  if(newStoryBtn) newStoryBtn.onclick = () => guardUnsaved(() => {
    viewMode = 'new_story';
    isDirty = false;
    renderTree();
    renderPane();
  });

  if(newSubBtn) newSubBtn.onclick = () => guardUnsaved(() => {
    const list = editableStories();
    if(!list.length){
      viewMode = 'new_story';
    } else {
      if(!SBY[curSid] || curSid === 'mine') curSid = list[0].id;
      viewMode = 'new_sub';
    }
    isDirty = false;
    renderTree();
    renderPane();
  });

  if(uploadDocBtn) uploadDocBtn.onclick = () => guardUnsaved(() => {
    modal.hidden = true;
    isDirty = false;
    if(window.__openUploadDoc) window.__openUploadDoc(curSid || '');
  });

  const renderTree = () => {
    const list = editableStories();
    if(!list.length){
      treeEl.innerHTML = `<div class="clue" style="padding:12px;text-align:center;font-size:12.5px">No stories yet. Click <b>＋ New Story</b> or <b>📄 Upload Word / PDF</b> above to create one.</div>`;
      return;
    }
    treeEl.innerHTML = list.map(S => {
      const isStorySel = viewMode === 'edit' && curSid === S.id;
      return `<div class="es-story-grp">
        <div class="es-story-hdr${isStorySel ? ' active' : ''}">
          <button type="button" class="es-story-title" data-es-story="${esc(S.id)}" title="${esc(S.title)}">📖 ${esc(S.title)}</button>
          <button type="button" class="icon-del-btn" data-es-del-story="${esc(S.id)}" title="Delete ${esc(S.title)}" aria-label="Delete ${esc(S.title)}" style="width:24px;height:24px;font-size:12px">🗑️</button>
        </div>
        <div class="es-parts-list">
          ${S.days.map((d, idx) => {
            const pCnt = S.items.filter(x => x.day === idx + 1).length;
            const isPartSel = isStorySel && curPartIdx === idx;
            return `<div class="es-part-item${isPartSel ? ' active' : ''}">
              <button type="button" class="es-part-btn" data-es-part="${esc(S.id)}|${idx}" title="${esc(d)}">${esc(d)}</button>
              <span class="es-part-cnt">${pCnt}w</span>
              <button type="button" class="icon-del-btn" data-es-del-part="${esc(S.id)}|${idx}" title="Delete ${esc(d)}" aria-label="Delete ${esc(d)}" style="width:22px;height:22px;font-size:11.5px">🗑️</button>
            </div>`;
          }).join('')}
        </div>
      </div>`;
    }).join('');

    treeEl.querySelectorAll('[data-es-story]').forEach(b => b.onclick = () => {
      const sid = b.dataset.esStory;
      if(viewMode === 'edit' && curSid === sid && curPartIdx === 0) return;
      guardUnsaved(() => { viewMode = 'edit'; curSid = sid; curPartIdx = 0; isDirty = false; renderTree(); renderPane(); });
    });
    treeEl.querySelectorAll('[data-es-part]').forEach(b => b.onclick = () => {
      const [sid, idx] = b.dataset.esPart.split('|');
      if(viewMode === 'edit' && curSid === sid && curPartIdx === +idx) return;
      guardUnsaved(() => { viewMode = 'edit'; curSid = sid; curPartIdx = +idx; isDirty = false; renderTree(); renderPane(); });
    });
    treeEl.querySelectorAll('[data-es-del-story]').forEach(b => b.onclick = (e) => {
      e.stopPropagation();
      if(window.__confirmDeleteStory) window.__confirmDeleteStory(b.dataset.esDelStory);
    });
    treeEl.querySelectorAll('[data-es-del-part]').forEach(b => b.onclick = (e) => {
      e.stopPropagation();
      const [sid, idx] = b.dataset.esDelPart.split('|');
      if(window.__confirmDeletePart) window.__confirmDeletePart(sid, +idx);
    });
  };

  const renderPane = () => {
    const list = editableStories();

    if(viewMode === 'new_story'){
      paneEl.innerHTML = `
        <div class="es-editor-head">
          <h3>Create New Story</h3>
          <span class="es-pill">Manual Entry</span>
        </div>
        <div class="es-grid2">
          <div class="es-field"><label for="esNewStoryTitle">Story Title *</label><input id="esNewStoryTitle" placeholder="e.g. IELTS Reading · Space Exploration" autocomplete="off"></div>
          <div class="es-field"><label for="esNewStorySub">Subtitle / Category Note</label><input id="esNewStorySub" placeholder="e.g. Custom Reading Passage" autocomplete="off"></div>
        </div>
        <div class="es-field"><label for="esNewFirstPart">First Sub-story / Part Title *</label><input id="esNewFirstPart" placeholder="e.g. Part 1 · Mars Missions" autocomplete="off"></div>
        <div class="es-field">
          <label for="esNewStoryText">Story Text * <small style="font-weight:400;color:var(--muted)">(separate paragraphs with a blank line; you can highlight vocabulary in Read mode afterwards)</small></label>
          <textarea id="esNewStoryText" placeholder="Paste or type your story text here..."></textarea>
        </div>
        <div class="es-footer">
          <div class="es-footer-right">
            <button type="button" class="btn ghost" id="esCancelBtn">Cancel</button>
            <button type="button" class="btn es-primary-btn" id="esCreateStorySave">Create Story</button>
          </div>
        </div>`;
      paneEl.querySelectorAll('input,textarea').forEach(el => el.oninput = () => { isDirty = true; });
      $('#esCancelBtn').onclick = closeEditor;
      $('#esCreateStorySave').onclick = () => {
        const title = ($('#esNewStoryTitle').value || '').trim();
        const sub = ($('#esNewStorySub').value || '').trim() || 'Custom Story';
        const partTitle = ($('#esNewFirstPart').value || '').trim() || title;
        const text = ($('#esNewStoryText').value || '').trim();
        if(!title || !text){
          if(window.__showToast) window.__showToast('Please enter both a story title and story text.');
          return;
        }
        const now = Date.now();
        const slug = 'user-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 24) + '-' + String(now).slice(-5);
        const doc = { id: 'doc_' + now, kind: 'story', storyId: slug, title, sub, partTitle, text, items: [], u: now };
        USER_DOCS.push(doc);
        if(!STORY_CATS[slug]) STORY_CATS[slug] = {cat:'Uploaded Docs', color:'#0284c7', icon:'📄'};
        applyUserDocToStories(doc);
        const stObj = STORIES.find(x => x.id === slug);
        if(stObj) SBY[slug] = stObj;
        dwWrite('dw_user_docs', USER_DOCS);
        readStory = slug; store.set('readStory', slug);
        sel.value = slug + ':1'; store.set('scope', sel.value);
        isDirty = false;
        curSid = slug; curPartIdx = 0; viewMode = 'edit';
        if(window.__finishCatalogUpdate) window.__finishCatalogUpdate();
        if(window.__showToast) window.__showToast(`Created story “${title}”.`);
        renderTree(); renderPane();
      };
      return;
    }

    if(viewMode === 'new_sub'){
      const targetId = SBY[curSid] && curSid !== 'mine' ? curSid : (list[0] ? list[0].id : '');
      paneEl.innerHTML = `
        <div class="es-editor-head">
          <h3>Add New Sub-story / Part</h3>
          <span class="es-pill">Manual Entry</span>
        </div>
        <div class="es-grid2">
          <div class="es-field">
            <label for="esSubTarget">Parent Story *</label>
            <select id="esSubTarget">${list.map(S => `<option value="${esc(S.id)}"${S.id===targetId?' selected':''}>${esc(S.title)}</option>`).join('')}</select>
          </div>
          <div class="es-field"><label for="esNewSubTitle">Sub-story / Part Title *</label><input id="esNewSubTitle" placeholder="e.g. Part 2 · New Discoveries" autocomplete="off"></div>
        </div>
        <div class="es-field">
          <label for="esNewSubText">Sub-story Text * <small style="font-weight:400;color:var(--muted)">(separate paragraphs with a blank line)</small></label>
          <textarea id="esNewSubText" placeholder="Paste or type the sub-story text here..."></textarea>
        </div>
        <div class="es-footer">
          <div class="es-footer-right">
            <button type="button" class="btn ghost" id="esCancelBtn">Cancel</button>
            <button type="button" class="btn es-primary-btn" id="esCreateSubSave">Add Sub-story</button>
          </div>
        </div>`;
      paneEl.querySelectorAll('input,textarea,select').forEach(el => el.oninput = () => { isDirty = true; });
      $('#esCancelBtn').onclick = closeEditor;
      $('#esCreateSubSave').onclick = () => {
        const tgtId = $('#esSubTarget').value;
        const partTitle = ($('#esNewSubTitle').value || '').trim();
        const text = ($('#esNewSubText').value || '').trim();
        if(!tgtId || !partTitle || !text){
          if(window.__showToast) window.__showToast('Please enter a part title and story text.');
          return;
        }
        const now = Date.now();
        const doc = { id: 'doc_' + now, kind: 'sub', targetStory: tgtId, title: partTitle, partTitle, text, items: [], u: now };
        USER_DOCS.push(doc);
        applyUserDocToStories(doc);
        dwWrite('dw_user_docs', USER_DOCS);
        const tgt = SBY[tgtId];
        const newIdx = tgt ? Math.max(0, tgt.days.length - 1) : 0;
        readStory = tgtId; store.set('readStory', tgtId);
        sel.value = tgtId + ':' + (newIdx + 1); store.set('scope', sel.value);
        isDirty = false;
        curSid = tgtId; curPartIdx = newIdx; viewMode = 'edit';
        if(window.__finishCatalogUpdate) window.__finishCatalogUpdate();
        if(window.__showToast) window.__showToast(`Added sub-story “${partTitle}”.`);
        renderTree(); renderPane();
      };
      return;
    }

    // Default: 'edit' mode
    const S = SBY[curSid] && curSid !== 'mine' ? SBY[curSid] : list[0];
    if(!S){
      paneEl.innerHTML = `<div class="prof-empty-card" style="padding:28px 16px">
        <div class="prof-empty-icon" aria-hidden="true">✏️</div>
        <h3 style="margin:0;font-family:var(--display)">No stories to edit yet</h3>
        <p class="clue" style="margin:0;max-width:40ch">Create a story manually or upload a Word (.docx) / PDF file to get started.</p>
      </div>`;
      return;
    }
    curSid = S.id;
    if(curPartIdx < 0 || curPartIdx >= S.days.length) curPartIdx = 0;
    const partDay = curPartIdx + 1;
    const partItems = ITEMS.filter(x => x.st === S.id && x.day === partDay);
    const partTitle = S.days[curPartIdx] || '';
    const partText = (Array.isArray(S.text) ? S.text[curPartIdx] : '') || '';

    paneEl.innerHTML = `
      <div class="es-editor-head">
        <h3>Editing: ${esc(S.title)}</h3>
        <span class="es-pill">${partItems.length} highlighted ${partItems.length===1?'word':'words'} in this part</span>
      </div>
      <div class="es-grid2">
        <div class="es-field"><label for="esStoryTitle">Story Title *</label><input id="esStoryTitle" value="${esc(S.title)}" autocomplete="off"></div>
        <div class="es-field"><label for="esStorySub">Subtitle / Description</label><input id="esStorySub" value="${esc(S.chapters||'')}" autocomplete="off"></div>
      </div>
      <div class="es-field"><label for="esPartTitle">Sub-story / Part Title *</label><input id="esPartTitle" value="${esc(partTitle)}" autocomplete="off"></div>
      <div class="es-field">
        <label for="esPartText">Story Text * <small style="font-weight:400;color:var(--muted)">(Words in <b>**double asterisks**</b> are highlighted flashcards. Separate paragraphs with a blank line.)</small></label>
        <textarea id="esPartText">${esc(partText)}</textarea>
      </div>
      <div class="es-warn-box" id="esRemovedWarn" hidden></div>
      <div class="es-footer">
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          ${S.days.length > 1 ? `<button type="button" class="btn ghost sm-btn read-del-btn" id="esDelPartBtn">🗑️ Delete Part</button>` : ''}
          <button type="button" class="btn ghost sm-btn read-del-btn" id="esDelStoryBtn">🗑️ Delete Story</button>
        </div>
        <div class="es-footer-right">
          <button type="button" class="btn ghost" id="esCancelBtn">Cancel</button>
          <button type="button" class="btn es-primary-btn" id="esSaveBtn">Save Changes</button>
        </div>
      </div>`;

    const warnBox = $('#esRemovedWarn');
    const textArea = $('#esPartText');
    const getRemovedItems = (txt) => partItems.filter(it => !wordExistsInText(txt, it));
    const updateRemovedPreview = () => {
      const removed = getRemovedItems(textArea.value);
      if(!removed.length){ warnBox.hidden = true; warnBox.innerHTML = ''; return; }
      warnBox.hidden = false;
      warnBox.innerHTML = `<b>⚠️ ${removed.length} highlighted ${removed.length===1?'word':'words'} removed from text:</b> Saving will also delete ${removed.length===1?'its flashcard':'their flashcards'} and mastery progress.<div class="es-word-chips">${removed.map(it => `<span class="es-word-chip">${esc(it.w)}</span>`).join('')}</div>`;
    };

    paneEl.querySelectorAll('input,textarea').forEach(el => el.oninput = () => {
      isDirty = true;
      if(el === textArea) updateRemovedPreview();
    });

    if($('#esDelPartBtn')) $('#esDelPartBtn').onclick = () => window.__confirmDeletePart && window.__confirmDeletePart(S.id, curPartIdx);
    if($('#esDelStoryBtn')) $('#esDelStoryBtn').onclick = () => window.__confirmDeleteStory && window.__confirmDeleteStory(S.id);
    $('#esCancelBtn').onclick = closeEditor;

    const commitSave = (newTitle, newSub, newPartTitle, rawText, removedList) => {
      const keptItems = partItems.filter(it => !removedList.some(r => r.id === it.id));
      const finalText = preserveHighlights(rawText, keptItems);
      ensurePartIds(S);
      const partKey = String(S._partIds[curPartIdx] || ('b:' + partDay));
      const now = Date.now();

      // Apply to live story object
      S.title = newTitle;
      S.short = newTitle.slice(0, 22);
      S.chapters = newSub;
      S.days[curPartIdx] = newPartTitle;
      if(Array.isArray(S.text)) S.text[curPartIdx] = finalText;

      // Persist in STORY_EDITS (covers both built-in and uploaded stories cleanly)
      const edRec = STORY_EDITS[S.id] || (STORY_EDITS[S.id] = { parts: {} });
      edRec.title = newTitle;
      edRec.short = S.short;
      edRec.chapters = newSub;
      edRec.parts = edRec.parts || {};
      edRec.parts[partKey] = { title: newPartTitle, text: finalText };
      edRec.u = now;
      dwWrite('dw_story_edits', STORY_EDITS);

      // Also sync USER_DOCS if this story/part came from an uploaded or manual doc
      let docUpdated = false;
      USER_DOCS.forEach(d => {
        if(!d || d.del) return;
        if(d.kind === 'story' && d.storyId === S.id){
          d.title = newTitle; d.sub = newSub; d.u = now; docUpdated = true;
          if(partKey === 'u:' + d.id){
            d.partTitle = newPartTitle; d.text = finalText;
            if(removedList.length && Array.isArray(d.items)){
              const rIds = new Set(removedList.map(x => x.id));
              d.items = d.items.filter(x => !rIds.has(x.id));
            }
          }
        } else if(d.kind === 'sub' && partKey === 'u:' + d.id){
          d.partTitle = newPartTitle; d.title = newPartTitle; d.text = finalText; d.u = now; docUpdated = true;
          if(removedList.length && Array.isArray(d.items)){
            const rIds = new Set(removedList.map(x => x.id));
            d.items = d.items.filter(x => !rIds.has(x.id));
          }
        }
      });
      if(docUpdated) dwWrite('dw_user_docs', USER_DOCS);

      // Cascade-delete any highlighted words removed from the text
      if(removedList.length){
        const rIds = new Set(removedList.map(x => x.id));
        S.items = S.items.filter(x => !rIds.has(x.id));
        let hlChanged = false;
        removedList.forEach(it => {
          REMOVED.add(it.id);
          const hlRec = READ_HLS.find(h => h && h.id === it.id);
          if(hlRec && !hlRec.del){ hlRec.del = true; hlRec.u = now; hlChanged = true; }
        });
        dwWrite('dw_removed', [...REMOVED]);
        if(hlChanged) dwWrite('dw_read_hl', READ_HLS);
        if(window.__cascadeRemoveItems) window.__cascadeRemoveItems(removedList);
      }

      isDirty = false;
      if(window.__finishCatalogUpdate) window.__finishCatalogUpdate();
      if(window.__showToast){
        window.__showToast(removedList.length
          ? `Saved “${newPartTitle}” and removed ${removedList.length} ${removedList.length===1?'flashcard':'flashcards'}.`
          : `Saved changes to “${newPartTitle}”.`);
      }
      renderTree();
      renderPane();
    };

    $('#esSaveBtn').onclick = () => {
      const newTitle = ($('#esStoryTitle').value || '').trim();
      const newSub = ($('#esStorySub').value || '').trim();
      const newPartTitle = ($('#esPartTitle').value || '').trim();
      const rawText = (textArea.value || '').trim();
      if(!newTitle || !newPartTitle || !rawText){
        if(window.__showToast) window.__showToast('Story title, part title, and text cannot be empty.');
        return;
      }
      const removedList = getRemovedItems(rawText);
      if(removedList.length > 0 && window.__openConfirmDialog){
        window.__openConfirmDialog({
          title: `Remove ${removedList.length} highlighted ${removedList.length===1?'word':'words'}?`,
          bodyHtml: `Saving your edits will remove the following ${removedList.length===1?'word':'words'} from this story and permanently delete ${removedList.length===1?'its flashcard':'their flashcards'} and mastery progress across the entire app:<div class="es-word-chips">${removedList.map(it => `<span class="es-word-chip">${esc(it.w)}</span>`).join('')}</div>`,
          okLabel: 'Save & Remove Words',
          onConfirm: () => commitSave(newTitle, newSub, newPartTitle, rawText, removedList)
        });
      } else {
        commitSave(newTitle, newSub, newPartTitle, rawText, removedList);
      }
    };
  };

  window.__openEditStories = (storyId, partIdx) => {
    const list = editableStories();
    if(storyId && SBY[storyId] && storyId !== 'mine'){
      curSid = storyId;
      curPartIdx = Math.max(0, Math.min(partIdx || 0, SBY[storyId].days.length - 1));
      viewMode = 'edit';
    } else if(list.length){
      curSid = list[0].id;
      curPartIdx = 0;
      viewMode = 'edit';
    } else {
      curSid = '';
      curPartIdx = 0;
      viewMode = 'new_story';
    }
    isDirty = false;
    modal.hidden = false;
    renderTree();
    renderPane();
  };

  window.__refreshEditStories = () => {
    if(modal.hidden) return;
    const list = editableStories();
    if(!SBY[curSid] || curSid === 'mine'){
      curSid = list[0] ? list[0].id : '';
      curPartIdx = 0;
    } else if(curPartIdx >= SBY[curSid].days.length){
      curPartIdx = Math.max(0, SBY[curSid].days.length - 1);
    }
    isDirty = false;
    renderTree();
    renderPane();
  };
})();


// UI-only Top Menu Collapse / Expand CTA (defaults to expanded)
(function initMenuCollapseCTA(){
  const hideBtn = $('#collapseMenuBtn'), showBtn = $('#expandMenuBtn');
  if(!hideBtn || !showBtn) return;
  const setCollapsed = (on) => {
    document.body.classList.toggle('ui-collapsed', !!on);
    showBtn.hidden = !on;
    hideBtn.setAttribute('aria-expanded', on ? 'false' : 'true');
  };
  hideBtn.onclick = () => setCollapsed(true);
  showBtn.onclick = () => setCollapsed(false);
  setCollapsed(false);
})();



/* streakManager.js — Isolated Daily Streak Module for VocabStories */
(function initStreakManager() {
  const DEFAULT_DB_URL = 'https://vocabstories-a46c2-default-rtdb.asia-southeast1.firebasedatabase.app';
  const CFG_KEY = 'dw_cloud_cfg';
  const OFF_KEY = 'dw_cloud_off';
  const ACTIVE_PROF_KEY = 'dw_active_profile';
  const MAX_FREEZES = 2;
  const CARD_GOAL = 10;
  const SYNC_DEBOUNCE_MS = 600;

  const syncTimers = new Map();
  const cloudSyncedProfiles = new Set();
  let activeProfileId = getActiveProfileId();

  // Pure local calendar YYYY-MM-DD helpers (never raw UTC / toISOString)
  function localYmd(d = new Date()) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function shiftLocalYmd(ymd, deltaDays) {
    const [y, m, d] = ymd.split('-').map(Number);
    return localYmd(new Date(y, m - 1, d + deltaDays));
  }

  function diffLocalDays(fromYmd, toYmd) {
    if (!fromYmd || !toYmd) return 0;
    const [y1, m1, d1] = fromYmd.split('-').map(Number);
    const [y2, m2, d2] = toYmd.split('-').map(Number);
    return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000);
  }

  function safeId(pid) {
    return String(pid || '').replace(/[^a-zA-Z0-9_-]/g, '');
  }

  function getActiveProfileId() {
    try {
      if (typeof ACTIVE_PROFILE_ID !== 'undefined' && ACTIVE_PROFILE_ID) {
        return safeId(ACTIVE_PROFILE_ID);
      }
      return '';
    } catch (e) {
      return '';
    }
  }

  function getStreakEndpoint(pid) {
    const uid = safeId(pid);
    if (!uid) return null;
    try {
      if (localStorage.getItem(OFF_KEY) === '1') return null;
      const raw = localStorage.getItem(CFG_KEY);
      const cfg = raw ? JSON.parse(raw) : { url: DEFAULT_DB_URL };
      const base = cfg && cfg.url ? String(cfg.url).trim().replace(/\/+$/, '') : DEFAULT_DB_URL;
      if (typeof window.getUserDbUrl === 'function') {
        return window.getUserDbUrl(uid, 'streak', base);
      }
      if (!base || !/^https:\/\//i.test(base)) return null;
      return `${base}/users/${uid}/streak.json`;
    } catch (e) {
      return `${DEFAULT_DB_URL}/users/${uid}/streak.json`;
    }
  }

  function storageKey(pid) { return `vocabstories_streak_${safeId(pid)}`; }

  function defaultState(today = localYmd()) {
    return {
      currentStreak: 0, longestStreak: 0, freezes: 1,
      lastCompletedDate: null, todayDate: today,
      cardsToday: 0, storiesToday: 0, completedToday: false, updated: 0,
      cardIdsToday: [], resetFor: null
    };
  }

  function readLocal(pid) {
    const today = localYmd();
    try {
      const raw = localStorage.getItem(storageKey(pid));
      if (!raw) return defaultState(today);
      const parsed = JSON.parse(raw);
      return { ...defaultState(today), ...(parsed && typeof parsed === 'object' ? parsed : {}) };
    } catch (e) { return defaultState(today); }
  }

  function writeLocal(pid, state) {
    try { localStorage.setItem(storageKey(pid), JSON.stringify(state)); } catch (e) {}
  }

  function notify(msg) {
    if (typeof window.__showToast === 'function') { window.__showToast(msg); return; }
    let el = document.getElementById('vsStreakToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'vsStreakToast';
      el.className = 'vs-streak-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._tm);
    el._tm = setTimeout(() => el.classList.remove('show'), 3200);
  }

  async function pushCloudNow(pid) {
    const ep = getStreakEndpoint(pid);
    if (!ep) return;
    try {
      // Never overwrite the cloud copy before it has been downloaded and merged (new device / cleared storage)
      const k0 = safeId(pid);
      if (!cloudSyncedProfiles.has(k0)) {
        await pullCloudStreak(k0);
        if (!cloudSyncedProfiles.has(k0)) return;   // cloud unreachable: keep local, try again on the next sync
      }
      const latest = readLocal(pid);
      const authEp = (typeof window.__withAuthToken === 'function') ? await window.__withAuthToken(ep, { silent: true }) : ep;
      const res = await fetch(authEp, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(latest),
        keepalive: true
      });
      if (!res.ok) {
        console.warn(`[StreakManager] Cloud sync failed for ${safeId(pid)}: HTTP ${res.status}`);
      }
    } catch (e) {
      console.warn(`[StreakManager] Cloud sync error for ${safeId(pid)}:`, e);
    }
  }

  function scheduleCloudSync(pid, immediate = false, delayMs = SYNC_DEBOUNCE_MS) {
    const ep = getStreakEndpoint(pid);
    if (!ep) return;
    const key = safeId(pid);
    clearTimeout(syncTimers.get(key));
    if (immediate) {
      syncTimers.delete(key);
      pushCloudNow(key);
      return;
    }
    syncTimers.set(key, setTimeout(() => {
      syncTimers.delete(key);
      pushCloudNow(key);
    }, delayMs));
  }

  function flushPendingSyncs() {
    for (const [key, timer] of syncTimers.entries()) {
      clearTimeout(timer);
      syncTimers.delete(key);
      pushCloudNow(key);
    }
  }

  // Merge cloud & local streak state without allowing empty/new-day local state to overwrite a valid cloud streak
  function mergeStreakStates(local, remote) {
    const today = localYmd();
    const l = { ...defaultState(today), ...(local || {}) };
    const r = { ...defaultState(today), ...(remote || {}) };

    const lDate = l.lastCompletedDate || '';
    const rDate = r.lastCompletedDate || '';
    // A reset on one device must not be undone by a stale copy of the old streak on another device
    const supersedes = (a, b) => !!(a.resetFor && b.lastCompletedDate && b.lastCompletedDate <= a.resetFor && (b.currentStreak || 0) > 0);
    let base;
    if (supersedes(r, l)) {
      base = { ...r };
    } else if (supersedes(l, r)) {
      base = { ...l };
    } else if (rDate > lDate) {
      base = { ...r };
    } else if (lDate > rDate) {
      base = { ...l };
    } else {
      // Same lastCompletedDate (or both null): prefer higher streak, then newer updated timestamp
      if ((r.currentStreak || 0) > (l.currentStreak || 0)) base = { ...r };
      else if ((l.currentStreak || 0) > (r.currentStreak || 0)) base = { ...l };
      else base = (Number(r.updated) || 0) > (Number(l.updated) || 0) ? { ...r } : { ...l };
    }

    // Preserve highest daily progress for today across devices
    const lIsToday = l.todayDate === today;
    const rIsToday = r.todayDate === today;
    base.todayDate = today;
    // Cards reviewed today are merged as a UNION of card ids, so 6 cards on the phone + 4 different on the laptop = 10
    const idsOf = (x, isToday) => (isToday && Array.isArray(x.cardIdsToday)) ? x.cardIdsToday.map(String) : [];
    const ids = Array.from(new Set([...idsOf(l, lIsToday), ...idsOf(r, rIsToday)]));
    base.cardIdsToday = ids.slice(-500);
    base.cardsToday = Math.max(ids.length, lIsToday ? (l.cardsToday || 0) : 0, rIsToday ? (r.cardsToday || 0) : 0);
    base.storiesToday = Math.max(lIsToday ? (l.storiesToday || 0) : 0, rIsToday ? (r.storiesToday || 0) : 0);
    base.completedToday = base.lastCompletedDate === today || (lIsToday && !!l.completedToday) || (rIsToday && !!r.completedToday);
    base.longestStreak = Math.max(l.longestStreak || 0, r.longestStreak || 0, base.currentStreak || 0);
    base.updated = Math.max(Number(l.updated) || 0, Number(r.updated) || 0);
    return base;
  }

  const pullInflight = new Map();
  let lastPullAt = 0;
  function pullCloudStreak(pid) {
    const key = safeId(pid);
    if (!key) return Promise.resolve();
    if (pullInflight.has(key)) return pullInflight.get(key);
    const p = pullCloudStreakImpl(key).finally(() => pullInflight.delete(key));
    pullInflight.set(key, p);
    return p;
  }

  const progressSig = (x) => JSON.stringify([x && x.currentStreak || 0, x && x.lastCompletedDate || null, x && x.freezes, x && x.cardsToday || 0, x && x.storiesToday || 0, x && x.resetFor || null]);

  async function pullCloudStreakImpl(key) {
    const ep = getStreakEndpoint(key);
    if (!ep) {
      cloudSyncedProfiles.add(key);
      return;
    }
    try {
      const authEp = (typeof window.__withAuthToken === 'function') ? await window.__withAuthToken(ep) : ep;
      const res = await fetch(authEp);
      if (!res.ok) {
        console.warn(`[StreakManager] Cloud pull failed for ${key}: HTTP ${res.status}`);
        return;
      }
      const remote = await res.json();
      cloudSyncedProfiles.add(key);
      lastPullAt = Date.now();
      let needPush = false;
      if (remote && typeof remote === 'object') {
        const local = readLocal(key);
        const merged = mergeStreakStates(local, remote);
        writeLocal(key, merged);
        needPush = progressSig(merged) !== progressSig(remote);   // this device knows something the cloud doesn't
      } else {
        const l0 = readLocal(key);
        needPush = !!(l0.lastCompletedDate || l0.cardsToday || l0.storiesToday);
      }
      // Now that cloud is merged, safely evaluate freezes/resets with cloud sync allowed
      const s = evaluate(key, key === activeProfileId, true);
      // Progress from several devices may together reach today's goal
      const today = localYmd();
      if (s.lastCompletedDate !== today && s.cardsToday >= CARD_GOAL) {
        completeDay(s, today, shiftLocalYmd(today, -1), key === activeProfileId);
        s.updated = Date.now();
        writeLocal(key, s);
        scheduleCloudSync(key, true);
        needPush = false;
      }
      if (needPush) scheduleCloudSync(key, false);
      renderAll();
    } catch (e) {
      console.warn(`[StreakManager] Cloud pull error for ${key}:`, e);
    }
  }

  // Marks today's goal as done and advances the streak (+ bonus freeze every 7 days)
  function completeDay(s, today, yesterday, announce) {
    s.completedToday = true;
    if (s.lastCompletedDate !== today) {
      s.currentStreak = (s.lastCompletedDate === yesterday) ? (s.currentStreak || 0) + 1 : 1;
      s.lastCompletedDate = today;
    }
    s.longestStreak = Math.max(s.longestStreak || 0, s.currentStreak);
    if (s.currentStreak % 7 === 0 && (s.freezes || 0) < MAX_FREEZES) {
      s.freezes = Math.min(MAX_FREEZES, (s.freezes || 0) + 1);
      if (announce) notify(`🔥 ${s.currentStreak}-day streak! 7-day milestone: +1 Streak Freeze (${s.freezes}/${MAX_FREEZES}).`);
    } else if (announce) {
      notify(`🔥 ${s.currentStreak}-day streak! Daily goal completed.`);
    }
  }

  // Lazy evaluation: never resets a valid yesterday streak on a new day, and never wipes cloud before initial cloud pull
  function evaluate(pid, allowToast = true, allowDestructiveSync = false) {
    const key = safeId(pid);
    const today = localYmd();
    const s = readLocal(key);
    let dirtyLocal = false, meaningfulChange = false, shouldSync = false, eventType = 'evaluated';

    // Roll over daily counters ONLY when todayDate !== today (never touches currentStreak!)
    if (s.todayDate !== today) {
      s.todayDate = today;
      s.cardsToday = 0;
      s.cardIdsToday = [];
      s.storiesToday = 0;
      s.completedToday = s.lastCompletedDate === today;
      dirtyLocal = true;
    }

    if (s.lastCompletedDate && s.currentStreak > 0) {
      const gap = diffLocalDays(s.lastCompletedDate, today);
      if (gap === 0) {
        if (!s.completedToday) { s.completedToday = true; dirtyLocal = true; }
      } else if (gap === 1) {
        // Completed yesterday: streak is alive! Keep currentStreak intact and wait for today's activity.
        if (s.completedToday) { s.completedToday = false; dirtyLocal = true; }
      } else if (gap > 1 && (allowDestructiveSync || cloudSyncedProfiles.has(key))) {
        const missedDays = gap - 1;
        if ((s.freezes || 0) >= missedDays) {
          s.freezes -= missedDays;
          s.lastCompletedDate = shiftLocalYmd(today, -1);
          s.completedToday = false;
          dirtyLocal = true;
          meaningfulChange = true;
          shouldSync = true;
          eventType = 'freeze-used';
          if (allowToast && key === activeProfileId) {
            notify(`❄️ Streak Freeze used! Protected your ${s.currentStreak}-day streak (${s.freezes}/${MAX_FREEZES} left).`);
          }
        } else {
          s.resetFor = s.lastCompletedDate;   // tombstone: lets other devices know this old streak was already reset
          s.currentStreak = 0;
          s.lastCompletedDate = null;
          s.completedToday = false;
          dirtyLocal = true;
          meaningfulChange = true;
          shouldSync = true;
          eventType = 'reset';
        }
      }
    }

    if (dirtyLocal) {
      // Only bump updated timestamp on meaningful state changes, NOT on routine new-day rollover
      if (meaningfulChange) s.updated = Date.now();
      writeLocal(key, s);
    }
    if (shouldSync) scheduleCloudSync(key, true);

    window.dispatchEvent(new CustomEvent('streak:updated', {
      detail: { profileId: key, state: s, eventType }
    }));
    return s;
  }

  function recordActivity(detail = {}) {
    const pid = safeId(detail.profileId || activeProfileId);
    const type = detail.type;
    if (type !== 'flashcard') return;   // streak = learning CARD_GOAL different flashcards per day

    const s = evaluate(pid, true, true);
    const today = localYmd();
    const yesterday = shiftLocalYmd(today, -1);
    const wasCompleted = s.lastCompletedDate === today || !!s.completedToday;

    if (type === 'flashcard') {
      // Each card counts ONCE per day (repeating "Still learning" on the same card no longer adds up)
      const cid = (detail.cardId !== undefined && detail.cardId !== null) ? String(detail.cardId) : null;
      if (cid !== null) {
        if (!Array.isArray(s.cardIdsToday)) s.cardIdsToday = [];
        if (s.cardIdsToday.includes(cid)) return;
        s.cardIdsToday.push(cid);
        if (s.cardIdsToday.length > 500) s.cardIdsToday = s.cardIdsToday.slice(-500);
      }
      s.cardsToday = (s.cardsToday || 0) + 1;
    }

    let shouldSync = false;
    let syncImmediate = false;
    let eventType = 'progress';

    const goalMet = s.cardsToday >= CARD_GOAL;
    // Brand-new device / cleared storage: this device has no streak history yet, so counting from 1 now would
    // beat the real cloud streak. Keep today's progress, download the cloud streak first, then complete the day.
    const needCloudFirst = !cloudSyncedProfiles.has(pid) && !!getStreakEndpoint(pid) && !s.lastCompletedDate && !(s.currentStreak > 0);
    if (!wasCompleted && goalMet && needCloudFirst) {
      pullCloudStreak(pid);
    } else if (!wasCompleted && goalMet) {
      completeDay(s, today, yesterday, true);
      shouldSync = true;
      syncImmediate = true;
      eventType = 'incremented';
    }

    s.updated = Date.now();
    writeLocal(pid, s);
    if (shouldSync) scheduleCloudSync(pid, syncImmediate);
    else if (type === 'flashcard') scheduleCloudSync(pid, false, 15000);   // share card progress with other devices (batched)

    renderAll();
    window.dispatchEvent(new CustomEvent('streak:updated', {
      detail: { profileId: pid, state: s, eventType }
    }));
  }

  // Compute safe display state from local calendar date rules without mutating storage
  function getDisplayState(s) {
    const today = localYmd();
    const isToday = s.todayDate === today;
    const completedToday = s.lastCompletedDate === today || (isToday && !!s.completedToday);
    const cardsToday = isToday ? (s.cardsToday || 0) : 0;
    const gap = s.lastCompletedDate ? diffLocalDays(s.lastCompletedDate, today) : 999;
    const streakAlive = (s.currentStreak || 0) > 0 && (gap <= 1 || (gap > 1 && (s.freezes || 0) >= gap - 1));
    const currentStreak = streakAlive ? (s.currentStreak || 0) : 0;
    return { currentStreak, completedToday, cardsToday, freezes: s.freezes ?? 1 };
  }

  function renderHeader() {
    const statsEl = document.querySelector('.header-stats');
    if (!statsEl) return;
    const raw = readLocal(activeProfileId);
    const d = getDisplayState(raw);
    let badge = document.getElementById('vsHeaderStreak');
    if (!badge) {
      badge = document.createElement('span');
      badge.id = 'vsHeaderStreak';
      badge.className = 'vs-streak-hdr';
      statsEl.prepend(badge);
    }
    const progressText = d.completedToday
      ? '✓ Today'
      : `${Math.min(d.cardsToday, CARD_GOAL)}/${CARD_GOAL} cards`;
    badge.classList.toggle('done', !!d.completedToday);
    badge.title = `Current streak: ${d.currentStreak} day(s) · Streak Freezes: ${d.freezes}/${MAX_FREEZES}`;
    badge.innerHTML = `<span class="vs-flame">🔥</span> <b>${d.currentStreak}</b> <span class="vs-sep">|</span> <span class="vs-prog">${progressText}</span>`;
  }

  function renderProfileBadges() {
    const cards = document.querySelectorAll('#profileGrid .prof-card[data-pid]');
    cards.forEach(card => {
      const pid = card.getAttribute('data-pid');
      if (!pid) return;
      const d = getDisplayState(readLocal(pid));
      let tag = card.querySelector('.vs-prof-streak');
      if (!tag) {
        tag = document.createElement('span');
        tag.className = 'vs-prof-streak';
        card.appendChild(tag);
      }
      tag.classList.toggle('done', !!d.completedToday);
      tag.classList.toggle('pending', !d.completedToday);
      tag.textContent = `🔥 ${d.currentStreak} ${d.currentStreak === 1 ? 'day' : 'days'}`;
    });
  }

  function renderAll() { renderHeader(); renderProfileBadges(); }

  window.addEventListener('vocab:activity', e => recordActivity(e.detail || {}));
  window.addEventListener('vocab:profile-changed', e => {
    const pid = safeId((e.detail && e.detail.profileId) || getActiveProfileId());
    if (!pid) return;
    activeProfileId = pid;
    evaluate(pid, false, false);
    renderAll();
    pullCloudStreak(pid);
  });
  window.addEventListener('vocab:auth-signout', () => {
    flushPendingSyncs();
    cloudSyncedProfiles.clear();
    activeProfileId = '';
  });
  window.addEventListener('pagehide', flushPendingSyncs);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flushPendingSyncs();
    else if (activeProfileId && Date.now() - lastPullAt > 300000) pullCloudStreak(activeProfileId);
  });

  function boot() {
    activeProfileId = getActiveProfileId();
    if (!activeProfileId) return;
    evaluate(activeProfileId, false, false);
    renderAll();
    pullCloudStreak(activeProfileId);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();


(function initAiSummaryModule() {
  'use strict';

  const STORAGE_PREFIX = 'vocabstories_ai_summary_';
  const GEMINI_KEY_LS = 'vocabstories_gemini_api_key';
  const GEMINI_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent';
  const SOFT_WARN_LIMIT = 15;

  let activeTab = 'full'; // 'full' | 'summary'
  let lastScopeKey = '';
  let lastProfileId = '';
  let isGenerating = false;
  let lastError = '';
  let inFlightCtrl = null;
  let popEl = null;
  let popAnchor = null;
  let popPinned = false;
  let popHideTimer = null;

  const safeProfileId = (pid) =>
    String(pid || (typeof ACTIVE_PROFILE_ID !== 'undefined' ? ACTIVE_PROFILE_ID : 'hue_nguyen'))
      .replace(/[^a-zA-Z0-9_-]/g, '') || 'hue_nguyen';

  const normKey = (s) =>
    String(s || '')
      .toLowerCase()
      .replace(/[\u200B-\u200D\uFEFF\u00AD]/g, '')
      .replace(/\s*\(.*?\)\s*/g, ' ')
      .replace(/[’‘]/g, "'")
      .replace(/[“”]/g, '"')
      .replace(/[\u2010-\u2015]/g, '-')
      .replace(/^[.,;:!?"'()\[\]]+|[.,;:!?"'()\[\]]+$/g, '')
      .replace(/\s+/g, ' ')
      .trim();

  const escHtml = (s) =>
    String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const escAttr = (s) => escHtml(s).replace(/'/g, '&#39;');

  const getStoreKey = (pid) => STORAGE_PREFIX + safeProfileId(pid);

  const readStore = (pid) => {
    try {
      const raw = localStorage.getItem(getStoreKey(pid));
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch (e) {
      return {};
    }
  };

  const writeStore = (pid, data) => {
    try {
      localStorage.setItem(getStoreKey(pid), JSON.stringify(data || {}));
    } catch (e) {}
  };

  const getCachedSummary = (pid, scopeKey) => {
    const all = readStore(pid);
    const entry = all[scopeKey];
    return entry && typeof entry.summary === 'string' && entry.summary.trim() ? entry : null;
  };

  const saveCachedSummary = (pid, scopeKey, entry) => {
    const all = readStore(pid);
    all[scopeKey] = entry;
    writeStore(pid, all);
  };

  const getGeminiKey = () => {
    try { return (localStorage.getItem(GEMINI_KEY_LS) || '').trim(); } catch (e) { return ''; }
  };

  const setGeminiKey = (k) => {
    const clean = String(k || '').trim();
    try {
      if (clean) localStorage.setItem(GEMINI_KEY_LS, clean);
      else localStorage.removeItem(GEMINI_KEY_LS);
    } catch (e) {}
  };

  const clearGeminiKey = () => {
    try { localStorage.removeItem(GEMINI_KEY_LS); } catch (e) {}
  };

  const sanitizeError = (msg, apiKey) => {
    let out = String(msg || 'Could not generate AI Summary right now.');
    if (apiKey) {
      out = out.split(apiKey).join('[REDACTED]');
      out = out.split(encodeURIComponent(apiKey)).join('[REDACTED]');
    }
    out = out.replace(/([?&]key=)[^&\s"']+/gi, '$1[REDACTED]');
    return out;
  };

  let keyModalEl = null;
  const closeKeyModal = () => {
    if (keyModalEl) keyModalEl.hidden = true;
  };

  const openKeyModal = (onSaved) => {
    if (typeof window.isAdminUser === 'function' && !window.isAdminUser()) return;
    if (!keyModalEl) {
      keyModalEl = document.createElement('div');
      keyModalEl.className = 'aisum-modal-backdrop';
      keyModalEl.id = 'aisumKeyModal';
      keyModalEl.setAttribute('role', 'dialog');
      keyModalEl.setAttribute('aria-modal', 'true');
      keyModalEl.setAttribute('aria-label', 'Gemini API Key Settings');
      keyModalEl.hidden = true;
      keyModalEl.addEventListener('click', (e) => {
        if (e.target === keyModalEl) closeKeyModal();
      });
      document.body.appendChild(keyModalEl);
    }
    const hasKey = !!getGeminiKey();
    keyModalEl.innerHTML =
      `<div class="aisum-modal">` +
        `<div class="aisum-modal-head">` +
          `<h3>⚙️ API Key Settings</h3>` +
          `<button type="button" class="aisum-modal-close" id="aisumModalClose" aria-label="Close">×</button>` +
        `</div>` +
        `<p class="aisum-modal-note">Your Gemini API key is stored strictly in this browser's local storage and is never saved or synced to Firebase.</p>` +
        `<div class="aisum-modal-status" id="aisumModalStatus">${hasKey ? '✓ API key is saved locally in this browser.' : 'No API key saved yet.'}</div>` +
        `<input type="password" class="aisum-modal-input" id="aisumModalKeyIn" placeholder="${hasKey ? '•••••••• (enter a new key to replace)' : 'Paste your Gemini API key…'}" autocomplete="new-password" spellcheck="false">` +
        `<div class="aisum-modal-actions">` +
          `<button type="button" class="aisum-btn-danger" id="aisumModalClear"${hasKey ? '' : ' disabled'}>Clear Key</button>` +
          `<button type="button" class="aisum-gen-btn" id="aisumModalSave">Save</button>` +
        `</div>` +
      `</div>`;
    keyModalEl.hidden = false;

    const closeBtn = keyModalEl.querySelector('#aisumModalClose');
    const inp = keyModalEl.querySelector('#aisumModalKeyIn');
    const saveBtn = keyModalEl.querySelector('#aisumModalSave');
    const clearBtn = keyModalEl.querySelector('#aisumModalClear');

    if (closeBtn) closeBtn.onclick = () => closeKeyModal();
    if (saveBtn && inp) {
      saveBtn.onclick = () => {
        const val = inp.value.trim();
        if (!val) { inp.focus(); return; }
        setGeminiKey(val);
        inp.value = '';
        lastError = '';
        closeKeyModal();
        if (typeof onSaved === 'function') onSaved();
      };
      inp.onkeydown = (e) => {
        e.stopPropagation();
        if (e.key === 'Enter') { e.preventDefault(); saveBtn.click(); }
        else if (e.key === 'Escape') { e.preventDefault(); closeKeyModal(); }
      };
    }
    if (clearBtn) {
      clearBtn.onclick = () => {
        clearGeminiKey();
        if (inp) inp.value = '';
        closeKeyModal();
        if (typeof onSaved === 'function') onSaved();
      };
    }
    if (inp) setTimeout(() => inp.focus(), 20);
  };

  // Strictly read-only snapshot of current story text and highlighted words
  const getReadContext = () => {
    if (typeof SBY === 'undefined' || typeof readStory === 'undefined') return null;
    const pid = safeProfileId();
    const selEl = document.getElementById('scopeSel');
    const v = selEl ? String(selEl.value || '') : '';
    let sid = v.includes(':') ? v.split(':')[0] : readStory;
    if (!SBY[sid]) sid = readStory;
    const S = SBY[sid];
    if (!S) return null;

    const partRaw = v.includes(':') ? v.split(':')[1] : 'all';
    const dayF = partRaw && partRaw !== 'all' && !isNaN(+partRaw) ? +partRaw : null;
    const scopeKey = dayF ? `${sid}:${dayF}` : String(sid);
    const removedSet = typeof REMOVED !== 'undefined' ? REMOVED : new Set();

    const seen = new Set();
    const words = [];
    const rawItems = Array.isArray(S.items) ? S.items : [];
    for (let idx = 0; idx < rawItems.length; idx++) {
      const x = rawItems[idx];
      if (!x || removedSet.has(x.id)) continue;
      if (dayF && Number(x.day) !== dayF) continue;
      const wText = String(x.w || '').trim();
      const k = normKey(wText);
      if (!wText || !k || seen.has(k)) continue;
      seen.add(k);
      words.push({
        id: x.id,
        w: wText,
        ans: String(x.ans || wText).trim(),
        p: String(x.p || '').trim(),
        ipa: String(x.ipa || '').trim(),
        vi: String(x.vi || '').trim(),
        m: String(x.m || '').trim()
      });
    }

    let storyText = '';
    if (S.list) {
      storyText = words.map(x => `${x.w}: ${x.m || x.vi || ''}`).join('\n');
    } else if (Array.isArray(S.text)) {
      const parts = dayF ? [S.text[dayF - 1] || ''] : S.text.slice();
      storyText = parts
        .map(t => String(t || '').replace(/\*\*/g, '').trim())
        .filter(Boolean)
        .join('\n\n');
    }

    const partLabel = dayF && Array.isArray(S.days) && S.days[dayF - 1]
      ? `${S.title} · ${S.days[dayF - 1]}`
      : String(S.title || 'Story');

    return {
      profileId: pid,
      storyId: sid,
      dayF,
      scopeKey,
      title: String(S.title || 'Story'),
      partLabel,
      storyText,
      words
    };
  };

  const hasHighlightsChanged = (cached, words) => {
    if (!cached || !Array.isArray(cached.wordsSnapshot)) return false;
    const snapKeys = [...new Set(cached.wordsSnapshot.map(normKey).filter(Boolean))].sort();
    const curKeys = [...new Set(words.map(x => normKey(x.w)).filter(Boolean))].sort();
    if (snapKeys.length !== curKeys.length) return true;
    for (let i = 0; i < snapKeys.length; i++) {
      if (snapKeys[i] !== curKeys[i]) return true;
    }
    return false;
  };

  // Dedicated, isolated parser for **word** markers inside AI Summary ONLY
  const renderSummaryHTML = (summaryText) => {
    const clean = String(summaryText || '').replace(/\r\n/g, '\n').trim();
    if (!clean) return '';
    const paras = clean.split(/\n{2,}/).map(p => p.trim()).filter(Boolean);
    return paras.map(p => {
      const escaped = escHtml(p).replace(/\n/g, '<br>');
      const withHl = escaped.replace(/\*\*([^*\n]+?)\*\*/g, (_, inner) => {
        const display = inner.trim();
        if (!display) return '';
        return `<button type="button" class="aisum-hl" data-aisum-word="${escAttr(display)}">${display}</button>`;
      });
      return `<p>${withHl}</p>`;
    }).join('');
  };

  // Strictly read-only lookup of saved Vietnamese meaning & pronunciation
  const lookupSavedWordInfo = (rawWord, ctx) => {
    const targetKey = normKey(rawWord);
    const matchList = (list) => {
      if (!Array.isArray(list)) return null;
      let hit = list.find(x => normKey(x.w) === targetKey || normKey(x.ans) === targetKey);
      if (hit) return hit;
      // Soft inflection fallback (e.g. plural/past tense in natural summary)
      hit = list.find(x => {
        const kw = normKey(x.w);
        return kw && targetKey && (targetKey.startsWith(kw) || kw.startsWith(targetKey)) && Math.abs(targetKey.length - kw.length) <= 3;
      });
      return hit || null;
    };

    const item = matchList(ctx ? ctx.words : []) || matchList(typeof ITEMS !== 'undefined' ? ITEMS : []);
    if (!item) {
      return {
        word: rawWord,
        pron: '',
        vi: 'No saved Vietnamese meaning found for this word.'
      };
    }
    const effectiveVi = typeof getEffectiveMeaning === 'function'
      ? getEffectiveMeaning(item.w, item.vi)
      : (item.vi || '');
    const pron = [item.p, item.ipa].filter(Boolean).join(' · ');
    return {
      word: item.w || rawWord,
      pron,
      vi: String(effectiveVi || '').trim() || 'No Vietnamese meaning saved yet.'
    };
  };

  // Lightweight read-only popover
  const ensurePop = () => {
    if (!popEl) {
      popEl = document.createElement('div');
      popEl.className = 'aisum-pop';
      popEl.id = 'aisumPopover';
      popEl.setAttribute('role', 'tooltip');
      popEl.hidden = true;
      popEl.addEventListener('mouseenter', () => { if (popHideTimer) { clearTimeout(popHideTimer); popHideTimer = null; } });
      popEl.addEventListener('mouseleave', () => { if (!popPinned) scheduleHidePop(120); });
      document.body.appendChild(popEl);
    }
    return popEl;
  };

  const hidePop = () => {
    if (popHideTimer) { clearTimeout(popHideTimer); popHideTimer = null; }
    if (popAnchor) { popAnchor.classList.remove('is-open'); popAnchor = null; }
    popPinned = false;
    if (popEl) popEl.hidden = true;
  };

  const scheduleHidePop = (ms = 140) => {
    if (popHideTimer) clearTimeout(popHideTimer);
    popHideTimer = setTimeout(() => { if (!popPinned) hidePop(); }, ms);
  };

  const showPop = (btn, ctx, pin) => {
    if (popHideTimer) { clearTimeout(popHideTimer); popHideTimer = null; }
    const pop = ensurePop();
    const rawWord = btn.getAttribute('data-aisum-word') || btn.textContent || '';
    const info = lookupSavedWordInfo(rawWord, ctx);

    if (popAnchor && popAnchor !== btn) popAnchor.classList.remove('is-open');
    popAnchor = btn;
    popPinned = !!pin;
    btn.classList.add('is-open');

    pop.innerHTML =
      `<div class="aisum-pop-word">${escHtml(info.word)}</div>` +
      (info.pron ? `<div class="aisum-pop-pron">${escHtml(info.pron)}</div>` : '') +
      `<div class="aisum-pop-vi">${escHtml(info.vi)}</div>`;
    pop.hidden = false;

    const r = btn.getBoundingClientRect();
    const pw = pop.offsetWidth || 240;
    const ph = pop.offsetHeight || 76;
    const margin = 10;
    let left = r.left + (r.width - pw) / 2;
    left = Math.max(margin, Math.min(left, window.innerWidth - pw - margin));
    let top = r.top - ph - 8;
    if (top < margin) top = Math.min(window.innerHeight - ph - margin, r.bottom + 8);
    pop.style.left = Math.round(left) + 'px';
    pop.style.top = Math.round(top) + 'px';
  };

  document.addEventListener('click', (e) => {
    if (!popEl || popEl.hidden) return;
    if (e.target && e.target.closest && (e.target.closest('.aisum-pop') || e.target.closest('.aisum-hl'))) return;
    hidePop();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (keyModalEl && !keyModalEl.hidden) closeKeyModal();
      else if (popEl && !popEl.hidden) hidePop();
    }
  });

  window.addEventListener('scroll', () => {
    if (popEl && !popEl.hidden && !popPinned) hidePop();
  }, { passive: true });

  // Gemini API call (isolated, read-only inputs)
  const callGeminiSummary = async (ctx, apiKey) => {
    if (inFlightCtrl) { try { inFlightCtrl.abort(); } catch (e) {} }
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    inFlightCtrl = ctrl;
    const timeoutId = ctrl ? setTimeout(() => ctrl.abort(), 28000) : null;

    const wordList = ctx.words.map(x => x.w);
    const trimmedStory = ctx.storyText.slice(0, 14000);
    const prompt = [
      'You are an English learning assistant. Write a concise, natural, and meaningful summary (sub-story) of the following story so the reader can review quickly without rereading the full text.',
      '',
      'STRICT RULES:',
      `1. You MUST include 100% of these ${wordList.length} highlighted vocabulary words/phrases naturally in the summary: ${wordList.map(w => `"${w}"`).join(', ')}.`,
      '2. Wrap EVERY included highlighted word/phrase in double asterisks, like **word** (or **multi-word phrase**), so it can be parsed safely.',
      '3. Do NOT use double asterisks (**) for any other text, headings, or emphasis.',
      '4. Write 1 to 3 smooth, cohesive English paragraphs only. Do not include a title, bullet list, or introductory/closing remarks.',
      '',
      `Story title: ${ctx.partLabel}`,
      'Story text:',
      trimmedStory
    ].join('\n');

    try {
      const resp = await fetch(`${GEMINI_ENDPOINT}?key=${encodeURIComponent(apiKey)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.45 }
        }),
        signal: ctrl ? ctrl.signal : undefined
      });
      if (!resp.ok) {
        let detail = `HTTP ${resp.status}`;
        try {
          const errJson = await resp.json();
          if (errJson && errJson.error && errJson.error.message) detail = errJson.error.message;
        } catch (e) {}
        throw new Error(sanitizeError(`Gemini API error: ${detail}`, apiKey));
      }
      const data = await resp.json();
      const text = data && data.candidates && data.candidates[0] &&
        data.candidates[0].content && data.candidates[0].content.parts &&
        data.candidates[0].content.parts.map(p => p && p.text || '').join('').trim();
      if (!text) throw new Error('Gemini returned an empty summary. Please try again.');
      return text;
    } catch (err) {
      if (err && err.name === 'AbortError') {
        throw new Error('Request timed out or was cancelled. Please try again.');
      }
      throw new Error(sanitizeError(err && err.message ? err.message : 'Network error while calling Gemini API.', apiKey));
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
      if (inFlightCtrl === ctrl) inFlightCtrl = null;
    }
  };

  // Render the isolated AI Summary panel content
  const renderPanel = (panelEl) => {
    if (!panelEl) return;
    hidePop();
    const ctx = getReadContext();
    if (!ctx) return;

    const count = ctx.words.length;
    const cached = getCachedSummary(ctx.profileId, ctx.scopeKey);
    const stale = cached ? hasHighlightsChanged(cached, ctx.words) : false;
    const zeroDisabled = count === 0;
    const disabledTip = 'Highlight at least 1 word to summarize';
    const btnLabel = cached ? '↻ Regenerate Summary' : '✨ Generate Summary';
    const btnClass = cached ? 'aisum-gen-btn aisum-subtle' : 'aisum-gen-btn';

    const warnHTML = count > SOFT_WARN_LIMIT
      ? `<div class="aisum-warn" role="status">⚠️ You have highlighted over ${SOFT_WARN_LIMIT} words (${count} words). The summary may be longer or less natural, but you can still generate it.</div>`
      : '';

    const staleHTML = cached && stale && !isGenerating
      ? `<div class="aisum-stale" role="status"><span>Highlights in Full Story changed since this summary was created.</span><button type="button" class="aisum-gen-btn aisum-subtle" data-aisum-gen="1" ${zeroDisabled ? `disabled title="${escAttr(disabledTip)}"` : ''}>↻ Regenerate Summary</button></div>`
      : '';

    const hasSavedKey = !!getGeminiKey();
    const missingKey = lastError && /API key/i.test(lastError);
    const errHTML = lastError
      ? `<div class="aisum-err" role="alert"><div>${escHtml(lastError)}</div>${missingKey ? `<div class="aisum-keybox"><button type="button" class="aisum-gen-btn aisum-subtle" id="aisumOpenKeyFromErr">⚙️ Open API Key Settings</button></div>` : ''}</div>`
      : '';

    let bodyHTML = '';
    if (isGenerating) {
      bodyHTML = `<div class="aisum-loading" role="status"><span class="aisum-spin" aria-hidden="true"></span><span>Generating AI Summary with all ${count} highlighted ${count === 1 ? 'word' : 'words'}…</span></div>`;
    } else if (cached) {
      const snapCount = Array.isArray(cached.wordsSnapshot) ? cached.wordsSnapshot.length : count;
      const dt = cached.updatedAt ? new Date(cached.updatedAt).toLocaleString() : '';
      bodyHTML =
        `<div class="aisum-body" id="aisumBody">${renderSummaryHTML(cached.summary)}</div>` +
        `<div class="aisum-foot"><span>Hover or tap any teal highlight to view its saved pronunciation &amp; Vietnamese meaning (read-only).</span><span>${snapCount} ${snapCount === 1 ? 'word' : 'words'}${dt ? ' · Saved ' + escHtml(dt) : ''}</span></div>`;
    } else if (zeroDisabled) {
      bodyHTML = `<div class="aisum-empty">No highlighted words in this story yet.<br>Switch to <b>Full Story</b> and highlight at least 1 word to generate an AI Summary.</div>`;
    } else {
      bodyHTML = `<div class="aisum-empty">Click <b>✨ Generate Summary</b> to create a short, natural sub-story containing all <b>${count}</b> highlighted ${count === 1 ? 'word' : 'words'} for quick review.</div>`;
    }

    panelEl.innerHTML =
      `<div class="aisum-head">` +
        `<div>` +
          `<h2 class="aisum-title">✨ AI Summary</h2>` +
          `<p class="aisum-sub">${escHtml(ctx.partLabel)} · ${count} highlighted ${count === 1 ? 'word' : 'words'}</p>` +
        `</div>` +
        `<span class="aisum-btn-wrap"${zeroDisabled ? ` title="${escAttr(disabledTip)}"` : ''}>` +
          `<button type="button" class="aisum-gear-btn${hasSavedKey ? ' has-key' : ''}" id="aisumKeySettingsBtn" title="API Key Settings" aria-label="API Key Settings">⚙️</button>` +
          `<button type="button" class="${btnClass}" id="aisumGenBtn" data-aisum-gen="1" ${(zeroDisabled || isGenerating) ? 'disabled' : ''}${zeroDisabled ? ` title="${escAttr(disabledTip)}"` : ''}>${isGenerating ? 'Generating…' : btnLabel}</button>` +
        `</span>` +
      `</div>` +
      warnHTML +
      staleHTML +
      errHTML +
      bodyHTML;

    const triggerGenerate = async () => {
      if (isGenerating) return;
      const freshCtx = getReadContext();
      if (!freshCtx || freshCtx.words.length === 0) return;
      const key = getGeminiKey();
      if (!key) {
        lastError = 'No Gemini API key configured yet. Click the ⚙️ API Key Settings button to save your key locally in this browser.';
        renderPanel(panelEl);
        return;
      }
      isGenerating = true;
      lastError = '';
      renderPanel(panelEl);
      const startPid = freshCtx.profileId;
      const startScope = freshCtx.scopeKey;
      try {
        const summary = await callGeminiSummary(freshCtx, key);
        // Guard against profile switch during async request
        if (safeProfileId() !== startPid) return;
        saveCachedSummary(startPid, startScope, {
          storyId: freshCtx.storyId,
          scopeKey: startScope,
          summary,
          wordsSnapshot: freshCtx.words.map(x => x.w),
          updatedAt: Date.now()
        });
        isGenerating = false;
        lastError = '';
        updateTabBadge();
        renderPanel(panelEl);
      } catch (err) {
        if (safeProfileId() !== startPid) return;
        isGenerating = false;
        lastError = (err && err.message) ? err.message : 'Could not generate AI Summary right now.';
        renderPanel(panelEl);
      }
    };

    panelEl.querySelectorAll('[data-aisum-gen]').forEach(b => {
      b.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        triggerGenerate();
      });
    });

    const gearBtn = panelEl.querySelector('#aisumKeySettingsBtn');
    if (gearBtn) {
      gearBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openKeyModal(() => renderPanel(panelEl));
      });
    }
    const errKeyBtn = panelEl.querySelector('#aisumOpenKeyFromErr');
    if (errKeyBtn) {
      errKeyBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openKeyModal(() => renderPanel(panelEl));
      });
    }

    // Wire strictly read-only highlight hover & click popovers inside #aisumBody
    const bodyEl = panelEl.querySelector('#aisumBody');
    if (bodyEl) {
      bodyEl.querySelectorAll('.aisum-hl').forEach(hlBtn => {
        hlBtn.addEventListener('mouseenter', () => {
          if (!popPinned) showPop(hlBtn, ctx, false);
        });
        hlBtn.addEventListener('mouseleave', () => {
          if (!popPinned) scheduleHidePop(140);
        });
        hlBtn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          if (popPinned && popAnchor === hlBtn && popEl && !popEl.hidden) {
            hidePop();
          } else {
            showPop(hlBtn, ctx, true);
          }
        });
      });
    }
  };

  const updateTabBadge = () => {
    const badge = document.getElementById('aisumTabBadge');
    if (!badge) return;
    const ctx = getReadContext();
    if (!ctx) return;
    const cached = getCachedSummary(ctx.profileId, ctx.scopeKey);
    badge.textContent = cached ? 'Saved' : String(ctx.words.length);
  };

  const applyViewMode = (studioEl) => {
    if (!studioEl) return;
    const storyEl = studioEl.querySelector('.read-main > article.story');
    const panelEl = studioEl.querySelector('#aisumPanel');
    const fullBtn = studioEl.querySelector('[data-aisum-tab="full"]');
    const sumBtn = studioEl.querySelector('[data-aisum-tab="summary"]');
    if (!storyEl || !panelEl) return;

    const showSum = activeTab === 'summary';
    storyEl.hidden = showSum;
    panelEl.hidden = !showSum;
    if (fullBtn) {
      fullBtn.classList.toggle('is-active', !showSum);
      fullBtn.setAttribute('aria-selected', !showSum ? 'true' : 'false');
    }
    if (sumBtn) {
      sumBtn.classList.toggle('is-active', showSum);
      sumBtn.setAttribute('aria-selected', showSum ? 'true' : 'false');
    }
    if (showSum) {
      renderPanel(panelEl);
    } else {
      hidePop();
    }
  };

  const mountIfReadView = () => {
    const studio = document.querySelector('#panel .read-studio');
    if (!studio) {
      hidePop();
      return;
    }
    if (studio.getAttribute('data-aisum-mounted') === '1') return;

    const readMain = studio.querySelector('.read-main');
    const storyEl = readMain && readMain.querySelector(':scope > article.story');
    if (!readMain || !storyEl) return;

    const ctx = getReadContext();
    if (!ctx) return;

    // Reset to Full Story when switching profile or switching to a different story/part
    if (ctx.profileId !== lastProfileId || ctx.scopeKey !== lastScopeKey) {
      activeTab = 'full';
      lastError = '';
      isGenerating = false;
      lastProfileId = ctx.profileId;
      lastScopeKey = ctx.scopeKey;
    }

    studio.setAttribute('data-aisum-mounted', '1');

    const cached = getCachedSummary(ctx.profileId, ctx.scopeKey);
    const tabs = document.createElement('div');
    tabs.className = 'aisum-tabs';
    tabs.setAttribute('role', 'tablist');
    tabs.setAttribute('aria-label', 'Read view mode');
    tabs.innerHTML =
      `<button type="button" class="aisum-tab is-active" role="tab" aria-selected="true" data-aisum-tab="full">📖 Full Story</button>` +
      `<button type="button" class="aisum-tab" role="tab" aria-selected="false" data-aisum-tab="summary">✨ AI Summary <span class="aisum-tab-badge" id="aisumTabBadge">${cached ? 'Saved' : ctx.words.length}</span></button>`;

    const panelEl = document.createElement('section');
    panelEl.className = 'card aisum-panel';
    panelEl.id = 'aisumPanel';
    panelEl.setAttribute('aria-label', 'AI Summary');
    panelEl.hidden = true;

    readMain.insertBefore(tabs, storyEl);
    storyEl.insertAdjacentElement('afterend', panelEl);

    tabs.querySelectorAll('[data-aisum-tab]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        activeTab = btn.getAttribute('data-aisum-tab') === 'summary' ? 'summary' : 'full';
        applyViewMode(studio);
      });
    });

    applyViewMode(studio);
  };

  window.addEventListener('vocab:profile-changed', (e) => {
    if (inFlightCtrl) { try { inFlightCtrl.abort(); } catch (err) {} inFlightCtrl = null; }
    isGenerating = false;
    lastError = '';
    activeTab = 'full';
    lastProfileId = safeProfileId(e && e.detail && e.detail.profileId);
    lastScopeKey = '';
    hidePop();
  });

  const boot = () => {
    mountIfReadView();
    const panelHost = document.getElementById('panel');
    if (panelHost && typeof MutationObserver !== 'undefined') {
      new MutationObserver(() => mountIfReadView()).observe(panelHost, { childList: true });
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();


(function initImportYouTubeModule() {
  'use strict';

  const modal = document.getElementById('ytImportModal');
  const closeBtn = document.getElementById('ytImportClose');
  const cancelBtn = document.getElementById('ytCancelBtn');
  const urlIn = document.getElementById('ytUrlIn');
  const fetchBtn = document.getElementById('ytFetchBtn');
  const previewWrap = document.getElementById('ytPreviewWrap');
  const previewFrame = document.getElementById('ytPreviewIframe');
  const previewFallback = document.getElementById('ytPreviewFallback');
  const previewThumbImg = document.getElementById('ytPreviewThumbImg');
  const keyDetails = document.getElementById('ytKeyDetails');
  const keyBadge = document.getElementById('ytKeyBadge');
  const keyInput = document.getElementById('ytGemKeyIn');
  const keySaveBtn = document.getElementById('ytGemKeySaveBtn');
  const loadingRow = document.getElementById('ytLoadingRow');
  const loadingText = document.getElementById('ytLoadingText');
  const titleIn = document.getElementById('ytTitleIn');
  const transcriptIn = document.getElementById('ytTranscriptIn');
  const statusEl = document.getElementById('ytImportStatus');
  const addBtn = document.getElementById('ytAddReadBtn');
  if (!modal || !urlIn || !fetchBtn || !addBtn) return;

  const canEmbedYouTube = /^https?:$/i.test(window.location.protocol) && window.location.origin && window.location.origin !== 'null';
  let currentYoutubeId = '';
  let lastAutoTitle = '';
  let isFetching = false;

  const setSt = (msg, ok) => {
    if (!statusEl) return;
    statusEl.textContent = msg || '';
    statusEl.className = 'cmsg ' + (msg ? (ok ? 'ok' : 'err') : '');
  };

  const getConfiguredGeminiKey = () => {
    try {
      return (localStorage.getItem('dw_gemini_key') || localStorage.getItem('vocabstories_gemini_api_key') || '').trim();
    } catch (e) {
      return '';
    }
  };

  const syncKeyBoxUI = () => {
    const k = getConfiguredGeminiKey();
    if (keyInput) keyInput.value = k;
    if (keyBadge) {
      keyBadge.textContent = k ? 'Connected' : 'Not set';
      keyBadge.className = 'sync-pill' + (k ? ' ok' : '');
    }
    if (keyDetails) keyDetails.open = !k;
  };

  if (keySaveBtn && keyInput) {
    keySaveBtn.onclick = () => {
      const k = keyInput.value.trim();
      try {
        if (k) {
          localStorage.setItem('dw_gemini_key', k);
          localStorage.setItem('vocabstories_gemini_api_key', k);
        } else {
          localStorage.removeItem('dw_gemini_key');
          localStorage.removeItem('vocabstories_gemini_api_key');
        }
      } catch (e) {}
      syncKeyBoxUI();
      if (typeof window.__syncSharedGeminiKey === 'function') window.__syncSharedGeminiKey(k);
      setSt(k ? 'Gemini API key saved and shared for all accounts! Now click "Fetch Transcript".' : 'Gemini API key cleared.', !!k);
    };
  }

  const parseYouTubeId = (rawUrl) => {
    const s = String(rawUrl || '').trim();
    if (!s) return '';
    if (/^[A-Za-z0-9_-]{11}$/.test(s)) return s;
    try {
      const u = new URL(/^https?:\/\//i.test(s) ? s : 'https://' + s);
      const host = u.hostname.replace(/^www\./i, '').toLowerCase();
      if (host === 'youtu.be') {
        const seg = u.pathname.replace(/^\/+/, '').split('/')[0];
        return /^[A-Za-z0-9_-]{11}$/.test(seg) ? seg : '';
      }
      if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com' || host === 'youtube-nocookie.com') {
        const v = u.searchParams.get('v');
        if (v && /^[A-Za-z0-9_-]{11}$/.test(v)) return v;
        const m = u.pathname.match(/^\/(?:shorts|embed|live|v)\/([A-Za-z0-9_-]{11})/);
        if (m) return m[1];
      }
    } catch (e) {}
    return '';
  };

  const updatePreview = (ytId) => {
    currentYoutubeId = ytId || '';
    if (ytId) {
      if (canEmbedYouTube) {
        const targetSrc = 'https://www.youtube.com/embed/' + ytId + '?rel=0';
        if (previewFrame.getAttribute('src') !== targetSrc) {
          previewFrame.setAttribute('src', targetSrc);
        }
        previewFrame.hidden = false;
        if (previewFallback) previewFallback.hidden = true;
      } else {
        previewFrame.setAttribute('src', '');
        previewFrame.hidden = true;
        if (previewFallback && previewThumbImg) {
          previewFallback.href = 'https://www.youtube.com/watch?v=' + ytId;
          previewThumbImg.src = 'https://i.ytimg.com/vi/' + ytId + '/hqdefault.jpg';
          previewFallback.hidden = false;
        }
      }
      previewWrap.hidden = false;
    } else {
      previewFrame.setAttribute('src', '');
      previewWrap.hidden = true;
    }
  };

  const fetchOEmbedTitle = async (ytId) => {
    if (!ytId) return;
    try {
      const watchUrl = 'https://www.youtube.com/watch?v=' + ytId;
      const res = await fetch('https://www.youtube.com/oembed?url=' + encodeURIComponent(watchUrl) + '&format=json');
      if (res.ok) {
        const data = await res.json();
        if (data && data.title && titleIn && (!titleIn.value.trim() || titleIn.value.trim() === lastAutoTitle)) {
          lastAutoTitle = String(data.title).slice(0, 120);
          titleIn.value = lastAutoTitle;
        }
      }
    } catch (e) {}
  };

  const closeModal = () => {
    modal.hidden = true;
    try { previewFrame.setAttribute('src', ''); } catch (e) {}
  };

  window.__openImportYouTube = () => {
    setSt('', true);
    urlIn.value = '';
    titleIn.value = '';
    lastAutoTitle = '';
    transcriptIn.value = '';
    loadingRow.hidden = true;
    syncKeyBoxUI();
    updatePreview('');
    modal.hidden = false;
    setTimeout(() => urlIn.focus(), 40);
  };

  closeBtn.onclick = closeModal;
  if (cancelBtn) cancelBtn.onclick = closeModal;
  modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.hidden) closeModal(); });

  urlIn.addEventListener('input', () => {
    const id = parseYouTubeId(urlIn.value);
    if (id && id !== currentYoutubeId) {
      updatePreview(id);
      fetchOEmbedTitle(id);
      setSt('', true);
    } else if (!urlIn.value.trim()) {
      updatePreview('');
    }
  });

  fetchBtn.onclick = async () => {
    if (isFetching) return;
    const ytId = parseYouTubeId(urlIn.value);
    if (!ytId) {
      updatePreview('');
      setSt('Please enter a valid YouTube URL (youtube.com/watch?v=..., youtu.be/..., or youtube.com/shorts/...).', false);
      urlIn.focus();
      return;
    }
    updatePreview(ytId);
    fetchOEmbedTitle(ytId);

    let apiKey = getConfiguredGeminiKey();
    if (!apiKey && typeof window.__ensureSharedGeminiKey === 'function') {
      apiKey = await window.__ensureSharedGeminiKey(true);
    }
    if (!apiKey) {
      const canEditKey = typeof window.isAdminUser === 'function' ? window.isAdminUser() : false;
      if (canEditKey) {
        if (keyDetails) keyDetails.open = true;
        if (keyInput) keyInput.focus();
        setSt('Please paste your Gemini API key in the 🔑 Gemini API Key box above and click "Save Key" first.', false);
      } else {
        setSt('Shared Gemini API key is not available yet. Please sign in once with the admin account or check Firebase rules for appConfig/geminiApiKey.', false);
      }
      return;
    }

    isFetching = true;
    fetchBtn.disabled = true;
    addBtn.disabled = true;
    loadingRow.hidden = false;
    if (loadingText) loadingText.textContent = 'Extracting English transcript with Gemini AI…';
    setSt('', true);

    try {
      const canonicalUrl = 'https://www.youtube.com/watch?v=' + ytId;
      const endpoint = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=' + encodeURIComponent(apiKey);
      const prompt = [
        'Accurately transcribe all spoken English in this YouTube video with proper punctuation and capitalization.',
        'If there is more than one speaker in the audio, clearly identify each speaker turn using the exact format "Speaker 1: ...", "Speaker 2: ...", "Speaker 3: ..." (keeping speaker numbers consistent throughout the video) and separate each speaker turn with a blank line.',
        'If there is only one speaker, organize the transcript into clean, readable paragraphs separated by blank lines suitable for English vocabulary practice.',
        'Return ONLY the clean transcript text, with no introduction, title, timestamps, or closing remarks.'
      ].join(' ');

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [
              { fileData: { fileUri: canonicalUrl, mimeType: 'video/*' } },
              { text: prompt }
            ]
          }],
          generationConfig: { temperature: 0.1 }
        })
      });

      const data = await res.json().catch(() => null);
      if (!res.ok) {
        const apiMsg = String((data && data.error && data.error.message) || '').trim();
        if (res.status === 429 || /quota|rate.?limit/i.test(apiMsg)) {
          throw new Error('Gemini API quota or rate limit exceeded. Please wait a moment and try again.' + (apiMsg ? ' (' + apiMsg + ')' : ''));
        }
        if (/api.?key|invalid.*key|unauthenticated/i.test(apiMsg)) {
          throw new Error('Invalid Gemini API key. Please check your key in Practice → Give Sentences or Read → AI Summary. (' + apiMsg + ')');
        }
        if (/token|too long|exceed|length|size/i.test(apiMsg)) {
          throw new Error('This video exceeds the Gemini token limit. Try a shorter YouTube video.' + (apiMsg ? ' (' + apiMsg + ')' : ''));
        }
        if (res.status === 403 || res.status === 404 || /private|unavail|permission/i.test(apiMsg)) {
          throw new Error('Could not access this YouTube video or Gemini API: ' + (apiMsg || ('HTTP ' + res.status)));
        }
        throw new Error(apiMsg ? ('Gemini API error: ' + apiMsg) : ('Gemini API request failed (HTTP ' + res.status + ').'));
      }

      const cand = data && data.candidates && data.candidates[0];
      const finishReason = cand && cand.finishReason;
      const parts = (cand && cand.content && cand.content.parts) || [];
      const rawText = parts.map(p => (p && typeof p.text === 'string') ? p.text : '').join('\n').trim();
      if (!rawText) {
        if (finishReason === 'MAX_TOKENS') {
          throw new Error('This video exceeded the output token limit. Try a shorter video.');
        }
        throw new Error('Gemini returned an empty transcript. Make sure the video is public and has spoken English audio.');
      }

      const cleaned = rawText
        .replace(/\r\n/g, '\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
      transcriptIn.value = cleaned;
      setSt(
        finishReason === 'MAX_TOKENS'
          ? 'Transcript fetched (partially truncated due to video length). You can review and edit it below.'
          : 'Transcript fetched! Review or edit the text below, then click "Add to Read".',
        true
      );
    } catch (err) {
      setSt((err && err.message) ? err.message : 'Failed to fetch transcript from Gemini AI. Please try again.', false);
    } finally {
      isFetching = false;
      fetchBtn.disabled = false;
      addBtn.disabled = false;
      loadingRow.hidden = true;
    }
  };

  addBtn.onclick = () => {
    const ytId = parseYouTubeId(urlIn.value) || currentYoutubeId;
    if (!ytId) {
      setSt('Please enter a valid YouTube URL first.', false);
      urlIn.focus();
      return;
    }
    const text = String(transcriptIn.value || '').replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
    if (!text) {
      setSt('Transcript is empty. Click "Fetch Transcript" or paste the transcript text before adding.', false);
      transcriptIn.focus();
      return;
    }
    const title = (titleIn.value || '').trim() || ('YouTube Video (' + ytId + ')');
    const now = Date.now();
    const doc = {
      id: 'yt_' + now + '_' + Math.random().toString(36).slice(2, 6),
      kind: 'story',
      storyId: 'yt_' + now,
      title,
      partTitle: title,
      sub: 'YouTube Video',
      sourceType: 'youtube',
      youtubeId: ytId,
      text,
      items: [],
      u: now
    };

    try {
      if (typeof readStory !== 'undefined') readStory = doc.storyId;
      if (typeof store !== 'undefined' && store.set) {
        store.set('readStory', doc.storyId);
        store.set('scope', doc.storyId + ':all');
      }
    } catch (e) {}
    if (typeof window.__addUserDocLive === 'function') {
      window.__addUserDocLive(doc);
    }
    closeModal();
    try {
      const sc = document.getElementById('scopeSel');
      if (sc) sc.value = doc.storyId + ':all';
      if (typeof start === 'function') start('read');
    } catch (e) {}
  };

  // ---------- Floating Mini-Player Controller (IntersectionObserver + Desktop Pointer Drag) ----------
  let activeCleanup = null;

  window.__ytMiniPlayerCleanup = () => {
    if (typeof activeCleanup === 'function') {
      const fn = activeCleanup;
      activeCleanup = null;
      fn();
    }
    window.__ytMiniPlayerUnfloat = null;
  };

  window.__initYtMiniPlayer = () => {
    window.__ytMiniPlayerCleanup();

    const slot = document.getElementById('readYtFrameBox');
    const floatBox = document.getElementById('readYtFloatBox');
    const floatBar = document.getElementById('readYtFloatBar');
    const scrollBackBtn = document.getElementById('readYtScrollBackBtn');
    const dismissBtn = document.getElementById('readYtDismissBtn');
    if (!slot || !floatBox || !floatBar) return;

    let isDismissed = false;
    let isDragging = false;
    let dragPointerId = null;
    let offsetX = 0;
    let offsetY = 0;

    const clearInlinePos = () => {
      floatBox.style.left = '';
      floatBox.style.top = '';
      floatBox.style.right = '';
      floatBox.style.bottom = '';
    };

    const unfloatVideo = (resetDismiss = false) => {
      isDragging = false;
      dragPointerId = null;
      floatBox.classList.remove('is-floating', 'is-dragging');
      clearInlinePos();
      if (resetDismiss) isDismissed = false;
    };

    window.__ytMiniPlayerUnfloat = unfloatVideo;

    const clampFloatPos = (left, top) => {
      const margin = 8;
      const boxW = floatBox.offsetWidth || 340;
      const boxH = floatBox.offsetHeight || 220;
      const maxLeft = Math.max(margin, window.innerWidth - boxW - margin);
      const maxTop = Math.max(margin, window.innerHeight - boxH - margin);
      return {
        left: Math.min(maxLeft, Math.max(margin, left)),
        top: Math.min(maxTop, Math.max(margin, top))
      };
    };

    const onScrollBack = () => {
      if (!slot.isConnected) return;
      slot.scrollIntoView({ behavior: 'smooth', block: 'center' });
    };

    const onDismiss = () => {
      isDismissed = true;
      unfloatVideo(false);
    };

    if (scrollBackBtn) scrollBackBtn.addEventListener('click', onScrollBack);
    if (dismissBtn) dismissBtn.addEventListener('click', onDismiss);

    const onPointerDown = (e) => {
      if (window.innerWidth <= 768) return;
      if (!floatBox.classList.contains('is-floating')) return;
      if (e.target && e.target.closest('button')) return;
      if (e.button !== undefined && e.button !== 0) return;

      e.preventDefault();
      const rect = floatBox.getBoundingClientRect();
      isDragging = true;
      dragPointerId = e.pointerId;
      offsetX = e.clientX - rect.left;
      offsetY = e.clientY - rect.top;
      floatBox.classList.add('is-dragging');
      floatBox.style.left = rect.left + 'px';
      floatBox.style.top = rect.top + 'px';
      floatBox.style.right = 'auto';
      floatBox.style.bottom = 'auto';
      try { floatBar.setPointerCapture(e.pointerId); } catch (err) {}
    };

    const onPointerMove = (e) => {
      if (!isDragging || e.pointerId !== dragPointerId) return;
      const pos = clampFloatPos(e.clientX - offsetX, e.clientY - offsetY);
      floatBox.style.left = pos.left + 'px';
      floatBox.style.top = pos.top + 'px';
      floatBox.style.right = 'auto';
      floatBox.style.bottom = 'auto';
    };

    const endDrag = (e) => {
      if (!isDragging) return;
      if (e && dragPointerId !== null && e.pointerId !== dragPointerId) return;
      const pid = dragPointerId;
      isDragging = false;
      dragPointerId = null;
      floatBox.classList.remove('is-dragging');
      if (pid !== null) {
        try {
          if (floatBar.hasPointerCapture && floatBar.hasPointerCapture(pid)) {
            floatBar.releasePointerCapture(pid);
          }
        } catch (err) {}
      }
    };

    const onResize = () => {
      if (!slot.isConnected) {
        window.__ytMiniPlayerCleanup();
        return;
      }
      if (!floatBox.classList.contains('is-floating')) return;
      if (window.innerWidth <= 768) {
        clearInlinePos();
      } else if (floatBox.style.left && floatBox.style.top) {
        const curLeft = parseFloat(floatBox.style.left);
        const curTop = parseFloat(floatBox.style.top);
        if (!Number.isNaN(curLeft) && !Number.isNaN(curTop)) {
          const pos = clampFloatPos(curLeft, curTop);
          floatBox.style.left = pos.left + 'px';
          floatBox.style.top = pos.top + 'px';
        }
      }
    };

    floatBar.addEventListener('pointerdown', onPointerDown);
    floatBar.addEventListener('pointermove', onPointerMove);
    floatBar.addEventListener('pointerup', endDrag);
    floatBar.addEventListener('pointercancel', endDrag);
    window.addEventListener('resize', onResize, { passive: true });

    let observer = null;
    if (typeof IntersectionObserver === 'function') {
      observer = new IntersectionObserver((entries) => {
        if (!slot.isConnected) {
          window.__ytMiniPlayerCleanup();
          return;
        }
        const entry = entries[0];
        if (!entry) return;
        if (slot.hidden || slot.offsetParent === null) {
          unfloatVideo(false);
          return;
        }
        if (entry.isIntersecting) {
          unfloatVideo(true);
        } else if (entry.boundingClientRect.top < 0 && !isDismissed) {
          floatBox.classList.add('is-floating');
        }
      }, { threshold: 0.15 });
      observer.observe(slot);
    }

    activeCleanup = () => {
      if (observer) {
        try { observer.disconnect(); } catch (e) {}
        observer = null;
      }
      if (scrollBackBtn) scrollBackBtn.removeEventListener('click', onScrollBack);
      if (dismissBtn) dismissBtn.removeEventListener('click', onDismiss);
      floatBar.removeEventListener('pointerdown', onPointerDown);
      floatBar.removeEventListener('pointermove', onPointerMove);
      floatBar.removeEventListener('pointerup', endDrag);
      floatBar.removeEventListener('pointercancel', endDrag);
      window.removeEventListener('resize', onResize);
      unfloatVideo(true);
    };
  };
})();


(function () {
  const STEPS = [
    {
      selector: '#brandHome',
      mode: 'home',
      title: 'Chào mừng đến với VocabStories!',
      desc: 'Không gian học từ vựng tiếng Anh tương tác ngay trên chính những tài liệu bạn yêu thích. Hãy cùng đi qua nhanh toàn bộ tính năng của ứng dụng trong khoảng 1 phút nhé!',
      tips: [
        'Bấm nút <b>🔊 Đọc</b> ở góc trên thẻ này nếu bạn muốn nghe thuyết minh tiếng Việt tự động.',
        'Bạn có thể dùng phím mũi tên <b>← / →</b> để chuyển bước hoặc <b>Esc</b> để đóng bất cứ lúc nào.'
      ]
    },
    {
      selector: 'nav.modes button[data-mode="home"]',
      mode: 'home',
      title: '1. Thư viện bài đọc (Library)',
      desc: 'Nơi hiển thị toàn bộ các bài đọc (Stories) và tổng số từ vựng bạn đã chinh phục. Bạn có thể lọc theo chủ đề, xem tiến độ từng bài và mở nhanh sang chế độ Đọc hoặc Flashcards.',
      tips: [
        'Mọi tiến độ học đều được lưu tự động theo tài khoản Google của bạn.'
      ]
    },
    {
      selector: 'nav.modes button[data-mode="read"]',
      mode: 'read',
      title: '2. Đọc hiểu, Import YouTube, Highlight AI & AI Summary',
      desc: 'Tải lên file Word (.docx), PDF hoặc nhập trực tiếp video YouTube tiếng Anh để vừa xem/đọc vừa tra từ ngay trên một màn hình.',
      tips: [
        '<b>Import video from YouTube:</b> Bấm <b>Import YouTube</b>, dán link video để AI tự trích xuất transcript (tự phân tách <b>Speaker 1, Speaker 2...</b> khi có nhiều người nói) và học trực tiếp cùng trình phát video.',
        '<b>Highlight từ mới:</b> Bôi đen từ chưa biết → bấm Highlight để AI tự tạo nghĩa Anh–Việt, ví dụ thực tế (có thể tự sửa lại nghĩa tiếng Việt).',
        '<b>Story & Sub-story:</b> Tổ chức tài liệu dài thành nhiều phần nhỏ, dễ dàng thêm/sửa/xóa qua nút <b>Edit Stories</b>.',
        '<b>AI Summary:</b> Tóm tắt lại toàn bộ câu chuyện để ôn nhanh loạt từ mới sau khi đọc xong.'
      ]
    },
    {
      selector: 'nav.modes button[data-mode="cards"]',
      mode: 'cards',
      title: '3. Flashcards & Quy tắc 30 lần lặp lại',
      desc: 'Mọi từ bạn đã highlight sẽ tự động xuất hiện ở đây để bạn ghi nhớ sâu.',
      tips: [
        '<b>30 dấu tích:</b> Tích lũy đủ 30 lần ôn tập cho một từ để đánh dấu đã làm chủ hoàn toàn.',
        '<b>Check Pronunciation:</b> Tự đọc lại từ và kiểm tra độ chính xác phát âm ngay lập tức.',
        '<b>Tiện ích thẻ:</b> Tạo ảnh minh họa bằng AI, gõ lại từ để luyện chính tả, chọn giọng US/UK, chỉnh tốc độ đọc và ghép từ đồng nghĩa (<b>Map Synonym</b>).'
      ]
    },
    {
      selector: 'nav.modes button[data-mode="fill"]',
      mode: 'fill',
      title: '4. Luyện tập 5 chế độ (Practice)',
      desc: 'Củng cố trí nhớ toàn diện qua 5 dạng bài tập đa dạng kèm hệ thống phím tắt thao tác cực nhanh.',
      tips: [
        '<b>Fill in the blank</b> (điền từ) & <b>Listen and Type</b> (nghe chép chính tả) có sẵn Hint và Show Answer.',
        '<b>Give Sentences:</b> Tự đặt câu rồi bấm <b>Evaluate</b> để AI chấm điểm và <b>Correct Sentences</b> để sửa lỗi.',
        '<b>Multiple Choice</b> (trắc nghiệm 4 đáp án) & <b>Match Pairs</b> (nối cặp từ – nghĩa).'
      ]
    },
    {
      selector: 'nav.modes button[data-mode="fam"]',
      mode: 'fam',
      title: '5. Gia đình từ (Word Family)',
      desc: 'Lưu trữ trọn bộ các dạng Danh từ, Động từ, Tính từ, Trạng từ của một từ gốc để mở rộng vốn từ một cách có hệ thống.',
      tips: [
        'Ví dụ: lưu đầy đủ các dạng liên quan của một từ mới ngay sau khi gặp trong bài đọc.'
      ]
    },
    {
      selector: 'nav.modes button[data-mode="syn"]',
      mode: 'syn',
      title: '6. Nhóm từ đồng nghĩa (Synonyms)',
      desc: 'Tổng hợp sẵn các nhóm từ đồng nghĩa thiết yếu cùng toàn bộ những cặp từ bạn đã tự liên kết từ mục Flashcards.',
      tips: [
        'Bạn có thể ẩn tất cả, mở tất cả hoặc bấm mở từng thẻ để tự kiểm tra phản xạ từ vựng.'
      ]
    },
    {
      selector: 'nav.modes button[data-mode="dash"]',
      mode: 'dash',
      title: '7. Bảng thống kê tiến độ (Dashboard)',
      desc: 'Theo dõi chi tiết số lần ôn tập của từng từ trong mỗi bài đọc, kèm biểu đồ tổng hợp toàn bộ vốn từ đã học và cần ôn lại.',
      tips: [
        'Bấm vào từng ô thống kê để nhảy thẳng sang ôn tập đúng nhóm từ đó.'
      ]
    },
    {
      selector: 'nav.modes button[data-mode="search"]',
      mode: 'search',
      title: '8. Tra cứu nhanh (Search)',
      desc: 'Cuốn từ điển mini cá nhân hóa giúp bạn tìm lại ngay bất kỳ từ nào đã học kèm nghĩa, ví dụ và hình ảnh minh họa.',
      tips: [
        'Mẹo nhanh: Nhấn phím <b>/</b> trên bàn phím bất cứ lúc nào để mở ô tìm kiếm.'
      ]
    },
    {
      selector: 'nav.modes button[data-mode="add"]',
      mode: 'add',
      title: '9. Thêm thẻ tự do với AI (New Card)',
      desc: 'Bắt gặp một từ hay khi lướt web hay đọc tin tức? Nhập từ vào ô <b>Word or phrase</b> rồi bấm <b>Generate by AI</b>.',
      tips: [
        'AI sẽ tự động điền trọn bộ nghĩa tiếng Anh, tiếng Việt, phiên âm, ví dụ và hình ảnh để lưu ngay vào <b>My Cards</b>.'
      ]
    },
    {
      selector: '.header-utils',
      mode: 'home',
      title: '10. Tiện ích thông minh & Giữ chuỗi',
      desc: 'Tối ưu trải nghiệm học hằng ngày với loạt công cụ ngay trên thanh tiêu đề:',
      tips: [
        '<b>☁️ Cloud Sync & 💾 Backup:</b> Đồng bộ dữ liệu nhiều thiết bị hoặc tải bản sao lưu.',
        '<b>⌨️ Âm thanh gõ phím, 🌙 Sáng/Tối & ▲ Hide:</b> Tùy biến giao diện dịu mắt và ẩn thanh menu để mở rộng không gian học.',
        '<b>🔥 Giữ chuỗi (Daily Streak):</b> Hoàn thành 10 thẻ từ mỗi ngày để thắp sáng ngọn lửa thành tích!'
      ]
    }
  ];

  let idx = 0;
  let active = false;
  let isGuideSpeaking = false;
  let guideUtterance = null;
  let guideAudioEl = null;
  let guideCachedViVoice = null;
  let guideSpeakGen = 0;
  let overlay, dim, spot, card;

  // Strictly isolated Vietnamese TTS helper for the 11-step Walkthrough Guide
  // (zero shared state or DOM bindings with English vocabulary TTS #accSel / #rateSel)
  function guidePickVietnameseVoice() {
    if (!('speechSynthesis' in window)) return null;
    try {
      const voices = window.speechSynthesis.getVoices() || [];
      const viVoices = voices.filter(v => {
        const lang = String(v.lang || '').toLowerCase();
        const name = String(v.name || '').toLowerCase();
        return lang.startsWith('vi') || /vietnam|tiếng việt|tieng viet|hoaimy|namminh/i.test(name);
      });
      if (!viVoices.length) return null;
      const scored = viVoices.map(v => {
        const name = String(v.name || '').toLowerCase();
        const lang = String(v.lang || '').toLowerCase();
        let score = 0;
        if (lang === 'vi-vn' || lang === 'vi_vn') score += 4;
        if (/natural|neural|online|hoaimy|namminh|google|linh|enhanced|premium/i.test(name)) score += 5;
        return { v, score };
      });
      scored.sort((a, b) => b.score - a.score);
      guideCachedViVoice = scored[0].v;
      return guideCachedViVoice;
    } catch (e) {
      return null;
    }
  }

  if ('speechSynthesis' in window) {
    guidePickVietnameseVoice();
    if (typeof window.speechSynthesis.addEventListener === 'function') {
      window.speechSynthesis.addEventListener('voiceschanged', () => {
        guidePickVietnameseVoice();
      });
    }
  }

  function guideSplitViChunks(text, maxLen) {
    const parts = text.split(/(?<=[.!?…;:])\s+/);
    const chunks = [];
    let cur = '';
    for (const part of parts) {
      if (!part) continue;
      if ((cur + ' ' + part).trim().length <= maxLen) {
        cur = (cur ? cur + ' ' : '') + part;
      } else {
        if (cur) chunks.push(cur);
        if (part.length <= maxLen) {
          cur = part;
        } else {
          const words = part.split(/\s+/);
          cur = '';
          for (const w of words) {
            if ((cur + ' ' + w).trim().length <= maxLen) {
              cur = (cur ? cur + ' ' : '') + w;
            } else {
              if (cur) chunks.push(cur);
              cur = w;
            }
          }
        }
      }
    }
    if (cur) chunks.push(cur);
    return chunks;
  }

  function guideUpdateTtsBtn() {
    if (!card) return;
    const btn = card.querySelector('#vsTourTtsBtn');
    if (!btn) return;
    btn.classList.toggle('on', isGuideSpeaking);
    btn.textContent = isGuideSpeaking ? '🔊 Đang đọc' : '🔇 Đọc';
  }

  function guideTtsStop() {
    const wasUsingSynth = !!guideUtterance;
    guideSpeakGen++;
    isGuideSpeaking = false;
    guideUtterance = null;
    if (guideAudioEl) {
      try { guideAudioEl.pause(); guideAudioEl.src = ''; } catch (e) {}
      guideAudioEl = null;
    }
    if (wasUsingSynth && 'speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
    guideUpdateTtsBtn();
  }

  function guideSpeakViaSynth(clean, viVoice, myGen) {
    if (!('speechSynthesis' in window)) {
      isGuideSpeaking = false;
      guideUpdateTtsBtn();
      return;
    }
    try {
      window.speechSynthesis.cancel();
      guideUtterance = new SpeechSynthesisUtterance(clean);
      guideUtterance.lang = 'vi-VN';
      guideUtterance.rate = 1.0;
      if (viVoice) guideUtterance.voice = viVoice;
      guideUtterance.onend = () => {
        if (myGen !== guideSpeakGen) return;
        isGuideSpeaking = false;
        guideUtterance = null;
        guideUpdateTtsBtn();
      };
      guideUtterance.onerror = () => {
        if (myGen !== guideSpeakGen) return;
        isGuideSpeaking = false;
        guideUtterance = null;
        guideUpdateTtsBtn();
      };
      window.speechSynthesis.speak(guideUtterance);
    } catch (e) {
      isGuideSpeaking = false;
      guideUtterance = null;
      guideUpdateTtsBtn();
    }
  }

  function guideWithNoReferrer(fn) {
    const head = document.head || document.getElementsByTagName('head')[0];
    const existing = head ? head.querySelector('meta[name="referrer"]') : null;
    const prevContent = existing ? existing.getAttribute('content') : null;
    let tempMeta = null;
    try {
      if (existing) {
        existing.setAttribute('content', 'no-referrer');
      } else if (head) {
        tempMeta = document.createElement('meta');
        tempMeta.name = 'referrer';
        tempMeta.content = 'no-referrer';
        head.appendChild(tempMeta);
      }
      fn();
    } finally {
      setTimeout(() => {
        try {
          if (existing) {
            if (prevContent !== null) existing.setAttribute('content', prevContent);
            else existing.removeAttribute('content');
          } else if (tempMeta && tempMeta.parentNode) {
            tempMeta.parentNode.removeChild(tempMeta);
          }
        } catch (e) {}
      }, 180);
    }
  }

  function guideSpeakViaVietnameseAudio(clean, myGen) {
    const chunks = guideSplitViChunks(clean, 160);
    if (!chunks.length) {
      isGuideSpeaking = false;
      guideUpdateTtsBtn();
      return;
    }
    const buildUrls = (q) => [
      'https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=vi&q=' + encodeURIComponent(q),
      'https://translate.googleapis.com/translate_tts?ie=UTF-8&client=gtx&tl=vi&q=' + encodeURIComponent(q)
    ];

    // Reuse a single Audio instance created inside the user gesture so consecutive chunks play on Chrome & iOS Safari
    const audio = new Audio();
    audio.preload = 'auto';
    guideAudioEl = audio;

    let ci = 0;
    const playChunk = (chunkText, urlIdx) => {
      if (myGen !== guideSpeakGen || !isGuideSpeaking) return;
      const urls = buildUrls(chunkText);
      if (urlIdx >= urls.length) {
        // Only fall back to speechSynthesis if a real Vietnamese voice exists (never speak broken English)
        const viVoice = guidePickVietnameseVoice() || guideCachedViVoice;
        guideAudioEl = null;
        if (viVoice) {
          guideSpeakViaSynth(clean, viVoice, myGen);
        } else {
          isGuideSpeaking = false;
          guideUpdateTtsBtn();
        }
        return;
      }

      audio.onended = () => {
        if (myGen !== guideSpeakGen || !isGuideSpeaking) return;
        playNext();
      };
      audio.onerror = () => {
        if (myGen !== guideSpeakGen || !isGuideSpeaking) return;
        playChunk(chunkText, urlIdx + 1);
      };

      guideWithNoReferrer(() => {
        audio.src = urls[urlIdx];
        audio.load();
        const p = audio.play();
        if (p && typeof p.catch === 'function') {
          p.catch(() => {
            if (myGen !== guideSpeakGen || !isGuideSpeaking) return;
            playChunk(chunkText, urlIdx + 1);
          });
        }
      });
    };

    const playNext = () => {
      if (myGen !== guideSpeakGen || !isGuideSpeaking) return;
      if (ci >= chunks.length) {
        isGuideSpeaking = false;
        guideAudioEl = null;
        guideUpdateTtsBtn();
        return;
      }
      playChunk(chunks[ci++], 0);
    };
    playNext();
  }

  function guideTtsSpeak(text) {
    if (!text) return;
    const clean = text.replace(/<[^>]+>/g, ' ').replace(/[🔊🔇❓☁️💾⌨️🌙▲🔥✨📄▶️🃏✏️🌳🔁📊🔍＋←→✓•]/g, ' ').replace(/\s+/g, ' ').trim();
    if (!clean) return;
    guideTtsStop();
    const myGen = ++guideSpeakGen;
    isGuideSpeaking = true;
    guideUpdateTtsBtn();

    // 1. Prefer a real installed Vietnamese voice (e.g. macOS/iOS Linh, Edge HoaiMy/NamMinh, Chrome Google Tiếng Việt)
    const viVoice = guidePickVietnameseVoice() || guideCachedViVoice;
    if (viVoice) {
      guideSpeakViaSynth(clean, viVoice, myGen);
      return;
    }
    // 2. If the browser/OS has NO Vietnamese voice installed (common on Windows Chrome),
    //    play genuine Vietnamese TTS audio instead of falling back to a broken English voice
    guideSpeakViaVietnameseAudio(clean, myGen);
  }

  function buildUI() {
    if (overlay) return;
    overlay = document.createElement('div');
    overlay.className = 'vstour-overlay';
    overlay.hidden = true;
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Hướng dẫn sử dụng VocabStories');

    dim = document.createElement('div');
    dim.className = 'vstour-dim';
    dim.addEventListener('click', closeTour);

    spot = document.createElement('div');
    spot.className = 'vstour-spot';

    card = document.createElement('div');
    card.className = 'vstour-card';

    overlay.append(dim, spot, card);
    document.body.appendChild(overlay);
  }

  function positionStep(step) {
    const el = step.selector ? document.querySelector(step.selector) : null;
    const isVisible = el && el.offsetWidth > 0 && el.offsetHeight > 0;

    if (isVisible) {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }

    const place = () => {
      if (!active) return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const cardRect = card.getBoundingClientRect();
      const cw = cardRect.width || Math.min(390, vw - 24);
      const ch = cardRect.height || 260;

      if (isVisible) {
        const r = el.getBoundingClientRect();
        const pad = 6;
        const top = Math.max(4, r.top - pad);
        const left = Math.max(4, r.left - pad);
        const width = Math.min(vw - left - 4, r.width + pad * 2);
        const height = Math.min(vh - top - 4, r.height + pad * 2);

        dim.style.opacity = '0';
        spot.style.opacity = '1';
        spot.style.top = top + 'px';
        spot.style.left = left + 'px';
        spot.style.width = width + 'px';
        spot.style.height = height + 'px';

        let cTop = r.bottom + 14;
        if (cTop + ch > vh - 12) {
          cTop = r.top - ch - 14;
        }
        if (cTop < 12) {
          cTop = Math.max(12, Math.min(vh - ch - 12, (vh - ch) / 2));
        }
        let cLeft = r.left + r.width / 2 - cw / 2;
        cLeft = Math.max(12, Math.min(vw - cw - 12, cLeft));

        card.style.top = cTop + 'px';
        card.style.left = cLeft + 'px';
      } else {
        dim.style.opacity = '1';
        spot.style.opacity = '0';
        card.style.top = Math.max(12, (vh - ch) / 2) + 'px';
        card.style.left = Math.max(12, (vw - cw) / 2) + 'px';
      }
    };

    requestAnimationFrame(() => setTimeout(place, 60));
  }

  function renderStep() {
    guideTtsStop();
    const step = STEPS[idx];
    if (!step) return closeTour();

    if (document.body.classList.contains('ui-collapsed')) {
      const expandBtn = document.getElementById('expandMenuBtn');
      if (expandBtn) expandBtn.click();
    }

    if (step.mode) {
      const tab = document.querySelector('nav.modes button[data-mode="' + step.mode + '"]');
      if (tab && tab.getAttribute('aria-selected') !== 'true') {
        tab.click();
      }
    }

    const pct = Math.round(((idx + 1) / STEPS.length) * 100);
    const tipsHtml = step.tips && step.tips.length
      ? '<ul class="vstour-tips">' + step.tips.map(t => '<li>' + t + '</li>').join('') + '</ul>'
      : '';

    card.innerHTML =
      '<div class="vstour-top">' +
        '<span class="vstour-step-pill">Bước ' + (idx + 1) + ' / ' + STEPS.length + '</span>' +
        '<div class="vstour-top-actions">' +
          '<button type="button" class="vstour-tts-btn" id="vsTourTtsBtn" title="Bật/tắt giọng đọc hướng dẫn">🔇 Đọc</button>' +
          '<button type="button" class="vstour-close" id="vsTourCloseBtn" aria-label="Đóng hướng dẫn">×</button>' +
        '</div>' +
      '</div>' +
      '<h3 class="vstour-title">' + step.title + '</h3>' +
      '<p class="vstour-desc">' + step.desc + '</p>' +
      tipsHtml +
      '<a class="vstour-video-btn" href="https://youtu.be/WhpPbly2NU8?si=RGQXc04HruXokiUw" target="_blank" rel="noopener noreferrer">' +
        '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
          '<path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z"/>' +
        '</svg>' +
        '<span>Xem video hướng dẫn trên YouTube</span>' +
      '</a>' +
      '<div class="vstour-prog"><i style="width:' + pct + '%"></i></div>' +
      '<div class="vstour-foot">' +
        '<button type="button" class="vstour-btn ghost" id="vsTourSkipBtn">Bỏ qua</button>' +
        '<div class="vstour-foot-right">' +
          '<button type="button" class="vstour-btn ghost" id="vsTourPrevBtn"' + (idx === 0 ? ' disabled' : '') + '>← Trước</button>' +
          '<button type="button" class="vstour-btn" id="vsTourNextBtn">' + (idx === STEPS.length - 1 ? 'Hoàn thành ✓' : 'Tiếp theo →') + '</button>' +
        '</div>' +
      '</div>';

    card.querySelector('#vsTourCloseBtn').addEventListener('click', closeTour);
    card.querySelector('#vsTourSkipBtn').addEventListener('click', closeTour);
    card.querySelector('#vsTourPrevBtn').addEventListener('click', () => {
      if (idx > 0) { guideTtsStop(); idx--; renderStep(); }
    });
    card.querySelector('#vsTourNextBtn').addEventListener('click', () => {
      guideTtsStop();
      if (idx < STEPS.length - 1) { idx++; renderStep(); } else { closeTour(); }
    });
    card.querySelector('#vsTourTtsBtn').addEventListener('click', () => {
      if (isGuideSpeaking) {
        guideTtsStop();
      } else {
        guideTtsSpeak(step.title + '. ' + step.desc + ' ' + (step.tips || []).join('. '));
      }
    });

    positionStep(step);
  }

  function startTour() {
    buildUI();
    idx = 0;
    active = true;
    overlay.hidden = false;
    renderStep();
  }

  function closeTour() {
    active = false;
    guideTtsStop();
    if (overlay) overlay.hidden = true;
  }

  function injectLauncher() {
    const utils = document.querySelector('.header-utils');
    if (!utils || document.getElementById('vsTourLaunchBtn')) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'vsTourLaunchBtn';
    btn.className = 'icon-btn';
    btn.title = 'Hướng dẫn sử dụng VocabStories';
    btn.setAttribute('aria-label', 'Hướng dẫn sử dụng VocabStories');
    btn.innerHTML = '❓ <span class="btn-lbl">Hướng dẫn</span>';
    btn.addEventListener('click', startTour);
    const collapseBtn = document.getElementById('collapseMenuBtn');
    utils.insertBefore(btn, collapseBtn || null);
  }

  window.addEventListener('resize', () => { if (active) positionStep(STEPS[idx]); });
  window.addEventListener('scroll', () => { if (active) positionStep(STEPS[idx]); }, { passive: true });
  document.addEventListener('keydown', (e) => {
    if (!active) return;
    if (e.key === 'Escape') { e.preventDefault(); closeTour(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); guideTtsStop(); if (idx < STEPS.length - 1) { idx++; renderStep(); } else { closeTour(); } }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); if (idx > 0) { guideTtsStop(); idx--; renderStep(); } }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectLauncher);
  } else {
    injectLauncher();
  }
})();