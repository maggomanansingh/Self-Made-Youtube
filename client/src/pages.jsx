import { useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowUpRight, Play, Heart, Eye, Clock3, Users, UploadCloud, MessageCircle, Send, Bookmark, Sparkles, TrendingUp, LockKeyhole, CheckCircle2, ImagePlus, Video, ArrowLeft, Plus, LoaderCircle, Trash2, Pencil, EyeOff, BarChart3, ListPlus } from "lucide-react";
import toast from "react-hot-toast";
import api,{payload,messageOf} from "./api";
import {useAuth} from "./context";
import {PageIntro,VideoGrid,GlassPanel,AuthLayout,Field,PlaylistMenu} from "./components";

const unwrapList=(res)=>{const d=payload(res); if(Array.isArray(d))return d; return d?.videos||d?.docs||d?.results||d?.comments||d?.tweets||d?.history||[]};
export function HomePage(){
 const [videos,setVideos]=useState([]),[history,setHistory]=useState([]),[loading,setLoading]=useState(true),[searchParams]=useSearchParams();
 const q=searchParams.get("q")||"";
 useEffect(()=>{
  let live=true;
  Promise.all([
   api.get("/videos",{params:{page:1,limit:24,...(q?{query:q}:{})}}),
   api.get("/users/history").catch(()=>null)
  ]).then(([videoResponse,historyResponse])=>{
   if(!live)return;
   setVideos(unwrapList(videoResponse));
   if(historyResponse){const list=unwrapList(historyResponse);setHistory(list.map(item=>item?.video||item?.videos||item).filter(Boolean).slice(0,4));}
  }).catch(error=>toast.error(messageOf(error))).finally(()=>live&&setLoading(false));
  return()=>{live=false};
 },[q]);
 const featured=videos[0];
 const releases=videos.slice(1,4);
 const continueItems=history.length?history:videos.slice(0,3);
 const owner=featured?.ownerDetails||(featured?.owner&&typeof featured.owner==="object"?featured.owner:{});
 return <section className="home-dashboard">
  <div className="home-main-column">
   <nav className="home-category-nav glass" aria-label="Discover sections">
    <Link className="category-active" to="/">For you</Link><Link to="/explore">Explore</Link><Link to="/subscriptions">Subscriptions</Link><Link to="/tweets">Creator posts</Link><Link to="/playlists">Collections</Link>
   </nav>
   {featured?<article className="featured-video glass" style={{"--featured-image":`url("${featured.thumbnail||"https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=1400"}")`}}>
    <div className="featured-shade"/>
    <div className="featured-topline"><span className="featured-pill"><Sparkles size={13}/> Featured for you</span><span className="featured-index">01 / {String(videos.length).padStart(2,"0")}</span></div>
    <div className="featured-copy"><span className="eyebrow">VYORA SPOTLIGHT</span><h1>{featured.title||"Discover your next story"}</h1><p>{featured.description||"Explore a new perspective from the VYORA creator community."}</p><div className="featured-meta"><span><Eye size={14}/> {Number(featured.views||0).toLocaleString()} views</span><span>{owner.username?("@"+owner.username):"VYORA creator"}</span></div><div className="featured-actions"><Link to={`/watch/${featured._id}`} className="primary-btn"><Play size={16} fill="currentColor"/> Watch now</Link><Link to="/playlists" className="soft-btn"><Bookmark size={16}/> Explore playlists</Link></div></div>
   </article>:<article className="featured-video featured-empty glass"><div className="featured-copy"><span className="eyebrow"><Sparkles size={13}/> YOUR WORLD, IN MOTION</span><h1>{q? `No videos found for “${q}”`:"Your next favourite story is waiting."}</h1><p>{q?"Try another search to discover more creators.":"Discover creators, explore fresh ideas and find videos worth coming back to."}</p><div className="featured-actions"><Link to="/explore" className="primary-btn">Explore VYORA <ArrowUpRight size={16}/></Link><Link to="/upload" className="soft-btn"><UploadCloud size={16}/> Share your story</Link></div></div></article>}
   <div className="home-section-heading"><div><span className="eyebrow">HANDPICKED FOR YOUR FEED</span><h2>You might like</h2></div><Link to="/explore" className="home-see-all">See all <ArrowUpRight size={15}/></Link></div>
   <VideoGrid videos={videos.slice(featured?1:0,5)} loading={loading}/>
  </div>
  <aside className="home-right-column">
   <section className="right-glass-panel glass"><div className="right-panel-heading"><div><span className="eyebrow">FRESHLY UPLOADED</span><h2>New releases</h2></div><Link to="/explore" aria-label="See all new releases"><ArrowUpRight size={17}/></Link></div>
    {releases.length?releases.map((video,index)=><Link to={`/watch/${video._id}`} className="release-item" key={video._id||index}><div className="release-thumb"><img src={video.thumbnail||"https://images.unsplash.com/photo-1492619375914-88005aa9e8fb?w=600"} alt=""/><span><Play size={12} fill="currentColor"/></span></div><div className="release-copy"><b>{video.title||"Untitled video"}</b><small>{Number(video.views||0).toLocaleString()} views</small></div></Link>):<p className="right-empty">{loading?"Loading new releases…":"New videos will appear here."}</p>}
   </section>
   <section className="right-glass-panel glass continue-panel"><div className="right-panel-heading"><div><span className="eyebrow">PICK UP WHERE YOU LEFT OFF</span><h2>Continue watching</h2></div><Clock3 size={18}/></div>
    {continueItems.length?continueItems.map((video,index)=><Link to={`/watch/${video._id}`} className="continue-item" key={video._id||index}><img src={video.thumbnail||"https://images.unsplash.com/photo-1492619375914-88005aa9e8fb?w=300"} alt=""/><span><b>{video.title||"Untitled video"}</b><small>{video.owner?.username?("@"+video.owner.username):"VYORA video"}</small></span><Play size={15}/></Link>):<p className="right-empty">Your viewing history will appear here.</p>}
   </section>
   <div className="home-side-note"><span className="side-note-orb"><Sparkles size={16}/></span><b>Made for your curiosity.</b><p>Find creators, ideas and stories that move you.</p></div>
  </aside>
 </section>;
}
export function ExplorePage(){return <HomePage/>}
export function LoginPage(){
 const {setUser,refreshUser}=useAuth(),nav=useNavigate();const [form,setForm]=useState({identity:"",password:""}),[busy,setBusy]=useState(false);
 const submit=async e=>{e.preventDefault();setBusy(true);try{const r=await api.post("/users/login",{...(form.identity.includes("@")?{email:form.identity}:{username:form.identity}),password:form.password});const d=payload(r);setUser(d?.user||d);await refreshUser();toast.success("Welcome back");nav("/")}catch(e){toast.error(messageOf(e))}finally{setBusy(false)}};
 return <AuthLayout title="Welcome back." subtitle="Pick up right where your curiosity left off."><form className="auth-form" onSubmit={submit}><Field label="Username or email" value={form.identity} onChange={e=>setForm({...form,identity:e.target.value})} placeholder="you@example.com" required/><Field label="Password" type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder="Enter your password" required/><button className="primary-btn full-btn" disabled={busy}>{busy?"Signing in…":"Sign in to VYORA"} <ArrowUpRight size={17}/></button><p className="auth-switch">New to VYORA? <Link to="/register">Create an account</Link></p></form></AuthLayout>;
}
export function RegisterPage(){
 const nav=useNavigate();const [form,setForm]=useState({fullname:"",email:"",username:"",password:""}),[avatar,setAvatar]=useState(null),[busy,setBusy]=useState(false);
 const submit=async e=>{e.preventDefault();if(!avatar){toast.error("Please choose an avatar image");return}setBusy(true);const data=new FormData();Object.entries(form).forEach(([k,v])=>data.append(k,v));data.append("avatar",avatar);try{await api.post("/users/register",data);toast.success("Account created — sign in to continue");nav("/login")}catch(e){toast.error(messageOf(e))}finally{setBusy(false)}};
 return <AuthLayout title="Your story starts here." subtitle="Create an account and find your people."><form className="auth-form" onSubmit={submit}><Field label="Full name" value={form.fullname} onChange={e=>setForm({...form,fullname:e.target.value})} placeholder="Your name" required/><Field label="Email address" type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="you@example.com" required/><Field label="Username" value={form.username} onChange={e=>setForm({...form,username:e.target.value})} placeholder="Choose a username" required/><Field label="Password" type="password" minLength="8" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder="At least 8 characters" required/><label className="file-field"><ImagePlus size={18}/><span>{avatar?avatar.name:"Choose a profile avatar"}</span><input type="file" accept="image/*" onChange={e=>setAvatar(e.target.files?.[0])}/></label><button className="primary-btn full-btn" disabled={busy}>{busy?"Creating account…":"Create your account"} <ArrowUpRight size={17}/></button><p className="auth-switch">Already part of VYORA? <Link to="/login">Sign in</Link></p></form></AuthLayout>;
}
export function WatchPage(){
 const {videoId}=useParams(),[video,setVideo]=useState(null),[comments,setComments]=useState([]),[comment,setComment]=useState(""),[liked,setLiked]=useState(false),[busy,setBusy]=useState(false);
 const owner=video?.ownerDetails || (video?.owner && typeof video.owner === "object" ? video.owner : {});
 const loadComments=()=>api.get(`/comments/${videoId}`,{params:{page:1,limit:30}}).then(r=>setComments(unwrapList(r))).catch(()=>{});
 useEffect(()=>{api.get(`/videos/${videoId}`).then(r=>{const data=payload(r);setVideo(Array.isArray(data)?data[0]||null:data?.video||data||null)}).catch(e=>toast.error(messageOf(e)));api.get("/likes/videos").then(r=>{const likedVideos=unwrapList(r);setLiked(likedVideos.some(item=>(item.videos?._id||item.video?._id)===videoId))}).catch(()=>{});loadComments()},[videoId]);
 const toggleLike=async()=>{try{await api.post(`/likes/toggle/v/${videoId}`);setLiked(v=>!v);toast.success(liked?"Like removed":"You liked this video")}catch(e){toast.error(messageOf(e))}};
 const addComment=async e=>{e.preventDefault();if(!comment.trim())return;setBusy(true);try{await api.post(`/comments/${videoId}`,{content:comment.trim()});setComment("");loadComments();toast.success("Comment added")}catch(e){toast.error(messageOf(e))}finally{setBusy(false)}};
 if(!video)return <div className="loading-page"><LoaderCircle className="spin" size={28}/> Loading your video…</div>;
 return <div className="watch-layout"><div className="watch-main"><div className="player-frame"><video src={video.videoFile||video.videoUrl||video.url} poster={video.thumbnail} controls autoPlay playsInline/></div><h1 className="watch-title">{video.title}</h1><div className="watch-toolbar"><div className="channel-mini"><img src={owner.avatar||"https://i.pravatar.cc/80?img=32"}/><div>{owner.username ? <Link to={`/channel/${owner.username}`} className="creator-channel-link">@{owner.username}</Link> : <b>Creator</b>}<small>{Number(video.views||0).toLocaleString()} views</small></div></div><div className="watch-actions"><button className={`pill-action ${liked?"selected":""}`} onClick={toggleLike}><Heart size={17} fill={liked?"currentColor":"none"}/> Like</button><PlaylistMenu videoId={videoId} /><button className="pill-action" onClick={()=>navigator.clipboard?.writeText(window.location.href).then(()=>toast.success("Link copied"))}><ArrowUpRight size={17}/> Share</button></div></div><GlassPanel className="description-panel"><p>{video.description||"No description added yet."}</p></GlassPanel><section className="comments-section"><h2>Conversation <span>{comments.length}</span></h2><form className="comment-form" onSubmit={addComment}><input value={comment} onChange={e=>setComment(e.target.value)} placeholder="Add something thoughtful…" /><button className="icon-send" disabled={busy||!comment.trim()}><Send size={17}/></button></form><div className="comment-list">{comments.map((c,i)=><div className="comment-row" key={c._id||i}><img src={c.ownerdetails?.avatar||c.owner?.avatar||c.user?.avatar||"https://i.pravatar.cc/80?img=5"}/><div><b>{c.ownerdetails?.username||c.owner?.username||c.user?.username||"VYORA member"}</b><p>{c.content}</p></div></div>)}</div></section></div><aside className="watch-aside"><div className="aside-card glass"><span className="eyebrow">NOW PLAYING</span><h3>Stay curious.</h3><p>Find more stories from creators around the world.</p><Link to="/" className="text-link">Back to discover <ArrowUpRight size={15}/></Link></div></aside></div>;
}
export function UploadPage(){
 const [form,setForm]=useState({title:"",description:""}),[videoFile,setVideoFile]=useState(null),[thumbnail,setThumbnail]=useState(null),[busy,setBusy]=useState(false),nav=useNavigate();
 const submit=async e=>{e.preventDefault();if(!videoFile||!thumbnail){toast.error("Add both a video and a thumbnail");return}const data=new FormData();data.append("title",form.title);data.append("description",form.description);data.append("videoFile",videoFile);data.append("thumbnail",thumbnail);setBusy(true);try{await api.post("/videos",data);toast.success("Your video is live");nav("/")}catch(e){toast.error(messageOf(e))}finally{setBusy(false)}};
 return <div className="narrow-page"><PageIntro eyebrow="CREATE SOMETHING" title="Bring your story to life." description="A good story deserves a great first frame. Upload yours below."/><GlassPanel><form className="stack-form" onSubmit={submit}><Field label="Video title" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="Give your video a name" required/><label className="field"><span>Description</span><textarea rows="5" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="What should viewers know?" required/></label><label className="dropzone"><Video size={26}/><b>{videoFile?videoFile.name:"Choose your video"}</b><small>MP4, MOV or WebM · select a video file</small><input type="file" accept="video/*" onChange={e=>setVideoFile(e.target.files?.[0])}/></label><label className="dropzone thumbnail-drop"><ImagePlus size={26}/><b>{thumbnail?thumbnail.name:"Add a thumbnail"}</b><small>A compelling thumbnail helps your story stand out</small><input type="file" accept="image/*" onChange={e=>setThumbnail(e.target.files?.[0])}/></label><button className="primary-btn full-btn" disabled={busy}>{busy?"Uploading…":"Publish video"} <UploadCloud size={18}/></button></form></GlassPanel></div>;
}
export function HistoryPage(){return <CollectionPage title="Your watch history" endpoint="/users/history" eyebrow="PICK UP WHERE YOU LEFT OFF" description="The stories you've spent time with."/>}
export function LikedPage(){return <CollectionPage title="Videos you love" endpoint="/likes/videos" eyebrow="SAVED WITH A HEART" description="All the videos you've liked, in one place."/>}
function CollectionPage({title,endpoint,eyebrow,description}) {
 const [items,setItems]=useState([]),[loading,setLoading]=useState(true);
 useEffect(()=>{
  let active=true;
  api.get(endpoint)
   .then(response=>{
    const list=unwrapList(response);
    const videos=endpoint==="/likes/videos"
     ?list.map(item=>item.videos||item.video).filter(Boolean)
     :list;
    if(active)setItems(videos);
   })
   .catch(error=>{if(active)toast.error(messageOf(error))})
   .finally(()=>{if(active)setLoading(false)});
  return ()=>{active=false};
 },[endpoint]);
 return <section className="content-section"><PageIntro eyebrow={eyebrow} title={title} description={description}/><VideoGrid videos={items} loading={loading}/></section>;
}
export function ChannelPage(){const {username}=useParams(),[profile,setProfile]=useState(null),[videos,setVideos]=useState([]),[subscribed,setSubscribed]=useState(false);useEffect(()=>{let active=true;setProfile(null);setVideos([]);setSubscribed(false);api.get(`/users/c/${username}`).then(async r=>{const d=payload(r);const p=Array.isArray(d)?d[0]:d?.user||d;if(!active)return;setProfile(p);setSubscribed(Boolean(p?.isSubscribed));if(!p?._id)return;const videosResponse=await api.get("/videos",{params:{userId:p._id,limit:30}});if(active)setVideos(unwrapList(videosResponse))}).catch(e=>{if(active)toast.error(messageOf(e))});return()=>{active=false}},[username]);const subscribe=async()=>{if(!profile?._id)return;try{await api.post(`/subscriptions/c/${profile._id}`);setSubscribed(v=>!v);toast.success(subscribed?"Unsubscribed":"Subscribed")}catch(e){toast.error(messageOf(e))}};return <><div className="channel-cover" style={{backgroundImage:`linear-gradient(90deg,rgba(13,13,29,.82),rgba(13,13,29,.1)),url(${profile?.coverImage||"https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=1600"})`}}/><div className="channel-header"><img src={profile?.avatar||"https://i.pravatar.cc/160?img=12"}/><div><span className="eyebrow">CREATOR CHANNEL</span><h1>{profile?.fullname||username}</h1><p>@{profile?.username||username} · {Number(profile?.subscribersCount||0).toLocaleString()} subscribers</p></div><button className="primary-btn subscribe-btn" onClick={subscribe}>{subscribed?"Subscribed":"Subscribe"}</button></div><PageIntro eyebrow="THE CREATOR'S CORNER" title="Latest uploads" description="Explore the videos shared on this channel."/><VideoGrid videos={videos}/></>}
export function TweetsPage(){const {user}=useAuth(),[tweets,setTweets]=useState([]),[content,setContent]=useState(""),[title,setTitle]=useState(""),[busy,setBusy]=useState(false);const load=()=>user?. _id&&api.get(`/tweets/user/${user._id}`).then(r=>setTweets(unwrapList(r))).catch(()=>{});useEffect(()=>{load()},[user]);const submit=async e=>{e.preventDefault();setBusy(true);try{await api.post("/tweets",{title,content});setTitle("");setContent("");load();toast.success("Post shared")}catch(e){toast.error(messageOf(e))}finally{setBusy(false)}};return <div className="narrow-page"><PageIntro eyebrow="QUICK THOUGHTS" title="The creator feed." description="Little ideas, updates, and moments from your corner of VYORA."/><GlassPanel><form className="stack-form" onSubmit={submit}><Field label="Post title" value={title} onChange={e=>setTitle(e.target.value)} placeholder="A thought worth sharing" required/><textarea rows="3" value={content} onChange={e=>setContent(e.target.value)} placeholder="What's on your mind?" required/><button className="primary-btn" disabled={busy}>Share post <Send size={16}/></button></form></GlassPanel><div className="tweet-list">{tweets.map((t,i)=><GlassPanel key={t._id||i}><span className="eyebrow">FROM YOUR COMMUNITY</span><h3>{t.title}</h3><p>{t.content}</p><small>{t.createdAt?new Date(t.createdAt).toLocaleString():"Recently"}</small></GlassPanel>)}</div></div>}
export function SubscriptionsPage(){const {user}=useAuth(),[channels,setChannels]=useState([]);useEffect(()=>{if(user?._id)api.get(`/subscriptions/u/${user._id}`).then(r=>setChannels(unwrapList(r))).catch(e=>toast.error(messageOf(e)))},[user]);return <div className="content-section"><PageIntro eyebrow="YOUR CREATOR CIRCLE" title="Subscriptions" description="The channels you chose to keep close."/><div className="creator-grid">{channels.map((c,i)=>{const u=c.user?.[0]||c.channel||c.channelDetails||c;return <GlassPanel key={u._id||i} className="creator-card"><img src={u.avatar||"https://i.pravatar.cc/100?img=32"}/><div><b>{u.fullname||u.username||"Creator"}</b><small>@{u.username||"creator"}</small></div><Link to={`/channel/${u.username}`} className="soft-btn">Visit channel</Link></GlassPanel>})}</div>{!channels.length&&<div className="empty-state"><Users size={28}/><h3>Your circle is waiting</h3><p>Subscribe to creators to see them here.</p></div>}</div>}
export function PlaylistsPage(){
 const {user}=useAuth();
 const [playlists,setPlaylists]=useState([]),[loading,setLoading]=useState(true);
 const [creating,setCreating]=useState(false),[busy,setBusy]=useState(false);
 const [form,setForm]=useState({name:"",description:""});
 const load=async()=>{
  if(!user?._id)return;
  setLoading(true);
  try{const response=await api.get(`/playlist/user/${user._id}`);setPlaylists(unwrapList(response));}
  catch(error){toast.error(messageOf(error));}
  finally{setLoading(false);}
 };
 useEffect(()=>{load();},[user?._id]);
 const create=async event=>{
  event.preventDefault();setBusy(true);
  try{await api.post("/playlist/",{name:form.name.trim(),description:form.description.trim()});setForm({name:"",description:""});setCreating(false);toast.success("Playlist created");await load();}
  catch(error){toast.error(messageOf(error));}
  finally{setBusy(false);}
 };
 const remove=async playlistId=>{
  if(!window.confirm("Delete this playlist? This cannot be undone."))return;
  try{await api.delete(`/playlist/${playlistId}`);setPlaylists(current=>current.filter(item=>item._id!==playlistId));toast.success("Playlist deleted");}
  catch(error){toast.error(messageOf(error));}
 };
 return <section className="content-section">
  <PageIntro eyebrow="YOUR PERSONAL COLLECTIONS" title="Your playlists" description="Collect videos into lists you can return to anytime." action={<button className="primary-btn" onClick={()=>setCreating(value=>!value)}><Plus size={16}/>{creating?"Close":"Create playlist"}</button>}/>
  {creating&&<GlassPanel className="playlist-create-panel"><form className="stack-form" onSubmit={create}><Field label="Playlist name" value={form.name} onChange={event=>setForm({...form,name:event.target.value})} placeholder="e.g. Learn something new" required/><label className="field"><span>Description</span><textarea rows="3" value={form.description} onChange={event=>setForm({...form,description:event.target.value})} placeholder="What is this playlist about?" required/></label><button className="primary-btn" disabled={busy}>{busy?"Creating…":"Create playlist"} <Plus size={16}/></button></form></GlassPanel>}
  {loading?<div className="loading-page"><LoaderCircle className="spin"/> Loading playlists…</div>:!playlists.length?<div className="empty-state"><div className="empty-icon"><Bookmark size={25}/></div><h3>No playlists yet</h3><p>Create your first playlist to keep your favorite videos organized.</p></div>:<div className="playlist-grid">{playlists.map(playlist=><GlassPanel key={playlist._id} className="playlist-card"><div className="playlist-card-icon"><ListPlus size={22}/></div><div className="playlist-card-copy"><h3>{playlist.name}</h3><p>{playlist.description}</p><small>{playlist.videos?.length||0} videos</small></div><div className="playlist-card-actions"><Link className="soft-btn" to={`/playlists/${playlist._id}`}>Open playlist <ArrowUpRight size={15}/></Link><button className="icon-btn danger-icon" title="Delete playlist" onClick={()=>remove(playlist._id)}><Trash2 size={16}/></button></div></GlassPanel>)}</div>}
 </section>;
}
export function PlaylistDetailPage(){
 const {playlistId}=useParams(),[playlist,setPlaylist]=useState(null),[videos,setVideos]=useState([]),[channelVideos,setChannelVideos]=useState([]),[selectedVideo,setSelectedVideo]=useState(""),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[editing,setEditing]=useState(false),[form,setForm]=useState({name:"",description:""});
 const load=async()=>{
  setLoading(true);
  try{
   const [playlistResponse,channelResponse]=await Promise.all([api.get(`/playlist/${playlistId}`),api.get("/dashboard/videos")]);
   const data=payload(playlistResponse);
   const current=Array.isArray(data)?data[0]:data?.playlist||data;
   setPlaylist(current);setForm({name:current?.name||"",description:current?.description||""});
   const ownedVideos=unwrapList(channelResponse);
   setChannelVideos(ownedVideos);
   // The playlist endpoint already returns populated video documents,
   // including each video's populated owner (username and avatar).
   // Use those objects directly so VideoCard can render creator details.
   setVideos(Array.isArray(current?.videos) ? current.videos.filter(Boolean) : []);
  }catch(error){toast.error(messageOf(error));}
  finally{setLoading(false);}
 };
 useEffect(()=>{load();},[playlistId]);
 const update=async event=>{event.preventDefault();setBusy(true);try{const response=await api.patch(`/playlist/${playlistId}`,{name:form.name.trim(),description:form.description.trim()});const data=payload(response);setPlaylist(data?.playlist||data);setEditing(false);toast.success("Playlist updated");}catch(error){toast.error(messageOf(error));}finally{setBusy(false);}};
 const addVideo=async()=>{
  if(!selectedVideo)return;
  setBusy(true);
  try{await api.patch(`/playlist/add/${selectedVideo}/${playlistId}`);setSelectedVideo("");toast.success("Video added to playlist");await load();}
  catch(error){toast.error(messageOf(error));}
  finally{setBusy(false);}
 };
 const removeVideo=async videoId=>{
  try{await api.patch(`/playlist/remove/${videoId}/${playlistId}`);setVideos(current=>current.filter(video=>video._id!==videoId));setPlaylist(current=>({...current,videos:(current?.videos||[]).filter(id=>(typeof id==="string"?id:id?._id)!==videoId)}));toast.success("Video removed");}
  catch(error){toast.error(messageOf(error));}
 };
 if(loading)return <div className="loading-page"><LoaderCircle className="spin"/> Loading playlist…</div>;
 if(!playlist)return <div className="empty-state"><h3>Playlist not found</h3><Link to="/playlists" className="soft-btn">Back to playlists</Link></div>;
 const available=channelVideos.filter(video=>video.isPublished!==false&&!(playlist.videos||[]).some(id=>(typeof id==="string"?id:id?._id)===video._id));
 return <section className="content-section">
  <Link to="/playlists" className="back-link"><ArrowLeft size={15}/> All playlists</Link>
  <PageIntro eyebrow="YOUR COLLECTION" title={playlist.name} description={playlist.description} action={<button className="soft-btn" onClick={()=>setEditing(value=>!value)}><Pencil size={15}/>{editing?"Cancel":"Edit details"}</button>}/>
  {editing&&<GlassPanel><form className="stack-form" onSubmit={update}><Field label="Playlist name" value={form.name} onChange={event=>setForm({...form,name:event.target.value})} required/><label className="field"><span>Description</span><textarea rows="3" value={form.description} onChange={event=>setForm({...form,description:event.target.value})} required/></label><button className="primary-btn" disabled={busy}>{busy?"Saving…":"Save changes"}</button></form></GlassPanel>}
  <GlassPanel className="playlist-add-panel"><div><span className="eyebrow">GROW THIS COLLECTION</span><h3>Add a video</h3><p>Choose one of your uploaded videos to add it here.</p></div><div className="playlist-add-controls"><select value={selectedVideo} onChange={event=>setSelectedVideo(event.target.value)}><option value="">Select one of your videos</option>{available.map(video=><option key={video._id} value={video._id}>{video.title}{video.isPublished===false?" · Unpublished":""}</option>)}</select><button className="primary-btn" disabled={!selectedVideo||busy} onClick={addVideo}><Plus size={15}/> Add</button></div></GlassPanel>
  <div className="playlist-video-heading"><h2>Videos in this playlist</h2><span>{videos.length} videos</span></div>
  <VideoGrid videos={videos} onRemove={removeVideo}/>
  {videos.length>0&&<div className="playlist-remove-list">{videos.map(video=><div key={video._id} className="playlist-remove-row"><span>{video.title}</span><button className="soft-btn danger-text" onClick={()=>removeVideo(video._id)}><Trash2 size={14}/> Remove</button></div>)}</div>}
 </section>;
}
export function DashboardPage(){
 const [stats,setStats]=useState(null),[videos,setVideos]=useState([]),[loading,setLoading]=useState(true),[busyId,setBusyId]=useState("");
 const load=async()=>{
  setLoading(true);
  try{const [statsResponse,videosResponse]=await Promise.all([api.get("/dashboard/stats"),api.get("/dashboard/videos")]);const data=payload(statsResponse);setStats(data?.stats||data);setVideos(unwrapList(videosResponse));}
  catch(error){toast.error(messageOf(error));}
  finally{setLoading(false);}
 };
 useEffect(()=>{load();},[]);
 const togglePublish=async video=>{
  setBusyId(video._id);
  try{const response=await api.patch(`/videos/toggle/publish/${video._id}`);const data=payload(response);setVideos(current=>current.map(item=>item._id===video._id?{...item,isPublished:data?.isPublished??!item.isPublished}:item));toast.success(data?.isPublished?"Video published":"Video unpublished");}
  catch(error){toast.error(messageOf(error));}
  finally{setBusyId("");}
 };
 const deleteVideo=async video=>{
  if(!window.confirm(`Delete "${video.title}" permanently?`))return;
  setBusyId(video._id);
  try{await api.delete(`/videos/${video._id}`);setVideos(current=>current.filter(item=>item._id!==video._id));toast.success("Video deleted");}
  catch(error){toast.error(messageOf(error));}
  finally{setBusyId("");}
 };
 const metrics=[["Published videos",stats?.totalVideos??0,Video],["Total views",stats?.totalViews??0,Eye],["Total likes",stats?.totalLikes??0,Heart],["Subscribers",stats?.totalSubscribers??0,Users]];
 if(loading)return <div className="loading-page"><LoaderCircle className="spin"/> Loading creator studio…</div>;
 return <section className="content-section dashboard-page">
  <PageIntro eyebrow="YOUR CREATOR SPACE" title="Creator studio" description="Track your channel and manage every upload." action={<Link to="/upload" className="primary-btn"><UploadCloud size={16}/> Upload video</Link>}/>
  <div className="dashboard-metrics">{metrics.map(([label,value,Icon])=><GlassPanel key={label} className="metric-card"><span className="metric-icon"><Icon size={19}/></span><div><small>{label}</small><strong>{Number(value).toLocaleString()}</strong></div></GlassPanel>)}</div>
  <div className="dashboard-section-heading"><div><span className="eyebrow">CONTENT MANAGEMENT</span><h2>Your videos</h2><p>Publish or unpublish videos, or remove uploads you no longer need.</p></div><span>{videos.length} uploads</span></div>
  {!videos.length?<div className="empty-state"><div className="empty-icon"><Video size={25}/></div><h3>Your studio is ready</h3><p>Upload your first video to start building your channel.</p><Link to="/upload" className="primary-btn">Upload a video</Link></div>:<div className="dashboard-video-list">{videos.map(video=><article className="dashboard-video-row glass" key={video._id}><img className="dashboard-thumb" src={video.thumbnail} alt=""/><div className="dashboard-video-info"><b>{video.title}</b><small>{Number(video.views||0).toLocaleString()} views · {video.createdAt?new Date(video.createdAt).toLocaleDateString():"Recently"}</small><span className={video.isPublished?"status-published":"status-draft"}>{video.isPublished?"Published":"Unpublished"}</span></div><div className="dashboard-video-actions">{video.isPublished&&<Link to={`/watch/${video._id}`} className="soft-btn"><Play size={14}/> View</Link>}<button className="soft-btn" disabled={busyId===video._id} onClick={()=>togglePublish(video)}>{video.isPublished?<EyeOff size={14}/>:<Eye size={14}/>} {video.isPublished?"Unpublish":"Publish"}</button><button className="icon-btn danger-icon" disabled={busyId===video._id} title="Delete video" onClick={()=>deleteVideo(video)}><Trash2 size={15}/></button></div></article>)}</div>}
 </section>;
}
export function ComingSoonPage({type="Playlists"}){return <div className="coming-page"><div className="coming-orbit"><Bookmark size={34}/></div><span className="eyebrow">IN THE WORKS</span><h1>{type}, coming into focus.</h1><p>This space is designed and ready for its next chapter. The backend {type.toLowerCase()} API is still being finalized, so this section will activate once its contract is ready.</p><Link to="/" className="primary-btn">Back to discovery <ArrowUpRight size={17}/></Link></div>}
export function NotFoundPage(){return <div className="coming-page"><span className="eyebrow">404 · LOST IN THE FEED</span><h1>This frame is missing.</h1><p>The page you're looking for doesn't exist or may have moved.</p><Link to="/" className="primary-btn">Go home <ArrowUpRight size={17}/></Link></div>}
