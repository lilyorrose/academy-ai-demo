import React from 'react'
import { ACADEMY, TODAY_CLASSES, WEEK_STATUS } from '../data.js'
import { Icon, Badge, Bar } from '../ui.jsx'

const AVATAR = {
  blue: 'bg-[#e8f3ff] text-[#1b64da]',
  pink: 'bg-[#fdeef5] text-[#c2417b]',
  mint: 'bg-[#e7f7f0] text-[#1f7a5c]',
  amber: 'bg-[#fdf3e2] text-[#9a6a1c]',
}

function Kpi({ label, value, unit, caption, icon, tone = 'ink' }) {
  return (
    <div className="card px-4 py-3.5">
      <div className="flex items-start justify-between">
        <p className="text-[12px] font-medium text-[#6b7684]">{label}</p>
        <Icon name={icon} className="h-[15px] w-[15px] text-[#b0b8c1]" />
      </div>
      <p
        className={`mt-1.5 text-[27px] font-bold leading-none tracking-tight ${
          tone === 'brand' ? 'text-[#1b64da]' : tone === 'warn' ? 'text-[#8f6623]' : 'text-[#191f28]'
        }`}
      >
        {value}
        <span className="ml-0.5 text-[13px] font-semibold text-[#8b95a1]">{unit}</span>
      </p>
      <p className="hint mt-2">{caption}</p>
    </div>
  )
}

