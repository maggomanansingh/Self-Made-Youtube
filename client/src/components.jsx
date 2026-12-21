import { motion } from "framer-motion";
import { Link, NavLink } from "react-router-dom";
import { Home, Compass, Clock3, Heart, Radio, LayoutDashboard, ListVideo, Upload, Search, Sun, Moon, Menu, X, LogIn, UserRound, LogOut, Sparkles, Play, Film, Settings2, MessageSquare, ListPlus, Check, ArrowUpRight } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth, useTheme } from "./context";
import toast from "react-hot-toast";
import api,{payload,messageOf} from "./api";

export function Logo({ compact = false }) {
  return <Link to="/" className="brand" aria-label="VYORA home"><img src="/vyora-mark.svg" /><span>VYORA</span>{!compact && <small>YOUR WORLD, IN MOTION</small>}</Link>;
}
const navItems = [
  [Home,"Discover","/"], [Compass,"Explore","/explore"], [Radio,"Subscriptions","/subscriptions"],
  [Clock3,"History","/history"], [Heart,"Liked videos","/liked-videos"], [MessageSquare,"Creator posts","/tweets"], [ListVideo,"Playlists","/playlists"],
  [LayoutDashboard,"Creator studio","/dashboard"]
];
export function Sidebar({ open, onClose }) {
  const { user } = useAuth();
  return <><div className={`sidebar-backdrop ${open ? "show" : ""}`} onClick={onClose}/><aside className={`sidebar glass ${open ? "open" : ""}`}>
    <div className="side-top"><Logo compact/><button className="icon-btn mobile-only" onClick={onClose}><X size={18}/></button></div>
    <p className="side-label">MENU</p>
    <nav className="side-nav">{navItems.map(([Icon,label,to])=><NavLink end={to==="/"} key={to} to={to} onClick={onClose} className={({isActive})=>`nav-link ${isActive?"active":""}`}><Icon size={18}/><span>{label}</span>{label==="Creator studio" && <span className="soon-dot"/>}</NavLink>)}</nav>
    <div className="side-divider"/>
    <p className="side-label">YOUR SPACE</p>
    <NavLink to={user ? `/channel/${user.username}` : "/login"} onClick={onClose} className="nav-link"><UserRound size={18}/><span>My channel</span></NavLink>
    <div className="side-promo"><div className="promo-orb"><Sparkles size={19}/></div><strong>Make something memorable.</strong><p>Your next story deserves an audience.</p><Link to="/upload" className="promo-link" onClick={onClose}>Start creating <span>↗</span></Link></div>
    <div className="side-foot">© 2026 VYORA <span>Made for creators</span></div>
  </aside></>;
}
export function Navbar({ onMenu }) {
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const [query,setQuery] = useState("");
  const [profileOpen,setProfileOpen] = useState(false);
  const search = (e) => { e.preventDefault(); if(query.trim()) window.location.href = `/?q=${encodeURIComponent(query.trim())}`; };
  const signOut = async () => { try { await logout(); toast.success("Signed out successfully"); window.location.href="/"; } catch { toast.error("Could not sign out"); } };
  return <header className="topbar glass">
    <div className="nav-left"><button className="icon-btn menu-btn" onClick={onMenu}><Menu size={20}/></button><Logo/></div>
    <form className="searchbox" onSubmit={search}><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search videos, creators..." aria-label="Search videos"/><kbd>↵</kbd></form>
    <div className="nav-actions">
      <button className="icon-btn theme-toggle" onClick={toggleTheme} aria-label="Toggle light and dark mode" title={`Switch to ${theme==="dark"?"light":"dark"} mode`}>{theme==="dark"?<Sun size={19}/>:<Moon size={19}/>}</button>
      <Link to="/upload" className="upload-nav"><Upload size={16}/><span>Create</span></Link>
      {user ? <div className="profile-wrap"><button className="avatar-button" onClick={()=>setProfileOpen(v=>!v)}><img src={user.avatar || "https://i.pravatar.cc/80?img=12"} alt="Profile"/><span className="online-dot"/></button>{profileOpen && <div className="profile-menu glass"><strong>{user.fullname || user.username}</strong><small>@{user.username}</small><Link to={`/channel/${user.username}`} onClick={()=>setProfileOpen(false)}>My channel</Link><button onClick={signOut}><LogOut size={15}/> Sign out</button></div>}</div> : <Link to="/login" className="login-nav"><LogIn size={16}/> Sign in</Link>}
    </div>
  </header>;
}
export function PageIntro({ eyebrow, title, description, action }) {
  return <motion.div className="page-intro" initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{duration:.45}}><div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1>{description&&<p>{description}</p>}</div>{action}</motion.div>;
}
export function VideoCard({ video, index=0, onRemove }) {
  const id=video?._id || video?.id;
  const owner=video?.ownerDetails || (video?.owner && typeof video.owner === "object" ? video.owner : {});
  const thumb=video?.thumbnail || video?.thumbnailUrl || "https://images.unsplash.com/photo-1492619375914-88005aa9e8fb?w=900";
  const stats=[video?.views != null ? `${Number(video.views).toLocaleString()} views` : null,video?.createdAt ? new Date(video.createdAt).toLocaleDateString() : null].filter(Boolean).join(" · ") || "Creator video";
  return <motion.article className="video-card" initial={{opacity:0,y:18}} animate={{opacity:1,y:0}} transition={{delay:Math.min(index*.045,.3),duration:.4}} whileHover={{y:-5}}>
    <Link to={id? `/watch/${id}` : "#"} className="thumb-wrap"><img src={thumb} alt={video?.title || "Video thumbnail"} loading="lazy"/><span className="play-overlay"><Play fill="currentColor" size={22}/></span>{video?.duration&&<span className="duration">{video.duration}</span>}</Link>
    <div className="video-meta"><img className="creator-avatar" src={owner?.avatar || "https://i.pravatar.cc/80?img=32"} alt=""/><div className="video-copy"><Link to={id?`/watch/${id}`:"#"} className="video-title">{video?.title || "Untitled video"}</Link><span>{owner?.fullname || owner?.username || "VYORA creator"}</span><span>{stats}</span></div>{onRemove && <button className="video-remove-btn" type="button" onClick={()=>onRemove(id)} title="Remove from playlist"><X size={15}/> Remove</button>}</div>
  </motion.article>;
}
export function VideoGrid({ videos=[], loading=false, onRemove }) {
  if(loading) return <div className="video-grid">{Array.from({length:6}).map((_,i)=><div className="skeleton-card" key={i}><div className="skeleton thumb-skeleton"/><div className="skeleton-line"/><div className="skeleton-line short"/></div>)}</div>;
  if(!videos.length) return <div className="empty-state"><div className="empty-icon"><Film size={26}/></div><h3>Nothing playing yet</h3><p>There are no videos here right now. Check back soon or explore another corner.</p></div>;
  return <div className="video-grid">{videos.map((v,i)=><VideoCard key={v._id||v.id||i} video={v} index={i} onRemove={onRemove}/>)}</div>;
}
export function PlaylistMenu({videoId}) {
  const {user}=useAuth();
  const [open,setOpen]=useState(false);
  const [playlists,setPlaylists]=useState([]);
  const [loading,setLoading]=useState(false);
  const [busyId,setBusyId]=useState("");
  const loadPlaylists=async()=>{
    if(!user?._id)return;
    setLoading(true);
    try{
      const response=await api.get(`/playlist/user/${user._id}`);
      const data=payload(response);
      setPlaylists(Array.isArray(data)?data:[]);
    }catch(error){toast.error(messageOf(error));}
    finally{setLoading(false);}
  };
  useEffect(()=>{if(open)loadPlaylists();},[open,user?._id]);
  const togglePlaylist=async playlist=>{
    if(!videoId||busyId)return;
    const contains=(playlist.videos||[]).some(video=>(typeof video==="string"?video:video?._id)===videoId);
    setBusyId(playlist._id);
    try{
      if(contains){
        await api.patch(`/playlist/remove/${videoId}/${playlist._id}`);
        setPlaylists(current=>current.map(item=>item._id===playlist._id?{...item,videos:(item.videos||[]).filter(video=>(typeof video==="string"?video:video?._id)!==videoId)}:item));
        toast.success(`Removed from ${playlist.name}`);
      }else{
        await api.patch(`/playlist/add/${videoId}/${playlist._id}`);
        setPlaylists(current=>current.map(item=>item._id===playlist._id?{...item,videos:[...(item.videos||[]),videoId]}:item));
        toast.success(`Saved to ${playlist.name}`);
      }
    }catch(error){toast.error(messageOf(error));}
    finally{setBusyId("");}
  };
  if(!user)return null;
  return <div className="playlist-menu-wrap">
    <button type="button" className="pill-action" onClick={()=>setOpen(value=>!value)} aria-expanded={open}><ListPlus size={17}/> Save</button>
    {open&&<><button className="playlist-menu-backdrop" aria-label="Close playlist menu" onClick={()=>setOpen(false)}/><div className="playlist-menu glass">
      <div className="playlist-menu-heading"><b>Save to playlist</b><button type="button" className="playlist-menu-close" onClick={()=>setOpen(false)}><X size={15}/></button></div>
      {loading?<p className="playlist-menu-empty">Loading playlists…</p>:!playlists.length?<p className="playlist-menu-empty">You haven't created a playlist yet.</p>:playlists.map(playlist=>{
        const selected=(playlist.videos||[]).some(video=>(typeof video==="string"?video:video?._id)===videoId);
        return <button type="button" key={playlist._id} className="playlist-menu-item" disabled={busyId===playlist._id} onClick={()=>togglePlaylist(playlist)}>
          <span className={`playlist-menu-check ${selected?"checked":""}`}>{selected&&<Check size={13}/>}</span><span><b>{playlist.name}</b><small>{playlist.videos?.length||0} videos</small></span>{busyId===playlist._id&&<small>Saving…</small>}
        </button>;
      })}
      <Link to="/playlists" className="playlist-menu-manage" onClick={()=>setOpen(false)}>Manage playlists <ArrowUpRight size={14}/></Link>
    </div></>}
  </div>;
}
export function GlassPanel({children,className=""}) { return <div className={`glass panel ${className}`}>{children}</div>; }
export function Field({label,...props}) { return <label className="field"><span>{label}</span><input {...props}/></label>; }
export function AuthLayout({children,title,subtitle}) { return <div className="auth-layout"><div className="auth-art"><Logo/><div className="art-ring ring-one"/><div className="art-ring ring-two"/><div className="art-copy"><span className="eyebrow">A NEW WAY TO WATCH</span><h2>Stories move us.<br/><em>Make yours move.</em></h2><p>Discover a universe of creators, ideas, and moments worth sharing.</p><div className="art-stats"><div><b>01</b><span>Discover</span></div><div><b>02</b><span>Create</span></div><div><b>03</b><span>Connect</span></div></div></div></div><div className="auth-form-wrap"><div className="auth-mobile-brand"><Logo/></div><div className="auth-heading"><span className="eyebrow">WELCOME TO VYORA</span><h1>{title}</h1><p>{subtitle}</p></div>{children}</div></div>; }
