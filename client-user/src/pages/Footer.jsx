import './Footer.css';

export default function Footer() {
    return (
        <footer className="site-footer">
            <div className="brocade-border-strip"></div>
            <div className="footer-top">
                <div className="footer-info">
                    <h3 className="footer-org-name">PHÒNG VĂN HÓA - XÃ HỘI XÃ ĐĂK PXI</h3>
                    <p>Trụ sở: Thôn Pa Cheng, Xã Đăk Pxi.</p>
                    <p>
                        Điện thoại: <strong>0339.310.915</strong>{' '}
                        &nbsp;–&nbsp; Email: <strong>vhxh-dakpxi@quangngai.gov.vn</strong>
                    </p>
                </div>

                <div className="footer-badge">
                    <img
                        src="https://webhcm.mediacdn.vn/thumb_w/640/webhcm/24/6/6/nca-1686043842658.png"
                        alt="Chứng nhận tín nhiệm mạng"
                        className="footer-badge-img"
                    />
                </div>
            </div>

            <div className="brocade-border-strip"></div>
            <div className="footer-bottom">
                <span className="footer-bottom-left">
                    TUYÊN TRUYỀN &amp; HỖ TRỢ DỊCH VỤ CÔNG
                </span>
            </div>
        </footer>
    );
}
