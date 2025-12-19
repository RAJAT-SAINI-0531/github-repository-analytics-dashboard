import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../api/githubApi";

function RepoListPage() {
  const { username } = useParams();
  const [repos, setRepos] = useState([]);
  const [filteredRepos, setFilteredRepos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [sortOrder, setSortOrder] = useState("asc");
  const [searchFilter, setSearchFilter] = useState("");

  useEffect(() => {
    const fetchRepos = async () => {
      setLoading(true);
      setError("");
      
      try {
        const response = await api.get(`/repos/${username}`);
        setRepos(response.data);
        setFilteredRepos(response.data);
      } catch (err) {
        if (err.response?.status === 429) {
          setError("GitHub rate limit reached. Try again later.");
        } else if (err.response?.status === 404) {
          setError(`User '${username}' not found.`);
        } else {
          setError("Failed to fetch repositories.");
        }
      }
      
      setLoading(false);
    };

    if (username) {
      fetchRepos();
    }
  }, [username]);

  // Sorting and filtering logic
  useEffect(() => {
    let filtered = repos.filter(repo => 
      repo.name.toLowerCase().includes(searchFilter.toLowerCase())
    );

    const sorted = filtered.sort((a, b) => {
      let aValue, bValue;
      
      switch (sortBy) {
        case "name":
          aValue = a.name.toLowerCase();
          bValue = b.name.toLowerCase();
          break;
        case "stars":
          aValue = a.stargazers_count;
          bValue = b.stargazers_count;
          break;
        case "forks":
          aValue = a.forks_count;
          bValue = b.forks_count;
          break;
        case "issues":
          aValue = a.open_issues_count;
          bValue = b.open_issues_count;
          break;
        default:
          aValue = a.name.toLowerCase();
          bValue = b.name.toLowerCase();
      }

      if (typeof aValue === 'string') {
        return sortOrder === "asc" ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
      } else {
        return sortOrder === "asc" ? aValue - bValue : bValue - aValue;
      }
    });

    setFilteredRepos(sorted);
  }, [repos, sortBy, sortOrder, searchFilter]);

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setSortOrder("asc");
    }
  };

  if (loading) {
    return (
      <div className="container py-4">
        <h2>Repositories of {username}</h2>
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
        <h2>Repositories of {username}</h2>
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
        <Link to="/" className="btn btn-primary">
          ← Back to Search
        </Link>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2>Repositories of {username}</h2>
          <p className="text-muted">{filteredRepos.length} of {repos.length} repositories</p>
        </div>
        <Link to="/" className="btn btn-outline-primary">
          ← Back to Search
        </Link>
      </div>

      {/* Search and Sort Controls */}
      <div className="row mb-4">
        <div className="col-md-6">
          <input
            type="text"
            className="form-control"
            placeholder="Search repositories..."
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
          />
        </div>
        <div className="col-md-6">
          <div className="d-flex gap-2">
            <button 
              className={`btn ${sortBy === 'name' ? 'btn-primary' : 'btn-outline-primary'} btn-sm`}
              onClick={() => handleSort('name')}
            >
              Name {sortBy === 'name' && (sortOrder === 'asc' ? '↑' : '↓')}
            </button>
            <button 
              className={`btn ${sortBy === 'stars' ? 'btn-primary' : 'btn-outline-primary'} btn-sm`}
              onClick={() => handleSort('stars')}
            >
              Stars {sortBy === 'stars' && (sortOrder === 'asc' ? '↑' : '↓')}
            </button>
            <button 
              className={`btn ${sortBy === 'forks' ? 'btn-primary' : 'btn-outline-primary'} btn-sm`}
              onClick={() => handleSort('forks')}
            >
              Forks {sortBy === 'forks' && (sortOrder === 'asc' ? '↑' : '↓')}
            </button>
            <button 
              className={`btn ${sortBy === 'issues' ? 'btn-primary' : 'btn-outline-primary'} btn-sm`}
              onClick={() => handleSort('issues')}
            >
              Issues {sortBy === 'issues' && (sortOrder === 'asc' ? '↑' : '↓')}
            </button>
          </div>
        </div>
      </div>

      {filteredRepos.length === 0 && repos.length > 0 ? (
        <div className="text-center py-5">
          <p className="text-muted">No repositories match your search.</p>
        </div>
      ) : filteredRepos.length === 0 ? (
        <div className="text-center py-5">
          <p className="text-muted">No public repositories found.</p>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover">
            <thead className="table-dark">
              <tr>
                <th>Repository</th>
                <th>Description</th>
                <th>Language</th>
                <th>⭐ Stars</th>
                <th>🍴 Forks</th>
                <th>📋 Issues</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredRepos.map((repo) => (
                <tr key={repo.id}>
                  <td>
                    <Link 
                      to={`/user/${username}/repo/${repo.name}`}
                      className="text-decoration-none fw-bold"
                    >
                      {repo.name}
                    </Link>
                  </td>
                  <td>
                    <small className="text-muted">
                      {repo.description ? 
                        (repo.description.length > 100 ? 
                          repo.description.substring(0, 100) + "..." : 
                          repo.description
                        ) : 
                        "No description"
                      }
                    </small>
                  </td>
                  <td>
                    {repo.language ? (
                      <span className="badge bg-secondary">{repo.language}</span>
                    ) : (
                      <span className="text-muted">-</span>
                    )}
                  </td>
                  <td>{repo.stargazers_count}</td>
                  <td>{repo.forks_count}</td>
                  <td>{repo.open_issues_count}</td>
                  <td>
                    <div className="d-flex gap-1">
                      <Link 
                        to={`/user/${username}/repo/${repo.name}`}
                        className="btn btn-primary btn-sm"
                      >
                        View
                      </Link>
                      <a 
                        href={repo.html_url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="btn btn-outline-secondary btn-sm"
                      >
                        GitHub
                      </a>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default RepoListPage;
