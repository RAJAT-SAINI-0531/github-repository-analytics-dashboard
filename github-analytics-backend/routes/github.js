// routes/github.js

// 1. Importing express so we can use a Router.
// Why?: Express Router helps us keep our code clean & modular.
const express = require('express');

// 2. Import axios to make HTTP requests.
// Why axios?: cleaner syntax, automatic JSON parsing,
// easy to add headers later (GitHub tokens).
const axios = require('axios');

// 3. Create a router object.
// Why?: All GitHub-related routes will be grouped here.
const router = express.Router();


// ------------------------------------------------------------
// ROUTE 1: Search GitHub Users
// Example: GET /api/github/search?query=rajat
// ------------------------------------------------------------
router.get('/search', async (req, res) => {

    // 4. Extract "query" from URL.
    // req.query → URL query parameters (?query=someuser)
    const query = req.query.query;

    // 5. If the user didn’t provide any search text.
    if (!query) {
        return res.status(400).json({ error: 'Query is required' });
    }

    try {
        // 6. Send request to GitHub Search API
        // Why using axios.get?
        // - auto JSON parsing
        // - simpler than fetch in Node
        // - supports interceptors later (rate limit)
        const response = await axios.get(
            `https://api.github.com/search/users?q=${query}`
        );

        // 7. Send GitHub response back to frontend.
        // Why res.json()?: automatically sets content-type as JSON.
        res.json(response.data);

    } catch (err) {
        // 🔥 RATE LIMIT HANDLING
        if (err.rateLimit) {
            return res.status(429).json({
                error: err.message,
                resetAt: err.resetAt
            });
        }
        // 8. Catch any error (e.g., GitHub rate-limited us)
        console.error('❌ GitHub user search error:', err.message);

        // 9. Return a clean JSON error message to frontend.
        res.status(500).json({ error: 'GitHub API failed' });
    }
});


// ------------------------------------------------------------
// ROUTE 2: Get Repositories of a User
// Example: GET /api/github/repos/rajat
// ------------------------------------------------------------
router.get('/repos/:username', async (req, res) => {

    // 10. Extract username from URL path (params)
    // /repos/:username → req.params.username
    const username = req.params.username;

    try {
        // 11. Fetch repos of user
        // per_page=100 → get max repos returned by GitHub
        const response = await axios.get(
            `https://api.github.com/users/${username}/repos?per_page=100`
        );

        // 12. Send repo list to frontend
        res.json(response.data);

    } catch (err) {
        // 🔥 RATE LIMIT HANDLING
        if (err.rateLimit) {
            return res.status(429).json({
                error: err.message,
                resetAt: err.resetAt
            });
        }
        console.error('❌ GitHub repo fetch error:', err.message);
        res.status(500).json({ error: 'Failed to fetch repositories' });
    }
});



// ------------------------------------------------------------
// ROUTE 3: Get Repo Details (metadata + README)
// Example: GET /api/github/repo/rajat/my-repo
// ------------------------------------------------------------
router.get('/repo/:username/:reponame', async (req, res) => {

    const { username, reponame } = req.params;

    try {
        // 1️⃣ Fetch repo metadata
        const repoInfo = await axios.get(
            `https://api.github.com/repos/${username}/${reponame}`
        );

        // 2️⃣ Fetch README (raw markdown)
        const readme = await axios.get(
            `https://api.github.com/repos/${username}/${reponame}/readme`,
            {
                headers: {
                    Accept: "application/vnd.github.v3.raw"
                }
            }
        );

        // 3️⃣ Combine both in one JSON response
        res.json({
            repo: repoInfo.data,
            readme: readme.data
        });

    } catch (err) {
        // 🔥 RATE LIMIT HANDLING
        if (err.rateLimit) {
            return res.status(429).json({
                error: err.message,
                resetAt: err.resetAt
            });
        }
        console.error("❌ Repo Detail Error:", err.message);
        res.status(500).json({ error: "Failed to fetch repo details" });
    }
});




