"use client";

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/services/auth';
import { useUsersList } from '@/services/users';
import type { AdminUser } from '@/types/api/users';
import {
  Users,
  UserPlus,
  CheckCircle2,
  TrendingUp,
  Search,
  Filter,
  MoreHorizontal,
  ChevronRight,
  ShieldCheck,
  Zap,
  Clock,
  ArrowLeft,
  Loader2,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import './users.css';

interface BranchUser {
  id: string;
  name: string;
  type: string;
  status: string;
  invites: number;
  attendance: number;
  performance: number;
  lastActive: string;
}

function toBranchUser(u: AdminUser): BranchUser {
  const daysSince = Math.floor(
    (Date.now() - new Date(u.created_at).getTime()) / 86400000,
  );
  return {
    id: u.id,
    name: u.name,
    type: u.role,
    status: u.suspended ? 'inactive' : 'active',
    invites: u.invites_count ?? 0,
    attendance: Math.round((u.invites_count ?? 0) * 0.3),
    performance: u.invites_count ? Math.min(100, Math.round((u.invites_count ?? 0) * 1.5 + 50)) : 0,
    lastActive: daysSince === 0 ? 'Today' : daysSince < 7 ? `${daysSince}d ago` : `${Math.floor(daysSince / 7)}w ago`,
  };
}

export default function MonitorUsersPage() {
  const router = useRouter();
  const { user: authUser } = useAuth();
  const branchId = authUser?.branch_id ?? undefined;

  const [activeTab, setActiveTab] = useState<'workers' | 'volunteers' | 'members'>('workers');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [performanceFilter, setPerformanceFilter] = useState<'all' | 'high' | 'mid' | 'low'>('all');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<BranchUser | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const roleFilter = activeTab === 'workers' ? 'worker' : undefined;
  const { data: apiUsers = [], isLoading } = useUsersList({
    role: roleFilter,
    branch_id: branchId,
    search: searchTerm || undefined,
  });

  const users = useMemo(() => apiUsers.map(toBranchUser), [apiUsers]);

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const matchesStatus =
        statusFilter === 'all' ? true : u.status === statusFilter;
      const matchesPerformance =
        performanceFilter === 'all'
          ? true
          : performanceFilter === 'high'
            ? u.performance >= 85
            : performanceFilter === 'mid'
              ? u.performance >= 60 && u.performance < 85
              : u.performance < 60;
      return matchesStatus && matchesPerformance;
    });
  }, [users, statusFilter, performanceFilter]);

  const getPerformanceClass = (score: number) => {
    if (score >= 85) return 'high';
    if (score >= 60) return 'mid';
    return 'low';
  };

  const totalWorkers = users.filter((u) => u.type === 'worker').length;
  const activeWorkers = users.filter((u) => u.type === 'worker' && u.status === 'active').length;
  const avgPerformance =
    users.length > 0
      ? Math.round(users.reduce((s, u) => s + u.performance, 0) / users.length)
      : 0;

  return (
    <div className="hq-dashboard-premium animate-premium">
      <header className="dashboard-header-premium">
        <div className="header-left">
          <Button variant="ghost" size="sm" onClick={() => router.back()} className="back-btn-pill" style={{ marginBottom: '12px' }}>
            <ArrowLeft size={16} /> Back
          </Button>
          <div>
            <div className="admin-badge-premium">User Intelligence</div>
            <h1>Monitor Users</h1>
            <p style={{ color: 'var(--text-tertiary)' }}>Track performance and engagement across all location roles.</p>
          </div>
        </div>
        <div className="header-actions">
          <Card style={{ padding: '0.75rem 1.25rem', display: 'flex', alignItems: 'center', gap: '0.75rem', borderRadius: '16px' }}>
            <div className="activity-indicator active" style={{ width: '8px', height: '8px', background: 'var(--green)', borderRadius: '50%', boxShadow: '0 0 10px var(--green)' }} />
            <div style={{ fontSize: '13px', fontWeight: 800 }}>{activeWorkers} Online Now</div>
          </Card>
        </div>
      </header>

      <div className="performance-overview" style={{ marginTop: '2rem' }}>
        <Card style={{ padding: '1.5rem' }}>
          <div style={{ color: 'var(--text-tertiary)', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.5rem' }}>Total Workers</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ fontSize: '2rem', fontWeight: 700 }}>{totalWorkers}</div>
            <span style={{ fontSize: '0.875rem', color: 'var(--green)', fontWeight: 600 }}>{activeWorkers} active</span>
          </div>
        </Card>
        <Card style={{ padding: '1.5rem' }}>
          <div style={{ color: 'var(--text-tertiary)', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.5rem' }}>Active Today</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ fontSize: '2rem', fontWeight: 700 }}>{activeWorkers}</div>
            <span style={{ fontSize: '0.875rem', color: 'var(--green)', fontWeight: 600 }}>Online</span>
          </div>
        </Card>
        <Card style={{ padding: '1.5rem' }}>
          <div style={{ color: 'var(--text-tertiary)', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.5rem' }}>Avg. Engagement</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ fontSize: '2rem', fontWeight: 700 }}>{avgPerformance}%</div>
            <span style={{ fontSize: '0.875rem', color: 'var(--blue)', fontWeight: 600 }}>Overall</span>
          </div>
        </Card>
      </div>

      <div className="monitor-tabs">
        <div className={`monitor-tab ${activeTab === 'workers' ? 'active' : ''}`} onClick={() => setActiveTab('workers')}>Workers</div>
        <div className={`monitor-tab ${activeTab === 'volunteers' ? 'active' : ''}`} onClick={() => setActiveTab('volunteers')}>Volunteers</div>
        <div className={`monitor-tab ${activeTab === 'members' ? 'active' : ''}`} onClick={() => setActiveTab('members')}>Members</div>
      </div>

      <Card className="management-filter-card" style={{ marginBottom: '1.5rem', padding: '1rem' }}>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }} />
            <input
              type="text"
              placeholder={`Search ${activeTab}...`}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                width: '100%',
                padding: '0.75rem 1rem 0.75rem 3rem',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border)',
                outline: 'none',
              }}
            />
          </div>
          <div style={{ position: 'relative' }}>
            <Button
              variant="outline"
              style={{ gap: '0.5rem' }}
              onClick={() => setIsFilterOpen(!isFilterOpen)}
            >
              <Filter size={18} />
              Filters
              {(statusFilter !== 'all' || performanceFilter !== 'all') && (
                <span style={{ width: '8px', height: '8px', background: 'var(--blue)', borderRadius: '50%' }} />
              )}
            </Button>

            {isFilterOpen && (
              <div className="filter-dropdown fade-in">
                <div className="filter-section">
                  <div className="filter-label">Status</div>
                  <div className="filter-options">
                    {['all', 'active', 'inactive'].map((s) => (
                      <button
                        key={s}
                        className={`filter-option ${statusFilter === s ? 'active' : ''}`}
                        onClick={() => setStatusFilter(s as 'all' | 'active' | 'inactive')}
                      >
                        {s.charAt(0).toUpperCase() + s.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="filter-section">
                  <div className="filter-label">Performance</div>
                  <div className="filter-options">
                    {['all', 'high', 'mid', 'low'].map((p) => (
                      <button
                        key={p}
                        className={`filter-option ${performanceFilter === p ? 'active' : ''}`}
                        onClick={() => setPerformanceFilter(p as 'all' | 'high' | 'mid' | 'low')}
                      >
                        {p.charAt(0).toUpperCase() + p.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>
                <div style={{ borderTop: '1px solid var(--border-light)', marginTop: '0.5rem', paddingTop: '0.5rem' }}>
                  <button
                    style={{ width: '100%', padding: '0.5rem', fontSize: '0.75rem', fontWeight: 600, color: 'var(--red)', background: 'none', border: 'none', textAlign: 'center' }}
                    onClick={() => {
                      setStatusFilter('all');
                      setPerformanceFilter('all');
                      setIsFilterOpen(false);
                    }}
                  >
                    Reset Filters
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </Card>

      <Card style={{ overflow: 'hidden' }}>
        {isLoading ? (
          <div style={{ textAlign: 'center', padding: '48px', color: 'var(--text-tertiary)' }}>
            <Loader2 size={20} className="spinner" style={{ display: 'inline', verticalAlign: 'middle' }} /> Loading users…
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'var(--surface-secondary)', textAlign: 'left', fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-tertiary)' }}>
                <th style={{ padding: '1.25rem 1.5rem' }}>User</th>
                <th style={{ padding: '1.25rem 1.5rem' }}>Activity Status</th>
                <th style={{ padding: '1.25rem 1.5rem' }}>Metrics</th>
                <th style={{ padding: '1.25rem 1.5rem' }}>Performance</th>
                <th style={{ padding: '1.25rem 1.5rem', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((u) => (
                <tr key={u.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                  <td data-label="User" style={{ padding: '1.25rem 1.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <div style={{ width: '40px', height: '40px', borderRadius: 'var(--radius-md)', background: 'var(--blue-light)', color: 'var(--blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>
                        {u.name.split(' ').map((n) => n[0]).join('')}
                      </div>
                      <div>
                        <div className="user-name-v2">{u.name}</div>
                        <span className={`user-status-pill ${u.type}`}>{u.type}</span>
                      </div>
                    </div>
                  </td>
                  <td data-label="Activity Status" style={{ padding: '1.25rem 1.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                      <Clock size={14} />
                      {u.lastActive}
                    </div>
                  </td>
                  <td data-label="Metrics" style={{ padding: '1.25rem 1.5rem' }}>
                    <div className="metrics-strip">
                      <div className="metric-item">
                        <span className="metric-label">Invites</span>
                        <span className="metric-value">{u.invites}</span>
                      </div>
                      <div className="metric-item">
                        <span className="metric-label">Attended</span>
                        <span className="metric-value">{u.attendance}</span>
                      </div>
                    </div>
                  </td>
                  <td data-label="Performance" style={{ padding: '1.25rem 1.5rem' }}>
                    <div className={`performance-score ${getPerformanceClass(u.performance)}`}>
                      {u.performance}%
                    </div>
                  </td>
                  <td data-label="Action" style={{ padding: '1.25rem 1.5rem', textAlign: 'right' }}>
                    <Button variant="ghost" size="sm" onClick={() => {
                      setSelectedUser(u);
                      setIsModalOpen(true);
                    }}>
                      <ChevronRight size={18} />
                    </Button>
                  </td>
                </tr>
              ))}
              {filteredUsers.length === 0 && (
                <tr>
                  <td colSpan={5} style={{ padding: '48px', textAlign: 'center', color: 'var(--text-tertiary)' }}>
                    No users found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </Card>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="User Intelligence"
      >
        {selectedUser && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
              <div style={{
                width: '64px',
                height: '64px',
                borderRadius: 'var(--radius-lg)',
                background: 'var(--blue-light)',
                color: 'var(--blue)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.5rem',
                fontWeight: 700,
              }}>
                {selectedUser.name.split(' ').map((n: string) => n[0]).join('')}
              </div>
              <div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>{selectedUser.name}</h2>
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.25rem' }}>
                  <span className={`user-status-pill ${selectedUser.type}`}>{selectedUser.type}</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', background: 'var(--bg)', padding: '0.25rem 0.5rem', borderRadius: '4px' }}>
                    ID: {selectedUser.id}
                  </span>
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <Card style={{ padding: '1rem', border: '1px solid var(--border-light)' }}>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)', textTransform: 'uppercase', fontWeight: 700, marginBottom: '0.5rem' }}>Status</div>
                <div style={{ fontSize: '0.875rem', fontWeight: 600 }}>{selectedUser.status === 'active' ? 'Active' : 'Suspended'}</div>
              </Card>
              <Card style={{ padding: '1rem', border: '1px solid var(--border-light)' }}>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)', textTransform: 'uppercase', fontWeight: 700, marginBottom: '0.5rem' }}>Activity</div>
                <div style={{ fontSize: '0.875rem', fontWeight: 600 }}>{selectedUser.lastActive}</div>
              </Card>
            </div>

            <div>
              <h3 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Zap size={16} style={{ color: 'var(--blue)' }} /> Performance Breakdown
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Invite Conversion Rate</span>
                  <span style={{ fontWeight: 700 }}>{selectedUser.performance}%</span>
                </div>
                <div style={{ height: '8px', background: 'var(--bg)', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${selectedUser.performance}%`, background: 'var(--blue)', borderRadius: '4px' }} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', marginTop: '0.5rem' }}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{selectedUser.invites}</div>
                    <div style={{ fontSize: '0.65rem', color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>Invites</div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{selectedUser.attendance}</div>
                    <div style={{ fontSize: '0.65rem', color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>Attended</div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{Math.round(selectedUser.attendance * 1.5)}</div>
                    <div style={{ fontSize: '0.65rem', color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>Points</div>
                  </div>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem' }}>
              <Button fullWidth variant="outline">Message User</Button>
              <Button fullWidth onClick={() => setIsModalOpen(false)}>Close Intelligence</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}