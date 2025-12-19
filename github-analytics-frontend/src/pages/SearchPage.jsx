import React, { useState } from "react";
import api from "../api/githubApi";
import UserCard from "../components/UserCard";
import RateLimitMessage from "../components/RateLimitMessage";

function SearchPage() {
  const [query, setQuery] = useState("");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [rateLimitInfo, setRateLimitInfo] = useState(null);

  const searchUsers = async () => {
    if (!query.trim()) return;

    setLoading(true);
    setError("");
    setUsers([]);
    setRateLimitInfo(null);

    try {
      const res = await api.get(`/search?query=${query}`);
      setUsers(res.data.items || []);
    } catch (err) {
      if (err.response?.status === 429) {
        const resetAt = err.response.headers['x-ratelimit-reset'];
        setRateLimitInfo({ resetAt });
        setError("GitHub rate limit reached. Try again later.");
      } else {
        setError("Something went wrong.");
      }
    }

    setLoading(false);
  };

  return (
    <div className="container py-4">
      <div className="row align-items-center mb-4">
        <div className="col-md-8">
          <h1>GitHub Analytics Dashboard</h1>
          <p className="text-muted">Search for GitHub users</p>

          <div className="input-group mb-4" style={{ maxWidth: "400px" }}>
            <input
              type="text"
              className="form-control"
              placeholder="Search GitHub username..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button className="btn btn-dark" onClick={searchUsers}>
              Search
            </button>
          </div>
        </div>
        
        <div className="col-md-4 text-center">
          <img 
            src="/github-copilot.svg" 
            alt="GitHub Copilot" 
            style={{ 
              width: "200px", 
              height: "200px", 
              opacity: 0.8,
              paddingLeft: "20px"
            }} 
          />
        </div>
      </div>

      {rateLimitInfo && (
        <RateLimitMessage 
          resetAt={rateLimitInfo.resetAt} 
          onRetry={() => searchUsers()}
        />
      )}
      {error && !rateLimitInfo && <p className="text-danger">{error}</p>}
      {loading && <p>Loading...</p>}

      <div className="d-flex flex-wrap gap-3">
        {users.map((u) => (
          <UserCard key={u.id} user={u} />
        ))}
      </div>
    </div>
  );
}

export default SearchPage;
