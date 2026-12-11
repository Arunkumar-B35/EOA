const fs = require('fs');
const Resource = require('../models/Resource');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/response');
const { logActivity } = require('../services/activityService');

function canAccessResource(resource, user, employee) {
  if (resource.organizationId !== user.organizationId) return false;
  if (user.role === 'admin') return true;
  if (resource.accessLevel === 'admin') return false;
  if (resource.accessLevel === 'all') return true;
  if (resource.accessLevel === 'department') {
    return Boolean(
      employee?.department &&
        Array.isArray(resource.allowedDepartments) &&
        resource.allowedDepartments.includes(employee.department)
    );
  }
  return false;
}

const uploadResource = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new AppError('Please attach a file to upload.', 400);
  }

  const { title, description, category, accessLevel, allowedDepartments } = req.body;

  const resource = await Resource.create({
    title,
    description,
    category,
    fileName: req.file.filename,
    originalName: req.file.originalname,
    mimeType: req.file.mimetype,
    fileSize: req.file.size,
    storagePath: req.file.path,
    uploadedBy: req.user._id,
    accessLevel,
    allowedDepartments,
    organizationId: req.user.organizationId,
  });

  await logActivity({
    actorUser: req.user,
    action: 'resource_uploaded',
    entityType: 'Resource',
    entityId: resource._id,
    description: `Uploaded resource "${resource.title}" (${resource.originalName})`,
  });

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Resource uploaded successfully',
    data: resource,
  });
});

const listResources = asyncHandler(async (req, res) => {
  const orgId = req.user.organizationId;
  const { category, search } = req.query;

  const filter = { organizationId: orgId };
  if (category && category !== 'all') {
    filter.category = category;
  }
  if (search) {
    const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ title: regex }, { description: regex }, { originalName: regex }];
  }

  if (req.user.role !== 'admin') {
    const accessOr = [{ accessLevel: 'all' }];
    if (req.employee?.department) {
      accessOr.push({ accessLevel: 'department', allowedDepartments: req.employee.department });
    }
    filter.$and = [{ $or: accessOr }];
  }

  const resources = await Resource.find(filter)
    .populate('uploadedBy', 'name email')
    .sort({ createdAt: -1 });

  return sendSuccess(res, {
    message: 'Resources retrieved successfully',
    data: resources,
  });
});

const getResource = asyncHandler(async (req, res) => {
  const resource = await Resource.findById(req.params.id).populate('uploadedBy', 'name email');
  if (!resource) {
    throw new AppError('Resource not found.', 404);
  }

  if (!canAccessResource(resource, req.user, req.employee)) {
    throw new AppError('You are not authorized to access this resource.', 403);
  }

  return sendSuccess(res, {
    message: 'Resource retrieved successfully',
    data: resource,
  });
});

const downloadResource = asyncHandler(async (req, res) => {
  const resource = await Resource.findById(req.params.id);
  if (!resource) {
    throw new AppError('Resource not found.', 404);
  }

  if (!canAccessResource(resource, req.user, req.employee)) {
    throw new AppError('You are not authorized to download this resource.', 403);
  }

  if (!fs.existsSync(resource.storagePath)) {
    throw new AppError('Resource file is missing from storage.', 404);
  }

  resource.downloadCount += 1;
  await resource.save();

  return res.download(resource.storagePath, resource.originalName);
});

const deleteResource = asyncHandler(async (req, res) => {
  const resource = await Resource.findOneAndDelete({
    _id: req.params.id,
    organizationId: req.user.organizationId,
  });

  if (!resource) {
    throw new AppError('Resource not found.', 404);
  }

  if (resource.storagePath && fs.existsSync(resource.storagePath)) {
    fs.unlinkSync(resource.storagePath);
  }

  await logActivity({
    actorUser: req.user,
    action: 'resource_deleted',
    entityType: 'Resource',
    entityId: resource._id,
    description: `Deleted resource "${resource.title}"`,
  });

  return sendSuccess(res, {
    message: 'Resource deleted successfully',
    data: null,
  });
});

module.exports = {
  uploadResource,
  listResources,
  getResource,
  downloadResource,
  deleteResource,
};

