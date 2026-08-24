const express = require("express");
const multer = require("multer");
const crypto = require("crypto");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

const upload = multer({
    storage: multer.memoryStorage()
});

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true }));

// Public folder
app.use(express.static(path.join(__dirname, "Public")));

// Home page
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "Public", "index.html"));
});

// ================= AES KEY =================

function createKey(password) {
    return crypto
        .createHash("sha256")
        .update(password)
        .digest();
}

// ================= ENCRYPT =================

app.post("/encrypt", upload.single("file"), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                error: "No file selected."
            });
        }

        if (!req.body.password) {
            return res.status(400).json({
                success: false,
                error: "Password is required."
            });
        }

        const key = createKey(req.body.password);
        const iv = crypto.randomBytes(16);

        const cipher = crypto.createCipheriv(
            "aes-256-cbc",
            key,
            iv
        );

        const encrypted = Buffer.concat([
            cipher.update(req.file.buffer),
            cipher.final()
        ]);

        const finalData = Buffer.concat([
            iv,
            encrypted
        ]);

        const base64Data = finalData.toString("base64");

        res.json({
            success: true,
            result: base64Data,
            file: base64Data,
            fileName: req.file.originalname,
            originalName: req.file.originalname
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            error: "Encryption failed."
        });
    }
});

// ================= DECRYPT =================

app.post("/decrypt", upload.single("file"), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                error: "No encrypted file selected."
            });
        }

        if (!req.body.password) {
            return res.status(400).json({
                success: false,
                error: "Password is required."
            });
        }

        const encryptedData = req.file.buffer;

        if (encryptedData.length < 17) {
            return res.status(400).json({
                success: false,
                error: "Invalid encrypted file."
            });
        }

        const iv = encryptedData.subarray(0, 16);
        const encryptedContent = encryptedData.subarray(16);

        const key = createKey(req.body.password);

        const decipher = crypto.createDecipheriv(
            "aes-256-cbc",
            key,
            iv
        );

        const decrypted = Buffer.concat([
            decipher.update(encryptedContent),
            decipher.final()
        ]);

        let originalName = req.file.originalname;

        if (originalName.toLowerCase().endsWith(".aes")) {
            originalName = originalName.slice(0, -4);
        }

        const decryptedBase64 = decrypted.toString("base64");

        res.json({
            success: true,
            result: decryptedBase64,
            file: decryptedBase64,
            fileName: originalName,
            originalName: originalName
        });

    } catch (error) {
        console.error(error);

        res.status(400).json({
            success: false,
            error: "Decryption failed. Wrong password or invalid encrypted file."
        });
    }
});

// ================= SERVER START =================

app.listen(PORT, () => {
    console.log("=================================");
    console.log("AES SECURE FILE");
    console.log("Server running at:");
    console.log(`http://localhost:${PORT}`);
    console.log("=================================");
});