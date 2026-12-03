import React, { useRef, useState } from 'react'
import { BLOG_TOPICS, LOCAL_KEYWORDS, PLACE_CHECKLIST, REVIEWS } from '../data.js'
import { buildBlog, buildPlaceNews, buildReviewReply } from '../lib/generate.js'
import { copyText } from '../lib/clipboard.js'
import { Icon, Badge, Bar, Seg } from '../ui.jsx'

const TABS = [
  { value: 'blog', label: '블로그 글' },
  { value: 'news', label: '플레이스 새소식' },
  { value: 'review', label: '리뷰 답변' },
  { value: 'check', label: '관리 체크리스트' },
]

export default function BlogPlace({ state, setChecklist, showToast }) {
  const [tab, setTab] = useState('blog')
  const [topic, setTopic] = useState('winter')
  const [keywords, setKeywords] = useState(['포항 수학학원', '양덕동 수학학원'])
  const [draft, setDraft] = useState('')
  const [news, setNews] = useState('')
  const [newsTopic, setNewsTopic] = useState('winter')
  const [replies, setReplies] = useState({})
  const [activeReview, setActiveReview] = useState(REVIEWS[0].id)
  const draftRef = useRef(null)

  const toggleKeyword = (k) => {
    setKeywords((prev) => (prev.includes(k) ? prev.filter((x) => x !== k) : [...prev, k]))
    setDraft('')
  }

  const copy = async (text, label = '복사했어요') => {
    if (!text) return
    try {
      await navigator.clipboard.writeText(text)
      showToast(label, 'ok')
    } catch {
      showToast('복사하지 못했어요. 길게 눌러 복사해 주세요.', 'error')
    }
  }

  const makeBlog = () => {
    setDraft(buildBlog({ topic, keywords }))
    showToast('초안을 만들었어요. 복사해서 네이버에 붙여넣으세요.', 'ok')
    if (window.innerWidth < 1024) {
      setTimeout(() => draftRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120)
    }
  }

  const makeNews = () => {
    setNews(buildPlaceNews({ topic: newsTopic, keywords }))
    showToast('새소식 문구를 만들었어요', 'ok')
  }

  const review = REVIEWS.find((r) => r.id === activeReview)
  const reply = replies[activeReview] ?? buildReviewReply({ rating: review.rating, text: review.text })
  const checkedCount = PLACE_CHECKLIST.filter((c) => state.checklist[c.id]).length
  const charCount = draft.replace(/\s/g, '').length
  const title = (draft.match(/^\[제목\]\s*(.*)$/m) || [])[1] || ''
  const body = draft.replace(/^\[제목\].*\n?/m, '').trim()

  return (
    <div className="space-y-4 pt-1">
      <section className="card p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11.5px] font-semibold text-[#3182f6]">블로그 · 플레이스</p>
            <h2 className="mt-1 text-[18px] font-extrabold tracking-tight text-[#191f28]">
              학원 홍보 글, 매주 30분이면 됩니다
            </h2>
            <p className="mt-1 text-[12.5px] leading-relaxed text-[#6b7684]">
              주제와 지역 키워드만 고르면 초안이 나옵니다. 발행 버튼은 원장님이 직접 누르세요 — 그래야 계정에 문제가
              생기지 않아요.
            </p>
          </div>
          <div className="flex items-center gap-3 rounded-xl bg-[#f7f8fa] px-3 py-2">
            <div>
              <p className="text-[10px] text-[#8b95a1]">이번 주</p>
              <p className="text-[13px] font-bold text-[#191f28]">글 2 / 3</p>
            </div>
            <div className="h-6 w-px bg-[#e5e8eb]" />
            <div>
              <p className="text-[10px] text-[#8b95a1]">리뷰 답변</p>
              <p className="text-[13px] font-bold text-[#191f28]">4 / 5</p>
            </div>
          </div>
        </div>
      </section>

      <Seg options={TABS} value={tab} onChange={setTab} />

      {tab === 'blog' && (
        <div className="grid gap-4 lg:grid-cols-[340px_1fr]">
          <section className="card h-fit p-4">
            <h3 className="text-[13.5px] font-bold text-[#191f28]">1. 무슨 글을 쓸까요</h3>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {BLOG_TOPICS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setTopic(t.id)
                    setDraft('')
                  }}
                  className={`h-[30px] rounded-full border px-3 text-[12px] font-medium ${
                    topic === t.id
                      ? 'border-[#3182f6] bg-[#e8f3ff] text-[#1b64da]'
                      : 'border-[#e5e8eb] text-[#4e5968]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <h3 className="mt-5 text-[13.5px] font-bold text-[#191f28]">2. 지역 키워드</h3>
            <p className="hint mt-1">학부모님이 실제로 검색하는 조합을 골라 주세요. 2~3개가 적당해요.</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {LOCAL_KEYWORDS.map((k) => {
                const on = keywords.includes(k)
                return (
                  <button
                    key={k}
                    type="button"
                    onClick={() => toggleKeyword(k)}
                    className={`inline-flex h-[28px] items-center gap-1 rounded-full border px-2.5 text-[11.5px] font-medium ${
                      on ? 'border-[#3182f6] bg-[#e8f3ff] text-[#1b64da]' : 'border-[#e5e8eb] text-[#4e5968]'
                    }`}
                  >
                    <Icon name={on ? 'check' : 'plus'} className="h-3 w-3" />
                    {k}
                  </button>
                )
              })}
            </div>

            <button type="button" className="btn btn-primary mt-5 w-full" onClick={makeBlog}>
              <Icon name="sparkles" className="h-4 w-4" />
              블로그 초안 만들기
            </button>
            <div className="mt-3 space-y-1.5 rounded-xl bg-[#f7f8fa] p-3">
              <p className="text-[11px] font-semibold text-[#4e5968]">발행 전 체크</p>
              {['제목 30자 안쪽', '첫 문단에 키워드 1회', '사진 3~5장 (실제 수업 사진)', '해시태그 10개 이하'].map((t) => (
                <p key={t} className="flex items-center gap-1.5 text-[11px] text-[#6b7684]">
                  <Icon name="check" className="h-3 w-3 text-[#2f855a]" />
                  {t}
                </p>
              ))}
            </div>
          </section>

          <section ref={draftRef} className="card scroll-mt-16 overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e5e8eb] px-4 py-2.5">
              <h3 className="text-[13.5px] font-bold text-[#191f28]">초안</h3>
              {draft && (
                <div className="flex items-center gap-1.5">
                  <Badge tone="gray">{charCount}자</Badge>
                  <button type="button" className="btn btn-soft btn-xs" onClick={makeBlog}>
                    <Icon name="refresh" className="h-3 w-3" />
                    다시
                  </button>
                  <button type="button" className="btn btn-primary btn-xs" onClick={() => copy(draft, '복사했어요. 네이버 글쓰기에 붙여넣으세요.')}>
                    <Icon name="copy" className="h-3 w-3" />
                    복사
                  </button>
                </div>
              )}
            </div>
            {draft ? (
              <>
                <div className="bg-white px-5 py-4">
                  <div className="mb-3 rounded-xl border border-[#e5e8eb] bg-[#fbfcfd] px-3 py-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[10px] font-semibold text-[#8b95a1]">제목</p>
                      <button
                        type="button"
                        className="text-[10.5px] font-semibold text-[#3182f6]"
                        onClick={() => copy(title, '제목을 복사했어요')}
                      >
                        복사
                      </button>
                    </div>
                    <p className="mt-0.5 text-[13px] font-bold leading-snug text-[#191f28]">{title}</p>
                  </div>
                  <pre className="pre whitespace-pre-wrap text-[12.5px] leading-[1.85] text-[#333d4b]">{body}</pre>
                </div>
                <div className="flex items-start gap-2 border-t border-[#e5e8eb] bg-[#fbfcfd] px-4 py-2.5">
                  <Icon name="alert" className="mt-0.5 h-3.5 w-3.5 flex-none text-[#b0b8c1]" />
                  <p className="hint">
                    수강료·시간처럼 바뀔 수 있는 숫자는 넣지 않았어요. 필요하면 발행 전에 직접 채워 주세요. 사진은
                    실제 수업 사진을 3장 이상 넣으면 검색 노출에 도움이 됩니다.
                  </p>
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#f2f4f6] text-[#8b95a1]">
                  <Icon name="blog" className="h-5 w-5" />
                </span>
                <p className="text-[13px] font-semibold text-[#4e5968]">왼쪽에서 주제를 고르고 눌러 보세요</p>
                <p className="hint mt-1 max-w-[300px]">
                  소제목 4개, 본문, 해시태그까지 한 번에 나옵니다. 붙여넣고 사진만 넣으면 끝이에요.
                </p>
              </div>
            )}
          </section>
        </div>
      )}

      {tab === 'news' && (
        <div className="grid gap-4 lg:grid-cols-[340px_1fr]">
          <section className="card p-4">
            <h3 className="text-[13.5px] font-bold text-[#191f28]">새소식 종류</h3>
            <p className="hint mt-1">플레이스 새소식은 짧을수록 잘 읽힙니다. 3~5줄이면 충분해요.</p>
            <div className="mt-2.5 space-y-1.5">
              {[
                ['winter', '겨울방학 특강 접수'],
                ['hours', '12월 수업 시간 안내'],
              ].map(([v, l]) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setNewsTopic(v)}
                  className={`flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-left ${
                    newsTopic === v ? 'border-[#3182f6] bg-[#f5f9ff]' : 'border-[#e5e8eb]'
                  }`}
                >
                  <span className="text-[12.5px] font-medium text-[#333d4b]">{l}</span>
                  <Icon name={newsTopic === v ? 'check' : 'chevron'} className={`h-3.5 w-3.5 ${newsTopic === v ? 'text-[#3182f6]' : 'text-[#b0b8c1]'}`} />
                </button>
              ))}
            </div>
            <button type="button" className="btn btn-primary mt-4 w-full" onClick={makeNews}>
              <Icon name="sparkles" className="h-4 w-4" />
              새소식 만들기
            </button>
          </section>

          <section className="card overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#e5e8eb] px-4 py-2.5">
              <h3 className="text-[13.5px] font-bold text-[#191f28]">새소식 미리보기</h3>
              {news && (
                <button type="button" className="btn btn-primary btn-xs" onClick={() => copy(news, '복사했어요. 플레이스 새소식에 붙여넣으세요.')}>
                  <Icon name="copy" className="h-3 w-3" />
                  복사
                </button>
              )}
            </div>
            {news ? (
              <div className="p-4">
                <div className="rounded-xl border border-[#e5e8eb] p-4">
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#e8f3ff] text-[11px] font-bold text-[#1b64da]">스</span>
                    <div>
                      <p className="text-[12px] font-semibold text-[#191f28]">포항 스마트 교습소</p>
                      <p className="text-[10px] text-[#8b95a1]">네이버 플레이스 · 새소식</p>
                    </div>
                  </div>
                  <p className="mt-3 whitespace-pre-wrap text-[12.5px] leading-[1.8] text-[#333d4b]">{news}</p>
                </div>
                <p className="hint mt-3">사진 1~2장을 함께 올리면 새소식이 눈에 더 잘 띕니다.</p>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                <p className="text-[13px] font-semibold text-[#4e5968]">왼쪽에서 종류를 고르고 눌러 보세요</p>
                <p className="hint mt-1">학부모님이 알아야 할 소식만 3~5줄로 정리해 드려요.</p>
              </div>
            )}
          </section>
        </div>
      )}

      {tab === 'review' && (
        <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
          <section className="card">
            <div className="border-b border-[#e5e8eb] px-4 py-2.5">
              <h3 className="text-[13.5px] font-bold text-[#191f28]">답변할 리뷰</h3>
            </div>
            <div className="divide-y divide-[#f2f4f6]">
              {REVIEWS.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setActiveReview(r.id)}
                  className={`block w-full px-4 py-3 text-left ${activeReview === r.id ? 'bg-[#f5f9ff]' : 'hover:bg-[#f9fafb]'}`}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold text-[#c08a2e]">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
                    <span className="text-[11.5px] font-semibold text-[#333d4b]">{r.name}</span>
                    <Badge tone={r.rating >= 4 ? 'ok' : 'gray'}>{r.rating}점</Badge>
                  </div>
                  <p className="mt-1.5 text-[12px] leading-relaxed text-[#4e5968]">{r.text}</p>
                </button>
              ))}
            </div>
            <div className="border-t border-[#e5e8eb] bg-[#fbfcfd] px-4 py-2.5">
              <p className="hint">24시간 안에 답변하면 플레이스 관리 점수에 좋아요. 별점이 낮아도 정중하게 3문장 이내로.</p>
            </div>
          </section>

          <section className="card overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#e5e8eb] px-4 py-2.5">
              <h3 className="text-[13.5px] font-bold text-[#191f28]">답변 문구</h3>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  className="btn btn-soft btn-xs"
                  onClick={() => setReplies((prev) => ({ ...prev, [activeReview]: buildReviewReply({ rating: review.rating, text: review.text }) }))}
                >
                  <Icon name="refresh" className="h-3 w-3" />
                  다시
                </button>
                <button type="button" className="btn btn-primary btn-xs" onClick={() => copy(reply, '복사했어요')}>
                  <Icon name="copy" className="h-3 w-3" />
                  복사
                </button>
              </div>
            </div>
            <div className="p-4">
              <textarea
                className="input min-h-[180px] resize-none text-[12.5px] leading-[1.8]"
                value={reply}
                onChange={(e) => setReplies((prev) => ({ ...prev, [activeReview]: e.target.value }))}
              />
              <div className="mt-2 flex items-center justify-between">
                <p className="hint">{reply.length}자 · 3문장 이내 권장</p>
                <Badge tone="brand">플레이스 답변</Badge>
              </div>
              <div className="mt-3 rounded-xl bg-[#f7f8fa] p-3">
                <p className="text-[11px] font-semibold text-[#4e5968]">이렇게 쓰면 안 돼요</p>
                <p className="hint mt-1">
                  리뷰를 쓴 사람을 특정하거나, 보상·할인을 약속하거나, 다른 학원과 비교하는 문장은 넣지 않았어요.
                </p>
              </div>
            </div>
          </section>
        </div>
      )}

      {tab === 'check' && (
        <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
          <section className="card">
            <div className="flex items-center justify-between border-b border-[#e5e8eb] px-4 py-3">
              <h3 className="text-[13.5px] font-bold text-[#191f28]">플레이스 주간 점검</h3>
              <span className="text-[11.5px] font-semibold text-[#4e5968]">{checkedCount} / {PLACE_CHECKLIST.length}</span>
            </div>
            <div className="divide-y divide-[#f2f4f6]">
              {PLACE_CHECKLIST.map((c) => {
                const on = !!state.checklist[c.id]
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setChecklist(c.id, !on)}
                    className="flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-[#f9fafb]"
                  >
                    <span className={`checkbox mt-0.5 ${on ? 'on' : ''}`}>
                      <Icon name="check" className="h-3 w-3" strokeWidth={2.6} />
                    </span>
                    <span className="min-w-0">
                      <span className={`block text-[12.5px] font-medium ${on ? 'text-[#8b95a1] line-through' : 'text-[#333d4b]'}`}>
                        {c.label}
                      </span>
                      <span className="hint">{c.hint}</span>
                    </span>
                  </button>
                )
              })}
            </div>
            <div className="border-t border-[#e5e8eb] bg-[#fbfcfd] px-4 py-3">
              <Bar value={(checkedCount / PLACE_CHECKLIST.length) * 100} tone={checkedCount === PLACE_CHECKLIST.length ? 'ok' : 'brand'} />
              <p className="hint mt-1.5">체크는 이 브라우저에 저장됩니다. 매주 월요일에 10분만 써 보세요.</p>
            </div>
          </section>

          <section className="card h-fit p-4">
            <p className="text-[12.5px] font-bold text-[#191f28]">왜 매주 해야 하나요</p>
            <p className="hint mt-1.5">
              플레이스는 최신 소식과 답변이 쌓일수록 학부모님 눈에 잘 띕니다. 한 번에 많이 하기보다 매주 조금씩
              올리는 편이 효과적이에요.
            </p>
            <div className="mt-3 space-y-2 border-t border-[#f2f4f6] pt-3">
              {[
                ['월', '지난주 리뷰 답변 정리'],
                ['수', '새소식 1건'],
                ['금', '사진 3장 + 영업시간 확인'],
              ].map(([d, t]) => (
                <div key={d} className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#f2f4f6] text-[10.5px] font-bold text-[#4e5968]">{d}</span>
                  <span className="text-[11.5px] text-[#4e5968]">{t}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
