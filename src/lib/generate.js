import { ACADEMY, KEYWORD_GROUPS } from '../data.js'

const ALL_KEYWORDS = KEYWORD_GROUPS.flatMap((g) => g.items)

const S = {
  focus: [
    '수업 내내 집중이 잘 되어 있었어요.',
    '문제를 풀 때 집중이 흐트러지지 않고 끝까지 앉아 있었어요.',
  ],
  question: [
    '모르는 부분을 넘기지 않고 스스로 질문했어요.',
    '풀이 중간에 생긴 궁금증을 그냥 지나치지 않고 물어봤어요.',
  ],
  homework: [
    '숙제를 빠짐없이 해 와서 확인할 수 있었어요.',
    '숙제를 다 해 와서 오늘 진도가 수월했어요.',
  ],
  wrongnote: [
    '틀린 문제를 오답노트에 다시 정리했어요.',
    '오답노트 정리가 꼼꼼해서 다시 볼 수 있게 되어 있었어요.',
  ],
  explain: [
    '자기 풀이를 말로 설명할 수 있을 만큼 이해하고 있었어요.',
    '푼 문제를 저에게 설명해 봤는데 과정이 정확했어요.',
  ],
  careless: [
    '지난번보다 계산 실수가 눈에 띄게 줄었어요.',
    '계산 과정을 꼼꼼히 적으면서 실수가 줄었어요.',
  ],
  concept: ['{unit} 개념을 끝까지 이해했어요.', '{unit} 설명을 듣고 바로 문제에 적용했어요.'],
  test: ['단원평가에서 {score}점을 받았어요.{diff}', '단원평가를 봤는데 {score}점이 나왔어요.{diff}'],
  retry: ['틀린 문제를 다시 풀어서 스스로 고쳤어요.', '틀린 문제를 그냥 넘기지 않고 다시 풀었어요.'],
  vocab: ['단어 20개 시험을 통과했어요.', '오늘 본 단어 시험을 통과해서 다음 단계로 넘어갔어요.'],
  listening: ['듣기 문제 정확도가 지난번보다 올라갔어요.', '듣기에서 놓치던 부분을 잡아내기 시작했어요.'],
  calc: ['계산 과정을 한 줄씩 적는 연습을 조금 더 하면 좋겠어요.', '답을 낼 때 단위와 부호를 한 번 더 확인하는 습관을 들이면 좋겠어요.'],
  time: ['문제마다 시간을 정해 두고 푸는 연습이 필요해요.', '서술형에서 시간이 걸리는 편이라 시간 배분 연습을 같이 하고 있어요.'],
  review: ['이번 주 복습 숙제를 챙길 수 있게 한 번만 봐 주세요.', '배운 내용을 잊지 않도록 주말에 복습 숙제를 내 드렸어요.'],
  writing: ['서술형에서 식을 생략하지 않고 쓰는 연습을 하고 있어요.', '답만 쓰지 않고 풀이 과정을 남기는 연습을 조금씩 하고 있어요.'],
}

const pick = (arr, seed) => arr[Math.abs(seed) % arr.length]
const hash = (str) => {
  let h = 0
  for (let i = 0; i < str.length; i += 1) h = (h * 31 + str.charCodeAt(i)) | 0
  return h
}

export function studentKeywords(checkedIds) {
  return checkedIds
    .map((id) => ALL_KEYWORDS.find((k) => k.id === id))
    .filter(Boolean)
}

function sentence(id, ctx, variant) {
  const arr = S[id]
  if (!arr) return ''
  const base = pick(arr, hash(id + variant))
  return base
    .replaceAll('{unit}', ctx.unit)
    .replaceAll('{score}', ctx.score ?? '—')
    .replaceAll('{diff}', ctx.diffText)
}

