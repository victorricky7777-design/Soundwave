import React, {useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {createClient} from '@supabase/supabase-js';
import {Activity,BadgeCheck,Music2,Users,Inbox,Shield,LogOut,RefreshCw,Wallet,Banknote} from 'lucide-react';
import './style.css';

const url=import.meta.env.VITE_SUPABASE_URL;
const key=import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase=url&&key?createClient(url,key):null;

const Tick=()=>(
  <svg width="18" height="18" viewBox="0 0 24 24" style={{verticalAlign:'-3px',marginLeft:5}}>
    <path fill="#20D5EC" d="M12 1.7l2.5 2 3.2-.3 1 3 3 1.2-1.2 3 1.2 3-3 1.2-1 3-3.2-.3-2.5 2-2.5-2-3.2.3-1-3-3-1.2L3.5 10 2.3 7l3-1.2 1-3 3.2.3z"/>
    <path fill="#fff" d="M10.6 15.6l-3-3 1.4-1.4 1.6 1.6 4.4-4.4 1.4 1.4z"/>
  </svg>
);

function App(){
 const [session,setSession]=useState(null),[role,setRole]=useState(null),
 [email,setEmail]=useState(''),[password,setPassword]=useState(''),
 [busy,setBusy]=useState(false),[error,setError]=useState(''),
 [tab,setTab]=useState('overview'),
 [stats,setStats]=useState({users:0,artists:0,tracks:0,feedback:0,payments:0}),
 [artists,setArtists]=useState([]),[tracks,setTracks]=useState([]),
 [payments,setPayments]=useState([]),[revenue,setRevenue]=useState([]),
 [activity,setActivity]=useState([]),[feedback,setFeedback]=useState([]);

 useEffect(()=>{if(!supabase)return;
  supabase.auth.getSession().then(({data})=>setSession(data.session));
  const {data:{subscription}}=supabase.auth.onAuthStateChange((_e,s)=>setSession(s));
  return()=>subscription.unsubscribe()},[]);

 useEffect(()=>{async function load(){if(!session||!supabase)return;
  const {data:p}=await supabase.from('profiles').select('role').eq('id',session.user.id).single();
  setRole(p?.role||'listener');}load()},[session]);

 async function signIn(e){e.preventDefault();setBusy(true);setError('');
  const {error}=await supabase.auth.signInWithPassword({email,password});
  if(error)setError(error.message);setBusy(false)}

 async function refresh(){if(!supabase)return;
  const tables=['profiles','artists','tracks','feedback','payments'];
  const vals=await Promise.all(tables.map(t=>supabase.from(t).select('*',{count:'exact',head:true})));
  setStats({users:vals[0].count||0,artists:vals[1].count||0,tracks:vals[2].count||0,feedback:vals[3].count||0,payments:vals[4].count||0});

  const [a,t,p,r,act,f]=await Promise.all([
   supabase.from('admin_artists_view').select('*').order('created_at',{ascending:false}),
   supabase.from('tracks').select('*').order('created_at',{ascending:false}).limit(50),
   supabase.from('admin_payments_view').select('*').order('created_at',{ascending:false}).limit(50),
   supabase.from('admin_revenue_summary').select('*'),
   supabase.from('admin_activity_feed').select('*').order('created_at',{ascending:false}).limit(50),
   supabase.from('feedback').select('*').order('created_at',{ascending:false}).limit(50)
  ]);
  setArtists(a.data||[]);setTracks(t.data||[]);setPayments(p.data||[]);
  setRevenue(r.data||[]);setActivity(act.data||[]);setFeedback(f.data||[]);
 }

 useEffect(()=>{if(session&&['founder','admin'].includes(role))refresh()},[session,role]);

 async function verifyArtist(artist){
  const comment=prompt('Verification comment','Verified by SOUNDWAVE');
  if(comment===null)return;
  const {error}=await supabase.from('artists').update({
   is_verified:true,verification_status:'approved',verification_badge:'blue',
   verified_at:new Date().toISOString(),verified_by:session.user.id,
   verification_comment:comment
  }).eq('id',artist.id);
  if(error)return alert(error.message);
  await supabase.from('verification_history').insert({
   artist_id:artist.id,action:'approved',performed_by:session.user.id,
   attribution:'Verified by SOUNDWAVE',comment
  });
  await supabase.from('admin_audit_logs').insert({
   actor_id:session.user.id,action:'artist_verified',
   target_type:'artist',target_id:artist.id,
   details:{artist_name:artist.artist_name,comment}
  });
  refresh();
 }

 if(!supabase)return <main className="center"><section className="login"><h1>SOUNDWAVE<span>.</span></h1><p>Configure Supabase environment variables.</p><code>VITE_SUPABASE_URL<br/>VITE_SUPABASE_ANON_KEY</code></section></main>;

 if(!session)return <main className="center"><form className="login" onSubmit={signIn}><div className="eyebrow">PRIVATE MANAGEMENT PORTAL</div><h1>SOUNDWAVE<span>.</span></h1><h2>WAVE ADMIN</h2><p>Sign in with an authorized founder or administrator account.</p><label>Email<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required/></label><label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required/></label>{error&&<div className="error">{error}</div>}<button disabled={busy}>{busy?'Signing in…':'Sign in securely'}</button><small>New accounts have no admin access by default.</small></form></main>;

 if(!role)return <main className="center"><section className="login"><h1>Loading…</h1></section></main>;

 if(!['founder','admin'].includes(role))return <main className="center"><section className="login"><h1>Access restricted</h1><p>This account does not have founder or administrator permissions.</p><button onClick={()=>supabase.auth.signOut()}>Sign out</button></section></main>;

 const nav=[
  ['overview','Overview',Activity],['artists','Users & artists',Users],
  ['verification','Verification',BadgeCheck],['music','Music releases',Music2],
  ['payments','Payments',Wallet],['revenue','Revenue',Banknote],
  ['feedback','Feedback',Inbox],['activity','Activity',Shield]
 ];

 const List=({title,sub,children,empty})=>(
  <article className="panel"><div className="panelhead"><div><h2>{title}</h2><p>{sub}</p></div></div>
  {children?.length?children:<div className="empty">{empty}</div>}</article>
 );

 return <main className="shell">
  <aside><div className="logo">SOUNDWAVE<span>.</span><small>WAVE ADMIN</small></div>
   <nav>{nav.map(([id,label,Icon])=>(
    <div key={id} className={tab===id?'active':''} onClick={()=>setTab(id)} style={{cursor:'pointer'}}>
     <Icon size={17}/> {label}</div>))}</nav>
   <button className="out" onClick={()=>supabase.auth.signOut()}><LogOut size={16}/> Sign out</button>
  </aside>

  <section className="main">
   <header><div><div className="eyebrow">CONTROL ROOM / {tab.toUpperCase()}</div>
    <h1>Welcome to WAVE ADMIN</h1><p>Private platform operations and activity monitoring.</p></div>
    <div className="headright"><span className="role">{role}</span>
    <button className="refresh" onClick={refresh}><RefreshCw size={16}/> Refresh</button></div>
   </header>

   <div className="notice"><Shield size={18}/> Protected administration area · Actions are authorized and auditable.</div>

   {tab==='overview'&&<>
    <div className="cards">
     {[['Registered users',stats.users,Users],['Artist profiles',stats.artists,BadgeCheck],
       ['Music releases',stats.tracks,Music2],['Payments',stats.payments,Wallet],
       ['Feedback items',stats.feedback,Inbox]].map(([label,value,Icon])=>(
      <article className="card" key={label}><Icon/><p>{label}</p><strong>{value}</strong></article>))}
    </div>
    <List title="Recent activity" sub="Artists, tracks, payments, feedback and admin actions." empty="No activity yet.">
     {activity.slice(0,10).map((ev,i)=>(
      <div className="event" key={i}><span className="dot"/><div>
       <b>{ev.type}: {ev.title||'Untitled'}</b>
       <small>{new Date(ev.created_at).toLocaleString()}</small></div></div>))}
    </List></>}

   {(tab==='artists'||tab==='verification')&&
    <List title={tab==='artists'?'Artists':'Artist verification'} sub="Award the blue tick. Verified by SOUNDWAVE." empty="No artists yet.">
     {artists.map(a=>(
      <div className="event" key={a.id}><span className="dot"/><div style={{flex:1}}>
       <b>{a.artist_name}{(a.is_verified||a.verification_status==='approved')&&<Tick/>}</b>
       <p>{a.bio||'No bio'} · Owner: {a.owner_username||'unknown'}
       {a.referred_by_username?` · Referred by ${a.referred_by_username}`:''}</p>
       <small>{a.verification_status||'not_submitted'} · {new Date(a.created_at).toLocaleString()}</small>
      </div>
      {!(a.is_verified||a.verification_status==='approved')&&
       <button onClick={()=>verifyArtist(a)}>Verify ✔</button>}
      </div>))}
    </List>}

   {tab==='music'&&<List title="Music releases" sub="Latest tracks." empty="No tracks yet.">
    {tracks.map(t=><div className="event" key={t.id}><span className="dot"/><div>
     <b>{t.title}</b><p>{t.genre||'No genre'} · {t.release_status}</p>
     <small>{new Date(t.created_at).toLocaleString()}</small></div></div>)}
   </List>}

   {tab==='payments'&&<List title="Payments from users" sub="Visa, Mastercard, mobile money and other providers." empty="No payments yet. Flutterwave not live.">
    {payments.map(p=><div className="event" key={p.id}><span className="dot"/><div>
     <b>{p.currency} {p.amount} · {p.status}</b>
     <p>{p.username||'unknown user'} · {p.provider||'no provider'} · {p.purpose||''}</p>
     <small>{p.provider_ref||''} {new Date(p.created_at).toLocaleString()}</small></div></div>)}
   </List>}

   {tab==='revenue'&&<List title="Revenue analytics" sub="Grouped by currency, provider and status." empty="No revenue yet.">
    {revenue.map((r,i)=><div className="event" key={i}><span className="dot"/><div>
     <b>{r.currency} {r.total_amount}</b>
     <p>{r.provider||'unknown'} · {r.status} · {r.transactions} transactions</p></div></div>)}
   </List>}

   {tab==='feedback'&&<List title="Feedback" sub="User feedback and support." empty="No feedback yet.">
    {feedback.map(f=><div className="event" key={f.id}><span className="dot"/><div>
     <b>{f.subject}</b><p>{f.category} · {f.status} · {f.message||''}</p>
     <small>{new Date(f.created_at).toLocaleString()}</small></div></div>)}
   </List>}

   {tab==='activity'&&<List title="Activity" sub="Full platform activity feed." empty="No activity yet.">
    {activity.map((ev,i)=><div className="event" key={i}><span className="dot"/><div>
     <b>{ev.type}: {ev.title||'Untitled'}</b>
     <small>{new Date(ev.created_at).toLocaleString()}</small></div></div>)}
   </List>}

   <p className="foot">SOUNDWAVE · Founder operations · Keep this portal private.</p>
  </section>
 </main>
}
createRoot(document.getElementById('root')).render(<App/>);
