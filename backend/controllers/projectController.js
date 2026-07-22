const Project = require('../models/Project');
const factory = require('./factory');

exports.getProjects = factory.getAll(Project, '-isFeatured order');
exports.getProject = factory.getOne(Project);
exports.createProject = factory.createOne(Project);
exports.updateProject = factory.updateOne(Project);
exports.deleteProject = factory.deleteOne(Project);
