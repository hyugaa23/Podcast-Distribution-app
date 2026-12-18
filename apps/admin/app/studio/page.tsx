'use client';
import { useEffect, useState } from 'react';
import { api, get, post } from '@/lib/api';
import type { Podcast } from '@/lib/types';

type Job = {
  id: string;
  kind: 'article' | 'video';
  podcast_id: number;
  episode_id?: number;
  status: 'PROCESSING' | 'COMPLETED' | 'FAILED';
  title?: string;
  duration?: number;
  error?: string;
  published?: boolean;
};

const VOICES = [
  { id: 'en-US-AndrewMultilingualNeural', label: 'English (US) — Andrew (Natural Male)' },
  { id: 'en-US-AvaMultilingualNeural', label: 'English (US) — Ava (Natural Female)' },
  { id: 'en-GB-RyanNeural', label: 'English (UK) — Ryan (British Male)' },
  { id: 'id-ID-ArdiNeural', label: 'Indonesian — Ardi (Natural Male)' },
  { id: 'id-ID-GadisNeural', label: 'Indonesian — Gadis (Natural Female)' },
];

export default function StudioPage() {
  const [tab, setTab] = useState<'article' | 'video'>('article');
  const [podcasts, setPodcasts] = useState<Podcast[]>([]);
  const [podcastId, setPodcastId] = useState<number>(0);

  // Article state
  const [articleUrl, setArticleUrl] = useState('');
  const [articleText, setArticleText] = useState('');
  const [articleFile, setArticleFile] = useState<File | null>(null);
  const [voice, setVoice] = useState(VOICES[0].id);

  // Video state
  const [videoUrl, setVideoUrl] = useState('');
  const [videoFile, setVideoFile] = useState<File | null>(null);

  // Shared
  const [customTitle, setCustomTitle] = useState('');
  const [autoPublish, setAutoPublish] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [job, setJob] = useState<Job | null>(null);

  useEffect(() => {
    get<Podcast[]>('/podcasts')
      .then((list) => {
        const items = Array.isArray(list) ? list : [];
        setPodcasts(items);
        if (items.length > 0) setPodcastId(items[0].id);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!job || job.status !== 'PROCESSING') return;
    const t = setInterval(async () => {
      try {
        const next = await get<Job>(`/studio/jobs/${job.id}`);
        setJob(next);
        if (next.status !== 'PROCESSING') clearInterval(t);
      } catch {
        /* keep polling */
      }
    }, 3000);
    return () => clearInterval(t);
  }, [job]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!podcastId) {
      setError('Please select a target podcast first.');
      return;
    }

    setSubmitting(true);
    try {
      let resJob: Job;
      if (tab === 'article') {
        if (!articleUrl.trim() && !articleText.trim() && !articleFile) {
          throw new Error('Provide an article URL, upload a document (.docx/.pdf/.txt), or paste text.');
        }
        if (articleFile) {
          const fd = new FormData();
          fd.append('podcast_id', String(podcastId));
          fd.append('voice', voice);
          fd.append('auto_publish', String(autoPublish));
          if (customTitle.trim()) fd.append('title', customTitle.trim());
          fd.append('file', articleFile);
          resJob = await api<Job>('/studio/article-to-podcast', { method: 'POST', body: fd });
        } else {
          resJob = await post<Job>('/studio/article-to-podcast', {
            podcast_id: podcastId,
            source_url: articleUrl.trim(),
            content_text: articleText.trim(),
            title: customTitle.trim(),
            voice,
            auto_publish: autoPublish,
          });
        }
      } else {
        if (!videoUrl.trim() && !videoFile) {
          throw new Error('Provide a YouTube/Video URL or upload a video file (.mp4/.mov/.webm).');
        }
        if (videoFile) {
          const fd = new FormData();
          fd.append('podcast_id', String(podcastId));
          fd.append('auto_publish', String(autoPublish));
          if (customTitle.trim()) fd.append('title', customTitle.trim());
          fd.append('file', videoFile);
          resJob = await api<Job>('/studio/video-to-podcast', { method: 'POST', body: fd });
        } else {
          resJob = await post<Job>('/studio/video-to-podcast', {
            podcast_id: podcastId,
            video_url: videoUrl.trim(),
            title: customTitle.trim(),
            auto_publish: autoPublish,
          });
        }
      }
      setJob(resJob);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to start conversion');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div style={{ maxWidth: 900 }}>
      <div className="page-head">
        <div>
          <h1>Media Studio — URL &amp; Content to Podcast</h1>
          <p className="muted">Turn any article URL, document, YouTube link, or video file into a ready-to-stream MP3 podcast episode.</p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 10, marginBottom: 18 }}>
        <button
          type="button"
          className={`btn ${tab === 'article' ? 'btn--primary' : ''}`}
          onClick={() => { setTab('article'); setError(''); }}
        >
          Article URL / Content → Podcast
        </button>
        <button
          type="button"
          className={`btn ${tab === 'video' ? 'btn--primary' : ''}`}
          onClick={() => { setTab('video'); setError(''); }}
        >
          Video URL (YouTube) / Upload → Podcast
        </button>
      </div>

      <form onSubmit={handleSubmit} className="card" style={{ padding: 22 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
          <label className="field">
            <span>Target Podcast Show *</span>
            <select value={podcastId} onChange={(e) => setPodcastId(Number(e.target.value))} required>
              {podcasts.map((p) => (
                <option key={p.id} value={p.id}>{p.title} ({p.status})</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Custom Episode Title (optional)</span>
            <input
              type="text"
              placeholder="Auto-detected from URL/file if left blank"
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
            />
          </label>
        </div>

        {tab === 'article' ? (
          <>
            <label className="field" style={{ marginBottom: 14 }}>
              <span>Article URL (https://...)</span>
              <input
                type="url"
                placeholder="https://example.com/research/b2b-trends-2026"
                value={articleUrl}
                onChange={(e) => setArticleUrl(e.target.value)}
              />
            </label>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 14 }}>
              <label className="field">
                <span>Or Upload Content (.docx, .pdf, .txt, .md)</span>
                <input
                  type="file"
                  accept=".docx,.pdf,.txt,.md"
                  onChange={(e) => setArticleFile(e.target.files?.[0] || null)}
                />
              </label>
              <label className="field">
                <span>Narrator Voice (Neural TTS)</span>
                <select value={voice} onChange={(e) => setVoice(e.target.value)}>
                  {VOICES.map((v) => (
                    <option key={v.id} value={v.id}>{v.label}</option>
                  ))}
                </select>
              </label>
            </div>

            <label className="field" style={{ marginBottom: 14 }}>
              <span>Or Paste Article / Script Text</span>
              <textarea
                rows={5}
                placeholder="Paste article paragraphs here if you don't want to use a URL or file..."
                value={articleText}
                onChange={(e) => setArticleText(e.target.value)}
              />
            </label>
          </>
        ) : (
          <>
            <label className="field" style={{ marginBottom: 14 }}>
              <span>Video URL (YouTube, Vimeo, or direct .mp4/.webm link)</span>
              <input
                type="url"
                placeholder="https://www.youtube.com/watch?v=..."
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
              />
            </label>
            <label className="field" style={{ marginBottom: 14 }}>
              <span>Or Upload Video File (.mp4, .mov, .webm, .mkv)</span>
              <input
                type="file"
                accept=".mp4,.mov,.webm,.mkv,.m4v,video/*"
                onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
              />
            </label>
          </>
        )}

        <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={autoPublish}
            onChange={(e) => setAutoPublish(e.target.checked)}
          />
          <span>Publish episode immediately after audio conversion completes (auto-updates RSS feed)</span>
        </label>

        {error && <div className="alert alert-err" style={{ marginBottom: 14 }}>{error}</div>}

        <button type="submit" className="btn btn--primary" disabled={submitting || job?.status === 'PROCESSING'}>
          {submitting
            ? 'Starting...'
            : tab === 'article'
              ? 'Convert Article to Podcast Episode'
              : 'Extract Video Audio to Podcast Episode'}
        </button>
      </form>

      {job && (
        <div className="card" style={{ padding: 20, marginTop: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <strong>Conversion Job: {job.kind.toUpperCase()}</strong>
            <span className={`badge ${job.status === 'COMPLETED' ? 'badge-green' : job.status === 'FAILED' ? 'badge-red' : 'badge-blue'}`}>
              {job.status}
            </span>
          </div>
          {job.status === 'PROCESSING' && (
            <p className="muted" style={{ margin: 0 }}>
              Fetching content, synthesizing/extracting audio, encoding MP3, and saving episode… This usually takes 15–60 seconds.
            </p>
          )}
          {job.status === 'FAILED' && (
            <div className="alert alert-err" style={{ marginTop: 8 }}>{job.error || 'Conversion failed'}</div>
          )}
          {job.status === 'COMPLETED' && job.episode_id && (
            <div style={{ marginTop: 8 }}>
              <p style={{ margin: '0 0 10px' }}>
                Episode created: <strong>{job.title}</strong> ({job.duration}s) — {job.published ? 'Published live to RSS!' : 'Saved as Draft'}
              </p>
              <a className="btn btn--primary" href={`/episodes/${job.episode_id}`}>
                Open Episode Editor →
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
