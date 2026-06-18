const seedReviews = async (Review, technicians, customers) => {
  const reviewsData = [
    {
      technicianId: technicians[0]._id,
      customerId: customers[0]._id,
      rating: 5,
      comment: 'Excellent work! Very professional and on time. Fixed all electrical issues quickly.',
      tags: ['On Time', 'Professional', 'Clean Work'],
      isVerified: true,
      source: 'direct',
      moderationStatus: 'active',
      isVisible: true,
    },
    {
      technicianId: technicians[0]._id,
      customerId: customers[1]._id,
      rating: 4,
      comment: 'Good service. A bit expensive but quality work delivered.',
      tags: ['Professional', 'Good Communication'],
      isVerified: true,
      source: 'direct',
      moderationStatus: 'active',
      isVisible: true,
    },
    {
      technicianId: technicians[1]._id,
      customerId: customers[0]._id,
      rating: 4,
      comment: 'Fixed the pipe leak quickly. Reasonable pricing.',
      tags: ['Honest Pricing', 'Fast Service'],
      isVerified: true,
      source: 'direct',
      moderationStatus: 'active',
      isVisible: true,
    },
    {
      technicianId: technicians[2]._id,
      customerId: customers[1]._id,
      rating: 4,
      comment: 'Great painting work, very clean and neat.',
      tags: ['Clean Work', 'Professional'],
      isVerified: true,
      source: 'direct',
      moderationStatus: 'active',
      isVisible: true,
    },
  ];

  const created = [];
  for (const review of reviewsData) {
    const existing = await Review.findOne({
      technicianId: review.technicianId,
      customerId: review.customerId,
    });
    if (!existing) {
      created.push(await Review.create(review));
    } else {
      created.push(existing);
    }
  }
  return created;
};

module.exports = seedReviews;
