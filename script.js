const $ = id => document.getElementById(id);
const KEY = 'hisaab';
let data = { people: [], expenses: [] };
try { data = JSON.parse(localStorage.getItem(KEY)) || data; } catch { }

const money = paise => '₹' + (paise / 100).toFixed(2);

function save() {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { }
    render();
}

// Balance = what you paid minus your share. Money is in paise to avoid decimal errors.
function getBalances() {
    const bal = Object.fromEntries(data.people.map(p => [p, 0]));
    for (const { amount, payer, sharers } of data.expenses) {
        bal[payer] += amount;
        const share = Math.floor(amount / sharers.length);
        let extra = amount % sharers.length;
        for (const s of sharers) bal[s] -= share + (extra-- > 0 ? 1 : 0);
    }
    return bal;
}

// Greedy: the biggest debtor pays the biggest creditor until everyone is at zero.
function settle(bal) {
    const list = Object.entries(bal).map(([name, amt]) => ({ name, amt }));
    const payments = [];
    while (true) {
        list.sort((a, b) => a.amt - b.amt);
        const debtor = list[0], creditor = list[list.length - 1];
        if (!debtor || debtor.amt >= 0) return payments;
        const amt = Math.min(-debtor.amt, creditor.amt);
        debtor.amt += amt;
        creditor.amt -= amt;
        payments.push(`${debtor.name} pays ${creditor.name} ${money(amt)}`);
    }
}

// textContent keeps typed names from being read as HTML.
function item(text, onRemove) {
    const li = document.createElement('li');
    li.append(Object.assign(document.createElement('span'), { textContent: text }));
    if (onRemove) {
        const btn = Object.assign(document.createElement('button'), { textContent: 'Remove', className: 'link', type: 'button' });
        btn.onclick = onRemove;
        li.append(btn);
    }
    return li;
}

function render() {
    const { people, expenses } = data;
    $('people').replaceChildren(...people.map(name => item(name, () => {
        if (expenses.some(e => e.payer === name || e.sharers.includes(name))) {
            alert(`Remove ${name}'s expenses first.`);
            return;
        }
        data.people = people.filter(p => p !== name);
        save();
    })));
    $('payer').replaceChildren(new Option('Who paid?', ''), ...people.map(p => new Option(p, p)));
    $('sharers').replaceChildren(...people.map(p => {
        const label = document.createElement('label');
        const box = Object.assign(document.createElement('input'), { type: 'checkbox', value: p, checked: true });
        label.append(box, ' ' + p);
        return label;
    }));
    $('expenses').replaceChildren(...expenses.map((e, i) =>
        item(`${e.desc}: ${e.payer} paid ${money(e.amount)}, split with ${e.sharers.join(', ')}`, () => {
            expenses.splice(i, 1);
            save();
        })));
    const payments = settle(getBalances());
    $('payments').replaceChildren(...(payments.length ? payments : ['Nothing to settle yet.']).map(t => item(t)));
}

$('personForm').onsubmit = e => {
    e.preventDefault();
    const name = $('personName').value.trim();
    if (name && !data.people.some(p => p.toLowerCase() === name.toLowerCase())) data.people.push(name);
    e.target.reset();
    save();
};

$('expenseForm').onsubmit = e => {
    e.preventDefault();
    const sharers = [...$('sharers').querySelectorAll('input:checked')].map(b => b.value);
    const amount = Math.round(Number($('amount').value) * 100);
    if (!sharers.length) { $('error').textContent = 'Tick at least one friend to split between.'; return; }
    $('error').textContent = '';
    data.expenses.push({ desc: $('desc').value.trim(), amount, payer: $('payer').value, sharers });
    e.target.reset();
    save();
};

$('reset').onclick = () => {
    if (confirm('Delete all friends and expenses?')) { data = { people: [], expenses: [] }; save(); }
};

render();