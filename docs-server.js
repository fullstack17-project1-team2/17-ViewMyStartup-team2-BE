import express from "express";
import swaggerUi from "swagger-ui-express";
import swaggerSpec from "./swagger.js";

const app = express();
const port = Number(process.env.DOCS_PORT || 3002);

app.get("/", (_req, res) => res.redirect("/api-docs"));
app.get("/openapi.json", (_req, res) => res.json(swaggerSpec));
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.listen(port, "127.0.0.1", () => {
  console.log(`Swagger 문서: http://localhost:${port}/api-docs`);
});
