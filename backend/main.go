package main

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"
	"strings"
	"sync"
	"time"

	"github.com/joho/godotenv"
)

type Article struct {
	Title    string `json:"title"`
	Category string `json:"category"`
	Severity string `json:"severity"`
	Summary  string `json:"summary"`
	Affected string `json:"affected"`
	Action   string `json:"action"`
	Url      string `json:"url"`
}

type AnthropicRequest struct {
	Model     string    `json:"model"`
	MaxTokens int       `json:"max_tokens"`
	Messages  []Message `json:"messages"`
}

type Message struct {
	Role    string `json:"role"`
	Content string `json:"content"`
}

type AnthropicResponse struct {
	Content []ContentBlock `json:"content"`
}

type ContentBlock struct {
	Type string `json:"type"`
	Text string `json:"text"`
}

var (
	requestCounts = make(map[string]int)
	mu            sync.Mutex
)

func rateLimiter(ip string, limit int) bool {
	mu.Lock()
	defer mu.Unlock()

	requestCounts[ip]++
	return requestCounts[ip] <= limit
}

func resetCounts() {
	for {
		time.Sleep(1 * time.Minute)
		mu.Lock()
		requestCounts = make(map[string]int)
		mu.Unlock()
	}
}

var (
	cachedArticles []Article
	cacheTime      time.Time
	cacheDuration  = 10 * time.Minute
)

func enableCORS(w http.ResponseWriter) {
	w.Header().Set("Access-Control-Allow-Origin", "http://localhost:5173")
	w.Header().Set("Access-Control-Allow-Methods", "GET")
}

func callAnthropic() ([]Article, error) {
	prompt := `Search the web for 8 recent cybersecurity news stories.
	Respond with ONLY a JSON array, no explanation. Each object must have these exact fields:
	- title: concise headline
	- category: one of: Vulnerability, Breach, Malware, Ransomware, Patch, Nation-State, Regulation, General
	- severity: one of: Critical, High, Medium, Low, Info
	- summary: 2-3 sentence explanation of what happened and why it matters
	- affected: who or what is affected, e.g. "Windows users", "Healthcare sector"
	- action: one sentence recommended action, or "Monitor situation" if none needed
	- url: direct link to the original news article`

	reqBody := AnthropicRequest{
		Model:     "claude-opus-4-5",
		MaxTokens: 2048,
		Messages: []Message{
			{Role: "user", Content: prompt},
		},
	}

	bodyBytes, err := json.Marshal(reqBody)
	if err != nil {
		return nil, err
	}

	req, err := http.NewRequest("POST", "https://api.anthropic.com/v1/messages", bytes.NewBuffer(bodyBytes))
	if err != nil {
		return nil, err
	}

	apiKey := os.Getenv("ANTHROPIC_API_KEY")
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("x-api-key", apiKey)
	req.Header.Set("anthropic-version", "2023-06-01")

	client := &http.Client{}
	resp, err := client.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	respBytes, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, err
	}

	var anthropicResp AnthropicResponse
	err = json.Unmarshal(respBytes, &anthropicResp)
	if err != nil {
		return nil, err
	}

	rawText := anthropicResp.Content[0].Text
	rawText = strings.ReplaceAll(rawText, "```json", "")
	rawText = strings.ReplaceAll(rawText, "```", "")
	rawText = strings.TrimSpace(rawText)

	var articles []Article
	err = json.Unmarshal([]byte(rawText), &articles)
	if err != nil {
		return nil, err
	}

	return articles, nil
}

func handleNews(w http.ResponseWriter, r *http.Request) {
	enableCORS(w)

	ip := r.RemoteAddr
	if !rateLimiter(ip, 5) {
		http.Error(w, "Rate limit exceeded. Try again in a minute.", http.StatusTooManyRequests)
		return
	}

	mu.Lock()
	cacheValid := cachedArticles != nil && time.Since(cacheTime) < cacheDuration
	mu.Unlock()

	if cacheValid {
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(cachedArticles)
		return
	}

	articles, err := callAnthropic()
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	mu.Lock()
	cachedArticles = articles
	cacheTime = time.Now()
	mu.Unlock()

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(articles)
}

func main() {
	err := godotenv.Load()
	if err != nil {
		fmt.Println("Error loading .env file")
	}

	go resetCounts()

	http.HandleFunc("/news", handleNews)

	fmt.Println("CyberWatch server running on http://localhost:8080")
	http.ListenAndServe(":8080", nil)
}
