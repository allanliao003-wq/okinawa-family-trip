import Link from 'next/link';
import { getRows } from '@/lib/supabase';

export const revalidate = 30;
export const metadata = { title: '出發須知｜沖繩家族旅行' };

// 大類順序；資料在 info_notes，section 為「須知｜大類」
const CATS = ['入境與證件', '稅費與退稅', '購物優惠', '開車', '景點時間與規定', '天氣與穿著', '緊急聯絡', '同行安排', '日文常用句'];
const PREFIX = '須知｜';

function host(url) {
  try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return '來源'; }
}

export default async function Guide() {
  const [notes, checklist, lodging, transport] = await Promise.all([
    getRows('info_notes', [['sort_order', true]]),
    getRows('checklist_items'),
    getRows('lodging'),
    getRows('transport'),
  ]);
  const rows = notes.filter((n) => n.section.startsWith(PREFIX));
  const byCat = (c) => rows.filter((n) => n.section === PREFIX + c);
  const cats = CATS.filter((c) => byCat(c).length > 0);
  const done = checklist.filter((c) => c.done).length;

  return (
    <>
      <h1>出發須知</h1>
      <p className="lead">資料查證日 2026/12/29，每則附來源。</p>

      <div className="hub small-hub">
        <Link href="/checklist" className="hubcard"><b>行前清單</b><span>{done} / {checklist.length} 完成</span></Link>
        <Link href="/transport" className="hubcard"><b>航班與租車</b><span>{transport.length} 筆</span></Link>
        <Link href="/lodging" className="hubcard"><b>住宿</b><span>{lodging.length} 間</span></Link>
        <Link href="/history" className="hubcard"><b>琉球歷史</b><span>5 分鐘入門</span></Link>
      </div>

      <nav className="jump" aria-label="大類">
        {cats.map((c) => <a key={c} href={`#${c}`}>{c}</a>)}
      </nav>

      {cats.map((c) => (
        <section key={c} id={c} className="block">
          <h2>{c}</h2>
          <ul className="facts-list">
            {byCat(c).map((n) => (
              <li key={n.id}>
                <b>{n.title}</b>
                <span>{n.content}</span>
                {n.source_url && <a className="src" href={n.source_url} target="_blank" rel="noreferrer">{host(n.source_url)}</a>}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
