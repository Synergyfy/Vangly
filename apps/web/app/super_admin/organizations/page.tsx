"use client";

import React, { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { 
  Building2, 
  Search, 
  Filter, 
  MoreHorizontal, 
  Eye, 
  Ban, 
  ArrowUpCircle,
  ExternalLink,
  X,
  AlertTriangle,
  Check,
  CheckCircle,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import {
  useAdminOrganizations,
  useSuspendOrganization,
  useUnsuspendOrganization,
  useOverrideOrganizationPlan,
  useImpersonateOrganization
} from '@/services/admin-organizations';
import '../../(dashboard)/main/main.css';

export default function OrganizationsPage() {
  const router = useRouter();
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  
  // Filtering & Pagination State
  const [search, setSearch] = useState('');
  const [plan, setPlan] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  // Modals state
  const [suspendModalOpen, setSuspendModalOpen] = useState(false);
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const [selectedOrgId, setSelectedOrgId] = useState<string | null>(null);
  const [suspendReason, setSuspendReason] = useState('');

  // Fetch paginated organizations from backend API
  const { data: orgsLedger, isLoading } = useAdminOrganizations({
    page,
    page_size: 10,
    search: search || undefined,
    status: status || undefined,
    plan: plan || undefined
  });

  const orgs = orgsLedger?.data ?? [];
  const totalPages = orgsLedger?.total_pages ?? 1;

  // Mutations
  const suspendMutation = useSuspendOrganization();
  const unsuspendMutation = useUnsuspendOrganization();
  const planOverrideMutation = useOverrideOrganizationPlan();
  const impersonateMutation = useImpersonateOrganization();

  const selectedOrg = orgs.find(o => o.id === selectedOrgId);

  const openSuspendModal = (id: string) => {
    setSelectedOrgId(id);
    setActiveDropdown(null);
    setSuspendReason('');
    setSuspendModalOpen(true);
  };

  const openUpgradeModal = (id: string) => {
    setSelectedOrgId(id);
    setActiveDropdown(null);
    setUpgradeModalOpen(true);
  };

  const handleLoginAsOrg = async (id: string) => {
    setActiveDropdown(null);
    try {
      await impersonateMutation.mutateAsync(id);
      router.push('/main');
    } catch (e) {
      alert('Impersonation failed: ' + (e instanceof Error ? e.message : 'Unknown error'));
    }
  };

  const handleSuspend = async () => {
    if (!suspendReason.trim() || !selectedOrgId) return;
    try {
      await suspendMutation.mutateAsync({ id: selectedOrgId, reason: suspendReason });
      setSuspendModalOpen(false);
      setSuspendReason('');
    } catch (e) {
      alert('Failed to suspend organization');
    }
  };

  const handleUnsuspend = async (id: string) => {
    setActiveDropdown(null);
    if (!confirm('Are you sure you want to unsuspend this organization?')) return;
    try {
      await unsuspendMutation.mutateAsync(id);
    } catch (e) {
      alert('Failed to unsuspend organization');
    }
  };

  const handleUpgrade = async (newPlan: string) => {
    if (!selectedOrgId) return;
    try {
      await planOverrideMutation.mutateAsync({ id: selectedOrgId, plan: newPlan });
      setUpgradeModalOpen(false);
    } catch (e) {
      alert('Failed to change subscription plan');
    }
  };

  return (
    <div style={{ padding: '24px', position: 'relative' }}>
      
      {/* Login Simulation Overlay */}
      {impersonateMutation.isPending && (
        <div className="modal-overlay" style={{ zIndex: 9999, flexDirection: 'column', gap: '20px', color: 'white' }}>
          <div className="spinner" style={{ width: '40px', height: '40px', border: '4px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
          <h2 style={{ fontSize: '24px', fontWeight: 700 }}>Switching Context...</h2>
          <p>Logging into Organization Dashboard as Admin</p>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      )}

      {/* Suspend Modal */}
      {suspendModalOpen && selectedOrg && (
        <div className="modal-overlay">
          <div className="modal-card-premium" style={{ maxWidth: '400px' }}>
            <div style={{ padding: '24px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'var(--red-light)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <AlertTriangle size={20} color="var(--red)" />
                </div>
                <h2 style={{ fontSize: '18px', margin: 0, fontWeight: 700 }}>Suspend Organization</h2>
              </div>
              <button onClick={() => setSuspendModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}><X size={20}/></button>
            </div>
            <div style={{ padding: '24px' }}>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '16px', lineHeight: 1.6 }}>
                Are you sure you want to suspend <strong>{selectedOrg.name}</strong>? 
                They will lose access to the platform immediately, and all their active forms will be disabled.
              </p>
              
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '8px', color: 'var(--text-primary)' }}>Reason for Suspension (Required)</label>
                <textarea 
                  value={suspendReason}
                  onChange={(e) => setSuspendReason(e.target.value)}
                  placeholder="Explain why this account is being suspended..."
                  rows={4}
                  style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '14px', resize: 'vertical', fontFamily: 'inherit', backgroundColor: 'var(--bg-primary)' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '24px' }}>
                <Button variant="outline" onClick={() => setSuspendModalOpen(false)}>Cancel</Button>
                <Button 
                  style={{ 
                    backgroundColor: suspendReason.trim() ? 'var(--red)' : 'var(--border)', 
                    color: suspendReason.trim() ? 'white' : 'var(--text-muted)', 
                    cursor: suspendReason.trim() ? 'pointer' : 'not-allowed' 
                  }} 
                  onClick={handleSuspend} 
                  disabled={!suspendReason.trim() || suspendMutation.isPending}
                >
                  {suspendMutation.isPending ? 'Suspending...' : 'Proceed to Suspend'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Upgrade Plan Modal */}
      {upgradeModalOpen && selectedOrg && (
        <div className="modal-overlay">
          <div className="modal-card-premium" style={{ maxWidth: '400px' }}>
            <div style={{ padding: '24px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <ArrowUpCircle size={20} />
                </div>
                <h2 style={{ fontSize: '18px', margin: 0, fontWeight: 700 }}>Change Plan</h2>
              </div>
              <button onClick={() => setUpgradeModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}><X size={20}/></button>
            </div>
            <div style={{ padding: '24px' }}>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
                Select a new subscription level for <strong>{selectedOrg.name}</strong>.
              </p>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {['Free', 'Growth', 'Network', 'Enterprise'].map(planName => (
                  <button 
                    key={planName}
                    disabled={planOverrideMutation.isPending}
                    onClick={() => handleUpgrade(planName)}
                    style={{ 
                      padding: '16px', borderRadius: '12px', border: selectedOrg.plan === planName ? '2px solid var(--primary)' : '1px solid var(--border)', 
                      background: selectedOrg.plan === planName ? 'rgba(0,122,255,0.08)' : 'var(--bg-primary)',
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', textAlign: 'left',
                      transition: 'all 0.2s ease', width: '100%'
                    }}
                  >
                    <span style={{ fontWeight: 600, color: selectedOrg.plan === planName ? 'var(--primary)' : 'var(--text-primary)' }}>{planName} Plan</span>
                    {selectedOrg.plan === planName && <Check size={18} color="var(--primary)" />}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Header & Search Control */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '28px', marginBottom: '8px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Building2 size={28} color="var(--purple)" /> 
            Organizations
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>Manage all organizations and simulate support sessions.</p>
        </div>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative' }}>
            <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }} />
            <input 
              type="text" 
              placeholder="Search by name/subdomain..." 
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              style={{ padding: '10px 12px 10px 40px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '14px', width: '220px', backgroundColor: 'var(--bg-primary)' }} 
            />
          </div>
          
          <select 
            value={plan} 
            onChange={(e) => { setPlan(e.target.value); setPage(1); }}
            style={{ padding: '10px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '14px', backgroundColor: 'var(--bg-primary)', color: 'var(--text-secondary)', cursor: 'pointer' }}
          >
            <option value="">All Plans</option>
            <option value="Free">Free</option>
            <option value="Growth">Growth</option>
            <option value="Network">Network</option>
            <option value="Enterprise">Enterprise</option>
          </select>

          <select 
            value={status} 
            onChange={(e) => { setStatus(e.target.value); setPage(1); }}
            style={{ padding: '10px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '14px', backgroundColor: 'var(--bg-primary)', color: 'var(--text-secondary)', cursor: 'pointer' }}
          >
            <option value="">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Suspended">Suspended</option>
          </select>
        </div>
      </div>

      {/* Loading Indicator */}
      {isLoading ? (
        <div style={{ display: 'flex', height: '50vh', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
          <div className="animate-spin" style={{ width: '32px', height: '32px', border: '3px solid var(--border-light)', borderTopColor: 'var(--primary)', borderRadius: '50%' }}></div>
          <span style={{ marginLeft: '12px', fontWeight: 600 }}>Loading organizations...</span>
        </div>
      ) : (
        <>
          <Card className="table-card-premium" style={{ marginTop: 0 }}>
            <div className="table-responsive">
              <table className="data-table-premium" style={{ width: '100%', minWidth: '800px' }}>
                <thead>
                  <tr>
                    <th>Organization Name</th>
                    <th>Subdomain</th>
                    <th>Plan</th>
                    <th>Locations</th>
                    <th>Teams</th>
                    <th>Responses</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {orgs.length === 0 ? (
                    <tr>
                      <td colSpan={9} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-tertiary)' }}>No organizations found matching search criteria.</td>
                    </tr>
                  ) : (
                    orgs.map((org) => (
                      <tr key={org.id}>
                        <td style={{ fontWeight: 600 }}>{org.name}</td>
                        <td style={{ color: 'var(--primary)', fontSize: '13px' }}>{org.subdomain}.vemtap.com</td>
                        <td><span style={{ fontSize: '12px', padding: '4px 8px', borderRadius: '12px', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-secondary)' }}>{org.plan}</span></td>
                        <td>{org.locations}</td>
                        <td>{org.teams}</td>
                        <td>{org.responses}</td>
                        <td>
                          <span style={{ 
                            fontSize: '12px', padding: '4px 8px', borderRadius: '12px', fontWeight: 600,
                            backgroundColor: org.status === 'Active' ? '#dcfce7' : '#fee2e2',
                            color: org.status === 'Active' ? '#166534' : '#991b1b'
                          }}>
                            {org.status}
                          </span>
                        </td>
                        <td style={{ color: 'var(--text-tertiary)', fontSize: '13px' }}>{new Date(org.date).toLocaleDateString()}</td>
                        <td style={{ position: 'relative' }}>
                          <button className="btn-icon-only" onClick={() => setActiveDropdown(activeDropdown === org.id ? null : org.id)}>
                            <MoreHorizontal size={18} />
                          </button>
                          {activeDropdown === org.id && (
                            <div className="dropdown-panel-premium" style={{ position: 'absolute', right: '40px', top: '10px', zIndex: 10 }}>
                              <button className="dropdown-item" onClick={() => router.push(`/super_admin/organizations/${org.id}`)}>
                                <Eye size={14} /> View Profile
                              </button>
                              <button className="dropdown-item" onClick={() => handleLoginAsOrg(org.id)}><ExternalLink size={14} /> Login As Org</button>
                              <div className="dropdown-divider"></div>
                              <button className="dropdown-item" onClick={() => openUpgradeModal(org.id)}><ArrowUpCircle size={14} /> Change Plan</button>
                              {org.status === 'Active' ? (
                                <button className="dropdown-item danger" onClick={() => openSuspendModal(org.id)}><Ban size={14} /> Suspend</button>
                              ) : (
                                <button className="dropdown-item" style={{ color: 'var(--green)' }} onClick={() => handleUnsuspend(org.id)}><CheckCircle size={14} /> Unsuspend</button>
                              )}
                            </div>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '16px', marginTop: '24px' }}>
              <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Page {page} of {totalPages}</span>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button 
                  disabled={page === 1} 
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '36px', height: '36px', border: '1px solid var(--border)', borderRadius: '8px', backgroundColor: page === 1 ? 'var(--bg-secondary)' : 'white', color: page === 1 ? 'var(--text-muted)' : 'var(--text-primary)', cursor: page === 1 ? 'not-allowed' : 'pointer' }}
                >
                  <ChevronLeft size={16} />
                </button>
                <button 
                  disabled={page === totalPages} 
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '36px', height: '36px', border: '1px solid var(--border)', borderRadius: '8px', backgroundColor: page === totalPages ? 'var(--bg-secondary)' : 'white', color: page === totalPages ? 'var(--text-muted)' : 'var(--text-primary)', cursor: page === totalPages ? 'not-allowed' : 'pointer' }}
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
