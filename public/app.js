let files = [];
let lastData = [];

document.getElementById("folderInput")
.addEventListener("change", (e) => {
    files = Array.from(e.target.files);

    const list = document.getElementById("pdfList");
    list.innerHTML = "";

    files.forEach((f, i) => {
        list.innerHTML += `<li>${i+1}. ${f.name}</li>`;
    });
});

// async function upload() {

//     const formData = new FormData();

//     files.forEach(f => formData.append("files", f));

//     formData.append("minTemp", document.getElementById("minTemp").value || 2);
//     formData.append("maxTemp", document.getElementById("maxTemp").value || 8);

//     const res = await fetch("/run", {
//         method: "POST",
//         body: formData
//     });

//     const data = await res.json();

//     lastData = data.results;

//     render(lastData);
// }

////////////////////////////////////////////////////////////////////////////

async function upload() {

    const btn = document.querySelector("button[onclick='upload()']");
    const loading = document.getElementById("loading");

    // 🔥 spinner aç
    loading.classList.remove("hidden");
    btn.disabled = true;
    btn.innerText = "Analiz ediliyor...";

    try {

        const formData = new FormData();

        files.forEach(f => formData.append("files", f));

        formData.append("minTemp", document.getElementById("minTemp").value || 2);
        formData.append("maxTemp", document.getElementById("maxTemp").value || 8);

        const res = await fetch("/run", {
            method: "POST",
            body: formData
        });

        const data = await res.json();

        lastData = data.results;

        render(lastData);


        // 🔥 hatalı sayısı hesapla
        const failedCount = lastData.filter(r => r.status !== "PASS").length;

        // ekrana yaz
        document.getElementById("summary").innerText =
            `Hatalı Sayısı: ${failedCount}`;

    } catch (err) {
        alert("Hata oluştu: " + err.message);
    }

    // 🔥 spinner kapat
    loading.classList.add("hidden");
    btn.disabled = false;
    btn.innerText = "Analiz Et";
}

/////////////////////////////////////////////////////////

function render(data) {

    const table = document.getElementById("table");

    table.innerHTML = `
        <tr>
            <th>Dosya</th>
            <th>High</th>
            <th>Low</th>
            <th>Points</th>
            <th>Status</th>
            <th>Reason</th>
        </tr>
    `;

    data.forEach(r => {

        const color =
            r.status === "PASS" ? "#22c55e" :
            r.status === "FAIL" ? "#ef4444" : "#f59e0b";

        table.innerHTML += `
            <tr>
                <td>${r.file}</td>
                <td>${r.highest}</td>
                <td>${r.lowest}</td>
                <td>${r.points}</td>
                <td style="color:${color};font-weight:bold">${r.status}</td>
                <td>${r.reason}</td>
            </tr>
        `;
    });
}

// function showAll() {
//     render(lastData);
// }

async function showAll() {

    const loading = document.getElementById("loading");

    loading.classList.remove("hidden");

    await new Promise(r => setTimeout(r, 150));

    render(lastData);

    loading.classList.add("hidden");
}



// function showFailed() {
//     render(lastData.filter(r => r.status !== "PASS"));
// }

async function showFailed() {

    const loading = document.getElementById("loading");

    loading.classList.remove("hidden");

    await new Promise(r => setTimeout(r, 150));

    render(lastData.filter(r => r.status !== "PASS"));

    loading.classList.add("hidden");
}



async function downloadFailed() {

    if (!lastData || lastData.length === 0) {
        alert("Önce analiz yapmalısın");
        return;
    }

    const btn = document.querySelector("button[onclick='downloadFailed()']");

    btn.disabled = true;
    btn.innerText = "İndiriliyor...";

    const res = await fetch("/download-failed");

    const disposition = res.headers.get("Content-Disposition");

    let fileName = "hatalar.xlsx";



    if (disposition) {
        const match = disposition.match(/filename=(.*)/);
        if (match) fileName = match[1];
    }

    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;

    document.body.appendChild(a);
    a.click();

    a.remove();
    window.URL.revokeObjectURL(url);

    // 🔥 buton kalıcı disable
    btn.innerText = "İndirildi";
}