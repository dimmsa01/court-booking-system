// Velvet Court — Onboarding flow (5 steps)

function Onboarding({ navigate }) {
  const { t, lang } = useT();
  const [step, setStep] = useStateShell(0);
  const [data, setData] = useStateShell({
    city: "spb",
    level: "intermediate",
    channels: { push: true, email: true, telegram: false, sms: false },
    times: { mornings: false, afternoons: false, evenings: true, weekends: true },
  });

  const steps = [
    { title: t.onboarding.step1_title, sub: t.onboarding.step1_sub },
    { title: t.onboarding.step2_title, sub: t.onboarding.step2_sub },
    { title: t.onboarding.step3_title, sub: t.onboarding.step3_sub },
    { title: t.onboarding.step4_title, sub: t.onboarding.step4_sub },
    { title: t.onboarding.step5_title, sub: t.onboarding.step5_sub },
    { title: t.onboarding.done_title, sub: t.onboarding.done_sub },
  ];

  const isLast = step === steps.length - 1;
  const isWelcome = step === 0;

  return (
    <div className="onboarding anim-fade">
      <div className="onboarding__visual">
        <div className="row gap-3 ai-center">
          <div className="brand-mark">V</div>
          <div className="brand-name">{t.brand}</div>
        </div>

        <VelvetLogo/>

        <div className="stack gap-2" style={{maxWidth: 380}}>
          <div className="tc-muted fs-sm">
            {lang === "ru"
              ? "Дипломный проект · Разработка веб-приложения для управления расписанием спортивных объектов"
              : "Thesis project · Web app for sports facility scheduling and player coordination"}
          </div>
        </div>
      </div>

      <div className="onboarding__form">
        <div className="onboarding__steps">
          {steps.map((_, i) => (
            <div key={i}
              className={
                "onboarding__step-dot " +
                (i === step ? "onboarding__step-dot--active" :
                 i < step   ? "onboarding__step-dot--done" : "")
              }/>
          ))}
        </div>

        <div className="page-eyebrow">
          {lang === "ru" ? `Шаг ${Math.min(step+1, 5)} из 5` : `Step ${Math.min(step+1, 5)} of 5`}
        </div>
        <h1 className="page-title" style={{fontSize:"var(--t-4xl)"}}>{steps[step].title}</h1>
        <p className="tc-muted mt-3" style={{fontSize:"var(--t-lg)", maxWidth: 460}}>{steps[step].sub}</p>

        <div className="mt-6" style={{minHeight: 300}}>
          {step === 0 && (
            <div className="stack gap-4">
              <Bullet icon="calendar" title={lang === "ru" ? "Умное подтверждение брони" : "Smart booking confirmation"}
                desc={lang === "ru" ? "Напомним накануне или утром — подтвердите или освободите слот одним касанием." : "We'll nudge you before the session and release unconfirmed slots automatically."}/>
              <Bullet icon="sparring" title={lang === "ru" ? "Поиск партнёра по уровню" : "Sparring matched by level"}
                desc={lang === "ru" ? "Авто-матчинг по ELO и удобному времени." : "Auto-match by ELO and your free hours."}/>
              <Bullet icon="trophy" title={lang === "ru" ? "Рейтинг, который обновляется" : "Rating that keeps score"}
                desc={lang === "ru" ? "Результаты матчей автоматически меняют ELO." : "Your ELO updates after every logged match."}/>
            </div>
          )}

          {step === 1 && (
            <div className="stack gap-3">
              {["spb", "msk", "sgt"].map((c) => (
                <button key={c}
                  className={"choice-card " + (data.city === c ? "choice-card--selected" : "")}
                  onClick={() => setData({...data, city: c})}
                >
                  <div className="choice-card__radio"/>
                  <div className="grow">
                    <div className="choice-card__title">{cityLabel(c, t)}</div>
                    <div className="choice-card__meta">
                      {window.VC_DATA.CLUBS.filter((cl) => cl.city === c).length} {lang === "ru" ? "клубов" : "clubs"} ·
                      {" "}{window.VC_DATA.COURTS.filter((ct) => {
                        const club = window.VC_DATA.helpers.getClub(ct.clubId);
                        return club && club.city === c;
                      }).length} {lang === "ru" ? "кортов" : "courts"}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {step === 2 && (
            <div className="stack gap-3">
              {[
                { id: "beginner",     title: t.onboarding.level_beginner,     meta: t.onboarding.level_beginner_meta },
                { id: "intermediate", title: t.onboarding.level_intermediate, meta: t.onboarding.level_intermediate_meta },
                { id: "advanced",     title: t.onboarding.level_advanced,     meta: t.onboarding.level_advanced_meta },
                { id: "competitive",  title: t.onboarding.level_competitive,  meta: t.onboarding.level_competitive_meta },
              ].map((l) => (
                <button key={l.id}
                  className={"choice-card " + (data.level === l.id ? "choice-card--selected" : "")}
                  onClick={() => setData({...data, level: l.id})}
                >
                  <div className="choice-card__radio"/>
                  <div className="grow">
                    <div className="choice-card__title">{l.title}</div>
                    <div className="choice-card__meta">{l.meta}</div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {step === 3 && (
            <div className="stack gap-3">
              {[
                { id: "push", label: t.profile.push, icon: "bell" },
                { id: "email", label: t.profile.email, icon: "mail" },
                { id: "telegram", label: t.profile.telegram, icon: "send" },
                { id: "sms", label: t.profile.sms, icon: "phone" },
              ].map((c) => (
                <div key={c.id} className="choice-card" style={{cursor:"default"}}>
                  <Icon name={c.icon} size={18} className="tc-muted"/>
                  <div className="grow">
                    <div className="choice-card__title">{c.label}</div>
                  </div>
                  <div className="switch"
                    role="switch"
                    aria-checked={data.channels[c.id]}
                    onClick={() => setData({...data, channels: {...data.channels, [c.id]: !data.channels[c.id]}})}/>
                </div>
              ))}
            </div>
          )}

          {step === 4 && (
            <div className="stack gap-3">
              {[
                { id: "mornings",   label: lang === "ru" ? "Утром (07:00–11:00)" : "Mornings (7–11am)" },
                { id: "afternoons", label: lang === "ru" ? "Днём (11:00–16:00)"  : "Afternoons (11am–4pm)" },
                { id: "evenings",   label: lang === "ru" ? "Вечером (16:00–22:00)": "Evenings (4–10pm)" },
                { id: "weekends",   label: lang === "ru" ? "Выходные"             : "Weekends" },
              ].map((c) => (
                <div key={c.id} className="choice-card" style={{cursor:"default"}}>
                  <div className="grow">
                    <div className="choice-card__title">{c.label}</div>
                  </div>
                  <div className="switch"
                    role="switch"
                    aria-checked={data.times[c.id]}
                    onClick={() => setData({...data, times: {...data.times, [c.id]: !data.times[c.id]}})}/>
                </div>
              ))}
            </div>
          )}

          {step === 5 && (
            <div className="card anim-slide" style={{padding:"var(--s-6)"}}>
              <div className="stack gap-4">
                <div className="stack gap-2">
                  <span className="tc-muted fs-sm">{t.profile.city}</span>
                  <span className="fw-5">{cityLabel(data.city, t)}</span>
                </div>
                <hr className="divider" style={{margin:0}}/>
                <div className="stack gap-2">
                  <span className="tc-muted fs-sm">{t.onboarding.step3_title}</span>
                  <span className="fw-5">{t.onboarding["level_" + data.level]}</span>
                </div>
                <hr className="divider" style={{margin:0}}/>
                <div className="stack gap-2">
                  <span className="tc-muted fs-sm">{t.profile.notification_channels}</span>
                  <div className="row gap-2 wrap">
                    {Object.entries(data.channels).filter(([_, v]) => v).map(([k]) => (
                      <span key={k} className="badge">{t.profile[k]}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="row gap-3 mt-6" style={{justifyContent: isWelcome ? "flex-start" : "space-between"}}>
          {!isWelcome && (
            <button className="btn btn--ghost"
              onClick={() => setStep(Math.max(0, step-1))}>
              <Icon name="chevLeft" size={16}/>
              {t.actions.back}
            </button>
          )}
          <button className="btn btn--primary btn--lg"
            onClick={() => {
              if (isLast) navigate("/dashboard");
              else setStep(step+1);
            }}>
            {isLast ? t.actions.get_started : (isWelcome ? t.actions.get_started : t.actions.next)}
            <Icon name="arrowRight" size={16}/>
          </button>
        </div>

        <div className="mt-6 tc-subtle fs-sm">
          {lang === "ru" ? "Уже есть профиль?" : "Already registered?"} {" "}
          <a onClick={(e) => { e.preventDefault(); navigate("/dashboard"); }}
            style={{color:"var(--accent)", cursor:"pointer"}}>{t.actions.login}</a>
          {"  ·  "}
          <a onClick={(e) => { e.preventDefault(); navigate("/guest"); }}
            style={{color:"var(--fg-muted)", cursor:"pointer"}}>
            {lang === "ru" ? "Посмотреть без регистрации" : "Browse as guest"}
          </a>
        </div>
      </div>
    </div>
  );
}

function Bullet({ icon, title, desc }) {
  return (
    <div className="row gap-4 ai-start">
      <div className="avatar" style={{background:"var(--accent-soft)", color:"var(--accent-fg)", borderColor:"transparent"}}>
        <Icon name={icon} size={16}/>
      </div>
      <div className="grow">
        <div className="fw-5">{title}</div>
        <div className="tc-muted fs-sm mt-2">{desc}</div>
      </div>
    </div>
  );
}

/* ——— Velvet Court logo — tennis racket forming the V ——— */
function VelvetLogo() {
  return (
    <div className="vlogo">
      <svg
        className="vlogo__svg"
        viewBox="0 0 320 260"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Velvet Court logo"
      >
        <defs>
          {/* Racket string grid, clipped to the racket head */}
          <pattern id="vlogo-strings" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(28)">
            <path d="M0 0 V9" stroke="currentColor" strokeWidth="0.9" opacity="0.55"/>
            <path d="M0 0 H9" stroke="currentColor" strokeWidth="0.9" opacity="0.55"/>
          </pattern>
          <clipPath id="vlogo-head-clip">
            <ellipse cx="78" cy="78" rx="58" ry="68" transform="rotate(28 78 78)"/>
          </clipPath>
        </defs>

        {/* RIGHT stroke of the V — solid wedge */}
        <path
          d="M 300 22
             L 270 22
             L 168 214
             L 152 214
             Z"
          fill="currentColor"
        />

        {/* LEFT stroke of the V — the tennis racket */}
        {/* racket head (ellipse, rotated ~28deg so it reads as the V's top-left terminal) */}
        <g transform="translate(0 0)">
          {/* strings fill */}
          <g clipPath="url(#vlogo-head-clip)">
            <rect x="0" y="0" width="180" height="180" fill="url(#vlogo-strings)"/>
          </g>
          {/* head rim */}
          <ellipse
            cx="78" cy="78" rx="58" ry="68"
            transform="rotate(28 78 78)"
            fill="none"
            stroke="currentColor"
            strokeWidth="10"
          />
          {/* throat — two arms from rim down to handle */}
          <path
            d="M 108 130
               L 150 182
               M 132 108
               L 172 160"
            stroke="currentColor"
            strokeWidth="10"
            strokeLinecap="round"
            fill="none"
          />
          {/* handle / grip — continues the V stroke down to the vertex */}
          <path
            d="M 150 182
               L 160 214
               L 152 214
               L 142 184 Z"
            fill="currentColor"
          />
          {/* grip wrap lines */}
          <g stroke="var(--bg)" strokeWidth="1.5" opacity="0.9">
            <line x1="147" y1="190" x2="157" y2="188"/>
            <line x1="149" y1="197" x2="159" y2="195"/>
            <line x1="151" y1="204" x2="161" y2="202"/>
          </g>
        </g>

        {/* Tennis ball nestled at the V's vertex */}
        <g transform="translate(160 214)">
          <circle r="14" fill="var(--accent)" stroke="currentColor" strokeWidth="2"/>
          <path
            d="M -12 -4 Q 0 2 12 -4"
            fill="none"
            stroke="var(--bg)"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M -12 4 Q 0 -2 12 4"
            fill="none"
            stroke="var(--bg)"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </g>
      </svg>

      <div className="vlogo__wordmark">
        <span className="vlogo__word vlogo__word--bold">Velvet</span>
        <span className="vlogo__word">Court</span>
      </div>
      <div className="vlogo__tag">Court scheduling · player coordination</div>
    </div>
  );
}

Object.assign(window, { Onboarding, VelvetLogo });
