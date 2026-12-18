#!/usr/bin/env python3
"""
Media Studio helper for Podcast Engine:
  1. article --url <url> | --file <path> | --text-file <path> --voice <voice> --out <out.mp3> --meta <meta.json>
  2. video   --url <url> | --file <path> --out <out.mp3> --meta <meta.json>
"""
import argparse
import asyncio
import gzip
import ipaddress
import json
import os
import re
import socket
import subprocess
import sys
import tempfile
import urllib.parse
import urllib.request

from bs4 import BeautifulSoup


def is_public_url(raw_url: str) -> str:
    parsed = urllib.parse.urlparse(raw_url.strip())
    if parsed.scheme not in ("http", "https") or not parsed.hostname:
        raise ValueError("Only http/https URLs with a valid hostname are allowed")
    host = parsed.hostname.lower()
    if host in ("localhost", "127.0.0.1", "::1", "0.0.0.0") or host.endswith(".local") or host.endswith(".internal"):
        raise ValueError("Private or local hostnames are blocked")
    try:
        infos = socket.getaddrinfo(host, None)
    except Exception as exc:
        raise ValueError(f"Could not resolve hostname: {exc}")
    for info in infos:
        ip_str = info[4][0]
        ip = ipaddress.ip_address(ip_str)
        if ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_reserved or ip.is_multicast:
            raise ValueError("Private or internal IP addresses are blocked")
    return raw_url.strip()


def clean_text(text: str) -> str:
    text = re.sub(r"\r\n?", "\n", text)
    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


def extract_from_url(url: str) -> tuple[str, str]:
    is_public_url(url)
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": "Mozilla/5.0 (compatible; PodcastEngineBot/1.0; +https://podcastdistribution.net)",
            "Accept": "text/html,application/xhtml+xml,text/plain;q=0.9,*/*;q=0.8",
            "Accept-Encoding": "gzip",
        },
    )
    with urllib.request.urlopen(req, timeout=25) as resp:
        ctype = resp.headers.get("Content-Type", "").lower()
        cenc = resp.headers.get("Content-Encoding", "").lower()
        raw = resp.read(2_500_000)
    if "gzip" in cenc:
        raw = gzip.decompress(raw)

    if "text/plain" in ctype or "text/markdown" in ctype:
        txt = clean_text(raw.decode("utf-8", errors="replace"))
        first_line = txt.splitlines()[0][:140] if txt else "Audio Article"
        return first_line, txt

    soup = BeautifulSoup(raw, "html.parser")
    title = ""
    if soup.title and soup.title.string:
        title = soup.title.string.strip()
    h1 = soup.find("h1")
    if h1 and h1.get_text(strip=True):
        title = h1.get_text(strip=True)

    for tag in soup(["script", "style", "noscript", "nav", "footer", "aside", "form", "svg", "iframe"]):
        tag.decompose()

    body = ""
    for candidate in [soup.find("article"), soup.find("main"), soup.body, soup]:
        if not candidate:
            continue
        blocks = []
        for el in candidate.find_all(["h1", "h2", "h3", "p", "li"]):
            t = el.get_text(" ", strip=True)
            if len(t) > 25:
                blocks.append(t)
        cand_txt = clean_text("\n\n".join(blocks))
        if len(cand_txt) < 80:
            cand_txt = clean_text(candidate.get_text(" ", strip=True))
        if len(cand_txt) >= 120:
            body = cand_txt
            break
    return title or "Imported Article Episode", body


def extract_from_file(path: str) -> tuple[str, str]:
    ext = os.path.splitext(path)[1].lower()
    base_title = os.path.splitext(os.path.basename(path))[0].replace("_", " ").replace("-", " ").strip()
    if ext == ".docx":
        import docx
        doc = docx.Document(path)
        paras = [p.text.strip() for p in doc.paragraphs if p.text and p.text.strip()]
        title = paras[0][:140] if paras else base_title
        return title, clean_text("\n\n".join(paras))
    if ext == ".pdf":
        from pypdf import PdfReader
        reader = PdfReader(path)
        pages = [page.extract_text() or "" for page in reader.pages[:40]]
        txt = clean_text("\n\n".join(pages))
        return base_title or "PDF Podcast Episode", txt
    with open(path, "r", encoding="utf-8", errors="replace") as f:
        txt = clean_text(f.read())
    return base_title or "Content Podcast Episode", txt


