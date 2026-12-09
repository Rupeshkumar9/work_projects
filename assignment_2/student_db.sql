CREATE TABLE IF NOT EXISTS student (
    student_id INT NOT NULL,
    name VARCHAR(100),
    department VARCHAR(100),
    marks INT
);

-- insert 10 rows into the student table
INSERT INTO student (student_id, name, department, marks)
VALUES
(1, 'Rahul', 'Computer Science', 85),
(2, 'Priya', 'Information Technology', 91),
(3, 'Amit', 'Computer Science', 76),
(4, 'Sneha', 'Commerce', 88),
(5, 'Vikash', 'Information Technology', 79),
(6, 'Neha', 'Computer Science', 95),
(7, 'Rohit', 'Management', 72),
(8, 'Anjali', 'Commerce', 89),
(9, 'Karan', 'Information Technology', 81),
(10, 'Pooja', 'Management', 93);


SELECT * FROM student;


-- search student id=7 without index sequential scan-
EXPLAIN ANALYZE
SELECT *
FROM student
WHERE student_id = 7;


-- Creating an index on Student_ID-
CREATE INDEX idx_student_student_id
ON student(student_id);

ANALYZE student;

EXPLAIN ANALYZE
SELECT *
FROM student
WHERE student_id = 7;
