initPage();
const cubes = ['me', 'cpu'].map(id => document.getElementById(id)), result = document.getElementById('result');
const buttons = [...document.querySelectorAll('.pick button')], score = [0, 0], turns = [0, 0], names = ['Rock', 'Paper', 'Scissors'];
buttons.forEach((b, mine) => b.onclick = () => {
  const cpu = Math.floor(Math.random() * 3);
  buttons.forEach(x => x.disabled = true);
  result.textContent = 'Clash…';
  SFX.slash();
  [mine, cpu].forEach((face, i) => { turns[i]++; cubes[i].style.transform = `rotateX(${turns[i] * 360}deg) rotateY(${turns[i] * 720 - face * 90}deg)`; });
  setTimeout(() => {
    const out = (mine - cpu + 3) % 3; // 0 draw, 1 win, 2 lose
    if (out) score[out - 1]++;
    document.getElementById('ws').textContent = score[0];
    document.getElementById('ls').textContent = score[1];
    result.textContent = `${names[mine]} vs ${names[cpu]}: ` + ['Draw', 'You win', 'You lose'][out];
    SFX[['draw', 'win', 'lose'][out]]();
    const s = document.querySelector('.slash'); s.classList.remove('go'); void s.offsetWidth; s.classList.add('go');
    buttons.forEach(x => x.disabled = false);
  }, 1000);
});
