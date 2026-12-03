import React, { useMemo, useRef, useState } from 'react'
import { FOLDER_ROOT, SAMPLE_PHOTOS } from '../data.js'
import { Icon, Badge, Bar } from '../ui.jsx'

const AVATAR = {
  blue: 'bg-[#e8f3ff] text-[#1b64da]',
  pink: 'bg-[#fdeef5] text-[#c2417b]',
  mint: 'bg-[#e7f7f0] text-[#1f7a5c]',
  amber: 'bg-[#fdf3e2] text-[#9a6a1c]',
}

const WEEKDAY = ['일', '월', '화', '수', '목', '금', '토']

function folderFor(photo, students) {
  const s = students.find((x) => x.id === photo.studentId)
  const [date] = photo.takenAt.split(' ')
  const [y, m, d] = date.split('-')
  const wd = WEEKDAY[new Date(`${date}T00:00:00`).getDay()]
  return {
    year: `${y}년`,
    month: `${Number(m)}월`,
    day: `${Number(m)}월 ${Number(d)}일(${wd})`,
    student: `${s.name}_${s.grade}`,
    path: `${FOLDER_ROOT}/${y}년/${Number(m)}월/${Number(m)}월 ${Number(d)}일(${wd})/${s.name}_${s.grade}`,
  }
}

