// src/utils/kcisaApi.js
import axios from "axios";

const BASE = "/kcisa/openapi/API_CNV_061/request"; // ✅ 프록시 경로

/**
 * KCISA 문화데이터광장 API 호출 (페이지별 요청)
 * @param {Object} params
 * @param {number} params.pageNo - 페이지 번호
 * @param {number} params.numOfRows - 한 페이지당 개수
 */
export async function fetchKCISA({ pageNo = 1, numOfRows = 20 } = {}) {
  try {
    const { data } = await axios.get(BASE, {
      params: {
        serviceKey: process.env.REACT_APP_KCISA_KEY, // ✅ .env 키 사용
        pageNo,
        numOfRows,
      },
    });

    const body = data?.response?.body;
    const items =
      body?.items?.item && Array.isArray(body.items.item)
        ? body.items.item
        : body?.items?.item
        ? [body.items.item]
        : [];

    const totalCount = body?.totalCount || 0; // ✅ 전체 데이터 개수

    console.log(`📡 KCISA: page ${pageNo} / ${numOfRows}개 불러옴`);
    return { data: items, totalCount };
  } catch (e) {
    console.error("❌ KCISA API Error:", e);
    return { data: [], totalCount: 0 };
  }
}
