import React, { useEffect, useState } from "react";
import { auth, db } from "../firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import {
  collection,
  onSnapshot,
  orderBy,
  query,
  deleteDoc,
  doc,
} from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import "./mypage/mypage.css";

export default function MyPage() {
  const [user, setUser] = useState(null);
  const [plans, setPlans] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const navigate = useNavigate();

  // ✅ 로그인 여부 감시
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) setUser(currentUser);
      else {
        alert("로그인이 필요합니다.");
        navigate("/login");
      }
    });
    return () => unsub();
  }, [navigate]);

  // ✅ 일정 목록 실시간
  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, "users", user.uid, "plans"),
      orderBy("createdAt", "desc")
    );
    return onSnapshot(q, (snap) =>
      setPlans(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    );
  }, [user]);

  // ✅ 찜 목록 실시간
  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, "users", user.uid, "favorites"),
      orderBy("createdAt", "desc")
    );
    return onSnapshot(q, (snap) =>
      setFavorites(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    );
  }, [user]);

  const handleLogout = async () => {
    await signOut(auth);
    alert("로그아웃 되었습니다.");
    navigate("/");
  };

  const removePlan = async (id) => {
    if (window.confirm("정말 삭제하시겠습니까?")) {
      await deleteDoc(doc(db, "users", user.uid, "plans", id));
    }
  };

  const removeFavorite = async (id) => {
    if (window.confirm("찜 목록에서 삭제하시겠습니까?")) {
      await deleteDoc(doc(db, "users", user.uid, "favorites", id));
    }
  };

  if (!user) return null;

  return (
    <div className="mypage-container">
      <h2>마이페이지</h2>

      <div className="mypage-header">
        <p>
          <strong>{user.email}</strong> 님 환영합니다 👋
        </p>
        <button onClick={handleLogout}>로그아웃</button>
      </div>

      {/* 🗓 나의 여행 일정 */}
      <section className="mypage-section">
        <h3>🗓 나의 여행 일정</h3>
        {plans.length === 0 ? (
          <p className="empty">저장된 일정이 없습니다.</p>
        ) : (
          <ul className="mypage-list">
            {plans.map((p) => (
              <li key={p.id} className="mypage-item">
                <div>
                  <h4>{p.title || "제목 없음"}</h4>
                  <p>{p.summary || "AI로 생성된 일정"}</p>
                </div>

                <div className="mypage-buttons">
                  {/* ✅ 상세보기 버튼 추가 */}
                  <button onClick={() => navigate(`/plan/${p.id}`)}>
                    상세보기
                  </button>
                  <button onClick={() => removePlan(p.id)}>삭제</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* ❤️ 찜한 여행지 */}
      <section className="mypage-section">
        <h3>❤️ 찜한 여행지</h3>
        {favorites.length === 0 ? (
          <p className="empty">찜한 여행지가 없습니다.</p>
        ) : (
          <div className="fav-grid">
            {favorites.map((f) => (
              <div key={f.id} className="fav-card">
                <img
                  src={f.thumbnail || "/apple/default.jpg"}
                  alt={f.name}
                  className="fav-img"
                />
                <div className="fav-info">
                  <h4>{f.name}</h4>
                  <p className="city">{f.city}</p>
                  <div className="tags">
                    {f.tags?.map((t) => (
                      <span key={t} className="tag">
                        #{t}
                      </span>
                    ))}
                  </div>
                  <button
                    className="remove-btn"
                    onClick={() => removeFavorite(f.id)}
                  >
                    삭제
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
