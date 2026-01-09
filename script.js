// Basic validation and dynamic fields + localStorage save/display
(function(){
  const form = document.getElementById('regForm');
  const emailInput = document.getElementById('email');
  const dynamicFields = document.getElementById('dynamicFields');
  const addFieldBtn = document.getElementById('addField');
  const submissionsList = document.getElementById('submissionsList');

  function showError(input, message){
    const row = input.closest('.row');
    const err = row.querySelector('.error');
    err.textContent = message || '';
  }

  function validateEmail(value){
    return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value);
  }

  emailInput.addEventListener('input', e=>{
    if(!e.target.value) return showError(e.target,'Email is required');
    showError(e.target, validateEmail(e.target.value)?'':'Invalid email');
  });

  document.getElementById('fullName').addEventListener('input', e=>{
    showError(e.target, e.target.value.trim()? '':'Name required');
  });

  document.getElementById('password').addEventListener('input', e=>{
    showError(e.target, e.target.value.length>=6? '':'Minimum 6 characters');
  });

  addFieldBtn.addEventListener('click', ()=>{
    const idx = dynamicFields.children.length + 1;
    const wrapper = document.createElement('div');
    wrapper.className = 'row';
    wrapper.innerHTML = `\n+      <label for="phone${idx}">Phone ${idx}</label>\n+      <input id="phone${idx}" name="phone${idx}" type="tel" placeholder="+256..." />\n+      <small class="error"></small>\n+      <button type="button" class="removeField">Remove</button>\n+    `;
    dynamicFields.appendChild(wrapper);
    wrapper.querySelector('.removeField').addEventListener('click', ()=>wrapper.remove());
  });

  form.addEventListener('submit', e=>{
    e.preventDefault();
    let valid = true;
    const name = document.getElementById('fullName');
    const pass = document.getElementById('password');
    const course = document.getElementById('course');

    if(!name.value.trim()){ showError(name,'Name required'); valid=false }
    if(!validateEmail(emailInput.value)){ showError(emailInput,'Invalid email'); valid=false }
    if(pass.value.length < 6){ showError(pass,'Minimum 6 characters'); valid=false }
    if(!course.value){ showError(course,'Please pick a course'); valid=false }

    if(!valid) return;

    // collect form data
    const data = {
      name: name.value.trim(),
      email: emailInput.value.trim(),
      course: course.value,
      submittedAt: new Date().toISOString()
    };

    // include dynamic phone fields
    [...dynamicFields.querySelectorAll('input')].forEach(inp=>{
      if(inp.value.trim()) data[inp.name] = inp.value.trim();
    });

    // save to localStorage
    const all = JSON.parse(localStorage.getItem('registrations')||'[]');
    all.push(data);
    localStorage.setItem('registrations', JSON.stringify(all));
    renderSubmissions();
    form.reset();
    // clear dynamic fields
    dynamicFields.innerHTML = '';
  });

  function renderSubmissions(){
    const all = JSON.parse(localStorage.getItem('registrations')||'[]');
    submissionsList.innerHTML = '';
    all.slice().reverse().forEach(item=>{
      const li = document.createElement('li');
      li.textContent = `${item.name} — ${item.email} — ${item.course} (${new Date(item.submittedAt).toLocaleString()})`;
      submissionsList.appendChild(li);
    });
  }

  // initialize
  renderSubmissions();
})();
