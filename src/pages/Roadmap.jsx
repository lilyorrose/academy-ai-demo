import React, { useState } from 'react'
import { COST_ROWS, ROADMAP } from '../data.js'
import { Icon, Badge } from '../ui.jsx'

const BEFORE_AFTER = [
  { work: '학부모 피드백 1건', before: '15~20분', after: '3분', note: '체크 후 문장 생성 → 복사' },
  { work: '주간 블로그 1편', before: '1~2시간', after: '20~30분', note: '초안 생성 → 사진만 넣기' },
  { work: '수업 사진 정리 (주 1회)', before: '40~60분', after: '5분', note: '자동 분류 폴더 확인' },
  { work: '플레이스 리뷰 답변', before: '10분', after: '2분', note: '문구 생성 → 확인 후 등록' },
]

export default function Roadmap({ go }) {
  const [openMemo, setOpenMemo] = useState(false)

  return (
    <div className="space-y-4 pt-1">
      <section className="card overflow-hidden">
        <div className="bg-gradient-to-br from-[#e8f3ff] via-white to-white p-4 sm:p-6">
          <Badge tone="brand">도입 2회 · 총 3시간</Badge>
          <h2 className="mt-2 text-[20px] font-extrabold leading-snug tracking-tight text-[#191f28] sm:text-[23px]">
            두 번 만나면, 원장님 혼자 돌아갑니다
          </h2>
          <p className="mt-1.5 max-w-[560px] text-[12.5px] leading-relaxed text-[#4e5968]">
            새로 배우는 프로그램이 아닙니다. 지금 쓰시는 클로드와 갤럭시, 구글 드라이브를 이어 붙이는 작업이에요.
            제가 옆에서 같이 하면서 두 번째 시간이 끝나면 혼자 하실 수 있게 만듭니다.
          </p>
          <div className="mt-4 flex items-center gap-2">
            {ROADMAP.map((r, i) => (
              <React.Fragment key={r.round}>
                <div className="flex items-center gap-2 rounded-xl border border-[#e5e8eb] bg-white px-3 py-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#3182f6] text-[11px] font-bold text-white">
                    {i + 1}
                  </span>
                  <div>
                    <p className="text-[11.5px] font-bold text-[#191f28]">{r.round}</p>
                    <p className="text-[10px] text-[#8b95a1]">{r.when.split(' · ')[1]}</p>
                  </div>
                </div>
                {i === 0 && <Icon name="chevron" className="h-4 w-4 text-[#b0b8c1]" />}
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        {ROADMAP.map((r, i) => (
          <section key={r.round} className="card p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-xl text-[13px] font-bold ${
                    i === 0 ? 'bg-[#e8f3ff] text-[#1b64da]' : 'bg-[#e7f7f0] text-[#1f7a5c]'
                  }`}
                >
                  {i + 1}회
                </span>
                <div>
                  <h3 className="text-[14.5px] font-bold text-[#191f28]">{r.title}</h3>
                  <p className="text-[11px] text-[#8b95a1]">{r.when}</p>
                </div>
              </div>
              <Badge tone={i === 0 ? 'brand' : 'ok'}>{r.owner.split(' ')[0]}</Badge>
            </div>

            <ul className="mt-3.5 space-y-2">
              {r.goals.map((g) => (
                <li key={g} className="flex items-start gap-2">
                  <span className="mt-[3px] flex h-4 w-4 flex-none items-center justify-center rounded-full border border-[#d1d6db]">
                    <Icon name="check" className="h-2.5 w-2.5 text-[#8b95a1]" strokeWidth={2.6} />
                  </span>
                  <span className="text-[12px] leading-relaxed text-[#4e5968]">{g}</span>
                </li>
              ))}
            </ul>

            <div className="mt-3.5 rounded-xl bg-[#f9fafb] p-3">
              <p className="text-[10.5px] font-semibold text-[#8b95a1]">이날 남는 것</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {r.output.map((o) => (
                  <span key={o} className="chip bg-white">{o}</span>
                ))}
              </div>
            </div>
          </section>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
        <section className="card">
          <div className="border-b border-[#e5e8eb] px-4 py-3">
            <h3 className="text-[13.5px] font-bold text-[#191f28]">도입 전후 비교 (데모 기준 예상)</h3>
            <p className="hint mt-0.5">실제 소요 시간은 원장님 상황에 따라 다를 수 있어요.</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[440px] text-left">
              <thead>
                <tr className="border-b border-[#f2f4f6] text-[10.5px] font-semibold text-[#8b95a1]">
                  <th className="px-4 py-2 font-semibold">업무</th>
                  <th className="px-3 py-2 font-semibold">지금</th>
                  <th className="px-3 py-2 font-semibold text-[#1b64da]">도입 후</th>
                  <th className="px-4 py-2 font-semibold">방법</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f7f8fa]">
                {BEFORE_AFTER.map((r) => (
                  <tr key={r.work} className="text-[12px]">
                    <td className="px-4 py-2.5 font-medium text-[#333d4b]">{r.work}</td>
                    <td className="px-3 py-2.5 text-[#8b95a1]">{r.before}</td>
                    <td className="px-3 py-2.5 font-semibold text-[#1b64da]">{r.after}</td>
                    <td className="px-4 py-2.5 text-[11px] text-[#8b95a1]">{r.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="card p-4">
          <h3 className="text-[13.5px] font-bold text-[#191f28]">추가로 드는 비용</h3>
          <div className="mt-2.5 space-y-2">
            {COST_ROWS.map((c) => (
              <div key={c.item} className="flex items-start justify-between gap-2 border-b border-[#f7f8fa] pb-2 last:border-0 last:pb-0">
                <div className="min-w-0">
                  <p className="text-[11.5px] font-medium text-[#333d4b]">{c.item}</p>
                  <p className="hint">{c.note}</p>
                </div>
                <span className={`flex-none text-[12px] font-bold ${c.cost === '0원' || c.cost === '없음' ? 'text-[#2f855a]' : 'text-[#191f28]'}`}>
                  {c.cost}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-3 rounded-xl bg-[#f1f7f3] px-3 py-2.5">
            <p className="text-[11px] font-semibold text-[#2f855a]">지금 쓰시는 클로드 구독 안에서 다 됩니다</p>
            <p className="mt-0.5 text-[10.5px] leading-relaxed text-[#2f855a]/80">
              API 키를 따로 사지 않아도 프롬프트 복사 방식으로 쓰실 수 있어요.
            </p>
          </div>
        </section>
      </div>

      <section className="card p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-[13.5px] font-bold text-[#191f28]">준비물은 세 가지뿐입니다</h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {['클로드 로그인 정보', '구글 계정 (드라이브)', '학생 명단 (이름·학년·시간)'].map((t, i) => (
                <span key={t} className="inline-flex items-center gap-1.5 rounded-lg bg-[#f7f8fa] px-2.5 py-1.5 text-[11.5px] text-[#4e5968]">
                  <span className="flex h-4 w-4 items-center justify-center rounded-full bg-white text-[9px] font-bold text-[#3182f6]">
                    {i + 1}
                  </span>
                  {t}
                </span>
              ))}
            </div>
          </div>
          <button type="button" className="btn btn-primary" onClick={() => go('students')}>
            <Icon name="pen" className="h-4 w-4" />
            피드백 화면부터 보기
          </button>
        </div>
      </section>

      <section className="card overflow-hidden">
        <button
          type="button"
          onClick={() => setOpenMemo((v) => !v)}
          className="flex w-full items-center justify-between px-4 py-3 text-left"
        >
          <span className="text-[11.5px] font-semibold text-[#8b95a1]">시연 순서 메모 (발표자용)</span>
          <Icon name={openMemo ? 'chevronDown' : 'chevron'} className="h-3.5 w-3.5 text-[#b0b8c1]" />
        </button>
        {openMemo && (
          <ol className="space-y-1.5 border-t border-[#e5e8eb] bg-[#fbfcfd] px-5 py-3">
            {[
              '대시보드 — “오늘 남은 일이 여기 다 보입니다”',
              '학생 기록 — 하은 선택 → 키워드 3개 체크 → [피드백 생성] (여기서 반응이 나옵니다)',
              '수업 사진 — [자동 분류] → 폴더가 생기는 화면',
              '블로그 — 겨울방학 특강 초안 생성 → 복사',
              '도입 로드맵 — “두 번이면 끝, 추가 비용 0원”',
            ].map((t, i) => (
              <li key={t} className="flex gap-2 text-[11.5px] text-[#4e5968]">
                <span className="font-bold text-[#3182f6]">{i + 1}.</span>
                {t}
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  )
}
