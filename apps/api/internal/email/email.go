package email

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"html"
	"log/slog"
	"net/http"
	"net/smtp"
	"strings"
	"time"
)

type Config struct {
	Provider    string // "resend", "smtp", "log", "auto"
	FromAddress string
	FromName    string
	ResendKey   string
	SMTPHost    string
	SMTPPort    string
	SMTPUser    string
	SMTPPass    string
	SMTPTLS     bool
	AppURL      string
}

type Service struct {
	cfg    Config
	log    *slog.Logger
	client *http.Client
}

func New(cfg Config, log *slog.Logger) *Service {
	if cfg.FromAddress == "" {
		cfg.FromAddress = "no-reply@podcastdistribution.net"
	}
	if cfg.FromName == "" {
		cfg.FromName = "Podcast Engine"
	}
	if cfg.Provider == "" || cfg.Provider == "auto" {
		if cfg.ResendKey != "" {
			cfg.Provider = "resend"
		} else if cfg.SMTPHost != "" {
			cfg.Provider = "smtp"
		} else {
			cfg.Provider = "log"
		}
	}
	return &Service{
		cfg:    cfg,
		log:    log,
		client: &http.Client{Timeout: 10 * time.Second},
	}
}

func (s *Service) From() string {
	return fmt.Sprintf("%s <%s>", s.cfg.FromName, s.cfg.FromAddress)
}

func (s *Service) Provider() string {
	return s.cfg.Provider
}

// Send sends an email with HTML and optional plain text content.
func (s *Service) Send(ctx context.Context, toEmail, subject, htmlBody, textBody string) error {
	toEmail = strings.TrimSpace(strings.ToLower(toEmail))
	if toEmail == "" {
		return errors.New("empty recipient email")
	}

	switch s.cfg.Provider {
	case "resend":
		return s.sendResend(ctx, toEmail, subject, htmlBody, textBody)
	case "smtp":
		return s.sendSMTP(toEmail, subject, htmlBody, textBody)
	default:
		s.log.Info("email logged (no live provider active)",
			"to", toEmail,
			"subject", subject,
			"provider", s.cfg.Provider,
		)
		return nil
	}
}

func (s *Service) sendResend(ctx context.Context, toEmail, subject, htmlBody, textBody string) error {
	payload := map[string]any{
		"from":    s.From(),
		"to":      []string{toEmail},
		"subject": subject,
		"html":    htmlBody,
	}
	if textBody != "" {
		payload["text"] = textBody
	}

	bodyBytes, err := json.Marshal(payload)
	if err != nil {
		return err
	}

	req, err := http.NewRequestWithContext(ctx, http.MethodPost, "https://api.resend.com/emails", bytes.NewReader(bodyBytes))
	if err != nil {
		return err
	}
	req.Header.Set("Authorization", "Bearer "+s.cfg.ResendKey)
	req.Header.Set("Content-Type", "application/json")

	res, err := s.client.Do(req)
	if err != nil {
		s.log.Error("resend api request failed", "err", err, "to", toEmail)
		return err
	}
	defer res.Body.Close()

	if res.StatusCode >= 300 {
		buf := new(bytes.Buffer)
		buf.ReadFrom(res.Body)
		s.log.Error("resend api error response", "status", res.StatusCode, "body", buf.String(), "to", toEmail)
		return fmt.Errorf("resend error (%d): %s", res.StatusCode, buf.String())
	}

	s.log.Info("email sent via resend", "to", toEmail, "subject", subject)
	return nil
}

func (s *Service) sendSMTP(toEmail, subject, htmlBody, textBody string) error {
	addr := fmt.Sprintf("%s:%s", s.cfg.SMTPHost, s.cfg.SMTPPort)
	var auth smtp.Auth
	if s.cfg.SMTPUser != "" {
		auth = smtp.PlainAuth("", s.cfg.SMTPUser, s.cfg.SMTPPass, s.cfg.SMTPHost)
	}

	mime := "MIME-version: 1.0;\nContent-Type: text/html; charset=\"UTF-8\";\n\n"
	msg := []byte(fmt.Sprintf("To: %s\r\nFrom: %s\r\nSubject: %s\r\n%s\r\n%s", toEmail, s.From(), subject, mime, htmlBody))

	err := smtp.SendMail(addr, auth, s.cfg.FromAddress, []string{toEmail}, msg)
	if err != nil {
		s.log.Error("smtp send failed", "err", err, "to", toEmail)
		return err
	}
	s.log.Info("email sent via smtp", "to", toEmail, "subject", subject)
	return nil
}

// SendPasswordReset sends a password reset link.
func (s *Service) SendPasswordReset(ctx context.Context, toEmail, resetURL string) error {
	subject := "Reset your Podcast Engine password"
	html := fmt.Sprintf(`
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0b0f19; color: #f8fafc; padding: 24px; margin: 0; }
    .card { max-width: 540px; margin: 0 auto; background: #111827; border: 1px solid #1f2937; border-radius: 12px; padding: 32px; }
    .btn { display: inline-block; background-color: #2563eb; color: #ffffff !important; font-weight: 600; text-decoration: none; padding: 12px 24px; border-radius: 8px; margin: 20px 0; }
    .footer { font-size: 12px; color: #64748b; margin-top: 24px; border-top: 1px solid #1f2937; padding-top: 16px; }
  </style>
</head>
<body>
  <div class="card">
    <h2 style="margin-top:0; color:#f8fafc;">Reset Your Password</h2>
    <p style="color:#cbd5e1; font-size: 15px; line-height: 1.5;">You requested a password reset for your Podcast Engine account. Click the button below to set a new password. This link is valid for 1 hour.</p>
    <p><a href="%s" class="btn">Reset Password</a></p>
    <p style="color:#94a3b8; font-size: 13px;">Or copy and paste this link in your browser:<br><a href="%s" style="color:#38bdf8; word-break: break-all;">%s</a></p>
    <div class="footer">If you did not request this, you can safely ignore this email. Your password will not change.</div>
  </div>
</body>
</html>
`, resetURL, resetURL, resetURL)

	text := fmt.Sprintf("Reset your Podcast Engine password: %s\n\nThis link is valid for 1 hour. If you didn't request this, please ignore this email.", resetURL)
	return s.Send(ctx, toEmail, subject, html, text)
}

