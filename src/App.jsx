import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ACADEMY, STUDENTS } from './data.js'
import { loadState, saveState } from './lib/store.js'
import { Icon, Badge, Modal, Field, Seg } from './ui.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Students from './pages/Students.jsx'
import Photos from './pages/Photos.jsx'
import BlogPlace from './pages/BlogPlace.jsx'
import Roadmap from './pages/Roadmap.jsx'

const PAGES = ['dashboard', 'students', 'photos', 'blog', 'roadmap']

const NAV = [
  { id: 'dashboard', label: '대시보드', short: '대시보드', desc: '오늘 할 일', icon: 'dashboard' },
  { id: 'students', label: '학생 기록 · 피드백', short: '학생', desc: '기록·카톡', icon: 'users' },
  { id: 'photos', label: '수업 사진 정리', short: '사진', desc: '자동 분류', icon: 'camera' },
  { id: 'blog', label: '블로그 · 플레이스', short: '블로그', desc: '홍보 글', icon: 'blog' },
  { id: 'roadmap', label: '도입 로드맵', short: '로드맵', desc: '2회 완성', icon: 'roadmap' },
]

const TITLES = {
  dashboard: ['대시보드', '오늘 수업과 남은 일을 한눈에 봅니다.'],
  students: ['학생 기록 · 피드백', '오늘 본 것만 체크하면 학부모님께 보낼 글이 바로 나옵니다.'],
  photos: ['수업 사진 정리', '찍은 사진이 날짜·학생별 폴더로 자동으로 들어갑니다.'],
  blog: ['블로그 · 플레이스', '홍보 글 초안과 리뷰 답변을 5분 안에 만듭니다.'],
  roadmap: ['도입 로드맵', '두 번의 수업으로 원장님 혼자 돌아가는 시스템을 만듭니다.'],
}

