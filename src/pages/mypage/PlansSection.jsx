import React from "react";
import { db } from "../../firebase";
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
} from "firebase/firestore";
import { Link, useNavigate } from "react-router-dom"; // ✅ useNavigate 추가

export default function PlansSection({ user }) {
  const [plans, setPlans] = React.useState([]);
  const navigate = useNavigate(); // ✅ 네비게이터 선언

  React.useEffect(() => {
    const q = query(
      collection(db, "users", user.uid, "plans"),
      orderBy("createdAt", "desc")
    );
    const off = onSnapshot(q, (snap) =>
      setPlans(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    );
    return () => off();
  }, [user?.uid]);

  const remove = async (id) => {
    if (!window.confirm("이 일정을 삭제할까요?")) return;
    await deleteDoc(doc(db, "users", user.uid, "plans", id));
  };

  return (
    <section className="myp-card">
      <h2 className="myp-title">내 일정</h2>
      {plans.length === 0 ? (
        <div className="myp-empty-cta">
          <p>아직 생성된 일정이 없습니다.</p>
          <Link className="myp-btn primary" to="/wizard">
            일정 생성하기
          </Link>
        </div>
      ) : (
        <div className="myp-list">
          {plans.map((p) => (
            <article key={p.id} className="myp-plan">
              <h3 className="myp-plan-title">{p.title || "무제 일정"}</h3>

              <div className="myp-plan-head">
                <div className="myp-row">
                  {/* ✅ 상세보기 버튼 추가 */}
                  <button
                    className="myp-btn primary"
                    onClick={() => navigate(`/plan/${p.id}`)}
                  >
                    상세보기
                  </button>
                  <button
                    className="myp-btn ghost"
                    onClick={() => remove(p.id)}
                  >
                    삭제
                  </button>
                </div>
              </div>

              {Array.isArray(p.days) && p.days.length > 0 && (
                <ol className="myp-days">
                  {p.days.map((d, i) => (
                    <li key={i}>
                      <strong>
                        Day {i + 1}
                        {d.date ? ` · ${d.date}` : ""}
                      </strong>
                      <ul className="myp-day-items">
                        {(d.items || []).map((it, k) => (
                          <li key={k}>
                            {it.time ? `[${it.time}] ` : ""}
                            {it.name || it.place}
                            {it.note ? ` — ${it.note}` : ""}
                          </li>
                        ))}
                      </ul>
                    </li>
                  ))}
                </ol>
              )}

              {p.summary && <p className="myp-summary">{p.summary}</p>}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
