import bcrypt from 'bcryptjs';
import UserModel, { USER_TYPES } from '../models/User.js';

const publicUser = (user) => ({
  id: user._id,
  username: user.username,
  firstName: user.firstName,
  lastName: user.lastName,
  type: user.type,
  createdAt: user.createdAt,
});

export default {
  onCreateUser: async (req, res) => {
    try {
      const { username, password, firstName, lastName, type = USER_TYPES.PLAYER } = req.body || {};
      if (
        typeof username !== 'string' || username.trim().length < 3 ||
        typeof password !== 'string' || password.length < 8 ||
        typeof firstName !== 'string' || typeof lastName !== 'string' ||
        !Object.values(USER_TYPES).includes(type)
      ) {
        return res.status(400).json({
          success: false,
          message: 'Provide a username (at least 3 characters), password (at least 8 characters), first name, last name and valid user type.',
        });
      }

      const existing = await UserModel.exists({ username: username.trim() });
      if (existing) return res.status(409).json({ success: false, message: 'Username is already taken.' });

      const passwordHash = await bcrypt.hash(password, 12);
      const user = await UserModel.createUser({
        username: username.trim(), password: passwordHash,
        firstName: firstName.trim(), lastName: lastName.trim(), type,
      });
      return res.status(201).json({ success: true, user: publicUser(user) });
    } catch (error) {
      if (error.code === 11000) return res.status(409).json({ success: false, message: 'Username is already taken.' });
      console.error('Registration error:', error.message);
      return res.status(500).json({ success: false, message: 'Unable to create user.' });
    }
  },

  onGetMe: async (req, res) => {
    const user = await UserModel.findOne({ username: req.username }).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    return res.json({ success: true, user: publicUser(user) });
  },

  onDeleteMe: async (req, res) => {
    const result = await UserModel.deleteOne({ username: req.username });
    return res.json({ success: true, deletedCount: result.deletedCount });
  },
};
