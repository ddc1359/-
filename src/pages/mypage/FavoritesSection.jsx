import React from "react";
import { db } from "../../firebase";
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  where,
} from "firebase/firestore";
import { Link } from "react-router-dom";

const ROOT_CANDIDATES = [
  { name: "favorites", ownerKey: "ownerId" },
  { name: "favorites", ownerKey: "userId" }, // 혹시 저장 필드가 userId였던 경우
  { name: "wishlist", ownerKey: "ownerId" }, // 컬렉션명이 다른 경우 대비
  { name: "bookmarks", ownerKey: "ownerId" },
];

export default function FavoritesSection({ user }) {
  const [items, setItems] = React.useState([]);
  const [loaded, setLoaded] = React.useState(false); // 서브/루트 구독 시도 완료

  React.useEffect(() => {
    if (!user?.uid) return;

    // 1) 서브컬렉션: users/{uid}/favorites
    const subQ = query(
      collection(db, "users", user.uid, "favorites"),
      orderBy("createdAt", "desc")
    );

    const unsubSub = onSnapshot(
      subQ,
      (snap) => {
        const arr = snap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
          _src: "sub",
        }));
        console.log("[FAV] subcount =", arr.length);
        if (arr.length > 0) setItems(arr);
        setLoaded(true);
      },
      (err) => {
        console.error("[FAV] subcol error:", err);
        setLoaded(true);
      }
    );

    // 2) 루트 컬렉션 후보들
    const unsubs = [unsubSub];

    ROOT_CANDIDATES.forEach(({ name, ownerKey }) => {
      const base = collection(db, name);

      // createdAt 정렬 버전
      const q1 = query(
        base,
        where(ownerKey, "==", user.uid),
        orderBy("createdAt", "desc")
      );

      const unsub = onSnapshot(
        q1,
        (snap) => {
          const arr = snap.docs.map((d) => ({
            id: d.id,
            ...d.data(),
            _src: name,
          }));
          console.log(`[FAV] ${name}(${ownerKey}==uid) count=`, arr.length);
          // 서브가 비었으면 루트 결과로 대체
          setItems((prev) => (prev && prev.length > 0 ? prev : arr));
        },
        (err) => {
          console.warn(
            `[FAV] ${name} + createdAt order error -> retry without orderBy`,
            err
          );
          // 인덱스/createdAt 누락 시, orderBy 없이 재시도
          const q2 = query(base, where(ownerKey, "==", user.uid));
          const unsub2 = onSnapshot(
            q2,
            (snap2) => {
              const arr2 = snap2.docs.map((d) => ({
                id: d.id,
                ...d.data(),
                _src: name,
              }));
              console.log(`[FAV] ${name} (no orderBy) count=`, arr2.length);
              setItems((prev) => (prev && prev.length > 0 ? prev : arr2));
            },
            (err2) => {
              console.error(`[FAV] ${name} root fallback error`, err2);
            }
          );
          unsubs.push(unsub2);
        }
      );
      unsubs.push(unsub);
    });

    return () => {
      unsubs.forEach((u) => {
        try {
          u && u();
        } catch {}
      });
    };
  }, [user?.uid]);

  const remove = async (it) => {
    if (!window.confirm("이 찜을 삭제할까요?")) return;
    try {
      if (it._src === "sub") {
        await deleteDoc(doc(db, "users", user.uid, "favorites", it.id));
      } else {
        await deleteDoc(doc(db, it._src, it.id));
      }
    } catch (e) {
      console.error(e);
      alert("삭제 실패");
    }
  };

  const empty = loaded && items.length === 0;

  return (
    <section className="myp-card">
      <h2 className="myp-title">내가 찜한 여행지</h2>

      {!loaded ? (
        <div className="myp-empty-cta">
          <p>불러오는 중...</p>
        </div>
      ) : empty ? (
        <div className="myp-empty-cta">
          <p>아직 찜한 여행지가 없습니다.</p>
          <Link className="myp-btn primary" to="/explore">
            여행지 탐색하러 가기
          </Link>
        </div>
      ) : (
        <ul className="myp-grid">
          {items.map((it) => (
            <li key={it.id} className="myp-tile">
              <div className="myp-thumb">
                <img
                  src={
                    it.thumbnail ||
                    "https://via.placeholder.com/480x320?text=Place"
                  }
                  alt={it.name || "favorite"}
                />
              </div>
              <div className="myp-txt">
                <strong className="myp-name">{it.name || "이름 없음"}</strong>
                <span className="myp-sub">{it.city || ""}</span>
                <div className="myp-tags">
                  {(it.tags || []).slice(0, 5).map((t, i) => (
                    <span key={i} className="myp-chip">
                      #{t}
                    </span>
                  ))}
                </div>
                <div className="myp-row">
                  <button className="myp-btn ghost" onClick={() => remove(it)}>
                    삭제
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
