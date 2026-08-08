"use strict";

const IS_LOCAL =
    location.hostname === "localhost" ||
    location.hostname === "127.0.0.1";

const API_BASE_URL = IS_LOCAL
    ? "http://localhost:5000/api"
    : "https://ssf-backend-afpj.onrender.com/api";