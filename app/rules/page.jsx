import Link from 'next/link';
import { getRows } from '@/lib/supabase';
import { Empty } from '@/components/Badge';

export const revalidate = 30;
export const metadata = { title: '日本旅遊新制度｜沖繩家族旅行' };

export default async function Rules() {
  const rows = (await getRows('info_notes')).filter((n) => n.section === '日本新制度');
  return (
    <>
      <div className="crumb"><Link href="/guide">← 出發須知</Link></div>
      <h1>日本旅遊新制度</h1>
      <p className="lead">2027/2/8–13 這趟會碰到的新規定。每則都附官方或最新來源與查證日，出發前一週會再核對一次。</p>
      {rows.length === 0 && <Empty>還沒有資料</Empty>}
      {rows.map((r) => {
        const [head, ...rest] = (r.content || '').split('\n');
        return (
          <article className="card rule" key={r.id}>
            <h3>{r.title}</h3>
            {head && <p className="rule-do">{head}</p>}
            {rest.length > 0 && <p>{rest.join('\n')}</p>}
            {r.source_url && <div className="links"><a href={r.source_url} target="_blank" rel="noreferrer">官方／資料來源</a></div>}
          </article>
        );
      })}
    </>
  );
}
