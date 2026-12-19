// Replace these async methods with fetch/axios calls when the Spring API is ready.
const jobs = [
  { id:'J-2048', farmer:'Ramesh Kumar', phone:'+91 98765 43210', village:'Rampur', equipment:'Tractor 1', date:'Today', time:'08:30 AM', acres:4.5, crop:'Wheat', work:'Ploughing', notes:'Use the north entrance. Avoid the irrigation line.', status:'Assigned', engineStart:null, engineEnd:null },
  { id:'J-2049', farmer:'Lakshmi Devi', phone:'+91 98765 11122', village:'Kothapalli', equipment:'Tractor 1', date:'Today', time:'01:00 PM', acres:3.2, crop:'Rice', work:'Field preparation', notes:'Call on arrival.', status:'Assigned' },
  { id:'J-2050', farmer:'Suresh Patel', phone:'+91 98765 32100', village:'Rampur', equipment:'Tractor 1', date:'Tomorrow', time:'09:00 AM', acres:6, crop:'Cotton', work:'Seed drilling', notes:'', status:'Assigned' },
  { id:'J-2042', farmer:'Anita Rao', phone:'+91 98765 34000', village:'Rampur', equipment:'Tractor 1', date:'Yesterday', time:'07:30 AM', acres:2.8, crop:'Maize', work:'Ploughing', notes:'', status:'Completed', hours:3.1, amount:1240 },
];
let dieselEntries = [{id:1,jobId:'J-2042',date:'Dec 17',litres:18,cost:96,total:1728}];
let breakdowns = [];
const wait = () => new Promise(r=>setTimeout(r,120));
export async function getAssignedJobs(){ await wait(); return jobs; }
export async function getJob(id){ await wait(); return jobs.find(j=>j.id===id); }
export async function startJob(id, reading){ await wait(); const j=jobs.find(x=>x.id===id); if(j) Object.assign(j,{status:'In Progress',engineStart:Number(reading),startedAt:Date.now()}); return j; }
export async function submitWorkRecord(record){ await wait(); const j=jobs.find(x=>x.id===record.jobId); if(j) Object.assign(j,record,{status:'Completed',hours:Number(record.engineEnd)-Number(record.engineStart)}); return j; }
export async function getDieselEntries(){ await wait(); return dieselEntries; }
export async function addDieselEntry(entry){ await wait(); const saved={...entry,id:Date.now(),date:new Date().toLocaleDateString('en-IN',{day:'numeric',month:'short'})}; dieselEntries=[saved,...dieselEntries]; return saved; }
export async function getBreakdowns(){ await wait(); return breakdowns; }
export async function reportBreakdown(report){ await wait(); const saved={...report,id:`BR-${Date.now().toString().slice(-4)}`,date:new Date().toLocaleDateString('en-IN',{day:'numeric',month:'short'}),status:'Reported'}; breakdowns=[saved,...breakdowns]; return saved; }
export async function getDashboardData(){ await wait(); return {jobs, machine:{name:'Tractor 1',hours:1248.6,serviceDue:12.4}}; }
