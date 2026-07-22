const Testimonial = require('../models/Testimonial');
const factory = require('./factory');

exports.getTestimonials = factory.getAll(Testimonial, '-isFeatured -createdAt');
exports.getTestimonial = factory.getOne(Testimonial);
exports.createTestimonial = factory.createOne(Testimonial);
exports.updateTestimonial = factory.updateOne(Testimonial);
exports.deleteTestimonial = factory.deleteOne(Testimonial);
