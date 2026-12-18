package api

import (
	"context"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/go-chi/chi/v5"
)

const feedbackNotifyRecipient = "n311311@gmail.com"

type feedbackItem struct {
	ID             int64     `json:"id"`
	Kind           string    `json:"kind"`
	Title          string    `json:"title"`
	Description    string    `json:"description"`
	SubmitterName  string    `json:"submitter_name"`
	SubmitterEmail string    `json:"submitter_email"`
	PageURL        string    `json:"page_url"`
	Source         string    `json:"source"`
	Status         string    `json:"status"`
	EmailSent      bool      `json:"email_sent"`
	EmailError     string    `json:"email_error"`
	CreatedAt      time.Time `json:"created_at"`
}

func (s *Server) publicCreateFeedback(w http.ResponseWriter, r *http.Request) {
	var body struct {
		Kind        string `json:"kind"`
		Title       string `json:"title"`
		Description string `json:"description"`
		Name        string `json:"name"`
		Email       string `json:"email"`
		PageURL     string `json:"page_url"`
		Source      string `json:"source"`
	}
	if err := decode(r, &body); err != nil {
		writeError(w, 400, "invalid_json", err.Error())
		return
	}

	kind := strings.TrimSpace(strings.ToLower(body.Kind))
	if kind != "bug_report" && kind != "feature_request" {
		writeError(w, 400, "invalid_kind", "kind must be bug_report or feature_request")
		return
	}
	title := strings.TrimSpace(body.Title)
	if len(title) < 3 || len(title) > 180 {
		writeError(w, 400, "invalid_title", "title must be between 3 and 180 characters")
		return
	}
	desc := strings.TrimSpace(body.Description)
	if len(desc) < 10 || len(desc) > 5000 {
		writeError(w, 400, "invalid_description", "description must be between 10 and 5000 characters")
		return
	}
	name := strings.TrimSpace(body.Name)
	if len(name) > 120 {
		name = name[:120]
	}
	subEmail := strings.TrimSpace(body.Email)
	if subEmail != "" && !strings.Contains(subEmail, "@") {
		writeError(w, 400, "invalid_email", "please provide a valid email address")
		return
	}
	pageURL := strings.TrimSpace(body.PageURL)
	if len(pageURL) > 500 {
		pageURL = pageURL[:500]
	}
	source := strings.TrimSpace(strings.ToLower(body.Source))
	if source != "admin" {
		source = "web"
	}

	var id int64
	err := s.App.DB.QueryRow(r.Context(), `
		INSERT INTO feedback_submissions (kind, title, description, submitter_name, submitter_email, page_url, source)
		VALUES ($1, $2, $3, $4, $5, $6, $7)
		RETURNING id
	`, kind, title, desc, name, subEmail, pageURL, source).Scan(&id)
	if err != nil {
		writeError(w, 500, "db_error", "could not save feedback")
		return
	}

	// Send email notification to n311311@gmail.com
	emailSent := false
	emailErrStr := ""
	if s.App.Email != nil {
		ctx, cancel := context.WithTimeout(context.Background(), 12*time.Second)
		defer cancel()
		err := s.App.Email.SendFeedbackNotification(ctx, feedbackNotifyRecipient, kind, title, desc, name, subEmail, pageURL, source)
		if err != nil {
			emailErrStr = err.Error()
		} else if s.App.Email.Provider() != "log" {
			emailSent = true
		} else {
			emailErrStr = "email_provider_not_configured"
		}
		_, _ = s.App.DB.Exec(context.Background(), `
			UPDATE feedback_submissions SET email_sent = $1, email_error = $2 WHERE id = $3
		`, emailSent, emailErrStr, id)
	}

	writeJSON(w, 201, map[string]any{"data": map[string]any{
		"id":         id,
		"kind":       kind,
		"status":     "NEW",
		"recipient":  feedbackNotifyRecipient,
		"email_sent": emailSent,
	}})
}

func (s *Server) listFeedback(w http.ResponseWriter, r *http.Request) {
	rows, err := s.App.DB.Query(r.Context(), `
		SELECT id, kind, title, description, submitter_name, submitter_email, page_url, source, status, email_sent, email_error, created_at
		FROM feedback_submissions
		ORDER BY created_at DESC
		LIMIT 200
	`)
	if err != nil {
		writeError(w, 500, "db_error", err.Error())
		return
	}
	defer rows.Close()

	items := []feedbackItem{}
	for rows.Next() {
		var it feedbackItem
		if err := rows.Scan(&it.ID, &it.Kind, &it.Title, &it.Description, &it.SubmitterName, &it.SubmitterEmail, &it.PageURL, &it.Source, &it.Status, &it.EmailSent, &it.EmailError, &it.CreatedAt); err != nil {
			continue
		}
		items = append(items, it)
	}
	writeData(w, items)
}

func (s *Server) updateFeedbackStatus(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(chi.URLParam(r, "id"), 10, 64)
	if err != nil || id <= 0 {
		writeError(w, 400, "invalid_id", "invalid feedback id")
		return
	}
	var body struct {
		Status string `json:"status"`
	}
	if err := decode(r, &body); err != nil {
		writeError(w, 400, "invalid_json", err.Error())
		return
	}
	st := strings.ToUpper(strings.TrimSpace(body.Status))
	if st != "NEW" && st != "IN_REVIEW" && st != "PLANNED" && st != "RESOLVED" {
		writeError(w, 400, "invalid_status", "status must be NEW, IN_REVIEW, PLANNED, or RESOLVED")
		return
	}
	_, err = s.App.DB.Exec(r.Context(), `UPDATE feedback_submissions SET status = $1 WHERE id = $2`, st, id)
	if err != nil {
		writeError(w, 500, "db_error", err.Error())
		return
	}
	writeData(w, map[string]any{"id": id, "status": st})
}

func (s *Server) deleteFeedback(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(chi.URLParam(r, "id"), 10, 64)
	if err != nil || id <= 0 {
		writeError(w, 400, "invalid_id", "invalid feedback id")
		return
	}
	_, err = s.App.DB.Exec(r.Context(), `DELETE FROM feedback_submissions WHERE id = $1`, id)
	if err != nil {
		writeError(w, 500, "db_error", err.Error())
		return
	}
	writeData(w, map[string]any{"deleted": id})
}
