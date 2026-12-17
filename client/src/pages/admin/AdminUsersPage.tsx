import { useEffect, useState } from 'react';
import { adminApi } from '../../api/marketplaceApi';
import { getApiErrorMessage } from '../../api/client';
import { AdminNav } from '../../components/layout/AdminNav';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Skeleton } from '../../components/ui/Skeleton';
import { useToast } from '../../context/ToastContext';
import { useSEO } from '../../hooks/useSEO';
import type { User } from '../../types/auth';

export function AdminUsersPage() {
  useSEO({ title: 'Manage Users', description: 'Administer Nivaas user roles and status.' });

  const { showToast } = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);

  const loadUsers = () => {
    setLoading(true);
    adminApi
      .listUsers({ q })
      .then((res) => setUsers(res.users))
      .catch((err) => showToast(getApiErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleUpdate = async (
    id: string,
    payload: { role?: string; isActive?: boolean; isVerified?: boolean }
  ) => {
    try {
      const updated = await adminApi.updateUser(id, payload);
      setUsers((prev) => prev.map((u) => (u.id === id ? updated : u)));
      showToast('User updated.', 'success');
    } catch (error) {
      showToast(getApiErrorMessage(error), 'error');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="mb-4 font-serif text-3xl font-semibold text-ink">Manage Users</h1>
      <AdminNav />

      <div className="mb-6 flex gap-2">
        <input
          type="text"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by name, email, or city..."
          className="w-full max-w-sm rounded-lg border border-sand bg-surface px-3.5 py-2 text-sm text-ink"
        />
        <Button size="sm" onClick={loadUsers}>
          Search
        </Button>
      </div>

      {loading ? (
        <Skeleton className="h-72 w-full rounded-2xl" />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-sand bg-surface shadow-card">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-sand bg-canvas text-xs uppercase text-muted">
              <tr>
                <th className="p-4">User</th>
                <th className="p-4">Role</th>
                <th className="p-4">Status</th>
                <th className="p-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="p-4">
                    <p className="font-semibold text-ink">{u.name}</p>
                    <p className="text-xs text-muted">{u.email}</p>
                  </td>
                  <td className="p-4">
                    <select
                      value={u.role}
                      onChange={(e) => handleUpdate(u.id, { role: e.target.value })}
                      className="rounded-lg border border-sand bg-canvas px-2.5 py-1 text-xs"
                    >
                      <option value="buyer">Buyer</option>
                      <option value="seller">Seller</option>
                      <option value="agent">Agent</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td className="p-4">
                    <Badge tone={u.isActive ? 'forest' : 'danger'}>
                      {u.isActive ? 'Active' : 'Suspended'}
                    </Badge>
                  </td>
                  <td className="p-4 flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleUpdate(u.id, { isActive: !u.isActive })}
                    >
                      {u.isActive ? 'Suspend' : 'Activate'}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleUpdate(u.id, { isVerified: !u.isVerified })}
                    >
                      {u.isVerified ? 'Unverify' : 'Verify'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
