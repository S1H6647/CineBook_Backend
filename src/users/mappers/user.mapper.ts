import { User } from '../entities/user.entity.js';

export function toUserSummary(user: User) {
  return {
    fullName: user.fullName,
    email: user.email,
    ...(user.phoneNumber != null && { phoneNumber: user.phoneNumber }),
    createdAt: user.createdAt,
  };
}
