const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const employeeSchema = mongoose.Schema({
    E_id: {
        type: String,
        required: true,
        unique: true,
    },
    Emp_fname: {
        type: String,
        required: true,
    },
    Emp_lname: {
        type: String,
        required: true,
    },
    Emp_email: {
        type: String,
        required: true,
        unique: true,
    },
    Emp_password: {
        type: String,
        required: true,
    },
    is_admin: {
        type: Boolean,
        required: true,
        default: false,
    },
    E_access: {
        type: Boolean,
        required: true,
        default: true,
    },
}, {
    timestamps: true,
});

employeeSchema.pre('save', async function (next) {
    if (!this.isModified('Emp_password')) {
        return next();
    }
    const salt = await bcrypt.genSalt(10);
    this.Emp_password = await bcrypt.hash(this.Emp_password, salt);
    next();
});

const Employee = mongoose.model('Employee', employeeSchema);

module.exports = Employee;
