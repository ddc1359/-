import "./Top.css";
import Card from "./Card";

export default function Top() {
  return (
    <div id="top">
      <header>
        <img
          src="apple/logo.png"
          className="img"
          width="120px"
          height="120px"
          alt="apple"
        />
        <div className="block">
          <ul>
            <li className="block">여행지</li>
            <li className="block">항공권</li>
            <li className="block">호텔예약</li>
            <li className="block">고객지원</li>
            <li className="block">로그인</li>
          </ul>
        </div>
      </header>

      {/* 여행 테마 선택 섹션 */}
      <section className="section">
        <h2>좋아하는 여행지를 고르는 방법</h2>
        <p>당신에게 꼭 맞는 여행 테마를 선택하세요.</p>
        <div className="card-container">
          <Card img="apple/tree.jpg" title="힐링" />
          <Card img="apple/food.jpg" title="맛집 탐방" />
          <Card img="apple/action.jpg" title="액티비티" />
          <Card img="apple/culture.jpg" title="문화유산" />
          <Card img="apple/solo.jpg" title="혼자 여행" />
          <Card img="apple/family.jpg" title="가족/아이와 함께" />
          <Card img="apple/money.jpg" title="가성비 여행" />
        </div>
      </section>

      {/* 추천 여행지 섹션 */}
      <section id="recent">
        <h3>
          추천 여행지 <span id="store">요즘 뜨고 있는 여행지</span>
        </h3>
        <div className="cluster">
          <img
            src="apple/image 1.png"
            width="350px"
            height="430px"
            alt="pro"
            className="border"
          />
          <div className="text">
            <h2 className="pro">iphone 16 pro</h2>
            <h3>
              <span className="gra">Apple intelligence</span>
              <br />
              <span className="pro">￦1,550,000부터</span>
            </h3>
          </div>
        </div>
        <div className="cluster">
          <img
            src="apple/image 2.png"
            width="350px"
            height="430px"
            alt="Air"
            className="border"
          />
          <div className="text">
            <h2>MacBook Air</h2>
            <h3>
              <span className="gra">Apple intelligence</span>
              <br />
              <span>￦1,550,000부터</span>
            </h3>
          </div>
        </div>
        <div className="cluster">
          <img
            src="apple/image 4.png"
            width="350px"
            height="430px"
            alt="Watch"
            className="border"
          />
          <div className="text">
            <h2>Apple Watch</h2>
            <h3>
              <span>얇아진 두께, 더 커진 크기</span>
              <br />
              <span>￦949,000부터</span>
            </h3>
          </div>
        </div>
      </section>
    </div>
  );
}
