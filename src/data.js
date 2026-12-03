// 데모용 가상 교습소 데이터 — 실제 개인정보 없음. 모든 이름·점수는 예시입니다.

export const ACADEMY = {
  name: '포항 스마트 교습소',
  brand: '스마트 교습소',
  owner: '김하늘 원장',
  phone: '054-000-0000',
  address: '경북 포항시 북구 양덕동',
  subjects: '초·중등 수학 / 영어',
  hours: '평일 14:00–22:00 · 토 10:00–15:00',
  students: 41,
}

export const STUDENTS = [
  {
    id: 'minjun',
    name: '김민준',
    first: '민준',
    grade: '중2',
    subject: '수학',
    class: '중2 심화반',
    schedule: ['월', '수', '금'],
    time: '19:00',
    tone: 'blue',
    unit: '이차방정식의 활용',
    prevUnit: '이차방정식의 풀이',
    score: 92,
    scorePrev: 86,
    attendance: '22회 중 22회 출석',
    note: '계산은 빠른데 문제 뜻을 식으로 옮기는 단계에서 시간이 걸림',
    strengths: ['문제 풀이 속도', '오답 정리 습관'],
    records: [
      { date: '2026-12-01', unit: '이차방정식의 풀이', summary: '근의 공식 유도 과정을 스스로 설명함. 계산 실수 1개.', score: 86 },
      { date: '2026-11-27', unit: '다항식의 곱셈', summary: '전개 공식을 외우지 않고 만들어 쓰는 습관이 잡힘.', score: 90 },
      { date: '2026-11-24', unit: '인수분해', summary: '공통인수 찾기 정확도가 올라감. 숙제 100% 완료.', score: 84 },
    ],
  },
  {
    id: 'seoyeon',
    name: '이서연',
    first: '서연',
    grade: '초5',
    subject: '수학·영어',
    class: '초5 기초반',
    schedule: ['화', '목'],
    time: '16:00',
    tone: 'pink',
    unit: '분수의 나눗셈',
    prevUnit: '분수의 곱셈',
    score: 88,
    scorePrev: 90,
    attendance: '18회 중 18회 출석',
    note: '이해는 빠른데 서술형에서 식 쓰기를 생략하는 편',
    strengths: ['수업 집중도', '질문하는 태도'],
    records: [
      { date: '2026-12-01', unit: '분수의 곱셈', summary: '약분을 먼저 하는 습관이 자리 잡음. 서술형 2번 식 생략.', score: 90 },
      { date: '2026-11-26', unit: '약분과 통분', summary: '통분 실수 2개. 개념은 정확히 이해함.', score: 87 },
    ],
  },
  {
    id: 'jihoon',
    name: '박지훈',
    first: '지훈',
    grade: '중1',
    subject: '영어',
    class: '중1 영어반',
    schedule: ['월', '수'],
    time: '17:30',
    tone: 'mint',
    unit: '현재완료',
    prevUnit: '과거시제',
    score: 78,
    scorePrev: 74,
    attendance: '14회 중 13회 출석',
    note: '단어는 잘 외우는데 문장에서 시제를 고르는 문제에서 흔들림',
    strengths: ['단어 암기', '듣기'],
    records: [
      { date: '2026-12-01', unit: '과거시제', summary: '불규칙 동사 30개 테스트 통과. 듣기 8/10.', score: 74 },
      { date: '2026-11-26', unit: 'be동사·일반동사', summary: '문장 만들기 정확도 상승. 숙제 미제출 1회.', score: 76 },
    ],
  },
  {
    id: 'haeun',
    name: '최하은',
    first: '하은',
    grade: '초6',
    subject: '수학',
    class: '초6 심화반',
    schedule: ['화', '목', '토'],
    time: '15:00',
    tone: 'amber',
    unit: '비와 비율',
    prevUnit: '비례식',
    score: 95,
    scorePrev: 91,
    attendance: '26회 중 26회 출석',
    note: '응용 문제를 좋아함. 문장제에서 단위를 빠뜨리는 실수',
    strengths: ['응용력', '풀이 설명'],
    records: [
      { date: '2026-12-01', unit: '비례식', summary: '비례배분 문장제 3문제 모두 정확. 단위 표기 1회 누락.', score: 91 },
      { date: '2026-11-28', unit: '비의 성질', summary: '개념 설명을 친구에게 해 볼 정도로 정리됨.', score: 93 },
    ],
  },
]

export const TODAY_CLASSES = [
  { studentId: 'haeun', time: '15:00', done: true, status: '피드백 미작성' },
  { studentId: 'seoyeon', time: '16:00', done: true, status: '피드백 미작성' },
  { studentId: 'minjun', time: '19:00', done: false, status: '수업 중' },
]

