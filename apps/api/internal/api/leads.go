package api

import (
	"fmt"
	"net/http"
	"strings"
	"time"

	"podcast/api/internal/app"
	"podcast/api/internal/authn"
	"podcast/api/internal/util"
)

type TrialLeadItem struct {
	ID                int64     `json:"id"`
	Name              string    `json:"name"`
	Email             string    `json:"email"`
	PodcastName       string    `json:"podcast_name"`
	Plan              string    `json:"plan"`
	ReservedSubdomain string    `json:"reserved_subdomain"`
	IPAddress         string    `json:"ip_address"`
	Status            string    `json:"status"`
	ConvertedTenantID *int64    `json:"converted_tenant_id"`
	ConvertedUserID   *int64    `json:"converted_user_id"`
	CreatedAt         time.Time `json:"created_at"`
}

func (s *Server) listLeads(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	rows, err := s.App.DB.Query(ctx, `
		SELECT id, name, email, podcast_name, plan, reserved_subdomain, ip_address, status, converted_tenant_id, converted_user_id, created_at
		FROM trial_leads
		ORDER BY created_at DESC
		LIMIT 200
	`)
	if err != nil {
		s.serverError(w, r, err)
		return
	}
	defer rows.Close()

	list := make([]TrialLeadItem, 0)
	for rows.Next() {
		var item TrialLeadItem
		if err := rows.Scan(
			&item.ID, &item.Name, &item.Email, &item.PodcastName, &item.Plan,
			&item.ReservedSubdomain, &item.IPAddress, &item.Status,
			&item.ConvertedTenantID, &item.ConvertedUserID, &item.CreatedAt,
		); err != nil {
			s.serverError(w, r, err)
			return
		}
		list = append(list, item)
	}
	writeData(w, list)
}

func (s *Server) convertLead(w http.ResponseWriter, r *http.Request) {
	id := idParam(r, "id")
	if id <= 0 {
		badRequest(w, "invalid lead id")
		return
	}

	ctx := r.Context()
	var item TrialLeadItem
	err := s.App.DB.QueryRow(ctx, `
		SELECT id, name, email, podcast_name, plan, reserved_subdomain, ip_address, status
		FROM trial_leads
		WHERE id=$1
	`, id).Scan(&item.ID, &item.Name, &item.Email, &item.PodcastName, &item.Plan, &item.ReservedSubdomain, &item.IPAddress, &item.Status)
	if err != nil {
		notFound(w)
		return
	}

	if item.Status == "CONVERTED" {
		badRequest(w, "lead has already been converted")
		return
	}

	email := strings.ToLower(strings.TrimSpace(item.Email))
	var existingUserID int64
	if err := s.App.DB.QueryRow(ctx, `SELECT id FROM users WHERE email=$1`, email).Scan(&existingUserID); err == nil {
		writeError(w, http.StatusConflict, "user_exists", "a user with this email already exists")
		return
	}
	name := strings.TrimSpace(item.Name)
	if name == "" {
		name = "Creator"
	}
	podcastName := strings.TrimSpace(item.PodcastName)
	if podcastName == "" {
		podcastName = name + "'s Podcast"
	}

	slug := util.Slugify(podcastName)
	if slug == "" {
		slug = "show"
	}
	var count int
	s.App.DB.QueryRow(ctx, `SELECT count(*) FROM tenants WHERE slug=$1`, slug).Scan(&count)
	if count > 0 {
		slug = fmt.Sprintf("%s-%s", slug, util.RandomHex(2))
	}

	tenantID, err := s.App.CreateTenant(ctx, app.CreateTenantInput{
		Name:        podcastName,
		Slug:        slug,
		ThemeKey:    "business",
		ContentMode: app.ModeIndependent,
		Language:    "en",
		Timezone:    "UTC",
	})
	if err != nil {
		s.serverError(w, r, fmt.Errorf("create tenant: %w", err))
		return
	}

	tempPassword := util.RandomToken(12)
	hash, err := authn.HashPassword(tempPassword)
	if err != nil {
		s.serverError(w, r, err)
		return
	}

	var userID int64
	err = s.App.DB.QueryRow(ctx, `
		INSERT INTO users(email, password_hash, name, role, tenant_id)
		VALUES ($1, $2, $3, $4, $5)
		RETURNING id
	`, email, hash, name, authn.RoleTenantAdmin, tenantID).Scan(&userID)
	if err != nil {
		s.serverError(w, r, fmt.Errorf("create user: %w", err))
		return
	}

	_, _ = s.App.DB.Exec(ctx, `
		UPDATE trial_leads
		SET status='CONVERTED', converted_tenant_id=$2, converted_user_id=$3, updated_at=NOW()
		WHERE id=$1
	`, id, tenantID, userID)

	loginURL := fmt.Sprintf("%s/login", s.App.Cfg.AppURL)
	if s.App.Email != nil {
		_ = s.App.Email.SendWelcomeWithPassword(ctx, email, name, tempPassword, loginURL)
	}

	s.audit(r, "CONVERT_LEAD", "trial_lead", id, &tenantID, map[string]any{"user_id": userID, "tenant_id": tenantID})
	s.App.SysLog(ctx, "info", "lead_converted", fmt.Sprintf("Lead #%d (%s) converted to tenant %d", id, email, tenantID), email, nil)

	writeData(w, map[string]any{
		"status":        "success",
		"tenant_id":     tenantID,
		"user_id":       userID,
		"temp_password": tempPassword,
		"email":         email,
	})
}

func (s *Server) deleteLead(w http.ResponseWriter, r *http.Request) {
	id := idParam(r, "id")
	if id <= 0 {
		badRequest(w, "invalid lead id")
		return
	}
	_, err := s.App.DB.Exec(r.Context(), `DELETE FROM trial_leads WHERE id=$1`, id)
	if err != nil {
		s.serverError(w, r, err)
		return
	}
	s.audit(r, "DELETE_LEAD", "trial_lead", id, nil, nil)
	writeData(w, map[string]bool{"ok": true})
}

