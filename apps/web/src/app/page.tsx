import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8">
      <div className="max-w-2xl text-center">
        <h1 className="mb-4 text-4xl font-light tracking-tight text-[#6b8f71]">
          AuraWell API
        </h1>
        <p className="mb-8 text-lg text-[#636e72]">
          AI Wellness Companion Backend — supporting mood check-ins, conversations,
          uplifting content, and optional spiritual guidance.
        </p>
        <div className="mb-8 rounded-2xl bg-white p-6 shadow-sm text-left">
          <h2 className="mb-3 font-medium">Available Endpoints</h2>
          <ul className="space-y-1 text-sm text-[#636e72]">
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
            <li>GET /api/user/profile</li>
            <li>PATCH /api/user/preferences</li>
          </ul>
        </div>
        <Link
          href="/admin"
          className="inline-block rounded-full bg-[#6b8f71] px-6 py-3 text-white transition hover:bg-[#5a7d60]"
        >
          Admin Dashboard
        </Link>
      </div>
    </main>
  );
}
