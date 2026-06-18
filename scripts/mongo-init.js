// MongoDB initialization script for Docker
db = db.getSiblingDB('bualvo_platform');

db.createCollection('users');
db.createCollection('technicians');
db.createCollection('technicianverifications');
db.createCollection('portfolios');
db.createCollection('locations');
db.createCollection('reviews');
db.createCollection('qrtokens');
db.createCollection('bookings');
db.createCollection('trustscores');
db.createCollection('notifications');
db.createCollection('auditlogs');

print('Bualvo Platform database initialized');
