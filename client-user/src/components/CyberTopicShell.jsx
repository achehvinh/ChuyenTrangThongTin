import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import './CyberTopicShell.css';

export default function CyberTopicShell({
  topicLabel,
  hideBack = false,
  children,
}) {
  return (
    <div className="cts-shell">
      {/* Thanh điều hướng gọn phía trên */}
      <div className="cts-topbar">
        {!hideBack && (
          <Link to="/chuyen-muc" className="cts-back-pill">
            <ArrowLeft size={15} />
            <span>Quay lại Chuyên mục</span>
          </Link>
        )}
        {topicLabel && (
          <span className="cts-topic-chip">
            <span>{topicLabel}</span>
          </span>
        )}
      </div>

      {/* Nội dung chuyên mục nền trắng tối giản */}
      <div className="cts-content">{children}</div>
    </div>
  );
}
