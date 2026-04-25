import React from 'react';
import RepoCard from './RepoCard.jsx';
import { SkeletonRepoCard } from '../ui/SkeletonCard.jsx';

const RepoList = ({ repos, loading }) => {
  if (loading) {
    return (
      <div>
        <h3 className="text-gh-primary font-semibold text-sm mb-3 uppercase tracking-wider">
          Top Projects
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonRepoCard key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (!repos || repos.length === 0) {
    return (
      <div className="card text-center py-10 text-gh-muted">
        <p className="text-2xl mb-2">📭</p>
        <p className="text-sm">No public repositories found.</p>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <h3 className="text-gh-primary font-semibold text-sm mb-3 uppercase tracking-wider">
        Top Projects
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {repos.map((repo) => (
          <RepoCard key={repo.repoId || repo._id} repo={repo} />
        ))}
      </div>
    </div>
  );
};

export default RepoList;
