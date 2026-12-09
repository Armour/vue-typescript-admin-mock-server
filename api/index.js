"use strict";
const fs = require("fs");
const http = require("http");
const path = require("path");
const express = require("express");
const compression = require("compression");
const morgan = require("morgan");
const cors = require("cors");
const yaml = require("js-yaml");
const api = require("./api");
const { accessTokenAuth } = require("./security");
const { connector, summarise } = require("swagger-routes-express");

const app = express();
const port = process.env.PORT || 9528;

// Compression
app.use(compression());
// Logger
app.use(morgan("dev"));
// Enable CORS
app.use(cors());
// POST, PUT, DELETE body parser
app.use(express.json({ limit: "20mb" }));
app.use(express.urlencoded({
    limit: "20mb",
    extended: false
}));
// No cache
app.use((req, res, next) => {
    res.header("Cache-Control", "private, no-cache, no-store, must-revalidate");
    res.header("Pragma", "no-cache");
    res.header("Expires", "-1");
    next();
});

// Read swagger config file
const apiDefinition = yaml.load(fs.readFileSync(path.resolve(__dirname, "swagger.yml"), "utf8"));

// Create mock functions based on swaggerConfig
const options = {
    security: {
        AccessTokenAuth: accessTokenAuth
    }
};
const connectSwagger = connector(api, apiDefinition, options);
connectSwagger(app);

// Print swagger router api summary
const apiSummary = summarise(apiDefinition);
console.log(apiSummary);

// Catch 404 error
app.use((req, res) => {
    const err = new Error("Not Found");
    res.status(404).json({
        message: err.message,
        error: err
    });
});

// Export Express app for Vercel serverless runtime and tests
module.exports = app;

if (require.main === module) {
    // Create HTTP server.
    const server = http.createServer(app);
    // Listen on provided port, on all network interfaces.
    server.listen(port);
    server.on("error", onError);
    console.log("Mock server started on port " + port + "!");
}

// Event listener for HTTP server "error" event.
function onError(error) {
    if (error.syscall !== "listen") {
        throw error;
    }
    const bind = typeof port === "string" ? "Pipe " + port : "Port " + port;
    // handle specific listen errors with friendly messages
    switch (error.code) {
        case "EACCES":
            console.error("Express ERROR (app) : %s requires elevated privileges", bind);
            process.exit(1);
        case "EADDRINUSE":
            console.error("Express ERROR (app) : %s is already in use", bind);
            process.exit(1);
        default:
            throw error;
    }
}
