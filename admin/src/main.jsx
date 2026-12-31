import React,{useEffect,useRef,useState} from 'react';
import{createRoot}from'react-dom/client';
import{createClient}from'@supabase/supabase-js';
import{Activity,BadgeCheck,Music2,Users,Inbox,Shield,LogOut,RefreshCw,Wallet,Banknote,Flag,MessageCircle,Settings,Mic,Send,Trash2,Square}from'lucide-react';
import'./style.css';
const url=import.meta.env.VITE_SUPABASE_URL,key=import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase=url&&key?createClient(url,key):null;
const Tick=()=><svg width="18" height="18" viewBox="0 0 24 24" style={{verticalAlign:'-3px',marginLeft:5}}><path fill="#20D5EC" d="M12 1.7l2.5 2 3.2-.3 1 3 3 1.2-1.2 3 1.2 3-3 1.2-1 3-3.2-.3-2.5 2-2.5-2-3.2.3-1-3-3-1.2L3.5 10 2.3 7l3-1.2 1-3 3.2.3z"/><path fill="#fff" d="M10.6 15.6l-3-3 1.4-1.4 1.6 1.6 4.4-4.4 1.4 1.4z"/></svg>;
const seasons={normal:'',christmas:' 🎄',newyear:' 🎆',easter:' 🐣',independence:' 🇺🇬'};
function Chart({activity}){
 const days=[...Array(7)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-(6-i));
  return{label:d.toLocaleDateString(undefined,{weekday:'short'}),value:activity.filter(a=>new Date(a.created_at).toDateString()===d.toDateString()).length}});
 const max=Math.max(1,...days.map(d=>d.value));
 return<article className="panel"><div className="panelhead"><div><h2>Activity chart</h2><p>Platform events, last 7 days.</p></div></div>
 <div style={{display:'flex',alignItems:'flex-end',gap:12,height:190,paddingTop:20}}>
 {days.map(d=><div key={d.label} style={{flex:1,textAlign:'center'}}><b>{d.value}</b><div style={{height:`${Math.max(8,d.value/max*130)}px`,margin:'8px 0',borderRadius:'10px 10px 4px 4px',background:'linear-gradient(180deg,#4ade80,#7c3aed)'}}/><small style={{color:'#aaa5c5'}}>{d.label}</small></div>)}
 </div></article>}
