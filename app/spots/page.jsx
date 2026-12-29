import Link from 'next/link';
import { getRows } from '@/lib/supabase';
import SpotFilter from '@/components/SpotFilter';

export const revalidate = 30;
export const metadata = { title: '景點｜沖繩家族旅行' };

const CATS = ['歷史人文', '自然景點', '親子體驗'];

export default async function Spots() {
  const all = (await getRows('spots')).filter((s) => CATS.includes(s.category) && s.status !== '已排除');
  return (
    <>
      <h1>景點</h1>
      <p className="lead">人文歷史、自然與親子體驗。「確定」是已經決定要去的，「候選」是可以再調整的。</p>
      <Link href="/history" className="banner">
        <b>先看琉球歷史入門</b>
        <span>5 分鐘搞懂琉球王國、沖繩戰與美軍時期，每個景點都看得懂在講什麼 →</span>
      </Link>
      <SpotFilter spots={all} cats={CATS} />
    </>
  );
}
