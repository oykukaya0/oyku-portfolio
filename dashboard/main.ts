import 'zone.js';
import '@angular/compiler';
import {Component,Input} from '@angular/core';
import {bootstrapApplication} from '@angular/platform-browser';

type Ticket=[string,string,string,string,number];
const lower=(s:string)=>s.toLocaleLowerCase('tr-TR');
const training=['memnun başarılı harika teşekkürler hızlı çözüldü güzel mükemmel','nasıl nereden bilgi adresimi fatura indirebilirim güncellerim nedir','kötü hata çalışmıyor rahatsız gecikti bozuk mağdur kızgınım'];
const labels=['Olumlu','Nötr','Olumsuz'];
function predict(message:string){
 const words=lower(message).match(/[a-zçğıöşü]+/g)||[];
 const scores=training.map(doc=>words.reduce((sum,w)=>sum+Math.log(1+doc.split(' ').filter(x=>x===w).length),0));
 const max=Math.max(...scores);
 return scores.filter(x=>x===max).length===1?labels[scores.indexOf(max)]:labels[1];
}
@Component({selector:'ratings-chart',standalone:true,template:`
Puanlar · görüşme başına
<aside>@for(t of items;track t[0]){<i [style.height.%]="t[4]*20" [title]="t[0]+' · '+t[4]+'/5'"></i>}</aside>`})
class Chart {@Input() items:Ticket[]=[]}
@Component({selector:'app-root',standalone:true,imports:[Chart],template:`
@if(error){<button (click)="load()">Görüşmeler yüklenemedi. Tekrar dene</button>}
@else if(!all.length){<div>Yükleniyor…</div>}
@else {
<section><article>Görüşme<strong>{{list.length}}</strong></article><article>Memnuniyet<strong>{{avg}}</strong></article><article><ratings-chart [items]="list"/></article></section>
<div class="tools"><input type="search" aria-label="Görüşme ara" placeholder="İsim, konu veya mesaj ara" (input)="q=$any($event.target).value;filter()">
<select aria-label="Duygu filtresi" (change)="tone=$any($event.target).value;filter()"><option value="">Tüm duygular</option><option>Olumlu</option><option>Nötr</option><option>Olumsuz</option></select></div>
<main><article>@for(t of list;track t[0]){<button [class.on]="t===active" (click)="select(t)"><b>{{t[0]}}</b> · {{t[1]}}<br><small>{{predict(t[2])}} · {{t[4]}}/5</small></button>}@empty{Eşleşen görüşme yok.}</article>
@if(active;as t){<article id="detail"><h2>{{t[1]}}</h2><small>{{t[0]}} · {{predict(t[2])}}</small><p>{{t[2]}}</p><p>Destek ekibi<br>{{t[3]}}</p><b>Müşteri puanı · {{t[4]}}/5</b></article>}</main>}`})
class App{
 all:Ticket[]=[];list:Ticket[]=[];active?:Ticket;q='';tone='';error=false;predict=predict;
 ngOnInit(){this.load()}
 load(){
 this.error=false;
 fetch('/api/conversations').then(r=>{if(!r.ok)throw Error();return r.json()}).then(data=>{if(!Array.isArray(data)||!data.length)throw Error();this.all=data;this.filter()}).catch(()=>this.error=true)
 }
 select(t:Ticket){this.active=t;if(innerWidth<=700)document.getElementById('detail')?.scrollIntoView()}
 filter(){this.list=this.all.filter(t=>lower(t.join(' ')).includes(lower(this.q.trim()))&&(!this.tone||predict(t[2])===this.tone));this.active=this.list[0]}
 get avg(){return this.list.length?(this.list.reduce((s,t)=>s+t[4],0)/this.list.length).toFixed(1)+'/5':'—'}
}
bootstrapApplication(App);
