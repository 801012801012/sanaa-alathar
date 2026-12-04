# Handoff
Static site (index.html, style.css, app.js, data/). Banks: dev/<field>.txt -> dev/build.sh -> data/q-*.js (check: node dev/check.js <field>).
Line format: MCQ q|o1|o2|o3|o4|answerIdx ; hard = H| prefix ; essay = E|question.
Done: general, quran, recycle, tech. Empty: agri, clean, writers, recite, poets, arts.
Data layer DB in app.js is localStorage only (no sync); president/admin flag is client-side. Backend (Supabase) not set up.
dev/deploy.sh uses a vault token path; never use a token pasted in chat.
