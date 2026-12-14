import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { getApiUrl, useRealtimeSync } from "../utils/apiConfig";
import "./VillageLeaderboard.css";

const MEDALS = ["🥇", "🥈", "🥉"];

export default function VillageLeaderboard() {
  const [data, setData] = useState(null);

  const loadLeaderboard = useCallback(async () => {
    try {
      const res = await axios.get(`${getApiUrl()}/sync/village-leaderboard`, {
        timeout: 8000,
      });
      if (res.data?.success) {
        setData(res.data);
      }
    } catch {
      // Bỏ qua nếu backend tạm khởi động
    }
  }, []);

  useEffect(() => {
    loadLeaderboard();
  }, [loadLeaderboard]);

  useRealtimeSync(["surveys", "activity"], loadLeaderboard, 10000);

  if (!data || !Array.isArray(data.villages) || data.villages.length === 0) {
    return null;
  }

  const top3 = data.villages.slice(0, 3);

  return (
    <section className="vlb-section" aria-label="Bảng xếp hạng 10 thôn tích cực nhất">
      <div className="vlb-head">
        <div>
          <span className="vlb-eyebrow">🏆 BẢNG VÀNG THI ĐUA 10 THÔN • CẬP NHẬT REALTIME</span>
          <h2>Top Thôn Tích Cực Nhất Xã Đăk Pxi</h2>
        </div>
        <div className="vlb-total-pill">
          Tổng cộng: <strong>{data.totalParticipants}</strong> lượt tham gia khảo sát &amp; thi
        </div>
      </div>

      {/* Bục vinh quang Top 3 */}
      <div className="vlb-podium">
        {top3.map((item, idx) => (
          <div key={item.village} className={`vlb-podium-card vlb-podium-card--${idx + 1}`}>
            <div className="vlb-medal">{MEDALS[idx]}</div>
            <div className="vlb-podium-name">{item.village}</div>
            <div className="vlb-podium-score">{item.totalCount} lượt</div>
            <div className="vlb-podium-sub">
              Khảo sát: {item.surveyCount} • Hiệp sĩ số: {item.quizCount}
            </div>
          </div>
        ))}
      </div>

      {/* Danh sách 10 thôn */}
      <div className="vlb-list">
        {data.villages.map((item) => (
          <div key={item.village} className="vlb-row">
            <div className="vlb-row-top">
              <span>
                <span className="vlb-rank-num">#{item.rank}</span>
                {item.village}
              </span>
              <span style={{ color: "#7dd3fc" }}>{item.totalCount} lượt</span>
            </div>
            <div className="vlb-bar-track">
              <div
                className="vlb-bar-fill"
                style={{ width: `${Math.max(item.totalCount > 0 ? 8 : 0, item.ratio)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
