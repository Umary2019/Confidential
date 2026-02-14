require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Service = require('../models/Service');
const Settings = require('../models/Settings');

/**
 * Seed database with initial data
 * Run with: node utils/seedData.js
 */

const seedData = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Service.deleteMany({});
    await Settings.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Create admin user
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@businesscenter.com',
      password: 'admin123',
      role: 'admin',
      phone: '+234-800-000-0000'
    });
    console.log('👤 Created admin user');

    // Create staff user
    const staff = await User.create({
      name: 'Staff Member',
      email: 'staff@businesscenter.com',
      password: 'staff123',
      role: 'staff',
      phone: '+234-800-000-0001',
      createdBy: admin._id
    });
    console.log('👤 Created staff user');

    // Create services with updated prices
    const services = [
      {
        name: 'Black & White Printing',
        description: 'Standard black and white document printing',
        price: 100,
        unit: 'page',
        category: 'printing',
        createdBy: admin._id
      },
      {
        name: 'Color Printing',
        description: 'High-quality color document printing',
        price: 200,
        unit: 'page',
        category: 'printing',
        createdBy: admin._id
      },
      {
        name: 'Photocopy (B&W)',
        description: 'Black and white photocopying service',
        price: 70,
        unit: 'page',
        category: 'photocopy',
        createdBy: admin._id
      },
      {
        name: 'Photocopy (Color)',
        description: 'Color photocopying service',
        price: 200,
        unit: 'page',
        category: 'photocopy',
        createdBy: admin._id
      },
      {
        name: 'Document Scanning',
        description: 'Scan documents to digital format',
        price: 150,
        unit: 'page',
        category: 'scanning',
        createdBy: admin._id
      },
      {
        name: 'Document Typing',
        description: 'Professional document typing service',
        price: 200,
        unit: 'page',
        category: 'typing',
        createdBy: admin._id
      },
      {
        name: 'Lamination (A4)',
        description: 'A4 size document lamination',
        price: 300,
        unit: 'sheet',
        category: 'lamination',
        createdBy: admin._id
      },
      {
        name: 'Lamination (ID Card)',
        description: 'ID card size lamination',
        price: 200,
        unit: 'sheet',
        category: 'lamination',
        createdBy: admin._id
      },
      {
        name: 'Spiral Binding',
        description: 'Spiral binding for documents',
        price: 300,
        unit: 'book',
        category: 'binding',
        createdBy: admin._id
      },
      {
        name: 'Hard Binding',
        description: 'Hard cover binding for documents',
        price: 1000,
        unit: 'book',
        category: 'binding',
        createdBy: admin._id
      },
      {
        name: 'Internet Browsing',
        description: 'Internet access - staff will enter price based on work',
        price: 0,
        unit: 'hour',
        category: 'internet',
        createdBy: admin._id
      },
      {
        name: 'Graphic Design',
        description: 'Custom graphic design - staff will enter price based on design',
        price: 0,
        unit: 'project',
        category: 'design',
        createdBy: admin._id
      },
      {
        name: 'Logo Design',
        description: 'Professional logo design',
        price: 1000,
        unit: 'project',
        category: 'design',
        createdBy: admin._id
      },
      {
        name: 'CV Formatting',
        description: 'Professional CV formatting and design',
        price: 600,
        unit: 'document',
        category: 'typing',
        createdBy: admin._id
      },
      {
        name: 'Passport Photograph',
        description: 'Professional passport photo printing',
        price: 500,
        unit: 'photo',
        category: 'printing',
        createdBy: admin._id
      }
    ];

    await Service.insertMany(services);
    console.log(`📋 Created ${services.length} services`);

    // Create settings
    await Settings.create({
      businessName: 'Bargazal & Sons Computer Business Center',
      businessEmail: 'umarkhalifaabubakar0@gmail.com',
      businessPhone: '+234-906-340-6108',
      businessAddress: '123 Business Street, City, State',
      currency: '₦',
      currencyCode: 'NGN',
      receiptFooter: 'Thank you for your patronage! Visit us again.',
      socialMedia: {
        whatsapp: '+2349063406108',
        facebook: 'Comrd. Umar Abubakar',
        twitter: '@businesscenter',
        instagram: '@businesscenter'
      },
      updatedBy: admin._id
    });
    console.log('⚙️  Created settings');

    console.log('\n✅ Database seeded successfully!');
    console.log('\n📝 Login credentials:');
    console.log('   Admin:');
    console.log('   Email: admin@businesscenter.com');
    console.log('   Password: admin123');
    console.log('\n   Staff:');
    console.log('   Email: staff@businesscenter.com');
    console.log('   Password: staff123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

seedData();