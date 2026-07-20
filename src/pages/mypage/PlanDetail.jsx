import React, { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import useAuthUser from "../../hooks/useAuthUser";
import { db } from "../../firebase";
import { doc, onSnapshot } from "firebase/firestore";

export default function PlanDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuthUser();

  // ✅ MyPage에서 전달된 데이터 즉시 표시
  const [plan, setPlan] = useState(location.state || null);
  const [loading, setLoading] = useState(!location.state);
  const [syncing, setSyncing] = useState(false); // 🔸 동기화 표시용

  useEffect(() => {
    if (!user) return;
    const ref = doc(db, "users", user.uid, "plans", id);

    // ✅ 실시간 구독 — 캐시 즉시 표시 + 서버 갱신 자동 반영
    const unsub = onSnapshot(
      ref,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setPlan((prev) => {
            if (!prev) return data;
            // 🔸 이전 데이터와 같으면 굳이 리렌더 안 함
            if (JSON.stringify(prev) !== JSON.stringify(data)) {
              setSyncing(true);
              setTimeout(() => setSyncing(false), 700);
              return data;
            }
            return prev;
          });
        } else {
          alert("❌ 해당 일정을 찾을 수 없습니다.");
          navigate(-1);
        }
        setLoading(false);
      },
      (error) => {
        console.error("🔥 onSnapshot 오류:", error);
        setLoading(false);
      }
    );

    return () => unsub();
  }, [id, user, navigate]);

  if (loading)
    return <p style={styles.loading}>📡 일정 불러오는 중... (캐시 확인 중)</p>;

  if (!plan)
    return <p style={styles.loading}>❌ 일정 데이터를 찾을 수 없습니다.</p>;

  return (
    <div style={styles.page}>
      <button style={styles.backBtn} onClick={() => navigate(-1)}>
        ← 뒤로가기
      </button>

      <h1 style={{ color: "#ff7f30" }}>{plan.title}</h1>
      <p>{plan.summary}</p>

      {/* 🔸 동기화 표시 */}
      {syncing && (
        <p style={{ fontSize: 13, color: "#ff7f30", marginTop: -10 }}>
          🔄 최신 데이터 동기화 중...
        </p>
      )}

      {plan.meta && (
        <div style={styles.metaBox}>
          <p>📍 도시: {plan.meta.city}</p>
          <p>📅 여행일수: {plan.meta.days}일</p>
          <p>💰 예산: {plan.meta.budget}</p>
          <p>🏃 페이스: {plan.meta.pace}</p>
          <p>🎨 테마: {plan.meta.themes?.join(", ")}</p>
          <p>👥 동행: {plan.meta.companions}</p>
        </div>
      )}

      {plan.tips?.length > 0 && (
        <>
          <h3>💡 여행 팁</h3>
          <ul>
            {plan.tips.map((t, i) => (
              <li key={i}>{t}</li>
            ))}
          </ul>
        </>
      )}

      <h2 style={{ color: "#ff7f30", marginTop: 30 }}>📅 상세 일정</h2>
      {plan.days?.map((d, i) => (
        <div key={i} style={styles.dayCard}>
          <h3>{d.title}</h3>
          <ol>
            {d.items?.map((it, j) => (
              <li key={j}>
                <b style={{ color: "#ff7f30" }}>{it.time}</b> · {it.name} (
                {it.type}){it.note && <span> — {it.note}</span>}
              </li>
            ))}
          </ol>
        </div>
      ))}
    </div>
  );
}

const styles = {
  page: {
    maxWidth: 900,
    margin: "40px auto",
    padding: 20,
    background: "#fff",
    borderRadius: 16,
    boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
  },
  backBtn: {
    background: "#ff7f30",
    color: "#fff",
    border: "none",
    borderRadius: 8,
    padding: "8px 14px",
    cursor: "pointer",
    marginBottom: 20,
  },
  metaBox: {
    background: "#fff8f2",
    padding: 12,
    borderRadius: 10,
    marginBottom: 20,
    lineHeight: 1.6,
  },
  dayCard: {
    background: "#fffaf4",
    borderRadius: 10,
    padding: 12,
    marginTop: 10,
    boxShadow: "0 1px 4px rgba(255,127,48,0.1)",
  },
  loading: {
    textAlign: "center",
    color: "#ff7f30",
    marginTop: 100,
  },
};