export const WEEK_STATUS = {
  blog: { done: 2, target: 3, label: '이번 주 블로그 발행' },
  place: { done: 1, target: 1, label: '이번 주 플레이스 새소식' },
  review: { done: 4, target: 5, label: '이번 주 리뷰 답변' },
  feedback: { done: 31, target: 33, label: '이번 달 피드백 작성' },
}

// ── 피드백 키워드 ─────────────────────────────────────────────
export const KEYWORD_GROUPS = [
  {
    id: 'attitude',
    title: '수업 태도 · 강점',
    hint: '오늘 실제로 본 모습만 골라 주세요. 고른 것만 문장에 들어갑니다.',
    tone: 'brand',
    items: [
      { id: 'focus', label: '집중력 좋음' },
      { id: 'question', label: '스스로 질문함' },
      { id: 'homework', label: '숙제 100% 완료' },
      { id: 'wrongnote', label: '오답노트 완성' },
      { id: 'explain', label: '풀이를 말로 설명' },
      { id: 'careless', label: '계산 실수 줄음' },
    ],
  },
  {
    id: 'lesson',
    title: '오늘 수업 내용',
    hint: '단원과 진도 체크입니다.',
    tone: 'gray',
    items: [
      { id: 'concept', label: '개념 이해 완료' },
      { id: 'test', label: '단원평가 봤음' },
      { id: 'retry', label: '틀린 문제 다시 풀기' },
      { id: 'vocab', label: '단어 시험 통과' },
      { id: 'listening', label: '듣기 정확도 상승' },
    ],
  },
  {
    id: 'next',
    title: '보완 · 다음 계획',
    hint: '학부모님께 알려도 되는 내용인지 확인해 주세요.',
    tone: 'warn',
    items: [
      { id: 'calc', label: '계산 실수 연습' },
      { id: 'time', label: '시간 관리 연습' },
      { id: 'review', label: '복습 숙제 필요' },
      { id: 'writing', label: '서술형 답안 연습' },
    ],
  },
]

export const DEFAULT_CHECKED = {
  minjun: ['focus', 'question', 'test', 'writing'],
  seoyeon: ['homework', 'concept', 'writing'],
  jihoon: ['vocab', 'listening', 'review'],
  haeun: ['explain', 'retry', 'test', 'careless'],
}

// ── 수업 사진 (시뮬레이터) ─────────────────────────────────────
export const SAMPLE_PHOTOS = [
  { id: 'p1', file: 'IMG_20261203_150512.jpg', takenAt: '2026-12-03 15:05', studentId: 'haeun', kind: '칠판 풀이', tone: '#dbeafe' },
  { id: 'p2', file: 'IMG_20261203_150844.jpg', takenAt: '2026-12-03 15:08', studentId: 'haeun', kind: '노트 정리', tone: '#e0e7ff' },
  { id: 'p3', file: 'IMG_20261203_161208.jpg', takenAt: '2026-12-03 16:12', studentId: 'seoyeon', kind: '문제 풀이', tone: '#fce7f3' },
  { id: 'p4', file: 'IMG_20261203_161501.jpg', takenAt: '2026-12-03 16:15', studentId: 'seoyeon', kind: '교재 필기', tone: '#fbcfe8' },
  { id: 'p5', file: 'IMG_20261201_173022.jpg', takenAt: '2026-12-01 17:30', studentId: 'jihoon', kind: '단어 테스트', tone: '#d1fae5' },
  { id: 'p6', file: 'IMG_20261201_190244.jpg', takenAt: '2026-12-01 19:02', studentId: 'minjun', kind: '칠판 풀이', tone: '#dbeafe' },
  { id: 'p7', file: 'IMG_20261128_101133.jpg', takenAt: '2026-11-28 10:11', studentId: 'haeun', kind: '교실 전경', tone: '#fef3c7' },
  { id: 'p8', file: 'IMG_20261127_193410.jpg', takenAt: '2026-11-27 19:34', studentId: 'minjun', kind: '오답노트', tone: '#e0e7ff' },
]

export const FOLDER_ROOT = '교습소 자료'

// ── 블로그 · 플레이스 ─────────────────────────────────────────
export const BLOG_TOPICS = [
  { id: 'winter', label: '겨울방학 특강', key: '겨울방학 특강' },
  { id: 'naesin', label: '내신 대비반', key: '중등 내신 대비' },
  { id: 'elementary', label: '초등 연산·습관', key: '초등 연산' },
  { id: 'exam', label: '시험 대비 주간', key: '기말고사 대비' },
  { id: 'counsel', label: '학부모 상담 주간', key: '학부모 상담' },
]

export const LOCAL_KEYWORDS = [
  '포항 수학학원',
  '양덕동 수학학원',
  '포항 초등수학',
  '양덕동 영어학원',
  '포항 중등 수학',
  '포항 교습소',
]