// ------------------------------------------------------------
// ROUTE 4: Commit Activity (52 weeks)
// Example: GET /api/github/commits/rajat/my-repo
// ------------------------------------------------------------
router.get('/commits/:username/:reponame', async (req, res) => {

    const { username, reponame } = req.params;

    try {
        const response = await axios.get(
            `https://api.github.com/repos/${username}/${reponame}/stats/commit_activity`
        );

        // GitHub may return 202 (processing)
        if (!Array.isArray(response.data)) {
            return res.json({ status: "processing", data: [] });
        }

        res.json(response.data);

    } catch (err) {
        // 🔥 RATE LIMIT HANDLING
        if (err.rateLimit) {
            return res.status(429).json({
                error: err.message,
                resetAt: err.resetAt
            });
        }
        console.error("❌ Commit History Error:", err.message);
        res.status(500).json({ error: "Failed to fetch commit history" });
    }
});


// -----------------------------------------------------------------------------
// ROUTE 5: Get Contributors List for a Repository
// Example: GET /api/github/contributors/rajat/myrepo
// -----------------------------------------------------------------------------
router.get('/contributors/:username/:reponame', async (req, res) => {

    const { username, reponame } = req.params;

    try {
        const response = await axios.get(
            `https://api.github.com/repos/${username}/${reponame}/contributors?per_page=100`
        );

        // GitHub sends too many unnecessary fields; we only pick what we need
        const contributors = response.data.map(person => ({
            login: person.login,
            avatar_url: person.avatar_url,
            html_url: person.html_url,
            contributions: person.contributions
        }));

        res.json(contributors);

    } catch (err) {
        // 🔥 RATE LIMIT HANDLING
        if (err.rateLimit) {
            return res.status(429).json({
                error: err.message,
                resetAt: err.resetAt
            });
        }
        console.error("❌ Contributors Fetch Error:", err.message);
        res.status(500).json({ error: "Failed to fetch contributors" });
    }
});




// -----------------------------------------------------------------------------
// ROUTE 6: Get Open Issues for a Repository
// Example: GET /api/github/issues/rajat/myrepo
// -----------------------------------------------------------------------------
router.get('/issues/:username/:reponame', async (req, res) => {

    const { username, reponame } = req.params;

    try {
        const response = await axios.get(
            `https://api.github.com/repos/${username}/${reponame}/issues?per_page=100`
        );

        // GitHub returns MANY fields; we extract useful ones
        const issues = response.data.map(issue => ({
            id: issue.id,
            number: issue.number,
            title: issue.title,
            body: issue.body?.substring(0, 200) + "...", // shorten long descriptions
            state: issue.state,
            url: issue.html_url,
            created_at: issue.created_at,
            user: {
                login: issue.user?.login,
                avatar_url: issue.user?.avatar_url,
                html_url: issue.user?.html_url
            }
        }));

        res.json(issues);

    } catch (err) {
        // 🔥 RATE LIMIT HANDLING
        if (err.rateLimit) {
            return res.status(429).json({
                error: err.message,
                resetAt: err.resetAt
            });
        }
        console.error("❌ Issues Fetch Error:", err.message);
        res.status(500).json({ error: "Failed to fetch issues" });
    }
});




// -----------------------------------------------------------------------------
// ROUTE 7: Get Recent Commits for a Repository
// Example: GET /api/github/recent-commits/rajat/myrepo
// -----------------------------------------------------------------------------
router.get('/recent-commits/:username/:reponame', async (req, res) => {

    const { username, reponame } = req.params;

    try {
        const response = await axios.get(
            `https://api.github.com/repos/${username}/${reponame}/commits?per_page=30`
        );

        // Clean & simplify the commit data
        const commits = response.data.map(commit => ({
            sha: commit.sha,
            message: commit.commit?.message,
            date: commit.commit?.author?.date,
            url: commit.html_url,
            author: {
                name: commit.commit?.author?.name,
                email: commit.commit?.author?.email,
                avatar_url: commit.author?.avatar_url,
                html_url: commit.author?.html_url
            }
        }));

        res.json(commits);

    } catch (err) {
        // 🔥 RATE LIMIT HANDLING
        if (err.rateLimit) {
            return res.status(429).json({
                error: err.message,
                resetAt: err.resetAt
            });
        }
        console.error("❌ Recent Commits Fetch Error:", err.message);
        res.status(500).json({ error: "Failed to fetch recent commits" });
    }
});






// ------------------------------------------------------------
// Export router so that server.js can use it.
// ------------------------------------------------------------
module.exports = router;
