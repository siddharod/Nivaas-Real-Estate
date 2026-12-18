import { NavLink } from 'react-router-dom';

const links = [
  { to: '/admin', label: 'Overview', end: true },
  { to: '/admin/users', label: 'Manage Users' },
  { to: '/admin/properties', label: 'Manage Properties' },
  { to: '/admin/verifications', label: 'Verifications' },
  { to: '/admin/appointments', label: 'Manage Appointments' },
  { to: '/admin/reports', label: 'Reported Listings' },
];

export function AdminNav() {
  return (
    <div className="mb-8 flex flex-wrap gap-2 border-b border-sand pb-4">
      {links.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={({ isActive }) =>
            `rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              isActive
                ? 'bg-forest text-white'
                : 'border border-sand bg-surface text-ink hover:bg-subtle'
            }`
          }
        >
          {item.label}
        </NavLink>
      ))}
    </div>
  );
}
