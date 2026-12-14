"use strict";
window.KOAS_BRAND = Object.freeze({
  name:"Koa's Lounge", logo:"/assets/images/logo.png", address:"15-2929 Pāhoa Village Road", age:"21+", handle:"@koaslounge",
  headlineFont:"Georgia, serif", bodyFont:"Arial, sans-serif",
  palettes:Object.freeze({
    teal:{label:"Signature teal",base:"#101725",mid:"#10131d",end:"#173b43",accent:"#03fff6",secondary:"#00cfc8"},
    gold:{label:"Warm gold",base:"#251b17",mid:"#15131b",end:"#35221b",accent:"#e5c88d",secondary:"#a97750"},
    violet:{label:"Late-night violet",base:"#181529",mid:"#10131d",end:"#33224f",accent:"#d2b7ff",secondary:"#b788ff"},
    rose:{label:"Rust & Roses",base:"#28201d",mid:"#17171e",end:"#462631",accent:"#f6c7a7",secondary:"#bc6e80"},
    green:{label:"Pool hall green",base:"#101d20",mid:"#111b20",end:"#173c31",accent:"#9ee8bf",secondary:"#00cfc8"},
    coral:{label:"Latin night coral",base:"#281a24",mid:"#19131e",end:"#432327",accent:"#ffc19c",secondary:"#e77871"}
  }),
  templates:Object.freeze([
    {id:"line",label:"Monday · Line dancing",title:"Line Dancing",palette:"rose",style:"western",match:"line\\s*danc",when:"Every Monday · 6 PM",details:"With Rust & Roses · Beginners welcome!",art:"/assets/images/promo-monday-line-dancing.webp?v=2",tag:"FIND YOUR RHYTHM"},
    {id:"loteria",label:"Tuesday · Lotería",title:"Lotería",palette:"coral",style:"cards",match:"loter[ií]a",when:"Every Tuesday · 5:30–7 PM",details:"Mexican bingo · Learn as you play",tag:"PLAY • CONNECT • WIN"},
    {id:"latin",label:"Tuesday · Latin music",title:"Latin Music Night",palette:"coral",style:"rhythm",match:"latin",when:"Every Tuesday · 6–9 PM",details:"Latin rhythms and good company",tag:"FEEL THE RHYTHM"},
    {id:"trivia",label:"Wednesday · Trivia",title:"Trivia Night",palette:"teal",style:"cards",match:"trivia",when:"Every Wednesday · See calendar",details:"Free-to-play trivia · Bring your team",tag:"THINK • PLAY • LAUGH"},
    {id:"pool",label:"Wednesday · Pool tournament",title:"Pool Tournament",palette:"green",style:"pool",match:"pool\\s*tournament",when:"Every Wednesday · See calendar",details:"$10 tournament entry · Bring your best game",art:"/assets/images/promo-wednesday-pool.webp",tag:"RACK ’EM UP"},
    {id:"happy",label:"Wednesday · Happy hour & free pool",title:"Wednesdays at Koa’s",palette:"green",style:"pool",match:"happy\\s*hour|free\\s*pool|wednesdays at koa",when:"Every Wednesday · 5–10 PM",details:"All-day happy hour · Free casual pool · $10 pool tournament",art:"/assets/images/promo-wednesday-pool.webp",tag:"THE MIDWEEK MEETUP"},
    {id:"karaoke",label:"Thursday · Karaoke",title:"Karaoke Night",palette:"violet",style:"stage",match:"karaoke",when:"Every Thursday · 6–10 PM",details:"No cover · Pick your song and take the mic",tag:"YOUR SONG. YOUR STAGE."},
    {id:"band",label:"Live band",title:"Live Music",palette:"gold",style:"stage",match:"\\bband\\b|live\\s*music",when:"See the live event calendar",details:"Live music · Good company in Pāhoa",tag:"LIVE AT KOA’S"},
    {id:"dj",label:"DJ / dance night",title:"After Dark",palette:"violet",style:"rhythm",match:"\\bdj\\b|jungle|dance\\s*night",when:"Friday + Saturday · See calendar",details:"Music · Late-night energy",tag:"AFTER DARK"},
    {id:"week",label:"Weekly entertainment lineup",title:"This Week at Koa’s",palette:"teal",style:"cards",match:"weekly\\s*lineup",when:"Monday–Saturday",details:"Line dancing · Lotería · Trivia · Pool · Karaoke · Live music & DJs",tag:"MAKE IT A KOA’S NIGHT"},
    {id:"special",label:"Special event / open design",title:"Tonight at Koa’s",palette:"teal",style:"minimal",match:"",when:"See the live event calendar",details:"Make plans. Meet your people.",tag:"MEET ME AT KOA’S"}
  ])
});