// ---------- 데이터 ----------
let WORKS = []; // data.json 로드 후 채워짐

const CATEGORIES = [
  { key: "coupling", label: "커플링", index: "01" },
  { key: "format",   label: "형식",   index: "02" },
  { key: "platform", label: "플랫폼", index: "03" },
  { key: "coin", label:"유료/무료", index:"04"},
  { key: "age", label:"연령", index:"05" }
];

// 선택된 필터 상태: { coupling: Set(), format: Set(), platform: Set() }
const selected = { coupling: new Set(), format: new Set(), platform: new Set(), coin: new Set(), age: new Set()};

// 검색 기능
let searchQuery = ''; 
let sortOrder = 'default'; // 'default'(등록순) | 'latest'(최신순)


// 각 카테고리별 전체 태그 목록 자동 추출
function getAllTags(key){
  const set = new Set();
  WORKS.forEach(w=>{
    const v = w[key];
    (Array.isArray(v) ? v : [v]).forEach(t=>set.add(t));
  });
  return [...set];
}

function buildFilterPanel(){
  const panel = document.getElementById('filterPanel');
  panel.innerHTML = '';
  CATEGORIES.forEach((cat, i)=>{
    const details = document.createElement('details');
    details.className = 'filter-section p-2';
    if(i === 0) details.open = true;

    const summary = document.createElement('summary');
    summary.innerHTML = `<span class="ms-1 fw-bold">${cat.label}</span>`;
    details.appendChild(summary);

    const tagList = document.createElement('div');
    tagList.className = 'tag-list';
    getAllTags(cat.key).forEach(tag=>{
      const chip = document.createElement('button');
      chip.className = 'tag-chip btn btn-light rounded-pill mx-1 my-2';
      chip.type = 'button';
      chip.textContent = tag;
      if(selected[cat.key].has(tag)) chip.classList.add('active');
      chip.addEventListener('click', ()=>toggleTag(cat.key, tag, chip));
      tagList.appendChild(chip);
    });
    details.appendChild(tagList);
    panel.appendChild(details);
  });

  const clearBtn = document.createElement('button');
  clearBtn.className = 'clear-btn btn rounded rounded-5 border-pink background-pink px-5 py-2 mb-2 ms-2 my-3 text-white';
  clearBtn.textContent = '전체 초기화';
  clearBtn.addEventListener('click', clearAll);
  panel.appendChild(clearBtn);
}

function toggleTag(catKey, tag, chipEl){
  if(selected[catKey].has(tag)){
    selected[catKey].delete(tag);
    chipEl.classList.remove('active');
  } else {
    selected[catKey].add(tag);
    chipEl.classList.add('active');
  }
  render();
}

function clearAll(){
  Object.keys(selected).forEach(k=>selected[k].clear());
  document.querySelectorAll('.tag-chip.active').forEach(c=>c.classList.remove('active'));
  render();
}

function removeFromActiveBar(catKey, tag){
  selected[catKey].delete(tag);
  buildFilterPanel(); // 칩 상태를 다시 동기화하기 위해 패널 재구성
  render();
}

function matches(work){
  const inSearch = searchQuery === '' ||
    work.title.toLowerCase().includes(searchQuery) ||
    work.writer.toLowerCase().includes(searchQuery);
 
  return inSearch && CATEGORIES.every(cat=>{
    const chosen = selected[cat.key];
    if(chosen.size === 0) return true; // 선택 안 하면 전체 통과
    const val = work[cat.key];
    const values = Array.isArray(val) ? val : [val];
    return values.some(v=>chosen.has(v));
  });
}

//최신순 정렬
function parseDate(str){
  if(!str) return 0;
  // "2024.01.15" 같은 점 표기도 인식하도록 변환
  const t = new Date(str.replace(/\./g, '-')).getTime();
  return isNaN(t) ? 0 : t;
}

function sortWorks(list){
  const arr = [...list];
  if(sortOrder === 'latest'){
    arr.sort((a, b) => parseDate(b.date) - parseDate(a.date));
  } else {
    arr.sort((a, b) => a._order - b._order);
  }
  return arr;
}

function render(){
  // 상단 선택된 태그(도장) 표시
  const bar = document.getElementById('activeBar');
  bar.innerHTML = '';
  const anySelected = CATEGORIES.some(cat=>selected[cat.key].size>0);
  if(anySelected){
    const label = document.createElement('span');
    label.className = 'label fw-bold me-4';
    label.textContent = '선택된 태그';
    bar.appendChild(label);
    CATEGORIES.forEach(cat=>{
      selected[cat.key].forEach(tag=>{
        const stamp = document.createElement('span');
        stamp.className = 'stamp me-2';
        stamp.innerHTML = `${tag} <button aria-label="제거"><i class="bi bi-x"></i></button>`;
        stamp.querySelector('button').addEventListener('click', ()=>removeFromActiveBar(cat.key, tag));
        bar.appendChild(stamp);
      });
    });
  }

  // 카드 그리드
  const grid = document.getElementById('grid');
  const filtered = sortWorks(WORKS.filter(matches));
  grid.innerHTML = '';
  if(filtered.length === 0){
    grid.innerHTML = `<div class="empty-state my-5"><span class="stamp-mark">해당 서랍이 비어 있습니다</span><br>다른 태그 조합을 선택해 보세요.</div>`;
  } else {
    filtered.forEach(w=>{
      const card = document.createElement('div');
      card.className = 'card mt-4 m-2';
      card.innerHTML = `
        <div class="card-body d-flex flex-column">
            <div class="couplings">${w.coupling.join(' · ')}</div>

            <h3 class="a mt-4">
                <a href="${w.url}" target="_blank" rel="noopener noreferrer" class="text-dark">
                    ${w.title}
                </a>
            </h3>

            <div class="card-format mt-auto">
                ${w.writer}
            </div>
        </div>

        <div class="card-footer bg-light d-flex justify-content-between">
            <span>${w.platform}</span>
            <span>${w.date}</span>
        </div>
    `;
      grid.appendChild(card);
    });
  }

  document.getElementById('countNum').textContent = filtered.length;
}

// ---------- 시작점: data.json 불러오기 ----------
fetch('data.json')
  .then(res => res.json())
  .then(json => {
    WORKS = json.map((w, i) => ({ ...w, _order: i }));
    buildFilterPanel();
    render();
  })
  .catch(err => {
    console.error('데이터를 불러오지 못했습니다:', err);
    document.getElementById('grid').innerHTML =
      `<div class="empty-state"><span class="stamp-mark">데이터를 불러올 수 없습니다</span>data.json 파일 위치를 확인하고, 로컬 서버로 열어주세요.</div>`;
  });

  // 검색
  document.getElementById('searchInput').addEventListener('input', (e)=>{
  searchQuery = e.target.value.trim().toLowerCase();
  render();
});
document.getElementById('sortSelect').addEventListener('change', (e)=>{
  sortOrder = e.target.value;
  render();
});
