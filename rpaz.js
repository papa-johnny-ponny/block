/* BLOCK. Refael Paz · calisthenics splits, from his free video on training frequency
   (youtube.com/watch?v=FZxMV6lxBRA): 3 days full body, 4 days push/pull or straight arm /
   bent arm (5 with a leg day), and a 5-day movement split. The video gives the splits and
   example exercises, not sets or reps; the doses here are moderate starting points, said so
   on each info page. Loads after reg.js, so BLOCK_REG, EX, PROGRAMS and INFO exist. */
(function(){
const R=window.BLOCK_REG;if(!R)return;
const VID='https://www.youtube.com/watch?v=FZxMV6lxBRA';
const at=s=>VID+'&t='+s+'s';
const by='Refael Paz',group=by;
if(!((window.BLOCK_GROUPS||{})[group]||{}).blurb)
  R.group(group,{blurb:'Calisthenics coach. Three to five hard days a week, antagonist supersets, and always some leg work.'});

/* new exercises: only what the library did not have */
R.ex({
  rp_planche:{n:'Planche Progression',c:'skill'},
  rp_front_lever:{n:'Front Lever Progression',c:'skill'},
  rp_hspu:{n:'Handstand Push-Up',c:'skill'},
  rp_oac:{n:'One-Arm Chin-Up Progression',c:'skill'},
  rp_ring_fly:{n:'Ring Fly',c:'bodyweight'}
});
R.steps({
  rp_planche:['Pick the hardest version you can hold with straight arms: tuck, advanced tuck, straddle or full.','Lean the shoulders forward past the hands and push the floor away.','Keep the elbows locked and the body tight. Hold, or do slow lean-ins.'],
  rp_front_lever:['Hang from a bar or rings and pull the shoulder blades down.','Lift the body level with straight arms: tuck, advanced tuck, one leg or full.','Squeeze the lats and keep the hips in line. Hold, or raise and lower slowly.'],
  rp_hspu:['Kick up to a handstand against a wall, hands about shoulder width.','Lower the head toward the floor under control, elbows slightly forward.','Press back up to straight arms. Use pike push-ups or eccentrics until you can.'],
  rp_oac:['Hang from one arm, the other hand on your wrist, forearm or a towel for help.','Pull up with the working arm, shoulder down and close to the body.','Lower slowly. Use less help as you get stronger.'],
  rp_ring_fly:['Start in a push-up position with hands on low rings.','Open the arms out to the sides with a slight bend in the elbows.','Go as wide as you can control, then squeeze the rings back together.']
});

const INTRO=`<h4>How often to train</h4><p>Three to five hard days a week. Fewer is rarely enough to build strength, size and skill; six or seven, especially with double sessions, tends to pile up elbow and shoulder overuse. Rest days are real rest: walk as much as you like, but nothing that taxes the nervous system.</p>`;
const DOSE=`<h4>Sets and reps</h4><p>The video names the split and example exercises, not the sets. The doses here are moderate starting points: stop each set with a rep or two left, and adjust to your level.</p>`;
const SUPER=`<h4>Antagonist supersets</h4><p>Pair opposite movements (pull-ups with dips, rows with push-ups, biceps with triceps) and go back and forth with short rest. You fit more work and conditioning into less time.</p>`;
const src=(t,l)=>`<p class="by">${by} · <a href="${t?at(t):VID}" target="_blank" rel="noopener">${l||'watch the video'}</a></p>`;
const LEGS=[{grp:'Legs · one exercise to finish'},{id:'pistol',s:'3 × 5–8 per leg',nt:'or back squat, deadlift or Bulgarian split squat'}];

/* ---------- 3 days: full body ---------- */
R.program({id:'rp_full3',n:'Full Body · 3 days',sub:'Calisthenics · one day on, one day off · any level',shape:'days',
  group,by,type:['Calisthenics','Strength','Supersets'],
  note:'Train every other day, three days a week, and alternate A and B. Every muscle gets hit three times a week with a full rest day between.',
  days:[
  {key:'rp_f3a',eyebrow:'Day A',n:'Full body A',hard:true,tag:'~50 min',items:[
    {grp:'A · superset × 4'},{id:'wpullup',s:'4 × 4–8'},{id:'wdips',s:'4 × 4–8'},
    {grp:'B · superset × 3'},{id:'ring_rows',s:'3 × 8–12'},{id:'pushup',s:'3 × 10–20'},
    {grp:'C · legs'},{id:'pistol',s:'3 × 5–8 per leg',nt:'or back squat'},
    {grp:'D · core'},{id:'legraise',s:'3 × 8–12'}]},
  {key:'rp_f3b',eyebrow:'Day B',n:'Full body B',hard:true,tag:'~50 min',items:[
    {grp:'A · superset × 4'},{id:'wchin',s:'4 × 4–8'},{id:'rp_hspu',s:'4 × 3–6',nt:'or pike push-ups'},
    {grp:'B · superset × 3'},{id:'bw_row',s:'3 × 8–12'},{id:'ring_dip',s:'3 × 6–10'},
    {grp:'C · legs'},{id:'rdl',s:'3 × 6–10',nt:'or Bulgarian split squat'},
    {grp:'D · arms superset × 2'},{id:'sc_ring_curl',s:'2 × 10–15'},{id:'sc_ring_ext',s:'2 × 10–15'}]}
  ]},
`<h2 id="infoTitle">Full Body · 3 days</h2>${src(409,'watch this part of the video')}
<span class="pill2">3 days a week</span><span class="pill2">Any level</span><span class="pill2">Bar, rings, dip bars</span>
<h4>What it is</h4><p>The classic full-body routine, one day on and one day off. The video calls it the split that works for everyone, beginner to advanced: big muscle groups together, every movement three times a week, and a complete rest day after each session. Old-time strength athletes trained this way.</p>
${INTRO}${SUPER}${DOSE}`);

/* ---------- 4 days: push / pull ---------- */
const PUSH=[
  {grp:'A · main lift'},{id:'wdips',s:'5 × 3–6',nt:'heavy · long rest'},
  {grp:'B · shoulders'},{id:'rp_hspu',s:'3 × 4–8',nt:'or pike push-ups'},
  {grp:'C · superset × 3'},{id:'rp_ring_fly',s:'3 × 8–12'},{id:'sc_ring_ext',s:'3 × 10–15',nt:'ring head-throughs for triceps'},
  {grp:'D · superset × 3'},{id:'lateral_raise',s:'3 × 12–20'},{id:'facepull',s:'3 × 12–20',nt:'rear delts'}];
const PULL=[
  {grp:'A · main lift'},{id:'wpullup',s:'5 × 3–6',nt:'heavy · long rest'},
  {grp:'B · rows'},{id:'ring_rows',s:'3 × 8–12'},
  {grp:'C · superset × 3'},{id:'facepull',s:'3 × 12–20'},{id:'sc_ring_curl',s:'3 × 10–15'},
  {grp:'D · core'},{id:'legraise',s:'3 × 8–12'}];
R.program({id:'rp_pushpull',n:'Push / Pull · 4–5 days',sub:'Calisthenics · push, pull, rest · intermediate',shape:'days',
  group,by,type:['Calisthenics','Strength','Hypertrophy'],
  note:'Push, pull, rest, push, pull, rest, rest. Each movement twice a week. Advanced and recovering well? Add the leg day for five days.',
  days:[
  {key:'rp_pp_push1',eyebrow:'Day 1',n:'Push',hard:true,tag:'~50 min',items:[...PUSH,...LEGS]},
  {key:'rp_pp_pull1',eyebrow:'Day 2',n:'Pull',hard:true,tag:'~45 min',items:PULL},
  {key:'rp_pp_push2',eyebrow:'Day 4',n:'Push',hard:true,tag:'~50 min',items:PUSH},
  {key:'rp_pp_pull2',eyebrow:'Day 5',n:'Pull',hard:true,tag:'~45 min',items:[...PULL,...LEGS]},
  {key:'rp_pp_legs',eyebrow:'Day 6 · optional',n:'Lower body',hard:true,tag:'~45 min',items:[
    {grp:'A · main lift'},{id:'backsquat',s:'4 × 4–8',nt:'or pistol squats'},
    {grp:'B'},{id:'deadlift',s:'3 × 3–6'},
    {grp:'C · superset × 3'},{id:'bulgarian',s:'3 × 8–10 per leg'},{id:'nordic',s:'3 × 4–8'}]}
  ]},
`<h2 id="infoTitle">Push / Pull · 4–5 days</h2>${src(758,'watch this part of the video')}
<span class="pill2">4 days a week</span><span class="pill2">Intermediate</span><span class="pill2">5 days with legs</span>
<h4>What it is</h4><p>Four days a week is the sweet spot for most people: still almost a rest day between sessions, but more practice time. Splitting push from pull lets you give each heavy lift (weighted dips, weighted pull-ups) its own day and then work the smaller muscles around it, and each movement still comes twice a week.</p>
<h4>Five days</h4><p>For advanced athletes on top of sleep and food: keep push, pull, rest, push, pull and add a lower-body day before the second rest day. One hard leg day keeps you well-rounded.</p>
${INTRO}${DOSE}`);

/* ---------- 4 days: straight arm / bent arm ---------- */
const STRAIGHT=[
  {grp:'A · skill superset × 5'},{id:'rp_planche',s:'5 × 5–10 s',nt:'hardest version you hold with straight arms'},{id:'rp_front_lever',s:'5 × 5–10 s'},
  {grp:'B · superset × 3'},{id:'gf_support_hold',s:'3 × 20–30 s',nt:'rings, turned out'},{id:'rp_ring_fly',s:'3 × 6–10'},
  {grp:'C · core'},{id:'hollow_body',s:'3 × 20–30 s'}];
const BENT=[
  {grp:'A · superset × 4'},{id:'rp_hspu',s:'4 × 3–6'},{id:'rp_oac',s:'4 × 2–4 per arm',nt:'or weighted chin-ups'},
  {grp:'B · superset × 3'},{id:'wpullup',s:'3 × 4–8'},{id:'wdips',s:'3 × 4–8'}];
R.program({id:'rp_sabba',n:'Straight / Bent Arm · 4–5 days',sub:'Calisthenics · skills one day, heavy strength the next · intermediate+',shape:'days',
  group,by,type:['Calisthenics','Skill','Supersets'],
  note:'Straight arm, bent arm, rest, straight arm, bent arm, rest, rest. Three to four days between sessions of the same kind. Add the leg day for five days.',
  days:[
  {key:'rp_sb_sa1',eyebrow:'Day 1',n:'Straight arm',hard:true,tag:'~50 min',items:STRAIGHT},
  {key:'rp_sb_ba1',eyebrow:'Day 2',n:'Bent arm',hard:true,tag:'~50 min',items:[...BENT,...LEGS]},
  {key:'rp_sb_sa2',eyebrow:'Day 4',n:'Straight arm',hard:true,tag:'~50 min',items:STRAIGHT},
  {key:'rp_sb_ba2',eyebrow:'Day 5',n:'Bent arm',hard:true,tag:'~50 min',items:[...BENT,{grp:'C · legs'},{id:'deadlift',s:'3 × 3–6',nt:'or Romanian deadlift'}]},
  {key:'rp_sb_legs',eyebrow:'Day 6 · optional',n:'Lower body',hard:true,tag:'~45 min',items:[
    {grp:'A · main lift'},{id:'backsquat',s:'4 × 4–8',nt:'or pistol squats'},
    {grp:'B · superset × 3'},{id:'bulgarian',s:'3 × 8–10 per leg'},{id:'nordic',s:'3 × 4–8'}]}
  ]},
`<h2 id="infoTitle">Straight / Bent Arm · 4–5 days</h2>${src(823,'watch this part of the video')}
<span class="pill2">4 days a week</span><span class="pill2">Intermediate+</span><span class="pill2">Bar, rings, wall</span>
<h4>What it is</h4><p>One day for straight-arm skills (planche, front lever), the next for bent-arm strength (handstand push-ups, one-arm chin-ups, heavy pull-ups and dips, squats and deadlifts). Straight-arm holds load the forearms, biceps and rotator cuff more than the big torso muscles, so the two days stress different tissue even though both are upper body. You need to be strong enough to fill a whole session with straight-arm work.</p>
<h4>Five days</h4><p>For advanced athletes who recover well: add a lower-body day before the second rest day.</p>
${INTRO}${SUPER}${DOSE}`);

/* ---------- 5 days: movement split ---------- */
R.program({id:'rp_move5',n:'Movement Split · 5 days',sub:'Calisthenics · one movement per day · advanced',shape:'days',
  group,by,type:['Calisthenics','Skill','Strength'],
  note:'Five days, two full rest days. Each day goes all in on one movement, then gets a full week to recover. Good if you tend to overdo it or carry nagging pain.',
  days:[
  {key:'rp_m5_pl',eyebrow:'Day 1',n:'Planche',hard:true,tag:'~60 min',items:[
    {grp:'A · holds'},{id:'rp_planche',s:'6–8 × 5–10 s'},
    {grp:'B · presses'},{id:'pseudo_planche',s:'4 × 6–10'},
    {grp:'C · support'},{id:'gf_support_hold',s:'3 × 20–30 s',nt:'rings, turned out'},
    {grp:'D'},{id:'rp_ring_fly',s:'3 × 8–12'}]},
  {key:'rp_m5_fl',eyebrow:'Day 2',n:'Front lever',hard:true,tag:'~60 min',items:[
    {grp:'A · holds'},{id:'rp_front_lever',s:'6–8 × 5–10 s'},
    {grp:'B · pulls'},{id:'ring_rows',s:'4 × 8–12',nt:'feet raised, body level'},
    {grp:'C'},{id:'gf_straight_arm_pull',s:'3 × 3–5'},
    {grp:'D · core'},{id:'legraise',s:'3 × 8–12'}]},
  {key:'rp_m5_hs',eyebrow:'Day 4',n:'Handstand push-up',hard:true,tag:'~60 min',items:[
    {grp:'A · main'},{id:'rp_hspu',s:'6 × 3–5'},
    {grp:'B'},{id:'hspu_ecc',s:'3 × 3',nt:'5 s lowering'},
    {grp:'C · superset × 3'},{id:'lateral_raise',s:'3 × 12–20'},{id:'sc_ring_ext',s:'3 × 10–15'}]},
  {key:'rp_m5_oac',eyebrow:'Day 5',n:'One-arm chin-up',hard:true,tag:'~60 min',items:[
    {grp:'A · main'},{id:'rp_oac',s:'6 × 2–3 per arm'},
    {grp:'B'},{id:'wchin',s:'4 × 3–6'},
    {grp:'C · superset × 3'},{id:'facepull',s:'3 × 12–20'},{id:'sc_ring_curl',s:'3 × 10–15'}]},
  {key:'rp_m5_legs',eyebrow:'Day 6',n:'Lower body',hard:true,tag:'~50 min',items:[
    {grp:'A · main lift'},{id:'backsquat',s:'4 × 4–8',nt:'or pistol squats'},
    {grp:'B'},{id:'deadlift',s:'3 × 3–6'},
    {grp:'C · superset × 3'},{id:'bulgarian',s:'3 × 8–10 per leg'},{id:'nordic',s:'3 × 4–8'}]}
  ]},
`<h2 id="infoTitle">Movement Split · 5 days</h2>${src(1211,'watch this part of the video')}
<span class="pill2">5 days a week</span><span class="pill2">Advanced</span><span class="pill2">Bar, rings, wall</span>
<h4>What it is</h4><p>A "bro split" built around movements instead of muscles: a planche day, a front lever day, a handstand push-up day, a one-arm chin-up day and a leg day. Each day can take a lot of sets because it has a full week to recover, and tendons and joints recover more slowly than muscles. Useful when one movement is lagging and needs far more volume than a full-body day can give it.</p>
${INTRO}${DOSE}
<h4>Which split?</h4><ul>
 <li><b>3 days</b> — full body. Don't use another routine at three days.</li>
 <li><b>4 days</b> — push / pull, or straight arm / bent arm when you're stronger.</li>
 <li><b>5 days</b> — only if you're dedicated and recover well: either 4-day split plus a leg day, or this movement split.</li></ul>`);
})();