export function buildFeedback({
  student,
  checked = [],
  unit,
  score,
  exam = true,
  mode = 'kakao',
  variant = 0,
}) {
  const ctx = { unit: unit || student.unit, score, diffText: '' }
  if (score != null && student.scorePrev != null) {
    const d = score - student.scorePrev
    ctx.diffText =
      d > 0
        ? ` 지난번 ${student.scorePrev}점보다 ${d}점 올랐습니다.`
        : d < 0
          ? ` 지난번 ${student.scorePrev}점보다 ${Math.abs(d)}점 내려갔습니다.`
          : ` 지난번과 같은 점수입니다.`
  }

  const lesson = checked.filter((id) => ['concept', 'test', 'retry', 'vocab', 'listening'].includes(id))
  const attitude = checked.filter((id) => ['focus', 'question', 'homework', 'wrongnote', 'explain', 'careless'].includes(id))
  const next = checked.filter((id) => ['calc', 'time', 'review', 'writing'].includes(id))

  const lessonLines = lesson
    .filter((id) => id !== 'test' || exam)
    .map((id) => sentence(id, ctx, variant))
    .filter(Boolean)
  const attitudeLines = attitude.map((id) => sentence(id, ctx, variant)).filter(Boolean)
  const nextLines = next.map((id) => sentence(id, ctx, variant)).filter(Boolean)

  if (mode === 'record') {
    const lines = []
    lines.push(`[${student.name} · ${student.grade} · ${student.subject}] ${new Date().toLocaleDateString('ko-KR')} 수업 기록`)
    lines.push(`· 단원: ${ctx.unit}`)
    if (score != null) lines.push(`· 평가: ${score}점${ctx.diffText ? ` (${ctx.diffText.trim()})` : ''}`)
    if (lessonLines.length) lines.push(`· 진행: ${lessonLines.join(' ')}`)
    if (attitudeLines.length) lines.push(`· 태도: ${attitudeLines.join(' ')}`)
    if (nextLines.length) lines.push(`· 보완: ${nextLines.join(' ')}`)
    lines.push(`· 메모: ${student.note}`)
    return lines.join('\n')
  }

  const name = student.first
  const p = []
  p.push(`${name} 어머님, 안녕하세요.\n${ACADEMY.brand} ${ACADEMY.owner}입니다.`)

  const body = [`오늘 ${name}이는 ${ctx.unit} 수업을 했어요.`]
  const lessonOnly = lessonLines.filter((l) => !l.includes('점'))
  if (lessonOnly.length) body.push(...lessonOnly.slice(0, 2))
  else if (!lessonLines.length) body.push('지난 시간에 배운 내용을 이어서 문제로 확인했어요.')
  p.push(body.join(' '))

  const scoreLine = lessonLines.find((l) => l.includes('점'))
  if (scoreLine) p.push(scoreLine)

  if (attitudeLines.length) {
    p.push(attitudeLines.slice(0, 2).join(' '))
  }

  if (nextLines.length) {
    p.push(nextLines.slice(0, 2).join(' '))
  } else {
    p.push(`다음 시간에는 ${ctx.unit} 문제를 조금 더 풀어 보면서 손에 익히도록 하겠습니다.`)
  }

  p.push(`오늘도 ${name}이 잘 다녀갔습니다.\n궁금하신 점은 언제든 편하게 연락 주세요. 감사합니다.`)
  return p.join('\n\n')
}

export function buildPrompt({ student, checked, unit, score, mode }) {
  const kws = studentKeywords(checked)
  const kwText = kws.length ? kws.map((k) => `- ${k.label}`).join('\n') : '- (체크 없음)'
  return `당신은 ${ACADEMY.name}의 ${ACADEMY.owner}입니다. 아래 학생의 오늘 수업을 학부모님께 전하는 피드백을 써 주세요.

[교습소]
- 이름: ${ACADEMY.name}
- 과목: ${student.subject} / ${student.class}

[학생]
- 이름: ${student.name} (${student.grade})
- 평소 특징: ${student.note}
- 이전 단원: ${student.prevUnit}
- 오늘 단원: ${unit || student.unit}
- 최근 평가: ${student.score}점 (직전 ${student.scorePrev}점)
${score != null ? `- 오늘 평가: ${score}점` : ''}

[오늘 확인한 것]
${kwText}

[쓰는 규칙]
1. 학부모님이 카카오톡으로 읽는 짧은 글입니다. 4~6문장, 250자 안팎.
2. 반드시 '${student.first} 어머님'으로 시작하고, 마지막에 교습소 이름과 인사를 넣으세요.
3. 위에 적힌 사실만 쓰세요. 점수·진도·태도를 새로 지어내지 마세요.
4. 아이를 평가하거나 다른 아이와 비교하지 말고, 오늘 본 행동을 구체적으로 쓰세요.
5. 보완점은 한 가지만, 부모님이 집에서 도와줄 수 있는 행동으로 제안하세요.
6. 존댓말, 다정하지만 과장 없는 담백한 말투. 이모지는 쓰지 마세요.
7. ${mode === 'record' ? '원장님이 나중에 다시 보는 누적 기록 형식(개조식)으로 정리하세요.' : '학부모님께 바로 보낼 수 있는 완성된 문장으로 쓰세요.'}`
}