def build_spoken_script(title: str, body: str) -> str:
    # Keep script crisp & fast (~3-4 min spoken audio, converts in ~15s)
    body = body[:3500]
    intro = f"Welcome to this audio episode: {title}.\n\n"
    outro = "\n\nThanks for listening. Subscribe to our podcast feed for future episodes."
    return intro + body + outro


async def synthesize_tts(text: str, voice: str, out_mp3: str):
    # 1. Try edge-tts with a short timeout (best neural voices, may be blocked on some datacenter IPs)
    try:
        import edge_tts
        communicate = edge_tts.Communicate(text, voice)
        await asyncio.wait_for(communicate.save(out_mp3), timeout=8.0)
        if os.path.exists(out_mp3) and os.path.getsize(out_mp3) > 1000:
            return
    except Exception:
        pass

    # 2. Fallback to gTTS (Google TTS over HTTPS, reliable on datacenter IPs)
    lang = "id" if voice.lower().startswith("id-") else "en"
    try:
        from gtts import gTTS
        tts = gTTS(text=text, lang=lang, slow=False)
        tts.save(out_mp3)
        if os.path.exists(out_mp3) and os.path.getsize(out_mp3) > 1000:
            return
    except Exception:
        pass

    # 3. Offline fallback via espeak-ng -> wav -> mp3
    wav_path = out_mp3 + ".wav"
    espeak_voice = "id" if lang == "id" else "en-us"
    subprocess.check_call(["espeak-ng", "-v", espeak_voice, "-w", wav_path, text[:4000]])
    subprocess.check_call(
        ["ffmpeg", "-y", "-i", wav_path, "-acodec", "libmp3lame", "-b:a", "128k", out_mp3],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    if os.path.exists(wav_path):
        os.remove(wav_path)


def probe_duration(mp3_path: str) -> int:
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", mp3_path],
        stderr=subprocess.STDOUT,
    ).decode().strip()
    return max(1, int(round(float(out))))


