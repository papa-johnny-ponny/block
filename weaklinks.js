/* BLOCK. Gym Free · Weak Links: the nine "odd" exercises from Gym Free's free video
   (youtube.com/watch?v=YP9foBJkWeE) as three short sessions you add to your normal training.
   The video names the exercises and the train/touch idea but gives no sets or reps;
   the doses here are moderate starting points, said so on the info page.
   Loads after reg.js, so BLOCK_REG, EX, PROGRAMS and INFO exist. */
(function(){
const R=window.BLOCK_REG;if(!R)return;
const VID='https://www.youtube.com/watch?v=YP9foBJkWeE';
const at=s=>VID+'&t='+s+'s';

/* new exercises: only what the library did not have */
R.ex({
  gf_towel_pullup:{n:'Towel Pull-Up',c:'bodyweight',v:at(107)},
  gf_rope_climb:{n:'Rope Climb',c:'bodyweight',v:at(107)},
  gf_open_hand_row:{n:'Open-Hand Kettlebell Row',c:'aux',v:at(211)},
  gf_zercher_carry:{n:'Zercher Carry',c:'carry',v:at(322)},
  gf_active_hang:{n:'Active Hang',c:'bodyweight',v:at(380)},
  gf_straight_arm_pull:{n:'Straight-Arm Pull to Inverted',c:'skill',v:at(400)},
  gf_support_hold:{n:'Support Hold (Dip Bars or Rings)',c:'skill',v:at(414)},
  gf_support_hip_lift:{n:'Support Hold Hip Lift',c:'skill',v:at(431)},
  gf_toes_up_balance:{n:'Single-Leg Balance · Toes Up',c:'skill',v:at(549)},
  gf_rail_balance:{n:'Rail Balance',c:'skill',v:at(567)},
  gf_heels_up_squat:{n:'Heels-Up Squat',c:'bodyweight',v:at(575)},
  gf_hack_squat:{n:'Old-School Hack Squat',c:'weighted',v:at(596)}
});
R.steps({
  gf_towel_pullup:['Hang two towels over the bar and grip one in each hand.','Pull up as on a bar, keeping the thumbs wrapped around the towel.','Lower all the way under control.','Compare the count with your bar pull-ups: a big gap means the grip is the weak link.'],
  gf_rope_climb:['Grab the rope high with both hands and pull yourself up.','Pinch the rope between your feet or legs to rest the arms if you need to.','Climb hand over hand and come down the same way, never sliding.'],
  gf_open_hand_row:['Hold a kettlebell by the round body, fingers spread around it, not by the handle.','Hinge forward with a flat back.','Row it to your hip and lower it slowly without letting it slip.'],
  gf_zercher_carry:['Hold the weight in the crook of both elbows, close to your body.','Stand tall, ribs down, and walk with short steps.','Put a pad or towel on the arms if the elbows hurt.'],
  gf_active_hang:['Hang from a bar with straight arms.','Pull the shoulder blades down so you rise a little without bending the elbows.','Hold, then let the shoulders rise again slowly. Work toward one arm.'],
  gf_straight_arm_pull:['Hang from a bar or rings with straight arms and the shoulders pulled down.','Keep the elbows locked and pull with the lats to swing the hips up and over until you are upside down.','Lower back down slowly the same way.'],
  gf_support_hold:['Press up on dip bars or rings until the arms are straight.','Push the shoulders down away from the ears and brace the trunk.','On rings, turn the hands slightly out and keep the rings close to your sides.'],
  gf_support_hip_lift:['Start in a support hold with straight arms.','Press down and lift the hips as high as you can, keeping the elbows locked.','Lower slowly back to the support hold.'],
  gf_toes_up_balance:['Stand on one foot and lift the toes off the floor.','Feel for even pressure front to back and side to side.','Hold, then switch feet. If you cannot keep balance, practise this often.'],
  gf_rail_balance:['Stand on a rail, parallette or beam with one or both feet.','Stay soft in the knees and look ahead.','Step off and back on whenever you need to; time on the rail is what counts.'],
  gf_heels_up_squat:['Stand on the balls of the feet with the heels up.','Squat down as deep as you can, knees driving forward over the toes.','Keep the heels up the whole set and stand back up.'],
  gf_hack_squat:['Hold a barbell or weight behind you, just under the backside.','Lift the heels and squat down as deep as you can, staying upright.','Stand up without letting the heels drop.']
});

R.program({id:'gf_weaklinks',n:'Gym Free · Weak Links',sub:'Three short add-on sessions · grip, carries, straight arms, feet · ~20 min',shape:'days',
  group:'Gym Free',by:'Gym Free',type:['Strength','Functional','Short sessions'],
  note:'Add these to your normal training. Touch each session every week or two; put the one that shows a weak link in two or three times a week until it catches up.',
  days:[
  {key:'gf_wl_grip',eyebrow:'Session A',n:'Grip & elbows',hard:false,tag:'~20 min',items:[
    {grp:'Warm-up'},{id:'jr_basic',s:'5 min',nt:'easy, springy bounces',v:at(620)},
    {grp:'A · ropes and towels'},{id:'gf_towel_pullup',s:'3 × max',nt:'or rope climbs · stop a rep short of failure'},
    {grp:'B · thumbs'},{id:'plate_pinch',s:'3 × 20–30 s',nt:'pinch the plates every time you load a bar, too',v:at(130)},
    {grp:'C · elbow rotation'},{id:'hammer_supro',s:'2 × 8–10 each way',nt:'heavier than you think · an axe, bat or long wrench works',v:at(171)},
    {grp:'D · open hand'},{id:'gf_open_hand_row',s:'3 × 8 per side',nt:'hold the bell, not the handle'}]},
  {key:'gf_wl_carry',eyebrow:'Session B',n:'Carries & straight arms',hard:true,tag:'~25 min',items:[
    {grp:'Warm-up'},{id:'jr_basic',s:'5 min',v:at(620)},
    {grp:'A · carry in front or on the shoulder'},{id:'bearhug_carry',s:'4 × 30–40 m',nt:'sandbag if you have one · or Zercher, front rack or overhead',v:at(236)},
    {id:'gf_zercher_carry',s:'2 × 20–30 m',nt:'swap with a front rack or overhead carry if you like'},
    {grp:'B · straight-arm pulling'},{id:'gf_active_hang',s:'3 × 5 slow reps',nt:'hold 2 s at the top · work toward one arm'},
    {id:'gf_straight_arm_pull',s:'3 × 3–5',nt:'once active hangs feel solid'},
    {grp:'C · straight-arm pressing'},{id:'gf_support_hold',s:'3 × 20–30 s',nt:'rings when bars get easy'},
    {id:'gf_support_hip_lift',s:'3 × 5',nt:'once the hold is steady'}]},
  {key:'gf_wl_feet',eyebrow:'Session C',n:'Feet, knees & tempo',hard:false,tag:'~20 min',items:[
    {grp:'Warm-up'},{id:'jr_basic',s:'5 min',v:at(620)},
    {grp:'A · balance'},{id:'gf_toes_up_balance',s:'2 × 30 s per foot'},
    {id:'gf_rail_balance',s:'2–3 min',nt:'parallettes or a rail'},
    {grp:'B · toes and knees'},{id:'gf_heels_up_squat',s:'3 × 10–15',nt:'bodyweight first'},
    {id:'gf_hack_squat',s:'3 × 8–12',nt:'when heels-up squats get easy'},
    {grp:'C · tempo test'},{id:'pullups',s:'1 × 5 tempo reps',nt:'2 s up · 2 s hold · 4 s down · 2 s pause · use a load you could do 10 times · works for any lift',v:at(495)}]}
  ]},
`<h2 id="infoTitle">Gym Free · Weak Links</h2><p class="by">Gym Free · <a href="${VID}" target="_blank" rel="noopener">watch the video</a></p>
<span class="pill2">3 add-on sessions</span><span class="pill2">~20 min</span><span class="pill2">Bar, towels, a heavy bag or bell</span>
<h4>What it is</h4><p>Push, pull, squat and hinge stay the base of your training. This program covers what they leave out: a strong grip and thumbs, elbows that rotate under load, carrying awkward weight, straight-arm strength, slow controlled reps, and strong, springy feet. Each piece is small and cheap in time, and the video credits them with fewer injuries and better main lifts.</p>
<h4>Train or touch</h4><ul>
 <li><b>Touch</b> — do each session every week or two to keep what you have.</li>
 <li><b>Train</b> — when a test below shows a weak link, do that session two or three times a week until it catches up, then go back to touching it.</li></ul>
<h4>Quick tests from the video</h4><ul>
 <li><b>Grip</b> — far fewer towel pull-ups than bar pull-ups means the grip is holding you back.</li>
 <li><b>Feet</b> — stand on one foot with the toes lifted. If you cannot, or the pressure is uneven, practise it often.</li>
 <li><b>Tempo</b> — take a weight you can lift 10 times and do 5 reps at 2 s up, 2 s hold, 4 s down, 2 s pause. If you cannot, slow work is your weak link.</li></ul>
<h4>Sets and reps</h4><p>The video names the exercises but not the sets. The doses here are moderate starting points: stop each set with good form left, and add time, distance or load slowly.</p>
<h4>In the video</h4><ul>
 <li><a href="${at(42)}" target="_blank" rel="noopener">0:42</a> — Grip strength</li>
 <li><a href="${at(107)}" target="_blank" rel="noopener">1:47</a> — Ropes, towels and pinching</li>
 <li><a href="${at(171)}" target="_blank" rel="noopener">2:51</a> — Heavy elbow rotation</li>
 <li><a href="${at(211)}" target="_blank" rel="noopener">3:31</a> — Open-hand strength</li>
 <li><a href="${at(236)}" target="_blank" rel="noopener">3:56</a> — Carries</li>
 <li><a href="${at(322)}" target="_blank" rel="noopener">5:22</a> — Carry alternatives</li>
 <li><a href="${at(352)}" target="_blank" rel="noopener">5:52</a> — Straight-arm strength</li>
 <li><a href="${at(452)}" target="_blank" rel="noopener">7:32</a> — Tempo training</li>
 <li><a href="${at(524)}" target="_blank" rel="noopener">8:44</a> — Feet, ankles and knees</li>
 <li><a href="${at(643)}" target="_blank" rel="noopener">10:44</a> — Programming</li></ul>
<p>Each exercise opens its own part of the video.</p>`);
})();
