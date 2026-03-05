import { getCompany } from '../config';

export default function CompanyBadge({ id, size = 'sm' }) {
  const c = getCompany(id);
  const padding = size === 'lg' ? 'px-3 py-1.5 text-xs' : 'px-2 py-0.5 text-[10px]';
  return (
    <span
      className={`inline-flex items-center font-black rounded-lg ${padding}`}
      style={{ backgroundColor: c.color, color: '#fff' }}
    >
      {c.id}
    </span>
  );
}
