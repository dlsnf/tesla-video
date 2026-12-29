'use strict';
// Only the interpreter and imports are shared. Each lookup owns a fresh YoutubeDL
// instance, network sessions and cookie jar. Never serialize a full video catalog.
const {spawn}=require('child_process');
const {run,killTree}=require('./proc');
const config=require('./config');
const program=String.raw`
import contextlib,json,sys,time,re,gc
wire=sys.stdout
sys.stdout=sys.stderr
def send(obj):
    print(json.dumps(obj,ensure_ascii=True,default=str),file=wire,flush=True)
import yt_dlp
import yt_dlp.extractor.youtube
import os,stat,tempfile
from pathlib import Path
cache_root=Path(tempfile.gettempdir())/'tv-player-v41'
limit=12*1024*1024
max_age=21600
provider=None
cache_hit=False
try:
    from importlib.metadata import version
    from yt_dlp.extractor.youtube.jsc._builtin.ejs import EJSBaseJCP
    if (version('yt-dlp')=='2026.12.12' and os.getenv('TV_PLAYER_CACHE')!='0'
            and getattr(EJSBaseJCP,'_ENABLE_PREPROCESSED_PLAYER_CACHE',None) is False):
        cache_root.mkdir(mode=0o700,exist_ok=True)
        st=cache_root.lstat()
        if stat.S_ISDIR(st.st_mode) and st.st_uid==os.getuid() and not st.st_mode & 0o077:
            provider=EJSBaseJCP
except Exception:
    pass

def prune():
    now=time.time_ns()
    used=0
    entries=[]
    for f in cache_root.rglob('*'):
        st=f.lstat()
        if stat.S_ISDIR(st.st_mode):continue
        if not stat.S_ISREG(st.st_mode) or st.st_nlink!=1:raise ValueError('unsafe entry')
        # A read changes eviction priority only. The write timestamp still
        # controls the absolute lifetime, including after a worker restart.
        recent=st.st_atime_ns if st.st_mtime_ns<=st.st_atime_ns<=now else st.st_mtime_ns
        entries.append((recent,st.st_mtime_ns,st.st_size,f))
    for _,modified,size,path in sorted(entries,reverse=True):
        if not 0<=now-modified<max_age*1000000000 or not size or size>limit or used+size>2*limit:
            path.unlink()
            if 0<=now-modified<max_age*1000000000 and 0<size<=limit:note('capacity_evict')
        else:used+=size

def note(label):
    send({'diag':label})

# Never erase unrelated player versions on one failed extraction.
# The worker is single-flight and retires after 16 successful lookups.
used_keys=set()
refresh_keys=set()
class FullSelectionRequired(Exception):pass

def mark_used(cache,section,key,dtype):
    # relatime may skip frequent reads. Touch only the actual regular file.
    try:
        path=Path(cache._get_cache_fn(section,key,dtype))
        if path.parent.parent!=cache_root and path.parent!=cache_root:return
        if path.parent.is_symlink() or cache_root.is_symlink():return
        fd=os.open(path,os.O_RDONLY|os.O_NOFOLLOW|os.O_NONBLOCK)
        try:
            st=os.fstat(fd)
            if stat.S_ISREG(st.st_mode) and st.st_nlink==1 and st.st_uid==os.getuid():
                os.utime(fd,ns=(time.time_ns(),st.st_mtime_ns))
                note('recent')
            else:note('recency_skip')
        finally:os.close(fd)
    except Exception:note('recency_skip')

def install_cache(Cache):
    # Only the dedicated lookup subprocess uses this class.
    load0,store0=Cache.load,Cache.store
    def load(self,*a,**kw):
        global cache_hit
        player=len(a)>1 and str(a[1]).startswith('player:')
        if player:
            key=(str(a[0]),str(a[1]))
            if key in refresh_keys:
                note('refresh_key')
                return None
        try:value=load0(self,*a,**kw)
        except Exception:
            if not player:raise
            note('read_error')
            return None
        if player:
            if value:
                mark_used(self,*key,a[2] if len(a)>2 else kw.get('dtype','json'))
                used_keys.add(key)
                cache_hit=True
            note('hit' if value else 'miss')
        return value
    def store(self,*a,**kw):
        if len(a)<2 or not str(a[1]).startswith('player:'):return
        try:
            # Retain distinct recent player versions within the shared budget.
            prune()
            store0(self,*a,**kw)
            refresh_keys.discard((str(a[0]),str(a[1])))
            used_keys.discard((str(a[0]),str(a[1])))
            prune()
            note('stored' if present(self,a[0],a[1],a[3] if len(a)>3 else kw.get('dtype','json')) else 'empty')
        except Exception:
            note('write_error')
    Cache.load,Cache.store=load,store

def present(cache,section,key,dtype):
    # Confirm exactly this write without fetching the sample again.
    path=Path(cache._get_cache_fn(section,key,dtype))
    if path.parent!=cache_root and path.parent.parent!=cache_root:return False
    if cache_root.is_symlink() or path.parent.is_symlink():return False
    try:st=path.lstat()
    except FileNotFoundError:return False
    return (stat.S_ISREG(st.st_mode) and st.st_nlink==1 and st.st_uid==os.getuid()
            and 0<st.st_size<=limit and 0<=time.time_ns()-st.st_mtime_ns<max_age*1000000000)

if provider:
    try:
        from yt_dlp.cache import Cache
        install_cache(Cache)
    except Exception:provider=None
note('enabled' if provider else 'disabled')

# Only the private serial worker. No process-wide server tuning.
trim70=None
if sys.platform.startswith('linux'):
    try:
        import ctypes
        trim70=ctypes.CDLL(None).malloc_trim
        trim70.argtypes=[ctypes.c_size_t]
        trim70.restype=ctypes.c_int
    except Exception:trim70=None
def release70():
    gc.collect()
    if trim70:
        try:trim70(0)
        except Exception:pass

def snapshot():
    import resource
    me=resource.getrusage(resource.RUSAGE_SELF)
    sub=resource.getrusage(resource.RUSAGE_CHILDREN)
    return (time.monotonic(),me.ru_utime+me.ru_stime,sub.ru_utime+sub.ru_stime,me.ru_majflt+sub.ru_majflt)

class CheckUnavailable(Exception):pass

def playback_only(dl):
    # Trial only. Do not initiate a preliminary media transfer. The isolated
    # player must decode both tracks from FFmpeg before the trial may pass.
    original=dl.process_video_result
    def process(info,*pos,**kw):
        if info.get('availability')=='public' and info.get('is_live') and not info.get('has_drm') and not info.get('age_limit'):
            raise FullSelectionRequired()
        if (info.get('availability')!='public' or info.get('is_live')
                or info.get('live_status') not in ('not_live','was_live')
                or info.get('has_drm') or info.get('age_limit')):
            raise CheckUnavailable('not an unrestricted public VOD')
        saved=dl.params.copy()
        download=dl.dl
        def unexpected(*a,**k):
            raise CheckUnavailable('unexpected media probe')
        try:
            dl.params['check_formats']=False
            dl.dl=unexpected
            result=original(info,*pos,**kw)
            selected=result.get('requested_formats') or [result]
            if (len(selected) not in (1,2)
                    or not all(not f.get('has_drm') and f.get('protocol')=='https'
                               and str(f.get('url','')).startswith('https://') for f in selected)
                    or not all(any(f.get(k) not in (None,'none') for f in selected)
                               for k in ('vcodec','acodec'))):
                raise CheckUnavailable('incomplete selection')
            note('selected_only')
            return result
        finally:
            dl.params.clear()
            dl.params.update(saved)
            dl.dl=download
    dl.process_video_result=process

def lookup(args,expanded=False):
    global cache_hit
    cache_hit=False
    if provider:
        provider._ENABLE_PREPROCESSED_PLAYER_CACHE=False
        try:
            prune()
            args=['--cache-dir',str(cache_root)]+args
            provider._ENABLE_PREPROCESSED_PLAYER_CACHE=True
        except Exception:note('prune_error')
    opts=yt_dlp.parse_options(args).ydl_opts
    opts.update(quiet=True,no_warnings=True,dump_single_json=False)
    # Only the common 360p VOD path. The original CLI args remain intact.
    quick='-f' in args and args[args.index('-f')+1].startswith('bv[height<=360]+ba/')
    if expanded:
        opts.update(retries=0,extractor_retries=0,fragment_retries=0,socket_timeout=4)
    if quick and not expanded:
        opts['extractor_args']={'youtube':{'skip':['hls','dash']}}
    if trim70:release70()
    with yt_dlp.YoutubeDL(opts) as dl:
        if (quick and '--retries' in args and args[args.index('--retries')+1]=='1'
                and os.getenv('TV_VERIFY_MEDIA','1')=='1' and hasattr(dl,'process_video_result') and hasattr(dl,'dl')):
            playback_only(dl)
        info=dl.extract_info(args[-1],download=False)
        if not info or info.get('_type') in ('playlist','multi_video'):
            raise ValueError('no video')
        if quick:
            selected=info.get('requested_formats') or [info]
            if (info.get('is_live') or info.get('live_status') in ('is_upcoming','post_live')
                    or not 0 < (info.get('height') or 0) <= 360
                    or not all(x.get('url','').startswith('https://') for x in selected)
                    or not any(x.get('acodec') not in (None,'none') for x in selected)
                    or not any(x.get('vcodec') not in (None,'none') for x in selected)):
                raise CheckUnavailable('invalid selection')
        keys='id title duration is_live uploader channel channel_id uploader_avatar_url view_count timestamp upload_date comment_count thumbnail availability width height url http_headers vcodec acodec requested_formats requested_downloads'.split()
        small={k:info[k] for k in keys if k in info}
        small['chapters']=[{'title':str(c.get('title') or '')[:100],'start_time':c.get('start_time')} for c in (info.get('chapters') or [])[:150] if isinstance(c,dict)]
        for grid in (info.get('formats') or []):
            if grid.get('protocol')!='mhtml' or not grid.get('fragments'):continue
            cols,rows=grid.get('columns'),grid.get('rows')
            if not all(isinstance(n,int) and 0<n<=20 for n in (cols,rows)):continue
            fragments=grid['fragments'][:60]
            urls=[v.get('url') for v in fragments]
            seconds=fragments[0].get('duration') or 0
            if not seconds or not all(isinstance(u,str) and u.startswith('https://i.ytimg.com/sb/') and len(u)<1800 for u in urls):continue
            step=1/grid['fps'] if grid.get('fps') else seconds/(cols*rows)
            small['story100']={'rows':rows,'cols':cols,'step':step,'pages':urls}
            break
        small['tracks100']={}
        for group in ('subtitles','automatic_captions'):
            for lang,tracks in (info.get(group) or {}).items():
                code=lang.split('-')[0]
                if code not in ('ko','en') or code in small['tracks100']: continue
                for track in (tracks or []):
                    if track.get('ext')=='json3' and track.get('url'):
                        small['tracks100'][code]=track['url']
                        break
        # The Node consumer only reads these fields from selected tracks.
        for group in ('requested_formats','requested_downloads'):
            tracks=small.get(group)
            if isinstance(tracks,list):
                small[group]=[{k:f[k] for k in ('format_id','url','http_headers','width','height','vcodec','acodec') if k in f}
                              for f in tracks if isinstance(f,dict)]
        if not small.get('requested_formats') and not small.get('url') and not small.get('requested_downloads'):
            raise ValueError('no selection')
        return small
def refused66(exc):
    # Pass only a category to Node. Do not serialize the exception or request.
    for _ in range(5):
        if exc is None:break
        if getattr(exc,'status',None)==403 or getattr(exc,'code',None)==403:return True
        if re.search(r'\b(?:HTTP(?: Error)?|server returned|status code)\s*[:=]?\s*403\b|\b403 Forbidden\b',str(exc),re.I):return True
        exc=getattr(exc,'cause',None) or getattr(exc,'__cause__',None)
    return False
def category69(exc):
    if refused66(exc):return 'denied'
    if isinstance(exc,CheckUnavailable):return 'check'
    if isinstance(exc,FullSelectionRequired):return 'full'
    msg=str(exc).lower()
    if re.search(r'private video|members.only|sign.in|log.in|authentication|age.restrict|forbidden|unauthorized|permission|not available in your country|too many requests|\b(?:401|429)\b',msg):
        return 'restricted'
    if re.search(r'timeout|timed out|connection (?:reset|closed)|temporarily unavailable|network is unreachable',msg):return 'network'
    if re.search(r'no video formats|requested format|no formats|format is not available',msg):return 'format'
    if isinstance(exc,json.JSONDecodeError) or re.search(r'corrupt cache|invalid cached player',msg):return 'invalid'
    if isinstance(exc,MemoryError):return 'memory'
    return 'other'

def attempt69(args):
    global cache_hit
    foreground=('--retries' in args and args[args.index('--retries')+1]=='1' and
                '-f' in args and args[args.index('-f')+1].startswith(tuple('bv[height<='+h+']+ba/' for h in ('360','480','720'))))
    started=time.monotonic()
    try:return lookup(args)
    except Exception as first:
        if not foreground:raise
        kind=category69(first)
        note('issue_'+kind)
        if kind in ('denied','check','full'):raise
        if kind in ('restricted','memory'):raise CheckUnavailable('terminal') from first
        if not used_keys:raise
        if time.monotonic()-started>=12:raise CheckUnavailable('budget') from first
        if kind=='invalid':
            for key in used_keys:
                if len(refresh_keys)>=16:refresh_keys.pop()
                refresh_keys.add(key)
        used_keys.clear()
        cache_hit=False
    # Leave the exception scope before starting recovery. Release any large
    # extractor results held by its traceback. Use the original URL/selector.
    release70()
    note('recover_once')
    try:
        data=lookup(args,expanded=True)
    except Exception as second:
        note('failed_'+category69(second))
        if refused66(second):raise
        raise CheckUnavailable('recovery failed') from second
    note('recovered')
    return data

send({'ready':True})
for line in sys.stdin:
    used_keys.clear()
    cache_hit=False
    try:
        args=json.loads(line)
        if not isinstance(args,list) or not args:raise ValueError('selection')
        cache_hit=False
        if not re.fullmatch(r'https://www\.youtube\.com/watch\?v=[a-zA-Z0-9_-]{11}',args[-1]):
            raise ValueError('id')
        t0=snapshot()
        data=attempt69(args)
        t1=snapshot()
        send({'data':data,'reused':cache_hit,'timing':[max(0,round((b-a)*scale)) for a,b,scale in zip(t0,t1,(1000,1000,1000,1))]})
        del data
    except Exception as e:
        if refused66(e):
            send({'error':'access403'})
            release70()
            continue
        if isinstance(e,CheckUnavailable):
            category={'terminal':'terminal','budget':'budget','recovery failed':'exhausted'}.get(str(e),'checkUnavailable')
            send({'error':category})
            release70()
            continue
        if isinstance(e,FullSelectionRequired):
            note('format_fallback')
        elif used_keys:
            for key in used_keys:
                if len(refresh_keys)>=16:refresh_keys.pop()
                refresh_keys.add(key)
            note('refresh_pending')
        send({'error':type(e).__name__})
    release70()
`;
let worker=null, disabledUntil=0;
function stop(w) {
  if (!w || worker!==w) return;
  worker=null;
  clearTimeout(w.idle);
  if(w.job) w.job.finish(new Error('resolver unavailable'));
  killTree(w.child);
}
function idle(w) {
  clearTimeout(w.idle);
  w.idle=setTimeout(()=>stop(w),120000);
  w.idle.unref();
}
function warm(useVOD=worker ? worker.useVOD : true){
  if (worker && worker.useVOD!==useVOD && !worker.job) stop(worker);
  if (worker || Date.now()<disabledUntil || process.env.TV_NO_WARM==='1') return worker;
  // Limit this tuning to the helper's Node children.
  const env={...process.env};
  if(useVOD) env.PYTHONPATH='/opt/tv75';
  if(!env.NODE_OPTIONS) env.NODE_OPTIONS='--max-semi-space-size=16';
  if(!env.MALLOC_ARENA_MAX)env.MALLOC_ARENA_MAX='2';
  if(!env.MALLOC_TRIM_THRESHOLD_)env.MALLOC_TRIM_THRESHOLD_='262144';
  const child=spawn('/opt/media-tools/bin/python',['-u','-c',program],{env,detached:true,stdio:['pipe','pipe','ignore']});
  const w=worker={child,useVOD,started:Date.now(),ready:false,job:null,count:0};
  function fail(){if(worker===w){disabledUntil=Date.now()+60000;stop(w);}}
  child.on('error',fail);child.on('close',fail);child.stdin.on('error',fail);
  let buf='';
  child.stdout.setEncoding('utf8');
  child.stdout.on('data',chunk=>{
    if(worker!==w)return;
    buf+=chunk;
    if(buf.length>2097152)return fail();
    let end;
    while((end=buf.indexOf('\n'))>=0){
      let msg;
      try{msg=JSON.parse(buf.slice(0,end));}catch(_){return fail();}
      buf=buf.slice(end+1);
      if(msg.diag){
        if(w.job && w.job.phase)w.job.phase(msg.diag);
        if(msg.diag==='recover_once' && w.job && w.job.recover)w.job.recover();
        if(/^[a-z_]{1,24}$/.test(msg.diag))console.log('TV41 cache '+msg.diag);continue;}
      if(msg.ready){w.ready=true;continue;}
      if(!w.job)return fail();
      if(!msg.data){
        if(['terminal','budget','exhausted'].includes(msg.error)){
          const reason=msg.error==='budget'?'영상 주소 확인 timeout':'영상 주소 확인 실패';
          w.job.finish(Object.assign(new Error(reason),{checked:true}));
        }else if(msg.error==='checkUnavailable'){
          console.log('TV67 format unavailable');
          w.job.finish(Object.assign(new Error('영상 형식 확인 실패'),{checked:true}));
        }else if(msg.error==='access403'){
          console.log('TV66 denied '+(w.preparing?'idle':'lookup'));
          w.job.finish(Object.assign(new Error('HTTP 403'),{denied:true}));
        }else w.job.finish(new Error('full lookup required'));
        idle(w);
        continue;
      }
      if(Array.isArray(msg.timing) && msg.timing.length===4 && msg.timing.every(n=>Number.isSafeInteger(n)&&n>=0))
        console.log((w.preparing?'TV65 cost ':'TV48 request ')+msg.timing.join(' '));
      if(msg.reused)console.log('TV41 reused');
      w.job.finish(null,msg.data);
      if(++w.count>=16)stop(w);else idle(w);
    }
  });
  idle(w);
  return w;
}
// Login may import Python modules, but never requests a sample video.
// The first selection owns the worker even when its imports are still running.
// A new exclusive video socket supersedes prior exclusive selections only.
let foreground100='';
function select100(key){
  const old=foreground100;
  foreground100=key;
  for(let i=waiting.length-1;i>=0;i--){
    const t=waiting[i];
    if(t.key===key){waiting.splice(i,1);waiting.unshift(t);break;}
  }
  if(!old || old===key)return;
  const i=waiting.findIndex(t=>t.key===old);
  if(i>=0){const t=waiting.splice(i,1)[0];clearTimeout(t.timer);t.reject(Object.assign(new Error('superseded'),{aborted:true}));}
  const w=worker;
  if(w && w.job && w.key100===old && !w.background){w.cancelled=true;stop(w);}
}
function prioritize(key){

  const w=worker;
  if(!w || !w.background)return;
  if(w.background===key){w.promoted=true;w.background=null;return;}
  w.cancelled=true;
  stop(w);
}
// Never start an extra CLI extraction merely because another selection
// is running. Keep the slot through fallback, with one end-to-end deadline.
const waiting=[];
let active=false;
function releaseSlot(){
  const next=waiting.shift();
  if(!next){active=false;return;}
  clearTimeout(next.timer);
  next.accept();
}
async function resolve(args,background,key) {
  const entered=Date.now();
  if(active){
    if(background)throw new Error('preparation skipped');
    if(waiting.length>=4)throw new Error('lookup queue timeout');
    await new Promise((accept,reject)=>{
      const ticket={accept,reject,key};
      ticket.timer=setTimeout(()=>{
        const at=waiting.indexOf(ticket);
        if(at<0)return;
        waiting.splice(at,1);
        reject(new Error('lookup queue timeout'));
      },33000);
      if(key && key===foreground100)waiting.unshift(ticket);else waiting.push(ticket);
    });
    console.log('TV52 queued_ms '+(Date.now()-entered));
  }else active=true;
  try { return await perform(args,background,entered,key); }
  finally { releaseSlot(); }
}
async function perform(args,background,entered,key) {
  const start=Date.now();
  const budget=35000-(start-entered);
  if(budget<2000)throw new Error('lookup timeout');
  const i=args.indexOf('-f');
  const useVOD=i>=0 && /^bv\[height<=360\]\+ba\//.test(args[i+1]||'') && args.includes('--retries') && args[args.indexOf('--retries')+1]==='1';
  let w=warm(useVOD);
  if(w && w.useVOD!==useVOD) throw new Error('worker busy');
  if(w && !w.job){
    w.key100=key;
    w.promoted=false;
    w.background=background || null;
    clearTimeout(w.idle);
    try{
      const ready=w.ready;
      const value=await new Promise((accept,reject)=>{
        let lastPhase='start';
        const record=phase=>{
          if(!/^(?:hit|miss|stored|checked_av|recover_once|recovered|timeout|complete|error)$/.test(phase))return;
          let rss=0,swap=0,child=0;
          try{
            const fs=require('fs');
            const base='/proc/'+w.child.pid;
            const kb=(raw,k)=>Number((raw.match(new RegExp(k+':\\s+([0-9]+)'))||[])[1]||0);
            const raw=fs.readFileSync(base+'/status','utf8');
            rss=kb(raw,'VmRSS');swap=kb(raw,'VmSwap');
            for(const id of fs.readFileSync(base+'/task/'+w.child.pid+'/children','utf8').trim().split(/ +/)){
              if(/^[0-9]+$/.test(id))child+=kb(fs.readFileSync('/proc/'+id+'/status','utf8'),'VmRSS');
            }
          }catch{}
          console.log('TV70 phase '+phase+' '+lastPhase+' '+(Date.now()-start)+' '+rss+' '+swap+' '+child);
          lastPhase=phase;
        };
        const timer=setTimeout(()=>{record('timeout');stop(w)},budget-1000);
        let recoveryTimer=null, recovering=false;
        w.job={
          phase:record,
          recover(){
            if(recovering)return;
            recovering=true;
            recoveryTimer=setTimeout(()=>{
              console.log('TV41 cache failed_budget');
              stop(w);
            },10000);
          },
          finish(err,val){
            record(err?'error':'complete');
            clearTimeout(timer);
            if(recoveryTimer)clearTimeout(recoveryTimer);
            if(err && recovering && !err.denied)err.checked=true;
            w.job=null;w.background=null;err?reject(err):accept(val);
          }
        };
        w.child.stdin.write(JSON.stringify(args)+'\n');
      });
      console.log('RESOLVER '+(ready?'warm':'cold')+' '+(Date.now()-start));
      return {stdout:JSON.stringify(value)};
    }catch(err){
      if(err && (err.denied || err.checked))throw err;
      if(w.job)stop(w);
      if(w.promoted)background=null;
      if(w.cancelled)throw Object.assign(new Error('preparation cancelled'),{aborted:true});
    }
  }
  if(background)throw new Error('preparation skipped');
  const remaining=35000-(Date.now()-entered);
  if(remaining<2000)throw new Error('timeout');
  console.log('RESOLVER cli '+(Date.now()-start));
  return run(config.YT_DLP,args,{timeout:remaining});
}
process.on('exit',()=>stop(worker));
// Do not fetch an unrelated video before a viewer chooses one.
function startIdle(){}
module.exports={warm,resolve,prioritize,startIdle,select100};
