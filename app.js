const express = require("express");
const mongoose = require("mongoose");
const Student = require("./models/Student");

const app = express();

app.use(express.urlencoded({ extended: true }));
app.set("view engine", "ejs");

// MongoDB Connection
mongoose.connect("mongodb://127.0.0.1:27017/studentDB")
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));

// Home Page Redirect
app.get("/", (req, res) => {
    res.redirect("/students");
});

// Add Student Page
app.get("/add", (req, res) => {
    res.render("add");
});

// Save Student
app.post("/add", async (req, res) => {
    await Student.create(req.body);
    res.redirect("/students");
});

// View Students + Search + Dashboard Stats
app.get("/students", async (req, res) => {

    const search = req.query.search;

    let students;

    if (search) {
        students = await Student.find({
            $or: [
                { name: { $regex: search, $options: "i" } },
                { rollno: { $regex: search, $options: "i" } }
            ]
        });
    } else {
        students = await Student.find();
    }

    const totalStudents = students.length;

    let averageMarks = 0;
    let topperMarks = 0;

    if (students.length > 0) {
        const totalMarks = students.reduce(
            (sum, student) => sum + student.marks,
            0
        );

        averageMarks = (totalMarks / students.length).toFixed(1);

        topperMarks = Math.max(
            ...students.map(student => student.marks)
        );
    }

    res.render("students", {
        students,
        totalStudents,
        averageMarks,
        topperMarks
    });
});

// Delete Student
app.get("/delete/:id", async (req, res) => {
    await Student.findByIdAndDelete(req.params.id);
    res.redirect("/students");
});

// Edit Student Page
app.get("/edit/:id", async (req, res) => {
    const student = await Student.findById(req.params.id);
    res.render("edit", { student });
});

// Update Student
app.post("/edit/:id", async (req, res) => {
    await Student.findByIdAndUpdate(req.params.id, req.body);
    res.redirect("/students");
});

// Start Server
app.listen(3000, () => {
    console.log("Server Running on http://localhost:3000");
});