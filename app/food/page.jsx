import { getRows } from '@/lib/supabase';
import { Empty } from '@/components/Badge';
import SpotCard from '@/components/SpotCard';

export const revalidate = 30;
export const metadata = { title: '美食｜沖繩家族旅行' };

export default async function Food() {
  const [spots, notes] = await Promise.all([getRows('spots'), getRows('info_notes')]);
  const list = spots.filter((s) => s.category === '美食' && s.status !== '已排除');
  const extra = notes.filter((n) => n.section === '美食筆記');
  return (
    <>
      <h1>美食</h1>
      <p className="lead">牧志市場活海鮮、居酒屋與三線、週末限定的 Shima Buns，以及 7-Eleven 現泡奶茶。</p>
      {list.length === 0 ? <Empty>還沒有資料</Empty> : list.map((s) => <SpotCard key={s.id} s={s} />)}
      {extra.map((n) => (
        <article className="card" key={n.id}>
          <h3>{n.title}</h3>
          {n.content && <p style={{ whiteSpace: 'pre-wrap' }}>{n.content}</p>}
          {n.source_url && <div className="links"><a href={n.source_url} target="_blank" rel="noreferrer">資料來源</a></div>}
        </article>
      ))}
    </>
  );
}
