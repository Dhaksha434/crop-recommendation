const express = require("express");
const cors = require("cors");
const mysql = require("mysql2");

const app = express();

// ✅ Middleware
app.use(cors());
app.use(express.json());

// ✅ DB Connection
const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",
    database: "farmer_db"
});

db.connect(err => {
    if (err) {
        console.error("Database connection failed:", err);
    } else {
        console.log("Connected to MySQL ✅");
    }
});

// 🌾 Crop Data
const crops = [
    {
        name: "Wheat 🌾",
        soil: ["loamy", "clay"],
        season: "winter",
        water: ["medium"],
        temp: ["low", "moderate"]
    },
    {
        name: "Rice 🍚",
        soil: ["clay"],
        season: "rainy",
        water: ["high"],
        temp: ["moderate", "high"]
    },
    {
        name: "Millets 🌱",
        soil: ["sandy"],
        season: "summer",
        water: ["low"],
        temp: ["high"]
    },
    {
        name: "Sugarcane 🍃",
        soil: ["loamy"],
        season: "summer",
        water: ["high"],
        temp: ["high"]
    },
    {
        name: "Gram (Chana) 🌱",
        soil: ["clay", "loamy"],
        season: "winter",
        water: ["low", "medium"],
        temp: ["low"]
    },
    {
        name: "Maize 🌽",
        soil: ["loamy", "sandy"],
        season: "summer",
        water: ["medium"],
        temp: ["moderate", "high"]
    },
    {
        name: "Cotton 🌼",
        soil: ["black", "loamy"],
        season: "summer",
        water: ["medium"],
        temp: ["high"]
    },
    {
        name: "Wheat 🌾",
        soil: ["loamy", "clay"],
        season: "winter",
        water: ["medium"],
        temp: ["low", "moderate"]
    },
    {
        name: "Rice 🍚",
        soil: ["clay"],
        season: "rainy",
        water: ["high"],
        temp: ["moderate", "high"]
    },
    {
        name: "Millets 🌱",
        soil: ["sandy"],
        season: "summer",
        water: ["low"],
        temp: ["high"]
    },
    {
        name: "Sugarcane 🍃",
        soil: ["Red"],
        season: "summer",
        water: ["high"],
        temp: ["high"]
    },
    {
        name: "Gram (Chana) 🌱",
        soil: ["clay", "loamy"],
        season: "winter",
        water: ["low", "medium"],
        temp: ["low"]
    },

    // 🔥 NEW CROPS

    {
        name: "Maize 🌽",
        soil: ["Desert", "sandy"],
        season: "summer",
        water: ["medium"],
        temp: ["moderate", "high"]
    },
    {
        name: "Cotton 🌼",
        soil: ["black", "loamy"],
        season: "summer",
        water: ["medium"],
        temp: ["high"]
    },
    {
        name: "Groundnut 🥜",
        soil: ["sandy", "loamy"],
        season: "summer",
        water: ["low", "medium"],
        temp: ["moderate", "high"]
    },
    {
        name: "Mustard 🌼",
        soil: ["Laterate"],
        season: "winter",
        water: ["low"],
        temp: ["low"]
    },
    {
        name: "Barley 🌾",
        soil: ["loamy", "sandy"],
        season: "winter",
        water: ["low"],
        temp: ["low"]
    },
    {
        name: "Soybean 🌿",
        soil: ["loamy"],
        season: "rainy",
        water: ["medium"],
        temp: ["moderate"]
    },
    {
        name: "Tomato 🍅",
        soil: ["Alluvial"],
        season: "winter",
        water: ["medium"],
        temp: ["moderate"]
    },
    {
        name: "Potato 🥔",
        soil: ["loamy"],
        season: "winter",
        water: ["medium"],
        temp: ["low"]
    },
    {
        name: "Onion 🧅",
        soil: ["loamy", "sandy"],
        season: "winter",
        water: ["medium"],
        temp: ["moderate"]
    }
];


// ==========================
// 🔐 REGISTER API
// ==========================
app.post("/register", (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.json({ success: false, message: "Missing fields" });
    }

    const checkQuery = "SELECT * FROM users WHERE username = ?";
    
    db.query(checkQuery, [username], (err, results) => {
        if (err) {
            console.log(err);
            return res.status(500).json({ success: false });
        }

        if (results.length > 0) {
            return res.json({ success: false, message: "User already exists" });
        }

        const insertQuery = "INSERT INTO users (username, password) VALUES (?, ?)";

        db.query(insertQuery, [username, password], (err) => {
            if (err) {
                console.log(err);
                return res.status(500).json({ success: false });
            }

            res.json({ success: true });
        });
    });
});


// ==========================
// 🔐 LOGIN API
// ==========================
app.post("/login", (req, res) => {
    const { username, password } = req.body;

    const query = "SELECT * FROM users WHERE username=? AND password=?";

    db.query(query, [username, password], (err, results) => {
        if (err) {
            return res.status(500).send(err);
        }

        if (results.length > 0) {
            res.json({ success: true });
        } else {
            res.json({ success: false });
        }
    });
});


// ==========================
// 🌱 CROP PREDICTION
// ==========================
app.post("/predict-crop", (req, res) => {
    const { soil, season, water, temp } = req.body;

    let scoredCrops = [];

    crops.forEach(crop => {
        let score = 0;

        if (crop.soil.some(s => soil.includes(s))) score++;
        if (season.includes(crop.season)) score++;
        if (crop.water.some(w => water.includes(w))) score++;
        if (crop.temp.includes(temp)) score++;

        scoredCrops.push({ crop: crop.name, score });
    });

    // Sort by highest score
    scoredCrops.sort((a, b) => b.score - a.score);

    // Take top 3 crops
    let result = scoredCrops
        .slice(0, 3)
        .map(c => c.crop)
        .join(", ");

    // Save to DB
    const query = `
        INSERT INTO recommendations (soil, season, water, temp, result)
        VALUES (?, ?, ?, ?, ?)
    `;

    db.query(query, [soil, season, water, temp, result]);

    res.json({ result });
});


// ==========================
// 📊 HISTORY
// ==========================
app.get("/history", (req, res) => {
    db.query(
        "SELECT * FROM recommendations ORDER BY created_at DESC",
        (err, results) => {
            if (err) {
                res.status(500).send(err);
            } else {
                res.json(results);
            }
        }
    );
});
app.delete("/clear-history", (req, res) => {
    db.query("DELETE FROM recommendations", (err) => {
        if (err) return res.status(500).send(err);
        res.json({ success: true });
    });
});

// ==========================
// ▶️ START SERVER
// ==========================
app.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});
// ==========================
// 🤖 AI ADVICE
// ==========================
app.post("/ai-advice", (req, res) => {
    const { crop, soil, season, water, temp } = req.body;

    let advice = `🌱 Based on ${soil} soil, ${season} season, and ${water} water availability, 
the recommended crop is ${crop}. 

This crop grows well under ${temp} temperature conditions and is suitable for your environment.

💡 Tip: Ensure proper irrigation and monitor soil nutrients for better yield.`;

    res.json({ advice });
});