# Next step: wire app.js to the site_* functions

Backend is live (project krqhpqbhhmjalzryfhva). Functions, all security definer, granted to anon:
- member_login(p_code text) -> {ok,name,field}
- member_signup(p_code text, p_name text) -> {ok,name}
- member_submit(p_code text, p_field text, p_exam_no int, p_auto numeric) -> {ok,attempt_id}
- member_state(p_code text) -> {name,attempts[],medals[]}
- member_board(p_code text, p_field text default 'general') -> {published,rows[]}

p_code is the PLAINTEXT the member typed. The server trims, uppercases, hashes "sanaa:"+code with sha256 and compares members.code, then upgrades the row to bcrypt (members.secret_hash). Never send me.hash as the credential.

anon has no direct table access. members/attempts/medals all answer 42501.

## Edits in app.js
1. `let MCODE=null;` next to `let me=null;` - plaintext, memory only, never persisted.
2. login handler: in the member branch set `MCODE=c;`. QA branch leaves it null.
3. Add:
   ```js
   const sbRpc=async(fn,args)=>{ if(!cloudOn()||!MCODE)throw new Error("no code");
     const r=await fetch(SUPA_URL+"/rest/v1/rpc/"+fn,{method:"POST",
       headers:{apikey:SUPA_KEY,Authorization:"Bearer "+SUPA_KEY,"Content-Type":"application/json"},
       body:JSON.stringify(args)});
     const t=await r.text(); let j=null; try{j=t?JSON.parse(t):null}catch(e){}
     if(!r.ok)throw new Error((j&&j.message)||("rpc "+r.status)); return j; };
   ```
4. cloudPushMember(u) -> `if(!cloudOn()||!u||!u.name||!MCODE)return false; try{await sbRpc("member_signup",{p_code:MCODE,p_name:u.name});return true}catch(e){return false}`
5. cloudPushAttempt(a,u) -> `if(!cloudOn()||!MCODE)return false; try{await sbRpc("member_submit",{p_code:MCODE,p_field:a.field,p_exam_no:a.exam,p_auto:a.mcq});a.cloud=true;DB.save(db);return true}catch(e){return false}` (23505 = already there, treat as success)
6. cloudPull: for a member, replace the gQ table reads with one `sbRpc("member_state",{p_code:MCODE})`, merge attempts (match on field+exam_no, set graded/essay from server) and medals. Keep the president path as is.
7. boardRows: when MCODE, fetch `member_board` and store into db.pubres as {n,s,t,m} rows.
8. One-time push on first login: for each local attempt without `cloud`, cloudPushAttempt; on success remove it from the local array only after the server confirmed (ok or 23505), so nothing is lost if the push fails.

## Verify before reporting
- harness at 390x844 with a synthetic member (insert sha256 row via SQL editor, plaintext TEST-MEMBER-0002, delete afterwards - destructive SQL needs the "Run query" confirm in the dialog)
- proof: signup lands a name in members, submit lands a row in attempts, member_state reads it back, board respects published=false
- direct table access still 42501
