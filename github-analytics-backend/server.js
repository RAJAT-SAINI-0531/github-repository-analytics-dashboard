// server.js
const express = require('express');
const cors = require('cors');

const githubRouter = require('./routes/github');

const app = express();

app.use(cors());          // allow frontend access
app.use(express.json());  // allow POST json



// ------------------------------------------------------------
// GLOBAL AXIOS RESPONSE INTERCEPTOR
// Handles GitHub Rate Limit Errors (403)
// ------------------------------------------------------------
const axios = require("axios");

axios.interceptors.response.use(
    function (response) {
        // Success → pass response forward
        return response;
    },
    function (error) {

        // If GitHub rate limit exceeded
        if (error.response && error.response.status === 403) {

            // GitHub sends UNIX timestamp when limit resets
            const resetTime = error.response.headers["x-ratelimit-reset"];

            return Promise.reject({
                rateLimit: true,
                message: "GitHub API rate limit exceeded",
                resetAt: resetTime
            });
        }

        // Other errors → pass normally
        return Promise.reject(error);
    }
);




// all GitHub routes start with: /api/github/
app.use("/api/github", githubRouter);

const PORT = 5000;
app.listen(PORT, () => {
    console.log(`🚀 Backend running on http://localhost:${PORT}`);
});
