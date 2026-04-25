import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getPortfolio } from '../services/api.js';
import UserProfileCard from '../components/portfolio/UserProfileCard.jsx';
import RepoList from '../components/portfolio/RepoList.jsx';
import StatsDashboard from '../components/portfolio/StatsDashboard.jsx';
import Loader from '../components/ui/Loader.jsx';
import ErrorMessage from '../components/ui/ErrorMessage.jsx';
import { downloadFile } from '../utils/index.js';

const Portfolio = () => {
  const { username } = useParams();
  const [portfolio, setPortfolio] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!username) return;
    setLoading(true);
    setError(null);

    getPortfolio(username)
      .then((res) => setPortfolio(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [username]);

  const handleDownload = () => {
    if (portfolio?.generatedHtml) {
      downloadFile(portfolio.generatedHtml, `${username}-portfolio.html`);
    }
  };

  if (loading) return <Loader label={`Loading @${username}'s portfolio…`} />;

  if (error) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 animate-fade-in">
        <ErrorMessage
          message={error}
          onRetry={() => window.location.reload()}
        />
        <div className="text-center mt-6">
          <Link to="/generate" className="btn-secondary text-sm">
            ← Generate a portfolio
          </Link>
        </div>
      </div>
    );
  }

  if (!portfolio) return null;

  const user = portfolio.userId || {};
  const repos = portfolio.projects || [];

  // Merge user data from populated userId
  const normalizedUser = {
    username,
    name: user.name,
    avatar: user.avatar,
    bio: portfolio.customBio || user.bio,
    location: user.location,
    company: user.company,
    blog: user.blog,
    publicRepos: user.publicRepos,
    followers: user.followers,
    following: user.following,
    githubUrl: user.githubUrl,
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 animate-fade-in">
      {/* Header bar */}
      <div className="flex items-center justify-between mb-8 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gh-text">
            {normalizedUser.name || username}'s Portfolio
          </h1>
          <p className="text-gh-muted text-sm font-mono mt-0.5">
            Theme: <span className="text-gh-primary">{portfolio.selectedTheme}</span>
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Link to="/generate" className="btn-secondary text-sm">
            ← Generate Yours
          </Link>
          {portfolio.generatedHtml && (
            <button onClick={handleDownload} className="btn-primary text-sm">
              ⬇ Download HTML
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-1 space-y-4">
          <UserProfileCard user={normalizedUser} />
          <StatsDashboard repos={repos} />

          {portfolio.skills?.length > 0 && (
            <div className="card">
              <h3 className="text-gh-primary font-semibold text-sm uppercase tracking-wider mb-3">
                Tech Stack
              </h3>
              <div className="flex flex-wrap gap-2">
                {portfolio.skills.map((skill) => (
                  <span
                    key={skill}
                    className="text-xs px-3 py-1 rounded-full bg-gh-bg border border-gh-border text-gh-muted"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-2 space-y-5">
          <RepoList repos={repos} loading={false} />

          {portfolio.generatedHtml && (
            <div className="card">
              <h3 className="text-gh-primary font-semibold text-sm uppercase tracking-wider mb-3">
                Full Portfolio Preview
              </h3>
              <div className="rounded-lg overflow-hidden border border-gh-border">
                <div className="flex items-center gap-1.5 px-3 py-2 bg-gh-bg border-b border-gh-border">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500/70" />
                  <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/70" />
                  <span className="w-2.5 h-2.5 rounded-full bg-green-500/70" />
                  <span className="ml-2 text-gh-muted text-xs font-mono">
                    portfolio/{username}
                  </span>
                </div>
                <iframe
                  srcDoc={portfolio.generatedHtml}
                  title={`${username} portfolio`}
                  className="w-full h-[550px]"
                  sandbox="allow-same-origin"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Portfolio;
