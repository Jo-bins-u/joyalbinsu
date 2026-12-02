import { useState } from 'react';
import type { Project, BlogPost } from '../types';

const PASSWORD_KEY = 'portfolioAdminPass';

interface AdminModalProps {
  open: boolean;
  onClose: () => void;
  onNotify: (msg: string) => void;
  onAddProject: (project: Omit<Project, 'id'>) => void;
  onAddBlog: (post: Omit<BlogPost, 'id'>) => void;
  onUpdateStatus: (status: string) => void;
  onUpdateBio: (bio: string) => void;
}

type Tab = 'projects' | 'blog' | 'about';

export default function AdminModal({
  open, onClose, onNotify, onAddProject, onAddBlog, onUpdateStatus, onUpdateBio,
}: AdminModalProps) {
  const [unlocked, setUnlocked] = useState(false);
  const [password, setPassword] = useState('');
  const [tab, setTab] = useState<Tab>('projects');

  const [pName, setPName] = useState('');
  const [pDesc, setPDesc] = useState('');
  const [pTags, setPTags] = useState('');

  const [bTitle, setBTitle] = useState('');
  const [bCategory, setBCategory] = useState('');
  const [bDate, setBDate] = useState('');
  const [bUrl, setBUrl] = useState('');

  const [aStatus, setAStatus] = useState('');
  const [aBio, setABio] = useState('');

  if (!open) return null;

  function handleClose() {
    setUnlocked(false);
    setPassword('');
    onClose();
  }

  function checkPassword() {
    const saved = localStorage.getItem(PASSWORD_KEY);
    if (!saved && password.length >= 4) {
      localStorage.setItem(PASSWORD_KEY, password);
      onNotify('Local admin password set.');
    }
    if ((!saved && password.length >= 4) || password === saved) {
      setUnlocked(true);
    } else {
      onNotify(saved ? 'Wrong password.' : 'Use at least 4 characters.');
      setPassword('');
    }
  }

  function addProject() {
    if (!pName.trim() || !pDesc.trim()) { onNotify('Name and description required.'); return; }
    onAddProject({
      name: pName.trim(),
      description: pDesc.trim(),
      tags: pTags.split(',').map((t) => t.trim()).filter(Boolean),
    });
    setPName(''); setPDesc(''); setPTags('');
    onNotify('Project added!');
    handleClose();
  }

  function addBlog() {
    if (!bTitle.trim()) { onNotify('Title required.'); return; }
    onAddBlog({
      title: bTitle.trim(),
      category: bCategory.trim() || 'General',
      date: bDate.trim() || String(new Date().getFullYear()),
      url: bUrl.trim() || undefined,
    });
    setBTitle(''); setBCategory(''); setBDate(''); setBUrl('');
    onNotify('Blog post added!');
    handleClose();
  }

  function updateAbout() {
    if (aStatus.trim()) onUpdateStatus(aStatus.trim());
    if (aBio.trim()) onUpdateBio(aBio.trim());
    onNotify('Profile updated!');
    handleClose();
  }

  return (
    <div
      className="modal-overlay open"
      onClick={(e) => { if (e.target === e.currentTarget) handleClose(); }}
    >
      <div className="modal" data-lenis-prevent>
        {!unlocked ? (
          <>
            <div className="modal-header">
              <span className="modal-title">Admin Access</span>
              <button className="modal-close" onClick={handleClose}>✕</button>
            </div>
            <div className="password-screen">
              <p className="password-hint">Set or enter your local admin password to manage portfolio content.</p>
              <input
                type="password"
                className="admin-password-input"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') checkPassword(); }}
              />
              <button className="admin-btn" onClick={checkPassword}>Unlock</button>
            </div>
          </>
        ) : (
          <>
            <div className="modal-header">
              <span className="modal-title">Portfolio Admin</span>
              <button className="modal-close" onClick={handleClose}>✕</button>
            </div>
            <div className="admin-tabs">
              <button className={`admin-tab${tab === 'projects' ? ' active' : ''}`} onClick={() => setTab('projects')}>Projects</button>
              <button className={`admin-tab${tab === 'blog' ? ' active' : ''}`} onClick={() => setTab('blog')}>Blog</button>
              <button className={`admin-tab${tab === 'about' ? ' active' : ''}`} onClick={() => setTab('about')}>About</button>
            </div>

            {tab === 'projects' && (
              <div className="tab-panel active">
                <p style={{ fontSize: '11px', color: 'var(--muted)', marginBottom: '1rem', letterSpacing: '0.06em' }}>
                  Add a new project to the portfolio.
                </p>
                <div className="admin-form">
                  <input placeholder="Project Name" value={pName} onChange={(e) => setPName(e.target.value)} />
                  <textarea placeholder="Description" value={pDesc} onChange={(e) => setPDesc(e.target.value)} />
                  <input
                    placeholder="Tags (comma separated): Python, ML, FastAPI"
                    value={pTags}
                    onChange={(e) => setPTags(e.target.value)}
                  />
                  <button className="admin-btn" onClick={addProject}>+ Add Project</button>
                </div>
              </div>
            )}

            {tab === 'blog' && (
              <div className="tab-panel active">
                <p style={{ fontSize: '11px', color: 'var(--muted)', marginBottom: '1rem', letterSpacing: '0.06em' }}>
                  Add a blog post entry.
                </p>
                <div className="admin-form">
                  <input placeholder="Post Title" value={bTitle} onChange={(e) => setBTitle(e.target.value)} />
                  <div className="form-row">
                    <input placeholder="Category: AI/ML" value={bCategory} onChange={(e) => setBCategory(e.target.value)} />
                    <input placeholder="Date: Jun 2025" value={bDate} onChange={(e) => setBDate(e.target.value)} />
                  </div>
                  <input type="url" placeholder="Link (optional)" value={bUrl} onChange={(e) => setBUrl(e.target.value)} />
                  <button className="admin-btn" onClick={addBlog}>+ Add Post</button>
                </div>
              </div>
            )}

            {tab === 'about' && (
              <div className="tab-panel active">
                <p style={{ fontSize: '11px', color: 'var(--muted)', marginBottom: '1rem', letterSpacing: '0.06em' }}>
                  Update your status and headline.
                </p>
                <div className="admin-form">
                  <input placeholder="Status: Open to Opportunities" value={aStatus} onChange={(e) => setAStatus(e.target.value)} />
                  <textarea placeholder="Short bio (shown in hero section)" value={aBio} onChange={(e) => setABio(e.target.value)} />
                  <button className="admin-btn" onClick={updateAbout}>Update</button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
