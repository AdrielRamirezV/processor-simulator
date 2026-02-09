import { Processor, INSTRUCTIONS, REGISTERS, INPUTS, OUTPUTS } from './processor.js';

const processor = new Processor();
let runInterval = null;

// DOM Elements
const ramBody = document.getElementById('ram-body');
const inputGrid = document.getElementById('input-grid');
const outputGrid = document.getElementById('output-grid');
const pcDisplay = document.getElementById('pc-value');

// Initialize RAM UI
function initRAM() {
    ramBody.innerHTML = '';
    for (let i = 0; i < 21; i++) {
        const tr = document.createElement('tr');
        tr.id = `instr-${i}`;
        tr.innerHTML = `
            <td>${i}</td>
            <td>
                <select class="opcode-select" data-index="${i}">
                    <option value="">(Vacío)</option>
                    ${Object.values(INSTRUCTIONS).map(op => `<option value="${op}">${op}</option>`).join('')}
                </select>
            </td>
            <td><input type="text" class="p1-input" data-index="${i}" placeholder="P1"></td>
            <td><input type="text" class="p2-input" data-index="${i}" placeholder="P2"></td>
        `;
        ramBody.appendChild(tr);
    }
}

// Initialize I/O UI
function initIO() {
    inputGrid.innerHTML = INPUTS.map((id, i) => `
        <div class="io-item">
            <label>${id}</label>
            <input type="number" class="input-val" data-idx="${i}" value="0">
        </div>
    `).join('');

    outputGrid.innerHTML = OUTPUTS.map((id, i) => `
        <div class="io-item">
            <label>${id}</label>
            <span class="val-display" id="out-${i}">0</span>
        </div>
    `).join('');
}

// Update UI from Processor State
function updateUI() {
    // Highlight current PC
    document.querySelectorAll('tr').forEach(tr => tr.classList.remove('active'));
    const activeRow = document.getElementById(`instr-${processor.registers.PC}`);
    if (activeRow) activeRow.classList.add('active');

    pcDisplay.textContent = processor.registers.PC;

    // Update Registers
    REGISTERS.forEach(reg => {
        const box = document.querySelector(`.reg-box[data-reg="${reg}"]`);
        const valDiv = box.querySelector('.val');
        const oldVal = valDiv.textContent;
        const newVal = processor.registers[reg];

        if (oldVal !== newVal.toString()) {
            valDiv.textContent = newVal;
            box.classList.add('changed');
            setTimeout(() => box.classList.remove('changed'), 500);
        }
    });

    // Update Outputs
    processor.outputs.forEach((val, i) => {
        document.getElementById(`out-${i}`).textContent = val;
    });
}

// Sync Processor RAM with UI Inputs
function syncRAM() {
    const rows = document.querySelectorAll('#ram-body tr');
    rows.forEach((row, i) => {
        const opcode = row.querySelector('.opcode-select').value;
        const p1 = row.querySelector('.p1-input').value;
        const p2 = row.querySelector('.p2-input').value;
        processor.ram[i] = { opcode, p1, p2 };
    });

    const inputElems = document.querySelectorAll('.input-val');
    inputElems.forEach((inp, i) => {
        processor.inputs[i] = parseInt(inp.value) || 0;
    });
}

// Controls
document.getElementById('btn-step').addEventListener('click', () => {
    syncRAM();
    processor.step();
    updateUI();
});

document.getElementById('btn-run').addEventListener('click', () => {
    const btn = document.getElementById('btn-run');
    if (runInterval) {
        clearInterval(runInterval);
        runInterval = null;
        btn.textContent = 'EJECUTAR';
        btn.classList.remove('btn-accent');
        btn.classList.add('btn-primary');
    } else {
        syncRAM();
        btn.textContent = 'DETENER';
        btn.classList.remove('btn-primary');
        btn.classList.add('btn-accent');
        runInterval = setInterval(() => {
            if (processor.halted) {
                clearInterval(runInterval);
                runInterval = null;
                btn.textContent = 'EJECUTAR';
                return;
            }
            processor.step();
            updateUI();
        }, 500);
    }
});

document.getElementById('btn-reset').addEventListener('click', () => {
    if (runInterval) clearInterval(runInterval);
    runInterval = null;
    processor.reset();
    updateUI();
    document.getElementById('btn-run').textContent = 'EJECUTAR';
});

// Tab Switching Logic
document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const tabId = btn.getAttribute('data-tab');

        // Update buttons
        document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        // Update content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        document.getElementById(`tab-${tabId}`).classList.add('active');
    });
});

// Initialization
initRAM();
initIO();
updateUI();

// Load Example Program from Image
function loadExample() {
    const rows = document.querySelectorAll('#ram-body tr');
    const example = [
        { op: INSTRUCTIONS.MOVER, p1: 'Entrada0', p2: 'Registro1' },
        { op: INSTRUCTIONS.MOVER, p1: 'Entrada1', p2: 'Registro2' },
        { op: INSTRUCTIONS.RESTAR, p1: '', p2: '' },
        { op: INSTRUCTIONS.MOVER, p1: 'Acumulador', p2: 'Salida0' }
    ];

    example.forEach((instr, i) => {
        rows[i].querySelector('.opcode-select').value = instr.op;
        rows[i].querySelector('.p1-input').value = instr.p1;
        rows[i].querySelector('.p2-input').value = instr.p2;
    });

    // Set default inputs from image
    const inputs = document.querySelectorAll('.input-val');
    inputs[0].value = -10;
    inputs[1].value = -6;

    syncRAM();
    updateUI();
}

// Load example after a short delay to ensure UI is ready
setTimeout(loadExample, 100);
