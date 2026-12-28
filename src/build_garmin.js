const fs=require('fs');const {Encoder,Decoder,Stream,Profile}=require('@garmin/fitsdk') // npm i @garmin/fitsdk;const T=Profile.types;
const t=fs.readFileSync('/home/user/workout-app/src/template.html','utf8');
const W=eval(t.slice(t.indexOf('const W=')+8,t.indexOf('];',t.indexOf('const W='))+1));
const num=(type,name)=>{const e=Object.entries(T[type]).find(([k,n])=>n===name);if(!e)throw type+' '+name;return +e[0]};
const U=null;// no Garmin equivalent: custom exercise, named by the step
const MAP={
kb1:[['squat','kettlebellSwingWithFlipToSquat'],['row','kettlebellRow'],['benchPress','kettlebellChestPress'],['legRaise','kettlebellLegRaises'],['curl','kettlebellBicepsCurl']],
kb2:[['lunge','weightedCurtsyLunge'],['hipRaise','kettlebellSwing'],['curl','kettlebellBicepsCurl'],['olympicLift','clean'],['shrug','uprightRow'],['pushUp','closeHandsPushUp']],
kb3:[U,['row','kettlebellRow'],['curl','kettlebellBicepsCurl'],['shoulderPress','militaryPress'],['curl','kettlebellBicepsCurl']],
kb4:[['row','kettlebellRow'],['olympicLift','clean'],['hipRaise','kettlebellSwing'],['squat','gobletSquat'],['curl','kettlebellBicepsCurl'],['tricepsExtension','overheadDumbbellTricepsExtension'],['tricepsExtension','lyingDumbbellPulloverToExtension'],U,['pushUp','pushUp']],
g1:[['benchPress','inclineDumbbellBenchPress'],U,['shoulderPress','seatedDumbbellShoulderPress'],['lateralRaise','dumbbellLateralRaise'],['tricepsExtension','cableOverheadTricepsExtension'],['tricepsExtension','ropePressdown']],
g2:[['pullUp','bandAssistedPullUp'],['pullUp','latPulldown'],['row','chestSupportedDumbbellRow'],['lateralRaise','bentOverLateralRaise'],['curl','inclineDumbbellBicepsCurl']],
g3:[['legCurl','legCurl'],U,['squat','legPress'],['deadlift','romanianDeadlift']],
g4:[['benchPress','inclineSmithMachineBenchPress'],['pullUp','latPulldown'],U,['lateralRaise','dumbbellLateralRaise'],['curl','cableBicepsCurl'],['tricepsExtension','tricepsPressdown']]};
const reps=s=>{const m=s.match(/(\d+)\D*(\d+)?/);const n=+(m[2]||m[1]);return /each/.test(s)?n*2:n};
const NAMES={kb1:'KB 15-min intervals',kb2:'KB 6-move routine',kb3:'KB rep routine',kb4:'KB 5-round circuit',g1:'Gym Day 1 Push',g2:'Gym Day 2 Pull',g3:'Gym Day 3 Legs',g4:'Gym Day 4 Upper'};
fs.mkdirSync('/home/user/workout-app/garmin',{recursive:true});
const files=[];
for(const w of W){
  const steps=[];const add=s=>{s.messageIndex=steps.length;steps.push(s)};
  const move=(mi)=>{const [nm,r]=w.moves[mi];const ex=MAP[w.id][mi];const s={wktStepName:nm.slice(0,40),intensity:'active',targetType:'open',targetValue:0,
      exerciseCategory:ex?num('exerciseCategory',ex[0]):65534,weightDisplayUnit:'kilogram'};
    if(ex)s.exerciseName=num(ex[0]+'ExerciseName',ex[1]);
    if(w.work>0){s.durationType='time';s.durationValue=w.work*1000;s.notes=`${w.work} s`}else{s.durationType='reps';s.durationValue=reps(r);s.notes=`${r} reps`.replace('each hand reps','reps each hand')}
    add(s)};
  const rest=(sec,name='Rest')=>add({wktStepName:name,intensity:'rest',durationType:'time',durationValue:sec*1000,targetType:'open',targetValue:0});
  if(w.mode==='sets'){
    w.moves.forEach((m,mi)=>{const a=steps.length;move(mi);rest(w.rest);add({durationType:'repeatUntilStepsCmplt',durationValue:a,targetType:'open',targetValue:w.rounds})});
  }else{
    w.moves.forEach((m,mi)=>{move(mi);if(w.rest)rest(w.rest)});
    if(w.roundRest)rest(w.roundRest,'Round rest');
    add({durationType:'repeatUntilStepsCmplt',durationValue:0,targetType:'open',targetValue:w.rounds});
  }
  const e=new Encoder();
  e.onMesg(Profile.MesgNum.FILE_ID,{type:'workout',manufacturer:'development',product:0,timeCreated:new Date(),serialNumber:0x5700+files.length});
  e.onMesg(Profile.MesgNum.WORKOUT,{wktName:NAMES[w.id],sport:'training',subSport:'strengthTraining',numValidSteps:steps.length});
  for(const s of steps)e.onMesg(Profile.MesgNum.WORKOUT_STEP,s);
  const bytes=e.close();const fn=`${w.id.toUpperCase()}.FIT`;fs.writeFileSync('/home/user/workout-app/garmin/'+fn,bytes);files.push(fn);
  // read it back
  const d=new Decoder(Stream.fromByteArray(bytes));if(!d.checkIntegrity())throw 'bad '+fn;const {messages,errors}=d.read();
  if(errors.length)throw errors;
  console.log('\n'+fn,messages.workoutMesgs[0].wktName,messages.workoutMesgs[0].sport,messages.workoutMesgs[0].subSport,bytes.length+'B');
  for(const s of messages.workoutStepMesgs)console.log(' ',s.messageIndex,s.wktStepName||'',s.durationType,s.durationTime??s.durationReps??('from '+s.durationStep),s.repeatSteps?('x'+s.repeatSteps):'',s.exerciseCategory??'',s.exerciseName??'',s.notes||'');
}
