import { useState, useEffect } from 'react'

function App() {
  // Auth State
  const [token, setToken] = useState(() => localStorage.getItem('interview-tracker-token') || null);
  const [authUsername, setAuthUsername] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [isLoginView, setIsLoginView] = useState(true);
  const [authError, setAuthError] = useState('');

  // App State
  const [problems, setProblems] = useState([]);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('DSA');
  const [difficulty, setDifficulty] = useState('Medium');
  const [code, setCode] = useState('');
  
  // View State
  const [filterDifficulty, setFilterDifficulty] = useState('All');
  const [expandedProblemId, setExpandedProblemId] = useState(null);

  useEffect(() => {
    if (token) {
      localStorage.setItem('interview-tracker-token', token);
      fetchProblems();
    } else {
      localStorage.removeItem('interview-tracker-token');
      setProblems([]);
    }
  }, [token]);

  const fetchProblems = async () => {
    try {
      const res = await fetch('/api/problems', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setProblems(data);
      } else if (res.status === 401) {
        setToken(null);
      }
    } catch (err) {
      console.error('Failed to load problems:', err);
    }
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    setAuthError('');
    const endpoint = isLoginView ? '/api/auth/login' : '/api/auth/register';
    
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: authUsername, password: authPassword })
      });
      const data = await res.json();
      if (res.ok) {
        setToken(data.token);
        setAuthUsername('');
        setAuthPassword('');
      } else {
        setAuthError(data.error);
      }
    } catch (err) {
      setAuthError('Connection error.');
    }
  };

  const logout = () => setToken(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    try {
      const res = await fetch('/api/problems', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ title: name, category, difficulty, code })
      });
      if (res.ok) {
        const added = await res.json();
        added.solved_at = new Date().toISOString();
        setProblems([added, ...problems]);
        setName('');
        setCode('');
      } else if (res.status === 401) setToken(null);
    } catch (err) {
      console.error('Failed to add problem:', err);
    }
  };

  const deleteProblem = async (id) => {
    try {
      const res = await fetch(`/api/problems/${id}`, { 
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setProblems(problems.filter(p => p.id !== id));
      } else if (res.status === 401) setToken(null);
    } catch (err) {
      console.error('Failed to delete problem:', err);
    }
  };

  const stats = {
    total: problems.length,
    dsa: problems.filter(p => p.category === 'DSA').length,
    aptitude: problems.filter(p => p.category === 'Aptitude').length,
    easy: problems.filter(p => p.difficulty === 'Easy').length,
    medium: problems.filter(p => p.difficulty === 'Medium').length,
    hard: problems.filter(p => p.difficulty === 'Hard').length,
  };

  const displayedProblems = filterDifficulty === 'All' 
    ? problems 
    : problems.filter(p => p.difficulty === filterDifficulty);

  const renderLogPanel = (title, categoryFilter, titleColor) => {
    const categoryProblems = displayedProblems.filter(p => p.category === categoryFilter);
    if (categoryProblems.length === 0) return null;

    return (
      <div className="panel" style={{ display: 'flex', flexDirection: 'column' }}>
        <h2 style={{ color: titleColor, borderBottom: '1px solid var(--card-border)', paddingBottom: '1rem', marginBottom: '1rem' }}>
          {title}
        </h2>
        <div className="problem-list">
          {categoryProblems.map(problem => (
            <div key={problem.id} className="problem-item">
              <div className="problem-header" onClick={() => setExpandedProblemId(expandedProblemId === problem.id ? null : problem.id)}>
                <div className="problem-info">
                  <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ transition: 'transform 0.2s', transform: expandedProblemId === problem.id ? 'rotate(90deg)' : 'rotate(0)' }}>
                      <polyline points="9 18 15 12 9 6"></polyline>
                    </svg>
                    {problem.title}
                  </h4>
                  <div className="problem-meta" style={{ paddingLeft: '24px' }}>
                    <span className={`badge ${problem.difficulty.toLowerCase()}`}>
                      {problem.difficulty}
                    </span>
                    <span>
                      {new Date(problem.solved_at || problem.timestamp).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <button className="delete-btn" onClick={(e) => { e.stopPropagation(); deleteProblem(problem.id); }} title="Delete">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="3 6 5 6 21 6"></polyline>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                  </svg>
                </button>
              </div>
              
              {expandedProblemId === problem.id && (
                <div className="problem-details">
                  {problem.code ? (
                    <div className="code-block">
                      {problem.code}
                    </div>
                  ) : (
                    <p style={{ color: 'var(--text-secondary)', fontStyle: 'italic', fontSize: '0.9rem', marginTop: '0.5rem' }}>No code or notes provided for this problem.</p>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  // Render Auth UI if not logged in
  if (!token) {
    return (
      <div className="app-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <div className="panel" style={{ width: '100%', maxWidth: '400px' }}>
          <h2 style={{ textAlign: 'center', marginBottom: '1.5rem' }}>{isLoginView ? 'Login' : 'Create Account'}</h2>
          
          {authError && <div style={{ background: '#ff444422', color: '#ff4444', padding: '10px', borderRadius: '5px', marginBottom: '1rem', textAlign: 'center' }}>{authError}</div>}
          
          <form onSubmit={handleAuth}>
            <div className="form-group">
              <label>Username</label>
              <input 
                type="text" 
                className="form-control" 
                value={authUsername}
                onChange={e => setAuthUsername(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input 
                type="password" 
                className="form-control" 
                value={authPassword}
                onChange={e => setAuthPassword(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn" style={{ width: '100%' }}>
              {isLoginView ? 'Login' : 'Sign Up'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: '1.5rem', opacity: 0.8, cursor: 'pointer' }} onClick={() => setIsLoginView(!isLoginView)}>
            {isLoginView ? "Don't have an account? Sign up" : "Already have an account? Login"}
          </p>
        </div>
      </div>
    );
  }

  // Render Main Tracker UI if logged in
  return (
    <div className="app-container">
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1>Interview Tracker</h1>
          <p>Master your prep, track your success.</p>
        </div>
        <button className="btn" onClick={logout} style={{ background: 'transparent', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}>Logout</button>
      </header>

      <div className="dashboard-grid">
        <div className="stat-card">
          <h3>Total Solved</h3>
          <div className="value">{stats.total}</div>
        </div>
        <div className="stat-card">
          <h3>DSA vs Aptitude</h3>
          <div className="value" style={{ fontSize: '1.8rem' }}>
            <span style={{ color: 'var(--dsa-color)' }}>{stats.dsa}</span> / <span style={{ color: 'var(--aptitude-color)' }}>{stats.aptitude}</span>
          </div>
        </div>
        <div className="stat-card">
          <h3>Difficulty</h3>
          <div className="value" style={{ fontSize: '1.2rem', display: 'flex', gap: '1rem', alignItems: 'center', height: '100%' }}>
            <span style={{ color: 'var(--easy-color)' }}>{stats.easy} Easy</span>
            <span style={{ color: 'var(--medium-color)' }}>{stats.medium} Med</span>
            <span style={{ color: 'var(--hard-color)' }}>{stats.hard} Hard</span>
          </div>
        </div>
      </div>

      <div className="main-content">
        {/* Form Panel */}
        <div className="panel">
          <h2>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            Log Problem
          </h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Problem Name</label>
              <input 
                type="text" 
                className="form-control" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Two Sum"
                required
              />
            </div>
            
            <div className="form-group">
              <label>Category</label>
              <select className="form-control" value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="DSA">DSA</option>
                <option value="Aptitude">Aptitude</option>
                <option value="System Design">System Design</option>
              </select>
            </div>

            <div className="form-group">
              <label>Difficulty</label>
              <select className="form-control" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>

            <div className="form-group">
              <label>Solution Code / Notes (Optional)</label>
              <textarea 
                className="form-control textarea" 
                value={code} 
                onChange={(e) => setCode(e.target.value)} 
                placeholder="Paste your solution or notes here..."
              />
            </div>

            <button type="submit" className="btn">Add Problem</button>
          </form>
        </div>

        {/* Dynamic Category Lists Container */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Header & Filter Menu (Unified) */}
          <div className="panel" style={{ padding: '1.2rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
             <h2 style={{ marginBottom: 0, display: 'flex', alignItems: 'center' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{marginRight: '8px'}}><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>
              Problem Logs
            </h2>
            
            <div style={{ display: 'flex', gap: '0.5rem', background: 'var(--bg-secondary)', padding: '5px', borderRadius: '8px' }}>
              {['All', 'Easy', 'Medium', 'Hard'].map(level => (
                <button
                  key={level}
                  onClick={() => setFilterDifficulty(level)}
                  style={{
                    padding: '5px 12px',
                    borderRadius: '6px',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '0.9rem',
                    fontWeight: 500,
                    background: filterDifficulty === level ? 'var(--primary-color)' : 'transparent',
                    color: filterDifficulty === level ? 'white' : 'var(--text-secondary)',
                    transition: 'all 0.2s'
                  }}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          {displayedProblems.length === 0 ? (
            <div className="panel empty-state">
              <p>{problems.length === 0 ? "No problems solved yet. Time to grind! 🚀" : "No problems match this filter."}</p>
            </div>
          ) : (
            <>
              {renderLogPanel('💻 DSA Set', 'DSA', 'var(--dsa-color)')}
              {renderLogPanel('🧠 Aptitude Set', 'Aptitude', 'var(--aptitude-color)')}
              {renderLogPanel('🏗️ System Design', 'System Design', 'var(--accent-primary)')}
            </>
          )}

        </div>
      </div>
    </div>
  )
}

export default App
