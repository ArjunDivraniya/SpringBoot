"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function DashboardPage() {
  const [summary, setSummary] = useState<any>(null);
  const [graphData, setGraphData] = useState<any[]>([]);
  const [rules, setRules] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  
  // Console state
  const [testPath, setTestPath] = useState("/api/data");
  const [consoleLogs, setConsoleLogs] = useState<any[]>([]);
  const [isRunningTest, setIsRunningTest] = useState(false);
  const [copied, setCopied] = useState(false);

  const router = useRouter();

  useEffect(() => {
    fetchDashboardData();
  }, [router]);

  const fetchDashboardData = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const [sumRes, graphRes, rulesRes] = await Promise.all([
        fetch("http://localhost:8080/analytics/summary", { headers: { "Authorization": `Bearer ${token}` } }),
        fetch("http://localhost:8080/analytics/graph", { headers: { "Authorization": `Bearer ${token}` } }),
        fetch("http://localhost:8080/rate-limit", { headers: { "Authorization": `Bearer ${token}` } })
      ]);

      if (sumRes.ok && graphRes.ok && rulesRes.ok) {
        setSummary(await sumRes.json());
        setGraphData(await graphRes.json());
        setRules(await rulesRes.json());
      } else {
        if (sumRes.status === 401) {
          localStorage.removeItem("token");
          router.push("/login");
        }
        setError("Failed to fetch dashboard data");
      }
    } catch (err) {
      setError("Connection error");
    } finally {
      setLoading(false);
    }
  };

  const runApiTest = async () => {
    const apiKey = localStorage.getItem("apiKey");
    if (!apiKey) return;

    setIsRunningTest(true);
    const startTime = Date.now();
    
    try {
      const response = await fetch(`http://localhost:8080${testPath}`, {
        method: "GET",
        headers: { "X-API-KEY": apiKey }
      });

      const latency = Date.now() - startTime;
      const responseText = await response.text();
      let data;
      try {
        data = JSON.parse(responseText);
      } catch (e) {
        data = responseText;
      }

      const newLog = {
        path: testPath,
        status: response.status,
        latency,
        timestamp: new Date().toLocaleTimeString(),
        data: typeof data === 'object' ? JSON.stringify(data, null, 2) : data
      };

      setConsoleLogs(prev => [newLog, ...prev].slice(0, 5));
      
      // Refresh dashboard stats after test
      setTimeout(fetchDashboardData, 500);
    } catch (err) {
      console.error(err);
    } finally {
      setIsRunningTest(false);
    }
  };

  const handleRuleSelect = (endpoint: string) => {
    if (endpoint === "*") {
      setTestPath("/api/wildcard-test");
    } else {
      setTestPath(endpoint);
    }
  };

  const copyCurl = () => {
    const apiKey = localStorage.getItem("apiKey") || "YOUR_API_KEY";
    const curlCommand = `curl.exe -H "X-API-KEY: ${apiKey}" http://localhost:8080${testPath}`;
    navigator.clipboard.writeText(curlCommand);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) return <div>Loading dashboard...</div>;

  const maxCount = Math.max(...graphData.map((d: any) => d.count), 1);
  const currentApiKey = typeof window !== 'undefined' ? localStorage.getItem("apiKey") : "YOUR_API_KEY";

  return (
    <div>
      <h1 className="text-gradient" style={{ fontSize: '2.5rem', marginBottom: '32px' }}>System Overview</h1>
      
      {/* Top Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px', marginBottom: '40px' }}>
        <div className="glass-card">
          <p style={{ color: '#888', marginBottom: '8px' }}>Total Traffic</p>
          <h2 style={{ fontSize: '2.2rem' }}>{summary?.totalRequests || 0}</h2>
          <div style={{ height: '4px', background: '#333', marginTop: '12px', borderRadius: '2px' }}>
            <div style={{ width: '100%', height: '100%', background: 'var(--primary)', borderRadius: '2px' }}></div>
          </div>
        </div>
        <div className="glass-card">
          <p style={{ color: '#888', marginBottom: '8px' }}>Successful Calls</p>
          <h2 style={{ fontSize: '2.2rem', color: '#4ade80' }}>{summary?.successfulRequests || 0}</h2>
          <div style={{ height: '4px', background: '#333', marginTop: '12px', borderRadius: '2px' }}>
            <div style={{ width: `${(summary?.successfulRequests / (summary?.totalRequests || 1)) * 100}%`, height: '100%', background: '#4ade80', borderRadius: '2px' }}></div>
          </div>
        </div>
        <div className="glass-card">
          <p style={{ color: '#888', marginBottom: '8px' }}>Rate Limited</p>
          <h2 style={{ fontSize: '2.2rem', color: '#f87171' }}>{summary?.failedRequests || 0}</h2>
          <div style={{ height: '4px', background: '#333', marginTop: '12px', borderRadius: '2px' }}>
            <div style={{ width: `${(summary?.failedRequests / (summary?.totalRequests || 1)) * 100}%`, height: '100%', background: '#f87171', borderRadius: '2px' }}></div>
          </div>
        </div>
      </div>

      {/* Real-time Graph (Full Width) */}
      <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', marginBottom: '40px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
          <h3 style={{ fontSize: '1.2rem' }}>Traffic Velocity (Last 24h)</h3>
          <span style={{ fontSize: '0.8rem', background: 'rgba(99,102,241,0.1)', color: 'var(--primary)', padding: '4px 12px', borderRadius: '20px' }}>Active Monitoring</span>
        </div>
        
        <div style={{ flex: 1, display: 'flex', alignItems: 'flex-end', gap: '10px', minHeight: '250px', paddingBottom: '20px' }}>
          {graphData.length > 0 ? graphData.map((d: any, i: number) => (
            <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
              <div 
                style={{ 
                  width: '100%', 
                  height: `${(d.count / maxCount) * 200 || 2}px`, 
                  background: d.count > 0 ? 'linear-gradient(to top, var(--primary), var(--secondary))' : '#222',
                  borderRadius: '4px',
                  transition: 'all 0.5s ease',
                  boxShadow: d.count > 0 ? '0 0 10px rgba(99,102,241,0.3)' : 'none'
                }}
              ></div>
              <span style={{ fontSize: '0.7rem', color: '#666' }}>{d.hour}h</span>
            </div>
          )) : (
            <div style={{ width: '100%', textAlign: 'center', color: '#666' }}>No traffic data available yet</div>
          )}
        </div>
      </div>

      {/* API Test Terminal (Now at Bottom) */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        <div className="glass-card" style={{ background: '#050505', border: '1px solid #333' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h3 style={{ fontSize: '1rem', fontFamily: 'monospace', color: '#4ade80' }}>$ api_console</h3>
            <div style={{ display: 'flex', gap: '6px' }}>
              <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#ff5f56' }}></div>
              <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#ffbd2e' }}></div>
              <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#27c93f' }}></div>
            </div>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <p style={{ color: '#888', fontSize: '0.8rem', marginBottom: '8px', fontWeight: '500' }}>Quick Select Rule:</p>
            <select 
              className="select-input" 
              style={{ width: '100%', marginBottom: '20px' }}
              onChange={(e) => handleRuleSelect(e.target.value)}
            >
              <option value="">-- Manual Path --</option>
              {rules.map((rule) => (
                <option key={rule.id} value={rule.endpoint}>
                  {rule.endpoint === "*" ? "Global (Any Path)" : rule.endpoint} — {rule.limitCount} req / {rule.timeWindow}s
                </option>
              ))}
            </select>

            <p style={{ color: '#888', fontSize: '0.8rem', marginBottom: '8px', fontWeight: '500' }}>Active Endpoint Path:</p>
            <div style={{ display: 'flex', gap: '10px' }}>
              <input 
                type="text" 
                value={testPath}
                onChange={(e) => setTestPath(e.target.value)}
                style={{ flex: 1, background: '#111', fontSize: '14px', marginBottom: 0, fontFamily: 'monospace', border: '1px solid #333' }}
                placeholder="/api/example"
              />
              <button 
                onClick={runApiTest}
                disabled={isRunningTest}
                className="btn-primary"
                style={{ width: 'auto', padding: '0 28px', fontSize: '14px' }}
              >
                {isRunningTest ? "..." : "RUN TEST"}
              </button>
            </div>
          </div>

          <div style={{ 
            height: '300px', 
            overflowY: 'auto', 
            background: 'black', 
            borderRadius: '8px', 
            padding: '12px',
            fontFamily: 'monospace',
            fontSize: '12px',
            border: '1px solid #222'
          }}>
            {consoleLogs.length === 0 ? (
              <div style={{ color: '#555' }}>Waiting for request...</div>
            ) : consoleLogs.map((log, i) => (
              <div key={i} style={{ marginBottom: '16px', borderLeft: `2px solid ${log.status >= 400 ? '#f87171' : '#4ade80'}`, paddingLeft: '8px' }}>
                <div style={{ color: '#888' }}>[{log.timestamp}] GET {log.path}</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', margin: '4px 0' }}>
                  <span style={{ color: log.status >= 400 ? '#f87171' : '#4ade80' }}>STATUS: {log.status}</span>
                  <span style={{ color: 'var(--primary)' }}>{log.latency}ms</span>
                </div>
                <pre style={{ margin: 0, color: '#aaa', whiteSpace: 'pre-wrap', overflowX: 'auto', background: 'rgba(255,255,255,0.05)', padding: '4px', borderRadius: '4px' }}>
                  {log.data}
                </pre>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card">
          <h3 style={{ marginBottom: '24px' }}>Outside Testing</h3>
          <p style={{ color: '#888', fontSize: '0.9rem', marginBottom: '16px' }}>
            The curl command below updates automatically based on your selection or input above.
          </p>
          
          <div style={{ 
            background: '#000', 
            padding: '24px', 
            borderRadius: '12px', 
            border: '1px solid var(--card-border)',
            position: 'relative'
          }}>
            <code style={{ fontSize: '0.85rem', color: '#aaa', wordBreak: 'break-all', display: 'block', marginBottom: '20px' }}>
              curl.exe -H "X-API-KEY: {currentApiKey}" http://localhost:8080{testPath}
            </code>
            <button 
              onClick={copyCurl}
              className="btn-primary"
              style={{ width: '100%', fontSize: '14px' }}
            >
              {copied ? "Copied to Clipboard!" : "Copy Curl Command"}
            </button>
          </div>
          
          <div style={{ marginTop: '32px' }}>
            <h4 style={{ color: '#666', marginBottom: '12px', fontSize: '0.9rem' }}>Quick Tip:</h4>
            <p style={{ color: '#444', fontSize: '0.85rem' }}>
              Selecting a rule from the dropdown above will automatically build the correct command for your specific limit.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
