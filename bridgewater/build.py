"""Apply narrow, checked edits to the exact web payload in the supplied ZIP.
Run with Python 3.10+ and the outer Windows ZIP or its inner Web Release ZIP.
The native binaries are neither extracted nor modified.
"""
import base64
import hashlib
import io
from pathlib import Path
import re
import sys
import zipfile

root = Path(__file__).parent / 'app'
source = Path(sys.argv[1]).read_bytes()
with zipfile.ZipFile(io.BytesIO(source)) as archive:
    nested = [n for n in archive.namelist() if n.endswith('_Web_Release.zip')]
    if nested:
        source = archive.read(nested[0])
if hashlib.sha256(source).hexdigest() != '3bdbf083205f6e1b5fa1e0aba027a3618bba796775aea7502b0eaad7bc203319':
    raise SystemExit('Expected the original Bridgewater V11.2.0 web release.')
archive = zipfile.ZipFile(io.BytesIO(source))
outputs = {}
def read(path):
    return archive.read('app/' + path).decode()
def edit(path, changes):
    text = read(path)
    for old, new, *count in changes:
        if text.count(old) != (count or [1])[0]:
            raise ValueError(f'{path}: unexpected match count for {old!r}')
        text = text.replace(old, new)
    outputs[path] = text

# Dates in storage and the calendar cursor are complete YYYY-MM-DD values.
# Start hydration with empty collections. The existing normalizer supplies
# default periods only when no live period was loaded.
edit('dist/core.js', [
    ('var de=a();if(s.forEach', 'var de=a();de.periods=[];if(s.forEach'),
    ('"aria-label":A("set_theme")', '"aria-label":PlannerUI.brightness(v(),k()),title:PlannerUI.brightness(v(),k())'),
    ('k()==="light"?"sun":"moon"', '"today"'),
    ('className:"brand__mark"},K(34)', 'className:"brand__mark"},PlannerUI.logo(K)'),
    ('className:"brand__name","aria-label":A("app_name")},i("span",{className:"brand__bridge"',
     'className:"brand__name","aria-label":PlannerUI.brand()},PlannerUI.classic()?"S-Planner":i("span",{className:"brand__bridge"'),
    ('i("span",{className:"brand__horizon"', 'PlannerUI.classic()?null:i("span",{className:"brand__horizon"'),
    ('i("span",{className:"brand__water"', 'PlannerUI.classic()?null:i("span",{className:"brand__water"'),
])

