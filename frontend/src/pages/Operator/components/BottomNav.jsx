import { Link } from 'react-router-dom'; import { LayoutDashboard,ClipboardList,Clock3,Wallet } from 'lucide-react';
const items=[['Home','/operator',LayoutDashboard],['Jobs','/operator/jobs',ClipboardList],['Hours','/operator/hours',Clock3],['Earnings','/operator/earnings',Wallet]];
export default function BottomNav({active}){return <nav className="bottom-nav">{items.map(([n,p,I])=><Link key={p} className={active===p?'selected':''} to={p}><I size={20}/><span>{n}</span></Link>)}</nav>}
