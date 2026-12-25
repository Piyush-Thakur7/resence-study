export function SubjectGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="subjects-grid" role="status" aria-busy="true" aria-label="Loading subjects">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="subject-card rs-skel-card" aria-hidden="true">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <span className="rs-skel rs-skel-pill" style={{ width: '92px', height: '24px' }} />
            <span className="rs-skel rs-skel-pill" style={{ width: '64px', height: '20px' }} />
          </div>
          <div className="rs-skel rs-skel-line" style={{ width: '82%', height: '18px', marginBottom: '8px' }} />
          <div className="rs-skel rs-skel-line" style={{ width: '60%', height: '14px', marginBottom: '18px' }} />
          <div style={{ display: 'flex', gap: '8px' }}>
            <span className="rs-skel rs-skel-pill" style={{ width: '58px', height: '22px' }} />
            <span className="rs-skel rs-skel-pill" style={{ width: '66px', height: '22px' }} />
            <span className="rs-skel rs-skel-pill" style={{ width: '54px', height: '22px' }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function WorkspaceSkeleton() {
  return (
    <section className="workspace" role="status" aria-busy="true" aria-label="Loading workspace">
      <div className="panel-card" style={{ marginBottom: '16px' }}>
        <div className="rs-skel rs-skel-pill" style={{ width: '130px', height: '28px', marginBottom: '12px' }} />
        <div className="rs-skel rs-skel-line" style={{ width: '58%', height: '26px', marginBottom: '10px' }} />
        <div className="rs-skel rs-skel-line" style={{ width: '36%', height: '14px' }} />
      </div>
      <div style={{ display: 'flex', gap: '10px', marginBottom: '16px', overflow: 'hidden' }}>
        {[110, 120, 96, 108, 114].map((w, i) => (
          <div key={i} className="rs-skel rs-skel-pill" style={{ width: `${w}px`, height: '38px', flexShrink: 0 }} />
        ))}
      </div>
      <div className="panel-card">
        <div className="rs-skel rs-skel-line" style={{ width: '34%', height: '18px', marginBottom: '14px' }} />
        <div className="rs-skel" style={{ width: '100%', height: '340px', borderRadius: '14px' }} />
      </div>
    </section>
  );
}

export function HubSkeleton() {
  return (
    <section className="workspace" role="status" aria-busy="true" aria-label="Loading section">
      <div className="panel-card" style={{ marginBottom: '16px' }}>
        <div className="rs-skel rs-skel-pill" style={{ width: '120px', height: '26px', marginBottom: '12px' }} />
        <div className="rs-skel rs-skel-line" style={{ width: '48%', height: '24px', marginBottom: '8px' }} />
        <div className="rs-skel rs-skel-line" style={{ width: '68%', height: '14px' }} />
      </div>
      <SubjectGridSkeleton count={4} />
    </section>
  );
}
