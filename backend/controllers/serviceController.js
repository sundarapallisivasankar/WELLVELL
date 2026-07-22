const Service = require('../models/Service');
const factory = require('./factory');

exports.getServices = factory.getAll(Service, 'order');
exports.getService = factory.getOne(Service);
exports.createService = factory.createOne(Service);
exports.updateService = factory.updateOne(Service);
exports.deleteService = factory.deleteOne(Service);
