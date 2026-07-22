const TeamMember = require('../models/TeamMember');
const factory = require('./factory');

exports.getTeamMembers = factory.getAll(TeamMember, 'order');
exports.getTeamMember = factory.getOne(TeamMember);
exports.createTeamMember = factory.createOne(TeamMember);
exports.updateTeamMember = factory.updateOne(TeamMember);
exports.deleteTeamMember = factory.deleteOne(TeamMember);
