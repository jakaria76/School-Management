// The student's photo, or a stand-in portrait in the institution's colours.
export function StudentAvatar({ gender, islamic = false, photo, className = "" }: { gender: "male" | "female"; islamic?: boolean; photo?: string; className?: string }) {
  if (photo) return <img src={photo} alt="" className={`rounded-full object-cover ${className}`} />;
  const skin = "#dca880";
  const hair = "#2b2320";
  const girl = gender === "female";
  return (
    <svg viewBox="0 0 120 120" className={`rounded-full ${className}`} aria-hidden="true">
      <rect width="120" height="120" fill="color-mix(in oklab, var(--accent) 30%, white)" />
      {girl && !islamic && (
        <>
          <path d="M60 20c-21 0-31 14-31 31 0 11 3 18 8 23h46c5-5 8-12 8-23 0-17-10-31-31-31Z" fill={hair} />
          <circle cx="26" cy="66" r="11" fill={hair} />
          <circle cx="94" cy="66" r="11" fill={hair} />
          <circle cx="33" cy="59" r="4" fill="var(--brand)" />
          <circle cx="87" cy="59" r="4" fill="var(--brand)" />
        </>
      )}
      <path d="M18 122c1-22 14-31 31-33h22c17 2 30 11 31 33Z" fill="white" />
      <path d="M34 122V94l9-4v32ZM86 122V94l-9-4v32Z" fill="var(--brand)" />
      <path d="M52 76h16v14l-8 8-8-8Z" fill="#c48e68" />
      <path d="M48 88l12 11 12-11 5 5-12 13-5-6-5 6-12-13Z" fill="var(--brand)" />
      {islamic && girl ? (
        <>
          <path d="M60 18c-23 0-33 16-33 36 0 16-3 25-9 34 11 10 25 15 42 15s31-5 42-15c-6-9-9-18-9-34 0-20-10-36-33-36Z" fill="var(--brand)" />
          <path d="M40 56c0-14 8-22 20-22s20 8 20 22-8 23-20 23-20-9-20-23Z" fill={skin} />
        </>
      ) : (
        <>
          <circle cx="38" cy="58" r="5.5" fill={skin} />
          <circle cx="82" cy="58" r="5.5" fill={skin} />
          <path d="M38 53c0-15 8-24 22-24s22 9 22 24c0 17-9 28-22 28S38 70 38 53Z" fill={skin} />
          {islamic ? (
            <path d="M37 47c-1-17 8-26 23-26s24 9 23 26c-13-4-33-4-46 0Z" fill="white" stroke="#c9ced6" />
          ) : girl ? (
            <path d="M37 54c-1-18 8-29 23-29s24 11 23 29c-5-5-8-10-9-15-9 5-20 6-28 5-2 4-5 7-9 10Z" fill={hair} />
          ) : (
            <path d="M36 54c-4-20 6-33 25-33 17 0 26 12 23 33-3-4-4-8-5-12-4 1-7 0-9-2-8 4-19 4-27 1-3 4-5 8-7 13Z" fill={hair} />
          )}
        </>
      )}
      <circle cx="51" cy="58" r="2.6" fill={hair} />
      <circle cx="69" cy="58" r="2.6" fill={hair} />
      <path d="M53 68c4 4.5 10 4.5 14 0" fill="none" stroke="#8c4a3a" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}
