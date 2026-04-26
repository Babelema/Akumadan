document.addEventListener("DOMContentLoaded", () => {

    function getStudents(){
        return JSON.parse(localStorage.getItem("studentsDB") || "[]");
    }

    const classButtonsContainer = document.querySelector(".class-buttons");
    const yearButtonsContainer = document.querySelector(".year-buttons");
    const termButtonsContainer = document.querySelector(".term-buttons");
    const studentsTableContainer = document.getElementById("studentsTableContainer");
    const studentsTableBody = document.querySelector("#studentsTable tbody");
    const searchInput = document.getElementById("searchInput");

    let selectedClass = "";
    let selectedYear = "";
    let selectedTerm = "";

    /* ===============================
       SHOW CLASSES
    =============================== */
    ["JHS1","JHS2","JHS3"].forEach(c => {
        const btn = document.createElement("button");
        btn.textContent = c;
        btn.onclick = () => selectClass(c);
        classButtonsContainer.appendChild(btn);
    });

    /* ===============================
       SELECT CLASS
    =============================== */
    function selectClass(c) {
        selectedClass = c;

        document.getElementById("classSelection").style.display = "none";
        document.getElementById("yearSelection").style.display = "block";

        const years = [...new Set(
            getStudents()
            .filter(s => (s.class || "").trim() === c)
            .map(s => s.year)
        )];

        yearButtonsContainer.innerHTML = "";

        if (years.length === 0) {
            yearButtonsContainer.innerHTML = "<p>No students found</p>";
            return;
        }

        years.sort().forEach(y => {
            const btn = document.createElement("button");
            btn.textContent = y;
            btn.onclick = () => selectYear(y);
            yearButtonsContainer.appendChild(btn);
        });
    }

    /* ===============================
       SELECT YEAR
    =============================== */
    function selectYear(y) {
        selectedYear = y;

        document.getElementById("yearSelection").style.display = "none";
        document.getElementById("termSelection").style.display = "block";

        const terms = [...new Set(
            getStudents()
            .filter(s => s.class === selectedClass && s.year == y)
            .map(s => s.term)
        )];

        termButtonsContainer.innerHTML = "";

        if (terms.length === 0) {
            termButtonsContainer.innerHTML = "<p>No terms found</p>";
            return;
        }

        terms.forEach(t => {
            const btn = document.createElement("button");
            btn.textContent = t;

            btn.onclick = () => {
                selectTerm(t);

                document.querySelectorAll(".term-buttons button")
                    .forEach(b => b.classList.remove("active"));

                btn.classList.add("active");
            };

            termButtonsContainer.appendChild(btn);
        });
    }

    /* ===============================
       SELECT TERM
    =============================== */
    function selectTerm(t) {
        selectedTerm = t;

        document.getElementById("termSelection").style.display = "none";
        studentsTableContainer.style.display = "block";

        loadStudentsTable();
    }

    /* ===============================
       LOAD STUDENTS
    =============================== */
    function loadStudentsTable() {
        studentsTableBody.innerHTML = "";

        let filtered = getStudents().filter(s =>
            s.class?.includes(selectedClass) &&
            String(s.year) == String(selectedYear) &&
            s.term?.includes(selectedTerm)
        );

        console.log("Filtered:", filtered);

        if (filtered.length === 0) {
            studentsTableBody.innerHTML = "<tr><td colspan='3'>No students found</td></tr>";
            return;
        }

        filtered.forEach(student => {
            let tr = document.createElement("tr");

            tr.innerHTML = `
                <td>${student.id}</td>
                <td>${student.name}</td>
                <td>
                    <button class="report-btn">Report</button>
                    <button class="edit-btn">Edit</button>
                    <button class="delete-btn">Delete</button>
                </td>
            `;

            studentsTableBody.appendChild(tr);

            tr.querySelector(".report-btn").onclick = () => {
                localStorage.setItem("selectedStudentID", student.id);
                window.location.href = "generate-report.html";
            };

            tr.querySelector(".edit-btn").onclick = () => {
                window.location.href = `add-student.html?edit=${student.id}`;
            };

            tr.querySelector(".delete-btn").onclick = () => {
                if (!confirm("Delete this student?")) return;

                let students = getStudents().filter(s => s.id !== student.id);
                localStorage.setItem("studentsDB", JSON.stringify(students));

                alert("Deleted successfully");
                loadStudentsTable();
            };
        });
    }

    /* ===============================
       SEARCH
    =============================== */
    searchInput.addEventListener("input", () => {
        let filter = searchInput.value.toLowerCase();
        let rows = studentsTableBody.querySelectorAll("tr");

        rows.forEach(row => {
            let text = row.innerText.toLowerCase();
            row.style.display = text.includes(filter) ? "" : "none";
        });
    });

});