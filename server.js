const express = require("express");
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const { parsePdf } = require("./parser");

const app = express();
const upload = multer({ dest: "temp/" });

app.use(express.static("public"));
app.use(express.json());

let lastResults = [];


/* 📁 PDF listesi */
app.get("/pdfs", (req, res) => {
    const files = fs.readdirSync("./pdfler")
        .filter(f => f.toLowerCase().endsWith(".pdf"));

    res.json(files);
});

/* 🚀 PDF ANALİZ */
app.post("/run", upload.array("files"), async (req, res) => {

    const minTemp = Number(req.body.minTemp || 2);
    const maxTemp = Number(req.body.maxTemp || 8);


    const results = [];

    for (const file of req.files) {

        const result = await parsePdf(file.path, {
            minTemp,
            maxTemp
        });

        result.file = file.originalname;

        results.push(result);

        fs.unlinkSync(file.path);
    }

    lastResults = results;

    res.json({
        total: results.length,
        results,
        failed: results.filter(r => r.status !== "PASS")
    });
});



const ExcelJS = require("exceljs");

app.get("/download-failed", async (req, res) => {

    if (!lastResults || lastResults.length === 0) {
        // return res.status(400).send("Önce analiz yapmalısın");
        return res.status(400).json({
            error: "Önce analiz yapmalısın"
        });
    }

    

    const failed = lastResults.filter(r => r.status !== "PASS");

    const ExcelJS = require("exceljs");
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("Hatalı Dosyalar");

    sheet.columns = [
        { header: "Dosya", key: "file", width: 30 },
        { header: "Highest", key: "highest", width: 15 },
        { header: "Lowest", key: "lowest", width: 15 },
        { header: "Points", key: "points", width: 15 },
        { header: "Reason", key: "reason", width: 40 },
        { header: "Status", key: "status", width: 10 },
    ];

    failed.forEach(f => sheet.addRow(f));

    const date = new Date();

    let day = String(date.getDate()).padStart(2, "0");
    let mounth = String(date.getMonth() + 1).padStart(2, "0");
    let year = date.getFullYear();

    let liveDate = `${day}-${mounth}-${year}`;

    const fileName = `Hatali_${liveDate}.xlsx`;

    res.setHeader(
        "Content-Type",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );

    res.setHeader(
        "Content-Disposition",
        `attachment; filename=${fileName}`
    );

    res.setHeader(
        "Access-Control-Expose-Headers",
        "Content-Disposition"
    );

   
    await workbook.xlsx.write(res);
    res.end();

    fs.readdirSync("./temp").forEach(file => {
        const filePath = path.join("./temp", file);
        fs.unlinkSync(filePath);
    });

});

// const PORT = process.env.PORT || 3000;
// app.listen(PORT, () => {
//     console.log("Server running:", PORT, `http://localhost:3000`);
// });

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Local: http://localhost:${PORT}`);
});