// SendWelcomeWithPassword sends welcome credentials to newly provisioned users.
func (s *Service) SendWelcomeWithPassword(ctx context.Context, toEmail, name, tempPassword, loginURL string) error {
	subject := "Welcome to Podcast Engine — Your Admin Workspace is Ready"
	html := fmt.Sprintf(`
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0b0f19; color: #f8fafc; padding: 24px; margin: 0; }
    .card { max-width: 540px; margin: 0 auto; background: #111827; border: 1px solid #1f2937; border-radius: 12px; padding: 32px; }
    .creds { background: #1e293b; border: 1px solid #334155; border-radius: 8px; padding: 16px; margin: 20px 0; font-family: monospace; font-size: 14px; }
    .btn { display: inline-block; background-color: #2563eb; color: #ffffff !important; font-weight: 600; text-decoration: none; padding: 12px 24px; border-radius: 8px; margin: 10px 0 20px; }
    .footer { font-size: 12px; color: #64748b; margin-top: 24px; border-top: 1px solid #1f2937; padding-top: 16px; }
  </style>
</head>
<body>
  <div class="card">
    <h2 style="margin-top:0; color:#f8fafc;">Welcome to Podcast Engine, %s!</h2>
    <p style="color:#cbd5e1; font-size: 15px; line-height: 1.5;">Your podcast distribution workspace and custom domain engine are active. Here are your temporary login details:</p>
    <div class="creds">
      <div><strong>Email:</strong> %s</div>
      <div style="margin-top:6px;"><strong>Temporary Password:</strong> %s</div>
    </div>
    <p><a href="%s" class="btn">Sign In to Dashboard</a></p>
    <p style="color:#cbd5e1; font-size: 13px;">Please change your password immediately after your first sign in via the Account tab.</p>
    <div class="footer">&copy; %d Podcast Engine. All rights reserved.</div>
  </div>
</body>
</html>
`, name, toEmail, tempPassword, loginURL, time.Now().Year())

	text := fmt.Sprintf("Welcome to Podcast Engine, %s!\n\nEmail: %s\nTemporary Password: %s\n\nLogin at: %s\nPlease change your password upon logging in.", name, toEmail, tempPassword, loginURL)
	return s.Send(ctx, toEmail, subject, html, text)
}

// SendFeedbackNotification emails bug reports and feature requests to the product owner.
func (s *Service) SendFeedbackNotification(ctx context.Context, toEmail, kind, title, description, submitterName, submitterEmail, pageURL, source string) error {
	label := "Bug Report"
	badgeColor := "#ef4444"
	if kind == "feature_request" {
		label = "Feature Request"
		badgeColor = "#2563eb"
	}
	subject := fmt.Sprintf("[Podcast Engine %s] %s", label, title)
	eTitle := html.EscapeString(title)
	eDesc := strings.ReplaceAll(html.EscapeString(description), "\n", "<br>")
	eName := html.EscapeString(submitterName)
	eEmail := html.EscapeString(submitterEmail)
	ePage := html.EscapeString(pageURL)
	eSource := html.EscapeString(source)
	if eName == "" {
		eName = "Anonymous"
	}
	if eEmail == "" {
		eEmail = "Not provided"
	}
	if ePage == "" {
		ePage = "Not specified"
	}

	bodyHTML := fmt.Sprintf(`<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;background:#0b0f19;color:#f8fafc;padding:24px;margin:0;">
  <div style="max-width:600px;margin:0 auto;background:#111827;border:1px solid #1f2937;border-radius:12px;padding:28px;">
    <span style="display:inline-block;background:%s;color:#fff;font-size:12px;font-weight:700;padding:4px 10px;border-radius:999px;text-transform:uppercase;">%s</span>
    <h2 style="margin:14px 0 8px;color:#f8fafc;font-size:20px;">%s</h2>
    <div style="background:#1e293b;border:1px solid #334155;border-radius:8px;padding:14px 16px;margin:14px 0;color:#e2e8f0;font-size:14px;line-height:1.6;">%s</div>
    <table style="width:100%%;border-collapse:collapse;font-size:13px;color:#cbd5e1;margin-top:14px;">
      <tr><td style="padding:5px 0;color:#94a3b8;width:130px;">From</td><td>%s (%s)</td></tr>
      <tr><td style="padding:5px 0;color:#94a3b8;">Source</td><td>%s</td></tr>
      <tr><td style="padding:5px 0;color:#94a3b8;">Page URL</td><td>%s</td></tr>
      <tr><td style="padding:5px 0;color:#94a3b8;">Submitted At</td><td>%s</td></tr>
    </table>
  </div>
</body>
</html>`, badgeColor, label, eTitle, eDesc, eName, eEmail, eSource, ePage, time.Now().UTC().Format(time.RFC3339))

	text := fmt.Sprintf("[%s] %s\n\n%s\n\nFrom: %s (%s)\nSource: %s\nPage: %s\nTime: %s",
		label, title, description, submitterName, submitterEmail, source, pageURL, time.Now().UTC().Format(time.RFC3339))
	return s.Send(ctx, toEmail, subject, bodyHTML, text)
}

