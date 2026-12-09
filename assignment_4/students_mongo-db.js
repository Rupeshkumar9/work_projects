// Create or switch to database
use('CollegeDB');

// Create students collection
db.createCollection('students');


// insert the 10 students data
db.students.insertMany([
    {
        Student_ID: 101,
        Name: "Rahul",
        Department: "Computer Science",
        Marks: 85
    },
    {
        Student_ID: 102,
        Name: "Priya",
        Department: "Computer Science",
        Marks: 92
    },
    {
        Student_ID: 103,
        Name: "Amit",
        Department: "Computer Science",
        Marks: 78
    },
    {
        Student_ID: 104,
        Name: "Sneha",
        Department: "Mathematics",
        Marks: 88
    },
    {
        Student_ID: 105,
        Name: "Vikas",
        Department: "Mathematics",
        Marks: 76
    },
    {
        Student_ID: 106,
        Name: "Neha",
        Department: "Mathematics",
        Marks: 95
    },
    {
        Student_ID: 107,
        Name: "Karan",
        Department: "Physics",
        Marks: 81
    },
    {
        Student_ID: 108,
        Name: "Anjali",
        Department: "Physics",
        Marks: 90
    },
    {
        Student_ID: 109,
        Name: "Rohit",
        Department: "Physics",
        Marks: 38
    },
    {
        Student_ID: 110,
        Name: "Pooja",
        Department: "Computer Science",
        Marks: 33
    }
]);


// find operations-

db.students.find().pretty();

db.students.find({ Student_ID: 101 });

db.students.find({ Department: "Computer Science" });


// Update operations

db.students.updateOne( { Student_ID: 101 }, { $set: { Marks: 90 } } );


db.students.updateOne( { Student_ID: 103 }, { $set: { City: "Jabalpur" } } );


// Delete operations-

db.students.deleteOne({ Student_ID: 108 });


db.students.deleteMany({ Marks: { $lt: 40 } });


// the average marks department-wise in descending order
db.students.aggregate([
    {
        $group: { _id: "$Department", Average_Marks: { $avg: "$Marks" } }
    },
    {
        $sort: { Average_Marks: -1 }
    }
]);


