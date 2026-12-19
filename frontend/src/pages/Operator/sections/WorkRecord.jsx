import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Clock3 } from 'lucide-react';
import { startJob, submitWorkRecord } from '../../../services/operatorApi';
import PhotoUpload from '../components/PhotoUpload';

const titles = ['Starting meter', 'Work in progress', 'Ending meter', 'Area covered', 'Work photos', 'Farmer confirmation', 'Review & submit'];

export default function WorkRecord({ jobs = [], onJobs }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const job = jobs.find((item) => item.id === id) || jobs[0];
  const [step, setStep] = useState(0);
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [area, setArea] = useState('');
  const [photos, setPhotos] = useState([]);
  const [confirmed, setConfirmed] = useState(false);
  const [name, setName] = useState('');
  const [otp, setOtp] = useState('');
  const [seconds, setSeconds] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!job) return;
    setStart(job.engineStart ?? '');
    setName(job.farmer ?? '');
  }, [job?.id, job?.engineStart, job?.farmer]);

  useEffect(() => {
    if (step !== 1) return undefined;
    const timer = window.setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, [step]);

  if (!job) return <div className="card">Loading job…</div>;

  const hours = Number(end) - Number(start);
  const difference = Number(area) - job.acres;
  const valid = () => {
    if (step === 0) return String(start).trim() !== '' && Number.isFinite(Number(start)) && Number(start) >= 0;
    if (step === 2) return String(end).trim() !== '' && Number(end) > Number(start);
    if (step === 3) return String(area).trim() !== '' && Number(area) > 0;
    if (step === 4) return photos.length > 0;
    if (step === 5) return confirmed && name.trim() !== '' && /^\d{4}$/.test(otp);
    return true;
  };

  async function next() {
    setError('');
    setBusy(true);
    try {
      if (step === 0) {
        if (job.status === 'Assigned') {
          const updated = await startJob(job.id, Number(start));
          onJobs?.(jobs.map((item) => item.id === job.id ? updated : item));
        }
        setStep(1);
      } else if (step === 1) {
        setStep(2);
      } else if (step < 6) {
        setStep(step + 1);
      } else {
        const updated = await submitWorkRecord({
          jobId: job.id,
          engineStart: Number(start),
          engineEnd: Number(end),
          area: Number(area),
          photos: photos.map((photo) => photo.name),
          farmerName: name.trim(),
          confirmationCode: otp,
        });
        onJobs?.(jobs.map((item) => item.id === job.id ? updated : item));
        navigate('/operator/jobs');
      }
    } catch {
      setError('Could not save this step. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button className="back-link" onClick={() => navigate(`/operator/jobs/${job.id}`)}><ArrowLeft size={16} /> Back to job</button>
      <section className="card work-flow">
        <div className="flow-heading">
          <div><div className="eyebrow">{job.farmer} · {job.acres} DECLARED ACRES</div><h2>{titles[step]}</h2></div>
          <span className="step-count">STEP {step + 1} OF 7</span>
        </div>
        <div className="progress-track"><i style={{ width: `${((step + 1) / 7) * 100}%` }} /></div>

        {step === 0 && <div className="flow-body">
          <p>Record the engine hour meter before starting work. This reading is used to calculate hours worked.</p>
          <label className="field-label">Starting engine-hour reading <span>hrs</span><input autoFocus type="number" min="0" step="0.1" value={start} onChange={(event) => setStart(event.target.value)} placeholder="e.g. 1248.6" /></label>
          <div className="helper-note">Make sure the meter is clearly visible before you begin.</div>
        </div>}

        {step === 1 && <div className="working-screen">
          <div className="running-icon">🚜</div><div className="live-pill"><i /> WORK IN PROGRESS</div>
          <h3>Job timer is running</h3>
          <div className="timer">{String(Math.floor(seconds / 3600)).padStart(2, '0')}:{String(Math.floor(seconds / 60) % 60).padStart(2, '0')}:{String(seconds % 60).padStart(2, '0')}</div>
          <p>Work carefully and keep the field boundaries in mind.</p>
        </div>}

        {step === 2 && <div className="flow-body">
          <p>Enter the hour meter reading after completing the field work.</p>
          <label className="field-label">Ending engine-hour reading <span>hrs</span><input type="number" min={start} step="0.1" value={end} onChange={(event) => setEnd(event.target.value)} placeholder="e.g. 1252.1" /></label>
          {end && Number(end) > Number(start) && <div className="calculated-box"><Clock3 /> Total machine hours <b>{hours.toFixed(1)} hrs</b></div>}
        </div>}

        {step === 3 && <div className="flow-body">
          <p>Record the actual area you covered. Use acres for the final measurement.</p>
          <label className="field-label">Actual area covered <span>acres</span><input type="number" min="0" step="0.1" value={area} onChange={(event) => setArea(event.target.value)} placeholder="e.g. 4.5" /></label>
          <div className="declared-line"><span>Farmer declared</span><b>{job.acres} acres</b></div>
          {area && Math.abs(difference) / job.acres > 0.1 && <div className="warning-box">Your measured area differs from the declared area by more than 10%. Please double-check before continuing.</div>}
        </div>}

        {step === 4 && <div className="flow-body"><p>Add at least one clear photo of the completed field work.</p><PhotoUpload onChange={setPhotos} /></div>}

        {step === 5 && <div className="flow-body">
          <p>Ask the farmer to confirm the completed work. This demo uses a four-digit confirmation code.</p>
          <label className="check-row"><input type="checkbox" checked={confirmed} onChange={(event) => setConfirmed(event.target.checked)} /><span>Farmer confirms the work was completed as described</span></label>
          <label className="field-label">Farmer name<input value={name} onChange={(event) => setName(event.target.value)} placeholder="Farmer's name" /></label>
          <label className="field-label">4-digit confirmation code<input className="otp-input" inputMode="numeric" maxLength={4} value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, ''))} placeholder="••••" /></label>
          <div className="helper-note">Demo code: enter any 4 digits.</div>
        </div>}

        {step === 6 && <div className="flow-body">
          <p>Review the job record before submitting it to the manager.</p>
          <div className="review-list">{[
            ['Farmer', name], ['Machine', job.equipment], ['Starting meter', `${start} hrs`], ['Ending meter', `${end} hrs`],
            ['Hours worked', `${hours.toFixed(1)} hrs`], ['Actual area', `${area} acres`], ['Photos', `${photos.length} attached`], ['Farmer confirmation', `Confirmed · ${otp}`],
          ].map(([label, value]) => <div key={label}><span>{label}</span><b>{value}</b></div>)}</div>
        </div>}

        {error && <div className="warning-box" role="alert">{error}</div>}
        <div className="flow-actions">
          {step > 0 && <button className="button-secondary" disabled={busy} onClick={() => setStep(step - 1)}>Back</button>}
          <button className="button-primary" disabled={!valid() || busy} onClick={next}>
            {busy ? 'Saving…' : step === 6 ? 'Submit job' : step === 1 ? 'Complete work' : 'Continue'}{step !== 6 && <ArrowRight size={16} />}
          </button>
        </div>
      </section>
    </>
  );
}
