const express = require("express");
const multer = require("multer");
const pdfParse = require("pdf-parse");
const fs = require("fs");
const path = require("path");
const db = require("../lib/db");
const { callLLMForResumeAnalysis } = require("../lib/llm");

const router = express.Router();
const uploadDir = path.join(__dirname, "..", "uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

const upload = multer({ dest: uploadDir });

// POST /api/resume/upload
router.post("/upload", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });
    if (req.file.mimetype !== "application/pdf") {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ error: "Only PDFs allowed" });
    }

    const dataBuffer = fs.readFileSync(req.file.path);
    const parsed = await pdfParse(dataBuffer);
    const text = parsed.text || "";

    const analysis = await callLLMForResumeAnalysis(text);

    const insertQuery = `INSERT INTO resumes (file_name, raw_text, analysis_json) VALUES (?, ?, ?)`;
    db.run(
      insertQuery,
      [req.file.originalname, text, JSON.stringify(analysis)],
      function (err) {
        try {
          fs.unlinkSync(req.file.path);
        } catch (e) {}

        if (err) {
          console.error(err);
          return res.status(500).json({ error: "DB insert failed" });
        }
        res.json({ id: this.lastID, analysis });
      }
    );
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// GET /api/resume/history
router.get("/history", (req, res) => {
  const query = `SELECT id, file_name,
    json_extract(analysis_json, '$.personal.name') AS name,
    json_extract(analysis_json, '$.personal.email') AS email,
    created_at
    FROM resumes ORDER BY created_at DESC`;

  db.all(query, [], (err, rows) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: "DB error" });
    }
    res.json(rows);
  });
});

// GET /api/resume/:id
router.get("/:id", (req, res) => {
  db.get(`SELECT * FROM resumes WHERE id = ?`, [req.params.id], (err, row) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: "DB error" });
    }
    if (!row) return res.status(404).json({ error: "Not found" });

    try {
      row.analysis_json = JSON.parse(row.analysis_json);
    } catch (e) {
      row.analysis_json = {};
    }

    res.json(row);
  });
});

module.exports = router;
