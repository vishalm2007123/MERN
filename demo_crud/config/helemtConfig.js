const corsConfig = {
    origin: "http://localhost:5656",
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
};
module.exports = corsConfig;    