// ── 블로그 ────────────────────────────────────────────────────
const BLOG = {
  winter: {
    title: (kw) => `${kw} | 포항 양덕동 겨울방학 특강 반 편성 안내`,
    lead: '겨울방학은 학기 중에 놓친 부분을 되돌릴 수 있는 몇 안 되는 시간입니다. 포항 스마트 교습소는 12월 22일부터 겨울방학 특강을 시작합니다.',
    sections: [
      ['방학에 2학기를 정리해야 하는 이유', '학기 중에는 학교 진도와 숙제에 밀려 아이가 어디서 막혔는지 확인할 시간이 부족합니다. 방학에는 한 단원을 끝까지 붙잡고 볼 수 있어서, 헷갈린 개념을 스스로 설명할 수 있을 때까지 다지는 작업을 합니다.'],
      ['반 편성', '· 초5~6반: 연산 속도와 문장제 읽기 (주 2회, 60분)\n· 중1~2반: 2학기 총정리 + 다음 학기 선행 (주 3회, 90분)\n· 정원은 반당 6명입니다. 아이마다 막힌 지점이 달라서, 수업 중 개별로 확인하는 시간을 넣었습니다.'],
      ['수업은 이렇게 진행됩니다', '매 수업이 끝나면 그날 무엇을 했고 어디가 아쉬웠는지 학부모님께 카톡으로 보내 드립니다. 집에서 무엇을 봐 주시면 되는지도 한 가지로 정리해서 보내 드리기 때문에, 아이가 혼자 공부하는 시간이 달라집니다.'],
      ['상담과 접수', '12월 15일까지 접수받습니다. 반 정원이 차면 조기 마감될 수 있습니다. 아이의 현재 단원과 학교 진도를 먼저 확인한 뒤 반을 정하니, 상담 때 학교 교재나 최근 시험지를 가져오시면 더 정확합니다.'],
    ],
    closing:
      '수강료와 시간표는 상담 때 아이의 학년과 진도에 맞춰 안내드립니다. 네이버 톡톡이나 전화로 편하게 문의해 주세요.',
    faq: [
      ['방학 특강만 들을 수 있나요?', '네, 가능합니다. 학기 중 정규반과 함께 들어도 되고, 방학 동안만 집중하는 반도 따로 운영합니다. 상담 때 아이 상태를 보고 정하면 됩니다.'],
      ['형제가 같이 들어도 되나요?', '학년이 다르면 반이 나뉘지만, 두 아이 시간을 붙여서 편성해 드릴 수 있습니다. 상담 때 말씀해 주세요.'],
    ],
  },
  naesin: {
    title: (kw) => `${kw} | 포항 양덕동 중등 내신, 시험지로 시작합니다`,
    lead: '내신은 많이 푸는 것보다 우리 아이 학교 시험지가 어떻게 나오는지 아는 것이 먼저입니다. 포항 스마트 교습소 중등반은 학교별 출제 경향을 정리하는 것에서 시작합니다.',
    sections: [
      ['학교마다 시험지가 다릅니다', '같은 단원이라도 서술형 비중, 계산 문제 수, 함정 문제의 위치가 학교마다 다릅니다. 그래서 첫 상담 때 최근 시험지를 꼭 확인하고, 학교별로 자주 나오는 유형을 따로 정리합니다.'],
      ['수업 구성', '· 개념 확인 20분: 지난 시간 오답 중 다시 틀린 것부터\n· 유형 풀이 50분: 학교 기출 유형 순서로\n· 서술형 20분: 식과 답을 모두 쓰는 연습\n수업이 끝나면 오늘의 오답과 다음 숙제를 카톡으로 정리해 보내 드립니다.'],
      ['가정에서 도와주실 한 가지', '시험 2주 전부터는 아이가 푼 문제 수보다 틀린 문제를 다시 푼 횟수를 봐 주세요. 저희는 오답노트를 매주 확인하고, 같은 유형을 다시 내서 맞히는지까지 봅니다.'],
    ],
    closing:
      '중1~2 내신반은 소수 정예로 운영합니다. 학교와 학년을 알려 주시면 반 편성과 시간표를 안내드립니다.',
    faq: [
      ['학교별로 반이 나뉘나요?', '같은 학교 학생이 많으면 학교 기준으로 묶고, 적으면 시험 유형이 비슷한 학교끼리 함께 수업합니다. 교재는 학교별 기출을 따로 정리합니다.'],
      ['시험 기간에 추가 수업이 있나요?', '시험 2주 전부터 보강을 운영합니다. 정규 수업과 별도로 시간을 안내드리고, 원하시는 경우에만 신청받습니다.'],
    ],
  },
  elementary: {
    title: (kw) => `${kw} | 초등 수학, 연산보다 먼저 잡아야 하는 것`,
    lead: '초등 수학에서 아이들이 미루는 것은 계산이 아니라 "문제를 읽고 식으로 옮기는 일"입니다. 포항 스마트 교습소 초등반은 그 과정을 소리 내어 설명하는 연습부터 시작합니다.',
    sections: [
      ['연산이 느린 게 아니라 순서가 빠진 것', '아이들 답안을 보면 식을 세우지 않고 바로 답을 쓰는 경우가 많습니다. 이 습관은 학년이 올라갈수록 문장제에서 그대로 막힙니다. 저희는 풀이 과정을 한 줄씩 쓰게 하고, 왜 그렇게 세웠는지 말로 설명하게 합니다.'],
      ['수업 방식', '· 매 수업 10분: 지난 숙제 중 틀린 문제 다시 풀기\n· 40분: 새 단원 개념 + 문제\n· 10분: 아이가 오늘 배운 것을 저에게 설명하기\n설명이 막히면 그 부분을 다시 짚습니다.'],
      ['집에서 해 주실 것', '숙제를 다 했는지만 봐 주시면 됩니다. 틀린 문제는 지우지 말고 그대로 두세요. 저희가 왜 틀렸는지 확인하는 데 그 흔적이 필요합니다.'],
    ],
    closing: '초5~6 반은 화·목 수업합니다. 체험 수업은 상담 후 가능한 시간에 안내드립니다.',
    faq: [
      ['연산 문제집을 따로 사야 하나요?', '지금 쓰는 교재 그대로 하셔도 됩니다. 대신 틀린 문제를 지우지 말고 그대로 두시면 저희가 원인을 찾는 데 도움이 됩니다.'],
      ['숙제가 많지는 않나요?', '하루 20~30분 분량으로 냅니다. 학원 숙제가 학교 숙제를 밀어내지 않게 양을 조절하고 있습니다.'],
    ],
  },
  exam: {
    title: (kw) => `${kw} | 기말고사 2주, 무엇부터 해야 할까요`,
    lead: '기말고사가 2주 남았다면 새로운 문제집을 사기보다 지금까지 틀린 문제를 정리하는 것이 효율적입니다. 시험 대비 주간 운영 방식을 정리했습니다.',
    sections: [
      ['2주 전: 오답만 모읍니다', '이번 학기 틀린 문제를 단원별로 모으고, 같은 실수가 반복되는 지점을 찾습니다. 대부분 아이들은 한두 가지 유형에서 반복해서 틀립니다.'],
      ['1주 전: 시간을 재고 풉니다', '실전처럼 시간을 재고 풀어야 시험장에서 시간 배분이 됩니다. 저희는 모의 시험을 보고 문항별로 걸린 시간을 함께 확인합니다.'],
      ['시험 전날', '새 문제는 풀지 않습니다. 틀린 문제 중 표시해 둔 것만 다시 보고, 서술형 답안 형식을 최종 점검합니다.'],
    ],
    closing: '시험 대비 주간은 정규반 학생 우선으로 운영됩니다. 시간표는 학원으로 문의해 주세요.',
    faq: [
      ['다른 학원에 다니면서도 들을 수 있나요?', '가능합니다. 다만 학교 진도와 시험 범위를 먼저 확인해야 해서, 상담 때 학교 시험 범위를 알려 주시면 좋습니다.'],
      ['시험 대비반만 등록할 수 있나요?', '시험 기간에만 운영하는 단기반이 따로 있습니다. 정규반 정원이 차면 단기반부터 마감될 수 있어요.'],
    ],
  },
  counsel: {
    title: (kw) => `${kw} | 학부모 상담 주간, 이렇게 준비해 오세요`,
    lead: '상담은 아이에 대해 새로 알게 되는 시간이어야 합니다. 짧은 시간에 도움이 되도록, 오실 때 챙기시면 좋은 것을 정리했습니다.',
    sections: [
      ['가져오시면 좋은 것', '· 최근 학교 시험지 또는 교재\n· 집에서 공부하는 시간대와 자리\n· 요즘 아이가 힘들어하는 과목이나 상황\n이 세 가지만 있으면 상담이 훨씬 구체적으로 진행됩니다.'],
      ['상담에서 정하는 것', '한 시간에 목표를 하나만 정합니다. 예를 들어 "이번 달은 서술형 식 쓰기"처럼 아이가 혼자 해 볼 수 있는 크기로요. 다음 상담 때 그 목표를 같이 확인합니다.'],
      ['상담 후', '상담 내용과 다음 2주 계획을 카톡으로 정리해 보내 드립니다. 기억에만 두지 않고 글로 남겨 두시면 집에서도 확인하기 쉽습니다.'],
    ],
    closing: '상담은 평일 17시 이전, 토요일 오전에 가능합니다. 네이버 톡톡으로 시간을 남겨 주세요.',
    faq: [
      ['상담은 얼마나 걸리나요?', '20~30분 정도입니다. 아이가 함께 오면 더 좋고, 어려우면 부모님만 오셔도 됩니다.'],
      ['아이가 학원을 싫어하면 어떻게 하나요?', '먼저 아이가 무엇을 힘들어하는지 듣는 것부터 시작합니다. 억지로 다니게 하기보다, 작은 목표를 같이 정해 보는 편이 오래 갑니다.'],
    ],
  },
}

