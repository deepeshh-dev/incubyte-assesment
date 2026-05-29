import mongoose from 'mongoose';

const { Schema } = mongoose;

const employeeSchema = new Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      maxlength: 200,
    },
    jobTitle: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      maxlength: 120,
    },
    country: {
      type: String,
      required: [true, 'Country is required'],
      trim: true,
      maxlength: 80,
    },
    salary: {
      type: Number,
      required: [true, 'Salary is required'],
      min: [0, 'Salary cannot be negative'],
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      trim: true,
      maxlength: 120,
    },
  },
  {
    timestamps: true,
    collection: 'employees',
  },
);

employeeSchema.index({ fullName: 1 }, { collation: { locale: 'en', strength: 2 } });
employeeSchema.index({ country: 1, department: 1 });
employeeSchema.index({ country: 1, jobTitle: 1 });
employeeSchema.index({ salary: 1 });
employeeSchema.index({ department: 1 });

export const Employee =
  mongoose.models.Employee ?? mongoose.model('Employee', employeeSchema);
