import { X } from 'lucide-react';
export default function Modal({title,children,onClose}){return <div className="modal-backdrop" onClick={onClose}><div className="modal" onClick={e=>e.stopPropagation()}><button className="modal-close" onClick={onClose}><X/></button><h2>{title}</h2>{children}</div></div>}
