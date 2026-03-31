"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function LogsPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const router = useRouter();

  useEffect(() => {
    fetchLogs();
  }, [router]);

  const fetchLogs = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const response = await fetch("http://localhost:8080/analytics/logs", {
        headers: { "Authorization": `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        setLogs(data);
      } else {
        if (response.status === 401) {
          localStorage.removeItem("token");
          router.push("/login");
        }
        setError("Failed to fetch logs");
      }
    } catch (err) {
      setError("Connection error");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading logs...</div>;

  return (
    <div>
      <h1 className="text-gradient" style={{ fontSize: '2.5rem', marginBottom: '32px' }}>Request Logs</h1>
      
      <div className="glass-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h3>Recent Activity</h3>
          <button onClick={fetchLogs} className="btn-primary" style={{ padding: '8px 16px', fontSize: '14px' }}>
            Refresh
          </button>
        </div>
        
        {logs.length === 0 ? (
          <p style={{ color: '#666', textAlign: 'center', marginTop: '50px' }}>No activity logged yet. Use your API Key to make requests.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Method</th>
                <th>Endpoint</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id}>
                  <td style={{ color: '#888' }}>{new Date(log.timestamp).toLocaleString()}</td>
                  <td style={{ fontWeight: 600 }}>{log.method}</td>
                  <td><code>{log.endpoint}</code></td>
                  <td>
                    <span className={`status-badge ${log.status >= 400 ? 'status-error' : 'status-success'}`}>
                      {log.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
