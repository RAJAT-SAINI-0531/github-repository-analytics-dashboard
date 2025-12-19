import React, { useState, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import api from '../api/githubApi';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

function CommitChart({ username, reponame }) {
  const [chartData, setChartData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCommitActivity = async () => {
      setLoading(true);
      setError("");
      
      try {
        const response = await api.get(`/commits/${username}/${reponame}`);
        
        if (response.data.status === "processing") {
          setError("GitHub is still processing commit statistics. Please try again in a few minutes.");
          setLoading(false);
          return;
        }

        // Process the commit activity data
        const weeklyData = response.data;
        
        if (!Array.isArray(weeklyData) || weeklyData.length === 0) {
          setError("No commit activity data available for this repository.");
          setLoading(false);
          return;
        }

        // Create labels for the last 52 weeks
        const labels = weeklyData.map((week, index) => {
          const date = new Date(week.week * 1000);
          return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        });

        // Extract commit totals for each week
        const commitCounts = weeklyData.map(week => week.total);

        const data = {
          labels,
          datasets: [
            {
              label: 'Commits per Week',
              data: commitCounts,
              borderColor: 'rgb(75, 192, 192)',
              backgroundColor: 'rgba(75, 192, 192, 0.2)',
              borderWidth: 2,
              fill: true,
              tension: 0.1,
            },
          ],
        };

        setChartData(data);
      } catch (err) {
        if (err.response?.status === 429) {
          setError("GitHub rate limit reached. Try again later.");
        } else {
          setError("Failed to fetch commit activity data.");
        }
      }
      
      setLoading(false);
    };

    if (username && reponame) {
      fetchCommitActivity();
    }
  }, [username, reponame]);

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Commit Activity (Last 52 Weeks)',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'Number of Commits'
        }
      },
      x: {
        title: {
          display: true,
          text: 'Week'
        }
      }
    },
  };

  if (loading) {
    return (
      <div className="card">
        <div className="card-body text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-2">Loading commit activity...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card">
        <div className="card-body">
          <h5 className="card-title">Commit Activity</h5>
          <div className="alert alert-warning" role="alert">
            {error}
          </div>
        </div>
      </div>
    );
  }

  if (!chartData) {
    return null;
  }

  return (
    <div className="card">
      <div className="card-body">
        <h5 className="card-title">Commit Activity</h5>
        <div style={{ height: '400px' }}>
          <Line data={chartData} options={options} />
        </div>
      </div>
    </div>
  );
}

export default CommitChart;