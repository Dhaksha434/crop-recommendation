// 🌡 Get temperature category (SAFE)
async function getTemperatureCategory(city) {
    try {
        if (!city) return "moderate";

        const apiKey = "a07b4d3ee7d21e7f5be6ab68c87412b8Y";
        const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;

        let response = await fetch(url);
        let data = await response.json();

        if (!data.main) return "moderate";

        let temp = data.main.temp;

        // 👇 ADD THIS LINE (UI DISPLAY)
        if (document.getElementById("tempDisplay")) {
            document.getElementById("tempDisplay").innerText =
                "🌡 Temperature: " + temp + "°C";
        }

        if (temp < 20) return "low";
        else if (temp < 30) return "moderate";
        else return "high";

    } catch (error) {
        return "moderate";
    }
}
async function getRecommendation() {
    let soil = document.getElementById("soil").value;
    let season = document.getElementById("season").value;
    let water = document.getElementById("water").value;
    let city = document.getElementById("city").value;

    if (!soil || !season || !water || !city) {
        alert("Please fill all fields");
        return;
    }

    try {
        let temp = await getTemperatureCategory(city);

        let response = await fetch("http://localhost:3000/predict-crop", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ soil, season, water, temp })
        });

        let data = await response.json();

        document.getElementById("result").innerText =
            "Recommended Crop: " + data.result;

    } catch (error) {
        console.error(error);
        document.getElementById("result").innerText =
            "Error connecting to server ❌";
    }
}

// 🚀 Go to result page (ONLY navigation, no API call)
function goToResult() {
   let soil = document.getElementById("soil").value.toLowerCase().trim();
let season = document.getElementById("season").value.toLowerCase().trim();
let water = document.getElementById("water").value.toLowerCase().trim();
let city = document.getElementById("city").value.trim();

    if (!soil || !season || !water || !city) {
        alert("Please fill all fields");
        return;
    }

    localStorage.setItem("soil", soil);
    localStorage.setItem("season", season);
    localStorage.setItem("water", water);
    localStorage.setItem("city", city);

    sessionStorage.removeItem("alreadyLoaded");

    window.location.href = "result.html";
}


// 🌱 RESULT PAGE LOGIC (ONLY PLACE WHERE API IS CALLED)
window.onload = async function () {

    if (window.location.pathname.includes("result.html")) {

        // 🚫 STOP duplicate calls
        if (sessionStorage.getItem("alreadyLoaded")) return;
        sessionStorage.setItem("alreadyLoaded", "true");

        let soil = localStorage.getItem("soil");
        let season = localStorage.getItem("season");
        let water = localStorage.getItem("water");
        let city = localStorage.getItem("city");

        try {
            let temp = await getTemperatureCategory(city);

            // 🌱 Fetch crop (ONLY ONCE)
            let response = await fetch("http://localhost:3000/predict-crop", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ soil, season, water, temp })
            });

            let data = await response.json();

            document.getElementById("result").innerText = data.result;

            // 🤖 Fetch AI advice
            let aiResponse = await fetch("http://localhost:3000/ai-advice", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    soil,
                    season,
                    water,
                    temp,
                    crop: data.result
                })
            });

            let aiData = await aiResponse.json();

            document.getElementById("aiAdvice").innerText = aiData.advice;

        } catch (error) {
            console.error(error);
            document.getElementById("result").innerText = "Error ❌";
        }
    }

    // 📜 Load history only in history page
    if (window.location.pathname.includes("history.html")) {
        loadHistory();
    }
};


// 🔙 Navigation
function goHome() {
    window.location.href = "index.html";
}

function goToHistory() {
    window.location.href = "history.html";
}


// 🧹 Clear history
async function clearHistory() {
    if (!confirm("Are you sure you want to clear all history?")) return;

    try {
        await fetch("http://localhost:3000/clear-history", {
            method: "DELETE"
        });

        alert("History cleared ✅");

    } catch (error) {
        alert("Error clearing history ❌");
    }
}


// 📜 Load history
async function loadHistory() {
    try {
        let response = await fetch("http://localhost:3000/history");
        let data = await response.json();

        let html = "<h2>Previous Recommendations</h2>";

        html += `
        <table style="width:100%; border-collapse: collapse;">
        <tr style="background:#4CAF50; color:white;">
            <th>Soil</th>
            <th>Season</th>
            <th>Water</th>
            <th>Temp</th>
            <th>Result</th>
            <th>Time</th>
        </tr>
        `;

        data.forEach(row => {
            html += `
            <tr style="text-align:center;">
                <td>${row.soil}</td>
                <td>${row.season}</td>
                <td>${row.water}</td>
                <td>${row.temp || "-"}</td>
                <td>${row.result}</td>
                <td>${new Date(row.created_at).toLocaleString()}</td>
            </tr>
            `;
        });

        html += "</table>";

        document.getElementById("history").innerHTML = html;

    } catch (error) {
        document.getElementById("history").innerText = "Error ❌";
    }
}