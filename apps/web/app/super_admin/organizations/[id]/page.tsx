"use client";

import React, { use, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { 
  Building2, 
  ArrowLeft, 
  MapPin, 
  Users, 
  CreditCard, 
  Activity,
  Ban,
  ArrowUpCircle,
  ExternalLink,
  ChevronRight,
  AlertTriangle,
  X,
  Check,
  CheckCircle,
  FileText
} from 'lucide-react';
import {
  useAdminOrganizationDetails,
  useSuspendOrganization,
  useUnsuspendOrganization,
  useOverrideOrganizationPlan,
  useImpersonateOrganization
} from '@/services/admin-organizations';
import '../../../(dashboard)/main/main.css';

type ViewState = 'overview' | 'location' | 'team';

export default function OrganizationProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const unwrappedParams = use(params);
  
  // Fetch details from backend API
  const { data: org, isLoading, error } = useAdminOrganizationDetails(unwrappedParams.id);

  // Modals state
  const [suspendModalOpen, setSuspendModalOpen] = useState(false);
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const [suspendReason, setSuspendReason] = useState('');
  
  // Drill-down State
  const [view, setView] = useState<ViewState>('overview');
  const [selectedLocationId, setSelectedLocationId] = useState<string | null>(null);
  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null);

  // Mutations
  const suspendMutation = useSuspendOrganization();
  const unsuspendMutation = useUnsuspendOrganization();
  const planOverrideMutation = useOverrideOrganizationPlan();
  const impersonateMutation = useImpersonateOrganization();

  const handleLoginAsOrg = async () => {
    try {
      await impersonateMutation.mutateAsync(unwrappedParams.id);
      router.push('/main');
    } catch (e) {
      alert('Impersonation failed: ' + (e instanceof Error ? e.message : 'Unknown error'));
    }
  };

  const handleSuspend = async () => {
    if (!suspendReason.trim()) return;
    try {
      await suspendMutation.mutateAsync({ id: unwrappedParams.id, reason: suspendReason });
      setSuspendModalOpen(false);
      setSuspendReason('');
    } catch (e) {
      alert('Failed to suspend organization');
    }
  };

  const handleUnsuspend = async () => {
    if (!confirm('Are you sure you want to unsuspend this organization?')) return;
    try {
      await unsuspendMutation.mutateAsync(unwrappedParams.id);
    } catch (e) {
      alert('Failed to unsuspend organization');
    }
  };

  const handleUpgrade = async (newPlan: string) => {
    try {
      await planOverrideMutation.mutateAsync({ id: unwrappedParams.id, plan: newPlan });
      setUpgradeModalOpen(false);
    } catch (e) {
      alert('Failed to update plan');
    }
  };

  if (isLoading) {
    return (
      <div style={{ display: 'flex', height: '80vh', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
        <div className="animate-spin" style={{ width: '32px', height: '32px', border: '3px solid var(--border-light)', borderTopColor: 'var(--primary)', borderRadius: '50%' }}></div>
        <span style={{ marginLeft: '12px', fontWeight: 600 }}>Loading Organization Profile...</span>
      </div>
    );
  }

  if (error || !org) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
        <AlertTriangle size={48} color="var(--red)" style={{ marginBottom: '16px' }} />
        <h2>Error Loading Profile</h2>
        <p>This organization could not be retrieved, or you do not have permission to view it.</p>
        <Button variant="outline" onClick={() => router.push('/super_admin/organizations')} style={{ marginTop: '16px' }}>Back to Organizations</Button>
      </div>
    );
  }

  const selectedLocation = org.locations?.find(loc => loc.id === selectedLocationId);
  const selectedTeam = selectedLocation?.teams?.find(t => t.id === selectedTeamId);

  // Totals calculations
  const totalLocations = org.locations?.length ?? 0;
  const totalTeams = org.locations?.reduce((acc, loc) => acc + (loc.teams?.length ?? 0), 0) ?? 0;
  const totalForms = org.locations?.reduce((acc, loc) => acc + (loc.teams?.reduce((tAcc, t) => tAcc + (t.forms?.length ?? 0), 0) ?? 0), 0) ?? 0;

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
      {suspendModalOpen && (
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
                Are you sure you want to suspend <strong>{org.name}</strong>? 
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
                  disabled={!suspendReason.trim()}
                >
                  Proceed to Suspend
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Upgrade Modal */}
      {upgradeModalOpen && (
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
                Select a new billing plan for <strong>{org.name}</strong>.
              </p>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {['Free', 'Growth', 'Network', 'Enterprise'].map(planName => (
                  <button 
                    key={planName}
                    onClick={() => handleUpgrade(planName)}
                    style={{ 
                      padding: '16px', borderRadius: '12px', border: org.plan_type === planName ? '2px solid var(--primary)' : '1px solid var(--border)', 
                      background: org.plan_type === planName ? 'rgba(0,122,255,0.08)' : 'var(--bg-primary)',
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', textAlign: 'left',
                      transition: 'all 0.2s ease', width: '100%'
                    }}
                  >
                    <span style={{ fontWeight: 600, color: org.plan_type === planName ? 'var(--primary)' : 'var(--text-primary)' }}>{planName} Plan</span>
                    {org.plan_type === planName && <Check size={18} color="var(--primary)" />}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Header Info & Breadcrumbs */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
        {view === 'overview' && (
          <Button variant="outline" size="sm" onClick={() => router.push('/super_admin/organizations')} style={{ borderRadius: '20px', padding: '8px 16px' }}>
            <ArrowLeft size={16} /> Back to Organizations
          </Button>
        )}
        {view === 'location' && (
          <Button variant="outline" size="sm" onClick={() => setView('overview')} style={{ borderRadius: '20px', padding: '8px 16px' }}>
            <ArrowLeft size={16} /> Back to {org.name} Overview
          </Button>
        )}
        {view === 'team' && (
          <Button variant="outline" size="sm" onClick={() => setView('location')} style={{ borderRadius: '20px', padding: '8px 16px' }}>
            <ArrowLeft size={16} /> Back to {selectedLocation?.name}
          </Button>
        )}
      </div>

      {view === 'overview' && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '32px', flexWrap: 'wrap', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '64px', height: '64px', borderRadius: '16px', backgroundColor: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', fontWeight: 800 }}>
              {org.name.substring(0, 1)}
            </div>
            <div>
              <h1 style={{ fontSize: '28px', marginBottom: '4px', fontWeight: 800 }}>{org.name}</h1>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center', fontSize: '13px', color: 'var(--text-secondary)' }}>
                <span>Subdomain: {org.subdomain}.vemtap.com</span>
                <span>•</span>
                <span>Created: {new Date(org.createdAt).toLocaleDateString()}</span>
                <span>•</span>
                <span style={{ 
                  fontWeight: 600, padding: '2px 8px', borderRadius: '12px',
                  backgroundColor: org.subscription_status === 'Active' ? '#dcfce7' : '#fee2e2',
                  color: org.subscription_status === 'Active' ? '#166534' : '#991b1b'
                }}>
                  {org.subscription_status}
                </span>
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <Button variant="outline" onClick={handleLoginAsOrg}><ExternalLink size={16} style={{ marginRight: '8px' }}/> Login As Org</Button>
            <Button variant="outline" onClick={() => setUpgradeModalOpen(true)}><ArrowUpCircle size={16} style={{ marginRight: '8px' }}/> Change Plan</Button>
            {org.subscription_status === 'Active' ? (
              <Button variant="outline" style={{ color: 'var(--red)', borderColor: '#fca5a5' }} onClick={() => setSuspendModalOpen(true)}><Ban size={16} style={{ marginRight: '8px' }}/> Suspend</Button>
            ) : (
              <Button variant="outline" style={{ color: 'var(--green)', borderColor: '#bbf7d0' }} onClick={handleUnsuspend}><CheckCircle size={16} style={{ marginRight: '8px' }}/> Unsuspend</Button>
            )}
          </div>
        </div>
      )}

      {/* Overview Level */}
      {view === 'overview' && (
        <>
          {/* Stats Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '24px', marginBottom: '40px' }}>
            <Card className="glass-morphism" style={{ padding: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                <CreditCard size={18} color="var(--purple)" />
                <h3 style={{ fontSize: '16px', margin: 0, fontWeight: 700 }}>Subscription</h3>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Current Plan</span>
                  <span style={{ fontWeight: 700 }}>{org.plan_type}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Limit Override Slots</span>
                  <span style={{ fontWeight: 700 }}>+{org.location_limit_override} locs</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Billing Status</span>
                  <span style={{ fontWeight: 700, color: org.subscription_status === 'Active' ? 'var(--green)' : 'var(--red)' }}>
                    {org.subscription_status === 'Active' ? 'Verified' : 'Suspended'}
                  </span>
                </div>
              </div>
            </Card>

            <Card className="glass-morphism" style={{ padding: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                <Activity size={18} color="var(--blue)" />
                <h3 style={{ fontSize: '16px', margin: 0, fontWeight: 700 }}>Platform Usage</h3>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <div style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>Locations</div>
                  <div style={{ fontSize: '24px', fontWeight: 700 }}>{totalLocations}</div>
                </div>
                <div>
                  <div style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>Teams</div>
                  <div style={{ fontSize: '24px', fontWeight: 700 }}>{totalTeams}</div>
                </div>
                <div style={{ gridColumn: 'span 2' }}>
                  <div style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>Total Active Forms</div>
                  <div style={{ fontSize: '24px', fontWeight: 700 }}>{totalForms}</div>
                </div>
              </div>
            </Card>
          </div>

          <h2 style={{ fontSize: '20px', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px', fontWeight: 700 }}>
            <MapPin size={24} color="var(--primary)" /> 
            Locations ({totalLocations})
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
            {org.locations?.map(location => (
              <Card 
                key={location.id} 
                className="hover-card"
                onClick={() => { setSelectedLocationId(location.id); setView('location'); }}
                style={{ padding: '24px', cursor: 'pointer', transition: 'all 0.2s', border: '1px solid var(--border)' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                  <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: 'var(--blue-light)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <MapPin size={24} color="var(--blue)" />
                  </div>
                  <ChevronRight size={20} color="var(--text-tertiary)" />
                </div>
                <h3 style={{ fontSize: '18px', marginBottom: '4px', fontWeight: 700 }}>{location.name} {location.is_hq && <span style={{ fontSize: '11px', color: 'var(--primary)', backgroundColor: 'var(--blue-subtle)', padding: '2px 8px', borderRadius: '12px', marginLeft: '6px' }}>HQ</span>}</h3>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '16px' }}>{location.address}, {location.city}</p>
                
                <div style={{ display: 'flex', gap: '8px', paddingTop: '16px', borderTop: '1px solid var(--border)' }}>
                  <span style={{ fontSize: '12px', fontWeight: 600, backgroundColor: 'var(--bg-secondary)', padding: '4px 12px', borderRadius: '12px', color: 'var(--text-secondary)' }}>
                    {location.teams?.length ?? 0} Teams
                  </span>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}

      {/* Location Level */}
      {view === 'location' && selectedLocation && (
        <div className="animation-fade-in">
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '32px' }}>
            <div style={{ width: '56px', height: '56px', borderRadius: '12px', backgroundColor: 'var(--blue-light)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <MapPin size={28} color="var(--blue)" />
            </div>
            <div>
              <h1 style={{ fontSize: '28px', marginBottom: '4px', fontWeight: 800 }}>{selectedLocation.name}</h1>
              <p style={{ color: 'var(--text-secondary)' }}>{selectedLocation.address}, {selectedLocation.city}, {selectedLocation.state} • Part of {org.name}</p>
            </div>
          </div>

          <h2 style={{ fontSize: '20px', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px', fontWeight: 700 }}>
            <Users size={24} color="var(--purple)" /> 
            Teams ({selectedLocation.teams?.length ?? 0})
          </h2>

          {selectedLocation.teams?.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)' }}>No teams set up for this location yet.</p>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
              {selectedLocation.teams?.map(team => (
                <Card 
                  key={team.id} 
                  className="hover-card"
                  onClick={() => { setSelectedTeamId(team.id); setView('team'); }}
                  style={{ padding: '24px', cursor: 'pointer', transition: 'all 0.2s', border: '1px solid var(--border)' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                    <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: 'var(--purple-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Users size={24} color="var(--purple)" />
                    </div>
                    <ChevronRight size={20} color="var(--text-tertiary)" />
                  </div>
                  <h3 style={{ fontSize: '18px', marginBottom: '8px', fontWeight: 700 }}>{team.name}</h3>
                  <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '16px' }}>{team.description || 'No description provided.'}</p>
                  
                  <div style={{ display: 'flex', gap: '8px', paddingTop: '16px', borderTop: '1px solid var(--border)' }}>
                    <span style={{ fontSize: '12px', fontWeight: 600, backgroundColor: 'var(--bg-secondary)', padding: '4px 12px', borderRadius: '12px', color: 'var(--text-secondary)' }}>
                      {team.forms?.length ?? 0} Forms
                    </span>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Team Level */}
      {view === 'team' && selectedTeam && (
        <div className="animation-fade-in">
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '32px' }}>
            <div style={{ width: '56px', height: '56px', borderRadius: '12px', backgroundColor: 'var(--purple-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Users size={28} color="var(--purple)" />
            </div>
            <div>
              <h1 style={{ fontSize: '28px', marginBottom: '4px', fontWeight: 800 }}>{selectedTeam.name}</h1>
              <p style={{ color: 'var(--text-secondary)' }}>{selectedTeam.description || 'No description'} • Location: {selectedLocation?.name}</p>
            </div>
          </div>

          <h2 style={{ fontSize: '20px', marginBottom: '16px', fontWeight: 700 }}>Forms list</h2>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {selectedTeam.forms?.length === 0 ? (
              <Card style={{ padding: '32px', textAlign: 'center', color: 'var(--text-tertiary)' }}>No forms associated with this team.</Card>
            ) : (
              selectedTeam.forms?.map(form => (
                <Card key={form.id} style={{ padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{ width: '40px', height: '40px', borderRadius: '8px', backgroundColor: 'var(--blue-light)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <FileText size={20} color="var(--blue)" />
                    </div>
                    <div>
                      <h4 style={{ margin: 0, fontSize: '15px', fontWeight: 700 }}>{form.title}</h4>
                      <span style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>Status: {form.status}</span>
                    </div>
                  </div>
                  <Button variant="outline" size="sm" onClick={handleLoginAsOrg}><ExternalLink size={14} style={{ marginRight: '6px' }} /> Login to View Responses</Button>
                </Card>
              ))
            )}
          </div>
        </div>
      )}

    </div>
  );
}
