import Link from 'next/link';
import { getTrip, getRows } from '@/lib/supabase';
import { fmtMD, parseDate, daysBetween, todayTaipei } from '@/lib/format';
import { Section, Empty } from '@/components/Badge';

export const revalidate = 30;

export default async function Home() {
  const trip = await getTrip();
  const today = todayTaipei();
  const toStart = daysBetween(parseDate(today), parseDate(trip.start_date));
  const toEnd = daysBetween(parseDate(today), parseDate(trip.end_date));
  const nights = daysBetween(parseDate(trip.start_date), parseDate(trip.end_date));
  const people = trip.adults + trip.children;

  const [days, items] = await Promise.all([
    getRows('trip_days', [['day_no', true]]),
    getRows('itinerary_items', [['day_date', true], ['sort_order', true]]),
  ]);
  const focusDate = toStart > 0 ? trip.start_date.slice(0, 10) : toEnd >= 0 ? today : null;
  const focus = focusDate ? items.filter((i) => i.day_date === focusDate && i.plan === 'main') : [];

  let heroCount;
  if (toStart > 0) heroCount = <><small>還有</small><span>{toStart}</span><small>天</small></>;
  else if (toEnd >= 0) heroCount = <><small>第</small><span>{-toStart + 1}</span><small>天</small></>;
  else heroCount = <small>歡迎回來</small>;

  return (
    <>
      <div className="hero">
        <div className="hero-text">
          <div className="sub-on">{trip.subtitle}</div>
          <h1>{trip.title}</h1>
          <div className="sub-on">{fmtMD(trip.start_date)} – {fmtMD(trip.end_date)}</div>
        </div>
        <div className="seal" aria-label="倒數">{heroCount}</div>
      </div>

      <div className="grid">
        <div className="stat"><b>{people} 人</b><span>A 車 4 人、B 車第 2 天加入</span></div>
        <div className="stat"><b>{trip.elders} 位長輩</b><span>移動方便優先</span></div>
        <div className="stat"><b>{nights + 1} 天 {nights} 晚</b><span>自駕自由行</span></div>
      </div>

      {trip.headline_notes && (
        <Section title="重點提醒">
          <div className="card"><p style={{ margin: 0 }}>{trip.headline_notes}</p></div>
          <Link href="/rules" className="banner hot">
            <b>2027 日本旅遊新制度</b>
            <span>退稅改成先付後退、沖繩住宿稅 2/1 開徵、生活道路速限 30，出發前必看 →</span>
          </Link>
          <div className="card">
            <p style={{ margin: 0 }}>🧾 <b>回程退稅：</b>先不要托運行李，到安檢前的退稅機掃護照，綠燈再托運。<Link href="/shopping">看完整步驟</Link></p>
          </div>
        </Section>
      )}

      <Section title={focusDate === today ? '今日行程' : `第一天行程（${fmtMD(trip.start_date)}）`}>
        {focus.length === 0 ? (
          <Empty>這天還沒有安排，<Link href="/itinerary">看完整行程</Link></Empty>
        ) : (
          <ul className="tl">
            {focus.map((i) => (
              <li key={i.id}>
                <div className="t">{i.start_time && <span className="time">{i.start_time}</span>}{i.title}</div>
                {i.description && <div className="sub">{i.description}</div>}
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title="快速找">
        <div className="hub">
          <Link href="/itinerary" className="hubcard"><b>每日行程</b><span>時間、導航、長輩安排</span></Link>
          <Link href="/shopping#sports" className="hubcard"><b>運動用品與 Outlet</b><span>網球、球鞋、運動服</span></Link>
          <Link href="/shopping#coupons" className="hubcard"><b>優惠券與退稅</b><span>結帳前先看</span></Link>
          <Link href="/guide" className="hubcard"><b>出發須知</b><span>新制度、清單、航班住宿</span></Link>
        </div>
      </Section>

      <Section title="六天一覽">
        <div className="daylist">
          {days.map((d) => (
            <Link key={d.day_no} href={`/itinerary#day-${d.day_no}`}>
              <div className="card">
                <div><span className="n">Day {d.day_no}</span><b>{d.title}</b></div>
                <div className="sub">{fmtMD(d.day_date.slice(0, 10))}{d.region ? ` · ${d.region}` : ''}</div>
              </div>
            </Link>
          ))}
        </div>
      </Section>
    </>
  );
}
