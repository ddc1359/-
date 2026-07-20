export async function getPlacePhoto(placeName) {
  try {
    const res = await fetch(
      `http://localhost:8080/api/photo?query=${encodeURIComponent(placeName)}`
    );
    const data = await res.json();
    return data.photoUrl; // 바로 <img src={url} /> 로 사용 가능
  } catch (err) {
    console.error("🔥 백엔드 호출 실패:", err);
    return null;
  }
}
