import React, { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "../firebase";
import "../App.css";
import "../pages/main.css";

export default function Header() {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, setUser);
    return () => unsub();
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    alert("로그아웃 되었습니다.");
    navigate("/");
  };

  // 숨길 경로 지정
  const hideOn = ["/login", "/register"];
  const shouldHide = hideOn.includes(pathname);

  return (
    <>
      {!shouldHide && (
        <header className="header">
          <div className="header-inner">
            <Link to="/" className="logo-link" aria-label="홈으로 이동">
              <img
                src="apple/logo.png"
                className="img"
                width="120"
                height="120"
                alt="logo"
              />
            </Link>

            <nav className="block">
              <ul>
                <li className="block">
                  <Link to="/explore">여행지 탐색</Link>
                </li>
                <li className="block">
                  <Link to="/wizard">AI 일정 만들기</Link>
                </li>
                <li className="block">
                  <Link to="/map">지도</Link>
                </li>
                <li className="block">
                  {user ? (
                    <>
                      <Link to="/mypage" style={{ marginRight: 10 }}>
                        마이페이지
                      </Link>
                      <span
                        onClick={handleLogout}
                        style={{ cursor: "pointer" }}
                      >
                        로그아웃
                      </span>
                    </>
                  ) : (
                    <Link to="/login">로그인</Link>
                  )}
                </li>
              </ul>
            </nav>
          </div>
        </header>
      )}
    </>
  );
}
