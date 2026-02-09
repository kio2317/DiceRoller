const state = {
  gender: 'male',
  purpose: 'all',
  length: 'all',
  search: ''
};

const categoryOrder = ['interview', 'perm', 'magic', 'clinic', 'tools'];

const categoryLabel = {
  interview: '면접용 (삭발~장발 관리)',
  perm: '펌 종류',
  magic: '매직 종류',
  clinic: '클리닉 종류',
  tools: '도구/제품'
};

const lengthLabel = {
  buzz: '삭발',
  short: '숏',
  mid: '미디엄',
  long: '롱',
  all: '전체'
};

const careLabel = {
  easy: '관리난이도: 쉬움',
  medium: '관리난이도: 보통',
  hard: '관리난이도: 어려움'
};

const PLACEHOLDER = 'https://placehold.co/640x480?text=No+Image';

const sectionsContainer = document.getElementById('sectionsContainer');
const cardTemplate = document.getElementById('cardTemplate');

function setupEvents() {
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.gender = btn.dataset.gender;
      document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      render();
    });
  });

  document.querySelectorAll('.filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const type = btn.dataset.filterType;
      state[type] = btn.dataset.value;
      document
        .querySelectorAll(`.filter-btn[data-filter-type="${type}"]`)
        .forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      render();
    });
  });

  document.getElementById('searchInput').addEventListener('input', (e) => {
    state.search = e.target.value.trim().toLowerCase();
    render();
  });
}

let items = [];

function filterItems() {
  return items.filter((item) => {
    const genderMatched = item.gender === state.gender || item.gender === 'unisex';
    const purposeMatched = state.purpose === 'all' || item.purpose.includes(state.purpose);

    const lengthMatched =
      state.length === 'all' || item.length === 'all' || item.length === state.length;

    const keyword = state.search;
    const haystack = [
      item.name,
      item.description,
      item.requestSentence,
      ...item.tags,
      ...item.purpose
    ]
      .join(' ')
      .toLowerCase();

    const searchMatched = !keyword || haystack.includes(keyword);

    return genderMatched && purposeMatched && lengthMatched && searchMatched;
  });
}

function createCard(item) {
  const node = cardTemplate.content.cloneNode(true);
  node.querySelector('.card-image').src = item.image || PLACEHOLDER;
  node.querySelector('.card-title').textContent = item.name;
  node.querySelector('.badge.category').textContent = categoryLabel[item.category];
  node.querySelector('.badge.length').textContent = `길이: ${lengthLabel[item.length]}`;
  node.querySelector('.badge.care').textContent = careLabel[item.careLevel];
  node.querySelector('.card-description').textContent = item.description;
  node.querySelector('.request-sentence').textContent = item.requestSentence;
  node.querySelector('.tags').textContent = item.tags.join(', ');
  node.querySelector('.tools').textContent = item.recommendedTools.join(', ') || '-';
  node.querySelector('.products').textContent = item.recommendedProducts.join(', ') || '-';
  return node;
}

function render() {
  const filtered = filterItems();
  sectionsContainer.innerHTML = '';

  if (!filtered.length) {
    sectionsContainer.innerHTML = '<div class="empty">조건에 맞는 항목이 없습니다.</div>';
    return;
  }

  categoryOrder.forEach((category) => {
    const group = filtered.filter((item) => item.category === category);
    if (!group.length) return;

    const section = document.createElement('section');
    section.className = 'section-block';
    section.innerHTML = `<h2>${categoryLabel[category]}</h2>`;

    const grid = document.createElement('div');
    grid.className = 'card-grid';

    group.forEach((item) => {
      grid.appendChild(createCard(item));
    });

    section.appendChild(grid);
    sectionsContainer.appendChild(section);
  });
}

async function init() {
  setupEvents();
  const response = await fetch('./data/hair.json');
  items = await response.json();
  render();
}

init();
