export default function StatCard({ label, value, note, icon: Icon, tone = 'peach' }) {
  return (
    <article className={`stat-card stat-${tone}`}>
      <div className="stat-top"><span>{label}</span>{Icon && <span className="stat-icon"><Icon size={18} /></span>}</div>
      <strong>{value}</strong>
      {note && <small>{note}</small>}
    </article>
  );
}
