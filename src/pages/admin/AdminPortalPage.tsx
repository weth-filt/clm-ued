import { useEffect } from 'react';
import { getSchoolPortalUrl } from '@/utils/portalEnv';
// One canonical admin interface, shared by PHP and the TypeScript simulation.
export function AdminPortalPage() {
  const url=getSchoolPortalUrl();
  useEffect(()=>{if(url!=='/school-portal') window.location.replace(url);},[url]);
  return <main className="min-h-screen bg-slate-100 p-8 text-slate-900"><div className="mx-auto max-w-lg border border-slate-300 bg-white p-6"><h1 className="mb-3 text-xl font-bold">Cổng quản trị CLM</h1><p>Cổng quản trị sử dụng server trường và API xác thực. Không hỗ trợ quản trị trên bản demo tĩnh.</p>{url!=='/school-portal'&&<a className="mt-4 inline-block text-blue-800 underline" href={url}>Mở cổng quản trị</a>}</div></main>;
}
