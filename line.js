'use strict';
// All durations are in simulated seconds. One part, one record, one owner.
// The step is independent of animation frames. No job can skip a handover.
class ProductionLine {
 static step=.05;
 static capacity=5;
 static spacing=78;
 static ease(x,a=0,b=1){const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u)}
 static bed(x){
   if(x<285)return 595-(285-x)*.092;
   if(x<470)return 595-(x-285)*.075;
   return 581.125-(x-470)*.211;
 }
 constructor(cut=60,inspect=60){
   this.cut=cut;this.inspect=inspect;
   this.ticks=0;this.remainder=0;
   this.holdFeed=false;this.holdQC=false;
   this.cutter=null;this.inlet=[];this.robot=null;this.buffer=[];
   this.qc=null;this.packer=null;this.outlet=[];
   this.air=0;this.arm=0;this.inspectPhase=0;this.packPhase=0;
   this.loaded=0;this.shipped=0;this.exits=[];this.history=[];
   this.rotor=0;this.tape=0;
 }
 get time(){return this.ticks*ProductionLine.step}
 get rate(){return this.exits.length*20}
 get full(){return this.buffer.length===ProductionLine.capacity}
 get stopped(){return this.cutter?.state==='Cut ready'&&this.inlet.length===2}
 get live(){
   return [...this.outlet,this.packer,this.qc,...this.buffer,this.robot,...this.inlet,this.cutter].filter(Boolean)
 }
 get spindle(){return this.cutter?this.cutter.p:0}
 mark(part,state){
   part.state=state;
   part.events.push({state,t:this.ticks})
 }
 newPart(){
   const part={id:++this.loaded,p:0,x:173,lift:0,wrap:0,events:[]};
   this.mark(part,'Loading');this.history.push(part);
   // Keep the last 200 complete routes for inspection, never discard in-flight work.
   if(this.history.length>220&&this.history[0].state==='Shipped')this.history.shift();
   return part
 }
 advance(seconds){
   const dt=ProductionLine.step;
   this.remainder+=seconds;
   const n=Math.floor((this.remainder+1e-9)/dt);
   this.remainder-=n*dt;
   for(let i=0;i<n;i++)this.step()
 }
 step(){
   const dt=ProductionLine.step,s=ProductionLine.ease;
   this.ticks++;
   // Counters change only on a trailing-edge crossing. The rate is a sliding
   // three-minute count, including time spent starved, jammed and stopped.
   for(const job of this.outlet)job.x+=dt*7;
   while(this.outlet.length&&this.outlet[0].x>=1730){
     const job=this.outlet.shift();job.x=1730;
     this.mark(job,'Shipped');this.shipped++;this.exits.push(this.ticks)
   }
   while(this.exits.length&&this.exits[0]<=this.ticks-3600)this.exits.shift();
   // One folding sleeve per pallet. Ten seconds travel, then erect, close,
   // press and retract. A closed parcel must clear the sealer before transfer.
   if(this.packer){
     const job=this.packer;
     this.packPhase=Math.min(30,this.packPhase+dt);
     const t=this.packPhase;
     job.x=1284+170*s(t,0,9)+108*s(t,24,30);
     job.wrap=Math.max(0,Math.min(1,(t-9)/13));
     if(t>=9&&job.state==='Pack in')this.mark(job,'Wrapping');
     if(t>=18.5&&job.state==='Wrapping')this.mark(job,'Sealing');
     if(t>=19&&t<22)this.tape+=dt*.87;
     if(t>=24&&job.state==='Sealing')this.mark(job,'Sealed');
     if(t>=30){
       this.mark(job,'Dispatch');this.outlet.push(job);this.packer=null;this.packPhase=0
     }
   }
   // The inspection brake stops this station only. A held part retains its progress.
   if(this.qc&&!this.holdQC){
     const job=this.qc;
     this.inspectPhase=Math.min(1,this.inspectPhase+dt*this.inspect/3600+1e-15);
     const t=this.inspectPhase;
     job.x=1088+96*s(t,0,.18)+100*s(t,.82,1);
     if(t>=.18&&job.state==='Indexing')this.mark(job,'Scanning');
     if(t>=.82&&job.state==='Scanning')this.mark(job,'Passed');
     if(t>=1-1e-10&&!this.packer){
       job.x=1284;this.mark(job,'Pack in');this.packer=job;
       this.qc=null;this.inspectPhase=0
     }
   }
   // Five fixed physical positions. The head advances only into a free scanner.
   let stop=Math.min(1088,this.qc?this.qc.x-78:Infinity);
   for(const job of this.buffer){
     job.x=Math.min(stop,job.x+dt*14);
     stop=job.x-ProductionLine.spacing
   }
   if(this.buffer.length&&!this.qc&&!this.holdQC&&this.buffer[0].x>=1088-1e-8){
     this.qc=this.buffer.shift();this.mark(this.qc,'Indexing')
   }
   // The arm cannot start without an actual part AND a reserved drop location.
   // Release ownership only when the jaws have opened above the receiving tray.
   if(this.arm>0){
     this.arm=Math.min(1,this.arm+dt*Math.max(1/36,this.cut/3600));
     const t=this.arm;
     if(this.robot){
       const job=this.robot;
       job.x=616+160*s(t,.275,.485);
       job.lift=137*s(t,.175,.30)*(1-s(t,.47,.57));
       if(t>=.175&&job.state==='Gripping')this.mark(job,'Transferring');
       if(t>=.57&&job.state==='Transferring')this.mark(job,'Placing');
       if(t>=.65){
         job.x=776;job.lift=0;this.mark(job,'Buffer');this.buffer.push(job);this.robot=null
       }
     }
     if(t>=1-1e-9)this.arm=0
   }
   let front=this.robot?Math.min(616,this.robot.x-96):616;
   for(const job of this.inlet){
     job.x=Math.min(front,job.x+dt*(job.x<395?35:19));
     if(job.x===616&&job.state==='To robot')this.mark(job,'Ready for grip');
     front=job.x-96
   }
   if(!this.arm&&this.inlet[0]?.x===616&&!this.full&&(!this.buffer.length||this.buffer.at(-1).x>=854)){
     this.robot=this.inlet.shift();this.mark(this.robot,'Gripping');this.arm=1e-10
   }
   // A feed hold inhibits new blanks only. Finish the current cut and keep the
   // machined part in the fixture until there is room on the transfer conveyor.
   if(this.cutter){
     const job=this.cutter;
     job.p=Math.min(1,job.p+dt*this.cut/3600+1e-15);
     job.x=173+112*s(job.p,0,.19);
     if(job.p>=.19&&job.state==='Loading')this.mark(job,'Clamping');
     if(job.p>=.34&&job.state==='Clamping')this.mark(job,'Cutting');
     if(job.p>=.77&&job.state==='Cutting')this.mark(job,'Retracting');
     if(job.p>=1-1e-10){
       job.p=1;
       if(job.state!=='Cut ready')this.mark(job,'Cut ready');
       if(this.inlet.length<2){
         this.mark(job,'To robot');this.inlet.push(job);this.cutter=null
       }
     }
   }
   if(!this.cutter&&!this.holdFeed)this.cutter=this.newPart();
 }
}
if(typeof module!=='undefined')module.exports=ProductionLine;
