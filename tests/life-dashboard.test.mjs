import test from 'node:test';
import assert from 'node:assert/strict';
import {createLifeGroups} from '../life-sections.js';
import {newLife,enableAdventure,enableLifetime,restoreLife,monthlySalary} from '../life.js';
import {statusBar} from '../dashboard-view.js';
import {dashboard} from '../lifestyle-view.js';
const life=enableLifetime(enableAdventure(newLife('tech',3100)));
test('Disclosure defaults, explicit close, tab/reload persistence and safe language text',()=>{
 const m=new Map,store={getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)};
 let g=createLifeGroups(store,'guest');assert(!g.isOpen('home-city'));assert(g.isOpen('home-city',true));
 g.set('home-city',false);g.set('life-room',true);
 const next=createLifeGroups(store,'guest');assert.equal(next.isOpen('home-city',true),false);assert.equal(next.isOpen('life-room'),true);
 assert.equal(createLifeGroups(store,'account').isOpen('life-room'),false);
 const html=next.view('life-room','A & B','<bad>','<button>Action</button>',{icon:'🌿'});assert.match(html,/data-life-group="life-room" open/);assert.match(html,/A &amp; B/);assert.match(html,/&lt;bad&gt;/);assert.match(html,/<button>Action<\/button>/);
 assert.equal(next.view('home-city','City','Progress','').includes(' open'),false);
});
test('Salary appears on both languages without changing game state; lifestyle controls retained inside groups',()=>{
 const before=JSON.stringify(life);assert(restoreLife(before));assert.equal(monthlySalary(life),0);
 assert.match(statusBar(life,1),/Salary<\/small><b>RM0/);assert.match(statusBar(life,0),/Gaji<\/small><b>RM0/);
 let g=createLifeGroups(null,'guest');const html=dashboard(life,1,'',g);
 for(const key of ['lifestyle-home','lifestyle-room','lifestyle-memories'])assert.match(html,new RegExp('data-life-group="'+key+'"'));
 for(const action of ['vehicle-choose','lifestyle-style','lifestyle-buy','lifestyle-close'])assert.match(html,new RegExp('data-action="'+action+'"'));
 assert.equal(JSON.stringify(life),before);
});