function readHash() {
  const h = window.location.hash.replace(/^#\/?/, '')
  return PAGES.includes(h) ? h : 'dashboard'
}

export default function App() {
  const [page, setPage] = useState(readHash)
  const [state, setState] = useState(() => loadState())
  const [toast, setToast] = useState(null)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [focusStudent, setFocusStudent] = useState(STUDENTS[0].id)
  const timer = useRef(null)

  useEffect(() => {
    const onHash = () => setPage(readHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    const t = setTimeout(() => saveState(state), 200)
    return () => clearTimeout(t)
  }, [state])

  const go = useCallback((id, studentId) => {
    if (studentId) setFocusStudent(studentId)
    window.location.hash = `/${id}`
    setPage(id)
    window.scrollTo({ top: 0 })
  }, [])

  const showToast = useCallback((text, tone = 'default') => {
    setToast({ id: Date.now(), text, tone })
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setToast(null), 2600)
  }, [])

  useEffect(() => () => timer.current && clearTimeout(timer.current), [])

  const addRecord = useCallback((studentId, record) => {
    setState((prev) => ({
      ...prev,
      records: { ...prev.records, [studentId]: [record, ...(prev.records[studentId] || [])] },
    }))
  }, [])

  const addFeedback = useCallback((studentId, entry) => {
    setState((prev) => ({
      ...prev,
      feedbacks: { ...prev.feedbacks, [studentId]: [entry, ...(prev.feedbacks[studentId] || [])] },
    }))
  }, [])

  const setChecklist = useCallback((id, value) => {
    setState((prev) => ({ ...prev, checklist: { ...prev.checklist, [id]: value } }))
  }, [])

  const setSettings = useCallback((next) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, ...next } }))
  }, [])

  const [title, subtitle] = TITLES[page]
  const today = useMemo(
    () =>
      new Date().toLocaleDateString('ko-KR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        weekday: 'short',
      }),
    []
  )

  const ctx = {
    students: STUDENTS,
    state,
    go,
    showToast,
    addRecord,
    addFeedback,
    setChecklist,
    setSettings,
    focusStudent,
    setFocusStudent,
    openSettings: () => setSettingsOpen(true),
  }

  return (
    <div className="min-h-full bg-[#f7f8fa]">
      {/* 데스크톱 사이드바 */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[228px] p-3 lg:block">
        <div className="card flex h-full flex-col rounded-[18px] p-3">
          <button
            type="button"
            onClick={() => go('dashboard')}
            className="flex items-center gap-2.5 rounded-xl px-2 py-2 text-left"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-[9px] bg-[#3182f6] text-[15px] font-black text-white">
              E
            </span>
            <span>
              <span className="block text-[14.5px] font-extrabold leading-tight text-[#191f28]">에듀플로우</span>
              <span className="block text-[10.5px] font-medium text-[#8b95a1]">교습소 AI 업무 데모</span>
            </span>
          </button>

          <div className="mt-5">
            <p className="mb-1.5 px-2 text-[10.5px] font-semibold tracking-wide text-[#b0b8c1]">업무 메뉴</p>
            <nav className="space-y-0.5">
              {NAV.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => go(item.id)}
                  className={`nav-item ${page === item.id ? 'active' : ''}`}
                  aria-current={page === item.id ? 'page' : undefined}
                >
                  <Icon name={item.icon} className="h-[17px] w-[17px]" />
                  <span className="flex-1 truncate">{item.label}</span>
                  {item.id === 'students' && (
                    <span className="rounded-md bg-[#f2f4f6] px-1.5 py-0.5 text-[10px] font-bold text-[#8b95a1]">4</span>
                  )}
                </button>
              ))}
            </nav>
          </div>

          <div className="mt-4 rounded-xl border border-[#e5e8eb] bg-[#fbfcfd] p-3">
            <p className="text-[11.5px] font-semibold text-[#4e5968]">지금은 데모 화면이에요</p>
            <p className="hint mt-1">
              학생 이름·점수는 모두 가상 데이터입니다. 실제 개인정보는 하나도 들어 있지 않아요.
            </p>
          </div>

          <div className="mt-auto border-t border-[#e5e8eb] pt-3">
            <div className="flex items-center gap-2.5 rounded-xl px-2 py-1.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#e8f3ff] text-[11px] font-bold text-[#1b64da]">
                원
              </span>
              <div className="min-w-0">
                <p className="truncate text-[12px] font-semibold text-[#333d4b]">{ACADEMY.owner}</p>
                <p className="truncate text-[10.5px] text-[#8b95a1]">{ACADEMY.name}</p>
              </div>
            </div>
            <p className="mt-2 px-2 text-[10px] leading-relaxed text-[#b0b8c1]">
              학생 {ACADEMY.students}명 · {ACADEMY.subjects}
            </p>
          </div>
        </div>
      </aside>

      <div className="lg:pl-[228px]">
        {/* 상단바 */}
        <header className="sticky top-0 z-20 border-b border-[#e5e8eb] bg-[#f7f8fa]/90 backdrop-blur-md lg:border-0 lg:bg-transparent lg:pt-3">
          <div className="mx-auto flex max-w-[1200px] items-center gap-3 px-4 py-3 lg:rounded-[16px] lg:border lg:border-[#e5e8eb] lg:bg-white/85 lg:px-5 lg:py-2.5">
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] bg-[#3182f6] text-[13px] font-black text-white lg:hidden">
                E
              </span>
              <div className="min-w-0">
                <h1 className="truncate text-[15px] font-bold leading-tight text-[#191f28]">{title}</h1>
                <p className="hidden truncate text-[11.5px] text-[#8b95a1] sm:block">{subtitle}</p>
              </div>
            </div>
            <span className="hidden text-[11.5px] font-medium text-[#8b95a1] md:block">{today}</span>
            <Badge tone="brand" className="flex-none">데모</Badge>
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="btn btn-line btn-sm !w-9 !px-0"
              aria-label="AI 연결 설정"
              title="AI 연결 설정"
            >
              <Icon name="gear" className="h-[17px] w-[17px]" />
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-[1200px] px-4 pb-28 pt-1 lg:px-5 lg:pb-10">
          {page === 'dashboard' && <Dashboard {...ctx} />}
          {page === 'students' && <Students {...ctx} />}
          {page === 'photos' && <Photos {...ctx} />}
          {page === 'blog' && <BlogPlace {...ctx} />}
          {page === 'roadmap' && <Roadmap {...ctx} />}

          <footer className="mt-10 hidden items-center justify-between border-t border-[#e5e8eb] pt-4 text-[11px] text-[#8b95a1] lg:flex">
            <span>
              {ACADEMY.name} · {ACADEMY.address} · {ACADEMY.hours}
            </span>
            <span>데모 데이터 · 서버비 0원 · GitHub Pages</span>
          </footer>
        </main>
      </div>

      {/* 모바일 하단 탭 */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-[#e5e8eb] bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden">
        <div className="grid grid-cols-5">
          {NAV.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => go(item.id)}
              className={`flex flex-col items-center gap-1 py-2.5 ${
                page === item.id ? 'text-[#1b64da]' : 'text-[#8b95a1]'
              }`}
              aria-current={page === item.id ? 'page' : undefined}
            >
              <Icon name={item.icon} className="h-[19px] w-[19px]" strokeWidth={page === item.id ? 2 : 1.7} />
              <span className="text-[10px] font-semibold leading-none">{item.short}</span>
            </button>
          ))}
        </div>
      </nav>

      {toast && (
        <div className="pointer-events-none fixed bottom-24 left-1/2 z-50 -translate-x-1/2 lg:bottom-8">
          <div className="toast-in flex items-center gap-2 rounded-xl bg-[#191f28] px-4 py-2.5 text-[12.5px] font-medium text-white shadow-lg">
            <Icon name={toast.tone === 'ok' ? 'check' : 'sparkles'} className="h-4 w-4" />
            {toast.text}
          </div>
        </div>
      )}

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={state.settings}
        setSettings={setSettings}
        showToast={showToast}
      />
    </div>
  )
}

