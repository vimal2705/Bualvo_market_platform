require('dotenv').config();

const mongoose = require('mongoose');
const logger = require('../utils/logger.util');
const User = require('../models/User');
const { Technician } = require('../models/Technician');
const TechnicianVerification = require('../models/TechnicianVerification');
const { Review } = require('../models/Review');
const TrustScore = require('../models/TrustScore');

const seedUsers = require('./data/users.seed');
const seedTechnicians = require('./data/technicians.seed');
const seedReviews = require('./data/reviews.seed');

const runSeed = async () => {
  try {
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/bualvo_platform';
    await mongoose.connect(uri);
    logger.info('Connected to MongoDB for seeding');

    const args = process.argv.slice(2);
    const force = args.includes('--force');

    if (force) {
      logger.warn('Force mode: Dropping existing data...');
      await Promise.all([
        User.deleteMany({}),
        Technician.deleteMany({}),
        TechnicianVerification.deleteMany({}),
        Review.deleteMany({}),
        TrustScore.deleteMany({}),
      ]);
      logger.info('Existing data cleared');
    }

    logger.info('Seeding users...');
    const users = await seedUsers(User);
    logger.info(`✓ ${users.length} users seeded`);

    const customers = users.filter((u) => u.role === 'customer');

    logger.info('Seeding technicians...');
    const technicians = await seedTechnicians(Technician, TechnicianVerification, TrustScore, users);
    logger.info(`✓ ${technicians.length} technicians seeded`);

    logger.info('Seeding reviews...');
    const reviews = await seedReviews(Review, technicians, customers);
    logger.info(`✓ ${reviews.length} reviews seeded`);

    logger.info('');
    logger.info('══════════════════════════════════════');
    logger.info('  Seed completed successfully!');
    logger.info('');
    logger.info('  Admin Login:');
    logger.info('  Email: admin@bualvo.com');
    logger.info('  Phone: +919000000001');
    logger.info('══════════════════════════════════════');
  } catch (error) {
    logger.error(`Seed failed: ${error.message}`);
    logger.error(error.stack);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    logger.info('MongoDB disconnected');
    process.exit(0);
  }
};

runSeed();
