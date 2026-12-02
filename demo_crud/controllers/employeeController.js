const mongoose = require('mongoose');
const Employee = require('../model/employee');

function getEmployeeFields(body) {
  const { name, email, phone } = body ?? {};

  if (
    typeof name !== 'string' ||
    !name.trim() ||
    typeof email !== 'string' ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  ) {
    return null;
  }

  const fields = { name: name.trim(), email: email.trim().toLowerCase() };
  if (typeof phone === 'string' && phone.trim()) {
    fields.phone = phone.trim();
  }

  return fields;
}

function sendServerError(res, error) {
  console.error('Employee request failed:', error);
  return res.status(500).json({ message: 'An unexpected server error occurred.' });
}

async function getEmployees(_req, res) {
  try {
    const employees = await Employee.find().sort({ createdAt: -1 });
    return res.status(200).json(employees);
  } catch (error) {
    return sendServerError(res, error);
  }
}

async function getEmployeeById(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid employee ID.' });
  }

  try {
    const employee = await Employee.findById(req.params.id);
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found.' });
    }

    return res.status(200).json(employee);
  } catch (error) {
    return sendServerError(res, error);
  }
}

async function createEmployee(req, res) {
  const fields = getEmployeeFields(req.body);
  if (!fields) {
    return res.status(400).json({ message: 'A valid name and email are required.' });
  }

  try {
    const employee = await Employee.create(fields);
    return res.status(201).json(employee);
  } catch (error) {
    return sendServerError(res, error);
  }
}

async function updateEmployee(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid employee ID.' });
  }

  const fields = getEmployeeFields(req.body);
  if (!fields) {
    return res.status(400).json({ message: 'A valid name and email are required.' });
  }

  try {
    const employee = await Employee.findByIdAndUpdate(req.params.id, fields, {
      new: true,
      runValidators: true,
    });
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found.' });
    }

    return res.status(200).json(employee);
  } catch (error) {
    return sendServerError(res, error);
  }
}

async function deleteEmployee(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid employee ID.' });
  }

  try {
    const employee = await Employee.findByIdAndDelete(req.params.id);
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found.' });
    }

    return res.status(200).json({ message: 'Employee deleted successfully.' });
  } catch (error) {
    return sendServerError(res, error);
  }
}

module.exports = {
  getEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
};