def run_article(args):
    if args.url:
        title, body = extract_from_url(args.url)
    elif args.file:
        title, body = extract_from_file(args.file)
    elif args.text_file:
        with open(args.text_file, "r", encoding="utf-8", errors="replace") as f:
            body = clean_text(f.read())
        title = args.title or (body.splitlines()[0][:120] if body else "Audio Episode")
    else:
        raise ValueError("Provide --url, --file, or --text-file")

    if args.title:
        title = args.title.strip()
    if len(body) < 30:
        raise ValueError("Extracted article content is too short (under 30 characters)")

    voice = args.voice or "en-US-AndrewMultilingualNeural"
    script = build_spoken_script(title, body)

    with tempfile.NamedTemporaryFile(suffix=".mp3", delete=False) as tf:
        raw_mp3 = tf.name
    try:
        asyncio.run(synthesize_tts(script, voice, raw_mp3))
        subprocess.check_call(
            ["ffmpeg", "-y", "-i", raw_mp3, "-vn", "-acodec", "libmp3lame", "-b:a", "128k", "-ar", "44100", args.out],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
    finally:
        if os.path.exists(raw_mp3):
            os.remove(raw_mp3)

    dur = probe_duration(args.out)
    meta = {
        "title": title[:200],
        "description": body[:1600],
        "duration": dur,
        "size": os.path.getsize(args.out),
    }
    with open(args.meta, "w", encoding="utf-8") as f:
        json.dump(meta, f)


def run_video(args):
    title = args.title or ""
    description = ""

    if args.url:
        url = is_public_url(args.url)
        with tempfile.TemporaryDirectory() as tmpdir:
            tmpl = os.path.join(tmpdir, "vid.%(ext)s")
            ytdlp = os.path.join(os.path.dirname(sys.executable), "yt-dlp")
            if not os.path.exists(ytdlp):
                ytdlp = "yt-dlp"
            cmd = [
                ytdlp,
                "--no-playlist",
                "--max-filesize", "350M",
                "-x",
                "--audio-format", "mp3",
                "--audio-quality", "128K",
                "--write-info-json",
                "-o", tmpl,
            ]
            cookies_path = "/opt/podcast/yt_cookies.txt"
            if os.path.exists(cookies_path):
                cmd.extend(["--cookies", cookies_path])
            cmd.append(url)
            proc = subprocess.run(cmd, capture_output=True, text=True, timeout=300)
            if proc.returncode != 0:
                if "confirm you" in proc.stderr.lower() and "not a bot" in proc.stderr.lower():
                    raise RuntimeError("YouTube requires authenticated cookies on this server IP (Sign in to confirm you're not a bot). Please upload the video file (.mp4) or add yt_cookies.txt on the server.")
                # Fallback: direct media URL via ffmpeg
                subprocess.check_call(
                    ["ffmpeg", "-y", "-i", url, "-vn", "-acodec", "libmp3lame", "-b:a", "128k", "-ar", "44100", args.out],
                    stdout=subprocess.DEVNULL,
                    stderr=subprocess.DEVNULL,
                    timeout=300,
                )
            else:
                mp3_files = [os.path.join(tmpdir, f) for f in os.listdir(tmpdir) if f.endswith(".mp3")]
                if not mp3_files:
                    raise RuntimeError("yt-dlp completed but no MP3 file was produced")
                subprocess.check_call(
                    ["ffmpeg", "-y", "-i", mp3_files[0], "-vn", "-acodec", "libmp3lame", "-b:a", "128k", "-ar", "44100", args.out],
                    stdout=subprocess.DEVNULL,
                    stderr=subprocess.DEVNULL,
                )
                info_files = [os.path.join(tmpdir, f) for f in os.listdir(tmpdir) if f.endswith(".info.json")]
                if info_files:
                    with open(info_files[0], "r", encoding="utf-8", errors="replace") as jf:
                        info = json.load(jf)
                        if not title:
                            title = info.get("title") or ""
                        description = (info.get("description") or "")[:1600]
    elif args.file:
        subprocess.check_call(
            ["ffmpeg", "-y", "-i", args.file, "-vn", "-acodec", "libmp3lame", "-b:a", "128k", "-ar", "44100", args.out],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            timeout=300,
        )
        if not title:
            title = os.path.splitext(os.path.basename(args.file))[0].replace("_", " ").replace("-", " ").strip()
    else:
        raise ValueError("Provide --url or --file")

    dur = probe_duration(args.out)
    meta = {
        "title": (title or "Video Podcast Episode")[:200],
        "description": description or f"Audio extracted from video: {title or 'Uploaded video'}",
        "duration": dur,
        "size": os.path.getsize(args.out),
    }
    with open(args.meta, "w", encoding="utf-8") as f:
        json.dump(meta, f)


def main():
    p = argparse.ArgumentParser()
    sub = p.add_subparsers(dest="cmd", required=True)

    a = sub.add_parser("article")
    a.add_argument("--url", default="")
    a.add_argument("--file", default="")
    a.add_argument("--text-file", default="")
    a.add_argument("--title", default="")
    a.add_argument("--voice", default="en-US-AndrewMultilingualNeural")
    a.add_argument("--out", required=True)
    a.add_argument("--meta", required=True)

    v = sub.add_parser("video")
    v.add_argument("--url", default="")
    v.add_argument("--file", default="")
    v.add_argument("--title", default="")
    v.add_argument("--out", required=True)
    v.add_argument("--meta", required=True)

    args = p.parse_args()
    if args.cmd == "article":
        run_article(args)
    else:
        run_video(args)


if __name__ == "__main__":
    main()
