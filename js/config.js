// ======================================
// SSF API CONFIGURATION
// ======================================


const API_BASE_URL =

(
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1"
)

?

// Local Development Backend
"http://localhost:5000/api"

:

// Production Render Backend
"https://ssf-backend-afpj.onrender.com/api";