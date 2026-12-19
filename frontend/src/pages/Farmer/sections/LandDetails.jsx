import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';
import { deleteLand, getLands, saveLand } from '../../../services/farmerApi';
import Modal from '../components/Modal';

const emptyPlot = { plotName: '', area: '', crop: '', notes: '' };
export default function LandDetails() {
  const { t } = useOutletContext();
  const [lands, setLands] = useState([]);
  const [form, setForm] = useState(emptyPlot);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');
  const load = () => getLands().then(setLands);
  useEffect(() => { load(); }, []);
  const startAdd = () => { setForm(emptyPlot); setError(''); setOpen(true); };
  const startEdit = (land) => { setForm({ ...land }); setError(''); setOpen(true); };
  const submit = async (event) => {
    event.preventDefault();
    if (!form.plotName.trim() || Number(form.area) <= 0 || !form.crop.trim()) { setError('Enter a plot name, positive area in acres, and crop type.'); return; }
    await saveLand({ ...form, area: Number(form.area) });
    setOpen(false);
    await load();
  };
  const remove = async (land) => {
    if (window.confirm(`${t('delete')} "${land.plotName}"?`)) { await deleteLand(land.id); await load(); }
  };
  const total = lands.reduce((sum, land) => sum + Number(land.area), 0);

  return (
    <>
      <div className="page-heading"><div><h2>{t('landTitle')}</h2><p>{t('landSubtitle')}</p></div><button className="button" onClick={startAdd}><Plus size={15} />{t('addPlot')}</button></div>
      <div className="land-summary"><div className="summary-tile"><span>{t('totalAcres')}</span><strong>{total} ac</strong></div><div className="notice">{t('acresNote')}</div></div>
      <div className="land-grid">
        {lands.map((land) => <article className="land-card" key={land.id}>
          <div className="land-card-top"><span className="land-icon"><SproutIcon /></span><div className="button-row"><button className="icon-button" aria-label={t('edit')} onClick={() => startEdit(land)}><Pencil size={15} /></button><button className="icon-button delete-icon" aria-label={t('delete')} onClick={() => remove(land)}><Trash2 size={15} /></button></div></div>
          <h3>{land.plotName}</h3><div className="land-area">{land.area} <small>acres</small></div>
          <div className="land-crop">{land.crop}</div><p>{land.notes || '—'}</p>
        </article>)}
      </div>
      <Modal open={open} onClose={() => setOpen(false)} title={form.id ? t('edit') : t('addPlot')}>
        <form className="form-stack" onSubmit={submit}>
          <div className="field"><label>{t('plotName')}</label><input className="input" value={form.plotName} onChange={(e) => setForm({ ...form, plotName: e.target.value })} required /></div>
          <div className="form-grid">
            <div className="field"><label>{t('area')}</label><input className="input" type="number" min="0.1" step="0.1" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} required /></div>
            <div className="field"><label>{t('crop')}</label><input className="input" value={form.crop} onChange={(e) => setForm({ ...form, crop: e.target.value })} required /></div>
          </div>
          <div className="field"><label>{t('notes')}</label><textarea className="textarea" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
          <p className="muted-note">{t('acresNote')}</p>
          {error && <span className="error-text">{error}</span>}
          <div className="form-actions"><button type="button" className="button button-secondary" onClick={() => setOpen(false)}>{t('cancel')}</button><button className="button" type="submit">{form.id ? t('update') : t('save')}</button></div>
        </form>
      </Modal>
    </>
  );
}
function SproutIcon() { return <span aria-hidden="true">🌱</span>; }