function WeekRow({ data, tone }) {
  const pct = Math.round((data.done / data.target) * 100)
  return (
    <div className="py-2.5">
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-[12.5px] font-medium text-[#333d4b]">{data.label}</p>
        <p className="text-[12px] font-semibold text-[#4e5968]">
          {data.done}
          <span className="text-[#b0b8c1]"> / {data.target}</span>
        </p>
      </div>
      <Bar value={pct} tone={tone} className="mt-1.5" />
    </div>
  )
}

export default function Dashboard({ students, go, state }) {
  const pending = TODAY_CLASSES.filter((c) => c.status === '피드백 미작성')
  const byId = Object.fromEntries(students.map((s) => [s.id, s]))
  const saved = Object.values(state.feedbacks || {}).reduce((n, arr) => n + arr.length, 0)

  return (
    <div className="space-y-4 pt-1">
      {/* 인사 카드 */}
      <section className="card overflow-hidden">
        <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <p className="text-[11.5px] font-semibold text-[#3182f6]">{ACADEMY.name}</p>
            <h2 className="mt-1 text-[18px] font-extrabold leading-snug tracking-tight text-[#191f28] sm:text-[20px]">
              오늘 수업 3명, 남은 피드백 {pending.length}건이에요
            </h2>
            <p className="mt-1 text-[12.5px] leading-relaxed text-[#6b7684]">
              체크 몇 번이면 학부모님께 보낼 글이 나옵니다. 오늘 안에 끝내면 이번 주 기록이 비지 않아요.
            </p>
          </div>
          <div className="flex flex-none gap-2">
            <button type="button" className="btn btn-primary" onClick={() => go('students', pending[0]?.studentId)}>
              <Icon name="pen" className="h-4 w-4" />
              피드백 쓰기
            </button>
            <button type="button" className="btn btn-line hidden sm:inline-flex" onClick={() => go('photos')}>
              사진 정리
            </button>
          </div>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-1 border-t border-[#e5e8eb] bg-[#fbfcfd] px-4 py-2.5 text-[11.5px] text-[#8b95a1] sm:px-5">
          <span>학생 {ACADEMY.students}명</span>
          <span>이번 달 저장한 기록 {31 + saved}건</span>
          <span className="text-[#2f855a]">오늘 결석 0명</span>
        </div>
      </section>

      {/* KPI */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label="오늘 수업" value="3" unit="명" caption="15:00 · 16:00 · 19:00" icon="users" />
        <Kpi
          label="피드백 미작성"
          value={String(pending.length)}
          unit="건"
          caption="어제까지 밀린 건 없어요"
          icon="pen"
          tone="warn"
        />
        <Kpi label="이번 달 피드백" value="31" unit="/ 33" caption="94% 작성 · 지난달보다 6건 많음" icon="clipboard" />
        <Kpi label="이번 주 홍보" value="3" unit="/ 4" caption="블로그 2 · 플레이스 1" icon="blog" tone="brand" />
      </section>

      <div className="grid gap-4 lg:grid-cols-[1fr_324px]">
        <div className="space-y-4">
          {/* 오늘 수업 */}
          <section className="card">
            <div className="flex items-center justify-between border-b border-[#e5e8eb] px-4 py-3">
              <h3 className="text-[14px] font-bold text-[#191f28]">오늘 수업</h3>
              <span className="text-[11.5px] text-[#8b95a1]">12월 3일 목요일</span>
            </div>
            <div className="divide-y divide-[#f2f4f6]">
              {TODAY_CLASSES.map((c) => {
                const s = byId[c.studentId]
                return (
                  <div key={c.studentId} className="flex items-center gap-3 px-4 py-3">
                    <span className="w-[38px] flex-none text-[12px] font-semibold tabular-nums text-[#4e5968]">
                      {c.time}
                    </span>
                    <span
                      className={`flex h-9 w-9 flex-none items-center justify-center rounded-full text-[12.5px] font-bold ${AVATAR[s.tone]}`}
                    >
                      {s.first.slice(0, 1)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-semibold text-[#191f28]">
                        {s.name} <span className="font-normal text-[#8b95a1]">{s.grade} · {s.class}</span>
                      </p>
                      <p className="truncate text-[11.5px] text-[#8b95a1]">{s.unit} · {s.attendance}</p>
                    </div>
                    <Badge tone={c.done ? 'warn' : 'brand'} dot>
                      {c.status}
                    </Badge>
                    <button
                      type="button"
                      className="btn btn-line btn-xs hidden sm:inline-flex"
                      onClick={() => go('students', s.id)}
                    >
                      {c.done ? '피드백' : '기록'}
                      <Icon name="chevron" className="h-3 w-3" />
                    </button>
                  </div>
                )
              })}
            </div>
            <div className="border-t border-[#e5e8eb] bg-[#fbfcfd] px-4 py-2.5">
              <p className="hint">수업이 끝나면 체크만 하고 [피드백 생성]을 누르면 됩니다. 저장은 자동이에요.</p>
            </div>
          </section>

          {/* 이번 주 발행 */}
          <section className="card">
            <div className="flex items-center justify-between border-b border-[#e5e8eb] px-4 py-3">
              <h3 className="text-[14px] font-bold text-[#191f28]">이번 주 홍보 현황</h3>
              <button type="button" className="btn btn-soft btn-xs" onClick={() => go('blog')}>
                글 만들기
              </button>
            </div>
            <div className="grid gap-x-6 px-4 py-1 sm:grid-cols-2">
              <WeekRow data={WEEK_STATUS.blog} tone="brand" />
              <WeekRow data={WEEK_STATUS.place} tone="ok" />
              <WeekRow data={WEEK_STATUS.review} tone="brand" />
              <WeekRow data={WEEK_STATUS.feedback} tone="ok" />
            </div>
            <p className="border-t border-[#f2f4f6] px-4 py-2.5 text-[11px] leading-relaxed text-[#8b95a1]">
              발행은 원장님이 네이버에서 직접 눌러 주세요. 저희는 초안과 답변 문장까지만 만들어 드립니다.
            </p>
          </section>
        </div>

        {/* 우측 레일 */}
        <div className="space-y-4">
          <section className="card">
            <div className="flex items-center justify-between border-b border-[#e5e8eb] px-4 py-3">
              <h3 className="text-[13.5px] font-bold text-[#191f28]">확인할 일</h3>
              <Badge tone="warn">{pending.length + 2}</Badge>
            </div>
            <div className="divide-y divide-[#f2f4f6]">
              <button
                type="button"
                onClick={() => go('students', pending[0]?.studentId)}
                className="flex w-full items-start gap-2.5 px-4 py-3 text-left hover:bg-[#f9fafb]"
              >
                <span className="mt-0.5 h-1.5 w-1.5 flex-none rounded-full bg-[#c08a2e]" />
                <span>
                  <span className="block text-[12.5px] font-semibold text-[#333d4b]">어제 피드백 2건</span>
                  <span className="hint">하은 · 서연 — 오늘 안에 보내면 좋아요</span>
                </span>
              </button>
              <button
                type="button"
                onClick={() => go('blog')}
                className="flex w-full items-start gap-2.5 px-4 py-3 text-left hover:bg-[#f9fafb]"
              >
                <span className="mt-0.5 h-1.5 w-1.5 flex-none rounded-full bg-[#3182f6]" />
                <span>
                  <span className="block text-[12.5px] font-semibold text-[#333d4b]">플레이스 리뷰 답변 1건</span>
                  <span className="hint">별점 5 · 24시간 안에 답변 권장</span>
                </span>
              </button>
              <button
                type="button"
                onClick={() => go('blog')}
                className="flex w-full items-start gap-2.5 px-4 py-3 text-left hover:bg-[#f9fafb]"
              >
                <span className="mt-0.5 h-1.5 w-1.5 flex-none rounded-full bg-[#2f855a]" />
                <span>
                  <span className="block text-[12.5px] font-semibold text-[#333d4b]">겨울방학 특강 글 초안</span>
                  <span className="hint">저장됨 · 검토 후 발행</span>
                </span>
              </button>
            </div>
          </section>

          <section className="card p-4">
            <p className="text-[12.5px] font-bold text-[#191f28]">이번 주 루틴</p>
            <div className="mt-2 space-y-2">
              {[
                ['월', '지난주 기록 정리', 'ok'],
                ['수', '블로그 1편', 'todo'],
                ['금', '플레이스 리뷰 답변', 'todo'],
              ].map(([d, t, st]) => (
                <div key={d} className="flex items-center gap-2.5">
                  <span className="flex h-6 w-6 flex-none items-center justify-center rounded-md bg-[#f2f4f6] text-[11px] font-bold text-[#4e5968]">
                    {d}
                  </span>
                  <span className="flex-1 text-[12px] text-[#4e5968]">{t}</span>
                  <Icon
                    name={st === 'ok' ? 'check' : 'clock'}
                    className={`h-3.5 w-3.5 ${st === 'ok' ? 'text-[#2f855a]' : 'text-[#b0b8c1]'}`}
                  />
                </div>
              ))}
            </div>
          </section>

          <section className="card bg-gradient-to-br from-[#e8f3ff] to-white p-4">
            <p className="text-[12.5px] font-bold text-[#1b64da]">2회면 혼자 돌아갑니다</p>
            <p className="mt-1 text-[11.5px] leading-relaxed text-[#4e5968]">
              1회차 기록·사진, 2회차 블로그·플레이스. 두 번의 수업으로 끝나요.
            </p>
            <button type="button" className="btn btn-primary btn-xs mt-3" onClick={() => go('roadmap')}>
              로드맵 보기
              <Icon name="chevron" className="h-3 w-3" />
            </button>
          </section>
        </div>
      </div>
    </div>
  )
}
