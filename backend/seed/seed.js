// Run with: npm run seed        (populates sample data)
//       or: npm run seed:destroy (wipes the collections this script owns)
require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const mongoose = require('mongoose');
const connectDB = require('../config/db');

const Service = require('../models/Service');
const Project = require('../models/Project');
const Testimonial = require('../models/Testimonial');
const TeamMember = require('../models/TeamMember');
const FAQ = require('../models/FAQ');
const PricingPlan = require('../models/PricingPlan');
const Technology = require('../models/Technology');

const { services, teamMembers, projects, testimonials, faqs, pricingPlans, technologies } = require('./data');

const run = async () => {
  await connectDB();

  const destroy = process.argv.includes('--destroy');

  try {
    if (destroy) {
      await Promise.all([
        Service.deleteMany(),
        Project.deleteMany(),
        Testimonial.deleteMany(),
        TeamMember.deleteMany(),
        FAQ.deleteMany(),
        PricingPlan.deleteMany(),
        Technology.deleteMany(),
      ]);
      console.log('All seeded collections cleared.');
    } else {
      await Promise.all([
        Service.deleteMany(),
        Project.deleteMany(),
        Testimonial.deleteMany(),
        TeamMember.deleteMany(),
        FAQ.deleteMany(),
        PricingPlan.deleteMany(),
        Technology.deleteMany(),
      ]);

      await Service.insertMany(services);
      await TeamMember.insertMany(teamMembers);
      const insertedProjects = await Project.insertMany(projects);

      // Link a couple of testimonials to real project ids for realism.
      const testimonialsWithRefs = testimonials.map((t, i) => ({
        ...t,
        projectRef: insertedProjects[i % insertedProjects.length]._id,
      }));
      await Testimonial.insertMany(testimonialsWithRefs);

      await FAQ.insertMany(faqs);
      await PricingPlan.insertMany(pricingPlans);
      await Technology.insertMany(technologies);

      console.log('Database seeded successfully:');
      console.log(`  Services: ${services.length}`);
      console.log(`  Team members: ${teamMembers.length}`);
      console.log(`  Projects: ${projects.length}`);
      console.log(`  Testimonials: ${testimonials.length}`);
      console.log(`  FAQs: ${faqs.length}`);
      console.log(`  Pricing plans: ${pricingPlans.length}`);
      console.log(`  Technologies: ${technologies.length}`);
    }

    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
  }
};

run();
