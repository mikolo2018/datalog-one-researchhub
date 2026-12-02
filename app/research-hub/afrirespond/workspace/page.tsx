import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createSupabaseServerClient } from '@/lib/supabase-server';

export const dynamic = 'force-dynamic';
const workspace = '/research-hub/afrirespond/workspace';
const message = (text: string) => workspace + '?message=' + encodeURIComponent(text);

async function save(form: FormData) {
  'use server';
  const db = await createSupabaseServerClient();
  const user = db && (await db.auth.getUser()).data.user;
  if (!db || !user) redirect('/login');
  const value = (key: string) => String(form.get(key) || '').trim();
  const action = value('action');
  if (action === 'profile') {
    const { error } = await db.from('afri_pilot_profiles').upsert({ user_id: user.id, country: value('country') });
    redirect(message(error ? 'Could not save your profile.' : 'Profile saved.'));
  }
  if (action === 'study') {
    const questions = value('questions').split(/\r?\n/).map(q => q.trim()).filter(Boolean);
    const { error } = await db.from('afri_pilot_studies').insert({ title: value('title'), information: value('information'), country: value('country'), questions });
    redirect(message(error ? 'Could not save study. Enter 1 to 50 questions.' : 'Study opened for the private pilot.'));
  }
  if (action === 'response') {
    const answers = form.getAll('answer').map(answer => String(answer).trim());
    const { error } = await db.from('afri_pilot_responses').insert({ study_id: value('study'), consent: value('consent') === 'yes', answers });
    redirect(message(error ? (error.code === '23505' ? 'You already submitted this study.' : 'Submission declined. Check your country, consent and required answers.') : 'Response saved. Your reference appears below.'));
  }
  redirect(workspace);
}

export default async function Workspace({ searchParams }: { searchParams: Promise<{ message?: string }> }) {
  const db = await createSupabaseServerClient();
  const user = db && (await db.auth.getUser()).data.user;
  if (!db || !user) return <main className="container section"><h1>AfriRespond pilot</h1><p>Sign in with your invited Datalog account to access your workspace.</p><Link className="btn dark" href="/login">Datalog sign-in</Link></main>;
  const member = await db.from('afri_pilot_members').select('role').eq('user_id', user.id).maybeSingle();
  if (!member.data) return <main className="container section"><h1>Private AfriRespond pilot</h1><p>{member.error ? 'Pilot access could not be checked. Please try again.' : 'This account has no pilot invitation.'}</p><Link href="/dashboard">Return to dashboard</Link></main>;
  const researcher = member.data.role === 'researcher';
  const [studies, responses, profile] = await Promise.all([
    db.from('afri_pilot_studies').select('id,title,information,country,questions').order('created_at',{ascending:false}),
    db.from('afri_pilot_responses').select('reference,study_id,answers,submitted_at').order('submitted_at',{ascending:false}),
    db.from('afri_pilot_profiles').select('country').eq('user_id',user.id).maybeSingle()
  ]);
  const notice = (await searchParams).message;
  return <main className="container section">
    <Link href="/dashboard">My dashboard</Link>
    <h1>AfriRespond {researcher ? 'researcher' : 'respondent'} workspace</h1>
    {notice && <p role="status" className="notice">{notice}</p>}
    {researcher ? <form action={save} className="card stack">
      <h2>Create a pilot questionnaire</h2><input type="hidden" name="action" value="study"/>
      <label>Study title<input name="title" required maxLength={200}/></label>
      <label>Participant information and consent terms<textarea name="information" required maxLength={5000}/></label>
      <label>Eligible country of residence<input name="country" required maxLength={100}/></label>
      <label>Required questions, one per line<textarea name="questions" required rows={5}/></label>
      <button className="btn dark">Open study for pilot participants</button>
    </form> : <form action={save} className="card stack"><h2>Respondent profile</h2><input type="hidden" name="action" value="profile"/><label>Country of residence<input name="country" required maxLength={100} defaultValue={profile.data?.country || ''}/></label><button className="btn">Save profile</button></form>}
    <h2>{researcher ? 'Your studies and responses' : 'Pilot studies'}</h2>
    {studies.error || responses.error ? <p>Study records could not be loaded.</p> : !studies.data?.length ? <p>No pilot studies yet.</p> : studies.data.map(study => {
      const receipts = (responses.data || []).filter(row => row.study_id === study.id);
      const eligible = profile.data?.country.trim().toLowerCase() === study.country.trim().toLowerCase();
      return <article className="card stack" key={study.id}><h3>{study.title}</h3><p style={{whiteSpace:'pre-line'}}>{study.information}</p><p>Eligible country of residence: {study.country}</p>
        {researcher && <p>{receipts.length} submitted responses</p>}
        {receipts.map(row => <details key={row.reference}><summary>Submission {row.reference}</summary><ol>{(study.questions as string[]).map((q,i) => <li key={i}><strong>{q}</strong><p>{row.answers[i]}</p></li>)}</ol></details>)}
        {!researcher && !receipts.length && (eligible ? <form action={save} className="stack"><input type="hidden" name="action" value="response"/><input type="hidden" name="study" value={study.id}/><label><span><input style={{width:'auto'}} name="consent" type="checkbox" value="yes" required/> I have read the study information and consent to participate.</span></label>{(study.questions as string[]).map((q,i) => <label key={i}>{q}<textarea name="answer" required maxLength={5000}/></label>)}<button className="btn dark">Submit questionnaire</button></form> : <p>{profile.data ? 'Your country of residence is outside this study’s eligibility criteria.' : 'Save your country of residence to check eligibility.'}</p>)}
      </article>;
    })}
  </main>;
}
