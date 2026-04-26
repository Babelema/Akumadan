document.addEventListener("DOMContentLoaded", () => {

    console.log("System Ready ✅");

    const form = document.getElementById("studentForm");
    const table = document.querySelector(".results-table");

    if (table) {
        table.addEventListener("input", calculateResults);
    }

    if (form) {
        form.addEventListener("submit", saveStudent);
    }

    // Detect edit mode
    const urlParams = new URLSearchParams(window.location.search);
    const editID = urlParams.get("edit");

    if (editID) {
        loadStudentData(editID);
    }
});


/* ===============================
   LOAD STUDENT (EDIT MODE)
================================ */
function loadStudentData(id) {
    const students = JSON.parse(localStorage.getItem("studentsDB") || "[]");
    const student = students.find(s => s.id === id);

    if (!student) return;

    document.getElementById("name").value = student.name;
    document.getElementById("year").value = student.year;
    document.getElementById("term").value = student.term;
    document.getElementById("class").value = student.class;

    document.querySelectorAll(".results-table tbody tr").forEach(row => {
        const subject = row.dataset.subject;

        if (student.subjects[subject]) {
            const data = student.subjects[subject];

            row.querySelector(".final").innerText = data.score;
            row.querySelector(".grade").innerText = data.grade;
            row.querySelector(".remark").innerText = data.remark;
        }
    });
}


/* ===============================
   CALCULATE RESULTS
================================ */
function calculateResults(e) {
    const row = e.target.closest("tr");
    if (!row) return;

    const caInputs = row.querySelectorAll(".ca");
    const examInput = row.querySelector(".exam");

    let caTotal = 0;
    caInputs.forEach(i => caTotal += Number(i.value || 0));

    let exam70 = (Number(examInput.value || 0) / 100) * 70;
    let finalTotal = caTotal + exam70;

    row.querySelector(".ca-total").innerText = caTotal.toFixed(1);
    row.querySelector(".exam-total").innerText = exam70.toFixed(1);
    row.querySelector(".final").innerText = finalTotal.toFixed(1);

    row.querySelector(".grade").innerText = getGrade(finalTotal);
    row.querySelector(".remark").innerText = getRemark(finalTotal);
}


/* ===============================
   GRADING
================================ */
function getGrade(score) {
    if (score >= 75) return "1";
    if (score >= 70) return "2";
    if (score >= 65) return "3";
    if (score >= 60) return "4";
    if (score >= 55) return "5";
    if (score >= 50) return "6";
    if (score >= 45) return "7";
    if (score >= 40) return "8";
    return "9";
}

function getRemark(score) {
    if (score >= 80) return "Excellent";
    if (score >= 70) return "Very Good";
    if (score >= 60) return "Good";
    if (score >= 50) return "Credit";
    if (score >= 35) return "Pass";
    return "Fail";
}


/* ===============================
   SAVE STUDENT (FINAL FIX)
================================ */
function saveStudent(e) {
    e.preventDefault();

    // Force recalc before save
    document.querySelectorAll(".results-table tbody tr").forEach(row => {
        const event = { target: row.querySelector(".exam") };
        calculateResults(event);
    });

    const name = document.getElementById("name").value.trim();
    const year = document.getElementById("year").value;
    const term = document.getElementById("term").value;
    const className = document.getElementById("class").value;

    if (!name || !year || !term || !className) {
        alert("Fill all fields!");
        return;
    }

    const urlParams = new URLSearchParams(window.location.search);
    const editID = urlParams.get("edit");

    const studentID = editID || ("STD" + Date.now());

    const results = {};

    document.querySelectorAll(".results-table tbody tr").forEach(row => {
        const subject = row.dataset.subject;

        results[subject] = {
            score: parseFloat(row.querySelector(".final").innerText) || 0,
            grade: row.querySelector(".grade").innerText,
            remark: row.querySelector(".remark").innerText
        };
    });

    let students = JSON.parse(localStorage.getItem("studentsDB") || "[]");

    if (editID) {
        // ✅ UPDATE
        const index = students.findIndex(s => s.id === editID);

        if (index !== -1) {
            students[index] = {
                ...students[index],
                name,
                year,
                term,
                class: className,
                subjects: results
            };
        }

    } else {
        // ✅ NEW
        students.push({
            id: studentID,
            name,
            year,
            term,
            class: className,
            subjects: results
        });
    }

    localStorage.setItem("studentsDB", JSON.stringify(students));

    document.getElementById("successMessage").style.display = "block";
    document.getElementById("showID").style.display = "block";
    document.getElementById("studentID").innerText = studentID;
}


/* ===============================
   COPY ID
================================ */
function copyID() {
    const id = document.getElementById("studentID").innerText;
    navigator.clipboard.writeText(id);
    alert("Copied: " + id);
}