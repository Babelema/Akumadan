function generateReport() {
    const id = document.getElementById("searchID").value.trim();
    if (!id) {
        alert("Please enter Student ID");
        return;
    }


    // ✅ SAME KEY AS ADD STUDENT
    let students = JSON.parse(localStorage.getItem("studentsDB") || "[]");

    let student = students.find(s => s.id === id);

    if (!student) {
        alert("Student not found");
        return;
    }

    let rows = "";
    for (let subject in student.subjects) {
        rows += `
            <tr>
                <td>${subject}</td>
                <td>${student.subjects[subject].score}</td>
                <td>${student.subjects[subject].grade}</td>
                <td>${student.subjects[subject].remark}</td>
            </tr>
        `;
    }

    document.getElementById("reportArea").innerHTML = `
        <div class="report-card">
            <h2>Student Report Card</h2>

            <p><strong>Name:</strong> ${student.name}</p>
            <p><strong>Class:</strong> ${student.class}</p>
            <p><strong>Year:</strong> ${student.year}</p>
            <p><strong>Student ID:</strong> ${student.id}</p>

            <table>
                <tr>
                    <th>Subject</th>
                    <th>Score (100%)</th>
                    <th>Grade</th>
                    <th>Remark</th>
                </tr>
                ${rows}
            </table>

            <p><strong>Form Master:</strong> ______________________</p>
            <p><strong>Headmaster:</strong> ______________________</p>

            <button onclick="window.print()">Print</button>
        </div>
    `;
}
function calculatePosition(students, student) {
    const sameClass = students.filter(s =>
        s.year === student.year && s.class === student.class
    );

    sameClass.forEach(s => {
        let total = 0;
        let count = 0;
        for (let sub in s.results) {
            total += Number(s.results[sub].score);
            count++;
        }
        s.average = count ? total / count : 0;
    });

    sameClass.sort((a, b) => b.average - a.average);

    const position = sameClass.findIndex(s => s.id === student.id) + 1;

    const suffix = ["th","st","nd","rd"];
    const v = position % 100;
    return position + (suffix[(v-20)%10] || suffix[v] || suffix[0]);
}
function getFormMasterComment(avg) {
    if (avg >= 80) return "An excellent performance. Keep it up.";
    if (avg >= 70) return "Very good performance. More effort needed.";
    if (avg >= 60) return "Good performance. Can do better.";
    if (avg >= 50) return "Average performance. Needs improvement.";
    return "Poor performance. Serious effort required.";
}
