// src/App.js
import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import MainPage from "./pages/mainpage";
import MyPage from "./pages/MyPage";
import GoogleMapPage from "./pages/GoogleMapPage";
import ExploreMVP from "./pages/ExploreMVP";
import PlanWizard from "./pages/PlanWizard";
import PlanDetail from "./pages/mypage/PlanDetail";
// ✅ 경로를 mypage 기준으로 변경

import Header from "./components/Header";
import PlaceDetail from "./pages/PlaceDetail"; // ✅ 중복 제거 후 유지

function App() {
  return (
    <Router>
      <Header />
      <Routes>
        <Route path="/" element={<MainPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/mypage" element={<MyPage />} />
        <Route path="/map" element={<GoogleMapPage />} />
        <Route path="/explore" element={<ExploreMVP />} />
        <Route path="/wizard" element={<PlanWizard />} />
        <Route path="/plan/:id" element={<PlanDetail />} />{" "}
        {/* ✅ 일정 상세보기 */}
        <Route path="/place/:id" element={<PlaceDetail />} />{" "}
        {/* ✅ 여행지 상세보기 */}
      </Routes>
    </Router>
  );
}

export default App;
