const Technology = require('../models/Technology');
const factory = require('./factory');

exports.getTechnologies = factory.getAll(Technology, 'order');
exports.getTechnology = factory.getOne(Technology);
exports.createTechnology = factory.createOne(Technology);
exports.updateTechnology = factory.updateOne(Technology);
exports.deleteTechnology = factory.deleteOne(Technology);
