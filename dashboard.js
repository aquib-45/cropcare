let data = [];
async function load() {
    const res = await 
fetch("http://localhost:5000/crop");
data = await res.json();
computeKPIs();
buildFilterOptions();
applyFilters();
}
// KPIs
  function computeKPIs(){
    document.getElementById("kpiTotal").textContent = data.length;
    document.getElementById("kpiDisease").textContent = data.filter(d=>d.hasDisease).length;
    const varieties = new Set(data.map(d=>(d.seedVariety||"").toLowerCase()).filter(Boolean));
    document.getElementById("kpiVarieties").textContent = varieties.size;
    const now=new Date(); const ym=`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}`;
    document.getElementById("kpiMonth").textContent = data.filter(d=>(d.date||"").startsWith(ym)).length;
  }

  // Filter options
  function buildFilterOptions(){
    const seeds=[...new Set(data.map(d=>d.seedType).filter(Boolean))].sort();
    const pests=[...new Set(data.map(d=>d.pesticideType).filter(Boolean))].sort();
    fSeed.innerHTML='<option value="">Seed Type</option>'+seeds.map(s=>`<option>${escapeHtml(s)}</option>`).join("");
    fPest.innerHTML='<option value="">Pesticide Type</option>'+pests.map(s=>`<option>${escapeHtml(s)}</option>`).join("");
  }

  // Filters
  const q=document.getElementById("q"), fSeed=document.getElementById("fSeed"), fPest=document.getElementById("fPest"), fDisease=document.getElementById("fDisease"), fDate=document.getElementById("fDate");
  [q,fSeed,fPest,fDisease,fDate].forEach(el=>el.addEventListener("input",applyFilters));

  function applyFilters(){
    const term=q.value.trim().toLowerCase(), sSeed=fSeed.value, sPest=fPest.value, sDis=fDisease.value, sMonth=fDate.value;
    filtered=data.filter(d=>{
      const matchTerm=!term||[d.cropName,d.productName,d.seedVariety].some(x=>(x||"").toLowerCase().includes(term));
      const matchSeed=!sSeed||d.seedType===sSeed;
      const matchPest=!sPest||d.pesticideType===sPest;
      const matchDis=!sDis||(sDis==="yes"?d.hasDisease:!d.hasDisease);
      const matchMonth=!sMonth||(d.date||"").startsWith(sMonth);
      return matchTerm&&matchSeed&&matchPest&&matchDis&&matchMonth;
    });
    renderTable();
  }

  // Render
  function renderTable(){
    const tbody=document.getElementById("rows"), empty=document.getElementById("empty");
    tbody.innerHTML="";
    if(filtered.length===0){empty.style.display="block";return}else{empty.style.display="none"}
    filtered.sort((a,b)=>(b.createdAt||"")>(a.createdAt||"")?1:-1);
    for(const d of filtered){
      const tr=document.createElement("tr");
      tr.innerHTML=`
        <td>${escapeHtml(d.cropName||"")}</td>
        <td>${escapeHtml(d.date||"")}</td>
        <td><div><strong>${escapeHtml(d.seedType||"-")}</strong></div><div style="color:#6b7280">${escapeHtml(d.seedVariety||"-")}</div></td>
        <td><div>${escapeHtml(d.fertilizerType||"-")}</div><div style="color:#6b7280">${escapeHtml(d.fertilizerGrade||"-")}</div></td>
        <td>${escapeHtml(d.pesticideType||"-")}</td>
        <td>${escapeHtml(d.method||"-")}</td>
        <td>${d.hasDisease?'<span class="pill warn"><i class="fa fa-triangle-exclamation"></i> Yes</span>':'<span class="pill ok"><i class="fa fa-check"></i> No</span>'}</td>
        <td>
          <div class="row-actions">
            <button class="icon-btn" title="View" onclick='openDrawer(${JSON.stringify(d.id)})'><i class="fa fa-eye"></i></button>
            <button class="icon-btn" title="Delete" onclick='del("${d.id}")'><i class="fa fa-trash"></i></button>
          </div>
        </td>`;
      tbody.appendChild(tr);
    }
  }

  // Drawer
  function openDrawer(id){
    const rec=data.find(x=>x.id===id); if(!rec)return;
    const el=document.getElementById("detail");
    el.innerHTML=`
      ${detailRow("Crop Name", rec.cropName)}
      ${detailRow("Date", rec.date)}
      ${detailRow("Seed Type", rec.seedType)}
      ${detailRow("Seed Variety", rec.seedVariety)}
      ${detailRow("Fertilizer Type", rec.fertilizerType)}
      ${detailRow("Fertilizer Grade", rec.fertilizerGrade)}
      ${detailRow("Pesticide Type", rec.pesticideType)}
      ${detailRow("Product Name", rec.productName)}
      ${detailRow("Method", rec.method)}
      ${detailRow("Has Disease", rec.hasDisease?"Yes":"No")}
      ${rec.hasDisease?`
        <div class="row"><div class="label">Disease Name</div><div class="value">${escapeHtml(rec.disease?.name||"")}</div></div>
        <div class="row"><div class="label">From</div><div class="value">${escapeHtml(rec.disease?.fromDate||"")}</div></div>
        <div class="row"><div class="label">To</div><div class="value">${escapeHtml(rec.disease?.toDate||"")}</div></div>
        <div class="row"><div class="label">Notes</div><div class="value">${escapeHtml(rec.disease?.description||"")}</div></div>`:""}
      <div class="row"><div class="label">Record ID</div><div class="value" style="font-family:monospace">${escapeHtml(rec.id)}</div></div>
      <div class="row"><div class="label">Created</div><div class="value">${escapeHtml(rec.createdAt)}</div></div>`;
    document.getElementById("drawer").classList.add("open");
  }
  function closeDrawer