"use client";
/* eslint-disable react-hooks/set-state-in-effect */

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Settings, Save, Plus, Check, Trash2, Inbox, Phone, MapPin, Building2, Clock, Eye } from 'lucide-react';
import {
  useSubscriptionPlans,
  useCreatePlan,
  useUpdatePlan,
  useDeletePlan
} from '@/services/subscriptions';
import { type SubscriptionPlan } from '@/lib/api/endpoints/subscriptions';
import {
  useSalesRequests,
  useUpdateSalesRequestStatus
} from '@/services/sales-requests';
import '../../(dashboard)/main/main.css';

export default function PricingConfigurationPage() {
  const [activeTab, setActiveTab] = useState('plans');
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('Configuration Saved Successfully');
  const [selectedRequest, setSelectedRequest] = useState<string | null>(null);

  // React Query Hooks
  const { data: plans = [], isLoading: isPlansLoading } = useSubscriptionPlans();
  const createMutation = useCreatePlan();
  const updateMutation = useUpdatePlan();
  const deleteMutation = useDeletePlan();

  const { data: salesRequests = [], isLoading: isRequestsLoading } = useSalesRequests();
  const updateStatusMutation = useUpdateSalesRequestStatus();

  // Local state for tracking unsaved pricing/features for plans
  const [localPlans, setLocalPlans] = useState<SubscriptionPlan[]>([]);

  useEffect(() => {
    if (plans.length > 0) {
      setLocalPlans(plans);
    }
  }, [plans]);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const handleCreatePlan = async () => {
    try {
      await createMutation.mutateAsync({
        name: 'New Custom Plan',
        price: 15000,
        features: "Feature 1\nFeature 2",
        color: 'var(--green)',
        limit_loc: 10
      });
      triggerToast('Plan created successfully');
    } catch (e) {
      triggerToast('Failed to create plan');
    }
  };

  const handleDeletePlan = async (id: string) => {
    if (!confirm('Are you sure you want to delete this subscription plan?')) return;
    try {
      await deleteMutation.mutateAsync(id);
      triggerToast('Plan deleted successfully');
    } catch (e) {
      triggerToast('Failed to delete plan');
    }
  };

  const handleUpdateField = (id: string, field: string, value: string | number) => {
    setLocalPlans(prev => prev.map(p => p.id === id ? { ...p, [field]: value } : p));
  };

  const handleSavePlan = async (plan: SubscriptionPlan) => {
    try {
      await updateMutation.mutateAsync({
        id: plan.id,
        input: {
          name: plan.name,
          price: Number(plan.price),
          features: plan.features,
          color: plan.color,
          limit_loc: Number(plan.limit_loc),
          disabled: plan.disabled
        }
      });
      triggerToast(`Plan "${plan.name}" saved successfully`);
    } catch (e) {
      triggerToast('Failed to update plan');
    }
  };

  const handleMarkContacted = async (id: string) => {
    try {
      await updateStatusMutation.mutateAsync({ id, status: 'Contacted' });
      triggerToast('Sales request updated to contacted');
    } catch (e) {
      triggerToast('Failed to update status');
    }
  };

  const isLoading = isPlansLoading || isRequestsLoading;

  if (isLoading) {
    return (
      <div style={{ display: 'flex', height: '80vh', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
        <div className="animate-spin" style={{ width: '32px', height: '32px', border: '3px solid var(--border-light)', borderTopColor: 'var(--primary)', borderRadius: '50%' }}></div>
        <span style={{ marginLeft: '12px', fontWeight: 600 }}>Loading Pricing Configuration...</span>
      </div>
    );
  }

  return (
    <div style={{ padding: '24px', position: 'relative' }}>
      
      {/* Toast Notification */}
      {showToast && (
        <div style={{
          position: 'fixed', top: '24px', right: '24px', backgroundColor: 'var(--bg-primary)',
          border: '1px solid var(--green)', padding: '16px 24px', borderRadius: '12px',
          display: 'flex', alignItems: 'center', gap: '12px', zIndex: 1000,
          boxShadow: 'var(--shadow-lg)', animation: 'modalSlideUp 0.3s var(--ease)'
        }}>
          <div style={{ width: '24px', height: '24px', borderRadius: '50%', backgroundColor: 'var(--green-light)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Check size={14} color="var(--green)" />
          </div>
          <span style={{ fontWeight: 600, fontSize: '14px', color: 'var(--text-primary)' }}>{toastMessage}</span>
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '32px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '28px', marginBottom: '8px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Settings size={28} color="var(--primary)" /> 
            Pricing Configuration
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>Adjust subscription plan costs, allowed location limits, and feature lists.</p>
        </div>
        {activeTab === 'plans' && (
          <Button className="btn-primary" size="lg" onClick={handleCreatePlan}><Plus size={18} style={{ marginRight: '8px' }}/> Create New Plan</Button>
        )}
      </div>

      <div style={{ display: 'flex', gap: '16px', marginBottom: '24px', borderBottom: '1px solid var(--border)' }}>
        <button 
          onClick={() => setActiveTab('plans')}
          style={{ padding: '12px 24px', border: 'none', background: 'none', borderBottom: activeTab === 'plans' ? '2px solid var(--primary)' : '2px solid transparent', color: activeTab === 'plans' ? 'var(--primary)' : 'var(--text-secondary)', fontWeight: 600, cursor: 'pointer' }}
        >
          Subscription Plans
        </button>
        <button 
          onClick={() => setActiveTab('requests')}
          style={{ padding: '12px 24px', border: 'none', background: 'none', borderBottom: activeTab === 'requests' ? '2px solid var(--primary)' : '2px solid transparent', color: activeTab === 'requests' ? 'var(--primary)' : 'var(--text-secondary)', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <Inbox size={16} /> Sales Requests
          {salesRequests.filter(r => r.status === 'Pending').length > 0 && (
            <span style={{ backgroundColor: 'var(--red)', color: 'white', fontSize: '11px', fontWeight: 700, padding: '2px 6px', borderRadius: '10px', lineHeight: 1 }}>
              {salesRequests.filter(r => r.status === 'Pending').length}
            </span>
          )}
        </button>
      </div>

      {activeTab === 'plans' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
          {localPlans.map((plan) => (
            <Card key={plan.id} className="glass-morphism" style={{ padding: '24px', borderTop: `4px solid ${plan.color || 'var(--primary)'}`, position: 'relative' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <input 
                  type="text" 
                  value={plan.name}
                  onChange={(e) => handleUpdateField(plan.id, 'name', e.target.value)}
                  style={{ fontSize: '18px', fontWeight: 700, color: plan.color || 'var(--text-primary)', border: 'none', background: 'transparent', outline: 'none', width: '70%' }}
                />
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button onClick={() => handleSavePlan(plan)} style={{ background: 'none', border: 'none', color: 'var(--green)', cursor: 'pointer', padding: '4px' }} title="Save Plan">
                    <Save size={16} />
                  </button>
                  <button onClick={() => handleDeletePlan(plan.id)} style={{ background: 'none', border: 'none', color: 'var(--red)', cursor: 'pointer', padding: '4px' }} title="Delete Plan">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px', color: 'var(--text-secondary)' }}>Monthly Price (₦)</label>
                <input 
                  type="number" 
                  value={plan.price} 
                  onChange={(e) => handleUpdateField(plan.id, 'price', Number(e.target.value))}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '14px', backgroundColor: 'var(--bg-primary)' }} 
                />
              </div>
              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px', color: 'var(--text-secondary)' }}>Max Locations Limit</label>
                <input 
                  type="number" 
                  value={plan.limit_loc} 
                  onChange={(e) => handleUpdateField(plan.id, 'limit_loc', Number(e.target.value))}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '14px', backgroundColor: 'var(--bg-primary)' }} 
                />
              </div>
              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px', color: 'var(--text-secondary)' }}>Color (Hex or Variable)</label>
                <input 
                  type="text" 
                  value={plan.color} 
                  onChange={(e) => handleUpdateField(plan.id, 'color', e.target.value)}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '14px', backgroundColor: 'var(--bg-primary)' }} 
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px', color: 'var(--text-secondary)' }}>Features (One per line)</label>
                <textarea 
                  rows={4} 
                  value={plan.features} 
                  onChange={(e) => handleUpdateField(plan.id, 'features', e.target.value)}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '14px', resize: 'vertical', backgroundColor: 'var(--bg-primary)' }} 
                />
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Sales Requests Tab */}
      {activeTab === 'requests' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {salesRequests.length === 0 ? (
            <Card style={{ padding: '48px', textAlign: 'center' }}>
              <Inbox size={48} color="var(--text-tertiary)" style={{ marginBottom: '16px' }} />
              <h3 style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>No Sales Requests Yet</h3>
              <p style={{ color: 'var(--text-tertiary)', fontSize: '14px' }}>When organizations request Enterprise or White-Label plans, they will appear here.</p>
            </Card>
          ) : (
            salesRequests.map(req => (
              <Card key={req.id} style={{ padding: '0', overflow: 'hidden', border: req.status === 'Pending' ? '1px solid var(--orange)' : '1px solid var(--border)' }}>
                <div style={{ padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', borderBottom: selectedRequest === req.id ? '1px solid var(--border)' : 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flex: 1, minWidth: '200px' }}>
                    <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: req.plan.toLowerCase().includes('enterprise') ? 'linear-gradient(135deg, #667eea, #764ba2)' : 'linear-gradient(135deg, #f093fb, #f5576c)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Building2 size={20} color="white" />
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '15px' }}>{req.org_name}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-tertiary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Clock size={12} /> {new Date(req.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{ 
                      padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 600,
                      background: req.plan.toLowerCase().includes('enterprise') ? 'rgba(102, 126, 234, 0.1)' : 'rgba(245, 87, 108, 0.1)',
                      color: req.plan.toLowerCase().includes('enterprise') ? '#667eea' : '#f5576c'
                    }}>{req.plan}</span>
                    <span style={{ 
                      padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 600,
                      background: req.status === 'Pending' ? 'var(--orange-light)' : 'var(--green-light)',
                      color: req.status === 'Pending' ? 'var(--orange)' : 'var(--green)'
                    }}>{req.status}</span>
                    <button onClick={() => setSelectedRequest(selectedRequest === req.id ? null : req.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 600, fontSize: '13px' }}>
                      <Eye size={16} /> {selectedRequest === req.id ? 'Hide' : 'View'}
                    </button>
                  </div>
                </div>
                {selectedRequest === req.id && (
                  <div style={{ padding: '20px 24px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', backgroundColor: 'var(--bg-secondary)' }}>
                    <div>
                      <div style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--text-tertiary)', fontWeight: 700, marginBottom: '6px', letterSpacing: '0.5px' }}>Contact Name</div>
                      <div style={{ fontSize: '14px', fontWeight: 600 }}>{req.name}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--text-tertiary)', fontWeight: 700, marginBottom: '6px', letterSpacing: '0.5px' }}>Phone</div>
                      <div style={{ fontSize: '14px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}><Phone size={14} color="var(--primary)" /> {req.phone}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--text-tertiary)', fontWeight: 700, marginBottom: '6px', letterSpacing: '0.5px' }}>Address</div>
                      <div style={{ fontSize: '14px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}><MapPin size={14} color="var(--primary)" /> {req.address || 'N/A'}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--text-tertiary)', fontWeight: 700, marginBottom: '6px', letterSpacing: '0.5px' }}>Org Size</div>
                      <div style={{ fontSize: '14px', fontWeight: 600 }}>{req.org_size || 'N/A'} members</div>
                    </div>
                    <div style={{ gridColumn: '1 / -1' }}>
                      <div style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--text-tertiary)', fontWeight: 700, marginBottom: '6px', letterSpacing: '0.5px' }}>Requirements</div>
                      <div style={{ fontSize: '14px', lineHeight: 1.5, color: 'var(--text-secondary)', backgroundColor: 'var(--bg-primary)', padding: '12px', borderRadius: '8px', border: '1px solid var(--border)' }}>{req.needs || 'None specified.'}</div>
                    </div>
                    {req.status === 'Pending' && (
                      <div style={{ gridColumn: '1 / -1', display: 'flex', gap: '12px', justifyContent: 'flex-end', paddingTop: '8px' }}>
                        <Button variant="outline" size="sm" onClick={() => handleMarkContacted(req.id)}>Mark Contacted</Button>
                        <Button className="btn-primary" size="sm" onClick={() => window.open(`tel:${req.phone}`)}><Phone size={14} style={{ marginRight: '6px' }} /> Call Now</Button>
                      </div>
                    )}
                  </div>
                )}
              </Card>
            ))
          )}
        </div>
      )}

    </div>
  );
}