export const PLACE_NEWS = [
  {
    id: 'news-winter',
    title: '12월 겨울방학 특강 접수 시작',
    body: '안녕하세요, 포항 스마트 교습소입니다.\n12월 22일부터 겨울방학 특강을 시작합니다.\n· 초5~6: 연산·문장제 집중 (주 2회)\n· 중1~2: 2학기 총정리 + 1학기 선행 (주 3회)\n· 정원 6명 소수 정예, 12월 15일까지 접수\n상담은 전화 또는 네이버 톡톡으로 문의해 주세요.',
  },
  {
    id: 'news-hours',
    title: '12월 수업 시간 안내',
    body: '12월 한 달 동안 평일 수업은 14:00~22:00, 토요일은 10:00~15:00에 운영합니다.\n학교 행사로 수업 시간 조정이 필요하면 하루 전까지 알려 주세요.\n감사합니다.',
  },
]

export const REVIEWS = [
  {
    id: 'r1',
    rating: 5,
    name: '학부모 A',
    text: '아이가 수학을 싫어했는데 선생님이 하나씩 짚어 주셔서 이제는 먼저 문제집을 펴요. 피드백도 매번 자세히 보내 주셔서 안심됩니다.',
    reply:
      '안녕하세요, 포항 스마트 교습소입니다. 먼저 문제집을 펴는 모습이 가장 기쁜 변화예요. 민준이가 스스로 푸는 힘을 붙이는 데 계속 도움드리겠습니다. 피드백도 놓치지 않고 보내 드릴게요. 감사합니다.',
  },
  {
    id: 'r2',
    rating: 4,
    name: '학부모 B',
    text: '수업은 만족스러운데 주차 공간이 조금 좁아요. 그래도 설명을 잘해 주셔서 계속 다닐 생각입니다.',
    reply:
      '안녕하세요, 포항 스마트 교습소입니다. 주차가 불편하셨다면 죄송합니다. 오후 6시 이후에는 건물 뒤편 자리가 비는 편이니 참고해 주세요. 수업은 더 꼼꼼히 챙기겠습니다. 감사합니다.',
  },
]

export const PLACE_CHECKLIST = [
  { id: 'c1', label: '이번 주 새소식 1건 올리기', hint: '특강·시간 변경처럼 학부모가 알아야 할 소식' },
  { id: 'c2', label: '리뷰 24시간 안에 답변하기', hint: '별점과 상관없이 정중하게, 3문장 이내' },
  { id: 'c3', label: '수업 사진 3장 이상 올리기', hint: '학생 얼굴은 가리고 칠판·교재 위주로' },
  { id: 'c4', label: '영업시간·휴무일 최신으로', hint: '방학 기간에는 시간이 바뀌기 쉬워요' },
  { id: 'c5', label: '대표 키워드 5개 점검', hint: '지역 + 과목 + 학년 조합으로' },
]

// ── 도입 로드맵 ───────────────────────────────────────────────
export const ROADMAP = [
  {
    round: '1회차',
    when: '도입 첫 주 · 90분',
    title: '기본 세팅과 학생 기록',
    color: 'brand',
    goals: [
      '클로드 계정 세팅과 우리 교습소 프롬프트 만들기',
      '학생 명단·단원·시간표 정리 (한 번만 입력)',
      '갤럭시 ↔ PC 사진 자동 백업 연결',
      '오늘 수업 키워드 체크 → 학부모 피드백 생성 연습',
    ],
    output: ['학생별 기록 카드 41개', '학부모 피드백 첫 3건', '사진 자동 정리 폴더'],
    owner: '원장님 + 제가 같이 (90분)',
  },
  {
    round: '2회차',
    when: '도입 둘째 주 · 90분',
    title: '홍보와 운영 자동화',
    color: 'mint',
    goals: [
      '네이버 블로그 홍보 글 초안 만들기 (월 2~4편)',
      '플레이스 새소식·리뷰 답변 템플릿 정리',
      '주간 루틴표 만들기 (월: 기록 / 수: 블로그 / 금: 리뷰)',
      '1:1 교육 — 원장님 혼자서도 돌아가게',
    ],
    output: ['블로그 초안 2편', '플레이스 답변 5건', '주간 루틴 체크표'],
    owner: '원장님 혼자 (제가 옆에서 확인)',
  },
]

export const COST_ROWS = [
  { item: '클로드 구독 (이미 사용 중)', cost: '0원', note: '지금 쓰시는 요금제 그대로' },
  { item: '구글 드라이브 (사진 백업)', cost: '0원', note: '무료 15GB · 사진은 압축 저장' },
  { item: '이 데모 페이지 (GitHub Pages)', cost: '0원', note: '서버비 없음' },
  { item: '추가 결제·구독', cost: '없음', note: 'API 키를 넣으면 쓰신 만큼만 과금(선택)' },
]
