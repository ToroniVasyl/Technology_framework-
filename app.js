const http = require("http");
const config = require("./config");

// Функція логування у форматі варіанту 2
function log(level, method, path, message, status) {
  const time = new Date().toISOString();
  const logMessage =
    `time="${time}" level="${level}" method="${method}" path="${path}" message="${message}" status=${status}`;
  console.log(logMessage);
}

// Створюємо сервер
const server = http.createServer((req, res) => {

  if (req.url === "/health" && req.method === "GET") {

    const health = {
      pid: process.pid,
      nodeVersion: process.version,
      platform: process.platform,
      uptime: process.uptime(),
      memoryUsage: process.memoryUsage()
    };

    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify(health));

    // Логування запитів у development
    if (config.NODE_ENV === "development") {
      log("INFO", req.method, req.url, "Health check", 200);
    }

    return;
  }

  // === Інші маршрути / 404 ===
  res.writeHead(404);
  res.end("Not Found");

  log("ERROR", req.method, req.url, "Route not found", 404);
});

// Сервер запускається
server.listen(config.PORT, config.HOSTNAME, () => {
  console.log(`Server running at http://${config.HOSTNAME}:${config.PORT}`);

 //throw new Error("Test error");
});


function gracefulShutdown(signal) {
  console.log(`Received ${signal}. Shutting down...`);

  const timeout = setTimeout(() => {
    console.error("Force shutdown after 10 seconds");
    process.exit(1);
  }, 10000);

  server.close((err) => {
    clearTimeout(timeout);

    if (err) {
      console.error("Error during shutdown:", err);
      process.exit(1);
    }

    console.log("Server closed successfully");
    process.exit(0);
  });
}

process.on("SIGINT", gracefulShutdown);   
process.on("SIGTERM", gracefulShutdown);  

process.on("uncaughtException", (err) => {
  console.error("Uncaught Exception:", err);
  gracefulShutdown("uncaughtException");
});

process.on("unhandledRejection", (reason) => {
  console.error("Unhandled Rejection:", reason);
  gracefulShutdown("unhandledRejection");
});