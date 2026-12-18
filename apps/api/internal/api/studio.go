package api

import (
	"context"
	"encoding/json"
	"fmt"
	"html"
	"io"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"strconv"
	"strings"
	"sync"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"

	"podcast/api/internal/media"
	"podcast/api/internal/storage"
)

type studioJob struct {
	ID          string    `json:"id"`
	Kind        string    `json:"kind"` // "article" or "video"
	PodcastID   int64     `json:"podcast_id"`
	EpisodeID   int64     `json:"episode_id,omitempty"`
	Status      string    `json:"status"` // "PROCESSING", "COMPLETED", "FAILED"
	Title       string    `json:"title,omitempty"`
	Duration    int       `json:"duration,omitempty"`
	Error       string    `json:"error,omitempty"`
	Published   bool      `json:"published"`
	CreatedAt   time.Time `json:"created_at"`
	CompletedAt *time.Time `json:"completed_at,omitempty"`
}

var (
	studioJobsMu sync.RWMutex
	studioJobs   = map[string]*studioJob{}
)

func saveStudioJob(j *studioJob) {
	studioJobsMu.Lock()
	defer studioJobsMu.Unlock()
	studioJobs[j.ID] = j
}

func getStudioJob(id string) (*studioJob, bool) {
	studioJobsMu.RLock()
	defer studioJobsMu.RUnlock()
	j, ok := studioJobs[id]
	if !ok {
		return nil, false
	}
	cp := *j
	return &cp, true
}

func studioPythonPaths() (string, string) {
	py := os.Getenv("STUDIO_PYTHON_PATH")
	if py == "" {
		if _, err := os.Stat("/opt/podcast/venv/bin/python3"); err == nil {
			py = "/opt/podcast/venv/bin/python3"
		} else {
			py = "python3"
		}
	}
	script := os.Getenv("STUDIO_SCRIPT_PATH")
	if script == "" {
		if _, err := os.Stat("/opt/podcast/bin/media_studio.py"); err == nil {
			script = "/opt/podcast/bin/media_studio.py"
		} else {
			script = "apps/api/scripts/media_studio.py"
		}
	}
	return py, script
}

func (s *Server) studioGetJob(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	j, ok := getStudioJob(id)
	if !ok {
		writeError(w, 404, "not_found", "studio job not found")
		return
	}
	writeData(w, j)
}

func (s *Server) studioArticleToPodcast(w http.ResponseWriter, r *http.Request) {
	s.handleStudioConvert(w, r, "article")
}

func (s *Server) studioVideoToPodcast(w http.ResponseWriter, r *http.Request) {
	s.handleStudioConvert(w, r, "video")
}

