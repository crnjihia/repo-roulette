const { useState, useEffect, useCallback } = React;

const languages = ['JavaScript', 'Python', 'Java', 'TypeScript', 'Go', 'Rust', 'Kotlin'];
const topics = ['machine-learning', 'web', 'mobile', 'tools', 'games', 'africa'];

const SLOT_ITEMS = [
  { name: 'facebook/react', avatar: 'https://avatars.githubusercontent.com/u/69631?v=4', desc: 'A declarative, efficient, and flexible JavaScript library for building user interfaces.' },
  { name: 'vuejs/vue', avatar: 'https://avatars.githubusercontent.com/u/6128107?v=4', desc: 'Vue.js is a progressive, incrementally-adoptable JavaScript framework for building UI on the web.' },
  { name: 'tensorflow/tensorflow', avatar: 'https://avatars.githubusercontent.com/u/15658638?v=4', desc: 'An Open Source Machine Learning Framework for Everyone' },
  { name: 'torvalds/linux', avatar: 'https://avatars.githubusercontent.com/u/1024025?v=4', desc: 'Linux kernel source tree' },
  { name: 'microsoft/vscode', avatar: 'https://avatars.githubusercontent.com/u/6154722?v=4', desc: 'Visual Studio Code' }
];

function App() {
  const [selectedLang, setLang] = useState('');
  const [selectedTopic, setTopic] = useState('');
  const [stars, setStars] = useState('');
  const [created, setCreated] = useState('any');

  const [repo, setRepo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(() => JSON.parse(localStorage.getItem('savedRepos') || '[]'));

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [toasts, setToasts] = useState([]);

  const [slotIndex, setSlotIndex] = useState(0);

  // Toast logic
  const addToast = (message, icon = 'ph-info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, icon }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  };

  // Slot Machine effect
  useEffect(() => {
    let interval;
    if (loading) {
      interval = setInterval(() => {
        setSlotIndex(prev => (prev + 1) % SLOT_ITEMS.length);
      }, 100);
    }
    return () => clearInterval(interval);
  }, [loading]);

  const buildQuery = () => {
    let q = '';
    if (selectedLang) q += `language:${selectedLang} `;
    if (selectedTopic) q += `topic:${selectedTopic} `;
    if (stars) {
      if (stars === '0-1000') q += 'stars:0..1000 ';
      else if (stars === '1000-10000') q += 'stars:1000..10000 ';
      else q += 'stars:>10000 ';
    }
    if (created !== 'any') {
      const today = new Date();
      let date;
      if (created === 'week') date = new Date(today.setDate(today.getDate() - 7));
      else if (created === 'month') date = new Date(today.setMonth(today.getMonth() - 1));
      else date = new Date(today.setFullYear(today.getFullYear() - 1));
      const iso = date.toISOString().split('T')[0];
      q += `created:>${iso} `;
    }
    // If query is empty, at least search for something broad so it doesn't fail
    if (!q.trim()) q = 'stars:>1';
    return q.trim();
  };

  const spin = () => {
    setLoading(true);
    setRepo(null);

    // Fake delay for slot machine animation
    setTimeout(() => {
      const query = buildQuery();
      const page = Math.floor(Math.random() * 10) + 1;

      fetch(`https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&sort=stars&order=desc&page=${page}&per_page=20`, {
        headers: token ? { Authorization: `token ${token}` } : {}
      })
        .then(r => r.json())
        .then(data => {
          const items = data.items || [];
          if (items.length > 0) {
            const randomRepo = items[Math.floor(Math.random() * items.length)];
            setRepo(randomRepo);
          } else {
            // Fallback if no items found
            addToast("No repositories found for these filters.", "ph-warning-circle");
            setRepo(null);
          }
        })
        .catch(err => {
          addToast("Error fetching repositories.", "ph-warning-circle");
        })
        .finally(() => setLoading(false));
    }, 2000);
  };

  const toggleSave = (repoToSave) => {
    const exists = saved.find(r => r.id === repoToSave.id);
    let newSaved;
    if (exists) {
      newSaved = saved.filter(r => r.id !== repoToSave.id);
      addToast("Removed from saved.", "ph-trash");
    } else {
      newSaved = [...saved, repoToSave];
      addToast("Saved repository!", "ph-bookmark-simple");
    }
    setSaved(newSaved);
    localStorage.setItem('savedRepos', JSON.stringify(newSaved));
  };

  const copyCloneUrl = (url) => {
    navigator.clipboard.writeText(url);
    addToast("Clone URL copied!", "ph-copy");
  };

  const currentSlot = SLOT_ITEMS[slotIndex];

  return (
    <>
      <button className="btn-toggle-sidebar" onClick={() => setIsSidebarOpen(true)}>
        <i className="ph ph-list"></i>
      </button>

      <div className="app-header">
        <h1>Repo Roulette</h1>
        <p>Discover hidden gems on GitHub with a spin.</p>
      </div>

      <div className="glass-panel filter-section">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
          <div>
            <h4>Language</h4>
            <div className="pill-group">
              {languages.map(l => (
                <button key={l} className={`pill ${selectedLang === l ? 'active' : ''}`} onClick={() => setLang(l === selectedLang ? '' : l)}>
                  {l}
                </button>
              ))}
            </div>
          </div>
          <div>
            <h4>Topic</h4>
            <div className="pill-group">
              {topics.map(t => (
                <button key={t} className={`pill ${selectedTopic === t ? 'active' : ''}`} onClick={() => setTopic(t === selectedTopic ? '' : t)}>
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div>
            <h4>Stars</h4>
            <div className="pill-group">
              <button className={`pill ${stars === '0-1000' ? 'active' : ''}`} onClick={() => setStars(stars === '0-1000' ? '' : '0-1000')}>0–1k</button>
              <button className={`pill ${stars === '1000-10000' ? 'active' : ''}`} onClick={() => setStars(stars === '1000-10000' ? '' : '1000-10000')}>1k–10k</button>
              <button className={`pill ${stars === '>10000' ? 'active' : ''}`} onClick={() => setStars(stars === '>10000' ? '' : '>10000')}>&gt;10k</button>
            </div>
          </div>
          <div>
            <h4>Created Since</h4>
            <div className="pill-group">
              {['any', 'week', 'month', 'year'].map(opt => (
                <button key={opt} className={`pill ${created === opt ? 'active' : ''}`} onClick={() => setCreated(opt)}>
                  {opt.charAt(0).toUpperCase() + opt.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="spin-container">
        <button className="btn-spin" onClick={spin} disabled={loading}>
          <i className={`ph ${loading ? 'ph-spinner-gap' : 'ph-play'}`} style={{ animation: loading ? 'spin 1s linear infinite' : 'none' }}></i>
          {loading ? 'Spinning...' : 'Spin the Wheel'}
        </button>
      </div>

      <div className="repo-container">
        {loading && (
          <div className="glass-panel slot-machine">
            <div className="slot-content">
              <img src={currentSlot.avatar} className="repo-avatar" alt="avatar" style={{ marginBottom: '1rem' }} />
              <h2>{currentSlot.name}</h2>
              <p className="repo-desc">{currentSlot.desc}</p>
            </div>
          </div>
        )}

        {!loading && repo && (
          <div className="glass-panel repo-card">
            <div className="repo-header">
              <img src={repo.owner.avatar_url} className="repo-avatar" alt={repo.owner.login} />
              <div className="repo-title">
                <h2><a href={repo.html_url} target="_blank" rel="noopener noreferrer">{repo.full_name}</a></h2>
                <div className="stat-item" style={{ fontSize: '0.85rem' }}>
                  Updated {new Date(repo.updated_at).toLocaleDateString()}
                </div>
              </div>
              <button className="btn-icon" onClick={() => toggleSave(repo)} title={saved.find(r => r.id === repo.id) ? "Unsave" : "Save"}>
                <i className={`ph ${saved.find(r => r.id === repo.id) ? 'ph-bookmark-simple-fill' : 'ph-bookmark-simple'}`} style={{ fontSize: '1.5rem', color: saved.find(r => r.id === repo.id) ? 'var(--accent-color)' : '' }}></i>
              </button>
            </div>

            <p className="repo-desc">{repo.description || 'No description provided.'}</p>

            <div className="repo-stats">
              {repo.language && (
                <div className="stat-item"><i className="ph ph-code"></i> {repo.language}</div>
              )}
              <div className="stat-item"><i className="ph ph-star"></i> {repo.stargazers_count.toLocaleString()}</div>
              <div className="stat-item"><i className="ph ph-git-fork"></i> {repo.forks_count.toLocaleString()}</div>
              <div className="stat-item"><i className="ph ph-warning-circle"></i> {repo.open_issues_count.toLocaleString()} issues</div>
            </div>

            {repo.topics && repo.topics.length > 0 && (
              <div className="repo-topics">
                {repo.topics.slice(0, 6).map(t => (
                  <span key={t} className="topic-tag">{t}</span>
                ))}
              </div>
            )}

            <div className="repo-actions">
              <button className="btn btn-secondary" onClick={() => copyCloneUrl(repo.clone_url)}>
                <i className="ph ph-copy"></i> Clone URL
              </button>
              <a href={repo.html_url} target="_blank" rel="noopener noreferrer" className="btn btn-primary" style={{ textDecoration: 'none' }}>
                <i className="ph ph-arrow-square-out"></i> View Repository
              </a>
            </div>
          </div>
        )}

        {!loading && !repo && (
          <div className="glass-panel empty-state">
            <i className="ph ph-magnifying-glass"></i>
            <h3>Ready to Spin</h3>
            <p>Select your filters and hit spin to find your next favorite repository.</p>
          </div>
        )}
      </div>

      <div className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <h3>Saved Repos</h3>
          <button className="btn-close" onClick={() => setIsSidebarOpen(false)}>
            <i className="ph ph-x"></i>
          </button>
        </div>

        {saved.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)', textAlign: 'center', marginTop: '2rem' }}>No saved repositories yet.</p>
        ) : (
          saved.map(r => (
            <div key={r.id} className="saved-repo-item">
              <div className="saved-repo-info">
                <a href={r.html_url} target="_blank" rel="noopener noreferrer">{r.full_name}</a>
                <p><i className="ph ph-star"></i> {r.stargazers_count}</p>
              </div>
              <button className="btn-icon" onClick={() => toggleSave(r)}>
                <i className="ph ph-trash"></i>
              </button>
            </div>
          ))
        )}
      </div>

      <div className="toast-container">
        {toasts.map(t => (
          <div key={t.id} className="toast">
            <i className={`ph ${t.icon}`}></i>
            <span>{t.message}</span>
          </div>
        ))}
      </div>

      {/* Global CSS for spinner animation */}
      <style>{`
        @keyframes spin { 100% { transform: rotate(360deg); } }
      `}</style>
    </>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
