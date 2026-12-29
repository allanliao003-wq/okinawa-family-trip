import Link from 'next/link';
import { getRows } from '@/lib/supabase';
import { Section } from '@/components/Badge';

export const revalidate = 30;
export const metadata = { title: '出發須知｜沖繩家族旅行' };

const RULES_SECTION = '日本新制度';

export default async function Guide() {
  const [notes, checklist, lodging, transport] = await Promise.all([
    getRows('info_notes'),
    getRows('checklist_items'),
    getRows('lodging'),
    getRows('transport'),
  ]);
  const rules = notes.filter((n) => n.section === RULES_SECTION);
  const todo = checklist.filter((c) => !c.done);
  const infoCount = notes.filter((n) => n.section !== RULES_SECTION && n.section !== '琉球歷史入門' && !n.section.startsWith('退稅') && n.section !== '優惠券').length;

  const cards = [
    { href: '/rules', title: '日本旅遊新制度', desc: `這趟會碰到的新規定：退稅、出國稅、沖繩住宿稅、交通新規（${rules.length} 項）`, tone: 'hot' },
    { href: '/checklist', title: '行前清單', desc: `已完成 ${checklist.length - todo.length} / ${checklist.length} 項` },
    { href: '/transport', title: '航班與租車', desc: `${transport.length} 筆，兩台車的取還車與航班` },
    { href: '/lodging', title: '住宿', desc: `${lodging.length} 間：那霸 2 晚、讀谷 3 晚` },
    { href: '/info', title: '實用資訊', desc: `自駕須知、禮儀、緊急電話、日文常用句（${infoCount} 則）` },
    { href: '/history', title: '琉球歷史入門', desc: '出發前花 5 分鐘看，景點會好看很多' },
  ];

  return (
    <>
      <h1>出發須知</h1>
      <p className="lead">出國前要辦的、要帶的、要知道的都在這裡。</p>

      <div className="hub">
        {cards.map((c) => (
          <Link key={c.href} href={c.href} className={c.tone === 'hot' ? 'hubcard hot' : 'hubcard'}>
            <b>{c.title}</b>
            <span>{c.desc}</span>
          </Link>
        ))}
      </div>

      {todo.length > 0 && (
        <Section title="還沒做的事">
          <div className="card">
            {todo.slice(0, 8).map((r) => (
              <div className="check" key={r.id}>
                <span className="box" />
                <div>
                  <div>{r.title}</div>
                  {r.note && <div className="sub">{r.note}</div>}
                </div>
              </div>
            ))}
            {todo.length > 8 && <div className="links"><Link href="/checklist">看全部 {todo.length} 項</Link></div>}
          </div>
        </Section>
      )}
    </>
  );
}
