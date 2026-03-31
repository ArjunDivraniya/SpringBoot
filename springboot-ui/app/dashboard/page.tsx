"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function DashboardPage() {
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const router = useRouter();

  useEffect(() => {
    const fetchSummary = async () => {
      const token = localStorage.getItem("token");
      if (!token) return;

      try {
        const response = await fetch("http://localhost:8080/analytics/summary", {
          headers: { "Authorization": `Bearer ${token}` }
        });

        if (response.ok) {
          const data = await response.json();
          setSummary(data);
        } else {
          if (response.status === 401) {
            localStorage.removeItem("token");
            router.push("/login");
          }
          setError("Failed to fetch analytics summary");
        }
      } catch (err) {
        setError("Connection error");
      } finally {
        setLoading(false);
      }
    };

    fetchSummary();
  }, [router]);

  if (loading) return <div>Loading analytics...</div>;

  return (
    <div>
      <h1 className="text-gradient" style={{ fontSize: '2.5rem', marginBottom: '32px' }}>Analytics Dashboard</h1>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px', marginBottom: '40px' }}>
        <div className="glass-card">
          <p style={{ color: '#888', marginBottom: '8px' }}>Total Requests</p>
          <h2 style={{ fontSize: '2.5rem' }}>{summary?.totalRequests || 0}</h2>
          <p style={{ color: 'var(--primary)', fontSize: '0.9rem', marginTop: '12px' }}>↑ 12% from last week</p>
        </div>
        
        <div className="glass-card">
          <p style={{ color: '#888', marginBottom: '8px' }}>Successful Calls</p>
          <h2 style={{ fontSize: '2.5rem', color: '#4ade80' }}>{summary?.successfulRequests || 0}</h2>
          <p style={{ color: '#888', fontSize: '0.9rem', marginTop: '12px' }}>Requests with 2xx status</p>
        </div>
        
        <div className="glass-card">
          <p style={{ color: '#888', marginBottom: '8px' }}>Blocked Requests</p>
          <h2 style={{ fontSize: '2.5rem', color: '#f87171' }}>{summary?.failedRequests || 0}</h2>
          <p style={{ color: '#888', fontSize: '0.9rem', marginTop: '12px' }}>Rate limit exceeded (429)</p>
        </div>
        
        <div className="glass-card">
          <p style={{ color: '#888', marginBottom: '8px' }}>Requests (Last 24h)</p>
          <h2 style={{ fontSize: '2.5rem' }}>{summary?.requestsLast24h || 0}</h2>
          <p style={{ color: '#888', fontSize: '0.9rem', marginTop: '12px' }}>Daily traffic volume</p>
        </div>
      </div>

      <div className="glass-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h3>API Performance</h3>
          <span style={{ color: 'var(--primary)', fontSize: '0.9rem' }}>Real-time usage graph</span>
        </div>
        <div style={{ height: '300px', display: 'flex', alignItems: 'flex-end', gap: '8px', padding: '10px' }}>
          {/* Mock Chart representation */}
          {[40, 60, 45, 90, 65, 80, 50, 70, 85, 60, 40, 55].map((val, i) => (
            <div 
              key={i} 
              style={{ 
                flex: 1, 
                height: `${val}%`, 
                background: 'linear-gradient(to top, var(--primary), transparent)', 
                borderRadius: '4px' 
              }}
            ></div>
          ))}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '16px', color: '#666', fontSize: '0.8rem' }}>
          <span>12 PM</span>
          <span>4 PM</span>
          <span>8 PM</span>
          <span>12 AM</span>
        </div>
      </div>
    </div>
  );
}
