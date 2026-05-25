// Velvet Court — Dashboard screen

function Dashboard({ navigate, state, setState }) {
  const { t, lang } = useT();
  const D = window.VC_DATA;
  const you = D.helpers.getPlayer("p-you");

  // Compute pending + upcoming slots across courts
  const allSlots = Object.values(D.SLOTS_BY_COURT).flat();
  const pendingSlots = allSlots.filter((s) => s.state === "pending" && !state.dismissedPending.includes(s.id)).slice(0, 3);
  const mySlots = allSlots.filter((s) => s.state === "mine").sort((a,b) => new Date(a.start) - new Date(b.start)).slice(0, 4);

  const stats = [
    { label: t.dashboard.stats_elo, value: you.elo, delta: "+24", dir: "up", mono: true },
    { label: t.dashboard.stats_matches, value: 12, delta: "+3", dir: "up" },
    { label: t.dashboard.stats_win_rate, value: "58%", delta: "+4%", dir: "up" },
    { label: t.dashboard.stats_hours, value: "24", delta: "+6", dir: "up" },
  ];

  return (
    <div className="page anim-fade">
      <div className="hero-banner mb-6">
        <div className="hero-banner__eyebrow">{greeting(t, lang)}</div>
        <h1 className="hero-banner__title">
          {lang === "ru"
            ? <>У вас <span style={{color:"var(--accent)"}}>одна игра завтра</span> и три брони ждут подтверждения.</>
            : <>You have <span style={{color:"var(--accent)"}}>one match tomorrow</span> and three bookings awaiting confirmation.</>
          }
        </h1>
        <div className="row gap-3 mt-5">
          <button className="btn btn--primary" onClick={() => navigate("/schedule")}>
            <Icon name="calendar" size={16}/>
            {t.schedule.title}
          </button>
          <button className="btn btn--ghost" onClick={() => navigate("/sparring")}>
            <Icon name="sparring" size={16}/>
            {t.actions.find_partner}
          </button>
        </div>
      </div>

      <div className="stat-grid mb-6">
        {stats.map((s, i) => (
          <div key={i} className="stat">
            <div className="stat__label">{s.label}</div>
            <div className={"stat__value " + (s.mono ? "mono" : "")}>{s.value}</div>
            <div className={"stat__delta stat__delta--" + s.dir}>
              <Icon name={s.dir === "up" ? "trendUp" : "trendDown"} size={14}/>
              {s.delta} <span className="tc-subtle">{lang === "ru" ? "за 30 дней" : "past 30 days"}</span>
            </div>
          </div>
        ))}
      </div>

      <div style={{display: "grid", gridTemplateColumns: "minmax(0,1.35fr) minmax(0,1fr)", gap: "var(--s-5)"}} className="dashboard-grid">
        <div className="card">
          <div className="card__header">
            <h3 className="card__title">{t.dashboard.pending}</h3>
            <span className="card__meta">{pendingSlots.length} {lang === "ru" ? "ожидают" : "pending"}</span>
          </div>
          {pendingSlots.length === 0 ? (
            <div className="empty">
              <div className="empty__title">{lang === "ru" ? "Нечего подтверждать" : "All clear"}</div>
              <div className="tc-muted fs-sm">{lang === "ru" ? "Все брони подтверждены" : "All your bookings are confirmed"}</div>
            </div>
          ) : (
            <div className="list">
              {pendingSlots.map((s) => {
                const court = D.helpers.getCourt(s.courtId);
                const club = D.helpers.getClub(court.clubId);
                const opp = D.helpers.getPlayer(s.opponent);
                const start = new Date(s.start);
                return (
                  <div key={s.id} className="list__row">
                    <div style={{width:48, textAlign:"center"}} className="mono">
                      <div className="fs-xs tc-subtle tt-up">{shortDate(start, lang)}</div>
                      <div className="fs-xl fw-6">{formatTime(s.hour)}</div>
                    </div>
                    <div className="divider-v"/>
                    <div className="grow">
                      <div className="fw-5">{courtName(court, lang)} · {clubName(club, lang)}</div>
                      <div className="tc-muted fs-sm">
                        {lang === "ru" ? "Соперник: " : "Opponent: "}{playerName(opp, lang)}
                      </div>
                    </div>
                    <button className="btn btn--ghost btn--sm"
                      onClick={() => setState({...state, dismissedPending: [...state.dismissedPending, s.id]})}>
                      {t.actions.decline}
                    </button>
                    <button className="btn btn--primary btn--sm"
                      onClick={() => {
                        setState({
                          ...state,
                          confirmModalSlotId: s.id,
                          dismissedPending: state.dismissedPending
                        });
                      }}>
                      {t.actions.confirm}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="card">
          <div className="card__header">
            <h3 className="card__title">{t.dashboard.suggestions}</h3>
            <a className="card__meta" style={{color:"var(--accent)", cursor:"pointer"}}
              onClick={() => navigate("/sparring")}>{t.dashboard.view_all}</a>
          </div>
          <div className="list">
            {D.SPARRING_MATCHES.slice(0, 3).map((m) => {
              const p = D.helpers.getPlayer(m.playerId);
              return (
                <div key={m.playerId} className="list__row list__row--interactive"
                  onClick={() => navigate("/sparring")}>
                  <div className="avatar">{p.initials}</div>
                  <div className="grow">
                    <div className="fw-5">{playerName(p, lang)}</div>
                    <div className="tc-muted fs-sm">
                      <span className="elo-chip">
                        <span className="elo-chip__label">ELO</span>
                        {p.elo}
                      </span>
                      <span style={{margin:"0 8px"}}>·</span>
                      {(lang === "ru" ? m.available : m.availableEn)[0]}
                    </div>
                  </div>
                  <div className="stack" style={{textAlign:"right"}}>
                    <div className="mono fw-6" style={{color:"var(--accent)"}}>{m.score}%</div>
                    <div className="tc-subtle fs-xs">{t.sparring.match_score}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card">
          <div className="card__header">
            <h3 className="card__title">{t.dashboard.upcoming}</h3>
            <a className="card__meta" style={{color:"var(--accent)", cursor:"pointer"}}
              onClick={() => navigate("/schedule")}>{t.dashboard.view_all}</a>
          </div>
          <div className="list">
            {mySlots.map((s) => {
              const court = D.helpers.getCourt(s.courtId);
              const opp = D.helpers.getPlayer(s.opponent);
              const start = new Date(s.start);
              const when = isToday(start) ? t.time.today : isTomorrow(start) ? t.time.tomorrow : shortDate(start, lang);
              return (
                <div key={s.id} className="list__row">
                  <div style={{width:48, textAlign:"center"}}>
                    <div className="fs-xs tc-subtle tt-up">{when}</div>
                    <div className="fs-xl fw-6 mono">{formatTime(s.hour)}</div>
                  </div>
                  <div className="divider-v"/>
                  <div className="grow">
                    <div className="fw-5">{courtName(court, lang)}</div>
                    <div className="tc-muted fs-sm">vs {playerName(opp, lang)}</div>
                  </div>
                  <span className="badge badge--success badge--dot">{lang === "ru" ? "Подтверждено" : "Confirmed"}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card">
          <div className="card__header">
            <h3 className="card__title">{lang === "ru" ? "Последние матчи" : "Recent matches"}</h3>
            <a className="card__meta" style={{color:"var(--accent)", cursor:"pointer"}}
              onClick={() => navigate("/history")}>{t.dashboard.view_all}</a>
          </div>
          <div className="list">
            {D.MATCHES.slice(0, 4).map((m) => {
              const opp = D.helpers.getPlayer(m.oppId);
              return (
                <div key={m.id} className="list__row">
                  <span className={"badge " + (m.won ? "badge--success" : "badge--danger")}>
                    {m.won ? (lang === "ru" ? "Победа" : "Won") : (lang === "ru" ? "Поражение" : "Lost")}
                  </span>
                  <div className="grow">
                    <div className="fw-5">vs {playerName(opp, lang)}</div>
                    <div className="tc-muted fs-sm mono">{m.score}</div>
                  </div>
                  <div className="stack" style={{textAlign:"right"}}>
                    <div className={"mono fw-6 " + (m.elo_delta > 0 ? "tc-success" : "tc-danger")}>
                      {m.elo_delta > 0 ? "+" : ""}{m.elo_delta}
                    </div>
                    <div className="tc-subtle fs-xs">{lang === "ru" ? m.date : m.dateEn}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .dashboard-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}

function greeting(t, lang) {
  const h = new Date().getHours();
  if (lang === "ru") return h < 12 ? "Доброе утро" : h < 18 ? "Добрый день" : "Добрый вечер";
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

Object.assign(window, { Dashboard });
