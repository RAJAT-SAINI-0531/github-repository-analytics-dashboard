import React from "react";
import { Link } from "react-router-dom";

function UserCard({ user }) {
  return (
    <div className="card p-3 shadow-sm" style={{ width: "200px" }}>
      <img
        src={user.avatar_url}
        className="card-img-top rounded"
        alt={user.login}
      />
      <div className="card-body">
        <h5 className="card-title">{user.login}</h5>

        <Link
          className="btn btn-primary btn-sm"
          to={`/user/${user.login}/repos`}
        >
          View Repos
        </Link>
      </div>
    </div>
  );
}

export default UserCard;
