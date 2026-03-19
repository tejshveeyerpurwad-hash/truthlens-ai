import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, ShieldAlert, ShieldCheck, ShieldQuestion, Clock, AlertCircle, Zap } from 'lucide-react';
import './index.css';

const API_URL = 'http://127.0.0.1:8000/analyze';

function App() {
  const [statement, setStatement] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    const saved = localStorage.getItem('truthLensHistory');
    if (saved) {
      try { setHistory(JSON.parse(saved)); } catch (e) { console.error("Failed to parse history"); }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('truthLensHistory', JSON.stringify(history));
  }, [history]);

  const addToHistory = (queryResult) => {
    setHistory(prev => [queryResult, ...prev].slice(0, 5));
  };

  const verifyClaim = async () => {
    if (!statement.trim()) {
      setError("Please enter a claim or statement to verify.");
      return;
    }
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await axios.post(API_URL, { statement });
      const newResult = {
        statement,
        verdict: response.data.verdict,
        confidence: response.data.confidence,
        explanation: response.data.explanation,
        timestamp: new Date().toISOString()
      };
      setResult(newResult);
      addToHistory(newResult);
      setStatement('');
    } catch (err) {
      console.error("Backend failed, using fallback:", err);
      setError("Backend connection failed. Using mock analysis...");
      setTimeout(() => {
        let verdict = "Misleading", confidence = 75;
        let explanation = "This is a mock response because the backend API is unavailable.";
        const lower = statement.toLowerCase();
        if (lower.includes("flat") || lower.includes("fake")) {
          verdict = "Fake"; confidence = 98;
          explanation = "Scientific evidence widely refutes this claim. (Fallback Mode)";
        } else if (lower.includes("real") || lower.includes("true") || lower.includes("water")) {
          verdict = "Real"; confidence = 95;
          explanation = "This aligns with known facts and observations. (Fallback Mode)";
        }
        const mockResult = { statement, verdict, confidence, explanation, timestamp: new Date().toISOString() };
        setResult(mockResult);
        addToHistory(mockResult);
        setStatement('');
        setLoading(false);
      }, 1500);
      return;
    }
    setLoading(false);
  };

  const VerdictIcon = ({ verdict, size = 22 }) => {
    if (verdict === 'Real') return <ShieldCheck size={size} />;
    if (verdict === 'Fake') return <ShieldAlert size={size} />;
    return <ShieldQuestion size={size} />;
  };

  const charCount = statement.length;

  return (
    <>
      {/* Ambient background orbs */}
      <div className="bg-orb orb-1" />
      <div className="bg-orb orb-2" />

      <div style={{ paddingBottom: '4rem', width: '100%' }}>
        {/* Header */}
        <div className="header">
          <img src="/logo.png" alt="TruthLens AI Logo" className="logo" />
          <h1>TruthLens AI</h1>
          <div className="subtitle">AI-Powered Claim Verification & Fact Checking</div>
        </div>

        {/* Banner */}
        <div className="banner-wrapper">
          <img src="/banner.png" alt="TruthLens AI Banner" className="banner-img" />
        </div>

        {/* Input Section */}
        <div className="input-container">
          <textarea
            id="claim-input"
            placeholder="Enter a news headline, tweet, or claim to verify its authenticity..."
            value={statement}
            onChange={(e) => { setStatement(e.target.value); if (error) setError(null); }}
            onKeyDown={(e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) verifyClaim(); }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              {charCount > 0 ? `${charCount} characters` : 'Ctrl + Enter to submit'}
            </span>
            <span style={{ fontSize: '0.8rem', color: charCount > 500 ? 'var(--fake-color)' : 'var(--text-secondary)' }}>
              {charCount}/500
            </span>
          </div>
          <button id="verify-btn" className="verify-btn" onClick={verifyClaim} disabled={loading}>
            {loading ? (
              <><div className="spinner" /> Analyzing...</>
            ) : (
              <><Zap size={20} /> Verify Claim</>
            )}
          </button>

          {error && (
            <div className="error-msg" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}>
              <AlertCircle size={16} /> {error}
            </div>
          )}
        </div>

        {/* Result Card */}
        {result && (
          <div className="result-card" key={result.timestamp}>
            <div className="result-header">
              <div className={`verdict-badge verdict-${result.verdict}`}>
                <VerdictIcon verdict={result.verdict} />
                {result.verdict}
              </div>
              <div className="confidence-score">
                <div className="label">Confidence</div>
                <div className="value">{result.confidence}%</div>
              </div>
            </div>

            <div className="statement-preview">
              <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-secondary)' }}>Claim Analyzed</span>
              <p style={{ margin: '0.5rem 0 0', fontSize: '1rem', color: 'var(--text-secondary)', fontStyle: 'italic', lineHeight: 1.5 }}>
                "{result.statement}"
              </p>
            </div>

            <div className="explanation-section" style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--glass-border)' }}>
              <h3>Analysis Explanation</h3>
              <p>{result.explanation}</p>
            </div>
          </div>
        )}

        {/* History Section */}
        {history.length > 0 && (
          <div className="history-section">
            <h2><Clock size={18} /> Recent Verifications</h2>
            <div className="history-list">
              {history.map((item, index) => (
                <div
                  key={index}
                  className="history-item"
                  onClick={() => { setResult(item); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                >
                  <div className="history-item-top">
                    <div className="history-statement">"{item.statement}"</div>
                    <div className={`history-verdict v-${item.verdict}`}>
                      {item.verdict} · {item.confidence}%
                    </div>
                  </div>
                  <div className="history-footer">
                    {new Date(item.timestamp).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
}

export default App;
