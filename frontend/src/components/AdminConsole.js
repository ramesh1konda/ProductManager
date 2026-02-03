import React, { useEffect, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { adminAPI } from '../services/api';

const emptyForm = {
  loginId: '',
  password: '',
  email: '',
  mobile: '',
  profileId: '',
  supervisor: false,
  accessClient: false,
  accessAccount: false,
  accessProductCenterNew: false,
  isDisabled: false
};

const AdminConsole = () => {
  const { session: globalSession } = useOutletContext() || {};
  const [adminSession, setAdminSession] = useState(null);
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [users, setUsers] = useState([]);
  const [profiles, setProfiles] = useState([]);
  const [filter, setFilter] = useState('');
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState(emptyForm);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const filteredUsers = useMemo(() => {
    if (!filter) {
      return users;
    }
    const lowered = filter.toLowerCase();
    return users.filter((user) =>
      String(user.SMR_Login_ID || '').toLowerCase().includes(lowered)
      || String(user.SMR_EmailAddress || '').toLowerCase().includes(lowered)
      || String(user.ProfileName || '').toLowerCase().includes(lowered)
    );
  }, [filter, users]);

  const loadProfiles = async () => {
    const response = await adminAPI.getProfiles();
    setProfiles(response.data);
  };

  const loadUsers = async () => {
    setLoading(true);
    try {
      const response = await adminAPI.getUsers(filter);
      setUsers(response.data);
    } finally {
      setLoading(false);
    }
  };

  const isAuthenticated = !!globalSession || !!adminSession;

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }
    loadProfiles();
    loadUsers();
  }, [isAuthenticated, filter]);

  const handleLogin = async (event) => {
    event.preventDefault();
    try {
      setLoginLoading(true);
      const response = await adminAPI.login({ loginId, password });
      setAdminSession(response.data);
    } catch (error) {
      alert(error.response?.data?.error || 'Login failed');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleSelectUser = async (user) => {
    setSelectedUserId(user.SMR_ID);
    setShowForm(true);
    setFormData({
      loginId: user.SMR_Login_ID || '',
      password: '',
      email: user.SMR_EmailAddress || '',
      mobile: user.SMR_Mobile || '',
      profileId: user.SMR_IDLink_Profile || '',
      supervisor: !!user.SMR_Supervisor,
      accessClient: !!user.SMR_AccessClient,
      accessAccount: !!user.SMR_AccessAccount,
      accessProductCenterNew: !!user.SMR_AccessProductCenterNew,
      isDisabled: !!user.SMR_IsDisabled
    });
  };

  const handleNewUser = () => {
    setSelectedUserId(null);
    setShowForm(true);
    setFormData(emptyForm);
  };

  const handleCloseForm = () => {
    setSelectedUserId(null);
    setShowForm(false);
    setFormData(emptyForm);
  };

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async (event) => {
    event.preventDefault();
    try {
      setSaving(true);
      const payload = {
        loginId: formData.loginId,
        password: formData.password || undefined,
        email: formData.email,
        mobile: formData.mobile,
        profileId: formData.profileId || null,
        supervisor: formData.supervisor,
        accessClient: formData.accessClient,
        accessAccount: formData.accessAccount,
        accessProductCenterNew: formData.accessProductCenterNew
      };

      if (selectedUserId) {
        await adminAPI.updateUser(selectedUserId, payload);
      } else {
        await adminAPI.createUser({
          ...payload,
          password: formData.password
        });
      }

      if (selectedUserId) {
        const existing = users.find((u) => u.SMR_ID === selectedUserId);
        if (existing && formData.isDisabled !== !!existing.SMR_IsDisabled) {
          await adminAPI.updateUserStatus(selectedUserId, { isDisabled: formData.isDisabled });
        }
      }

      alert('User saved successfully');
      await loadUsers();
      handleCloseForm();
    } catch (error) {
      alert(error.response?.data?.error || 'Failed to save user');
    } finally {
      setSaving(false);
    }
  };

  if (!globalSession && !adminSession) {
    return (
      <div className="admin-login">
        <div className="admin-login-card">
          <div className="admin-login-header">
            <h2>Admin Console</h2>
            <p>Sign in to manage users and profiles</p>
          </div>
          <form onSubmit={handleLogin} className="admin-login-form">
            <div className="form-field">
              <label className="form-label">Login ID</label>
              <input
                className="form-input"
                type="text"
                value={loginId}
                onChange={(event) => setLoginId(event.target.value)}
                required
              />
            </div>
            <div className="form-field">
              <label className="form-label">Password</label>
              <input
                className="form-input"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </div>
            <button className="btn-save" type="submit" disabled={loginLoading}>
              {loginLoading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-console">
      <header className="admin-header">
        <div>
          <h1>User Administration</h1>
          <p>Manage credentials, access rights, and profiles</p>
        </div>
        <button className="btn-cancel" type="button" onClick={() => setAdminSession(null)}>
          Log out
        </button>
      </header>

      <div className="admin-grid">
        <section className="admin-panel">
          <div className="panel-header">
            <h2>Users</h2>
            <button className="btn-new" type="button" onClick={handleNewUser}>
              + New User
            </button>
          </div>
          <div className="form-field">
            <input
              className="form-input"
              placeholder="Search by login, email, or profile"
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
            />
          </div>
          <div className="admin-table">
            <div className="admin-table-head">
              <span>Login</span>
              <span>Email</span>
              <span>Profile</span>
              <span>Status</span>
            </div>
            {loading ? (
              <div className="admin-table-row">Loading users...</div>
            ) : filteredUsers.length === 0 ? (
              <div className="admin-table-row">No users found</div>
            ) : (
              filteredUsers.map((user) => (
                <button
                  type="button"
                  key={user.SMR_ID}
                  className={`admin-table-row ${selectedUserId === user.SMR_ID ? 'selected' : ''}`}
                  onClick={() => handleSelectUser(user)}
                >
                  <span>{user.SMR_Login_ID}</span>
                  <span>{user.SMR_EmailAddress || '—'}</span>
                  <span>{user.ProfileName || 'Unassigned'}</span>
                  <span>{user.SMR_IsDisabled ? 'Inactive' : 'Active'}</span>
                </button>
              ))
            )}
          </div>
        </section>

        {showForm && (
          <section className="admin-panel">
            <div className="panel-header">
              <h2>{selectedUserId ? 'Edit User' : 'Create User'}</h2>
              <span className="panel-subtitle">Assign roles and access permissions</span>
            </div>
            <form onSubmit={handleSave} className="admin-form">
              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label">Login ID</label>
                  <input
                    className="form-input"
                    type="text"
                    value={formData.loginId}
                    onChange={(event) => updateField('loginId', event.target.value)}
                    required
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Password {selectedUserId ? '(leave blank to keep current)' : ''}</label>
                  <input
                    className="form-input"
                    type="password"
                    value={formData.password}
                    onChange={(event) => updateField('password', event.target.value)}
                    placeholder={selectedUserId ? '********' : ''}
                    required={!selectedUserId}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Email</label>
                  <input
                    className="form-input"
                    type="email"
                    value={formData.email}
                    onChange={(event) => updateField('email', event.target.value)}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Mobile</label>
                  <input
                    className="form-input"
                    type="text"
                    value={formData.mobile}
                    onChange={(event) => updateField('mobile', event.target.value)}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Profile / Role</label>
                  <select
                    className="form-input"
                    value={formData.profileId}
                    onChange={(event) => updateField('profileId', event.target.value)}
                  >
                    <option value="">Unassigned</option>
                    {profiles.map((profile) => (
                      <option key={profile.XPF_ID} value={profile.XPF_ID}>
                        {profile.XPF_Detail || profile.XPF_ID}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-field">
                  <label className="form-label">Status</label>
                  <select
                    className="form-input"
                    value={formData.isDisabled ? 'Inactive' : 'Active'}
                    onChange={(event) => updateField('isDisabled', event.target.value === 'Inactive')}
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="form-divider">Access Rights</div>
              <div className="toggle-grid">
                <label className="toggle-item">
                  <input
                    type="checkbox"
                    checked={formData.supervisor}
                    onChange={(event) => updateField('supervisor', event.target.checked)}
                  />
                  Supervisor
                </label>
                <label className="toggle-item">
                  <input
                    type="checkbox"
                    checked={formData.accessClient}
                    onChange={(event) => updateField('accessClient', event.target.checked)}
                  />
                  Client Access
                </label>
                <label className="toggle-item">
                  <input
                    type="checkbox"
                    checked={formData.accessAccount}
                    onChange={(event) => updateField('accessAccount', event.target.checked)}
                  />
                  Account Access
                </label>
                <label className="toggle-item">
                  <input
                    type="checkbox"
                    checked={formData.accessProductCenterNew}
                    onChange={(event) => updateField('accessProductCenterNew', event.target.checked)}
                  />
                  Product Center Access
                </label>
              </div>

              <div className="button-container">
                <button type="button" className="btn-cancel" onClick={handleCloseForm}>
                  Clear
                </button>
                <button type="submit" className="btn-save" disabled={saving}>
                  {saving ? 'Saving...' : 'Save User'}
                </button>
              </div>
            </form>
          </section>
        )}
      </div>
    </div>
  );
};

export default AdminConsole;