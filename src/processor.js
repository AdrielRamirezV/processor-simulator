/**
 * Basic Processor Logic
 */

export const INSTRUCTIONS = {
  MOVER: 'Mover',
  SUMAR: 'Sumar',
  RESTAR: 'Restar',
  INCREMENTAR: 'Incrementar',
  SALTAR: 'Saltar',
  SALTAR_IGUAL: 'Saltar Igual'
};

export const REGISTERS = [
  'Registro1',
  'Registro2',
  'Acumulador',
  'Contador',
  'Estado'
];

export const INPUTS = ['Entrada0', 'Entrada1', 'Entrada2', 'Entrada3'];
export const OUTPUTS = ['Salida0', 'Salida1', 'Salida2', 'Salida3'];

export class Processor {
  constructor() {
    this.reset();
  }

  reset() {
    this.registers = {
      Registro1: 0,
      Registro2: 0,
      Acumulador: 0,
      Contador: 0,
      Estado: 0,
      PC: 0
    };
    this.inputs = [0, 0, 0, 0];
    this.outputs = [0, 0, 0, 0];
    this.ram = Array(21).fill(null).map(() => ({
      opcode: '',
      p1: '',
      p2: ''
    }));
    this.halted = false;
  }

  getValue(operand) {
    if (typeof operand === 'number') return operand;
    if (REGISTERS.includes(operand)) return this.registers[operand];
    if (INPUTS.includes(operand)) {
      const idx = parseInt(operand.replace('Entrada', ''));
      return this.inputs[idx];
    }
    // Handle literal numbers passed as strings
    const num = parseInt(operand);
    if (!isNaN(num)) return num;
    return 0;
  }

  setValue(target, value) {
    if (REGISTERS.includes(target)) {
      this.registers[target] = value;
    } else if (OUTPUTS.includes(target)) {
      const idx = parseInt(target.replace('Salida', ''));
      this.outputs[idx] = value;
    }
  }

  step() {
    if (this.registers.PC >= this.ram.length) {
      this.halted = true;
      return;
    }

    const instr = this.ram[this.registers.PC];
    if (!instr || !instr.opcode) {
      this.registers.PC++;
      return;
    }

    let nextPC = this.registers.PC + 1;

    switch (instr.opcode) {
      case INSTRUCTIONS.MOVER: {
        const val = this.getValue(instr.p1);
        this.setValue(instr.p2, val);
        break;
      }
      case INSTRUCTIONS.SUMAR: {
        this.registers.Acumulador = this.registers.Registro1 + this.registers.Registro2;
        this.registers.Estado = 0;
        break;
      }
      case INSTRUCTIONS.RESTAR: {
        const result = this.registers.Registro1 - this.registers.Registro2;
        this.registers.Acumulador = result;
        this.registers.Estado = result < 0 ? 1 : 0;
        break;
      }
      case INSTRUCTIONS.INCREMENTAR: {
        this.registers.Contador++;
        break;
      }
      case INSTRUCTIONS.SALTAR: {
        const addr = parseInt(instr.p1);
        if (!isNaN(addr)) nextPC = addr;
        break;
      }
      case INSTRUCTIONS.SALTAR_IGUAL: {
        const targetVal = this.getValue(instr.p1);
        const jumpAddr = parseInt(instr.p2);
        if (this.registers.Contador === targetVal && !isNaN(jumpAddr)) {
          nextPC = jumpAddr;
        }
        break;
      }
    }

    this.registers.PC = nextPC;
    if (this.registers.PC >= this.ram.length) this.halted = true;
  }

  loadProgram(program) {
    this.reset();
    program.forEach((instr, i) => {
      if (i < this.ram.length) {
        this.ram[i] = { ...instr };
      }
    });
  }
}
