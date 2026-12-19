import { useId } from 'react'
import { CalendarDays, Clock3, Gauge, Hourglass, Sparkles, UsersRound, Wallet } from 'lucide-react'
import type { OrientationProfile, ParticipationConditions, Personality } from '@/types/quiz'

const axes = [
  ['social', 'Giao tiếp'],
  ['teamwork', 'Làm việc nhóm'],
  ['challenge', 'Thử thách'],
  ['structure', 'Tổ chức'],
  ['creativity', 'Sáng tạo'],
] satisfies [keyof Personality, string][]

const levels = [1, 2, 3, 4, 5]
const center = [180, 119] as const

function point(index: number, distance: number) {
  const angle = index * Math.PI * 2 / axes.length - Math.PI / 2
  return [center[0] + Math.cos(angle) * distance, center[1] + Math.sin(angle) * distance] as const
}

function polygon(distances: number[]) {
  return distances.map((distance, index) => point(index, distance).join(',')).join(' ')
}

function PersonalityRadar({ values }: { values: Personality }) {
  const id = useId()
  const radius = 75
  const scores = axes.map(([axis]) => values[axis])
  return <section className="orientation-panel orientation-radar" aria-labelledby={id + '-heading'}>
    <h2 id={id + '-heading'}>Xu hướng hoạt động</h2>
    <p className="muted">Tự đánh giá theo thang 1–5.</p>
    <svg viewBox="0 0 360 224" role="img" aria-labelledby={id + '-title ' + id + '-values'}>
      <title id={id + '-title'}>Biểu đồ radar xu hướng hoạt động</title>
      <desc id={id + '-values'}>{axes.map(([, label], index) => label + ' ' + scores[index] + '/5').join(', ')}</desc>
      {levels.map((level) => <polygon key={level} points={polygon(axes.map(() => radius * level / 5))} className="orientation-radar-ring" />)}
      {axes.map(([axis], index) => {
        const [x, y] = point(index, radius)
        return <line key={axis} x1={center[0]} y1={center[1]} x2={x} y2={y} className="orientation-radar-axis" />
      })}
      <polygon points={polygon(scores.map((score) => radius * score / 5))} className="orientation-radar-shape" />
      {axes.map(([axis, label], index) => {
        const [x, y] = point(index, radius * scores[index] / 5)
        const [labelX, labelY] = point(index, radius + 20)
        const anchor = index === 0 ? 'middle' : labelX > center[0] ? 'start' : 'end'
        return <g key={axis} aria-hidden="true">
          <circle cx={x} cy={y} r={4} className="orientation-radar-dot" />
          <text x={labelX} y={labelY - 4} textAnchor={anchor} className="orientation-radar-label">
            {label}<tspan x={labelX} dy={15} className="orientation-radar-value">{scores[index]}/5</tspan>
          </text>
        </g>
      })}
    </svg>
  </section>
}

function ProfileTags({ label, items }: { label: string; items: string[] }) {
  return <div className="orientation-profile-tags">
    <dt>{label}</dt>
    <dd>{items.length > 0 ? items.map((item) => <span className="chip theme-blue" key={item}>{item}</span>)
      : <span className="muted">Chưa xác định</span>}</dd>
  </div>
}

function Conditions({ conditions }: { conditions: ParticipationConditions }) {
  const fields = [
    { label: 'Ngày rảnh', value: conditions.availableDays.join(', '), icon: CalendarDays },
    { label: 'Khung giờ rảnh', value: conditions.availableTimeSlots.join(', '), icon: Clock3 },
    { label: 'Thời gian mỗi tuần', value: conditions.weeklyHours, icon: Hourglass },
    { label: 'Ngân sách mỗi tháng', value: conditions.monthlyBudget, icon: Wallet },
    { label: 'Mức độ cam kết', value: conditions.commitmentLevel, icon: Gauge },
    { label: 'Kinh nghiệm tham gia', value: conditions.experience, icon: UsersRound },
  ]
  return <section className="orientation-panel" aria-labelledby="orientation-conditions">
    <h2 id="orientation-conditions">Điều kiện tham gia của bạn</h2>
    <dl className="orientation-condition-grid">
      {fields.map(({ label, value, icon: Icon }) => <div key={label}>
        <dt><Icon size={17} aria-hidden="true" /> {label}</dt>
        <dd>{value || 'Chưa xác định'}</dd>
      </div>)}
    </dl>
  </section>
}

export function ProfileOverview({ profile }: { profile: OrientationProfile }) {
  return <div className="orientation-overview">
    <div className="orientation-profile-grid">
      <section className="orientation-panel orientation-profile" aria-labelledby="orientation-profile">
        <h2 id="orientation-profile"><Sparkles size={21} aria-hidden="true" /> Hồ sơ định hướng của bạn</h2>
        <h3>{profile.title}</h3>
        <p>{profile.description}</p>
        {profile.secondaryTitles.length > 0 && <p className="orientation-secondary">Xu hướng khác · {profile.secondaryTitles.join(' · ')}</p>}
        <dl className="orientation-profile-fields">
          <ProfileTags label="Lĩnh vực quan tâm" items={profile.interests} />
          <ProfileTags label="Mục tiêu phát triển" items={profile.goals} />
          <ProfileTags label="Kỹ năng muốn cải thiện" items={profile.skills} />
          <ProfileTags label="Hoạt động yêu thích" items={profile.preferredActivities} />
          {profile.preferredEnvironment !== undefined && <ProfileTags label="Môi trường mong muốn"
            items={profile.preferredEnvironment ? [profile.preferredEnvironment] : []} />}
          <ProfileTags label="Vai trò muốn thử sức" items={profile.preferredRoles} />
        </dl>
      </section>
      <PersonalityRadar values={profile.personality} />
    </div>
    <Conditions conditions={profile.conditions} />
  </div>
}
