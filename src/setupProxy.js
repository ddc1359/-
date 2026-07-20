// src/setupProxy.js
const { createProxyMiddleware } = require("http-proxy-middleware");

module.exports = function (app) {
  app.use(
    "/kcisa",
    createProxyMiddleware({
      target: "https://api.kcisa.kr", // KCISA 실제 서버
      changeOrigin: true,
      pathRewrite: { "^/kcisa": "" }, // "/kcisa" 제거
      secure: false,
    })
  );
};
