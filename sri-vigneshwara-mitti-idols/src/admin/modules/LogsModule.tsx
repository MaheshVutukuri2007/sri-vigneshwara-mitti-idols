import React, { useEffect, useState } from 'react';
import { FileText } from 'lucide-react';
import { AuditLog } from '../../types';
import { getAuditLogs } from '../../services/db';

export const LogsModule: React.FC = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);

  useEffect(() => {
    getAuditLogs().then(setLogs);
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-serif font-bold text-amber-950">Audit & Notification Logs</h1>
        <p className="text-xs text-amber-800">System audit trail for order status modifications and security actions</p>
      </div>

      <div className="bg-white rounded-2xl border border-amber-200/80 overflow-x-auto shadow-xs">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-amber-100/60 border-b border-amber-200 text-amber-950 font-bold uppercase text-[10px] tracking-wider">
              <th className="p-3">Timestamp</th>
              <th className="p-3">Action</th>
              <th className="p-3">User</th>
              <th className="p-3">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-amber-100">
            {logs.map((l) => (
              <tr key={l.id}>
                <td className="p-3 font-mono text-amber-800">{new Date(l.timestamp).toLocaleString()}</td>
                <td className="p-3 font-bold text-amber-950">{l.action}</td>
                <td className="p-3">{l.user}</td>
                <td className="p-3 font-mono text-[11px]">{JSON.stringify(l.details)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
