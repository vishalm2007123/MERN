const moongose = require('mongoose');

const employeeSchema = new moongose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true
    },
    phone: {
        type: String,
        required: true
    },
});

const Employee = moongose.model('Employee', employeeSchema);
module.exports = Employee;