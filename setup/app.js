// custom grocery list implementation
// contract:
// - user can add non-empty trimmed items
// - prevent exact duplicates (case-insensitive)
// - edit existing item inline
// - delete single item or clear all
// - persist to localStorage
// - filter (client-side) list via separate input
// - show contextual alerts (success/error/info)

// ****** SELECT ITEMS **********
const form = document.querySelector('.grocery-form');
const alertBox = document.querySelector('.alert');
const input = document.getElementById('grocery');
const filterInput = document.getElementById('filter');
const submitBtn = document.querySelector('.submit-btn');
const container = document.querySelector('.grocery-container');
const list = document.querySelector('.grocery-list');
const clearBtn = document.querySelector('.clear-btn');

// edit state
let editEl = null;
let editId = null;

// ****** EVENT LISTENERS **********
form.addEventListener('submit', onSubmitItem);
clearBtn.addEventListener('click', clearItems);
filterInput.addEventListener('input', filterItems);
window.addEventListener('DOMContentLoaded', setupItems);

// ****** FUNCTIONS **********
function onSubmitItem(e){
	e.preventDefault();
	const value = input.value.trim();
	if(!value){
		return showAlert('please enter value','danger');
	}
	// duplicate prevention (case-insensitive)
	if(!editId && isDuplicate(value)){
		return showAlert('item already exists','danger');
	}
	if(editId){
		editEl.querySelector('.title').textContent = value;
		updateLocal(editId,value);
		showAlert('item updated','success');
		resetState();
		return;
	}
	const id = Date.now().toString();
	const el = createItemElement({id,value});
	list.appendChild(el);
	container.classList.add('show-container');
	addLocal({id,value});
	showAlert('item added','success');
	resetState();
}

function createItemElement({id,value}){
	const article = document.createElement('article');
	article.className = 'grocery-item';
	article.dataset.id = id;
	article.innerHTML = `
		<p class="title"></p>
		<div class="btn-container">
			<button type="button" class="edit-btn" aria-label="Edit item"><i class="fas fa-edit"></i></button>
			<button type="button" class="delete-btn" aria-label="Delete item"><i class="fas fa-trash"></i></button>
		</div>`;
	article.querySelector('.title').textContent = value;
	article.querySelector('.edit-btn').addEventListener('click', () => beginEdit(article));
	article.querySelector('.delete-btn').addEventListener('click', () => deleteItem(article));
	return article;
}

function beginEdit(article){
	editEl = article;
	editId = article.dataset.id;
	input.value = article.querySelector('.title').textContent;
	submitBtn.textContent = 'update';
	input.focus();
}

function deleteItem(article){
	const id = article.dataset.id;
	list.removeChild(article);
	removeLocal(id);
	showAlert('item removed','danger');
	if(list.children.length === 0){
		container.classList.remove('show-container');
	}
	if(editId === id){
		resetState();
	}
}

function clearItems(){
	[...list.children].forEach(c => list.removeChild(c));
	localStorage.removeItem('my-grocery-list');
	container.classList.remove('show-container');
	showAlert('list cleared','danger');
	resetState();
}

function filterItems(){
	const term = filterInput.value.trim().toLowerCase();
	const items = [...list.querySelectorAll('.grocery-item')];
	items.forEach(item => {
		const text = item.querySelector('.title').textContent.toLowerCase();
		item.style.display = text.includes(term) ? 'flex' : 'none';
	});
}

function resetState(){
	input.value = '';
	editEl = null;
	editId = null;
	submitBtn.textContent = 'add';
}

function showAlert(msg,type){
	alertBox.textContent = msg;
	alertBox.className = 'alert';
	alertBox.classList.add(`alert-${type}`);
	setTimeout(()=>{
		alertBox.textContent='';
		alertBox.className='alert';
	},1200);
}

// ****** LOCAL STORAGE (custom key) **********
function getLocal(){
	return JSON.parse(localStorage.getItem('my-grocery-list')||'[]');
}
function saveLocal(items){
	localStorage.setItem('my-grocery-list', JSON.stringify(items));
}
function addLocal(item){
	const items = getLocal();
	items.push(item);
	saveLocal(items);
}
function removeLocal(id){
	saveLocal(getLocal().filter(it => it.id !== id));
}
function updateLocal(id,value){
	saveLocal(getLocal().map(it => it.id===id?{...it,value}:it));
}
function isDuplicate(value){
	const lower = value.toLowerCase();
	return getLocal().some(it => it.value.toLowerCase() === lower);
}

// ****** SETUP ITEMS **********
function setupItems(){
	const items = getLocal();
	if(items.length){
		items.forEach(data => list.appendChild(createItemElement(data)));
		container.classList.add('show-container');
	}
}

