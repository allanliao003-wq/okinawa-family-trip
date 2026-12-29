import Link from 'next/link';
import { getTrip, getRows } from '@/lib/supabase';
import { fmtMD, todayTaipei } from '@/lib/format';
import { gmapsRoute, gmapsSearch, spotPath, reserveLabel } from '@/lib/maps';
import { Badge, Empty } from '@/components/Badge';

export const revalidate = 30;
export const metadata = { title: '行程｜沖繩家族旅行' };

const WD = ['日', '一', '二', '三', '四', '五', '六'];
function wd(date) {
  const [y, m, d] = date.split('-').map(Number);
  return WD[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
}

// 景點的深度資訊：在行程裡直接展開，不用切頁
function SpotDetail({ sp }) {
  const rows = [
    ['營業', sp.opening_hours],
    ['公休', sp.closed_days],
    ['票價', sp.ticket_info],
    ['停車', sp.parking],
  ].filter(([, v]) => v);
  if (!sp.description && !sp.history && !sp.tips && rows.length === 0) return null;
  return (
    <details className="more">
      <summary>看介紹・怎麼玩</summary>
      {sp.description && <p>{sp.description}</p>}
      {sp.history && <p className="hist"><b>歷史背景　</b>{sp.history}</p>}
      {rows.length > 0 && (
        <dl className="facts">
          {rows.map(([k, v]) => (<div key={k}><dt>{k}</dt><dd>{v}</dd></div>))}
        </dl>
      )}
      {sp.tips && <p className="tip">💡 {sp.tips}</p>}
      {sp.verify_note && <p className="warn">⚠️ 待確認：{sp.verify_note}</p>}
      {sp.verified_on && <div className="sub small">資料查證日：{sp.verified_on}</div>}
    </details>
  );
}

function Item({ i, sp }) {
  return (
    <li className={i.optional ? 'opt' : ''}>
      <div className="t">
        {i.start_time && i.start_time !== '—' && <span className="time">{i.start_time}</span>}
        {i.title}
      </div>
      <div className="badges">
        <Badge tone="muted">{i.category}</Badge>
        {i.optional && <Badge tone="sea">彈性・累了可略過</Badge>}
        {i.duration_min && <Badge>約 {i.duration_min} 分</Badge>}
        {sp?.elder_friendly === false && <Badge tone="coral">長輩較吃力</Badge>}
        {sp?.stroller_friendly === false && <Badge tone="coral">推車不便</Badge>}
      </div>
      {i.description && <div className="sub">{i.description}</div>}
      {i.car_note && <div className="sub">🚗 {i.car_note}</div>}
      {i.elder_plan && <div className="elder"><b>長輩怎麼辦　</b>{i.elder_plan}</div>}
      {sp && <SpotDetail sp={sp} />}
      <div className="links">
        {sp?.reserve_url && <a className="reserve" href={sp.reserve_url} rel="noreferrer">{reserveLabel(sp.reserve_url)}</a>}
        {i.map_query && <a href={gmapsSearch(i.map_query)} target="_blank" rel="noreferrer">📍 導航</a>}
        {sp && <Link href={`${spotPath(sp.category)}#${sp.id}`}>完整資料</Link>}
      </div>
    </li>
  );
}

export default async function Itinerary() {
  const trip = await getTrip();
  const [days, items, spots] = await Promise.all([
    getRows('trip_days', [['day_no', true]]),
    getRows('itinerary_items', [['day_date', true], ['sort_order', true]]),
    getRows('spots'),
  ]);
  const spotMap = Object.fromEntries(spots.map((s) => [s.id, s]));
  const today = todayTaipei();

  return (
    <>
      <h1>每日行程</h1>
      <p className="lead">
        {fmtMD(trip.start_date)} – {fmtMD(trip.end_date)}。點景點的「看介紹」就有歷史背景與營業資訊；標「彈性」的累了可以直接略過，每天的備案收在最下面。
      </p>

      <nav className="daynav" aria-label="選擇哪一天">
        {days.map((d) => {
          const date = d.day_date.slice(0, 10);
          return (
            <a key={d.day_no} href={`#day-${d.day_no}`} className={date === today ? 'on' : ''}>
              <b>D{d.day_no}</b>
              <span>{Number(date.slice(5, 7))}/{Number(date.slice(8, 10))}（{wd(date)}）</span>
            </a>
          );
        })}
      </nav>

      {days.length === 0 && <Empty>行程還在規劃中</Empty>}
      {days.map((d) => {
        const date = d.day_date.slice(0, 10);
        const main = items.filter((i) => i.day_date === date && i.plan === 'main');
        const backup = items.filter((i) => i.day_date === date && i.plan === 'backup');
        const route = gmapsRoute(main.map((i) => i.map_query));
        return (
          <section key={d.day_no} id={`day-${d.day_no}`} className="day">
            <div className={date === today ? 'dayhead today' : 'dayhead'}>
              <h2>Day {d.day_no}</h2>
              <span className="sub">{fmtMD(date)}{d.region ? ` · ${d.region}` : ''}{date === today ? ' · 今天' : ''}</span>
            </div>
            <div className="daytitle">{d.title}</div>
            {d.summary && <p className="sub">{d.summary}</p>}

            <div className="dayfacts">
              {d.hotel_note && <div><span className="k">🏨 住宿</span><span>{d.hotel_note}</span></div>}
              {d.drive_note && <div><span className="k">🚗 開車</span><span>{d.drive_note}</span></div>}
            </div>
            {d.elder_note && <div className="elder day-elder"><b>這天長輩　</b>{d.elder_note}</div>}

            {route && (
              <div className="links">
                <a href={route} target="_blank" rel="noreferrer">🗺 整天路線（Google 地圖）</a>
              </div>
            )}
            {main.length === 0 ? <Empty>尚未安排</Empty> : (
              <ul className="tl">
                {main.map((i) => <Item key={i.id} i={i} sp={i.spot_id ? spotMap[i.spot_id] : null} />)}
              </ul>
            )}
            {backup.length > 0 && (
              <details className="backup">
                <summary>下雨、太累或想換：備案與其他選擇（{backup.length}）</summary>
                {d.backup_summary && <p className="sub">{d.backup_summary}</p>}
                <ul className="tl">
                  {backup.map((i) => <Item key={i.id} i={i} sp={i.spot_id ? spotMap[i.spot_id] : null} />)}
                </ul>
              </details>
            )}
          </section>
        );
      })}
    </>
  );
}
