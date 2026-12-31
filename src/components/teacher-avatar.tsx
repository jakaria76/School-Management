// The teacher's photo, or a stand-in portrait whose clothes use the school's colours.
export function TeacherAvatar({ gender, islamic = false, photo, className = "" }: { gender: "male" | "female"; islamic?: boolean; photo?: string; className?: string }) {
  if (photo) return <img src={photo} alt="" className={`rounded-full object-cover ${className}`} />;
  const skin = "#d9a27c";
  const hair = "#2b2320";
  return (
    <svg viewBox="0 0 120 120" className={`rounded-full ${className}`} aria-hidden="true">
      <g>
        <rect width="120" height="120" fill="color-mix(in oklab, var(--brand) 16%, white)" />
        {islamic ? (
          <>
            <path d="M12 122c1-23 16-32 35-35h26c19 3 34 12 35 35Z" fill="var(--brand)" />
            {gender === "female" ? (
              <>
                <path d="M60 17c-22 0-32 16-32 36 0 16-2 26-9 36 11 11 25 17 41 17s30-6 41-17c-7-10-9-20-9-36 0-20-10-36-32-36Z" fill="var(--accent)" />
                <path d="M43 52c0-14 7-21 17-21s17 7 17 21c0 15-7 24-17 24S43 67 43 52Z" fill={skin} />
              </>
            ) : (
              <>
                <path d="M50 68h20v18l-10 9-10-9Z" fill={skin} />
                <path d="M46 86l14 11 14-11 5 4-15 14v18h-8v-18L41 90Z" fill="white" />
                <circle cx="40" cy="53" r="5" fill={skin} />
                <circle cx="80" cy="53" r="5" fill={skin} />
                <path d="M41 48c0-14 7-21 19-21s19 7 19 21c0 18-8 29-19 29S41 66 41 48Z" fill={skin} />
                <path d="M41 52c0 22 9 33 19 33s19-11 19-33c-3 8-7 9-12 8-4-1-10-1-14 0-5 1-9 0-12-8Z" fill={hair} />
                <path d="M39 45c-1-17 8-26 21-26s22 9 21 26c-12-4-30-4-42 0Z" fill="white" stroke="#c9ced6" />
                <path d="M39.5 39c13-4 28-4 41 0" fill="none" stroke="#c9ced6" />
              </>
            )}
          </>
        ) : gender === "female" ? (
          <>
            <path d="M60 17c-20 0-29 14-29 32 0 18-3 27-7 36h72c-4-9-7-18-7-36 0-18-9-32-29-32Z" fill={hair} />
            <path d="M14 122c1-23 16-33 34-35h24c18 2 33 12 34 35Z" fill="var(--brand)" />
            <path d="M51 70h18v17c0 6-4 10-9 10s-9-4-9-10Z" fill={skin} />
            <path d="M51 77c5 5 13 5 18 0v5c-5 4-13 4-18 0Z" fill="#b98360" />
            <path d="M42 50c0-14 7-22 18-22s18 8 18 22c0 16-8 27-18 27S42 66 42 50Z" fill={skin} />
            <path d="M40 53c0-17 8-27 22-27 11 0 18 9 18 27-4-6-7-11-8-16-8 6-20 7-28 7-1 3-2 6-4 9Z" fill={hair} />
            <path d="M44 87c-13 2-22 7-26 17l14 18h15c-3-13-5-24-3-35Z" fill="var(--accent)" />
            <path d="M44 87c3 12 13 18 25 21l8 14h-30c-4-12-6-24-3-35Z" fill="var(--accent)" opacity=".85" />
          </>
        ) : (
          <>
            <path d="M12 122c1-23 16-32 35-35h26c19 3 34 12 35 35Z" fill="var(--brand)" />
            <path d="M46 86l14 14 14-14 6 3-9 19-11-8-11 8-9-19Z" fill="white" />
            <path d="M56 99h8l3 23H53Z" fill="var(--accent)" />
            <path d="M50 68h20v19L60 99 50 87Z" fill={skin} />
            <path d="M50 76c6 5 14 5 20 0v5c-6 4-14 4-20 0Z" fill="#b98360" />
            <circle cx="40" cy="53" r="5" fill={skin} />
            <circle cx="80" cy="53" r="5" fill={skin} />
            <path d="M41 48c0-14 7-21 19-21s19 7 19 21c0 18-8 29-19 29S41 66 41 48Z" fill={skin} />
            <path d="M39 50c-3-19 6-31 22-31 15 0 23 11 20 31-2-4-3-8-4-13-10 3-23 2-30-2-4 4-6 9-8 15Z" fill={hair} />
          </>
        )}
        <g fill={hair}>
          <circle cx="52.5" cy="53" r="2" />
          <circle cx="67.5" cy="53" r="2" />
        </g>
        <path d="M54 63.5c3.5 3.5 8.5 3.5 12 0" fill="none" stroke={islamic && gender === "male" ? "#e8b99a" : "#8c4a3a"} strokeWidth="2.2" strokeLinecap="round" />
      </g>
    </svg>
  );
}
