// src/utils/userData.js
import { db } from "../firebase";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";

/** 일정 저장: users/{uid}/plans */
export async function savePlan(uid, plan) {
  // plan: { title, days:[{date, items:[{time, place, note}]}], summary }
  const ref = await addDoc(collection(db, "users", uid, "plans"), {
    ...plan,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

/** (참고) 찜 추가: users/{uid}/favorites */
export async function addFavorite(uid, fav) {
  // fav: { placeId, name, city, thumbnail, tags:[] }
  const ref = doc(collection(db, "users", uid, "favorites"));
  await setDoc(ref, {
    ...fav,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}
