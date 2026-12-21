import { useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowUpRight, Play, Heart, Eye, Users, UploadCloud, MessageCircle, Send, Bookmark, Sparkles, TrendingUp, LockKeyhole, CheckCircle2, ImagePlus, Video, ArrowLeft, Plus, LoaderCircle } from "lucide-react";
import toast from "react-hot-toast";
import api,{payload,messageOf} from "./api";
import {useAuth} from "./context";
import {PageIntro,VideoGrid,GlassPanel,AuthLayout,Field} from "./components";

const unwrapList=(res)=>{const d=payload(res); if(Array.isArray(d))return d; return d?.videos||d?.docs||d?.results||d?.comments||d?.tweets||d?.history||[]};
export function HomePage(){
 const [videos,setVideos]=useState([]),[loading,setLoading]=useState(true),[searchParams]=useSearchParams();
 const q=searchParams.get("q")||"";
 useEffect(()=>{let live=true;api.get("/videos",{params:{page:1,limit:24,...(q?{query:q}:{})}}).then(r=>{if(live)setVideos(unwrapList(r))}).catch(e=>toast.error(messageOf(e))).finally(()=>live&&setLoading(false));return()=>{live=false}},[q]);
 return <><section className="hero glass"><div className="hero-glow"/><div className="hero-content"><span className="eyebrow"><Sparkles size={13}/> THE WORLD IS YOUR PLAYLIST</span><h1>Find your next<br/><em>favorite thing.</em></h1><p>Fresh perspectives, curious minds, and stories that stay with you. All in one place.</p><div className="hero-actions"><a href="#latest" className="primary-btn">Explore videos <ArrowUpRight size={17}/></a><Link to="/upload" className="soft-btn"><Play size={15}/> Share your story</Link></div><div className="hero-note"><span className="live-pulse"/> A community built around creativity</div></div><div className="hero-visual"><div className="hero-image image-a"><img src="https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=700" alt="Live concert"/></div><div className="hero-image image-b"><img src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600" alt="Creator working"/></div><div className="floating-play"><Play fill="currentColor" size={25}/></div><div className="floating-tag">✦ Curated for you</div></div></section>
 <section id="latest" className="content-section"><PageIntro eyebrow={q?"SEARCH RESULTS":"YOUR DAILY DOSE OF DISCOVERY"} title={q?`Results for “${q}”`:"Fresh on VYORA"} description="A little inspiration for wherever your curiosity takes you." action={<span className="section-count">{videos.length} videos <TrendingUp size={15}/></span>}/><VideoGrid videos={videos} loading={loading}/></section></>;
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
 return <div className="watch-layout"><div className="watch-main"><div className="player-frame"><video src={video.videoFile||video.videoUrl||video.url} poster={video.thumbnail} controls autoPlay playsInline/></div><h1 className="watch-title">{video.title}</h1><div className="watch-toolbar"><div className="channel-mini"><img src={owner.avatar||"https://i.pravatar.cc/80?img=32"}/><div>{owner.username ? <Link to={`/channel/${owner.username}`} className="creator-channel-link">@{owner.username}</Link> : <b>Creator</b>}<small>{Number(video.views||0).toLocaleString()} views</small></div></div><div className="watch-actions"><button className={`pill-action ${liked?"selected":""}`} onClick={toggleLike}><Heart size={17} fill={liked?"currentColor":"none"}/> Like</button><button className="pill-action" onClick={()=>navigator.clipboard?.writeText(window.location.href).then(()=>toast.success("Link copied"))}><ArrowUpRight size={17}/> Share</button></div></div><GlassPanel className="description-panel"><p>{video.description||"No description added yet."}</p></GlassPanel><section className="comments-section"><h2>Conversation <span>{comments.length}</span></h2><form className="comment-form" onSubmit={addComment}><input value={comment} onChange={e=>setComment(e.target.value)} placeholder="Add something thoughtful…" /><button className="icon-send" disabled={busy||!comment.trim()}><Send size={17}/></button></form><div className="comment-list">{comments.map((c,i)=><div className="comment-row" key={c._id||i}><img src={c.ownerdetails?.avatar||c.owner?.avatar||c.user?.avatar||"https://i.pravatar.cc/80?img=5"}/><div><b>{c.ownerdetails?.username||c.owner?.username||c.user?.username||"VYORA member"}</b><p>{c.content}</p></div></div>)}</div></section></div><aside className="watch-aside"><div className="aside-card glass"><span className="eyebrow">NOW PLAYING</span><h3>Stay curious.</h3><p>Find more stories from creators around the world.</p><Link to="/" className="text-link">Back to discover <ArrowUpRight size={15}/></Link></div></aside></div>;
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
  const load=async()=>{
   try {
    const response=await api.get(endpoint);
    const list=unwrapList(response);
    let videos=endpoint==="/likes/videos"?list.map(item=>item.videos||item.video).filter(Boolean):list;
    if(endpoint==="/likes/videos"){
     // The liked-videos aggregation currently returns only the owner's username.
     // Resolve each unique creator through the existing public channel endpoint
     // so VideoCard receives the avatar and full name from the backend.
     const usernames=[...new Set(videos.map(video=>video?.owner?.username).filter(Boolean))];
     const profiles=await Promise.all(usernames.map(async username=>{
      try {
       const profileResponse=await api.get(`/users/c/${encodeURIComponent(username)}`);
       const data=payload(profileResponse);
       return [username,data?.user||data];
      } catch {
       return [username,null];
      }
     }));
     const profileByUsername=new Map(profiles);
     videos=videos.map(video=>{
      const owner=video?.owner||{};
      const profile=profileByUsername.get(owner.username);
      return profile?{...video,ownerDetails:{...owner,...profile}}:video;
     });
    }
    if(active)setItems(videos);
   } catch(error) {
    if(active)toast.error(messageOf(error));
   } finally {
    if(active)setLoading(false);
   }
  };
  load();
  return ()=>{active=false};
 },[endpoint]);
 return <section className="content-section"><PageIntro eyebrow={eyebrow} title={title} description={description}/><VideoGrid videos={items} loading={loading}/></section>;
}
export function ChannelPage(){const {username}=useParams(),[profile,setProfile]=useState(null),[videos,setVideos]=useState([]),[subscribed,setSubscribed]=useState(false);useEffect(()=>{let active=true;setProfile(null);setVideos([]);setSubscribed(false);api.get(`/users/c/${username}`).then(async r=>{const d=payload(r);const p=Array.isArray(d)?d[0]:d?.user||d;if(!active)return;setProfile(p);setSubscribed(Boolean(p?.isSubscribed));if(!p?._id)return;const videosResponse=await api.get("/videos",{params:{userId:p._id,limit:30}});if(active)setVideos(unwrapList(videosResponse))}).catch(e=>{if(active)toast.error(messageOf(e))});return()=>{active=false}},[username]);const subscribe=async()=>{if(!profile?._id)return;try{await api.post(`/subscriptions/c/${profile._id}`);setSubscribed(v=>!v);toast.success(subscribed?"Unsubscribed":"Subscribed")}catch(e){toast.error(messageOf(e))}};return <><div className="channel-cover" style={{backgroundImage:`linear-gradient(90deg,rgba(13,13,29,.82),rgba(13,13,29,.1)),url(${profile?.coverImage||"https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=1600"})`}}/><div className="channel-header"><img src={profile?.avatar||"https://i.pravatar.cc/160?img=12"}/><div><span className="eyebrow">CREATOR CHANNEL</span><h1>{profile?.fullname||username}</h1><p>@{profile?.username||username} · {Number(profile?.subscribersCount||0).toLocaleString()} subscribers</p></div><button className="primary-btn subscribe-btn" onClick={subscribe}>{subscribed?"Subscribed":"Subscribe"}</button></div><PageIntro eyebrow="THE CREATOR'S CORNER" title="Latest uploads" description="Explore the videos shared on this channel."/><VideoGrid videos={videos}/></>}
export function TweetsPage(){const {user}=useAuth(),[tweets,setTweets]=useState([]),[content,setContent]=useState(""),[title,setTitle]=useState(""),[busy,setBusy]=useState(false);const load=()=>user?. _id&&api.get(`/tweets/user/${user._id}`).then(r=>setTweets(unwrapList(r))).catch(()=>{});useEffect(()=>{load()},[user]);const submit=async e=>{e.preventDefault();setBusy(true);try{await api.post("/tweets",{title,content});setTitle("");setContent("");load();toast.success("Post shared")}catch(e){toast.error(messageOf(e))}finally{setBusy(false)}};return <div className="narrow-page"><PageIntro eyebrow="QUICK THOUGHTS" title="The creator feed." description="Little ideas, updates, and moments from your corner of VYORA."/><GlassPanel><form className="stack-form" onSubmit={submit}><Field label="Post title" value={title} onChange={e=>setTitle(e.target.value)} placeholder="A thought worth sharing" required/><textarea rows="3" value={content} onChange={e=>setContent(e.target.value)} placeholder="What's on your mind?" required/><button className="primary-btn" disabled={busy}>Share post <Send size={16}/></button></form></GlassPanel><div className="tweet-list">{tweets.map((t,i)=><GlassPanel key={t._id||i}><span className="eyebrow">FROM YOUR COMMUNITY</span><h3>{t.title}</h3><p>{t.content}</p><small>{t.createdAt?new Date(t.createdAt).toLocaleString():"Recently"}</small></GlassPanel>)}</div></div>}
export function SubscriptionsPage(){const {user}=useAuth(),[channels,setChannels]=useState([]);useEffect(()=>{if(user?._id)api.get(`/subscriptions/u/${user._id}`).then(r=>setChannels(unwrapList(r))).catch(e=>toast.error(messageOf(e)))},[user]);return <div className="content-section"><PageIntro eyebrow="YOUR CREATOR CIRCLE" title="Subscriptions" description="The channels you chose to keep close."/><div className="creator-grid">{channels.map((c,i)=>{const u=c.user?.[0]||c.channel||c.channelDetails||c;return <GlassPanel key={u._id||i} className="creator-card"><img src={u.avatar||"https://i.pravatar.cc/100?img=32"}/><div><b>{u.fullname||u.username||"Creator"}</b><small>@{u.username||"creator"}</small></div><Link to={`/channel/${u.username}`} className="soft-btn">Visit channel</Link></GlassPanel>})}</div>{!channels.length&&<div className="empty-state"><Users size={28}/><h3>Your circle is waiting</h3><p>Subscribe to creators to see them here.</p></div>}</div>}
export function ComingSoonPage({type="Playlists"}){return <div className="coming-page"><div className="coming-orbit"><Bookmark size={34}/></div><span className="eyebrow">IN THE WORKS</span><h1>{type}, coming into focus.</h1><p>This space is designed and ready for its next chapter. The backend {type.toLowerCase()} API is still being finalized, so this section will activate once its contract is ready.</p><Link to="/" className="primary-btn">Back to discovery <ArrowUpRight size={17}/></Link></div>}
export function NotFoundPage(){return <div className="coming-page"><span className="eyebrow">404 · LOST IN THE FEED</span><h1>This frame is missing.</h1><p>The page you're looking for doesn't exist or may have moved.</p><Link to="/" className="primary-btn">Go home <ArrowUpRight size={17}/></Link></div>}