edit('dist/study.js', [
    # Release the previous surface, even on window exit with no further move.
    ('p.document?.addEventListener?.("pointermove",J=>{const U=J.target?.closest?.(D);',
     '''const release=()=>{if(_){_.style.removeProperty("--mx");_.style.removeProperty("--my");_=null}f=F=0};
     p.addEventListener("blur",release);
     p.document.addEventListener("pointerout",event=>{if(_&&!_.contains(event.relatedTarget))release()});
     p.document?.addEventListener?.("pointermove",J=>{const U=J.target?.closest?.(D);if(U!==_)release();'''),
    # Keep the actual theme controls, tab state and existing navigation.
    ('De==="appearance"?"general":["general","grading"', '["general","appearance","grading"'),
    ('"settings-panel-general"}),grading:', '"settings-panel-general"}),appearance:e("div",{className:"stack",role:"tabpanel","data-testid":"settings-panel-appearance"}),grading:'),
    (r'\u901A\u7528\u4E0E\u5916\u89C2', '通用'),
    ('["grading",$()', '["appearance",$()?"外观":"Appearance",$()?"外观":"Display"],["grading",$()'),
    ('ot(Re.general,_e,Te,ke,()=>we,Ue,Pe),st(Re.grading', 'ot(Re.general,_e,Te,ke,()=>we,Ue,Pe),PlannerUI.settings(Re,$(),Ue),st(Re.grading'),
    ('[$("nav_settings"),$("set_sync"),()=>ne("settings")]', '...PlannerUI.commands(ne,$("nav_settings"))'),
    ('for(const[j,m,W]of Z)te.push({label:j,meta:m,go:W})','for(const[j,m,W,keywords]of Z)te.push({label:j,meta:m,go:W,keywords})'),
    ('`${m.label} ${m.meta}`.toLowerCase()', '`${m.label} ${m.meta} ${m.keywords||""}`.toLowerCase()'),
    ('text:j?x.zh:x.en', 'text:PlannerUI.tip(x,j)'),
    ('G?.sub==="calendar"&&u==="today"&&(u="month",w=!0);',''),
    ('const U=e("div","stack"),y=e("div","tasklist")','if(G?.sub==="calendar"&&u==="today"){u="month";w=true}const U=e("div","stack"),y=e("div","tasklist")'),
    ('"Today",onClick:()=>{c=J,n=J.slice(0,7),oe()', '"Go to today",onClick:()=>{c=n=Q.today();u="today";w=false;oe();PlannerUI.jump(U,c,be)'),
    # Import validation runs before records are written. Existing subjects
    # can still be selected as targets without renaming them.
    ('const _=l.get(p)||A(p,u);if(_.mode==="sync")',
     '''const _=l.get(p)||A(p,u);
     if(PlannerUI.metadata(p,k)&&_.mode!=="sync")
       return {ok:false,validationError:b(`Check "${p}". Edit the row or link it to an existing subject.`,`请核对“${p}”，修改该行或关联已有科目。`)};
     if(_.mode==="sync")'''),
    ('if(_.nameSrc==="pdf"&&p!==F.name)', 'if(_.nameSrc==="pdf"&&p!==F.name&&!PlannerUI.metadata(p,k))'),
    ('if(S.nameSrc==="pdf"&&I&&I!==Q.name)', 'if(S.nameSrc==="pdf"&&I&&I!==Q.name&&!PlannerUI.metadata(I,O))'),
    ('className:"tt-cell",style:F', 'className:"tt-cell","aria-label":[v[I],"P"+T.index,f|| (ae()?"添加课程":"Add lesson"),T.start,T.end].filter(Boolean).join(" · "),style:F'),
    ('text:T.start||""', 'text:[T.start,T.end].filter(Boolean).join(" – ")'),
    ('S.room?e("div",{className:"cmdk__meta",text:S.room})', '(S.room||m.subjectById(S.subjectId)?.room)?e("div",{className:"cmdk__meta",text:S.room||m.subjectById(S.subjectId)?.room})'),
    # Use note provenance, never a substring of a student's title. Keep
    # automatic schedule notes reachable without flooding the personal list.
    ('${Q.length} notes ' , '${Q.length} ${Q.length===1?"note":"notes"} '),
    ('j!=="all"&&j!=="starred"?j:""', 'j.startsWith("ps_")?j:""'),
    ('R.appendChild(U("all",`${pe("all")} (${Q.length})`)),J&&',
     '''const auto=Q.filter(PlannerUI.generated).length;
     R.appendChild(U("all",`${se()?"我的笔记":"My notes"} (${Q.length-auto})`));
     if(auto)R.appendChild(U("schedule",`${se()?"课表笔记":"Schedule notes"} (${auto})`));
     J&&'''),
    ('if(j==="starred"&&!y.starred||j!=="all"&&j!=="starred"&&',
     'if(j==="all"&&PlannerUI.generated(y)||j==="schedule"&&!PlannerUI.generated(y)||j==="starred"&&!y.starred||j.startsWith("ps_")&&'),
    ('className:"note-card",role:"button"', 'className:"note-card","data-note-id":u.id,role:"button"'),
    ('for(const y of J)p.appendChild(g(y,k,T,U))', 'for(const y of J){const card=g(y,k,T,U);PlannerUI.excerpt(card,y,ne,()=>ie("notes"),e,ce,k);p.appendChild(card)}'),
])
edit('folio/folio-bundle.js', [
    # Don't synthesize empty hubs for subjects without lessons.
    ('t.upsertGenerated("hub_"+le.id', 'y.length&&t.upsertGenerated("hub_"+le.id'),
])
edit('dist/notes-desk.js', [
    ('g.appendChild(A),q()', 'g.appendChild(A),q(),P.body&&P.id&&ct.setPreviewMode(true)'),
    ('(p?v:$).focus?.()', '(ct.isPreview()?ct.el.querySelector("[data-testid=fmt-preview-toggle]"):p?v:$).focus?.()'),
    ('...l,title:i,body:t,subjectId:r', '...l,generated:l.generated==="planner"&&(t!==l.body||i!==l.title||r!==l.subjectId)?"":l.generated,title:i,body:t,subjectId:r'),
    (r'\])/g;let r=0,n;', r'\])|(?<![\w])_([^_\n]+)_(?![\w])/g;let r=0,n;'),
    ('else if(n[8]!==void 0)', 'else if(n[9]!==void 0)w.appendChild(s("em",{text:n[9]}));else if(n[8]!==void 0)'),
    ('const n=r.match(/^(#{1,3})', 'const end=PlannerUI.table(i,t,b,(node,line)=>j(node,line,s,l));if(end>t){t=end;continue}const n=r.match(/^(#{1,3})'),
])
edit('sw.js', [
    ('bw-v1120-20261220327','bw-v1120-20261220327-classic1'),
    ('"dist/core.js"', '"classic.js","classic.css","interactions.js","icons/s-planner.svg","dist/core.js"'),
])
def sri(data):
    return 'sha384-' + base64.b64encode(hashlib.sha384(data).digest()).decode()
def tag(filename):
    digest = sri((root/filename).read_bytes())
    if filename.endswith('.css'):
        return f'<link rel="stylesheet" href="{filename}" integrity="{digest}">'
    return f'<script src="{filename}" integrity="{digest}" defer></script>'
edit('index.html', [
    (sri(read('dist/core.js').encode()),sri(outputs['dist/core.js'].encode()),2),
    ('</head>', tag('classic.css')+'\n'+tag('classic.js')+'\n'+tag('interactions.js')+'\n</head>'),
])
edit('folio/galaxy.html', [('<title>Bridgewater · Study Galaxy</title>',tag('interactions.js').replace('src="','src="../')+'\n<title>Bridgewater · Study Galaxy</title>')])
for path, text in outputs.items():
    (root/path).write_bytes(text.encode())
