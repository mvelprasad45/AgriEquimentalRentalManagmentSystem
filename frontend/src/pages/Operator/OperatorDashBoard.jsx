import { useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, ClipboardList, Clock3, Wallet, Fuel, Wrench, Tractor, Menu } from 'lucide-react';
import './OperatorDashBoard.css';
import { getAssignedJobs } from '../../services/operatorApi';
import Overview from './sections/Overview';
import AssignedJobs from './sections/AssignedJobs';
import JobDetails from './sections/JobDetails';
import WorkRecord from './sections/WorkRecord';
import DieselLog from './sections/DieselLog';
import BreakdownReport from './sections/BreakdownReport';
import WorkingHours from './sections/WorkingHours';
import Earnings from './sections/Earnings';
import Sidebar from './components/Sidebar';
import BottomNav from './components/BottomNav';
import Topbar from './components/Topbar';

export const navItems=[['Overview','/operator',LayoutDashboard],['Assigned Jobs','/operator/jobs',ClipboardList],['Working Hours','/operator/hours',Clock3],['Earnings','/operator/earnings',Wallet],['Diesel Log','/operator/diesel',Fuel],['Breakdown','/operator/breakdown',Wrench]];
export default function OperatorDashboard(){
 const loc=useLocation(), nav=useNavigate(); const [jobs,setJobs]=useState([]),[menu,setMenu]=useState(false);
 useEffect(()=>{getAssignedJobs().then(setJobs)},[]);
 const title=loc.pathname.includes('details')?'Job Details':loc.pathname.includes('work')?'Work Record':(navItems.find(i=>i[1]===loc.pathname)?.[0]||'Overview');
 return <div className="operator-shell"><Sidebar active={loc.pathname} open={menu} onClose={()=>setMenu(false)}/><main className="operator-main"><Topbar title={title} onMenu={()=>setMenu(true)}/><div className="page-content"><Routes><Route index element={<Overview jobs={jobs} onJobs={setJobs}/>} /><Route path="jobs" element={<AssignedJobs jobs={jobs} onJobs={setJobs}/>} /><Route path="jobs/:id" element={<JobDetails jobs={jobs}/>} /><Route path="jobs/:id/work" element={<WorkRecord jobs={jobs} onJobs={setJobs}/>} /><Route path="hours" element={<WorkingHours/>}/><Route path="earnings" element={<Earnings jobs={jobs}/>} /><Route path="diesel" element={<DieselLog jobs={jobs}/>} /><Route path="breakdown" element={<BreakdownReport/>}/><Route path="*" element={<Navigate to="/operator" replace/>}/></Routes></div><BottomNav active={loc.pathname}/></main></div>
}
