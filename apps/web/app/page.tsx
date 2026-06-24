import { APP_NAME, SAFETY_DISCLAIMER } from '@auramind/shared';

export default function HomePage() {
  return (
    <main style={{ maxWidth: 720, margin: '0 auto', padding: '3rem 1.5rem' }}>
      <h1 style={{ fontSize: '2.5rem', fontWeight: 300, marginBottom: '0.5rem' }}>{APP_NAME}</h1>
      <p style={{ color: '#9aa0a6', marginBottom: '2rem' }}>
        AI wellness companion API — React Native mobile client connects here.
      </p>

      <section style={{ background: '#1a2332', borderRadius: 12, padding: '1.5rem', marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.1rem', marginTop: 0 }}>API Routes</h2>
        <ul style={{ lineHeight: 1.8, color: '#bdc1c6', paddingLeft: '1.25rem' }}>
          <li>POST /api/ai/chat</li>
          <li>POST /api/ai/mood-summary</li>
          <li>POST /api/mood/checkin</li>
          <li>POST /api/camera/session</li>
          <li>GET /api/content/uplifting-message</li>
          <li>GET /api/content/spiritual</li>
          <li>POST /api/astrology/daily</li>
          <li>POST /api/safety/report</li>
          <li>POST /api/notifications/schedule</li>
          <li>POST /api/sensor/event</li>
          <li>GET/PATCH /api/user/profile</li>
          <li>GET/PATCH /api/user/preferences</li>
        </ul>
      </section>

      <section style={{ background: '#2d1f1f', borderRadius: 12, padding: '1.5rem', border: '1px solid #5c3d3d' }}>
        <h2 style={{ fontSize: '1.1rem', marginTop: 0, color: '#f4a9a9' }}>Safety Notice</h2>
        <p style={{ color: '#d4a5a5', margin: 0, lineHeight: 1.6 }}>{SAFETY_DISCLAIMER}</p>
      </section>

      <p style={{ marginTop: '2rem' }}>
        <a href="/admin" style={{ color: '#7eb8da' }}>Admin content management →</a>
      </p>
    </main>
  );
}