const TAGS = {
  winter: ['포항겨울방학특강', '양덕동수학학원', '포항수학학원', '초등수학', '중등수학', '포항교습소'],
  naesin: ['포항내신', '양덕동수학학원', '중등내신', '포항수학학원', '서술형대비'],
  elementary: ['포항초등수학', '양덕동수학학원', '초등연산', '문장제', '포항교습소'],
  exam: ['포항기말고사', '양덕동수학학원', '시험대비', '포항수학학원'],
  counsel: ['포항학부모상담', '양덕동수학학원', '포항교습소', '초등수학', '중등수학'],
}

export function buildBlog({ topic, keywords }) {
  const t = BLOG[topic] || BLOG.winter
  const kw = keywords[0] || '포항 수학학원'
  const lines = []
  lines.push(`[제목] ${t.title(kw)}`)
  lines.push('')
  lines.push(t.lead)
  lines.push('')
  t.sections.forEach(([h, body], i) => {
    lines.push(`▶ ${h}`)
    lines.push(body)
    lines.push('')
    if (i === 0) lines.push(`포항 양덕동에서 ${kw.includes('영어') ? '영어' : '수학'}을 고민하시는 학부모님들이 자주 물으시는 부분이라, 저희가 실제로 수업에서 하는 방식 그대로 적었습니다.`)
    if (i === 0) lines.push('')
  })
  lines.push(`▶ 마지막으로`)
  lines.push(t.closing)
  lines.push('')
  if (t.faq) {
    lines.push('▶ 자주 묻는 질문')
    t.faq.forEach(([q, a]) => {
      lines.push(`Q. ${q}`)
      lines.push(`A. ${a}`)
      lines.push('')
    })
  }
  lines.push(`📍 ${ACADEMY.name} · ${ACADEMY.address}`)
  lines.push(`☎ ${ACADEMY.phone}`)
  lines.push('')
  const tags = Array.from(new Set([...(TAGS[topic] || TAGS.winter), ...keywords.map((k) => k.replaceAll(' ', ''))]))
  lines.push(tags.map((tag) => `#${tag}`).join(' '))
  return lines.join('\n')
}

