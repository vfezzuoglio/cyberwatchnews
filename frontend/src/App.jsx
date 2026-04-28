import { useState } from "react"

const SEVERITY_COLORS = {
  Critical: "#ff4444",
  High: "#ff6b35",
  Medium: "#ffaa44",
  Low: "#00cc88",
  Info: "#4488ff",
}

function ArticleCard({ article }) {

  const [expanded, setExpanded] = useState(false)
  const color = SEVERITY_COLORS[article.severity] || "#888"

  return (
    <div
      onClick={() => setExpanded(!expanded)}
      style={{
        border: `1px solid ${expanded ? color : "#1a2030"}`,
        borderLeft: `4px solid ${color}`,
        background: "#0d1117",
        padding: "16px 20px",
        marginBottom: "12px",
        borderRadius: "4px",
        cursor: "pointer",
      }}
    >
      <div style={{ display: "flex", gap: "10px", marginBottom: "8px" }}>
        <span style={{
          fontSize: "11px",
          padding: "2px 8px",
          border: `1px solid ${color}`,
          color: color,
          borderRadius: "3px",
        }}>
          {article.severity}
        </span>
        <span style={{ fontSize: "11px", color: "#556" }}>
          {article.category}
        </span>
        <span style={{ fontSize: "11px", color: "#334", marginLeft: "auto" }}>
          {expanded ? "▲" : "▼"}
        </span>
      </div>

      <p style={{ margin: 0, color: "#ddeeff", fontSize: "14px", fontWeight: 600 }}>
        {article.title}
      </p>

      {expanded && (
        <div style={{ marginTop: "12px", borderTop: "1px solid #1a2030", paddingTop: "12px" }}>
          <p style={{ margin: "0 0 12px 0", color: "#99aabb", fontSize: "13px", lineHeight: 1.6 }}>
            {article.summary}
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: "6px", marginBottom: "12px" }}>
            <p style={{ margin: 0, fontSize: "12px" }}>
              <span style={{ color: "#445" }}>AFFECTED: </span>
              <span style={{ color: "#99aabb" }}>{article.affected}</span>
            </p>
            <p style={{ margin: 0, fontSize: "12px" }}>
              <span style={{ color: "#445" }}>ACTION: </span>
              <span style={{ color: "#00cc88" }}>→ {article.action}</span>
            </p>
          </div>

          <a
            href={article.url}
            target="_blank"
            rel="noreferrer"
            onClick={(e) => e.stopPropagation()}
            style={{
              display: "inline-block",
              fontSize: "11px",
              padding: "4px 12px",
              border: `1px solid ${color}`,
              color: color,
              textDecoration: "none",
              letterSpacing: "1px",
            }}
          >
            READ SOURCE →
          </a>
        </div>
      )}
    </div>
  )
}

function App() {
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(false)
  const [filter, setFilter] = useState("All")
  const [error, setError] = useState(null)

const fetchNews = async () => {
  setLoading(true)
  setError(null)

  try {
    const response = await fetch("http://localhost:8080/news")

    if (response.status === 429) {
      setError("Rate limit exceeded. Please wait a minute before trying again.")
      setLoading(false)
      return
    }

    if (!response.ok) {
      setError("Something went wrong fetching the news. Try again.")
      setLoading(false)
      return
    }

    const data = await response.json()
    setArticles(data)
  } catch (err) {
    setError("Could not reach the server. Make sure the backend is running.")
  }

  setLoading(false)
}

  return (
    <div style={{
      minHeight: "100vh",
      background: "#080b0f",
      color: "#c8d8e8",
      fontFamily: "monospace",
      padding: "40px 20px",
    }}>
      <div style={{ maxWidth: "700px", margin: "0 auto" }}>
        <h1 style={{ color: "#e8f4ff", marginBottom: "4px" }}>
          CYBER<span style={{ color: "#00cc88" }}>WATCH</span>
        </h1>
        <p style={{ color: "#445", marginBottom: "24px", fontSize: "13px" }}>
          AI-powered cybersecurity news curator
        </p>

        <button
          onClick={fetchNews}
          disabled={loading}
          style={{
            background: "transparent",
            border: "1px solid #00cc88",
            color: "#00cc88",
            padding: "10px 24px",
            fontFamily: "monospace",
            fontSize: "13px",
            cursor: loading ? "not-allowed" : "pointer",
            marginBottom: "32px",
            opacity: loading ? 0.5 : 1,
          }}
        >
          {loading ? "Scanning feeds..." : "⟳ Fetch Latest Intel"}
        </button>
        {error && (
        <div style={{
          border: "1px solid #ff4444",
          background: "#ff000011",
          color: "#ff6666",
          padding: "10px 16px",
          marginBottom: "20px",
          fontSize: "13px",
        }}>
          ✗ {error}
        </div>
      )}

      {articles.length > 0 && (
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "20px" }}>
          {["All", "Critical", "High", "Medium", "Low"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                background: filter === f ? "#ffffff11" : "transparent",
                border: `1px solid ${filter === f ? "#00cc88" : "#222"}`,
                color: filter === f ? "#00cc88" : "#445",
                padding: "4px 12px",
                fontFamily: "monospace",
                fontSize: "11px",
                letterSpacing: "1px",
                cursor: "pointer",
              }}
            >
              {f}
            </button>
          ))}
        </div>
      )}

      {articles
        .filter(a => filter === "All" || a.severity === filter)
        .map((article, index) => (
          <ArticleCard key={index} article={article} />
        ))
      }
      </div>
    </div>
  )
}

export default App