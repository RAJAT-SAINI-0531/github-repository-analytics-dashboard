// src/App.jsx
import React from 'react';
import { Routes, Route, Link } from 'react-router-dom';

import SearchPage from './pages/SearchPage';
import RepoListPage from './pages/RepoListPage';
import RepoDetailPage from './pages/RepoDetailPage';

function App() {
  return (
    <>
      {/* Navbar */}
      <nav className="navbar navbar-dark bg-dark px-3">
        <Link className="navbar-brand" to="/">GitHub Analytics</Link>
      </nav>

      <Routes>
        <Route path="/" element={<SearchPage />} />
        <Route path="/user/:username/repos" element={<RepoListPage />} />
        <Route
          path="/user/:username/repo/:reponame"
          element={<RepoDetailPage />}
        />
      </Routes>
    </>
  );
}

export default App;
