import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getStudentAffairsContext } from '@/features/staff/auth/actions';
import { CmsShell } from '@/components/admin/cms-shell';
import { cmsDisplay, cmsSans } from '../fonts';

export const metadata: Metadata = {
  title: 'CMS · Unity Student Support',
};

export default async function AdminCmsLayout({ children }: { children: React.ReactNode }) {
  const staff = await getStudentAffairsContext();
  if (!staff) {
    redirect('/admin/login');
  }

  return (
    <div className={`${cmsSans.variable} ${cmsDisplay.variable} font-sans`}>
      <CmsShell staff={{ fullName: staff.fullName, email: staff.email }}>{children}</CmsShell>
    </div>
  );
}
