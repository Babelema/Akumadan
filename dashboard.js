console.log("Dashboard loaded successfully!");
document.getElementById("logoutBtn").addEventListener("click", function () {
    localStorage.removeItem("loggedIn"); 
    window.location.href = "login.html"; 
});
document.addEventListener("DOMContentLoaded", () => {

    let students = JSON.parse(localStorage.getItem("studentsDB") || "[]");

    document.getElementById("totalStudents").innerText = students.length;

    let jhs1 = students.filter(s => s.class === "JHS1").length;
    let jhs2 = students.filter(s => s.class === "JHS2").length;
    let jhs3 = students.filter(s => s.class === "JHS3").length;

    document.getElementById("jhs1Count").innerText = jhs1;
    document.getElementById("jhs2Count").innerText = jhs2;
    document.getElementById("jhs3Count").innerText = jhs3;

    // RECENT STUDENTS
    let recentList = document.getElementById("recentStudents");
    recentList.innerHTML = "";

    students.slice(-5).reverse().forEach(s => {
        let li = document.createElement("li");
        li.innerHTML = `<b>${s.name}</b> — ${s.class} (${s.year})`;
        recentList.appendChild(li);
    });
});
