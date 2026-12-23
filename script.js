'use strict';
const menuButton=document.getElementById('menuButton');
const navLinks=document.getElementById('navLinks');
function closeMenu(){navLinks.classList.remove('open');menuButton.setAttribute('aria-expanded','false');menuButton.setAttribute('aria-label','Open menu')}
menuButton.addEventListener('click',()=>{const opened=navLinks.classList.toggle('open');menuButton.setAttribute('aria-expanded',String(opened));menuButton.setAttribute('aria-label',opened?'Close menu':'Open menu')});
navLinks.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
document.getElementById('year').textContent=new Date().getFullYear();
const form=document.getElementById('quoteForm');
const status=document.getElementById('formStatus');
if(form&&status){
form.addEventListener('submit',async event=>{
  event.preventDefault();
  status.textContent='';
  if(!form.reportValidity())return;
  const name=document.getElementById('customerName').value.trim();
  const phone=document.getElementById('customerPhone').value.trim();
  const work=document.getElementById('projectType').value;
  const details=document.getElementById('projectDetails').value.trim();
  if(!name||!/^[0-9]{10}$/.test(phone)||!work){
    status.textContent='Please enter your name, a 10-digit phone number and type of work.';
    return;
  }

  const message=['Hello Ram Dev Nishad Construction,','I would like to discuss a construction project.','',`Name: ${name}`,`Phone: ${phone}`,`Type of work: ${work}`,`Details: ${details||'Not provided'}`].join('\n');
  const whatsappUrl='https://wa.me/919651887745?text='+encodeURIComponent(message);
  const addWhatsAppLink=prefix=>{
    status.textContent=prefix+' ';
    const link=document.createElement('a');
    link.href=whatsappUrl;
    link.target='_blank';
    link.rel='noopener noreferrer';
    link.textContent='Continue in WhatsApp';
    link.style.textDecoration='underline';
    status.append(link);
  };

  const backend=window.SiteBackend;
  if(!backend?.credentialsConfigured){
    addWhatsAppLink('This enquiry was not stored because the website backend is not set up yet.');
    return;
  }
  if(!backend.client){
    addWhatsAppLink(`Your enquiry was not stored. ${backend.error||'The backend is unavailable.'}`);
    return;
  }

  const button=form.querySelector('button[type="submit"]');
  button.disabled=true;
  status.textContent='Saving your enquiry…';
  let error;
  try{
    ({error}=await backend.client.from('project_leads').insert({
      name,
      phone,
      project_type:work,
      details
    }));
  }catch(submissionError){
    button.disabled=false;
    const reason=submissionError instanceof Error?submissionError.message:'An unexpected connection error occurred.';
    addWhatsAppLink(`Your enquiry could not be saved (${reason}). You can still contact us directly.`);
    return;
  }
  button.disabled=false;
  if(error){
    addWhatsAppLink(`Your enquiry could not be saved (${error.message}). You can still contact us directly.`);
    return;
  }
  form.reset();
  addWhatsAppLink('Your enquiry was saved. Review and send the prepared WhatsApp message.');
});
}

const reveals=[...document.querySelectorAll('.reveal')];
if('IntersectionObserver' in window){
  const revealObserver=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){entry.target.classList.add('visible');revealObserver.unobserve(entry.target)}
    });
  },{threshold:.12});
  reveals.forEach(element=>revealObserver.observe(element));
}else{
  reveals.forEach(element=>element.classList.add('visible'));
}

if(window.matchMedia('(pointer:fine)').matches){
  document.querySelectorAll('[data-tilt]').forEach(card=>{
    card.addEventListener('mousemove',event=>{
      const rect=card.getBoundingClientRect();
      const x=(event.clientX-rect.left)/rect.width-.5;
      const y=(event.clientY-rect.top)/rect.height-.5;
      card.style.transform=`perspective(900px) rotateY(${x*5}deg) rotateX(${y*-5}deg) translateY(-8px)`;
    });
    card.addEventListener('mouseleave',()=>{card.style.transform=''});
  });
}
