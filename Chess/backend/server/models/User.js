import mongoose from 'mongoose';
import { randomUUID } from 'node:crypto';

export const USER_TYPES = { PLAYER: 'player', GUEST: 'guest' };

const userSchema = new mongoose.Schema({
  _id: { type: String, default: () => randomUUID().replaceAll('-', '') },
  username: { type: String, unique: true, required: true, trim: true, minlength: 3, maxlength: 30 },
  password: { type: String, required: true, select: false },
  firstName: { type: String, trim: true, maxlength: 60 },
  lastName: { type: String, trim: true, maxlength: 60 },
  type: { type: String, enum: Object.values(USER_TYPES), required: true, default: USER_TYPES.PLAYER },
}, { timestamps: true, collection: 'users' });

userSchema.statics.createUser = function (data) {
  return this.create(data);
};

userSchema.statics.getUserById = function (id) {
  return this.findById(id).select('-password');
};

userSchema.statics.getUserByUsername = function (username) {
  return this.findOne({ username }).select('+password');
};

userSchema.statics.getUsers = function () {
  return this.find({}, { password: 0 }).sort({ createdAt: -1 });
};

userSchema.statics.deleteByUserById = function (id) {
  return this.deleteOne({ _id: id });
};

export default mongoose.model('User', userSchema);
