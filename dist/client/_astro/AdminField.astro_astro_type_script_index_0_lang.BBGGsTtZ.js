document.querySelectorAll(`[data-img-field]`).forEach(e=>{if(e.dataset.bound)return;e.dataset.bound=`1`;let t=JSON.parse(e.dataset.thumbs||`{}`),n=e.querySelector(`select`);n.addEventListener(`change`,()=>{let r=e.querySelector(`img.preview`),i=n.value.startsWith(`/uploads/`)?n.value:t[n.value];if(!i)return r?.remove();r||(r=document.createElement(`img`),r.className=`preview`,r.alt=``,e.prepend(r)),r.src=i})}),document.querySelectorAll(`[data-color-for]`).forEach(e=>{e.addEventListener(`input`,()=>{let t=e.parentElement?.querySelector(`code`);t&&(t.textContent=e.value)})}),document.querySelectorAll(`[data-multi-img]`).forEach(e=>{if(e.dataset.bound)return;e.dataset.bound=`1`;let t=JSON.parse(e.dataset.thumbs||`{}`),n=e.querySelector(`.images-json-input`),r=e.querySelector(`[data-gallery]`),i=e.querySelector(`[data-current-count]`),a=e.querySelector(`[data-empty-hint]`),o=e.querySelector(`[data-drop-zone]`),s=e.querySelector(`.multi-file-input`),c=e.querySelector(`[data-trigger-browse]`),l=e.querySelector(`[data-upload-progress]`),u=e.querySelector(`[data-progress-fill]`),d=e.querySelector(`[data-progress-text]`),f=e.querySelector(`[data-progress-percent]`),p=e.querySelector(`.lib-select`),m=e.querySelector(`[data-add-lib]`),h=()=>{try{let e=n.value.trim();return e.startsWith(`[`)?JSON.parse(e):e?[e]:[]}catch{return[]}},g=()=>{let e=Array.from(r.querySelectorAll(`.gallery-item`)),t=e.map(e=>e.dataset.src||``).filter(Boolean);n.value=JSON.stringify(t),i&&(i.textContent=String(t.length)),e.forEach((e,t)=>{e.dataset.index=String(t);let n=e.querySelector(`.img-wrap`),r=e.querySelector(`.cover-badge`),i=e.querySelector(`.item-bar`);if(t===0){if(!r&&n){let e=document.createElement(`span`);e.className=`cover-badge`,e.textContent=`★ Cover`,n.appendChild(e)}i&&(i.innerHTML=`<span class="cover-label">Primary</span><button type="button" class="action-btn action-del" title="Remove photo" aria-label="Remove photo">✕</button>`)}else r?.remove(),i&&(i.innerHTML=`<button type="button" class="action-btn action-cover" title="Make this cover photo">Set Cover</button><button type="button" class="action-btn action-del" title="Remove photo" aria-label="Remove photo">✕</button>`)}),a&&(a.style.display=t.length===0?`block`:`none`),_()},_=()=>{r.querySelectorAll(`.gallery-item`).forEach(e=>{let t=e.querySelector(`.action-del`);t&&(t.onclick=t=>{t.stopPropagation(),e.remove(),g()});let n=e.querySelector(`.action-cover`);n&&(n.onclick=t=>{t.stopPropagation(),r.prepend(e),g()}),e.ondragstart=t=>{e.classList.add(`dragging`),t.dataTransfer?.setData(`text/plain`,e.dataset.index||`0`)},e.ondragend=()=>{e.classList.remove(`dragging`),r.querySelectorAll(`.gallery-item`).forEach(e=>e.classList.remove(`dragover`))},e.ondragover=t=>{t.preventDefault(),e.classList.add(`dragover`)},e.ondragleave=()=>{e.classList.remove(`dragover`)},e.ondrop=t=>{t.preventDefault(),e.classList.remove(`dragover`);let n=r.querySelector(`.dragging`);if(n&&n!==e){let t=Array.from(r.querySelectorAll(`.gallery-item`));t.indexOf(n)<t.indexOf(e)?e.after(n):e.before(n),g()}}})},v=e=>/\.(mp4|webm|mov|m4v)(\?|$)/i.test(e),y=e=>{let n=h();if(n.includes(e))return;let i=v(e),a=e.startsWith(`/uploads/`)?e:t[e]||e,o=n.length,s=document.createElement(`div`);s.className=`gallery-item`,s.dataset.src=e,s.dataset.index=String(o),s.draggable=!0,s.innerHTML=`
        <div class="img-wrap">
          ${i?`<video src="${a}" muted preload="metadata" playsinline style="width:100%;height:100%;object-fit:cover;pointer-events:none;background:#000;"></video><span class="video-badge">▶ Video</span>`:`<img src="${a}" alt="" loading="lazy" />`}
          ${o===0&&!i?`<span class="cover-badge">★ Cover</span>`:``}
        </div>
        <div class="item-bar">
          ${o>0?`<button type="button" class="action-btn action-cover" title="Make this first">Set First</button>`:`<span class="cover-label">Primary</span>`}
          <button type="button" class="action-btn action-del" title="Remove item" aria-label="Remove item">✕</button>
        </div>
      `,r.appendChild(s),g()};c&&(c.onclick=e=>{e.preventDefault(),s.click()}),[`dragenter`,`dragover`].forEach(e=>{o.addEventListener(e,e=>{e.preventDefault(),e.stopPropagation(),o.classList.add(`drag-active`)})}),[`dragleave`,`dragend`,`drop`].forEach(e=>{o.addEventListener(e,e=>{e.preventDefault(),e.stopPropagation(),o.classList.remove(`drag-active`)})});let b=async e=>{if(!e.length)return;let t=e.filter(e=>e.type.startsWith(`image/`)&&e.size<=26214400||(e.type.startsWith(`video/`)||/\.(mp4|webm|mov|m4v)$/i.test(e.name))&&e.size<=104857600);if(!t.length)alert(`Please choose valid image files (JPG, PNG, WebP under 25 MB) or video files (MP4, WebM, MOV under 100 MB).`);else{l&&(l.style.display=`flex`),u&&(u.style.width=`25%`),d&&(d.textContent=`Uploading ${t.length} file(s)...`),f&&(f.textContent=`25%`);try{let e=new FormData;t.forEach(t=>e.append(`files`,t));let n=document.querySelector(`input[name="name"], input[name="title"]`),r=document.querySelector(`input[name="slug"]`)?.value||n?.value||`product`;e.append(`hint`,r),u&&(u.style.width=`65%`),f&&(f.textContent=`65%`);let i=await fetch(`/api/admin/upload`,{method:`POST`,body:e});u&&(u.style.width=`90%`),f&&(f.textContent=`90%`);let a=await i.json();if(i.ok&&a.ok&&Array.isArray(a.urls))a.urls.forEach(e=>{y(e)}),u&&(u.style.width=`100%`),f&&(f.textContent=`100%`),d&&(d.textContent=`Uploaded ${a.urls.length} photo(s) successfully!`),setTimeout(()=>{l&&(l.style.display=`none`)},1600);else throw Error(a.error||`Server error uploading photos`)}catch(e){console.error(`Instant upload failed:`,e),l&&(l.style.display=`none`),alert(`Upload issue: `+(e?.message||`Network error`)+`. Please try again.`)}finally{s.value=``}}};o.addEventListener(`drop`,e=>{e.dataTransfer?.files&&e.dataTransfer.files.length>0&&b(Array.from(e.dataTransfer.files))}),s.addEventListener(`change`,()=>{s.files&&s.files.length>0&&b(Array.from(s.files))}),m&&p&&(m.onclick=e=>{e.preventDefault();let t=p.value;t&&(y(t),p.value=``)}),_()}),document.querySelectorAll(`[data-md-toolbar]`).forEach(e=>{if(e.dataset.bound)return;e.dataset.bound=`1`;let t=e.dataset.mdToolbar;if(!t)return;let n=document.getElementById(t);if(!n)return;let r={"table-html":`<table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
  <thead>
    <tr style="background-color: #0b2545; color: #ffffff;">
      <th style="padding: 12px 14px; border: 1px solid #cbd5e1; text-align: left;">Service / Component</th>
      <th style="padding: 12px 14px; border: 1px solid #cbd5e1; text-align: center;">Timeline</th>
      <th style="padding: 12px 14px; border: 1px solid #cbd5e1; text-align: right;">Estimated Price</th>
    </tr>
  </thead>
  <tbody>
    <tr style="background-color: #ffffff;">
      <td style="padding: 12px 14px; border: 1px solid #cbd5e1;">Hardware Diagnosis & Estimate</td>
      <td style="padding: 12px 14px; border: 1px solid #cbd5e1; text-align: center;">Same Day</td>
      <td style="padding: 12px 14px; border: 1px solid #cbd5e1; text-align: right; font-weight: bold; color: #166534;">Free with repair</td>
    </tr>
    <tr style="background-color: #f8fafc;">
      <td style="padding: 12px 14px; border: 1px solid #cbd5e1;">512GB NVMe SSD Upgrade (Installed)</td>
      <td style="padding: 12px 14px; border: 1px solid #cbd5e1; text-align: center;">1 - 2 Hours</td>
      <td style="padding: 12px 14px; border: 1px solid #cbd5e1; text-align: right; font-weight: bold; color: #166534;">₹2,499</td>
    </tr>
  </tbody>
</table>
`,"box-bg":`<div style="background-color: #f0fdf4; border: 1px solid #bbf7d0; border-left: 5px solid #16a34a; padding: 18px 20px; border-radius: 8px; margin: 20px 0;">
  <h4 style="margin: 0 0 8px 0; color: #166534; font-size: 1.1rem;">💡 Workshop Tip from Virnobyte</h4>
  <p style="margin: 0; color: #14532d; font-size: 0.95rem; line-height: 1.6;">Add your highlighted advice, special guarantee, or important background takeaway here.</p>
</div>
`,center:`<div style="text-align: center; margin: 24px 0; padding: 18px; background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px;">
  <h3 style="margin: 0 0 8px 0; color: #0b2545;">Centered Announcement or Highlight</h3>
  <p style="margin: 0; color: #475569;">You can customize background color, alignment, borders, and typography.</p>
</div>
`,"table-md":`| Service Type | Turnaround Time | Price |
| :--- | :---: | ---: |
| Diagnostic Check | 1 Hour | ₹250 |
| SSD Upgrade (512GB) | Same Day | ₹2,999 |
| Motherboard Repair | 2 Days | ₹1,800 |
`};e.querySelectorAll(`[data-snippet]`).forEach(e=>{e.addEventListener(`click`,t=>{t.preventDefault();let i=e.dataset.snippet,a=i&&r[i];if(!a)return;let o=n.selectionStart??n.value.length,s=n.selectionEnd??n.value.length,c=n.value.slice(0,o),l=n.value.slice(s),u=(c.length&&!c.endsWith(`

`)?c.endsWith(`
`)?`
`:`

`:``)+a;n.value=c+u+l;let d=o+u.length;n.selectionStart=d,n.selectionEnd=d,n.focus(),n.dispatchEvent(new Event(`input`,{bubbles:!0}))})})}),document.querySelectorAll(`[data-doc-field]`).forEach(e=>{let t=e.querySelector(`[data-doc-value]`),n=e.querySelector(`[data-doc-current]`),r=e.querySelector(`[data-doc-remove]`);t&&n&&r&&r.addEventListener(`click`,()=>{t.value=``,n.remove()})});