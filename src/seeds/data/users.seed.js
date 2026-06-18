const bcrypt = require('bcryptjs');

const seedUsers = async (User) => {
  const hashedPassword = await bcrypt.hash('Admin@1234', 12);

  const users = [
    {
      email: 'admin@bualvo.com',
      phone: '+919000000001',
      password: hashedPassword,
      role: 'admin',
      isActive: true,
      isEmailVerified: true,
      isPhoneVerified: true,
    },
    {
      email: 'tech1@bualvo.com',
      phone: '+919000000002',
      role: 'technician',
      isActive: true,
      isEmailVerified: true,
      isPhoneVerified: true,
    },
    {
      email: 'tech2@bualvo.com',
      phone: '+919000000003',
      role: 'technician',
      isActive: true,
      isEmailVerified: true,
      isPhoneVerified: true,
    },
    {
      email: 'tech3@bualvo.com',
      phone: '+919000000004',
      role: 'technician',
      isActive: true,
      isEmailVerified: true,
      isPhoneVerified: true,
    },
    {
      email: 'customer1@bualvo.com',
      phone: '+919000000005',
      role: 'customer',
      isActive: true,
      isEmailVerified: true,
      isPhoneVerified: true,
    },
    {
      email: 'customer2@bualvo.com',
      phone: '+919000000006',
      role: 'customer',
      isActive: true,
      isEmailVerified: true,
      isPhoneVerified: true,
    },
  ];

  const created = [];
  for (const userData of users) {
    const existing = await User.findOne({ email: userData.email });
    if (!existing) {
      created.push(await User.create(userData));
    } else {
      created.push(existing);
    }
  }

  return created;
};

module.exports = seedUsers;
