function sanitizeUser(user) {
  if (!user) return null;
  const plain = typeof user.toJSON === 'function' ? user.toJSON() : { ...user };
  return {
    id: plain.id,
    name: plain.name,
    email: plain.email,
    emailVerifiedAt: plain.emailVerifiedAt || plain.email_verified_at || null,
    role: plain.role,
    status: plain.status,
    suspendedReason: plain.suspendedReason || plain.suspended_reason || null,
    suspendedAt: plain.suspendedAt || plain.suspended_at || null,
    slug: plain.slug,
    trade: plain.trade,
    mobile: plain.mobile,
    whatsapp: plain.whatsapp || null,
    publicEmail: plain.publicEmail || plain.public_email || null,
    city: plain.city,
    tagline: plain.tagline || null,
    about: plain.about || null,
    address: plain.address || null,
    workingHours: plain.workingHours || plain.working_hours || null,
    profilePhotoUrl: plain.profilePhotoUrl || plain.profile_photo_url || null,
    plan: plain.plan || 'free',
    lastLoginAt: plain.lastLoginAt || plain.last_login_at || null,
    createdAt: plain.createdAt || plain.created_at,
    updatedAt: plain.updatedAt || plain.updated_at,
  };
}

module.exports = { sanitizeUser };
