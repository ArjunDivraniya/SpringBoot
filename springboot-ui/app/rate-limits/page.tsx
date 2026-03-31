"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function RateLimitsPage() {
  const [rules, setRules] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [newRule, setNewRule] = useState({ endpoint: "", limitCount: 100, timeWindow: 60 });
  const router = useRouter();

  useEffect(() => {
    fetchRules();
  }, [router]);

  const fetchRules = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const response = await fetch("http://localhost:8080/rate-limit", {
        headers: { "Authorization": `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        setRules(data);
      } else {
        if (response.status === 401) {
          localStorage.removeItem("token");
          router.push("/login");
        }
        setError("Failed to fetch rules");
      }
    } catch (err) {
      setError("Connection error");
    } finally {
      setLoading(false);
    }
  };

  const handleAddRule = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    if (!token) return;
    
    try {
      const response = await fetch("http://localhost:8080/rate-limit", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}` 
        },
        body: JSON.stringify(newRule),
      });

      if (response.ok) {
        setNewRule({ endpoint: "", limitCount: 100, timeWindow: 60 });
        fetchRules();
      } else {
        setError("Failed to add rule");
      }
    } catch (err) {
      setError("Server connection failed");
    }
  };

  const handleDeleteRule = async (id: number) => {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const response = await fetch(`http://localhost:8080/rate-limit/${id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      });

      if (response.ok) {
        fetchRules();
      } else {
        setError("Failed to delete rule");
      }
    } catch (err) {
      setError("Connection error");
    }
  };

  if (loading) return <div>Loading rules...</div>;

  return (
    <div>
      <h1 className="text-gradient" style={{ fontSize: '2.5rem', marginBottom: '32px' }}>Rate Limit Configuration</h1>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '40px', alignItems: 'start' }}>
        <div className="glass-card">
          <h3 style={{ marginBottom: '24px' }}>Add New Rule</h3>
          <form onSubmit={handleAddRule}>
            <label style={{ display: 'block', marginBottom: '8px', color: '#888' }}>Endpoint Path</label>
            <input 
              type="text" 
              value={newRule.endpoint} 
              onChange={(e) => setNewRule({ ...newRule, endpoint: e.target.value })} 
              placeholder="/api/v1/data or *"
              required 
            />
            
            <label style={{ display: 'block', marginBottom: '8px', color: '#888' }}>Request Limit</label>
            <input 
              type="number" 
              value={newRule.limitCount} 
              onChange={(e) => setNewRule({ ...newRule, limitCount: parseInt(e.target.value) })} 
              required 
            />
            
            <label style={{ display: 'block', marginBottom: '8px', color: '#888' }}>Time Window (seconds)</label>
            <input 
              type="number" 
              value={newRule.timeWindow} 
              onChange={(e) => setNewRule({ ...newRule, timeWindow: parseInt(e.target.value) })} 
              required 
            />
            
            <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '16px' }}>
              Create Rule
            </button>
          </form>
          {error && <p style={{ color: '#f87171', marginTop: '16px', fontSize: '0.9rem' }}>{error}</p>}
        </div>

        <div className="glass-card" style={{ minHeight: '400px' }}>
          <h3 style={{ marginBottom: '24px' }}>Active Rules</h3>
          {rules.length === 0 ? (
            <p style={{ color: '#666', textAlign: 'center', marginTop: '100px' }}>No custom rules set. Default (100 req/min) applies.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Endpoint</th>
                  <th>Limit</th>
                  <th>Window</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {rules.map((rule) => (
                  <tr key={rule.id}>
                    <td style={{ fontWeight: 600 }}>{rule.endpoint}</td>
                    <td>{rule.limitCount} requests</td>
                    <td>{rule.timeWindow}s</td>
                    <td>
                      <button 
                        onClick={() => handleDeleteRule(rule.id)}
                        style={{ color: '#f87171', background: 'none', border: 'none', cursor: 'pointer' }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
