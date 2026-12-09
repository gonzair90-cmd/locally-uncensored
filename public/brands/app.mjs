import {saveProfile, listProfiles, deleteProfile} from './profiles.mjs';
const form = document.querySelector('form');
const status = document.querySelector('#status');
const remove = document.querySelector('#remove');
let current = null;
function edit(profile) {
  current = profile;
  form.reset();
  for (const field of ['name','tone','logo']) form.elements[field].value = profile?.[field] ?? '';
  form.elements.palette.value = profile?.palette.join(', ') ?? '';
  document.querySelector('#heading').textContent = profile ? 'Edit profile' : 'New profile';
  remove.hidden = !profile;
  status.textContent = '';
}
function refresh() {
  try {
    const list = document.querySelector('#profiles');
    list.replaceChildren();
    for (const profile of listProfiles(localStorage)) {
      const item = document.createElement('li');
      const button = document.createElement('button');
      button.textContent = profile.name;
      button.onclick = () => edit(profile);
      item.append(button);
      list.append(item);
    }
  } catch { status.textContent = 'Could not read local brand profiles.'; }
}
document.querySelector('#new').onclick = () => { edit(null); form.elements.name.focus(); };
form.onsubmit = event => {
  event.preventDefault();
  try {
    edit(saveProfile(localStorage, current?.id ?? crypto.randomUUID(), Object.fromEntries(new FormData(form))));
    refresh();
    status.textContent = 'Profile saved.';
  } catch (error) { status.textContent = error.message; }
};
remove.onclick = () => {
  if (!current || !confirm('Delete ' + current.name + ' from this browser?')) return;
  try {
    deleteProfile(localStorage, current.id);
    edit(null);
    refresh();
    status.textContent = 'Profile deleted.';
  } catch { status.textContent = 'Could not delete this profile.'; }
};
window.addEventListener('storage', refresh);
refresh();
