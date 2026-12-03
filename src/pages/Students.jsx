import React, { useEffect, useMemo, useRef, useState } from 'react'
import { ACADEMY, DEFAULT_CHECKED, KEYWORD_GROUPS } from '../data.js'
import {
  buildFeedback,
  buildPrompt,
  studentKeywords,
} from '../lib/generate.js'
import { copyText } from '../lib/clipboard.js'
import { generateText } from '../lib/api.js'
import { Icon, Badge, Bar, Seg, Field, Empty } from '../ui.jsx'

const AVATAR = {
  blue: 'bg-[#e8f3ff] text-[#1b64da]',
  pink: 'bg-[#fdeef5] text-[#c2417b]',
  mint: 'bg-[#e7f7f0] text-[#1f7a5c]',
  amber: 'bg-[#fdf3e2] text-[#9a6a1c]',
}

const TONE_BADGE = { brand: 'chip-brand', gray: 'chip', warn: 'chip-warn' }

export default function Students({ students, state, addRecord, addFeedback, showToast, focusStudent, setFocusStudent, openSettings }) {
  const [tab, setTab] = useState('feedback')
  const [checked, setChecked] = useState(DEFAULT_CHECKED[students[0].id] || [])
  const [unit, setUnit] = useState(students[0].unit)
  const [score, setScore] = useState(String(students[0].score))
  const [exam, setExam] = useState(true)
  const [mode, setMode] = useState('kakao')
  const [variant, setVariant] = useState(0)
  const [result, setResult] = useState('')
  const [resultMeta, setResultMeta] = useState(null)
  const [loading, setLoading] = useState(false)
  const [showPrompt, setShowPrompt] = useState(false)
  const [useAI, setUseAI] = useState(false)

  const resultRef = useRef(null)

  const student = students.find((s) => s.id === focusStudent) || students[0]

  useEffect(() => {
    setChecked(DEFAULT_CHECKED[student.id] || [])
    setUnit(student.unit)
    setScore(String(student.score))
    setExam(true)
    setVariant(0)
    setResult('')
    setResultMeta(null)
    setShowPrompt(false)
  }, [student.id])

  const toggle = (id) => {
    setChecked((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
    setResult('')
    setResultMeta(null)
  }

  const todayRecords = useMemo(
    () => [...(state.records[student.id] || []), ...student.records].sort((a, b) => (a.date < b.date ? 1 : -1)),
    [state.records, student]
  )
  const savedFeedbacks = state.feedbacks[student.id] || []
  const scoreSeries = [...todayRecords].reverse().map((r) => r.score).filter((n) => n != null)
  if (scoreSeries.length < 1) scoreSeries.push(student.score)
  const liveScore = Number(score) || student.score
  if (scoreSeries[scoreSeries.length - 1] !== liveScore) scoreSeries.push(liveScore)

  const generate = async (nextMode = mode) => {
    setMode(nextMode)
    setLoading(true)
    setResult('')
    try {
      if (useAI && state.settings.key) {
        const text = await generateText({
          provider: state.settings.provider,
          key: state.settings.key,
          model: state.settings.model,
          prompt: buildPrompt({ student, checked, unit, score: exam ? Number(score) : null, mode: nextMode }),
        })
        setResult(text)
        setResultMeta({ ai: true })
        revealResult()
        showToast('AI로 문장을 만들었어요', 'ok')
      } else {
        await new Promise((r) => setTimeout(r, 520))
        const text = buildFeedback({
          student,
          checked,
          unit,
          score: exam ? Number(score) : null,
          exam,
          mode: nextMode,
          variant,
        })
        setResult(text)
        setResultMeta({ ai: false })
        revealResult()
      }
    } catch (err) {
      showToast(err.message || '생성하지 못했어요', 'error')
    } finally {
      setLoading(false)
    }
  }

  const revealResult = () => {
    if (window.innerWidth >= 1280) return
    setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120)
  }

  const copy = async (text, label = '복사했어요') => {
    const ok = await copyText(text)
    showToast(ok ? label : '복사하지 못했어요. 길게 눌러 복사해 주세요.', ok ? 'ok' : 'error')
  }

  const saveRecord = () => {
    if (!result) return
    const isKakao = mode === 'kakao'
    const entry = {
      date: new Date().toISOString().slice(0, 10),
      unit: unit || student.unit,
      text: result,
    }
    if (isKakao) {
      addFeedback(student.id, { ...entry, mode })
    } else {
      addRecord(student.id, { ...entry, summary: '수업 기록 저장', score: exam ? Number(score) : null, kind: '기록' })
    }
    showToast(`${student.name} 기록에 저장했어요`, 'ok')
  }

  const prompt = buildPrompt({ student, checked, unit, score: exam ? Number(score) : null, mode })

  return (
    <div className="pt-1">
      {/* 모바일 학생 선택 */}
      <div className="no-scrollbar -mx-4 mb-3 flex gap-2 overflow-x-auto px-4 lg:hidden">
        {students.map((s) => {
          const pending = ['haeun', 'seoyeon'].includes(s.id)
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setFocusStudent(s.id)}
              className={`flex flex-none items-center gap-2 rounded-xl border px-3 py-2 ${
                s.id === student.id ? 'border-[#3182f6] bg-white' : 'border-[#e5e8eb] bg-white/60'
              }`}
            >
              <span className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold ${AVATAR[s.tone]}`}>
                {s.first.slice(0, 1)}
              </span>
              <span className="text-left">
                <span className="block text-[12px] font-semibold text-[#191f28]">{s.name}</span>
                <span className="block text-[10px] text-[#8b95a1]">{s.grade}</span>
              </span>
              {pending && <span className="h-1.5 w-1.5 rounded-full bg-[#c08a2e]" />}
            </button>
          )
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-[248px_1fr]">
        {/* 학생 목록 */}
        <aside className="hidden lg:block">
          <div className="card overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#e5e8eb] px-3.5 py-2.5">
              <p className="text-[12px] font-bold text-[#4e5968]">데모 학생 4명</p>
              <span className="text-[10.5px] text-[#8b95a1]">반별</span>
            </div>
            <div className="p-1.5">
              {students.map((s) => {
                const active = s.id === student.id
                const pending = ['haeun', 'seoyeon'].includes(s.id)
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setFocusStudent(s.id)}
                    className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors ${
                      active ? 'bg-[#e8f3ff]' : 'hover:bg-[#f7f8fa]'
                    }`}
                  >
                    <span className={`flex h-8 w-8 flex-none items-center justify-center rounded-full text-[12px] font-bold ${AVATAR[s.tone]}`}>
                      {s.first.slice(0, 1)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5">
                        <span className={`truncate text-[12.5px] font-semibold ${active ? 'text-[#1b64da]' : 'text-[#333d4b]'}`}>
                          {s.name}
                        </span>
                        {pending && <span className="h-1.5 w-1.5 flex-none rounded-full bg-[#c08a2e]" />}
                      </span>
                      <span className="block truncate text-[10.5px] text-[#8b95a1]">
                        {s.grade} · {s.schedule.join('·')} {s.time}
                      </span>
                    </span>
                  </button>
                )
              })}
            </div>
            <div className="border-t border-[#e5e8eb] bg-[#fbfcfd] px-3.5 py-2.5">
              <p className="hint">노란 점은 피드백이 아직인 학생이에요.</p>
            </div>
          </div>
        </aside>

        {/* 상세 */}
        <div className="min-w-0 space-y-4">
          <section className="card p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className={`flex h-11 w-11 items-center justify-center rounded-full text-[15px] font-bold ${AVATAR[student.tone]}`}>
                  {student.first.slice(0, 1)}
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <h2 className="text-[17px] font-extrabold tracking-tight text-[#191f28]">{student.name}</h2>
                    <Badge tone="gray">{student.grade}</Badge>
                    <Badge tone="brand">{student.subject}</Badge>
                  </div>
                  <p className="mt-0.5 text-[11.5px] text-[#8b95a1]">
                    {student.class} · {student.schedule.join('·')} {student.time} · {student.attendance}
                  </p>
                </div>
              </div>
              <div className="ml-auto flex items-center gap-2">
                <div className="rounded-xl bg-[#f7f8fa] px-3 py-1.5 text-right">
                  <p className="text-[10px] font-medium text-[#8b95a1]">최근 평가</p>
                  <p className="text-[15px] font-bold leading-tight text-[#191f28]">
                    {student.score}
                    <span className={`ml-1 text-[11px] ${student.score >= student.scorePrev ? 'text-[#2f855a]' : 'text-[#b9473f]'}`}>
                      {student.score >= student.scorePrev ? '+' : '−'}
                      {Math.abs(student.score - student.scorePrev)}
                    </span>
                  </p>
                </div>
              </div>
            </div>
            <div className="mt-3 rounded-xl border border-[#f2f4f6] bg-[#fbfcfd] px-3 py-2">
              <p className="text-[11.5px] leading-relaxed text-[#4e5968]">
                <span className="font-semibold text-[#6b7684]">메모 </span>
                {student.note}
              </p>
            </div>
          </section>

          <Seg
            options={[
              { value: 'feedback', label: '오늘 피드백' },
              { value: 'growth', label: `성장 기록 ${todayRecords.length + savedFeedbacks.length}` },
              { value: 'prompt', label: '프롬프트' },
            ]}
            value={tab}
            onChange={setTab}
          />

          {tab === 'feedback' && (
            <div className="grid gap-4 xl:grid-cols-[1fr_400px]">
              <div className="space-y-3">
                {/* 수업 기본 정보 */}
                <section className="card p-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-[13.5px] font-bold text-[#191f28]">1. 오늘 수업</h3>
                    <span className="text-[11px] text-[#8b95a1]">지난 단원 {student.prevUnit}</span>
                  </div>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <Field label="오늘 단원">
                      <input className="input input-sm" value={unit} onChange={(e) => setUnit(e.target.value)} />
                    </Field>
                    <Field label="단원평가 점수">
                      <div className="flex items-center gap-2">
                        <input
                          className="input input-sm"
                          type="number"
                          value={score}
                          disabled={!exam}
                          onChange={(e) => setScore(e.target.value)}
                        />
                        <button
                          type="button"
                          onClick={() => setExam((v) => !v)}
                          className={`chip flex-none ${exam ? 'chip-brand' : ''}`}
                        >
                          <Icon name={exam ? 'check' : 'plus'} className="h-3 w-3" />
                          {exam ? '평가 봄' : '평가 안 봄'}
                        </button>
                      </div>
                    </Field>
                  </div>
                </section>

                {/* 키워드 */}
                <section className="card p-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-[13.5px] font-bold text-[#191f28]">2. 오늘 본 것 체크</h3>
                    <span className="text-[11px] text-[#8b95a1]">{checked.length}개 선택</span>
                  </div>
                  <div className="mt-3 space-y-3">
                    {KEYWORD_GROUPS.map((g) => (
                      <div key={g.id}>
                        <p className="mb-1.5 text-[11.5px] font-semibold text-[#6b7684]">{g.title}</p>
                        <div className="flex flex-wrap gap-1.5">
                          {g.items.map((k) => {
                            const on = checked.includes(k.id)
                            return (
                              <button
                                key={k.id}
                                type="button"
                                onClick={() => toggle(k.id)}
                                className={`inline-flex h-[30px] items-center gap-1 rounded-full border px-2.5 text-[12px] font-medium transition-colors ${
                                  on
                                    ? 'border-[#3182f6] bg-[#e8f3ff] text-[#1b64da]'
                                    : 'border-[#e5e8eb] bg-white text-[#4e5968] hover:border-[#d1d6db]'
                                }`}
                              >
                                <Icon name={on ? 'check' : 'plus'} className="h-3 w-3" />
                                {k.label}
                              </button>
                            )
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

              </div>

              {/* 결과 */}
              <div className="space-y-3">
                <section className="card p-3.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-[13px] font-bold text-[#191f28]">3. 문장 만들기</h3>
                    <button
                      type="button"
                      onClick={() => setUseAI((v) => !v)}
                      className={`chip ${useAI ? 'chip-brand' : ''}`}
                      title="API 키를 넣었다면 실제 AI가 씁니다"
                    >
                      <Icon name="sparkles" className="h-3 w-3" />
                      {useAI ? '실제 AI 사용' : '템플릿 사용'}
                    </button>
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    <button
                      type="button"
                      className="btn btn-primary flex-1"
                      disabled={loading}
                      onClick={() => generate('kakao')}
                    >
                      <Icon name="sparkles" className="h-4 w-4" />
                      {loading ? '만드는 중…' : '학부모 피드백 생성'}
                    </button>
                    <button type="button" className="btn btn-line" disabled={loading} onClick={() => generate('record')}>
                      기록용으로 생성
                    </button>
                  </div>
                  <button
                    type="button"
                    className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg py-1.5 text-[11.5px] font-semibold text-[#6b7684] hover:bg-[#f7f8fa]"
                    onClick={() => copy(prompt, '프롬프트를 복사했어요. 클로드에 붙여넣으세요.')}
                  >
                    <Icon name="copy" className="h-3.5 w-3.5" />
                    프롬프트만 복사하기
                  </button>
                </section>
                <section ref={resultRef} className="card scroll-mt-16 overflow-hidden">
                  <div className="flex items-center justify-between border-b border-[#e5e8eb] px-4 py-2.5">
                    <div className="flex items-center gap-1.5">
                      <span className="flex h-5 w-5 items-center justify-center rounded-[6px] bg-[#f2f4f6]">
                        <Icon name="pen" className="h-3 w-3 text-[#6b7684]" />
                      </span>
                      <h3 className="text-[13px] font-bold text-[#191f28]">
                        {mode === 'kakao' ? '학부모 카톡 미리보기' : '원장 기록 미리보기'}
                      </h3>
                    </div>
                    {result && (
                      <button
                        type="button"
                        className="chip"
                        onClick={() => {
                          setVariant((v) => v + 1)
                          setTimeout(() => generate(mode), 0)
                        }}
                      >
                        <Icon name="refresh" className="h-3 w-3" />
                        다시 쓰기
                      </button>
                    )}
                  </div>

                  {result ? (
                    <div className="bg-[#f2f4f6] p-4">
                      <div className="mb-2 flex items-center gap-2">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#e8f3ff] text-[10px] font-bold text-[#1b64da]">
                          원
                        </span>
                        <span className="text-[11px] font-semibold text-[#4e5968]">{ACADEMY.owner}</span>
                        <span className="text-[10px] text-[#8b95a1]">· {student.first} 어머님</span>
                      </div>
                      <div className="rounded-r-[14px] rounded-bl-[4px] rounded-tl-[14px] border border-[#e5e8eb] bg-white px-3.5 py-3 shadow-sm">
                        <p className="whitespace-pre-wrap text-[12.5px] leading-[1.78] text-[#191f28]">{result}</p>
                      </div>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-[10.5px] text-[#8b95a1]">
                          {result.replace(/\s/g, '').length}자 · {resultMeta?.ai ? '실제 AI 생성' : '템플릿 생성'}
                        </span>
                        <span className="text-[10.5px] text-[#8b95a1]">오후 7:24</span>
                      </div>
                    </div>
                  ) : (
                    <Empty
                      title="아직 만든 문장이 없어요"
                      desc="위에서 오늘 본 것을 체크하고 [학부모 피드백 생성]을 눌러 보세요."
                    />
                  )}

                  {result && (
                    <div className="flex items-center gap-2 border-t border-[#e5e8eb] px-4 py-3">
                      <button
                        type="button"
                        className="btn btn-primary btn-sm flex-1"
                        onClick={() => copy(result, '복사했어요. 카톡에 붙여넣으세요.')}
                      >
                        <Icon name="copy" className="h-3.5 w-3.5" />
                        복사
                      </button>
                      <button type="button" className="btn btn-line btn-sm flex-1" onClick={saveRecord}>
                        <Icon name="save" className="h-3.5 w-3.5" />
                        기록에 저장
                      </button>
                    </div>
                  )}
                </section>

                <section className="card p-3.5">
                  <div className="flex items-start gap-2">
                    <Icon name="alert" className="mt-0.5 h-4 w-4 flex-none text-[#8b95a1]" />
                    <p className="text-[11px] leading-relaxed text-[#8b95a1]">
                      보내기 전에 아이가 실제로 한 것과 맞는지 한 번만 확인해 주세요. 문장은 교습소 밖으로 나가지 않고
                      원장님 브라우저에만 저장됩니다.
                    </p>
                  </div>
                </section>

                {showPrompt && (
                  <section className="card p-3.5">
                    <p className="text-[12px] font-bold text-[#191f28]">복사된 프롬프트</p>
                    <pre className="pre mt-2 max-h-[220px] overflow-auto rounded-lg bg-[#f9fafb] p-2.5 text-[11px]">
                      {prompt}
                    </pre>
                  </section>
                )}
              </div>
            </div>
          )}

          {tab === 'growth' && (
            <div className="space-y-3">
              <section className="card p-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-[13.5px] font-bold text-[#191f28]">점수 흐름</h3>
                  <span className="text-[11px] text-[#8b95a1]">최근 {scoreSeries.length}회 · 단원평가</span>
                </div>
                <div className="mt-4 flex items-end gap-2.5">
                  {scoreSeries.map((v, i) => (
                    <div key={i} className="flex flex-1 flex-col items-center gap-1.5">
                      <span className="text-[10.5px] font-semibold text-[#4e5968]">{v}</span>
                      <div className="flex h-[92px] w-full items-end rounded-md bg-[#f7f8fa]">
                        <div
                          className={`w-full rounded-md ${i === scoreSeries.length - 1 ? 'bg-[#3182f6]' : 'bg-[#90c2ff]'}`}
                          style={{ height: `${Math.max(8, ((v - 60) / 45) * 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="card">
                <div className="flex items-center justify-between border-b border-[#e5e8eb] px-4 py-2.5">
                  <h3 className="text-[13.5px] font-bold text-[#191f28]">누적 기록</h3>
                  <span className="text-[11px] text-[#8b95a1]">최신순 · 자동 저장</span>
                </div>
                <div className="divide-y divide-[#f2f4f6]">
                  {savedFeedbacks.map((f, i) => (
                    <div key={`f-${i}`} className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Badge tone="brand">피드백</Badge>
                        <span className="text-[11px] text-[#8b95a1]">{f.date}</span>
                      </div>
                      <p className="mt-1.5 whitespace-pre-wrap text-[12px] leading-relaxed text-[#4e5968] line-clamp-4">
                        {f.text}
                      </p>
                    </div>
                  ))}
                  {todayRecords.map((r, i) => (
                    <div key={`r-${i}`} className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone="gray">{r.kind || '수업 기록'}</Badge>
                        <span className="text-[11px] text-[#8b95a1]">{r.date}</span>
                        <span className="text-[11px] font-medium text-[#6b7684]">{r.unit}</span>
                        {r.score != null && <Badge tone="ok">{r.score}점</Badge>}
                      </div>
                      <p className="mt-1.5 text-[12px] leading-relaxed text-[#4e5968]">{r.summary || r.text}</p>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {tab === 'prompt' && (
            <section className="card p-4">
              <div className="flex items-center justify-between">
                <h3 className="text-[13.5px] font-bold text-[#191f28]">이 학생 전용 프롬프트</h3>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => copy(prompt, '프롬프트를 복사했어요')}
                >
                  <Icon name="copy" className="h-3.5 w-3.5" />
                  복사
                </button>
              </div>
              <p className="hint mt-1">
                클로드에 그대로 붙여넣으면 같은 형식의 피드백이 나옵니다. 체크한 항목이 프롬프트에 함께 들어가요.
              </p>
              <pre className="pre mt-3 max-h-[420px] overflow-auto rounded-xl border border-[#e5e8eb] bg-[#f9fafb] p-3.5">
                {prompt}
              </pre>
              <div className="mt-3 grid gap-2 sm:grid-cols-3">
                {[
                  ['1', '클로드에 붙여넣기'],
                  ['2', '나온 문장 확인'],
                  ['3', '카톡으로 복사'],
                ].map(([n, t]) => (
                  <div key={n} className="flex items-center gap-2 rounded-lg bg-[#f7f8fa] px-2.5 py-2">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-[10px] font-bold text-[#3182f6]">
                      {n}
                    </span>
                    <span className="text-[11.5px] text-[#4e5968]">{t}</span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  )
}
