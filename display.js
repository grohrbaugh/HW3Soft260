const Hero_Nums = {
    hp: 100,
    energy: 100
}
const ATTACKS = [
    { id: "slash", name: "Slash", cost: 8, damage: 12 },
    { id: "blast", name: "Blast", cost: 15, damage: 25 },
    { id: "bolt", name: "Bolt Shot", cost: 5, damage: 8 }
];
const Monsters = [
    { name: "Skeleton", image: "skeleton.png", hp: 20},
    { name: "Bear", image: "bear.png", hp: 40 },
    { name: "Snail", image: "Snail.png", hp: 30 }
];
let state = {
    hero:{...Hero_Nums},
    monsters: [],
    dp:[]
}
function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}
function newRun() {
  const shuffled = shuffle([...Monsters]);
  state.hero = { ...Hero_Nums };
  state.monsters = shuffled.map(m => {
    const randomHP = Math.floor(m.hp * (0.8 + Math.random() * 0.4));
    return {
      ...m,
      hp: randomHP,
      maxHP: randomHP,
      status: "Alive"
    };
  });
  state.dp = [];
  document.getElementById("log").innerHTML = "";
}

function updateHero() {
  document.getElementById("heroHealth").textContent =
    `HP: ${state.hero.hp}/${Hero_Nums.hp}`;
  document.getElementById("heroEnergy").textContent =
    `Energy: ${state.hero.energy}`;
}

function updateMonsters() {
  const container = document.getElementById("monstersRow");
  container.innerHTML = "";
  state.monsters.forEach(m => {
    const div = document.createElement("div");
    div.className = "monster";
    div.innerHTML = `
      <img src="${m.image}" alt="${m.name}" width="60">
      <p>${m.name}</p>
      <p>HP: ${m.hp}/${m.maxHP}</p>
      <p>Status: ${m.status}</p>
    `;
    container.appendChild(div);
  });
}
function updateAttacks() {
  const list = document.getElementById("attackList");
  list.innerHTML = "";

  ATTACKS.forEach(a => {
    const li = document.createElement("li");
    const button = document.createElement("button");
    button.textContent = `${a.name} — Cost: ${a.cost}, Damage: ${a.damage}`;
    button.addEventListener("click", () => doAttack(a));
    li.appendChild(button);
    list.appendChild(li);
  });
}
function logMessage(msg) {
  const log = document.getElementById("log");
  const p = document.createElement("p");
  p.textContent = msg;
  log.appendChild(p);
}

function targetMonster(){
    return state.monsters.find(m=>m.status==="Alive")
}
function doAttack(attack){
    const target = targetMonster();
    if(!target){
        logMessage(`You defeated all of the monsters with ${state.hero.energy} energy left`);
        updateHero();
        return;
    }
    if(state.hero.energy< attack.cost){
        logMessage("Not Enough energy");
        return;
    }
    state.hero.energy-=attack.cost;

    target.hp-=attack.damage;
    logMessage(`Hero attacked and did ${attack.name} on ${target.name}`);
    if(target.hp<=0){
        target.hp=0;
        target.status = "Dead";
        logMessage(`${target.name} is dead!!!`);
    }
    updateHero();
    updateMonsters();
    monsterAttack();
}
function monsterAttack(){
    const attacker = targetMonster();
    if(!attacker||state.hero.hp<=0){
        return;
    }
    const damage = Math.ceil(Math.random()*6)+5;
    state.hero.hp-=damage;
    if(state.hero.hp <= 0 ){
        state.hero.hp = 0;
        logMessage(`Hero has been defeated by ${attacker.name}`);
    } else {
        logMessage(`${attacker.name} attacks for ${damage} damage!`);
    }
    updateHero();
}
function totalDamage(plan) {
  return plan.reduce((sum, atk) => sum + atk.damage, 0);
}

function updateDPT(dp) {
  const view = document.getElementById("dpView");
  view.innerHTML = "<h3>DP Table</h3>";
  dp.forEach((entry, e) => {
    if (entry) {
      const p = document.createElement("p");
      p.textContent = `Energy ${e}: Damage ${totalDamage(entry)} | Plan: ${entry.map(a => a.name).join(", ")}`;
      view.appendChild(p);
    }
  });
}

function updateDPP() {
  const view = document.getElementById("dpView");
  const planText = state.dp.map(a => a.name).join(" → ");
  const p = document.createElement("p");
  p.textContent = `Best Plan: ${planText}`;
  view.appendChild(p);
}
function planMaxDamage() {
  const maxEnergy = state.hero.energy;
  const dp = Array(maxEnergy + 1).fill(null);
  dp[0] = [];

  for (let e = 0; e <= maxEnergy; e++) {
    if (!dp[e]) continue;
    for (const atk of ATTACKS) {
      const nextE = e + atk.cost;
      if (nextE <= maxEnergy) {
        const nextPlan = [...dp[e], atk];
        if (!dp[nextE] || totalDamage(nextPlan) > totalDamage(dp[nextE])) {
          dp[nextE] = nextPlan;
        }
      }
    }
  }

  const bestPlan = dp.filter(p => p).sort((a, b) => totalDamage(b) - totalDamage(a))[0];
  state.dp = bestPlan || [];
  updateDPT(dp);
  updateDPP();
}
function planMinEnergy() {
  const totalMonsterHP = state.monsters.reduce((sum, m) => sum + m.hp, 0);
  const maxEnergy = state.hero.energy;
  const dp = Array(maxEnergy + 1).fill(null);
  dp[0] = [];

  for (let e = 0; e <= maxEnergy; e++) {
    if (!dp[e]) continue;
    for (const atk of ATTACKS) {
      const nextE = e + atk.cost;
      if (nextE <= maxEnergy) {
        const nextPlan = [...dp[e], atk];
        if (!dp[nextE] || totalDamage(nextPlan) > totalDamage(dp[nextE])) {
          dp[nextE] = nextPlan;
        }
      }
    }
  }

  let bestPlan = null;
  for (let e = 0; e <= maxEnergy; e++) {
    if (dp[e] && totalDamage(dp[e]) >= totalMonsterHP) {
      bestPlan = dp[e];
      break;
    }
  }

  state.dp = bestPlan || [];
  updateDPT(dp);
  updateDPP();
}


document.getElementById("planMaxDamage").addEventListener("click", planMaxDamage);
document.getElementById("planMinEnergy").addEventListener("click", planMinEnergy);
document.getElementById("newRun").addEventListener("click", () => {
  newRun();
  updateHero();
  updateMonsters();
  updateAttacks();
});

newRun();
updateHero();
updateMonsters();
updateAttacks();