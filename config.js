/* Tagore Connect configuration.
   Fill in your Supabase Project URL and the "anon public" key
   (Supabase dashboard → Project Settings → API).
   The anon key is designed to be public; Row Level Security protects the data.
   NEVER put the service_role key here or anywhere in the web folder. */
window.CAMPUS_CONFIG = {
  supabaseUrl: "https://azmqwtuwzymstalvtfce.supabase.co",
  supabaseAnonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF6bXF3dHV3enltc3RhbHZ0ZmNlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU3NDczNDksImV4cCI6MjExMTMyMzM0OX0.815ImkkNaPUbKCeBaUbD4IvURBWEkXUWMEyi9YnBWWQ",

  /* College UPI ID for student fee payments (from the HDFC PayZapp QR, TID 62539388).
     This is a second lock: if the UPI ID saved in the database is ever changed to anything else,
     online payments stop until this line is changed too. Change it here only if the bank gives a new UPI ID. */
  upiVpa: "tagorecollegeofartsa.62539388@hdfcbank",

  /* Optional: Cloudflare Turnstile SITE key (public). Leave "" to use the built-in check.
     The SECRET key goes only in Supabase dashboard → Authentication → Attack Protection. */
  turnstileSiteKey: "",

  /* Shown on the sign-in page before the college settings are saved */
  collegeName: "Tagore College of Arts and Science",
  collegePlace: "Chromepet, Chennai – 44",
  affiliation: "Affiliated to the University of Madras",

  /* Optional: change bell timings for Periods I–VI ("start", "end"), 12-hour clock */
  periods: [["9:00", "9:50"], ["9:50", "10:40"], ["10:55", "11:45"], ["11:45", "12:35"], ["1:30", "2:20"], ["2:20", "3:10"]]
};
