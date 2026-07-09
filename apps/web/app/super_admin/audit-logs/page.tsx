"use client";

import React, { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { History, ChevronLeft, ChevronRight } from 'lucide-react';
import { useAdminAuditLogs } from '@/services/admin-stats';
import '../../(dashboard)/main/main.css';

export default function AuditLogsPage() {
  const [page, setPage] = useState(1);
  
  const { data: ledger, isLoading } = useAdminAuditLogs(page, 20);

  const logs = ledger?.data ?? [];
  const totalPages = ledger?.total_pages ?? 1;

  return (
    <div style={{ padding: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '28px', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '12px', fontWeight: 800 }}>
            <History size={28} color="var(--primary)" /> 
            Audit Logs
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>System-wide administrative action logs.</p>
        </div>
      </div>

      {isLoading ? (
        <div style={{ display: 'flex', height: '50vh', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
          <div className="animate-spin" style={{ width: '32px', height: '32px', border: '3px solid var(--border-light)', borderTopColor: 'var(--primary)', borderRadius: '50%' }}></div>
          <span style={{ marginLeft: '12px', fontWeight: 600 }}>Loading logs...</span>
        </div>
      ) : (
        <>
          <Card className="table-card-premium" style={{ marginTop: 0 }}>
            <div className="table-responsive">
              <table className="data-table-premium" style={{ width: '100%', minWidth: '800px' }}>
                <thead>
                  <tr>
                    <th>Admin</th>
                    <th>Action</th>
                    <th>Timestamp</th>
                    <th>IP Address</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.length === 0 ? (
                    <tr>
                      <td colSpan={4} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-tertiary)' }}>No audit logs recorded yet.</td>
                    </tr>
                  ) : (
                    logs.map((log) => (
                      <tr key={log.id}>
                        <td style={{ fontWeight: 600 }}>{log.admin}</td>
                        <td>{log.action}</td>
                        <td>{new Date(log.timestamp).toLocaleString()}</td>
                        <td style={{ color: 'var(--text-tertiary)' }}>{log.ip || 'Unknown'}</td>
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
