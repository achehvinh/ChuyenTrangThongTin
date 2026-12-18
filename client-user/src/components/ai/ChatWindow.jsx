import { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { getBackendServerUrl } from '../../utils/apiConfig';
import { motion } from 'framer-motion';
import {
  Settings,
  Volume2,
  Plus,
  Send,
  Mic,
  MicOff,
  Pin,
  ArrowRight,
  Pause,
  Paperclip,
  Minus,
  PhoneCall,
  X,
  User,
  FileText,
  Calendar,
  ShieldCheck,
  HelpCircle,
  BookOpen,
  CheckCheck,
  Zap,
} from 'lucide-react';
import EnergyRobotAvatar from './EnergyRobotAvatar';
import EnergyGridBg from './EnergyGridBg';
import VoiceCallOverlay from './VoiceCallOverlay';
import { voiceReaderEngine } from '../../utils/voiceReaderEngine';
import './ChatWindow.css';
import { useLang } from '../../LanguageContext';

const formatTime = () => {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

const QUICK_ACTIONS = [
  { id: 'tthc', label: 'Tra cứu TTHC', query: 'Cho tôi xem các thủ tục hành chính của xã Đăk Pxi nhé!', Icon: FileText },
  { id: 'bhyt', label: 'Hướng dẫn BHYT', query: 'Hướng dẫn tra cứu thẻ BHYT trực tuyến', Icon: ShieldCheck },
  { id: 'lichhop', label: 'Lịch họp', query: 'Lịch họp UBND xã Đăk Pxi mới nhất', Icon: Calendar },
  { id: 'dichvu', label: 'Hướng dẫn dịch vụ', query: 'Hướng dẫn sử dụng dịch vụ công và VNeID', Icon: BookOpen },
  { id: 'faq', label: 'Câu hỏi thường gặp', query: 'Các câu hỏi thường gặp khi làm thủ tục tại xã', Icon: HelpCircle },
];

// ── BỘ NGỮ CẢNH TRANG THÔNG MINH — TRỢ LÝ AI PHÒNG VĂN HÓA - XÃ HỘI ──
const PAGE_CONTEXTS = {
  '/phong-chong-lua-dao': {
    title: '🛡️ Phòng chống Lừa đảo Mạng',
    welcome: 'Xin chào bà con! 👋 Tôi là Trợ lý AI của Phòng Văn hóa - Xã hội. Tôi sẵn sàng hỗ trợ giải đáp tại chuyên mục **Phòng chống Lừa đảo Không gian mạng**. Bà con hãy hỏi tôi về số điện thoại lừa đảo, thủ đoạn giả danh hay cách bảo mật tài khoản!',
    quickQuestions: [
      '🛡️ Cách nhận biết số điện thoại giả danh Công an lừa đảo?',
      '💸 Lỡ chuyển tiền cho kẻ lừa đảo thì làm sao lấy lại?',
      '🔐 Hướng dẫn cài bảo mật 2 lớp cho Zalo & Facebook?',
      '📞 Số điện thoại Công an xã báo lừa đảo 24/7?'
    ]
  },
  '/an-toan-giao-thong': {
    title: '🚦 Tuyên truyền An toàn Giao thông',
    welcome: 'Xin chào bà con! 👋 Tôi là Trợ lý AI của Phòng Văn hóa - Xã hội. Tôi đang hỗ trợ giải đáp tại chuyên mục **Tuyên truyền An toàn Giao thông**. Bà con cần hỏi về quy định phạt hay an toàn khi đi đường đèo dốc?',
    quickQuestions: [
      '🚦 Mức phạt không đội mũ bảo hiểm theo Nghị định 100?',
      '🛵 Giới hạn tốc độ trên đường đèo dốc xã Đăk Pxi?',
      '🚸 Quy định an toàn giao thông khu vực cổng trường học?',
      '🌧️ Hướng dẫn qua ngầm tràn an toàn mùa mưa lũ?'
    ]
  },
  '/thien-tai': {
    title: '🌧️ Phòng chống Thiên tai & Bão lũ',
    welcome: 'Xin chào bà con! 👋 Trợ lý AI Phòng Văn hóa - Xã hội đang hỗ trợ chuyên mục **Phòng chống Thiên tai**. Bà con cần trợ giúp kỹ năng ứng phó sạt lở đá hay các điểm tránh trú khẩn cấp?',
    quickQuestions: [
      '🌧️ Kỹ năng an toàn khi có nguy cơ lũ quét, sạt lở đá?',
      '🌊 Tuyệt đối không qua ngầm tràn khi nước chảy xiết?',
      '🚨 Hotline cứu hộ khẩn cấp khi thiên tai?',
      '🎒 Bộ vật dụng khẩn cấp cần chuẩn bị khi di dời?'
    ]
  },
  '/bau-cu': {
    title: '🗳️ Tuyên truyền Bầu cử',
    welcome: 'Xin chào bà con! 👋 Trợ lý AI Phòng Văn hóa - Xã hội đang hỗ trợ chuyên mục **Tuyên truyền Bầu cử**. Bà con cần tra cứu quyền cử tri hay địa điểm bỏ phiếu?',
    quickQuestions: [
      '🗳️ Ai đủ điều kiện bầu cử Đại biểu Quốc hội & HĐND?',
      '📍 Địa điểm tổ chức bỏ phiếu bầu cử tại địa phương?',
      '📜 Quy trình và cách gạch tên trên phiếu bầu cử?',
      '❓ Quên mang thẻ cử tri thì có được bầu cử không?'
    ]
  },
  '/huong-dan-vneid': {
    title: '🆔 Hướng dẫn VNeID Mức 2',
    welcome: 'Xin chào bà con! 👋 Trợ lý AI Phòng Văn hóa - Xã hội hỗ trợ chuyên mục **Hướng dẫn VNeID**. Bà con cần hỏi cách kích hoạt mức 2 hay tích hợp BHYT, bằng lái xe?',
    quickQuestions: [
      '🆔 Cách kích hoạt tài khoản VNeID Mức 2 tại nhà?',
      '💳 Hướng dẫn tích hợp Thẻ BHYT & GPLX vào VNeID?',
      '🔐 Quên mật khẩu VNeID lấy lại như thế nào?',
      '🏛️ Địa điểm hỗ trợ kích hoạt VNeID?'
    ]
  },
  '/te-nan': {
    title: '🛡️ Phòng chống Tệ nạn Xã hội',
    welcome: 'Xin chào bà con! 👋 Trợ lý AI Phòng Văn hóa - Xã hội đang hỗ trợ chuyên mục **Phòng chống Tệ nạn Xã hội**. Bà con cần thông tin phòng ngừa ma túy hay hotline tố giác tệ nạn?',
    quickQuestions: [
      '🛡️ Cách nhận biết và phòng ngừa ma túy cho con em?',
      '🚨 Tố giác điểm cờ bạc, ma túy theo SĐT nào?',
      '📜 Mức xử phạt hành vi đánh bạc trực tuyến qua mạng?'
    ]
  },
  '/chay-rung': {
    title: '🔥 Phòng chống Cháy rừng',
    welcome: 'Xin chào bà con! 👋 Tôi là Trợ lý AI của Phòng Văn hóa - Xã hội. Tôi đang hỗ trợ chuyên mục **Phòng chống Cháy rừng**. Bà con cần hỏi về quy định đốt rẫy an toàn hay báo cháy rừng khẩn cấp?',
    quickQuestions: [
      '🔥 Quy định kỹ thuật đốt rẫy an toàn mùa khô?',
      '🚨 Hotline báo cháy rừng khẩn cấp cho Kiểm lâm?'
    ]
  },
  '/duoi-nuoc': {
    title: '🏊 Phòng chống Đuối nước',
    welcome: 'Xin chào bà con! 👋 Trợ lý AI Phòng Văn hóa - Xã hội đang hỗ trợ chuyên mục **Phòng chống Đuối nước**. Bà con cần tra cứu kỹ năng sơ cứu hay an toàn sông hồ?',
    quickQuestions: [
      '🏊 Kỹ năng sơ cứu khẩn cấp người bị đuối nước đúng cách?',
      '🚸 Hướng dẫn an toàn sông hồ cho học sinh mùa hè?'
    ]
  },
  '/thu-tuc-hanh-chinh': {
    title: '📑 Thủ tục Hành chính & Dịch vụ công',
    welcome: 'Xin chào bà con! 👋 Trợ lý AI Phòng Văn hóa - Xã hội hỗ trợ tra cứu **Thủ tục Hành chính & Dịch vụ công**. Bà con cần nộp hồ sơ khai sinh, kết hôn hay đất đai?',
    quickQuestions: [
      '📑 Hồ sơ thủ tục Đăng ký khai sinh gồm những gì?',
      '💍 Thủ tục Đăng ký kết hôn tại Bộ phận Một cửa?',
      '💻 Cách nộp hồ sơ trực tuyến qua Cổng Dịch vụ công?'
    ]
  },
  '/tra-cuu': {
    title: '🏥 Tra cứu BHYT & BHXH',
    welcome: 'Xin chào bà con! 👋 Trợ lý AI Phòng Văn hóa - Xã hội hỗ trợ tra cứu **Bảo hiểm Y tế & Bảo hiểm Xã hội**. Bà con cần hướng dẫn tra cứu giá trị sử dụng thẻ BHYT?',
    quickQuestions: [
      '🏥 Tra cứu giá trị sử dụng thẻ BHYT bằng điện thoại?',
      '📋 Cách kiểm tra thời gian đóng BHXH tự nguyện?'
    ]
  }
};

const DEFAULT_CONTEXT = {
  title: '📋 Trợ lý AI Phòng Văn hóa - Xã hội',
  welcome: 'Xin chào bà con! 👋 Tôi là Trợ lý AI của Phòng Văn hóa - Xã hội. Bà con cần tra cứu thông tin tuyên truyền, thủ tục hành chính, BHYT hay VNeID?',
  quickQuestions: [
    '🏥 Tra cứu thẻ BHYT bằng điện thoại như thế nào?',
    '📑 Làm thủ tục đăng ký khai sinh cần giấy tờ gì?',
    '🆔 Đăng ký VNeID Mức 2 ở đâu?',
    '📅 Lịch tiếp công dân và tư vấn BHYT?'
  ]
};

// ── Map từ khóa → trang ──
const SUGGESTIONS_MAP = [
  {
    keywords: ['bhyt', 'bảo hiểm y tế', 'thẻ bhyt', 'tra cứu thẻ', 'thẻ bảo hiểm'],
    label: '🏥 Tra cứu BHYT',
    path: '/tra-cuu',
    desc: 'Hướng dẫn tra cứu thẻ BHYT tại nhà',
  },
  {
    keywords: ['bhxh', 'bảo hiểm xã hội', 'hưu trí', 'thai sản', 'ốm đau', 'thất nghiệp'],
    label: '📋 Tra cứu BHXH',
    path: '/huong-dan-bhxh',
    desc: 'Hướng dẫn tra cứu quá trình đóng BHXH',
  },
  {
    keywords: ['vneid', 'vne id', 'định danh', 'căn cước', 'cccd', 'kích hoạt vneid', 'đăng ký vneid'],
    label: '🪪 Hướng dẫn VNeID',
    path: '/huong-dan-vneid',
    desc: 'Đăng ký và kích hoạt tài khoản VNeID',
  },
  {
    keywords: ['lừa đảo', 'giả danh', 'chuyển tiền', 'an ninh mạng', 'mã otp', 'tài khoản bị hack'],
    label: '🛡️ Phòng chống Lừa đảo Mạng',
    path: '/phong-chong-lua-dao',
    desc: 'Cảnh báo thủ đoạn lừa đảo qua mạng',
  },
  {
    keywords: ['giao thông', 'xe máy', 'mũ bảo hiểm', 'uống rượu bia', 'đèo dốc', 'nghị định 100'],
    label: '🚦 An toàn Giao thông',
    path: '/an-toan-giao-thong',
    desc: 'Quy định an toàn giao thông đường bộ',
  },
  {
    keywords: ['thủ tục', 'hành chính', 'khai sinh', 'khai tử', 'kết hôn', 'sổ đỏ', 'hộ nghèo', 'giấy tờ', 'chứng thực'],
    label: '📑 Thủ tục hành chính',
    path: '/Thu-tuc-hanh-chinh',
    desc: 'Tra cứu giấy tờ cần chuẩn bị',
  },
  {
    keywords: ['thông báo', 'tin tức', 'thông tin mới'],
    label: '📢 Thông báo',
    path: '/thong-bao',
    desc: 'Xem thông báo mới nhất',
  },
  {
    keywords: ['lịch họp', 'họp thôn', 'họp dân', 'lịch'],
    label: '📅 Lịch họp',
    path: '/lich-hop',
    desc: 'Xem lịch họp thôn bản',
  },
  {
    keywords: ['đuối nước', 'phòng chống đuối', 'an toàn nước'],
    label: '🌊 Phòng chống đuối nước',
    path: '/duoi-nuoc',
    desc: 'Kỹ năng phòng tránh đuối nước',
  },
  {
    keywords: ['cháy rừng', 'phòng cháy', 'chữa cháy rừng'],
    label: '🔥 Phòng chống cháy rừng',
    path: '/phong-chong-chay-rung',
    desc: 'Hướng dẫn bảo vệ rừng mùa khô',
  },
];

function findSuggestions(text) {
  const lower = text.toLowerCase();
  return SUGGESTIONS_MAP.filter(s =>
    s.keywords.some(kw => lower.includes(kw))
  ).slice(0, 3);
}

function formatMessageText(rawText) {
  if (!rawText) return null;
  const clean = rawText
    .replace(/\*\*/g, '')
    .replace(/\*/g, '')
    .replace(/`/g, '');

  const lines = clean.split('\n');

  return lines.map((line, idx) => {
    const trimmed = line.trim();
    if (!trimmed) {
      return <div key={idx} className="cw-line-spacer" />;
    }

    const isHeader = idx === 0 && (trimmed.includes('THÔNG BÁO') || trimmed.includes('HƯỚNG DẪN'));
    const isNumbered = /^\s*\d+\.\s*/.test(line);
    const isBullet = /^\s*[•\-📌📋🛡️💸🔐📞🏥🆔📑💍🚦🛵🌧️🗳️🚨🚸]\s*/.test(line);

    return (
      <div
        key={idx}
        className={`cw-text-line ${isHeader ? 'cw-line-header' : ''} ${isNumbered ? 'cw-line-numbered' : ''} ${isBullet ? 'cw-line-bullet' : ''}`}
      >
        {line}
      </div>
    );
  });
}

export default function ChatWindow({ onMinimize, onClose } = {}) {
  const navigate = useNavigate();
  const location = useLocation();
  useLang();

  // Nhận diện ngữ cảnh trang hiện tại
  const currentPath = location.pathname;
  const activeContext = PAGE_CONTEXTS[currentPath] || DEFAULT_CONTEXT;

  const [messages, setMessages] = useState(() => [
    {
      text: activeContext.welcome,
      sender: 'ai',
      time: formatTime(),
      suggestions: [],
    },
  ]);

  const [input, setInput] = useState('');
  const [attachedFile, setAttachedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [robotState, setRobotState] = useState('idle');
  const [autoRead, setAutoRead] = useState(true);
  const [isListening, setIsListening] = useState(false);
  const [activeSpeechIndex, setActiveSpeechIndex] = useState(null);
  const [showMenu, setShowMenu] = useState(false);
  const [inVoiceCall, setInVoiceCall] = useState(false);

  const endRef = useRef(null);
  const recognitionRef = useRef(null);
  const menuRef = useRef(null);
  const menuBtnRef = useRef(null);
  const fileInputRef = useRef(null);
  const streamTimerRef = useRef(null);
  const autoReadRef = useRef(autoRead);

  useEffect(() => {
    autoReadRef.current = autoRead;
  }, [autoRead]);

  useEffect(() => {
    const unsub = voiceReaderEngine.subscribe((st) => {
      if (st.status === 'idle') {
        setActiveSpeechIndex(null);
      } else if (st.activeId && String(st.activeId).startsWith('cw-msg-')) {
        const idx = Number(String(st.activeId).replace('cw-msg-', ''));
        if (!Number.isNaN(idx)) setActiveSpeechIndex(idx);
      }
    });
    return () => {
      unsub();
      if (streamTimerRef.current) clearInterval(streamTimerRef.current);
      voiceReaderEngine.stop();
    };
  }, []);

  // TỰ ĐỘNG XÓA LỊCH SỬ CHAT CŨ TRONG BỘ NHỚ BÌNH THƯỜNG / CACHE BÀI CŨ
  useEffect(() => {
    try {
      localStorage.removeItem('cw_chat_history');
      localStorage.removeItem('cw_chat_sessions');
    } catch (e) {
      console.error(e);
    }
  }, []);

  // Tự động cập nhật tin nhắn chào mới nhất khi đổi đường dẫn trang
  useEffect(() => {
    setMessages([
      {
        text: activeContext.welcome,
        sender: 'ai',
        suggestions: [],
      },
    ]);
  }, [currentPath]);

  // Lắng nghe click bên ngoài đóng menu
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target) &&
        menuBtnRef.current &&
        !menuBtnRef.current.contains(event.target)
      ) {
        setShowMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const speakText = (text, index) => {
    const id = `cw-msg-${index}`;
    if (activeSpeechIndex === index) {
      stopSpeaking();
      return;
    }

    setActiveSpeechIndex(index);
    voiceReaderEngine.speak({
      id,
      title: 'Trợ lý AI đang trả lời',
      text: String(text || ''),
      showDock: false,
    });
  };

  const stopSpeaking = () => {
    voiceReaderEngine.stop();
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    setActiveSpeechIndex(null);
  };

  const handleNewChat = () => {
    stopSpeaking();
    if (streamTimerRef.current) clearInterval(streamTimerRef.current);
    setRobotState('idle');
    setAttachedFile(null);
    const defaultMsg = [
      {
        text: activeContext.welcome,
        sender: 'ai',
        time: formatTime(),
        suggestions: [],
      },
    ];
    setMessages(defaultMsg);
    setShowMenu(false);
  };

  /* Hiệu ứng hiển thị trả lời từng cụm chữ mượt mà (Streaming Text) */
  const streamAiReply = (fullText, suggestions) => {
    if (streamTimerRef.current) clearInterval(streamTimerRef.current);
    const time = formatTime();
    let msgIdx = -1;

    setMessages((prev) => {
      msgIdx = prev.length;
      return [...prev, { text: '', sender: 'ai', time, suggestions: [] }];
    });

    // Tự động phát giọng đọc tiếng Việt ngay lập tức khi AI trả lời (không cần bấm nút loa)
    if (autoReadRef.current && String(fullText || '').trim()) {
      const targetIdx = msgIdx >= 0 ? msgIdx : messages.length;
      setActiveSpeechIndex(targetIdx);
      voiceReaderEngine.speak({
        id: `cw-msg-${targetIdx}`,
        title: 'Trợ lý AI đang trả lời',
        text: String(fullText),
        showDock: false,
      });
    }

    const step = Math.max(3, Math.ceil(fullText.length / 38));
    let cursor = 0;

    streamTimerRef.current = setInterval(() => {
      cursor = Math.min(fullText.length, cursor + step);
      const isDone = cursor >= fullText.length;

      setMessages((prev) =>
        prev.map((m, idx) =>
          idx === prev.length - 1
            ? { ...m, text: fullText.slice(0, cursor), suggestions: isDone ? suggestions : [] }
            : m
        )
      );

      if (isDone) {
        clearInterval(streamTimerRef.current);
        streamTimerRef.current = null;
        setRobotState('idle');
      }
    }, 24);
  };

  const toggleListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Trình duyệt của bạn không hỗ trợ nhận diện giọng nói. Hãy dùng Google Chrome hoặc Microsoft Edge nhé!');
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      stopSpeaking();
      try {
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.lang = 'vi-VN';
        recognition.onstart = () => setIsListening(true);
        recognition.onresult = (e) => {
          const text = e.results[0][0].transcript;
          setInput(prev => (prev ? prev + ' ' + text : text));
        };
        recognition.onend = () => setIsListening(false);
        recognitionRef.current = recognition;
        recognition.start();
      } catch (err) {
        console.error(err);
      }
    }
  };

  const sendMessage = async (text) => {
    const rawMsg = (text !== undefined ? text : input).trim();
    if (!rawMsg && !attachedFile) return;

    const fileNote = attachedFile ? `\n📎 Tệp đính kèm: ${attachedFile.name}` : '';
    const msg = `${rawMsg}${fileNote}`.trim();

    setInput('');
    setAttachedFile(null);
    stopSpeaking();
    // Mở khóa loa ngay trong thao tác bấm Gửi để khi AI trả lời có thể tự phát âm thanh liền trên cả điện thoại & máy tính
    voiceReaderEngine.unlockAudio();

    // Phản hồi robot ngay khi người dùng gửi tin nhắn → chuyển sang trạng thái suy nghĩ
    setRobotState('reacting');
    setTimeout(() => setRobotState((cur) => (cur === 'reacting' ? 'thinking' : cur)), 520);

    setMessages(prev => [...prev, { text: msg, sender: 'user', time: formatTime(), suggestions: [] }]);
    setLoading(true);

    // 1. ƯU TIÊN KIỂM TRA CƠ SỞ TRI THỨC ĐÃ ĐƯỢC ADMIN NHẬP BẰNG HỆ THỐNG CSDLS
    let matchedAnswer = null;
    try {
      const savedKn = localStorage.getItem('bhyt_knowledge_db');
      if (savedKn) {
        const knList = JSON.parse(savedKn);
        if (Array.isArray(knList) && knList.length > 0) {
          const qLower = msg.toLowerCase().trim();
          const found = knList.find(item => {
            if (item.active === false || item.status === 'Nháp') return false;
            const tLower = (item.title || '').toLowerCase();
            const kwLower = (item.keywords || '').toLowerCase();
            const kwList = kwLower.split(',').map(x => x.trim()).filter(Boolean);
            return kwList.some(kw => qLower.includes(kw) || kw.includes(qLower)) ||
                   tLower.includes(qLower) ||
                   qLower.includes(tLower);
          });
          if (found) {
            matchedAnswer = found.content;
            found.usageCount = (found.usageCount || 0) + 1;
            localStorage.setItem('bhyt_knowledge_db', JSON.stringify(knList));
            axios.post(`https://chuyen-trang-thong-tin-6os5.vercel.app/api/v1/knowledge/${found._id}/use`).catch(() => {});
          }
        }
      }
    } catch {
      // ignore localStorage parse errors
    }

    if (matchedAnswer) {
      const suggestions = findSuggestions(msg + ' ' + matchedAnswer);
      setLoading(false);
      streamAiReply(matchedAnswer, suggestions);
      return;
    }

    // 2. GỌI BACKEND API GOOGLE GEMINI (POST /api/chat) HỖ TRỢ NGỮ CẢNH NHIỀU LƯỢT
    try {
      const history = messages
        .slice(1)
        .filter((m) => m && typeof m.text === 'string' && m.text.trim())
        .slice(-12)
        .map((m) => ({
          role: m.sender === 'ai' ? 'model' : 'user',
          text: m.text.trim().slice(0, 1500),
        }));

      const res = await axios.post(
        `${getBackendServerUrl()}/api/chat`,
        {
          message: msg,
          context: activeContext.title,
          history,
        },
        { timeout: 25000 }
      );

      const reply =
        res.data?.reply ||
        'Xin lỗi, hiện tại tôi chưa thể phản hồi câu hỏi này. Bà con vui lòng thử lại sau!';
      const suggestions = findSuggestions(msg + ' ' + reply);
      setLoading(false);
      streamAiReply(reply, suggestions);
    } catch (err) {
      const suggestions = findSuggestions(msg);
      const serverReply = err?.response?.data?.reply;
      const fallbackMsg =
        serverReply ||
        'Hiện không thể kết nối đến máy chủ Trợ lý AI. Bà con vui lòng kiểm tra lại kết nối hoặc thử lại sau giây lát!';
      setLoading(false);
      streamAiReply(fallbackMsg, suggestions);
    }
  };

  const handleSuggestionClick = (path) => {
    navigate(path);
    window.scrollTo(0, 0);
  };

  return (
    <div className="cw-container">
      
      {/* ── HEADER DIGITAL ENERGY AI — MẠNG LƯỚI ĐIỆN THÔNG MINH ── */}
      <div className="cw-header">
        <EnergyGridBg />

        <div className="cw-header-info">
          <div className="cw-header-avatar">
            <EnergyRobotAvatar size="md" state={loading ? 'thinking' : robotState} />
          </div>
          <div className="cw-header-text">
            <div className="cw-title-row">
              <Zap size={15} className="cw-title-bolt" />
              <span className="cw-title">AI Trợ Lý</span>
            </div>
            <div className="cw-status-row">
              <span className="cw-online-dot" />
              <span>{loading ? 'Đang phân tích dữ liệu...' : 'Đang hoạt động'}</span>
            </div>
            <div className="cw-subtitle">Luôn sẵn sàng hỗ trợ bạn!</div>
          </div>
        </div>

        <div className="cw-header-actions">
          <button
            type="button"
            className="cw-call-btn"
            onClick={() => {
              stopSpeaking();
              voiceReaderEngine.unlockAudio();
              setShowMenu(false);
              setInVoiceCall(true);
            }}
            title="Gọi thoại trực tiếp 2 chiều với Trợ lý AI"
            aria-label="Gọi thoại với Trợ lý AI"
          >
            <PhoneCall size={14} />
            <span>Gọi thoại</span>
          </button>

          <button
            ref={menuBtnRef}
            type="button"
            className="cw-icon-btn"
            onClick={() => setShowMenu(!showMenu)}
            title="Tùy chọn"
            aria-label="Tùy chọn"
          >
            <Settings size={16} />
          </button>

          {onMinimize && (
            <button
              type="button"
              className="cw-icon-btn"
              onClick={onMinimize}
              title="Thu nhỏ"
              aria-label="Thu nhỏ khung chat"
            >
              <Minus size={16} />
            </button>
          )}

          {onClose && (
            <button
              type="button"
              className="cw-icon-btn cw-icon-btn--close"
              onClick={onClose}
              title="Đóng cửa sổ"
              aria-label="Đóng cửa sổ chat"
            >
              <X size={16} />
            </button>
          )}

          {showMenu && (
            <div ref={menuRef} className="cw-dropdown-menu">
              <div
                className="cw-dropdown-item cw-dropdown-toggle-item"
                onClick={() => setAutoRead(!autoRead)}
              >
                <div className="cw-dropdown-item-left">
                  <span className="cw-dropdown-icon" style={{ display: 'inline-flex', alignItems: 'center' }}>
                    <Volume2 size={16} />
                  </span>
                  <span>Đọc tự động</span>
                </div>
                <input
                  type="checkbox"
                  checked={autoRead}
                  onChange={e => setAutoRead(e.target.checked)}
                />
              </div>

              <div className="cw-dropdown-item" onClick={handleNewChat}>
                <span className="cw-dropdown-icon" style={{ display: 'inline-flex', alignItems: 'center' }}>
                  <Plus size={16} />
                </span>
                <span>Cuộc trò chuyện mới</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── MESSAGES CONTAINER ── */}
      <div className="cw-messages">
        {messages.map((m, i) => (
          <motion.div
            key={i}
            className={`cw-msg-group ${m.sender}`}
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            {m.sender === 'ai' ? (
              <div className="cw-avatar cw-avatar--ai">
                <EnergyRobotAvatar size="sm" state="idle" />
              </div>
            ) : (
              <div className="cw-avatar cw-avatar--user" aria-hidden="true">
                <User size={16} />
              </div>
            )}

            <div className="cw-msg-content">
              <div className="cw-bubble-wrapper">
                <div className={`cw-bubble cw-bubble--${m.sender}`}>
                  {formatMessageText(m.text)}
                </div>
                {m.sender === 'ai' && (
                  <button
                    type="button"
                    className={`cw-speaker-btn ${activeSpeechIndex === i ? 'speaking' : ''}`}
                    onClick={() => speakText(m.text, i)}
                    title={activeSpeechIndex === i ? 'Dừng đọc' : 'Đọc câu trả lời này'}
                  >
                    {activeSpeechIndex === i ? <Pause size={13} /> : <Volume2 size={13} />}
                  </button>
                )}
              </div>

              <div className="cw-msg-time">
                <span>{m.time || formatTime()}</span>
                {m.sender === 'user' && <CheckCheck size={13} className="cw-read-check" />}
              </div>

              {/* Gợi ý liên quan */}
              {m.sender === 'ai' && m.suggestions?.length > 0 && (
                <div className="cw-suggestions">
                  <div className="cw-suggestions-label">
                    <Pin size={12} style={{ display: 'inline-block', verticalAlign: 'middle', marginRight: 4 }} />
                    Nội dung liên quan:
                  </div>
                  {m.suggestions.map((s, j) => (
                    <button
                      key={j}
                      type="button"
                      className="cw-suggestion-chip"
                      onClick={() => handleSuggestionClick(s.path)}
                    >
                      <span className="cw-chip-icon-wrap"><FileText size={16} /></span>
                      <span className="cw-chip-texts">
                        <span className="cw-chip-label">{s.label}</span>
                        <span className="cw-chip-desc">{s.desc}</span>
                      </span>
                      <ArrowRight size={15} className="cw-chip-arrow" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        ))}

        {loading && (
          <motion.div
            className="cw-msg-group ai"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="cw-avatar cw-avatar--ai">
              <EnergyRobotAvatar size="sm" state="thinking" />
            </div>
            <div className="cw-bubble cw-bubble--ai cw-typing">
              <span /><span /><span />
            </div>
          </motion.div>
        )}

        <div ref={endRef} />
      </div>

      {/* ── THẺ CHỨC NĂNG NHANH ── */}
      <div className="cw-quick">
        <div className="cw-quick-list">
          {QUICK_ACTIONS.map(({ id, label, query, Icon }) => (
            <button
              key={id}
              type="button"
              className="cw-quick-btn"
              onClick={() => sendMessage(query)}
              disabled={loading}
            >
              <Icon size={14} />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ── INPUT AREA (ENTER GỬI • SHIFT+ENTER XUỐNG DÒNG • ĐÍNH KÈM TỆP) ── */}
      <div className="cw-input-container">
        {attachedFile && (
          <div className="cw-file-preview">
            <Paperclip size={13} />
            <span className="cw-file-name">{attachedFile.name}</span>
            <button
              type="button"
              className="cw-file-remove"
              onClick={() => setAttachedFile(null)}
              aria-label="Gỡ tệp đính kèm"
            >
              <X size={12} />
            </button>
          </div>
        )}

        <div className={`cw-input-area ${input.trim() ? 'has-text' : ''}`}>
          <input
            ref={fileInputRef}
            type="file"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) setAttachedFile(f);
              e.target.value = '';
            }}
          />

          <button
            type="button"
            className="cw-mic-btn"
            onClick={() => fileInputRef.current?.click()}
            title="Đính kèm tệp"
            aria-label="Đính kèm tệp"
          >
            <Paperclip size={17} />
          </button>

          <button
            type="button"
            className={`cw-mic-btn ${isListening ? 'listening' : ''}`}
            onClick={toggleListening}
            title={isListening ? 'Dừng ghi âm' : 'Nói để hỏi Trợ lý AI'}
            aria-label="Ghi âm giọng nói"
          >
            {isListening ? <MicOff size={17} /> : <Mic size={17} />}
          </button>

          <textarea
            className="cw-input"
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
              }
            }}
            placeholder={isListening ? 'Hệ thống đang lắng nghe...' : 'Nhập tin nhắn của bạn...'}
            disabled={loading}
          />

          <button
            type="button"
            className="cw-send-btn"
            onClick={() => sendMessage()}
            disabled={loading || (!input.trim() && !attachedFile)}
            title="Gửi tin nhắn (Enter)"
            aria-label="Gửi tin nhắn"
          >
            <Send size={16} />
          </button>
        </div>
      </div>

      {inVoiceCall && (
        <VoiceCallOverlay
          contextTitle={activeContext.title}
          history={messages}
          onEndCall={() => setInVoiceCall(false)}
          onTurnComplete={(userText, aiReply) => {
            const now = formatTime();
            const suggestions = findSuggestions(`${userText} ${aiReply}`);
            setMessages((prev) => [
              ...prev,
              { text: userText, sender: 'user', time: now, suggestions: [] },
              { text: aiReply, sender: 'ai', time: now, suggestions },
            ]);
          }}
        />
      )}
    </div>
  );
}