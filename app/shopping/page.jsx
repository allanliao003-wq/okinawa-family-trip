import Link from 'next/link';
import { getRows } from '@/lib/supabase';
import { Badge, Section, Empty } from '@/components/Badge';
import SpotCard from '@/components/SpotCard';

export const revalidate = 30;
export const metadata = { title: '購物、運動用品與優惠｜沖繩家族旅行' };

const COUPON_TONE = { 已查證: 'ok', 網路分享待確認: 'coral', 待查: 'muted' };
const SPORT_CATS = ['運動', '戶外', '鞋', '網球', '運動鞋', '運動服'];
const isSportSpot = (s) => /sports|depo|テニス|網球|運動/i.test(`${s.name} ${s.name_ja ?? ''}`);

export default async function Shopping() {
  const [spots, stores, coupons, notes] = await Promise.all([
    getRows('spots'),
    getRows('stores'),
    getRows('coupons'),
    getRows('info_notes'),
  ]);
  const shop = spots.filter((s) => s.category === '購物' && s.status !== '已排除');
  const sportSpots = shop.filter(isSportSpot);
  const malls = shop.filter((s) => !isSportSpot(s));
  const sportStores = stores.filter((s) => SPORT_CATS.includes(s.category));
  const sportMalls = [...new Set(sportStores.map((s) => s.mall))];
  const tax = notes.filter((n) => n.section.startsWith('退稅'));
  const couponTips = notes.filter((n) => n.section === '優惠券');
  const mallNames = [...new Set(stores.map((s) => s.mall))];

  return (
    <>
      <h1>購物・運動用品・優惠</h1>
      <p className="lead">2026/11/1 起日本退稅改成「先付含稅價、出境時再退」。結帳前先出示優惠券；回程一定要先退稅、再托運。</p>

      <nav className="jump" aria-label="本頁目錄">
        <a href="#sports">運動用品</a><a href="#malls">商場</a><a href="#coupons">優惠券</a><a href="#tax">退稅步驟</a><a href="#brands">品牌在哪</a>
      </nav>

      <Section title="運動用品與 Outlet" id="sports">
        <p className="sub">網球拍、網球鞋、運動服的重點店。品項與庫存每天不同，想買特定型號建議出發前打電話問。</p>
        {sportMalls.length > 0 && (
          <div className="card">
            <h3>運動品牌在哪間商場</h3>
            {sportMalls.map((m) => (
              <div key={m} className="brandrow">
                <span className="k">{m}</span>
                <div className="badges">
                  {sportStores.filter((s) => s.mall === m).map((s) => (
                    <Badge key={s.id} tone={s.status === '已確認' ? 'ok' : 'muted'}>{s.brand}{s.status === '待查' ? '（待查）' : ''}</Badge>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
        {sportSpots.map((s) => <SpotCard key={s.id} s={s} />)}
      </Section>

      <Section title="商場" id="malls">
        {malls.length === 0 ? <Empty>還沒有資料</Empty> : malls.map((s) => <SpotCard key={s.id} s={s} />)}
      </Section>

      <Section title="優惠券" id="coupons">
        {couponTips.map((n) => (
          <div className="tip" key={n.id} style={{ marginBottom: 12 }}><b>{n.title}：</b>{n.content}</div>
        ))}
        {coupons.map((c) => (
          <article className="card" key={c.id}>
            <h3>{c.name}</h3>
            <div className="badges"><Badge tone={COUPON_TONE[c.status]}>{c.status}</Badge>{c.store && <Badge>{c.store}</Badge>}</div>
            {c.benefit && <p>{c.benefit}</p>}
            {c.how_to_use && <p className="sub">怎麼用：{c.how_to_use}</p>}
            {c.note && <p className="warn">⚠️ {c.note}</p>}
            {c.source_url && <div className="links"><a href={c.source_url} target="_blank" rel="noreferrer">資料來源</a></div>}
          </article>
        ))}
      </Section>

      <Section title="退稅怎麼辦" id="tax">
        <p className="sub">新制度的完整說明在 <Link href="/rules">日本旅遊新制度</Link>。</p>
        {tax.map((n) => (
          <article className="card" key={n.id}>
            <h3>{n.title}</h3>
            <p style={{ whiteSpace: 'pre-wrap' }}>{n.content}</p>
            {n.source_url && <div className="links"><a href={n.source_url} target="_blank" rel="noreferrer">資料來源</a></div>}
          </article>
        ))}
      </Section>

      <Section title="各商場有哪些品牌" id="brands">
        <p className="sub">「待查」是我查到的資料沒列出，不代表沒有，現場以實際為準。</p>
        {mallNames.map((m) => (
          <details className="card fold" key={m}>
            <summary><b>{m}</b></summary>
            <div className="badges">
              {stores.filter((s) => s.mall === m).map((s) => (
                <Badge key={s.id} tone={s.status === '已確認' ? 'ok' : 'muted'}>
                  {s.brand}{s.status === '待查' ? '（待查）' : ''}
                </Badge>
              ))}
            </div>
          </details>
        ))}
      </Section>
    </>
  );
}
