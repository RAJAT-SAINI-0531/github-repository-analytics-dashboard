import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../api/githubApi";
import CommitChart from "../components/CommitChart";

function RepoDetailPage() {
  const { username, reponame } = useParams();
  const [repoData, setRepoData] = useState(null);
  const [contributors, setContributors] = useState([]);
  const [issues, setIssues] = useState([]);
  const [commits, setCommits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchRepoDetails = async () => {
      setLoading(true);
      setError("");
      
      try {
        // Fetch repo details and README
        const repoResponse = await api.get(`/repo/${username}/${reponame}`);
        setRepoData(repoResponse.data);

        // Fetch contributors
        try {
          const contributorsResponse = await api.get(`/contributors/${username}/${reponame}`);
          setContributors(contributorsResponse.data.slice(0, 5)); // Show top 5
        } catch (err) {
          console.log("Contributors fetch failed:", err.message);
        }

        // Fetch issues
        try {
          const issuesResponse = await api.get(`/issues/${username}/${reponame}`);
          setIssues(issuesResponse.data.slice(0, 5)); // Show recent 5
        } catch (err) {
          console.log("Issues fetch failed:", err.message);
        }

        // Fetch recent commits
        try {
          const commitsResponse = await api.get(`/recent-commits/${username}/${reponame}`);
          setCommits(commitsResponse.data.slice(0, 5)); // Show recent 5
        } catch (err) {
          console.log("Commits fetch failed:", err.message);
        }

      } catch (err) {
        if (err.response?.status === 429) {
          setError("GitHub rate limit reached. Try again later.");
        } else if (err.response?.status === 404) {
          setError(`Repository '${username}/${reponame}' not found.`);
        } else {
          setError("Failed to fetch repository details.");
        }
      }
      
      setLoading(false);
    };

    if (username && reponame) {
      fetchRepoDetails();
    }
  }, [username, reponame]);

  if (loading) {
    return (
      <div className="container py-4">
        <div className="d-flex justify-content-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container py-4">
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
        <Link to={`/user/${username}/repos`} className="btn btn-primary">
          ← Back to Repositories
        </Link>
      </div>
    );
  }

  if (!repoData) {
    return null;
  }

  const { repo, readme } = repoData;

  return (
    <div className="container py-4">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="mb-1">{repo.name}</h1>
          <p className="text-muted mb-0">
            <Link to={`/user/${username}/repos`} className="text-decoration-none">
              {username}
            </Link> / {repo.name}
          </p>
        </div>
        <div>
          <Link to={`/user/${username}/repos`} className="btn btn-outline-primary me-2">
            ← Back to Repos
          </Link>
          <a 
            href={repo.html_url} 
            target="_blank" 
            rel="noopener noreferrer"
            className="btn btn-primary"
          >
            View on GitHub ↗
          </a>
        </div>
      </div>

      {/* Repository Stats */}
      <div className="row mb-4">
        <div className="col-md-8">
          <div className="card">
            <div className="card-body">
              <h5 className="card-title">About</h5>
              <p className="card-text">{repo.description || "No description available"}</p>
              
              <div className="d-flex flex-wrap gap-3 mb-3">
                <span><strong>Language:</strong> {repo.language || "Not specified"}</span>
                <span><strong>⭐ Stars:</strong> {repo.stargazers_count}</span>
                <span><strong>🍴 Forks:</strong> {repo.forks_count}</span>
                <span><strong>👁️ Watchers:</strong> {repo.watchers_count}</span>
              </div>

              <div className="d-flex flex-wrap gap-3">
                <span><strong>Size:</strong> {repo.size} KB</span>
                <span><strong>Created:</strong> {new Date(repo.created_at).toLocaleDateString()}</span>
                <span><strong>Updated:</strong> {new Date(repo.updated_at).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card">
            <div className="card-body">
              <h5 className="card-title">Quick Stats</h5>
              <ul className="list-unstyled">
                <li><strong>Open Issues:</strong> {repo.open_issues_count}</li>
                <li><strong>Default Branch:</strong> {repo.default_branch}</li>
                {repo.license && (
                  <li><strong>License:</strong> {repo.license.name}</li>
                )}
                {repo.homepage && (
                  <li>
                    <strong>Website:</strong> 
                    <a href={repo.homepage} target="_blank" rel="noopener noreferrer" className="ms-1">
                      Link ↗
                    </a>
                  </li>
                )}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* README */}
      {readme && (
        <div className="row mb-4">
          <div className="col-12">
            <div className="card">
              <div className="card-body">
                <h5 className="card-title">README</h5>
                <pre className="bg-light p-3 rounded" style={{ whiteSpace: 'pre-wrap', maxHeight: '400px', overflow: 'auto' }}>
                  {readme}
                </pre>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Commit Activity Chart */}
      <div className="row mb-4">
        <div className="col-12">
          <CommitChart username={username} reponame={reponame} />
        </div>
      </div>

      {/* Additional Info Tabs */}
      <div className="row">
        {/* Contributors */}
        {contributors.length > 0 && (
          <div className="col-md-4 mb-4">
            <div className="card">
              <div className="card-body">
                <h5 className="card-title">Top Contributors</h5>
                {contributors.map((contributor) => (
                  <div key={contributor.login} className="d-flex align-items-center mb-2">
                    <img 
                      src={contributor.avatar_url} 
                      alt={contributor.login}
                      width="30" 
                      height="30" 
                      className="rounded-circle me-2"
                    />
                    <div>
                      <small className="d-block">{contributor.login}</small>
                      <small className="text-muted">{contributor.contributions} contributions</small>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Recent Issues */}
        {issues.length > 0 && (
          <div className="col-md-4 mb-4">
            <div className="card">
              <div className="card-body">
                <h5 className="card-title">Recent Issues</h5>
                {issues.map((issue) => (
                  <div key={issue.id} className="mb-3">
                    <h6 className="mb-1">
                      <a href={issue.url} target="_blank" rel="noopener noreferrer" className="text-decoration-none">
                        #{issue.number} {issue.title}
                      </a>
                    </h6>
                    <small className="text-muted">
                      by {issue.user?.login} • {new Date(issue.created_at).toLocaleDateString()}
                    </small>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Recent Commits */}
        {commits.length > 0 && (
          <div className="col-md-4 mb-4">
            <div className="card">
              <div className="card-body">
                <h5 className="card-title">Recent Commits</h5>
                {commits.map((commit) => (
                  <div key={commit.sha} className="mb-3">
                    <h6 className="mb-1">
                      <a href={commit.url} target="_blank" rel="noopener noreferrer" className="text-decoration-none">
                        {commit.message?.substring(0, 50)}...
                      </a>
                    </h6>
                    <small className="text-muted">
                      by {commit.author?.name} • {new Date(commit.date).toLocaleDateString()}
                    </small>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default RepoDetailPage;
