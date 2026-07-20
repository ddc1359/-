import express from "express";
import axios from "axios";
import cors from "cors";

const app = express();
app.use(cors()); // 모든 React 요청 허용

const GOOGLE_API_KEY = "AIzaSyBivP7mjjQa4svGpZodd1FFPI3o3dyKKIA";

app.get("/api/photo", async (req, res) => {
  const query = req.query.query; // 예: query=부산 해운대
  if (!query) return res.status(400).json({ error: "검색어가 없습니다." });

  try {
    // ✅ Google Place Search
    const findUrl =
      "https://maps.googleapis.com/maps/api/place/findplacefromtext/json";
    const { data } = await axios.get(findUrl, {
      params: {
        input: query,
        inputtype: "textquery",
        fields: "photos",
        key: GOOGLE_API_KEY,
      },
    });

    const photoRef = data?.candidates?.[0]?.photos?.[0]?.photo_reference;
    if (!photoRef) return res.json({ photoUrl: null });

    // ✅ 실제 이미지 URL 생성
    const photoUrl = `https://maps.googleapis.com/maps/api/place/photo?maxwidth=800&photo_reference=${photoRef}&key=${GOOGLE_API_KEY}`;
    res.json({ photoUrl });
  } catch (err) {
    console.error("🔥 Google API Error:", err.message);
    res.status(500).json({ error: "Google API 요청 실패" });
  }
});

const PORT = 8080;
app.listen(PORT, () => console.log(`✅ 서버 실행됨: http://localhost:${PORT}`));
