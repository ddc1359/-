// src/pages/mypage/ProfileSection.jsx
import React from "react";
import { db, storage } from "../../firebase";
import {
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { updateProfile } from "firebase/auth";

export default function ProfileSection({ user }) {
  const [form, setForm] = React.useState({
    displayName: "",
    bio: "",
    interestsText: "",
  });
  const [profileURL, setProfileURL] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  // ✅ onSnapshot으로 오프라인/캐시 친화적으로 변경
  React.useEffect(() => {
    if (!user?.uid) return;
    const pRef = doc(db, "users", user.uid);

    const unsub = onSnapshot(
      pRef,
      { includeMetadataChanges: true },
      async (snap) => {
        if (!snap.exists()) {
          // 문서가 없으면 생성 (오프라인이면 로컬 큐에 기록됨)
          try {
            await setDoc(
              pRef,
              {
                uid: user.uid,
                displayName: user.displayName || "",
                bio: "",
                interests: [],
                photoURL: user.photoURL || "",
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
              },
              { merge: true }
            );
            // setDoc 직후 snap은 캐시 기준이므로 화면도 즉시 채워줌
            setProfileURL(user.photoURL || "");
            setForm((s) => ({ ...s, displayName: user.displayName || "" }));
          } catch (e) {
            // 오프라인이어도 setDoc은 큐에 쌓여서 에러 없이 지나가는게 일반적이지만,
            // 환경에 따라 예외가 보일 수 있어 방어만 해둠
            console.debug("[PROFILE] setDoc queued/offline:", e?.message || e);
          }
        } else {
          const d = snap.data() || {};
          setProfileURL(d.photoURL || "");
          setForm({
            displayName: d.displayName || "",
            bio: d.bio || "",
            interestsText: Array.isArray(d.interests)
              ? d.interests.join(", ")
              : "",
          });
        }
      },
      (err) => {
        console.error("[PROFILE] onSnapshot error:", err);
        // 이 줄이 뜨던 "client is offline" 문제를 여기에서 흡수 (UI에는 토스트만)
        // alert("프로필을 불러오지 못했어요. 네트워크를 확인해 주세요.");
      }
    );

    return () => unsub();
  }, [user?.uid]);

  const onFile = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size / 1024 > 2048) return alert("이미지 최대 2MB까지 업로드 가능");
    setBusy(true);
    try {
      const r = ref(storage, `users/${user.uid}/avatar.jpg`);
      await uploadBytes(r, f);
      const url = await getDownloadURL(r);
      await updateProfile(user, { photoURL: url });
      await updateDoc(doc(db, "users", user.uid), {
        photoURL: url,
        updatedAt: serverTimestamp(),
      });
      setProfileURL(url);
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const interests = (form.interestsText || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 20);

      if (form.displayName !== user.displayName) {
        await updateProfile(user, { displayName: form.displayName });
      }
      await updateDoc(doc(db, "users", user.uid), {
        displayName: form.displayName,
        bio: form.bio,
        interests,
        updatedAt: serverTimestamp(),
      });
      alert("저장되었습니다.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="myp-card">
      <h2 className="myp-title">회원정보 수정</h2>
      <form className="myp-form" onSubmit={onSubmit}>
        <div className="myp-profile-row">
          <div className="myp-avatar">
            <img
              src={
                profileURL ||
                "https://via.placeholder.com/160x160.png?text=Avatar"
              }
              alt="avatar"
            />
            <label className="myp-btn outline">
              사진 변경
              <input type="file" accept="image/*" hidden onChange={onFile} />
            </label>
          </div>
          <div className="myp-fields">
            <label className="myp-field">
              <span>닉네임</span>
              <input
                value={form.displayName}
                onChange={(e) =>
                  setForm((s) => ({ ...s, displayName: e.target.value }))
                }
                maxLength={20}
                placeholder="예) 떠나보자"
              />
            </label>
            <label className="myp-field">
              <span>소개</span>
              <textarea
                value={form.bio}
                onChange={(e) =>
                  setForm((s) => ({ ...s, bio: e.target.value }))
                }
                rows={4}
                maxLength={500}
                placeholder="간단한 자기소개"
              />
            </label>
            <label className="myp-field">
              <span>관심사 (쉼표로 구분)</span>
              <input
                value={form.interestsText}
                onChange={(e) =>
                  setForm((s) => ({ ...s, interestsText: e.target.value }))
                }
                placeholder="서울, 카페, 야경, 트레킹"
              />
              <small className="myp-hint">최대 20개</small>
            </label>
            <div className="myp-actions">
              <button className="myp-btn primary" disabled={busy}>
                {busy ? "저장 중…" : "저장"}
              </button>
            </div>
          </div>
        </div>
      </form>
    </section>
  );
}