function App(){
 const[session,setSession]=useState(null),[role,setRole]=useState(null),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState(''),[tab,setTab]=useState('overview');
 const[stats,setStats]=useState({users:0,artists:0,tracks:0,feedback:0,payments:0});
 const[artists,setArtists]=useState([]),[tracks,setTracks]=useState([]),[payments,setPayments]=useState([]),[revenue,setRevenue]=useState([]),[activity,setActivity]=useState([]),[feedback,setFeedback]=useState([]),[board,setBoard]=useState([]),[boardEmail,setBoardEmail]=useState('');
 const[reports,setReports]=useState([]),[messages,setMessages]=useState(()=>JSON.parse(localStorage.getItem('boardChat')||'[]')),[chatText,setChatText]=useState(''),[recording,setRecording]=useState(false);
 const[member,setMember]=useState({email:'',phone:'',username:''});
 const[settings,setSettings]=useState(()=>JSON.parse(localStorage.getItem('waveSettings')||'{"appName":"SOUNDWAVE","season":"normal","uploads":true,"verification":true,"maintenance":false}'));
 const recorder=useRef(null),chunks=useRef([]);
 useEffect(()=>{localStorage.setItem('waveSettings',JSON.stringify(settings))},[settings]);
 useEffect(()=>{localStorage.setItem('boardChat',JSON.stringify(messages.filter(m=>!m.audioUrl?.startsWith('blob:'))))},[messages]);
 useEffect(()=>{if(!supabase)return;supabase.auth.getSession().then(({data})=>setSession(data.session));const{data:{subscription}}=supabase.auth.onAuthStateChange((_e,s)=>setSession(s));return()=>subscription.unsubscribe()},[]);
 useEffect(()=>{if(session)supabase.from('profiles').select('role,username').eq('id',session.user.id).single().then(({data})=>setRole(data?.role||'listener'))},[session]);
 async function signIn(e){e.preventDefault();setBusy(true);setError('');const{error}=await supabase.auth.signInWithPassword({email,password});if(error)setError(error.message);setBusy(false)}
 async function refresh(){
  const tables=['profiles','artists','tracks','feedback','payments'];
  const vals=await Promise.all(tables.map(t=>supabase.from(t).select('*',{count:'exact',head:true})));
  setStats({users:vals[0].count||0,artists:vals[1].count||0,tracks:vals[2].count||0,feedback:vals[3].count||0,payments:vals[4].count||0});
  const[a,t,p,r,act,f,b,rep,msg]=await Promise.all([
   supabase.from('admin_artists_view').select('*').order('created_at',{ascending:false}),
   supabase.from('tracks').select('*').order('created_at',{ascending:false}).limit(50),
   role==='founder'?supabase.from('admin_payments_view').select('*').order('created_at',{ascending:false}).limit(50):Promise.resolve({data:[]}),
   role==='founder'?supabase.from('admin_revenue_summary').select('*'):Promise.resolve({data:[]}),
   supabase.from('admin_activity_feed').select('*').order('created_at',{ascending:false}).limit(100),
   supabase.from('feedback').select('*').order('created_at',{ascending:false}).limit(50),
   supabase.from('admin_board_view').select('*'),
   supabase.from('reports').select('*').order('created_at',{ascending:false}).limit(50),
   supabase.from('board_messages').select('*').order('created_at',{ascending:true}).limit(200)]);
  setArtists(a.data||[]);setTracks(t.data||[]);setPayments(p.data||[]);setRevenue(r.data||[]);setActivity(act.data||[]);setFeedback(f.data||[]);setBoard(b.data||[]);setReports(rep.data||[]);
  if(msg.data?.length)setMessages(msg.data)}
 useEffect(()=>{if(session&&['founder','admin'].includes(role))refresh()},[session,role]);
 useEffect(()=>{if(!supabase)return;supabase.from('app_settings').select('*').eq('id',1).single().then(({data})=>{if(data)setSettings({appName:data.app_name,season:data.season,uploads:data.uploads,verification:data.verification,maintenance:data.maintenance})})},[]);
async function saveSettings(){const{error}=await supabase.from('app_settings').update({app_name:settings.appName,season:settings.season,uploads:settings.uploads,verification:settings.verification,maintenance:settings.maintenance,updated_at:new Date().toISOString()}).eq('id',1);alert(error?error.message:'Saved to main app 🌊')}
 async function verifyArtist(a){const comment=prompt('Verification comment','Verified by SOUNDWAVE');if(comment===null)return;
  const{error}=await supabase.from('artists').update({is_verified:true,verification_status:'approved',verification_badge:'blue',verified_at:new Date().toISOString(),verified_by:session.user.id,verification_comment:comment}).eq('id',a.id);
  if(error)return alert(error.message);
  await supabase.from('verification_history').insert({artist_id:a.id,action:'approved',performed_by:session.user.id,attribution:'Verified by SOUNDWAVE',comment});
  await supabase.from('admin_audit_logs').insert({actor_id:session.user.id,action:'artist_verified',target_type:'artist',target_id:a.id,details:{artist_name:a.artist_name,comment}});refresh()}
 async function changeRole(memberEmail,newRole){const{error}=await supabase.rpc('set_user_role_by_email',{target_email:memberEmail,new_role:newRole});if(error)alert(error.message);else{setBoardEmail('');refresh()}}
 async function addMember(e){e.preventDefault();if(member.email)return changeRole(member.email,'admin');
  const{error}=await supabase.rpc('set_user_role_by_phone_or_username',{target_phone:member.phone||null,target_username:member.username||null,new_role:'admin'});
  if(error)alert('Saved request: '+error.message);else{alert('Board member added 💥');setMember({email:'',phone:'',username:''});refresh()}}
 async function reportAction(r,status){const{error}=await supabase.from('reports').update({status}).eq('id',r.id);if(error)alert(error.message);else refresh()}
 async function sendMessage(e){e.preventDefault();if(!chatText.trim())return;
  const m={id:Date.now(),sender_id:session.user.id,sender_name:session.user.email,message:chatText.trim(),created_at:new Date().toISOString()};
  setMessages(x=>[...x,m]);setChatText('');
  await supabase.from('board_messages').insert({sender_id:m.sender_id,sender_name:m.sender_name,message:m.message})}
 async function toggleVoice(){
  if(recording){recorder.current.stop();setRecording(false);return}
  try{const stream=await navigator.mediaDevices.getUserMedia({audio:true});chunks.current=[];
   recorder.current=new MediaRecorder(stream);
   recorder.current.ondataavailable=e=>chunks.current.push(e.data);
   recorder.current.onstop=()=>{stream.getTracks().forEach(t=>t.stop());
    const audioUrl=URL.createObjectURL(new Blob(chunks.current,{type:'audio/webm'}));
    setMessages(x=>[...x,{id:Date.now(),sender_id:session.user.id,sender_name:session.user.email,audioUrl,created_at:new Date().toISOString()}])};
   recorder.current.start();setRecording(true)}catch{alert('Allow microphone permission Bro 🎤')}}
 if(!supabase)return<main className="center"><section className="login"><h1>SOUNDWAVE<span>.</span></h1><p>Configure Supabase environment variables.</p></section></main>;
 if(!session)return<main className="center"><form className="login" onSubmit={signIn}><div className="eyebrow">PRIVATE MANAGEMENT PORTAL</div><h1>{settings.appName}{seasons[settings.season]}<span>.</span></h1><h2>WAVE ADMIN</h2><p>Sign in with an authorized founder or partner account.</p><label>Email<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required/></label><label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required/></label>{error&&<div className="error">{error}</div>}<button disabled={busy}>{busy?'Signing in…':'Sign in securely'}</button><small>Partners use their own account. Money is founder-only.</small></form></main>;
 if(!role)return<main className="center"><section className="login"><h1>Loading…</h1></section></main>;
 if(!['founder','admin'].includes(role))return<main className="center"><section className="login"><h1>Access restricted</h1><p>This account is not a board member yet.</p><button onClick={()=>supabase.auth.signOut()}>Sign out</button></section></main>;
 const nav=[['overview','Overview',Activity],['artists','Users & artists',Users],['verification','Verification',BadgeCheck],['music','Music releases',Music2],['payments','Payments',Wallet],['revenue','Revenue',Banknote],['board','Board members',Users],['reports','Reports',Flag],['chat','Group Chat',MessageCircle],['feedback','Feedback',Inbox],['activity','Activity',Shield],['settings','Settings',Settings]]
  .filter(([id])=>role==='founder'||!['payments','revenue','settings'].includes(id));
 const List=({title,sub,children,empty})=><article className="panel"><div className="panelhead"><div><h2>{title}</h2><p>{sub}</p></div></div>{children?.length?children:<div className="empty">{empty}</div>}</article>;
 const input={flex:1,minWidth:200,padding:12,borderRadius:12,background:'#0d0b1c',color:'#fff',border:'1px solid #40345f'};
 const btn={padding:'12px 16px',borderRadius:12,border:0,fontWeight:800,background:'linear-gradient(100deg,#7c3aed,#20d5ec)',color:'#fff',cursor:'pointer'};
 return<main className="shell">
 <aside><div className="logo">{settings.appName}{seasons[settings.season]}<span>.</span><small>WAVE ADMIN</small></div>
 <nav>{nav.map(([id,label,Icon])=><div key={id} className={tab===id?'active':''} onClick={()=>setTab(id)} style={{cursor:'pointer'}}><Icon size={17}/>{label}</div>)}</nav>
 <button className="out" onClick={()=>supabase.auth.signOut()}><LogOut size={16}/>Sign out</button></aside>
 <section className="main">
 <header><div><div className="eyebrow">CONTROL ROOM / {tab.toUpperCase()}</div><h1>Welcome to WAVE ADMIN</h1><p>{role==='founder'?'Full founder control, including money.':'Partner access. Money and Settings are founder-only.'}</p></div>
 <div className="headright"><span className="role">{role}</span><button className="refresh" onClick={refresh}><RefreshCw size={16}/>Refresh</button></div></header>
 <div className="notice"><Shield size={18}/>Protected board area · Actions are authorized and auditable.</div>
 {tab==='overview'&&<><div className="cards">{[['Registered users',stats.users,Users],['Artist profiles',stats.artists,BadgeCheck],['Music releases',stats.tracks,Music2],['Payments',stats.payments,Wallet],['Feedback items',stats.feedback,Inbox]].filter(([label])=>role==='founder'||label!=='Payments').map(([label,value,Icon])=><article className="card" key={label}><Icon/><p>{label}</p><strong>{value}</strong></article>)}</div><Chart activity={activity}/>
 <List title="Recent activity" sub="Artists, tracks, feedback and board actions." empty="No activity yet.">{activity.slice(0,10).map((ev,i)=><div className="event" key={i}><span className="dot"/><div><b>{ev.type}: {ev.title||'Untitled'}</b><small>{new Date(ev.created_at).toLocaleString()}</small></div></div>)}</List></>}
 {(tab==='artists'||tab==='verification')&&<List title={tab==='artists'?'Artists':'Artist verification'} sub="Award the blue tick. Verified by SOUNDWAVE." empty="No artists yet.">
  {artists.map(a=><div className="event" key={a.id}><span className="dot"/><div style={{flex:1}}><b>{a.artist_name}{(a.is_verified||a.verification_status==='approved')&&<Tick/>}</b><p>{a.bio||'No bio'} · Owner: {a.owner_username||'unknown'}{a.referred_by_username?` · Referred by ${a.referred_by_username}`:''}</p><small>{a.verification_status||'not_submitted'} · {new Date(a.created_at).toLocaleString()}</small></div>{!(a.is_verified||a.verification_status==='approved')&&<button onClick={()=>verifyArtist(a)}>Verify ✔</button>}</div>)}</List>}
 {tab==='music'&&<List title="Music releases" sub="Latest tracks." empty="No tracks yet.">{tracks.map(t=><div className="event" key={t.id}><span className="dot"/><div><b>{t.title}</b><p>{t.genre||'No genre'} · {t.release_status}</p><small>{new Date(t.created_at).toLocaleString()}</small></div></div>)}</List>}
{tab==='payments'&&role==='founder'&&<List title="Payments from users" sub="Founder only." empty="No payments yet.">{payments.map(p=><div className="event" key={p.id}><span className="dot"/><div><b>{p.currency} {Number(p.amount).toLocaleString()} · {p.status}</b><p>{p.display_name||p.username||'unknown user'} · {p.provider||'no provider'} · {p.purpose||''}</p><small>{p.provider_ref||''} {new Date(p.created_at).toLocaleString()}</small></div></div>)}</List>}
{tab==='revenue'&&role==='founder'&&<><Chart activity={activity}/><List title="Revenue analytics" sub="Founder only." empty="No revenue yet.">{revenue.map((r,i)=><div className="event" key={i}><span className="dot"/><div><b>{r.currency} {r.total_amount}</b><p>{r.provider||'unknown'} · {r.status} · {r.transactions} transactions</p></div></div>)}</List></>}
{tab==='board'&&<article className="panel"><div className="panelhead"><div><h2>Board members</h2><p>Only Founder adds members. Email OR phone + username.</p></div></div>
{board.map(m=><div className="event" key={m.id}><span className="dot"/><div style={{flex:1}}><b>{m.username||m.email}</b><p>{m.email} · {m.role}</p></div>{role==='founder'&&m.role==='admin'&&<button onClick={()=>changeRole(m.email,'listener')}>Revoke</button>}</div>)}
{role==='founder'&&<form onSubmit={addMember} style={{display:'flex',gap:10,marginTop:18,flexWrap:'wrap'}}>
<input style={input} placeholder="Email (option 1)" value={member.email} onChange={e=>setMember({...member,email:e.target.value})}/>
<input style={input} placeholder="Phone (option 2)" value={member.phone} onChange={e=>setMember({...member,phone:e.target.value})}/>
<input style={input} placeholder="Username" value={member.username} onChange={e=>setMember({...member,username:e.target.value})}/>
<button style={btn}>Add board member 💥</button></form>}
<p style={{color:'#aaa5c5',fontSize:12}}>You initiate it. They sign in with username + temporary PIN, then change PIN.</p></article>}
{tab==='reports'&&<List title="Reports" sub="Visible to all panel members." empty="No reports yet.">
{reports.map(r=><div className="event" key={r.id}><span className="dot"/><div style={{flex:1}}><b>{r.target_type||'Report'}: {r.reason||r.title||'Reported content'}</b><p>{r.details||r.message||''} · Reported by {r.reporter_name||r.reporter_id||'user'} · {r.status||'pending'}</p><small>{new Date(r.created_at).toLocaleString()}</small></div>
<button onClick={()=>reportAction(r,'removed')}>Remove</button><button onClick={()=>reportAction(r,'dismissed')}>Dismiss</button><button onClick={()=>reportAction(r,'banned')}>Ban</button></div>)}</List>}
  {tab==='chat'&&<article className="panel"><div className="panelhead"><div><h2>Board Group Chat 💬</h2><p>Panel members only. Text + voice notes.</p></div></div>
<div className="chatbox">{messages.length?messages.map(m=><div key={m.id} className={m.sender_id===session.user.id?'bubble mine':'bubble'}>
<small>{m.sender_name||'Board member'}</small>{m.message&&<p>{m.message}</p>}{(m.audioUrl||m.audio_url)&&<audio controls src={m.audioUrl||m.audio_url}/>}
<small>{new Date(m.created_at).toLocaleTimeString()} {m.sender_id===session.user.id?'✓✓':''}</small>
{role==='founder'&&<button onClick={()=>setMessages(x=>x.filter(y=>y.id!==m.id))}><Trash2 size={14}/></button>}</div>):<div className="empty">No messages yet. Start the group chat Bro 💬</div>}</div>
<form onSubmit={sendMessage} className="chatbar"><input value={chatText} onChange={e=>setChatText(e.target.value)} placeholder="Message board group..."/>
<button type="button" onClick={toggleVoice}>{recording?<Square size={18}/>:<Mic size={18}/>}</button><button style={btn}><Send size={18}/></button></form>
{recording&&<p>🔴 Recording voice note... tap square to send</p>}</article>}
{tab==='feedback'&&<List title="Feedback" sub="User feedback and support." empty="No feedback yet.">{feedback.map(f=><div className="event" key={f.id}><span className="dot"/><div><b>{f.subject}</b><p>{f.category} · {f.status} · {f.message||''}</p><small>{new Date(f.created_at).toLocaleString()}</small></div></div>)}</List>}
{tab==='activity'&&<><Chart activity={activity}/><List title="Activity" sub="Full platform activity feed." empty="No activity yet.">{activity.map((ev,i)=><div className="event" key={i}><span className="dot"/><div><b>{ev.type}: {ev.title||'Untitled'}</b><small>{new Date(ev.created_at).toLocaleString()}</small></div></div>)}</List></>}
{tab==='settings'&&role==='founder'&&<article className="panel"><div className="panelhead"><div><h2>Settings 🔒</h2><p>Founder only.</p></div></div>
<div style={{display:'grid',gap:14}}>
<label>App name<input style={{...input,width:'100%',marginTop:6}} value={settings.appName} onChange={e=>setSettings({...settings,appName:e.target.value})}/></label>
<label>Season Mode / festive logo<select style={{...input,width:'100%',marginTop:6}} value={settings.season} onChange={e=>setSettings({...settings,season:e.target.value})}>
<option value="normal">Normal</option><option value="christmas">Christmas 🎄</option><option value="newyear">New Year 🎆</option><option value="easter">Easter 🐣</option><option value="independence">Independence 🇺🇬</option></select></label>
{[['uploads','Music uploads'],['verification','Verification'],['maintenance','Maintenance mode']].map(([k,label])=><label key={k} style={{display:'flex',justifyContent:'space-between'}}>{label}<input type="checkbox" checked={settings[k]} onChange={e=>setSettings({...settings,[k]:e.target.checked})}/></label>)}
<button style={btn} onClick={saveSettings}>Save settings</button>
</div></article>}
<p className="foot">SOUNDWAVE · Board operations · Keep this portal private.</p>
</section></main>}
createRoot(document.getElementById('root')).render(<App/>);
