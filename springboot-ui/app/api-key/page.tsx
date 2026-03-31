"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function ApiKeyPage() {
  const [apiKey, setApiKey] = useState("");
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const router = useRouter();

  useEffect(() => {
    fetchApiKey();
  }, []);

  const fetchApiKey = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const response = await fetch("http://localhost:8080/user/api-key", {
        headers: { "Authorization": `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        setApiKey(data.apiKey);
        localStorage.setItem("apiKey", data.apiKey);
      } else if (response.status === 401) {
        router.push("/login");
      }
    } catch (err) {
      console.error("Failed to fetch API key");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(apiKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) return <div>Loading API key...</div>;

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <h1 className="text-gradient" style={{ fontSize: '2.5rem', marginBottom: '32px', textAlign: 'center' }}>Your API Credentials</h1>
      
      <div className="glass-card" style={{ textAlign: 'center', padding: '48px' }}>
        <p style={{ color: '#888', marginBottom: '16px', fontSize: '18px' }}>Secret API Key</p>
        <div style={{ 
          background: 'rgba(0,0,0,0.3)', 
          padding: '20px', 
          borderRadius: '12px', 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center',
          gap: '16px',
          border: '1px solid var(--card-border)',
          marginBottom: '24px'
        }}>
          <code style={{ fontSize: '1.2rem', color: 'var(--primary)', letterSpacing: '1px' }}>{apiKey}</code>
          <button 
            onClick={copyToClipboard}
            className="btn-primary" 
            style={{ padding: '8px 16px', fontSize: '14px' }}
          >
            {copied ? "Copied!" : "Copy"}
          </button>
        </div>
        <p style={{ color: '#fca5a5', fontSize: '0.9rem' }}>
          ⚠️ Keep this key secret! Do not share it with anyone or commit it to GitHub.
        </p>
      </div>

      <div className="glass-card" style={{ marginTop: '40px' }}>
        <h3 style={{ marginBottom: '24px' }}>How to Use Your Key</h3>
        <p style={{ marginBottom: '16px' }}>Include your API key in the <code>X-API-KEY</code> header for every request to protected endpoints.</p>
        
        <div style={{ background: '#000', padding: '20px', borderRadius: '8px', position: 'relative' }}>
          <pre style={{ color: '#aaa', fontSize: '14px', lineHeight: '1.6' }}>
{`curl -X GET http://localhost:8080/api/data \\
     -H "X-API-KEY: ${apiKey}"`}
          </pre>
        </div>
        
        <div style={{ marginTop: '24px' }}>
          <h4 style={{ marginBottom: '12px' }}>Supported Status Codes</h4>
          <ul style={{ listStyle: 'none', color: '#888', display: 'flex', gap: '20px' }}>
            <li><span style={{ color: '#4ade80' }}>✔</span> 200 OK</li>
            <li><span style={{ color: '#f87171' }}>✘</span> 401 Unauthorized</li>
            <li><span style={{ color: '#f87171' }}>✘</span> 429 Too Many Requests</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
