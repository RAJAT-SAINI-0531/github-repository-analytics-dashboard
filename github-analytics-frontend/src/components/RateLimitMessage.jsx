import React, { useState, useEffect } from 'react';

function RateLimitMessage({ resetAt, onRetry }) {
  const [timeLeft, setTimeLeft] = useState('');
  const [canRetry, setCanRetry] = useState(false);

  useEffect(() => {
    if (!resetAt) return;

    const updateTimer = () => {
      const now = Math.floor(Date.now() / 1000);
      const reset = parseInt(resetAt);
      const diff = reset - now;

      if (diff <= 0) {
        setTimeLeft('');
        setCanRetry(true);
        return;
      }

      const minutes = Math.floor(diff / 60);
      const seconds = diff % 60;
      setTimeLeft(`${minutes}m ${seconds}s`);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [resetAt]);

  return (
    <div className="alert alert-warning d-flex align-items-center justify-content-between" role="alert">
      <div>
        <strong>⚠️ GitHub Rate Limit Exceeded</strong>
        <p className="mb-0 mt-1">
          {timeLeft ? 
            `API limit will reset in: ${timeLeft}` : 
            "You can try making requests again now!"
          }
        </p>
      </div>
      {canRetry && onRetry && (
        <button 
          className="btn btn-primary"
          onClick={onRetry}
        >
          Try Again
        </button>
      )}
    </div>
  );
}

export default RateLimitMessage;