export default function Photos({ students, state, showToast }) {
  const [selected, setSelected] = useState([])
  const [phase, setPhase] = useState('idle')
  const [progress, setProgress] = useState(0)
  const [manual, setManual] = useState({}) // photoId -> studentId
  const [dragId, setDragId] = useState(null)
  const folderRef = useRef(null)

  const assigned = useMemo(
    () => SAMPLE_PHOTOS.map((p) => ({ ...p, studentId: manual[p.id] || p.studentId })),
    [manual]
  )

  const toggle = (id) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
    if (phase === 'done') setPhase('idle')
  }

  const runSort = () => {
    if (phase === 'sorting') return
    const count = selected.length || SAMPLE_PHOTOS.length
    setPhase('sorting')
    setProgress(0)
    let p = 0
    const timer = setInterval(() => {
      p += 12 + Math.random() * 14
      setProgress(Math.min(100, p))
      if (p >= 100) {
        clearInterval(timer)
        setTimeout(() => {
          setPhase('done')
          showToast(`${count}장을 날짜·학생별로 정리했어요`, 'ok')
          if (window.innerWidth < 1024) {
            setTimeout(() => folderRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 700)
          }
        }, 220)
      }
    }, 130)
  }

  const grouped = useMemo(() => {
    const map = new Map()
    assigned.forEach((p) => {
      if (selected.length && !selected.includes(p.id)) return
      const f = folderFor(p, students)
      if (!map.has(f.path)) map.set(f.path, [])
      map.get(f.path).push(p)
    })
    return [...map.entries()]
  }, [assigned, students, selected])

  const tree = useMemo(() => {
    const months = new Map()
    grouped.forEach(([path, photos]) => {
      const segs = path.split('/')
      const month = `${segs[1]} ${segs[2]}`
      const day = segs[3]
      if (!months.has(month)) months.set(month, new Map())
      const days = months.get(month)
      if (!days.has(day)) days.set(day, [])
      days.get(day).push({ student: segs[4], photos })
    })
    return [...months.entries()]
  }, [grouped])

  const handleDrop = (studentId) => {
    if (!dragId) return
    setManual((prev) => ({ ...prev, [dragId]: studentId }))
    setDragId(null)
    showToast('폴더를 옮겼어요', 'ok')
  }

  return (
    <div className="space-y-4 pt-1">
      <section className="card p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="max-w-[560px]">
            <p className="text-[11.5px] font-semibold text-[#3182f6]">갤럭시 → 드라이브 → 폴더</p>
            <h2 className="mt-1 text-[18px] font-extrabold tracking-tight text-[#191f28]">
              찍어 둔 사진, 이름 붙이는 일은 이제 그만
            </h2>
            <p className="mt-1 text-[12.5px] leading-relaxed text-[#6b7684]">
              수업 중에 찍은 사진을 올리면 날짜와 학생 이름으로 폴더가 만들어집니다. 학부모님께 보낼 때, 상담할 때
              바로 찾을 수 있어요.
            </p>
          </div>
          <div className="flex gap-4 text-center">
            {[
              ['8', '오늘 사진'],
              ['4', '학생 폴더'],
              ['0원', '추가 비용'],
            ].map(([v, l]) => (
              <div key={l}>
                <p className="text-[18px] font-bold leading-tight text-[#191f28]">{v}</p>
                <p className="text-[10.5px] text-[#8b95a1]">{l}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-[1fr_380px]">
        {/* 사진 */}
        <section className="card h-fit">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e5e8eb] px-4 py-2.5">
            <div className="flex items-center gap-2">
              <h3 className="text-[13.5px] font-bold text-[#191f28]">오늘 찍은 사진</h3>
              <Badge tone={selected.length ? 'brand' : 'gray'}>{selected.length ? `${selected.length}장 선택` : '전체 8장'}</Badge>
            </div>
            <div className="flex gap-1.5">
              <button
                type="button"
                className="btn btn-line btn-xs"
                onClick={() => setSelected(selected.length ? [] : SAMPLE_PHOTOS.map((p) => p.id))}
              >
                {selected.length ? '선택 해제' : '전체 선택'}
              </button>
              <button
                type="button"
                className="btn btn-primary btn-xs"
                onClick={() => runSort()}
                disabled={phase === 'sorting'}
              >
                <Icon name="sparkles" className="h-3 w-3" />
                {phase === 'sorting' ? '정리 중…' : phase === 'done' ? '다시 정리' : '자동 분류'}
              </button>
            </div>
          </div>

          {phase === 'sorting' && (
            <div className="border-b border-[#e5e8eb] bg-[#fbfcfd] px-4 py-3">
              <div className="flex items-center justify-between text-[11.5px] text-[#4e5968]">
                <span>촬영 시각과 학생 태그를 읽는 중…</span>
                <span className="tabular-nums">{Math.round(progress)}%</span>
              </div>
              <Bar value={progress} className="mt-2" />
            </div>
          )}

          <div className="grid grid-cols-2 gap-2.5 p-3 sm:grid-cols-4">
            {assigned.map((p) => {
              const s = students.find((x) => x.id === p.studentId)
              const on = selected.includes(p.id)
              const isNew = phase === 'done'
              return (
                <button
                  key={p.id}
                  type="button"
                  draggable
                  onDragStart={() => setDragId(p.id)}
                  onDragEnd={() => setDragId(null)}
                  onClick={() => toggle(p.id)}
                  className={`group relative overflow-hidden rounded-xl border text-left transition-all ${
                    on ? 'border-[#3182f6] ring-2 ring-[#e8f3ff]' : 'border-[#e5e8eb]'
                  }`}
                >
                  <div className="flex h-[82px] items-center justify-center" style={{ background: p.tone }}>
                    <Icon name="image" className="h-6 w-6 text-[#4e5968]/40" strokeWidth={1.4} />
                  </div>
                  <div className="bg-white px-2 py-1.5">
                    <p className="truncate text-[10px] font-medium text-[#4e5968]">{p.file}</p>
                    <p className="truncate text-[9.5px] text-[#8b95a1]">{p.takenAt.slice(5)} · {p.kind}</p>
                  </div>
                  <span
                    className={`absolute left-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full border ${
                      on ? 'border-[#3182f6] bg-[#3182f6] text-white' : 'border-white/70 bg-white/80 text-transparent'
                    }`}
                  >
                    <Icon name="check" className="h-3 w-3" strokeWidth={2.4} />
                  </span>
                  <span
                    className={`absolute right-1.5 top-1.5 flex h-5 items-center rounded-md px-1.5 text-[9px] font-bold ${
                      isNew ? 'bg-[#2f855a] text-white' : AVATAR[s.tone]
                    }`}
                  >
                    {isNew ? '정리됨' : s.first}
                  </span>
                </button>
              )
            })}
          </div>
          <div className="flex items-center gap-2 border-t border-[#e5e8eb] bg-[#fbfcfd] px-4 py-2.5">
            <Icon name="alert" className="h-3.5 w-3.5 flex-none text-[#b0b8c1]" />
            <p className="hint">
              사진을 학생 폴더로 끌어다 놓으면 직접 옮길 수도 있어요. 학생 얼굴이 나온 사진은 학부모님께 보내기 전에
              한 번 확인해 주세요.
            </p>
          </div>
        </section>

        {/* 폴더 */}
        <div className="space-y-3">
          <section ref={folderRef} className="card scroll-mt-16 overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#e5e8eb] px-4 py-2.5">
              <div className="flex items-center gap-1.5">
                <Icon name="drive" className="h-4 w-4 text-[#3182f6]" />
                <h3 className="text-[13px] font-bold text-[#191f28]">드라이브 폴더 미리보기</h3>
              </div>
              <Badge tone={phase === 'done' ? 'ok' : 'gray'}>{phase === 'done' ? '정리 완료' : '정리 전'}</Badge>
            </div>

            <div className="px-3 py-3">
              <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-[#4e5968]">
                <Icon name="drive" className="h-3.5 w-3.5 text-[#8b95a1]" />
                {FOLDER_ROOT}
              </div>

              {phase !== 'done' ? (
                <div className="mt-3 rounded-xl border border-dashed border-[#d1d6db] bg-[#fbfcfd] px-3 py-6 text-center">
                  <p className="text-[12px] font-semibold text-[#6b7684]">아직 정리 전이에요</p>
                  <p className="hint mt-1">[자동 분류]를 누르면 날짜·학생별 폴더가 이 자리에 생깁니다.</p>
                </div>
              ) : (
                <div className="mt-2 space-y-2">
                  {tree.map(([month, days]) => (
                    <div key={month} className="rounded-lg bg-[#f9fafb] px-2.5 py-2">
                      <p className="flex items-center gap-1 text-[11px] font-semibold text-[#4e5968]">
                        <Icon name="drive" className="h-3 w-3 text-[#b0b8c1]" />
                        {month}
                      </p>
                      {[...days].map(([day, items]) => (
                        <div key={day} className="mt-1 pl-3">
                          <p className="text-[10.5px] font-medium text-[#6b7684]">{day}</p>
                          {items.map((it) => (
                            <div key={it.student} className="mt-0.5 flex items-center justify-between gap-2 pl-2.5">
                              <p className="truncate text-[10.5px] text-[#4e5968]">
                                <span className="text-[#b0b8c1]">└ </span>
                                {it.student}
                              </p>
                              <span className="flex-none text-[10px] font-semibold text-[#3182f6]">
                                {it.photos.length}장
                              </span>
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 드래그 대상 */}
            {phase === 'done' && (
              <div className="border-t border-[#e5e8eb] px-3 py-2.5">
                <p className="mb-1.5 text-[10.5px] font-semibold text-[#8b95a1]">학생 폴더에 놓기 (끌어다 놓기)</p>
                <div className="flex flex-wrap gap-1.5">
                  {students.map((s) => (
                    <div
                      key={s.id}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => handleDrop(s.id)}
                      className={`rounded-lg border border-dashed px-2 py-1 text-[10.5px] font-medium ${
                        dragId ? 'border-[#3182f6] bg-[#e8f3ff] text-[#1b64da]' : 'border-[#d1d6db] text-[#6b7684]'
                      }`}
                    >
                      {s.name}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          <section className="card p-3.5">
            <p className="text-[12px] font-bold text-[#191f28]">이렇게 쓰시면 됩니다</p>
            <ul className="mt-2 space-y-1.5">
              {[
                '수업 끝나고 칠판·노트만 한 장 찍기',
                '주 1회 10분, 폴더만 확인',
                '상담 때 학생 폴더를 바로 열기',
              ].map((t, i) => (
                <li key={t} className="flex items-start gap-2 text-[11.5px] text-[#4e5968]">
                  <span className="mt-0.5 flex h-4 w-4 flex-none items-center justify-center rounded-full bg-[#e8f3ff] text-[9px] font-bold text-[#1b64da]">
                    {i + 1}
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      {/* 가이드 */}
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="card p-4">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#e8f3ff] text-[#1b64da]">
              <Icon name="phoneLink" className="h-4 w-4" />
            </span>
            <h3 className="text-[13.5px] font-bold text-[#191f28]">갤럭시 사진 자동 백업 (한 번만 설정)</h3>
          </div>
          <ol className="mt-3 space-y-2.5">
            {[
              ['Google 포토 앱 열기', '설정 → 백업 및 동기화 → 켜기. 모바일 데이터는 꺼 두면 요금이 나가지 않아요.'],
              ['드라이브에 ‘교습소 자료’ 폴더 만들기', '원장님 계정으로 만들고, PC에서도 같은 계정으로 로그인해요.'],
              ['촬영 폴더 지정', '카메라 설정에서 사진 저장 위치를 확인해 두면 백업이 빠짐없이 됩니다.'],
              ['PC에서 확인', 'drive.google.com 접속 → 최근 항목에서 오늘 사진 확인. 드라이브 앱을 설치하면 탐색기에서 바로 열려요.'],
            ].map(([t, d], i) => (
              <li key={t} className="flex gap-2.5">
                <span className="mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-full bg-[#f2f4f6] text-[10px] font-bold text-[#4e5968]">
                  {i + 1}
                </span>
                <div>
                  <p className="text-[12px] font-semibold text-[#333d4b]">{t}</p>
                  <p className="hint mt-0.5">{d}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-3 rounded-lg bg-[#f7f8fa] px-2.5 py-2 text-[10.5px] leading-relaxed text-[#8b95a1]">
            기기와 앱 버전에 따라 메뉴 이름이 조금 다를 수 있어요. 미팅 때 원장님 폰으로 함께 확인해 드립니다.
          </p>
          <div className="mt-2 flex items-start gap-2 rounded-lg border border-[#e5e8eb] px-2.5 py-2">
            <Icon name="phoneLink" className="mt-0.5 h-3.5 w-3.5 flex-none text-[#6b7684]" />
            <p className="text-[10.5px] leading-relaxed text-[#4e5968]">
              <b className="font-semibold">바로 PC로 보낼 때</b> — 갤럭시의 Quick Share로 Windows PC에 보내거나,
              Windows ‘휴대폰과 연결’ 앱에서 갤러리를 열 수 있어요. 자주 쓰는 방식 하나만 정해 두면 됩니다.
            </p>
          </div>
        </section>

        <section className="card p-4">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#e7f7f0] text-[#1f7a5c]">
              <Icon name="drive" className="h-4 w-4" />
            </span>
            <h3 className="text-[13.5px] font-bold text-[#191f28]">폴더 이름 규칙 (자동)</h3>
          </div>
          <div className="mt-3 rounded-xl border border-[#e5e8eb] bg-[#fbfcfd] p-3">
            <p className="font-mono text-[11px] leading-relaxed text-[#4e5968]">
              교습소 자료
              <br />└ 2026년
              <br />
              &nbsp;&nbsp;└ 12월
              <br />
              &nbsp;&nbsp;&nbsp;&nbsp;└ 12월 3일(목)
              <br />
              &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;└ 최하은_초6
              <br />
              &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;└ IMG_20261203_150512.jpg
            </p>
          </div>
          <div className="mt-3 space-y-1.5">
            <p className="text-[11.5px] font-semibold text-[#4e5968]">이 규칙으로 정리되는 이유</p>
            <p className="hint">
              사진 파일에 이미 촬영 시각이 들어 있어서, 날짜 폴더는 자동으로 정해집니다. 학생 이름은 태그 한 번만
              눌러 주시면 그 뒤로는 같은 시간대 사진이 같은 폴더로 들어갑니다.
            </p>
          </div>
          <div className="mt-3 flex items-center gap-2 rounded-lg bg-[#f1f7f3] px-2.5 py-2">
            <Icon name="check" className="h-3.5 w-3.5 text-[#2f855a]" />
            <p className="text-[10.5px] font-medium text-[#2f855a]">추가 저장 공간 결제 없이 구글 무료 15GB 안에서 충분합니다</p>
          </div>
        </section>
      </div>
    </div>
  )
}
