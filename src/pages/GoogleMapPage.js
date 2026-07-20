import React, { useEffect, useRef, useState } from "react";
import useAuthUser from "../hooks/useAuthUser";
import { db } from "../firebase";
import { collection, onSnapshot, deleteDoc, doc } from "firebase/firestore";

const loadGoogleMaps = (apiKey) =>
  new Promise((resolve, reject) => {
    if (window.google && window.google.maps) return resolve();
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}`;
    script.async = true;
    script.onload = resolve;
    script.onerror = reject;
    document.head.appendChild(script);
  });

export default function FavoritesMap() {
  const { user } = useAuthUser();
  const mapRef = useRef(null);
  const [favorites, setFavorites] = useState([]);
  const [selected, setSelected] = useState(null);
  const [map, setMap] = useState(null);

  useEffect(() => {
    if (!user) return;
    const q = collection(db, "users", user.uid, "favorites");
    const unsub = onSnapshot(q, (snap) => {
      const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setFavorites(data);
    });
    return unsub;
  }, [user]);

  useEffect(() => {
    const loadMap = async () => {
      await loadGoogleMaps(process.env.REACT_APP_GOOGLE_MAPS_API_KEY);
      const mapInstance = new window.google.maps.Map(mapRef.current, {
        center: { lat: 36.5, lng: 127.8 },
        zoom: 7,
      });
      setMap(mapInstance);
    };
    loadMap();
  }, []);

  useEffect(() => {
    if (!map || !favorites.length) return;
    if (map._markers) map._markers.forEach((m) => m.setMap(null));
    map._markers = [];

    favorites.forEach((p) => {
      if (p.lat == null || p.lng == null) return;
      const marker = new window.google.maps.Marker({
        position: { lat: Number(p.lat), lng: Number(p.lng) },
        map,
        title: p.name,
      });
      marker.addListener("click", () => setSelected(p));
      map._markers.push(marker);
    });
  }, [map, favorites]);

  const handleUnfavorite = async (id) => {
    if (!user) return alert("로그인이 필요합니다.");
    await deleteDoc(doc(db, "users", user.uid, "favorites", id));
    setSelected(null);
  };

  return (
    <div style={styles.page}>
      <h1 style={{ textAlign: "center" }}>❤️ 내가 찜한 장소</h1>
      <div ref={mapRef} style={styles.map}></div>

      {selected && (
        <div style={styles.card}>
          <img
            src={selected.thumbnail}
            alt={selected.name}
            style={{ width: "100%", borderRadius: 8, marginBottom: 8 }}
          />
          <h3>{selected.name}</h3>
          <p style={{ color: "#6b7280", fontSize: 13 }}>{selected.city}</p>
          <button
            style={styles.unfavBtn}
            onClick={() => handleUnfavorite(selected.id)}
          >
            💔 찜 해제
          </button>
          <button style={styles.closeBtn} onClick={() => setSelected(null)}>
            닫기
          </button>
        </div>
      )}
    </div>
  );
}

const styles = {
  page: {
    position: "relative",
    maxWidth: 1200,
    margin: "0 auto",
    padding: 20,
  },
  map: {
    width: "100%",
    height: "80vh",
    borderRadius: 12,
    boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
  },
  card: {
    position: "absolute",
    bottom: 30,
    left: "50%",
    transform: "translateX(-50%)",
    width: 280,
    background: "#fff",
    borderRadius: 12,
    boxShadow: "0 4px 20px rgba(0,0,0,0.25)",
    padding: 16,
    textAlign: "center",
    zIndex: 10,
  },
  unfavBtn: {
    background: "#ff4d4f",
    color: "#fff",
    border: "none",
    borderRadius: 8,
    padding: "8px 12px",
    cursor: "pointer",
    marginTop: 8,
  },
  closeBtn: {
    background: "#f3f4f6",
    color: "#333",
    border: "none",
    borderRadius: 8,
    padding: "6px 10px",
    cursor: "pointer",
    marginLeft: 6,
  },
};