function SettingsModal({ open, onClose, settings, setSettings, showToast }) {
  const [form, setForm] = useState(settings)
  useEffect(() => {
    if (open) setForm(settings)
  }, [open, settings])
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="AI 연결 설정"
      subtitle="비워 두어도 데모는 그대로 돌아갑니다. 키를 넣으면 실제 AI로 문장을 만듭니다."
      footer={
        <div className="flex items-center justify-between gap-3">
          <p className="hint">키는 이 브라우저에만 저장되고 서버로 보내지 않아요.</p>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => {
              setSettings(form)
              showToast('AI 연결 설정을 저장했어요', 'ok')
              onClose()
            }}
          >
            저장
          </button>
        </div>
      }
    >
      <div className="space-y-4">
        <Field label="AI 서비스">
          <Seg
            options={[
              { value: 'anthropic', label: 'Claude' },
              { value: 'openai', label: 'OpenAI' },
            ]}
            value={form.provider}
            onChange={(v) => setForm({ ...form, provider: v })}
          />
        </Field>
        <Field label="API 키" hint="클로드 콘솔(console.anthropic.com)에서 만든 키를 붙여넣으세요. 넣지 않으면 미리 준비된 문장 틀로 생성합니다.">
          <input
            className="input"
            type="password"
            placeholder="sk-ant-..."
            value={form.key}
            onChange={(e) => setForm({ ...form, key: e.target.value })}
          />
        </Field>
        <Field label="모델 이름" hint="잘 모르시면 그대로 두세요.">
          <input
            className="input"
            value={form.model}
            onChange={(e) => setForm({ ...form, model: e.target.value })}
          />
        </Field>
        <div className="rounded-xl bg-[#f7f8fa] p-3">
          <p className="text-[12px] font-semibold text-[#4e5968]">미팅에서 보여주실 때</p>
          <p className="hint mt-1">
            키 없이도 <b className="text-[#4e5968]">[학부모 피드백 생성]</b>을 누르면 바로 문장이 나옵니다. 실제 AI
            호출은 계약 후 원장님 계정으로 연결하면 됩니다.
          </p>
        </div>
      </div>
    </Modal>
  )
}
