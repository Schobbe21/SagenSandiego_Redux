'use strict';

window.attachPixelPhone = (trigger,dialog,body,open,apps) => {
 const paths = {
  handset:'M3 0h6v2h2v10H1V2h2zm0 3v4h6V3zm0 6v1h1V9zm2 0v1h2V9zm3 0v1h1V9z',
  map:'M0 3l4-2 4 2 4-2v8l-4 2-4-2-4 2zm2 1v4l1-.5v-4zm3-.5v4l2 1v-4zM9 5v4l1-.5v-4z',
  case:'M0 2h5v2h7v7H0zm2 4v1h8V6zm0 2v1h6V8z',
  contacts:'M1 1h10v10H1zm4 2v2h2V3zM4 6v1H3v2h6V7H8V6z',
  audio:'M0 3h12v7H0zm2 2v3h3V5zm5 0v3h3V5zM3 11h6v1H3z',
  dossier:'M2 1h6l2 2v8H2zm2 3v1h4V4zm0 2v1h4V6zm0 2v1h3V8z',
  fairy:'M0 2h5v1h2V2h5v8H7v1H5v-1H0zm2 2v4h3V4zm5 0v4h3V4z',
  stories:'M5 0h2v2h2v2h2v7H1V4h2V2h2zM5 4v2h2V4zM4 8v3h4V8z',
  save:'M1 1h8l2 2v8H1zm2 0v4h5V1zM3 7v4h6V7zm3-5h1v2H6z',
  help:'M2 1h8v1h1v8h-1v1H2v-1H1V2h1zm2 2v2h1V4h2v1H6v1H5v2h1V7h1V6h1V3zm1 6v1h1V9z'
 };
 function icon(name){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 12 12');
  svg.setAttribute('aria-hidden','true');
  svg.classList.add('phone-icon');
  const path=document.createElementNS(svg.namespaceURI,'path');
  path.setAttribute('d',paths[name]);
  path.setAttribute('fill','currentColor');
  path.setAttribute('fill-rule','evenodd');
  svg.append(path);
  return svg;
 }
 function element(tag,className,text){
  const node=document.createElement(tag);
  node.className=className;
  if(text)node.textContent=text;
  return node;
 }
 function show(startApp){
  open('Nuckel');
  dialog.classList.add('phone-window');
  const bezel=element('div','phone-bezel','NUCKEL');
  const screen=element('div','phone-screen');
  const grid=element('nav','phone-navigation');
  grid.setAttribute('aria-label','Nuckel-Menü');
  const content=element('section','phone-content');
  content.hidden=true;
  const back=element('button','phone-back','← Zurück');
  back.type='button';
  back.hidden=true;
  const keypad=element('div','phone-keypad');
  keypad.setAttribute('aria-hidden','true');
  screen.append(back,grid,content);
  body.append(bezel,screen,keypad);

  let activeButton;
  function showApp(button,label,render){
   activeButton=button;
   grid.hidden=true;
   back.hidden=false;
   content.hidden=false;
   content.replaceChildren(element('h3','',label));
   const page=element('div','phone-page');
   content.append(page);
   render(page);
   content.scrollTop=0;
   back.focus({preventScroll:true});
  }
  back.addEventListener('click',()=>{
   content.querySelectorAll('audio').forEach(audio=>audio.pause());
   content.replaceChildren();
   content.hidden=true;
   back.hidden=true;
   grid.hidden=false;
   activeButton.focus({preventScroll:true});
  });
  for(const [id,label,render] of apps){
   const button=element('button','phone-app');
   button.type='button';
   button.append(icon(id),element('span','',label));
   button.addEventListener('click',()=>showApp(button,label,render));
   grid.append(button);
   if(id===startApp)showApp(button,label,render);
  }
  if(!grid.hidden)grid.querySelector('button').focus({preventScroll:true});
 }
 trigger.prepend(icon('handset'));
 trigger.addEventListener('click',()=>show());
 return show;
};