func (s *Server) handleStudioConvert(w http.ResponseWriter, r *http.Request, kind string) {
	u := principal(r)
	if u == nil {
		writeError(w, 401, "unauthorized", "authentication required")
		return
	}

	tmpDir, err := os.MkdirTemp("", "pe-studio-*")
	if err != nil {
		writeError(w, 500, "tmp_error", err.Error())
		return
	}

	var (
		podcastID   int64
		sourceURL   string
		contentText string
		title       string
		voice       string
		autoPublish bool
		uploadedPath string
	)

	ct := strings.ToLower(r.Header.Get("Content-Type"))
	if strings.Contains(ct, "multipart/form-data") {
		r.Body = http.MaxBytesReader(w, r.Body, 360<<20)
		if err := r.ParseMultipartForm(32 << 20); err != nil {
			os.RemoveAll(tmpDir)
			writeError(w, 400, "invalid_multipart", "could not parse upload: "+err.Error())
			return
		}
		podcastID, _ = strconv.ParseInt(r.FormValue("podcast_id"), 10, 64)
		sourceURL = strings.TrimSpace(r.FormValue("source_url"))
		if sourceURL == "" {
			sourceURL = strings.TrimSpace(r.FormValue("video_url"))
		}
		contentText = strings.TrimSpace(r.FormValue("content_text"))
		title = strings.TrimSpace(r.FormValue("title"))
		voice = strings.TrimSpace(r.FormValue("voice"))
		autoPublish = r.FormValue("auto_publish") == "true" || r.FormValue("auto_publish") == "1"

		if fh, hdr, err := r.FormFile("file"); err == nil {
			defer fh.Close()
			safeName := filepath.Base(hdr.Filename)
			if safeName == "" || safeName == "." {
				safeName = "upload.bin"
			}
			uploadedPath = filepath.Join(tmpDir, safeName)
			out, err := os.Create(uploadedPath)
			if err != nil {
				os.RemoveAll(tmpDir)
				writeError(w, 500, "upload_save_failed", err.Error())
				return
			}
			_, copyErr := io.Copy(out, fh)
			out.Close()
			if copyErr != nil {
				os.RemoveAll(tmpDir)
				writeError(w, 500, "upload_copy_failed", copyErr.Error())
				return
			}
		}
	} else {
		var body struct {
			PodcastID   int64  `json:"podcast_id"`
			SourceURL   string `json:"source_url"`
			VideoURL    string `json:"video_url"`
			ContentText string `json:"content_text"`
			Title       string `json:"title"`
			Voice       string `json:"voice"`
			AutoPublish bool   `json:"auto_publish"`
		}
		if err := decode(r, &body); err != nil {
			os.RemoveAll(tmpDir)
			writeError(w, 400, "invalid_json", err.Error())
			return
		}
		podcastID = body.PodcastID
		sourceURL = strings.TrimSpace(body.SourceURL)
		if sourceURL == "" {
			sourceURL = strings.TrimSpace(body.VideoURL)
		}
		contentText = strings.TrimSpace(body.ContentText)
		title = strings.TrimSpace(body.Title)
		voice = strings.TrimSpace(body.Voice)
		autoPublish = body.AutoPublish
	}

	if podcastID <= 0 {
		os.RemoveAll(tmpDir)
		writeError(w, 400, "invalid_podcast", "podcast_id is required")
		return
	}

	var ownerTenantID int64
	if err := s.App.DB.QueryRow(r.Context(), `SELECT owner_tenant_id FROM podcasts WHERE id=$1`, podcastID).Scan(&ownerTenantID); err != nil {
		os.RemoveAll(tmpDir)
		writeError(w, 404, "podcast_not_found", "podcast not found")
		return
	}
	if !canManageTenant(u, ownerTenantID) {
		os.RemoveAll(tmpDir)
		writeError(w, 403, "forbidden", "you do not have permission to manage this podcast")
		return
	}

	if sourceURL == "" && uploadedPath == "" && contentText == "" {
		os.RemoveAll(tmpDir)
		writeError(w, 400, "missing_source", "provide a source_url, uploaded file, or content_text")
		return
	}

	if voice == "" {
		voice = "en-US-AndrewMultilingualNeural"
	}

	jobID := uuid.NewString()
	job := &studioJob{
		ID:        jobID,
		Kind:      kind,
		PodcastID: podcastID,
		Status:    "PROCESSING",
		Title:     title,
		CreatedAt: time.Now().UTC(),
	}
	saveStudioJob(job)

	go func() {
		defer os.RemoveAll(tmpDir)
		ctx, cancel := context.WithTimeout(context.Background(), 8*time.Minute)
		defer cancel()

		outMP3 := filepath.Join(tmpDir, "episode.mp3")
		metaJSON := filepath.Join(tmpDir, "meta.json")
		py, script := studioPythonPaths()

		args := []string{script, kind, "--out", outMP3, "--meta", metaJSON}
		if title != "" {
			args = append(args, "--title", title)
		}
		if kind == "article" {
			args = append(args, "--voice", voice)
			if uploadedPath != "" {
				args = append(args, "--file", uploadedPath)
			} else if sourceURL != "" {
				args = append(args, "--url", sourceURL)
			} else if contentText != "" {
				txtPath := filepath.Join(tmpDir, "content.txt")
				_ = os.WriteFile(txtPath, []byte(contentText), 0600)
				args = append(args, "--text-file", txtPath)
			}
		} else {
			if uploadedPath != "" {
				args = append(args, "--file", uploadedPath)
			} else {
				args = append(args, "--url", sourceURL)
			}
		}

		cmd := exec.CommandContext(ctx, py, args...)
		outBytes, runErr := cmd.CombinedOutput()
		if runErr != nil {
			now := time.Now().UTC()
			job.Status = "FAILED"
			job.Error = fmt.Sprintf("%v: %s", runErr, strings.TrimSpace(string(outBytes)))
			if len(job.Error) > 600 {
				job.Error = job.Error[len(job.Error)-600:]
			}
			job.CompletedAt = &now
			saveStudioJob(job)
			return
		}

		var meta struct {
			Title       string `json:"title"`
			Description string `json:"description"`
			Duration    int    `json:"duration"`
			Size        int64  `json:"size"`
		}
		rawMeta, err := os.ReadFile(metaJSON)
		if err != nil || json.Unmarshal(rawMeta, &meta) != nil {
			now := time.Now().UTC()
			job.Status = "FAILED"
			job.Error = "conversion completed but metadata output could not be read"
			job.CompletedAt = &now
			saveStudioJob(job)
			return
		}

		info, err := s.App.Media.ProbeAudio(ctx, outMP3)
		if err != nil {
			now := time.Now().UTC()
			job.Status = "FAILED"
			job.Error = "audio probe failed: " + err.Error()
			job.CompletedAt = &now
			saveStudioJob(job)
			return
		}
		dur := media.SecondsRounded(info.Duration)
		if dur <= 0 {
			dur = meta.Duration
		}

		// Compute next episode number
		var nextNum int
		_ = s.App.DB.QueryRow(ctx, `SELECT COALESCE(MAX(episode_number), 0) + 1 FROM episodes WHERE podcast_id=$1`, podcastID).Scan(&nextNum)
		epTitle := strings.TrimSpace(meta.Title)
		if epTitle == "" {
			epTitle = fmt.Sprintf("Episode %d", nextNum)
		}
		epSlug := s.App.UniqueEpisodeSlug(ctx, podcastID, epTitle, 0)
		descPlain := strings.TrimSpace(meta.Description)
		if descPlain == "" {
			descPlain = epTitle
		}
		descHTML := "<p>" + strings.ReplaceAll(html.EscapeString(descPlain), "\n\n", "</p><p>") + "</p>"
		shortDesc := descPlain
		if len(shortDesc) > 180 {
			shortDesc = shortDesc[:177] + "..."
		}

		var eid int64
		err = s.App.DB.QueryRow(ctx, `
			INSERT INTO episodes (podcast_id, title, slug, description, short_description, show_notes, episode_number, season_number, episode_type, explicit, status, guid)
			VALUES ($1, $2, $3, $4, $5, $4, $6, 1, 'full', false, 'DRAFT', $7)
			RETURNING id
		`, podcastID, epTitle, epSlug, descHTML, shortDesc, nextNum, uuid.NewString()).Scan(&eid)
		if err != nil {
			now := time.Now().UTC()
			job.Status = "FAILED"
			job.Error = "failed creating episode record: " + err.Error()
			job.CompletedAt = &now
			saveStudioJob(job)
			return
		}

		key := storage.AudioKey(podcastID, eid, uuid.NewString()[:8]+".mp3")
		f, err := os.Open(outMP3)
		if err != nil {
			now := time.Now().UTC()
			job.Status = "FAILED"
			job.Error = "failed reading output mp3: " + err.Error()
			job.CompletedAt = &now
			saveStudioJob(job)
			return
		}
		st, _ := f.Stat()
		size := st.Size()
		err = s.App.Storage.Put(ctx, key, f, size, "audio/mpeg")
		f.Close()
		if err != nil {
			now := time.Now().UTC()
			job.Status = "FAILED"
			job.Error = "storage upload failed: " + err.Error()
			job.CompletedAt = &now
			saveStudioJob(job)
			return
		}

		var afID int64
		_ = s.App.DB.QueryRow(ctx, `
			INSERT INTO audio_files (tenant_id, podcast_id, episode_id, original_key, original_name, original_mime, original_size,
				processed_key, processed_size, codec, bitrate, sample_rate, channels, duration, status)
			VALUES ($1, $2, $3, $4, $5, 'audio/mpeg', $6, $4, $6, $7, $8, $9, $10, $11, 'READY')
			RETURNING id
		`, ownerTenantID, podcastID, eid, key, filepath.Base(outMP3), size, info.Codec, info.Bitrate, info.SampleRate, info.Channels, dur).Scan(&afID)

		_, _ = s.App.DB.Exec(ctx, `
			UPDATE episodes SET audio_file_id=$2, audio_url=$3, audio_size=$4, audio_mime='audio/mpeg', duration=$5, updated_at=now() WHERE id=$1
		`, eid, afID, s.App.Storage.URL(key), size, dur)

		if autoPublish {
			_ = s.App.PublishEpisode(ctx, eid)
		}

		now := time.Now().UTC()
		job.EpisodeID = eid
		job.Title = epTitle
		job.Duration = dur
		job.Published = autoPublish
		job.Status = "COMPLETED"
		job.CompletedAt = &now
		saveStudioJob(job)
	}()

	writeJSON(w, 202, map[string]any{"data": job})
}
