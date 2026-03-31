"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    
    try {
      const response = await fetch("http://localhost:8080/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, name }),
      });

      if (response.ok) {
        const data = await response.json();
        localStorage.setItem("token", data.token);
        localStorage.setItem("apiKey", data.apiKey);
        router.push("/dashboard");
      } else {
        const errorData = await response.json();
        setError(errorData.message || "Registration failed");
      }
    } catch (err) {
      setError("Server connection failed. Make sure backend is running on 8080.");
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
      <div className="glass-card" style={{ width: '100%', maxWidth: '400px' }}>
        <h2 style={{ marginBottom: '24px', textAlign: 'center' }}>Create Account</h2>
        {error && <p style={{ color: '#f87171', marginBottom: '16px', textAlign: 'center' }}>{error}</p>}
        <form onSubmit={handleRegister}>
          <label style={{ display: 'block', marginBottom: '8px', color: '#888' }}>Full Name</label>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} required />
          
          <label style={{ display: 'block', marginBottom: '8px', color: '#888' }}>Email Address</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          
          <label style={{ display: 'block', marginBottom: '8px', color: '#888' }}>Password</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          
          <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '16px' }}>
            Get Started
          </button>
        </form>
        <p style={{ marginTop: '20px', textAlign: 'center', color: '#888' }}>
          Already have an account? <Link href="/login" style={{ color: 'var(--primary)', textDecoration: 'none' }}>Login</Link>
        </p>
      </div>
    </div>
  );
}
