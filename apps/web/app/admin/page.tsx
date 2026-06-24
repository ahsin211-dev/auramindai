'use client';

import { useState } from 'react';

/**
 * Admin content management UI — requires admin role in Supabase profiles.is_admin.
 * Privileged operations use server-side service role via API (future: dedicated admin API).
 */
export default function AdminPage() {
  const [message, setMessage] = useState({ title: '', body: '', category: 'general' });

  return (
    <main style={{ maxWidth: 800, margin: '0 auto', padding: '2rem 1.5rem' }}>
      <h1 style={{ fontWeight: 300 }}>Admin — Content Library</h1>
      <p style={{ color: '#9aa0a6' }}>
        Manage uplifting messages, spiritual content, astrology templates, and AI prompt configuration.
        Connect Supabase admin credentials to enable full CRUD.
      </p>

      <section style={{ background: '#1a2332', borderRadius: 12, padding: '1.5rem', marginTop: '1.5rem' }}>
        <h2 style={{ fontSize: '1rem', marginTop: 0 }}>Uplifting Message (preview form)</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <input
            placeholder="Title"
            value={message.title}
            onChange={(e) => setMessage({ ...message, title: e.target.value })}
            style={inputStyle}
          />
          <textarea
            placeholder="Message body"
            value={message.body}
            onChange={(e) => setMessage({ ...message, body: e.target.value })}
            rows={4}
            style={inputStyle}
          />
          <select
            value={message.category}
            onChange={(e) => setMessage({ ...message, category: e.target.value })}
            style={inputStyle}
          >
            <option value="general">General</option>
            <option value="morning">Morning</option>
            <option value="evening">Evening</option>
            <option value="mood_low">Low mood</option>
            <option value="stress">Stress</option>
          </select>
        </div>
        <p style={{ color: '#9aa0a6', fontSize: '0.875rem', marginTop: '1rem' }}>
          Seed data is loaded via Supabase migration. Extend with admin API routes for production CMS.
        </p>
      </section>

      <section style={{ marginTop: '1.5rem' }}>
        <h2>Database Tables</h2>
        <ul style={{ color: '#bdc1c6', lineHeight: 1.8 }}>
          <li>uplifting_messages</li>
          <li>spiritual_content</li>
          <li>ai_prompt_config</li>
          <li>audit_logs</li>
        </ul>
      </section>

      <a href="/" style={{ color: '#7eb8da', display: 'inline-block', marginTop: '1.5rem' }}>← Back</a>
    </main>
  );
}

const inputStyle: React.CSSProperties = {
  background: '#0f1419',
  border: '1px solid #3c4043',
  borderRadius: 8,
  padding: '0.75rem',
  color: '#e8eaed',
  fontSize: '1rem',
};
