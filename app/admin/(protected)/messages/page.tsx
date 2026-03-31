import { createServerSupabase } from '@/lib/supabase'

export const revalidate = 0

function formatDate(dateStr: string | null) {
  if (!dateStr) return 'Unknown'
  return new Date(dateStr).toLocaleString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
    hour: 'numeric', minute: '2-digit'
  })
}

export default async function MessagesPage() {
  const supabase = await createServerSupabase()
  
  // Contacts table is handled fully by server component since it's read-only
  const { data: messages } = await supabase
    .from('contacts')
    .select('*')
    .order('created_at', { ascending: false })

  return (
    <div>
      <div className="mb-8 border-b border-slate-200 pb-6">
        <h1 className="text-3xl font-heading font-black text-slate-800 mb-2">Messages</h1>
        <p className="text-slate-500">Read messages sent through your portfolio contact form.</p>
      </div>

      <div className="space-y-4">
        {messages && messages.length > 0 ? (
          messages.map((msg) => (
            <div key={msg.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 overflow-hidden">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
                <div>
                  <h3 className="font-heading font-bold text-lg text-slate-800">{msg.name}</h3>
                  <a href={`mailto:${msg.email}`} className="text-sm text-accent hover:underline font-medium">
                    {msg.email}
                  </a>
                </div>
                <span className="text-xs font-mono text-slate-400 bg-slate-50 px-3 py-1.5 rounded-full whitespace-nowrap">
                  {formatDate(msg.created_at)}
                </span>
              </div>
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                <p className="font-body text-slate-700 whitespace-pre-wrap leading-relaxed text-sm">
                  {msg.message}
                </p>
              </div>
            </div>
          ))
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
            No messages received yet.
          </div>
        )}
      </div>
    </div>
  )
}
