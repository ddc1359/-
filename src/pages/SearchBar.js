import React, { useState } from "react";
import "./SearchBar.css";

const dummyKeywords = [
  "서울 여행",
  "제주도 한달살기",
  "부산 야경",
  "전주 한옥마을",
  "속초 해수욕장",
  "가을 단풍 명소",
];

function SearchBar() {
  const [input, setInput] = useState("");
  const [focus, setFocus] = useState(false);

  const filtered = dummyKeywords.filter((item) =>
    item.toLowerCase().includes(input.toLowerCase())
  );

  return (
    <div className="search-wrapper">
      <div className="search-input-box">
        <span className="search-icon">🔍</span>
        <input
          type="text"
          value={input}
          placeholder="여행지를 검색해보세요"
          onChange={(e) => setInput(e.target.value)}
          onFocus={() => setFocus(true)}
          onBlur={() => setTimeout(() => setFocus(false), 150)}
        />
      </div>
      {focus && (
        <ul className="search-suggestions">
          {(input ? filtered : dummyKeywords).map((item, i) => (
            <li key={i} onClick={() => setInput(item)}>
              {item}
            </li>
          ))}
          {filtered.length === 0 && input && (
            <li className="no-result">검색 결과가 없습니다</li>
          )}
        </ul>
      )}
    </div>
  );
}

export default SearchBar;
