const githubService = require('../services/githubService');
const User = require('../models/User');
const Repo = require('../models/Repo');

const getUserRepos = async (req, res, next) => {
  try {
    const { username } = req.params;

    if (!username || username.trim().length === 0) {
      return res.status(400).json({ success: false, message: 'Username is required', data: null });
    }

    const sanitizedUsername = username.trim().toLowerCase();

    // Check if we have fresh repo data in DB
    const existingRepos = await Repo.find({ ownerUsername: sanitizedUsername });
    const areReposFresh =
      existingRepos.length > 0 &&
      Date.now() - new Date(existingRepos[0].fetchedAt).getTime() < 10 * 60 * 1000;

    if (areReposFresh) {
      return res.json({ success: true, message: 'Repos fetched from cache', data: existingRepos });
    }

    // Find or create user reference
    let user = await User.findOne({ username: sanitizedUsername });
    if (!user) {
      const userData = await githubService.fetchUserProfile(sanitizedUsername);
      user = await User.findOneAndUpdate(
        { username: sanitizedUsername },
        { ...userData, fetchedAt: new Date() },
        { upsert: true, new: true }
      );
    }

    const rawRepos = await githubService.fetchUserRepos(sanitizedUsername);
    const top6 = githubService.filterTopRepos(rawRepos);

    // Upsert each repo
    const savedRepos = await Promise.all(
      top6.map((repo) =>
        Repo.findOneAndUpdate(
          { repoId: repo.repoId },
          { ...repo, ownerId: user._id, fetchedAt: new Date() },
          { upsert: true, new: true }
        )
      )
    );

    res.json({ success: true, message: 'Repos fetched successfully', data: savedRepos });
  } catch (error) {
    next(error);
  }
};

module.exports = { getUserRepos };