export function buildPlaceNews({ topic, keywords }) {
  const picked = PLACE_NEWS.find((n) => (topic === 'winter' ? n.id === 'news-winter' : n.id === 'news-hours')) || PLACE_NEWS[0]
  const tail = keywords.length ? `\n문의하실 때 "${keywords[0]}"로 검색해 오셨다고 말씀해 주시면 바로 안내드리겠습니다.` : ''
  return `${picked.body}${tail}`
}

export function buildReviewReply({ rating, text }) {
  const base = {
    5: '안녕하세요, 포항 스마트 교습소입니다. 좋은 말씀 남겨 주셔서 감사합니다. 아이가 스스로 공부하는 힘을 붙이는 데 계속 도움드리겠습니다. 피드백도 놓치지 않고 보내 드릴게요.',
    4: '안녕하세요, 포항 스마트 교습소입니다. 만족스럽게 봐 주셔서 감사합니다. 불편하셨던 부분은 하나씩 개선해 나가겠습니다. 다음 달에는 조금 더 나은 모습으로 뵙겠습니다.',
    3: '안녕하세요, 포항 스마트 교습소입니다. 소중한 말씀 감사합니다. 부족했던 부분은 바로 확인해서 고치겠습니다. 불편하셨던 점은 편하게 연락 주시면 자세히 듣겠습니다.',
  }
  const extra = /셔츠|주차|공간/.test(text)
    ? ' 주차와 공간 안내는 다음 주까지 정리해서 공지해 드리겠습니다.'
    : ''
  return `${base[rating] || base[4]}${extra}`
}
