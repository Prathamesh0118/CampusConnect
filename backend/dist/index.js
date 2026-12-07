"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const client_1 = require("@prisma/client");
const auth_1 = __importDefault(require("./routes/auth"));
const events_1 = __importDefault(require("./routes/events"));
const recommendations_1 = __importDefault(require("./routes/recommendations"));
dotenv_1.default.config();
const app = (0, express_1.default)();
const prisma = new client_1.PrismaClient();
app.use((0, cors_1.default)());
app.use(express_1.default.json());
app.use((req, _res, next) => {
    // attach prisma client for simple demo; in larger apps use DI
    req.prisma = prisma;
    next();
});
app.use("/api/auth", auth_1.default);
app.use("/api/events", events_1.default);
app.use("/api/recommendations", recommendations_1.default);
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
    console.log(`CampusConnect backend running on http://localhost:${PORT}`);
});
