import { useEffect, useState } from 'react';
import Card from '../../components/Card.jsx';
import { post, request } from '../../api/easycare.js';
import { getText } from '../../data/translations.js';

// Cheat: Caregivers read shared posts and send new messages to the community API.
export default function SupportCommunity({ caregiverId, lang = 'en' }) {
  const t = getText(lang);
  const [posts, setPosts] = useState([]);
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('');
  useEffect(() => {
    let active = true;
    request('/community/posts').then(rows => { if (active) setPosts(rows); })
      .catch(e => { if (active) setStatus(e.message); });
    return () => { active = false; };
  }, []);
  async function submit(e) {
    e.preventDefault();
    try {
      const row = await post('/community/posts?caregiverId=' + encodeURIComponent(caregiverId), { message });
      setPosts(prev => [row, ...prev]);
      setMessage('');
      setStatus('Post shared.');
    } catch (err) { setStatus(err.message); }
  }
  return <Card className="space-y-3">
    <h3 className="font-bold">{t.communityTitle}</h3>
    <p className="text-xs text-slate-600">{t.communityDesc}</p>
    <form onSubmit={submit} className="space-y-2">
      <textarea className="w-full border rounded-lg p-2" maxLength={1000} value={message} onChange={e => setMessage(e.target.value)} />
      <button disabled={!message.trim()} className="rounded-lg bg-purple-800 text-white px-4 py-2 disabled:opacity-50">{t.sharePost}</button>
    </form>
    {posts.map(p => <div key={p.postId} className="border-t pt-2 text-sm"><strong>{p.name}</strong><p>{p.message}</p></div>)}
    {status && <p role="status" className="text-sm">{status}</p>}
  </Card>;
}
