import React, { useEffect, useState } from 'react';
import { UserPlus } from 'lucide-react';
import { apiClient, extractErrorMessage } from '../../shared/services/api';
import { User, UserRole } from '../../shared/types';
import { StatusBadge } from '../../shared/components/StatusBadge';

export function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('Password@123');
  const [role, setRole] = useState<UserRole>('PLAYER');

  const loadUsers = async () => {
    try {
      const params: Record<string, string> = {};
      if (search.trim()) params.search = search.trim();
      if (roleFilter) params.role = roleFilter;
      const { data } = await apiClient.get<User[]>('/users', { params });
      setUsers(data);
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  useEffect(() => {
    loadUsers();
  }, [roleFilter]);

  const toggleStatus = async (user: User) => {
    setError(null);
    setNotice(null);
    try {
      await apiClient.patch(`/users/${user.id}/status`, { isActive: !user.isActive });
      setNotice(`تم ${user.isActive ? 'تعطيل' : 'تفعيل'} حساب ${user.fullName} بنجاح.`);
      loadUsers();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await apiClient.post('/users', { fullName, phone, email, password, role });
      setShowCreate(false);
      setFullName('');
      setPhone('');
      setEmail('');
      setNotice('تم إنشاء المستخدم بنجاح.');
      loadUsers();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  return (
    <div className="container page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
        <h1>إدارة المستخدمين والأدوار (Section 4.1)</h1>
        <button type="button" className="btn btn-primary" onClick={() => setShowCreate(true)}>
          <UserPlus size={16} /> إضافة مستخدم
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {notice && <div className="alert alert-success">{notice}</div>}

      <div className="panel" style={{ marginBottom: 16, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <input
          className="input"
          style={{ maxWidth: 280 }}
          placeholder="بحث بالاسم أو البريد أو الجوال..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select className="select" style={{ maxWidth: 200 }} value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
          <option value="">كل الأدوار</option>
          <option value="PLAYER">لاعب (PLAYER)</option>
          <option value="OWNER">مالك ملعب (OWNER)</option>
          <option value="ADMIN">مدير نظام (ADMIN)</option>
        </select>
        <button type="button" className="btn btn-dark" onClick={loadUsers}>بحث</button>
      </div>

      <div className="panel">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>الاسم</th>
                <th>البريد الإلكتروني</th>
                <th>الجوال</th>
                <th>الدور</th>
                <th>الحالة</th>
                <th>إجراء</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td><strong>{u.fullName}</strong></td>
                  <td className="num">{u.email}</td>
                  <td className="num">{u.phone}</td>
                  <td><span className="tag">{u.role}</span></td>
                  <td><StatusBadge status={u.isActive ? 'ACTIVE' : 'CANCELLED'} /></td>
                  <td>
                    <button
                      type="button"
                      className={`btn btn-sm ${u.isActive ? 'btn-danger' : 'btn-primary'}`}
                      onClick={() => toggleStatus(u)}
                    >
                      {u.isActive ? 'تعطيل الحساب' : 'تفعيل الحساب'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showCreate && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <h2 style={{ marginBottom: 14 }}>إضافة مستخدم جديد</h2>
            <form onSubmit={handleCreate}>
              <div className="field"><label>الاسم الكامل</label><input className="input" value={fullName} onChange={(e) => setFullName(e.target.value)} required /></div>
              <div className="field"><label>الجوال</label><input className="input num" value={phone} onChange={(e) => setPhone(e.target.value)} required /></div>
              <div className="field"><label>البريد الإلكتروني</label><input type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
              <div className="field"><label>كلمة المرور</label><input type="password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} required /></div>
              <div className="field">
                <label>الدور</label>
                <select className="select" value={role} onChange={(e) => setRole(e.target.value as UserRole)}>
                  <option value="PLAYER">PLAYER</option>
                  <option value="OWNER">OWNER</option>
                  <option value="ADMIN">ADMIN</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>إنشاء</button>
                <button type="button" className="btn btn-outline" onClick={() => setShowCreate(false)}>إلغاء</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
