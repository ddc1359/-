// src/pages/mainpage.js
import "./main.css";
import "../App.css";
import React from "react";
import { useNavigate } from "react-router-dom";
import SearchBar from "./SearchBar";
import Card from "./Card";
import GoogleMapPage from "./GoogleMapPage";

export default function MainPage() {
  const navigate = useNavigate();

  // /explore로 이동(+ 필요한 필터를 쿼리로 전달)
  const goExplore = (params = {}) => {
    const sp = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && String(v).trim() !== "") {
        sp.set(k, v);
      }
    });
    const q = sp.toString();
    navigate(`/explore${q ? `?${q}` : ""}`);
    // 선택: 화면 전환 후 상단으로
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  // 키보드 접근성(Enter/Space)
  const onKeyGo = (params) => (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      goExplore(params);
    }
  };

  return (
    <div id="top">
      {/* 여행 테마 선택 섹션 */}
      <section className="section">
        <h2>좋아하는 여행지를 고르는 방법</h2>
        <p>당신에게 꼭 맞는 여행 테마를 선택하세요.</p>

        <div className="card-container">
          {/* 테마 → ExploreMVP의 THEMES 값과 매칭 */}
          <div
            className="card-link"
            role="button"
            tabIndex={0}
            onClick={() => goExplore({ theme: "힐링" })}
            onKeyDown={onKeyGo({ theme: "힐링" })}
          >
            <Card img="apple/tree.jpg" title="힐링" />
          </div>

          {/* "맛집 탐방" → theme=맛집 */}
          <div
            className="card-link"
            role="button"
            tabIndex={0}
            onClick={() => goExplore({ theme: "맛집" })}
            onKeyDown={onKeyGo({ theme: "맛집" })}
          >
            <Card img="apple/food.jpg" title="맛집 탐방" />
          </div>

          <div
            className="card-link"
            role="button"
            tabIndex={0}
            onClick={() => goExplore({ theme: "액티비티" })}
            onKeyDown={onKeyGo({ theme: "액티비티" })}
          >
            <Card img="apple/action.jpg" title="액티비티" />
          </div>

          {/* "문화유산" → theme=문화 */}
          <div
            className="card-link"
            role="button"
            tabIndex={0}
            onClick={() => goExplore({ theme: "문화" })}
            onKeyDown={onKeyGo({ theme: "문화" })}
          >
            <Card img="apple/culture.jpg" title="문화유산" />
          </div>

          {/* 동행 필터 */}
          <div
            className="card-link"
            role="button"
            tabIndex={0}
            onClick={() => goExplore({ companion: "혼자" })}
            onKeyDown={onKeyGo({ companion: "혼자" })}
          >
            <Card img="apple/solo.jpg" title="혼자 여행" />
          </div>

          <div
            className="card-link"
            role="button"
            tabIndex={0}
            onClick={() => goExplore({ companion: "가족" })}
            onKeyDown={onKeyGo({ companion: "가족" })}
          >
            <Card img="apple/family.jpg" title="가족/아이와 함께" />
          </div>

          {/* 가성비 → price=1 */}
          <div
            className="card-link"
            role="button"
            tabIndex={0}
            onClick={() => goExplore({ price: 1 })}
            onKeyDown={onKeyGo({ price: 1 })}
          >
            <Card img="apple/money.jpg" title="가성비 여행" />
          </div>
        </div>
      </section>

      {/* 추천 여행지 섹션 (기존 유지) */}
      <section id="recent" className="section">
        <h3>
          추천 여행지 <span id="store">요즘 뜨고 있는 여행지</span>
        </h3>

        <div className="cluster">
          <img
            src="apple/jeju.jpg"
            width="350"
            height="430"
            alt="jeju"
            className="border"
            loading="lazy"
          />
          <div className="text">
            <h2 className="pro">제주도</h2>
            <h3>
              <span className="gra">사계절 내내 인기 있는 섬</span>
              <br />
              <span className="pro">자연과 감성이 공존하는 힐링 명소</span>
            </h3>
          </div>
        </div>

        <div className="cluster">
          <img
            src="apple/busan.jpg"
            width="350"
            height="430"
            alt="busan"
            className="border"
            loading="lazy"
          />
          <div className="text">
            <h2>부산</h2>
            <h3>
              <span className="gra">야경이 아름다운 도시</span>
              <br />
              <span>넓은 해변과 고층 빌딩의 조화</span>
            </h3>
          </div>
        </div>

        <div className="cluster">
          <img
            src="apple/yusu.jpg"
            width="350"
            height="430"
            alt="yeosu"
            className="border"
            loading="lazy"
          />
          <div className="text">
            <h2>여수</h2>
            <h3>
              <span>낭만적인 야경</span>
              <br />
              <span>맛있는 해산물과 낭만포차</span>
            </h3>
          </div>
        </div>
      </section>

      {/* Google 지도 섹션 */}
      <section className="section">
        <div style={{ height: 500, width: "100%", marginTop: 10 }}>
          <GoogleMapPage />
        </div>
      </section>
    </div>
  );
}
