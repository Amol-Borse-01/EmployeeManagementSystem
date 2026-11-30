const express = require("express");
const router = express.Router();

const Employee = require("../models/Employee");

// 1. INSERT EMPLOYEE
router.post("/add", async (req, res) => {
    try {
        const employee = new Employee(req.body);
        await employee.save();

        res.status(201).json({
            message: "Employee Added Successfully",
            employee
        });
    }
    catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

// 2. DISPLAY ALL EMPLOYEES
router.get("/all", async (req, res) => {
    try {
        const employees = await Employee.find();

        res.json(employees);
    }
    catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// 3. SEARCH EMPLOYEE BY ID
router.get("/:id", async (req, res) => {
    try {
        const employee = await Employee.findById(req.params.id);

        if (!employee) {
            return res.status(404).json({
                message: "Employee Not Found"
            });
        }

        res.json(employee);
    }
    catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

// 4. UPDATE EMPLOYEE
router.put("/update/:id", async (req, res) => {
    try {
        const employee = await Employee.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!employee) {
            return res.status(404).json({
                message: "Employee Not Found"
            });
        }

        res.json({
            message: "Employee Updated Successfully",
            employee
        });
    }
    catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

// 5. DELETE EMPLOYEE
router.delete("/delete/:id", async (req, res) => {
    try {
        const employee = await Employee.findByIdAndDelete(
            req.params.id
        );

        if (!employee) {
            return res.status(404).json({
                message: "Employee Not Found"
            });
        }

        res.json({
            message: "Employee Deleted Successfully"
        });
    }
    catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

module.exports = router;

