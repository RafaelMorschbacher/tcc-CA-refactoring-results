import app from "./app";

const port = process.env.PORT ? parseInt(process.env.PORT) : 3000;

app.listen(port, () => {
  console.log(`Express Server initiated listening on port ${port}`);
});

process.on("SIGTERM", () => {
  console.log("SIGTERM received");
  process.exit();
});

process.on("SIGINT", () => {
  console.log("SIGINT received");
  process.exit();
});
