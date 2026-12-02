import Link from 'next/link';

export const metadata = {
  title: 'AfriRespond | Datalog ICT',
  description: 'Discover Datalog ICT’s research recruitment and survey platform for African studies.',
};

export default function AfriRespondPage() {
  return (
    <main>
      <section className="hub-hero">
        <div className="container">
          <Link href="/research-hub">Back to Research Hub</Link>
          <h1>AfriRespond by Datalog ICT</h1>
          <p>Plan participant recruitment, run questionnaires and collect responses for research across Africa.</p>
          <p><strong>Private pilot.</strong> Public study listings and participant registration will open after the pilot.</p>
          <div className="hero-actions">
            <a className="btn dark" href="#researchers">Recruit Participants</a>
            <a className="btn" href="#participants">Find a Study</a>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container grid grid2">
          <article className="card" id="researchers">
            <h2>For researchers</h2>
            <p>Prepare your questionnaire and define who is eligible before recruiting. For help with sampling or study design, contact Datalog’s research team.</p>
            <Link className="secondary-btn" href="/consultation">Request research support</Link>
          </article>
          <article className="card" id="participants">
            <h2>For participants</h2>
            <p>During the pilot, access is limited to invited Datalog accounts. When recruitment opens, you’ll be able to review study information, check eligibility and decide whether to take part.</p>
          </article>
        </div>
      </section>
      <section className="section alt">
        <div className="container">
          <h2>Pilot workspace</h2>
          <p>Use the authorised account to open AfriRespond and review the study workflow.</p>
          <Link className="btn dark" href="/research-hub/afrirespond/workspace">Open pilot workspace</Link>
        </div>
      </section>
    </main>
  );
}
