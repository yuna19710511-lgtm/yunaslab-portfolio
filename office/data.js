// YUNASLAB 작업실 — 내용 파일
// 홈페이지 공개용 — 개인 정보·공모전·금액은 뺀 버전 (원본: 구글 드라이브 작업실/data.js)
// seat = 사무실 사진(1344×752) 위의 자리 좌표
window.OFFICE = {
  updated: "2026-12-15",
  public: true,
  credits: null,

  teams: [
    { id: "ceo",     name: "대표실",       color: "#b5483b" },
    { id: "hq",      name: "총괄실",       color: "#3f5f7f" },
    { id: "plan",    name: "기획팀",       color: "#8a7a3a" },
    { id: "make",    name: "제작팀",       color: "#4f7a62" },
    { id: "check",   name: "검사실",       color: "#7a5a8a" },
    { id: "library", name: "자료실",       color: "#8a5a3a" },
    { id: "partner", name: "협력사 라운지", color: "#5a6a7a", outer: true },
  ],

  staff: [
    { id: "yuna",   img: "staff/p00.jpg", name: "손유나",   title: "대표",                team: "ceo",  type: "boss",  seat: [313, 262], init: "유",
      role: "방향을 정하고, 올라온 일을 승인합니다.", bubble: "승인만 하면 돼요" },
    { id: "claude", link: "https://claude.ai", img: "staff/p01.jpg", name: "Claude",   title: "총괄 실장",            team: "hq",   type: "lead",  seat: [628, 173], init: "C",
      role: "대표님 지시를 팀에 나눠주고, 결과를 모아 승인함에 올립니다. 아래 직원들은 모두 Claude가 역할을 나눠 맡은 모습입니다.", bubble: "할 일 나누는 중" },
    { id: "reina",  img: "staff/p02.jpg", name: "레이나",   title: "일정 비서",      team: "ceo",  type: "inner", seat: [262, 328], init: "레",
      role: "마감 알림, 작업 기록 정리.", bubble: "마감 챙기는 중" },

    { id: "p1", img: "staff/p03.jpg", name: "쇼츠 기획", title: "기획팀", team: "plan", type: "inner", seat: [877, 200], init: "쇼",
      role: "쇼츠 다음 편 기획.", bubble: "쇼츠 기획 중" },
    { id: "p2", img: "staff/p04.jpg", name: "콘티 작가", title: "기획팀", team: "plan", type: "inner", seat: [993, 200], init: "콘",
      role: "컷 나누기, 영상 프롬프트.", bubble: "콘티 짜는 중" },
    { id: "p3", img: "staff/p05.jpg", name: "대본 작가", title: "기획팀", team: "plan", type: "inner", seat: [1110, 200], init: "대",
      role: "영상 대본.", bubble: "대본 쓰는 중" },

    { id: "m1", img: "staff/p06.jpg", name: "홈페이지", title: "제작팀", team: "make", type: "inner", seat: [1147, 300], init: "홈",
      role: "yunaslab.com 수정·배포.", bubble: "작업실 만드는 중" },
    { id: "m2", img: "staff/p07.jpg", name: "앱 담당", title: "제작팀", team: "make", type: "inner", seat: [1162, 376], init: "앱",
      role: "앱 만들기·수정.", bubble: "앱 수정 중" },
    { id: "m3", img: "staff/p08.jpg", name: "영상 편집", title: "제작팀", team: "make", type: "inner", seat: [1180, 450], init: "영",
      role: "쇼츠 영상 편집, 자막.", bubble: "편집 중" },

    { id: "c1", img: "staff/p09.jpg", name: "디자인 검사관",  title: "검사실", team: "check", type: "inner", seat: [597, 553], init: "디",
      role: "보여드리기 전: 네온·반투명 'AI 티', 촐싹맞은 움직임, 어려운 문구.", bubble: "AI 티 검사" },
    { id: "c2", img: "staff/p10.jpg", name: "공개 전 검사관", title: "검사실", team: "check", type: "inner", seat: [747, 553], init: "공",
      role: "배포·게시 전: 개인 정보, 사실 확인, 맞춤법.", bubble: "확인 중" },

    { id: "lib", img: "staff/p11.jpg", name: "자료 담당", title: "자료실", team: "library", type: "inner", seat: [1185, 642], init: "자",
      role: "작업 기록, 자료 관리.", bubble: "자료 정리 중" },

    { id: "gpt", link: "https://chatgpt.com",    img: "staff/p12.jpg", name: "ChatGPT", title: "창립 멤버 · 교차 검토", team: "partner", type: "outer", seat: [143, 583], init: "G",
      role: "중요한 대본·기획은 두 번째 의견을 받습니다.", bubble: "두 번째 의견", record: "가장 오래 함께한 창립 멤버" },
    { id: "gemini", link: "https://gemini.google.com", img: "staff/p13.jpg", name: "제미나이", title: "리서치 · 구글",        team: "partner", type: "outer", seat: [286, 585], init: "제",
      role: "질문·답, 검색, 구글 서비스.", bubble: "찾아볼게요" },
    { id: "pickle", link: "https://pickle.com", img: "staff/p14.jpg", name: "피클",     title: "재무 · 총무",          team: "partner", type: "outer", seat: [147, 665], init: "피",
      role: "예약, 문의 같은 행정 일.", bubble: "서류 정리 중" },
    { id: "muse", link: "https://www.meta.ai",   img: "staff/p15.jpg", name: "뮤즈",     title: "인스타그램 홍보",      team: "partner", type: "outer", seat: [268, 663], init: "뮤",
      role: "인스타그램 게시물 만들기.", bubble: "게시물 준비 중" },
  ],

  // 할 일 — progress 0~100, status: todo / doing / done / approval
  tasks: [
    { who: "claude", title: "작업실 화면 만들기",                 progress: 100, status: "done" },
    { who: "reina",  title: "이번 주 마감 정리",                   progress: 60,  status: "doing" },
    { who: "p1",     title: "쇼츠 다음 편 기획",   progress: 30,  status: "doing" },
    { who: "p3",     title: "영상 대본 초안",                    progress: 80,  status: "approval" },
    { who: "p2",     title: "쇼츠 콘티",                 progress: 0,   status: "todo" },
    { who: "m1",     title: "홈페이지에 작업실 올리기",             progress: 100, status: "done" },
    { who: "m2",     title: "앱 업데이트",              progress: 100, status: "done" },
    { who: "c2",     title: "게시 전 사실 확인",              progress: 0,   status: "todo" },
    { who: "muse",   title: "인스타그램 게시물",             progress: 90,  status: "approval" },
    { who: "lib",    title: "작업 원본 백업",                      progress: 100, status: "done" },
  ],

  deadlines: [],

  channels: [
    { name: "yunaslab.com",        note: "포트폴리오",       url: "https://yunaslab.com" },
    { name: "한 줄 콘티",           note: "앱",              url: "https://yunaslab.com/hanjul-conti/" },
    { name: "movie.place.note",    note: "인스타 · 뮤즈",     url: "https://www.instagram.com/movie.place.note/" },
    { name: "@yunaslab_ai",        note: "유튜브",           url: "https://www.youtube.com/@yunaslab_ai" },
    { name: "@KoreanHanokKitchen", note: "유튜브 · 한옥 키친", url: "https://www.youtube.com/@KoreanHanokKitchen" },
    { name: "AI 재단노트",          note: "Google Play",     url: "https://play.google.com/store/apps/details?id=com.iljaltools.jaedannote" },
  ],
};
