export default function AdminPage() {
  return (
    <main className="min-h-screen p-8">
      <div className="mx-auto max-w-4xl">
        <h1 className="mb-2 text-3xl font-light text-[#6b8f71]">Admin Dashboard</h1>
        <p className="mb-8 text-[#636e72]">
          Content management for uplifting messages, spiritual content, and AI configuration.
          Requires admin role in Supabase.
        </p>

        <div className="grid gap-6 md:grid-cols-2">
          <AdminCard
            title="Uplifting Messages"
            description="Manage the message library for daily uplifting content."
            table="uplifting_messages"
          />
          <AdminCard
            title="Spiritual Content"
            description="Manage scriptures, prayers, quotes, and reflections."
            table="spiritual_content"
          />
          <AdminCard
            title="AI Prompt Config"
            description="Configure AI behavior, token limits, and safety settings."
            table="ai_prompt_config"
          />
          <AdminCard
            title="Safety Events"
            description="Review crisis and safety events (admin read-only via RLS)."
            table="safety_events"
          />
        </div>

        <div className="mt-8 rounded-2xl bg-amber-50 p-6 border border-amber-200">
          <h3 className="font-medium text-amber-800">Admin Access</h3>
          <p className="mt-2 text-sm text-amber-700">
            Set <code className="bg-amber-100 px-1 rounded">is_admin = true</code> on a user&apos;s
            profile in Supabase to enable admin content management via the Supabase dashboard
            or service role API.
          </p>
        </div>
      </div>
    </main>
  );
}

function AdminCard({
  title,
  description,
  table,
}: {
  title: string;
  description: string;
  table: string;
}) {
  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm">
      <h2 className="mb-2 text-lg font-medium">{title}</h2>
      <p className="mb-4 text-sm text-[#636e72]">{description}</p>
      <code className="rounded bg-[#f8f6f3] px-2 py-1 text-xs">{table}</code>
    </div>
  );
}
