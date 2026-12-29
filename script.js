"use strict";
const menu = document.querySelector(".menu-button");
const nav = document.getElementById("nav-links");
function closeMenu(){nav.classList.remove("open");menu.setAttribute("aria-expanded","false");}
menu.addEventListener("click",()=>{const open=nav.classList.toggle("open");menu.setAttribute("aria-expanded",String(open));});
nav.addEventListener("click",e=>{if(e.target.closest("a")) closeMenu();});
document.addEventListener("keydown",e=>{if(e.key==="Escape") closeMenu();});
const form=document.getElementById("request-form"),topic=document.getElementById("topic"),result=document.getElementById("request-result");
const preview=document.getElementById("request-preview"),status=document.getElementById("result-status");
let requestContent="";
document.querySelectorAll("[data-topic]").forEach(link=>link.addEventListener("click",()=>{
  topic.value=link.dataset.topic;
  form.hidden=false;result.hidden=true;status.textContent="";
}));
form.addEventListener("submit",e=>{
  e.preventDefault();
  if(!form.reportValidity()) return;
  const d=new FormData(form);
  requestContent=["Звернення до адвоката — ОПОРА", "", "Ім'я: "+String(d.get("name")).trim(), "Контакт: "+String(d.get("contact")).trim(), "Напрям: "+d.get("topic"), "Опис: "+(String(d.get("message")).trim()||"Не зазначено")].join("\n");
  preview.textContent=requestContent;form.hidden=true;result.hidden=false;status.textContent="";result.focus();
});
document.getElementById("copy-request").addEventListener("click",async()=>{
  try{await navigator.clipboard.writeText(requestContent);status.textContent="Звернення скопійовано.";}catch{
    const range=document.createRange();range.selectNodeContents(preview);const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);status.textContent="Текст виділено. Скопіюйте його вручну.";
  }
});
document.getElementById("download-request").addEventListener("click",()=>{
  const url=URL.createObjectURL(new Blob([requestContent],{type:"text/plain;charset=utf-8"}));
  const a=document.createElement("a"); a.href=url;a.download="opora-звернення.txt";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);status.textContent="Файл підготовлено для завантаження.";
});
document.getElementById("edit-request").addEventListener("click",()=>{result.hidden=true;form.hidden=false;form.querySelector("input").focus();});
const dialog=document.getElementById("privacy-dialog");document.querySelector("[data-open-privacy]").addEventListener("click",()=>dialog.showModal());document.querySelectorAll("[data-close-privacy]").forEach(button=>button.addEventListener("click",()=>dialog.close()));
dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close();});
document.getElementById("year").textContent=new Date().getFullYear();

const config=window.OPORA_CONFIG||{};
const email=String(config.email||"").trim();
const phone=String(config.phone||"").trim();
const telegram=String(config.telegram||"").replace(/^@/,"").trim();
const hasEmail=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const contactLinks=document.getElementById("contact-links");
function appendContact(label,url){
  const link=document.createElement("a");link.textContent=label;link.href=url;contactLinks.append(link);
}
if(config.lawyerName){
  const name=document.createElement("strong");name.textContent=config.lawyerName;contactLinks.append(name);
}
if(phone)appendContact(phone,"tel:"+phone.replace(/[^+\d]/g,""));
if(hasEmail)appendContact(email,"mailto:"+email);
if(/^[a-zA-Z0-9_]{5,32}$/.test(telegram))appendContact("Telegram","https://t.me/"+telegram);
contactLinks.hidden=!contactLinks.childElementCount;
if(config.reviewMode===false) document.getElementById("review-label").textContent="Інформаційний сайт";
const emailButton=document.getElementById("email-request");
if(hasEmail){
  document.getElementById("form-intro").textContent="Підготуйте звернення та відкрийте лист у своєму поштовому застосунку. Дані не надсилаються автоматично.";
  document.getElementById("result-message").textContent="Звернення підготовлено, але ще не надіслано. Відкрийте лист у своїй пошті та надішліть його самостійно.";
  form.addEventListener("submit",()=>{
    if(!requestContent)return;
    emailButton.href="mailto:"+email+"?subject="+encodeURIComponent("Звернення до адвоката — ОПОРА")+"&body="+encodeURIComponent(requestContent);
    emailButton.hidden=false;
  });
}
