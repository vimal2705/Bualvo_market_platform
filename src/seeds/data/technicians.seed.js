const seedTechnicians = async (Technician, TechnicianVerification, TrustScore, users) => {
  const techUsers = users.filter((u) => u.role === 'technician');

  const techData = [
    {
      userId: techUsers[0]._id,
      firstName: 'Rajesh',
      lastName: 'Kumar',
      phone: '+919000000002',
      email: 'tech1@bualvo.com',
      experienceYears: 8,
      serviceCategories: ['Electrician', 'AC Repair'],
      skills: ['Wiring', 'Switch Panels', 'AC Installation', 'Inverter Setup'],
      languages: ['Hindi', 'English'],
      city: 'Mumbai',
      state: 'Maharashtra',
      serviceRadius: 15,
      bio: 'Expert electrician with 8 years of experience in residential and commercial electrical work.',
      verificationStatus: 'approved',
      trustScore: 82,
      averageRating: 4.5,
      totalReviews: 24,
      isAvailable: true,
      chargePerHour: 500,
      responseRate: 90,
      completionRate: 95,
      totalBookings: 52,
      completedBookings: 49,
    },
    {
      userId: techUsers[1]._id,
      firstName: 'Suresh',
      lastName: 'Patel',
      phone: '+919000000003',
      email: 'tech2@bualvo.com',
      experienceYears: 5,
      serviceCategories: ['Plumber', 'Appliance Repair'],
      skills: ['Pipe Fitting', 'Leak Detection', 'Washing Machine Repair'],
      languages: ['Hindi', 'Gujarati'],
      city: 'Ahmedabad',
      state: 'Gujarat',
      serviceRadius: 20,
      bio: 'Certified plumber offering fast and reliable services for all plumbing issues.',
      verificationStatus: 'approved',
      trustScore: 74,
      averageRating: 4.2,
      totalReviews: 18,
      isAvailable: true,
      chargePerHour: 400,
      responseRate: 85,
      completionRate: 88,
      totalBookings: 38,
      completedBookings: 33,
    },
    {
      userId: techUsers[2]._id,
      firstName: 'Anita',
      lastName: 'Sharma',
      phone: '+919000000004',
      email: 'tech3@bualvo.com',
      experienceYears: 3,
      serviceCategories: ['Painter', 'Cleaning'],
      skills: ['Interior Painting', 'Texture Painting', 'Deep Cleaning'],
      languages: ['Hindi', 'English', 'Punjabi'],
      city: 'Delhi',
      state: 'Delhi',
      serviceRadius: 25,
      bio: 'Professional painter delivering quality interior and exterior painting services.',
      verificationStatus: 'approved',
      trustScore: 65,
      averageRating: 4.0,
      totalReviews: 11,
      isAvailable: false,
      chargePerHour: 350,
      responseRate: 78,
      completionRate: 82,
      totalBookings: 22,
      completedBookings: 18,
    },
  ];

  const created = [];
  for (const tech of techData) {
    let existing = await Technician.findOne({ userId: tech.userId });
    if (!existing) {
      existing = await Technician.create(tech);
    }

    let verification = await TechnicianVerification.findOne({ technicianId: existing._id });
    if (!verification) {
      await TechnicianVerification.create({
        technicianId: existing._id,
        userId: tech.userId,
        status: 'approved',
        submittedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        reviewedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      });
    }

    let trustScore = await TrustScore.findOne({ technicianId: existing._id });
    if (!trustScore) {
      await TrustScore.create({
        technicianId: existing._id,
        totalScore: existing.trustScore,
        rawMetrics: {
          averageRating: existing.averageRating,
          totalReviews: existing.totalReviews,
          verificationStatus: existing.verificationStatus,
          responseRate: existing.responseRate,
          completionRate: existing.completionRate,
          totalBookings: existing.totalBookings,
        },
        lastCalculatedAt: new Date(),
      });
    }

    created.push(existing);
  }

  return created;
};

module.exports = seedTechnicians;
